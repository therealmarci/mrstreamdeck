import streamDeck, {
	type Action,
	action,
	type DialDownEvent,
	type DialRotateEvent,
	type TouchTapEvent,
	type WillAppearEvent,
	type WillDisappearEvent,
} from "@elgato/streamdeck";
import type { JsonValue } from "@elgato/utils";
import { type Card, cardDial, cardKey, type Steps } from "../lib/card";
import { connection, type DeckState, type DeckTile } from "../lib/connection";
import { compact, countdown, decimal } from "../lib/format";
import { lang, t } from "../lib/i18n";
import { type Tile, type Tone, tone } from "../lib/render";
import { MRadminAction } from "../shared/base";

/** How long a page stays unless the settings of the card say otherwise. */
const SLIDE_MILLIS = 5_000;
/** After turning a dial, the card stays on the chosen page this long before it goes on by itself. */
const HOLD_MILLIS = 15_000;

/**
 * The settings every player card has (set in its settings window): which contents it shows, in which order, and how
 * long each page stays.
 */
type CardSettings = {
	/** the chosen contents (ids of {@link CardAction.choices}); missing = {@link CardAction.defaults} */
	contents?: string[];
	/** the order the player dragged the contents into (ids not in it come after, in their own order) */
	order?: string[];
	/** seconds per page */
	seconds?: string;
	/** own names per content id (chunk loaders) - shown instead of the real name */
	aliases?: Record<string, string>;
};

/**
 * A page of a card: the content it belongs to ({@code id}), the page of the web interface a press opens, and two
 * rules of the server card - {@code first} pages come before all others (warnings), an {@code exclusive} page replaces
 * all others (a running maintenance).
 */
type Page = Card & { id: string; page?: string; first?: boolean; exclusive?: boolean };

/** One content to choose in the settings window. */
type Choice = { value: string; label: string };

/**
 * A player card: works as a key and as a dial of the Stream Deck + (touch strip). The player chooses one or more
 * contents in its settings and drags them into an order; with more than one the card goes through them at the chosen
 * pace, on a dial turning goes through them too. Not connected: the same notes as all keys (set up, code, offline …).
 */
abstract class CardAction extends MRadminAction<CardSettings> {
	/** Dial per action id: the page turned to and when. */
	private dials = new Map<string, { pick: number; turned: number }>();
	private timer: NodeJS.Timeout | null = null;

	/** Every page the card could show right now, in the natural order of its contents. */
	protected abstract items(state: DeckState, settings: CardSettings): Page[];

	/** The contents to choose from in the settings window, in their natural order. */
	protected abstract choices(state: DeckState | null): Choice[];

	/** The contents chosen while the player has not chosen any. */
	protected abstract defaults(state: DeckState | null): string[];

	/** What the card shows without any page. */
	protected abstract empty(state: DeckState, chosenNothing: boolean): Page;

	/**
	 * The colour of the frame (key) and of the ring (dial): the state of the whole card, decided by the card - not by
	 * the page shown, so it does not flicker while the card goes through its pages.
	 */
	protected abstract ring(state: DeckState, shown: Page | undefined): Tone;

	/**
	 * Never goes through pages by itself (the chunk loader card): the key shows exactly one content (chosen in a
	 * drop-down); a dial shows the chosen contents in the player's order, turning goes from one to the next and stays.
	 */
	protected single = false;

	/** A press on the page shown - by default opens its page of the web interface. */
	protected async use(_action: Action<CardSettings>, _state: DeckState, page: Page | undefined): Promise<void> {
		await connection.open(page?.page ?? "/");
	}

	private chosen(state: DeckState | null, settings: CardSettings): string[] {
		return Array.isArray(settings.contents) ? settings.contents : this.defaults(state);
	}

	private seconds(settings: CardSettings): number {
		const seconds = Number(settings.seconds);
		return Number.isFinite(seconds) && seconds >= 2 ? seconds * 1000 : SLIDE_MILLIS;
	}

	/** The pages shown: the chosen contents in the player's order, first pages before, an exclusive page alone. */
	private pages(state: DeckState, settings: CardSettings): Page[] {
		const chosen = new Set(this.chosen(state, settings));
		const order = Array.isArray(settings.order) ? settings.order : [];
		const rank = (id: string) => {
			const i = order.indexOf(id);
			return i < 0 ? Number.MAX_SAFE_INTEGER : i;
		};
		const list = this.items(state, settings)
			.map((page, natural) => ({ page, natural }))
			.filter(({ page }) => chosen.has(page.id))
			.sort((a, b) => rank(a.page.id) - rank(b.page.id) || a.natural - b.natural)
			.map(({ page }) => page);
		const exclusive = list.filter((p) => p.exclusive);
		if (exclusive.length > 0) {
			return exclusive;
		}
		return [...list.filter((p) => p.first), ...list.filter((p) => !p.first)];
	}

	protected override view(state: DeckState, settings: CardSettings): Tile | null {
		const page = this.pages(state, settings)[0] ?? this.empty(state, false);
		return { icon: page.icon, title: page.label, value: page.value, detail: page.sub, tone: page.tone };
	}

	/** The page shown now, the page dots and the colour of frame/ring. */
	private current(action: Action<CardSettings>, state: DeckState, settings: CardSettings): { page: Page; steps?: Steps; ring: Tone } {
		const dial = action.isDial() ? this.dials.get(action.id) : undefined;
		const pages = this.pages(state, settings);
		if (this.single && action.isDial() && pages.length > 1) {
			// a dial of the chunk loader card: the chosen loaders in order, turning moves on and stays (no going round)
			const index = (((dial?.pick ?? 0) % pages.length) + pages.length) % pages.length;
			return { page: pages[index]!, steps: { index, count: pages.length }, ring: this.ring(state, pages[index]) };
		}
		if (pages.length === 0) {
			return { page: this.empty(state, Array.isArray(settings.contents) && settings.contents.length === 0), ring: this.ring(state, undefined) };
		}
		if (pages.length === 1 || this.single) {
			return { page: pages[0]!, ring: this.ring(state, pages[0]) };
		}
		let index = Math.floor(Date.now() / this.seconds(settings)) % pages.length;
		if (dial && Date.now() - dial.turned < HOLD_MILLIS) {
			index = ((dial.pick % pages.length) + pages.length) % pages.length;
		}
		return { page: pages[index]!, steps: { index, count: pages.length }, ring: this.ring(state, pages[index]) };
	}

	protected override async draw(action: Action<CardSettings>, settings: CardSettings): Promise<void> {
		const status = this.statusTile();
		const state = connection.state;
		let card: Card;
		let steps: Steps | undefined;
		let ring: Tone | undefined;
		if (status) {
			card = { icon: status.icon, label: status.title, value: status.value, sub: status.detail, tone: status.tone ?? "info" };
		} else if (!state) {
			return;
		} else {
			({ page: card, steps, ring } = this.current(action, state, settings));
		}
		if (action.isDial()) {
			await action.setFeedback({ canvas: cardDial(card, steps, ring) });
		} else if (action.isKey()) {
			await action.setImage(cardKey(card, steps, ring));
			await action.setTitle("");
		}
	}

	protected override async pressed(action: Action<CardSettings>, state: DeckState, settings: CardSettings): Promise<void> {
		await this.use(action, state, this.current(action, state, settings).page);
	}

	/** The settings window gets the contents to choose from and which ones count as chosen when nothing is set. */
	/**
	 * The settings window gets the contents to choose from, which count as chosen when nothing is set, whether it is a
	 * drop-down (one content: the chunk loader key) and whether the card goes round by itself (time per page).
	 */
	protected override options(state: DeckState | null, dial: boolean): JsonValue {
		return { contents: this.choices(state), defaults: this.defaults(state), single: this.single && !dial, auto: !this.single };
	}

	// ------------------------------------------------------------- events

	override async onWillAppear(ev: WillAppearEvent<CardSettings>): Promise<void> {
		if (ev.action.isDial()) {
			await ev.action.setFeedbackLayout("layouts/dial.json");
		}
		await super.onWillAppear(ev);
		// redrawn every second: pages change, countdowns run
		this.timer ??= setInterval(() => {
			for (const { action, settings } of this.shown.values()) {
				void this.draw(action, settings);
			}
		}, 1_000);
	}

	override onWillDisappear(ev: WillDisappearEvent<CardSettings>): void {
		super.onWillDisappear(ev);
		this.dials.delete(ev.action.id);
		if (this.shown.size === 0 && this.timer) {
			clearInterval(this.timer);
			this.timer = null;
		}
	}

	override async onDialRotate(ev: DialRotateEvent<CardSettings>): Promise<void> {
		if (!connection.state || connection.status !== "ok") {
			return;
		}
		const dial = this.dials.get(ev.action.id);
		let start: number;
		if (this.single) {
			start = dial ? dial.pick : 0;
		} else {
			start = dial && Date.now() - dial.turned < HOLD_MILLIS ? dial.pick : Math.floor(Date.now() / this.seconds(ev.payload.settings));
		}
		this.dials.set(ev.action.id, { pick: start + ev.payload.ticks, turned: Date.now() });
		await this.draw(ev.action, ev.payload.settings);
	}

	private async dialPressed(action: Action<CardSettings>, settings: CardSettings): Promise<void> {
		const state = connection.state;
		if (connection.status === "ok" && state) {
			await this.pressed(action, state, settings);
		} else if (connection.status === "linking" && connection.link?.url) {
			await streamDeck.system.openUrl(connection.link.url);
		} else {
			await connection.refresh();
		}
	}

	override async onDialDown(ev: DialDownEvent<CardSettings>): Promise<void> {
		await this.dialPressed(ev.action, ev.payload.settings);
	}

	override async onTouchTap(ev: TouchTapEvent<CardSettings>): Promise<void> {
		await this.dialPressed(ev.action, ev.payload.settings);
	}
}

// ------------------------------------------------------------------ server

/** "14:30" in the local time of this computer. */
function clock(at: number): string {
	return new Date(at + connection.skew).toLocaleTimeString(lang() === "de" ? "de-AT" : "en-GB", { hour: "2-digit", minute: "2-digit" });
}

/** "Fr 14:30" - for things more than a day away. */
function dayClock(at: number): string {
	const date = new Date(at + connection.skew);
	const day = date.toLocaleDateString(lang() === "de" ? "de-AT" : "en-GB", { weekday: "short" }).replace(".", "");
	return `${day} ${clock(at)}`;
}

const HOUR = 3_600_000;

/** What the server card can show, in its natural order. */
const SERVER_CONTENTS = ["alerts", "maintenance", "players", "tps", "restart", "inbox"] as const;

/**
 * Server: warnings (each its own page, always first), an announced maintenance, players online, TPS, the next restart,
 * unread notifications - whatever the player chose (default all); a running maintenance replaces everything else.
 */
@action({ UUID: "at.marcelr.mradmin.server" })
export class ServerCard extends CardAction {
	protected override items(state: DeckState, _settings: CardSettings): Page[] {
		const now = connection.now();
		const pages: Page[] = [];
		for (const alert of state.alerts ?? []) {
			pages.push({ id: "alerts", first: true, icon: "alert", label: t("card.alert"), value: alert.title,
				tone: alert.critical ? "bad" : "warn", page: "/news" });
		}
		const maintenance = state.maintenance;
		if (maintenance?.phase === "active") {
			pages.push({
				id: "maintenance",
				exclusive: true,
				icon: "tool",
				label: t("card.maintenance"),
				value: maintenance.end ? countdown(maintenance.end - now) : t("card.maintenanceOn"),
				sub: maintenance.end ? t("card.until", { time: clock(maintenance.end) }) : maintenance.title || t("card.openEnd"),
				tone: "warn",
				page: "/news",
			});
		} else if (maintenance && (maintenance.phase === "upcoming" || maintenance.phase === "planned") && maintenance.start) {
			const left = maintenance.start - now;
			pages.push({
				id: "maintenance",
				icon: "tool",
				label: t("card.maintenance"),
				value: left < 24 * HOUR ? countdown(left) : dayClock(maintenance.start),
				sub: left < 24 * HOUR ? t("card.at", { time: clock(maintenance.start) }) : t("card.announced"),
				tone: "info",
				page: "/news",
			});
		}
		const server = state.server;
		if (server) {
			pages.push({ id: "players", icon: "users", label: t("card.players"), value: String(server.online), unit: `/ ${server.max}`,
				sub: t("card.online"), tone: server.online > 0 ? "good" : "off" });
		}
		if (server?.tps !== undefined) {
			const tps = server.tps;
			pages.push({ id: "tps", icon: "pulse", label: "TPS", value: decimal(tps, lang()),
				sub: t(tps < 15 ? "card.lagging" : tps < 18 ? "card.strained" : "card.smooth"),
				tone: tps < 15 ? "bad" : tps < 18 ? "warn" : "good" });
		}
		const restart = state.restart;
		if (restart) {
			const left = restart.at - now;
			pages.push({
				id: "restart",
				icon: "power",
				label: t(restart.restart ? "card.restart" : "card.stop"),
				value: restart.countdown || left < HOUR ? countdown(left) : left < 24 * HOUR ? clock(restart.at) : dayClock(restart.at),
				sub: restart.countdown ? t("card.countdownRuns") : left < HOUR ? t("card.at", { time: clock(restart.at) }) : t("card.planned"),
				tone: restart.countdown ? "warn" : "info",
			});
		} else {
			pages.push({ id: "restart", icon: "power", label: t("card.restart"), value: "–", sub: t("card.noRestart"), tone: "off" });
		}
		const inbox = state.inbox;
		if (inbox) {
			pages.push({
				id: "inbox",
				icon: "mail",
				label: t("card.inbox"),
				value: String(inbox.unread),
				sub: inbox.alarm ? t("inbox.alarm") : inbox.unread > 0 ? t("card.unread") : t("card.nothingNew"),
				tone: inbox.alarm ? "bad" : inbox.unread > 0 ? "info" : "off",
			});
		}
		return pages;
	}

	/** Blue in normal times, orange during a maintenance or with a restart in the next 5 minutes, red with a warning. */
	protected override ring(state: DeckState): Tone {
		if ((state.alerts ?? []).length > 0) {
			return "bad";
		}
		const restart = state.restart;
		if (state.maintenance?.phase === "active" || (restart && restart.at - connection.now() <= 5 * 60_000)) {
			return "warn";
		}
		return "info";
	}

	protected override choices(): Choice[] {
		return SERVER_CONTENTS.map((id) => ({ value: id, label: t(`content.${id}`) }));
	}

	protected override defaults(): string[] {
		return [...SERVER_CONTENTS];
	}

	protected override empty(_state: DeckState, chosenNothing: boolean): Page {
		return { id: "", icon: "server", label: t(chosenNothing ? "card.choose" : "server.title"), value: "–", sub: t(chosenNothing ? "card.choose" : "card.quiet"), tone: "off" };
	}
}

// ------------------------------------------------------------------ chunk loader

const loaders = (state: DeckState | null): DeckTile[] => (state?.tiles ?? []).filter((tile) => tile.kind === "chunkloader");

/**
 * Chunk loader: one of the player's loaders, own or invited to (MRchunks through MRadmin) - a press switches it on or
 * off. Default: the first loader. On a dial the player switches several loaders on and sorts them; turning goes from
 * one to the next. The player may give loaders own names
 * (aliases, in the settings of the key) - only on the Stream Deck, the loader keeps its name in game.
 */
@action({ UUID: "at.marcelr.mradmin.chunkloader" })
export class ChunkloaderCard extends CardAction {
	protected override single = true;

	/**
	 * The state of the loader shown: green running, grey off, orange paused (all loaders paused by an admin, server
	 * pause) or switched off by lag, red locked.
	 */
	protected override ring(_state: DeckState, shown: Page | undefined): Tone {
		return shown?.tone ?? "off";
	}

	protected override items(state: DeckState, settings: CardSettings): Page[] {
		const control = this.mayControl(state);
		const aliases = settings.aliases && typeof settings.aliases === "object" ? settings.aliases : {};
		return loaders(state).map((tile) => ({
			id: tile.id,
			icon: "grid",
			label: (typeof aliases[tile.id] === "string" && aliases[tile.id]!.trim()) || tile.title,
			value: tile.value,
			sub: tile.pressable && !control ? t("viewOnly") : tile.detail,
			tone: tone(tile.tone),
		}));
	}

	protected override choices(state: DeckState | null): Choice[] {
		return loaders(state).map((tile) => ({ value: tile.id, label: `${tile.title} (${tile.detail})` }));
	}

	protected override defaults(state: DeckState | null): string[] {
		const first = loaders(state)[0];
		return first ? [first.id] : [];
	}

	protected override empty(state: DeckState, chosenNothing: boolean): Page {
		return { id: "", icon: "grid", label: chosenNothing ? t("card.choose") : t("card.chunkloader"), value: "–",
			sub: chosenNothing ? t("card.choose") : loaders(state).length > 0 ? t("tile.none") : t("dial.noLoaders"), tone: "off" };
	}

	protected override async use(action: Action<CardSettings>, state: DeckState, page: Page | undefined): Promise<void> {
		const tile = loaders(state).find((t) => t.id === page?.id);
		if (!tile || !tile.pressable || !this.mayControl(state)) {
			await this.refuse(action);
			return;
		}
		await this.act(action, { action: "module", module: tile.module, tile: tile.id });
	}
}

// ------------------------------------------------------------------ statistics

/** Names of the game's statistics (keys of MRadmin's VanillaStats). */
const STATS: Record<string, { de: string; en: string }> = {
	"play-time": { de: "Spielzeit", en: "Play time" },
	"blocks-mined": { de: "Abgebaut", en: "Mined" },
	"blocks-placed": { de: "Gebaut", en: "Placed" },
	"mob-kills": { de: "Mobs besiegt", en: "Mob kills" },
	"xp-level": { de: "XP-Level", en: "XP level" },
	deaths: { de: "Tode", en: "Deaths" },
	distance: { de: "Gelaufen", en: "Walked" },
	"distance-swum": { de: "Geschwommen", en: "Swum" },
	"distance-flown": { de: "Geflogen", en: "Flown" },
	"fish-caught": { de: "Fische", en: "Fish" },
	jumps: { de: "Sprünge", en: "Jumps" },
	"items-crafted": { de: "Hergestellt", en: "Crafted" },
	totems: { de: "Totems", en: "Totems" },
	"times-slept": { de: "Geschlafen", en: "Slept" },
};

const statName = (key: string) => STATS[key]?.[lang()] ?? key;

/** Game statistics: one or more of the player's own (default the play time), big numbers rounded. */
@action({ UUID: "at.marcelr.mradmin.stats" })
export class StatsCard extends CardAction {
	protected override items(state: DeckState, _settings: CardSettings): Page[] {
		return (state.stats ?? []).map((stat) => {
			const { value, unit } = compact(stat.value, lang());
			return { id: stat.key, icon: "chart", label: statName(stat.key), value, unit: unit || undefined, sub: t("stats.title"),
				tone: "info", page: "/stats" };
		});
	}

	protected override choices(state: DeckState | null): Choice[] {
		return (state?.stats ?? []).map((s) => ({ value: s.key, label: statName(s.key) }));
	}

	protected override defaults(): string[] {
		return ["play-time"];
	}

	/** Statistics have no state - always blue. */
	protected override ring(): Tone {
		return "info";
	}

	protected override empty(_state: DeckState, chosenNothing: boolean): Page {
		return { id: "", icon: "chart", label: t(chosenNothing ? "card.choose" : "stats.title"), value: "–", sub: chosenNothing ? t("card.choose") : undefined,
			tone: "off", page: "/stats" };
	}
}
