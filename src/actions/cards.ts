import streamDeck, {
	type Action,
	action,
	type DialDownEvent,
	type DialRotateEvent,
	type TouchTapEvent,
	type WillAppearEvent,
	type WillDisappearEvent,
} from "@elgato/streamdeck";
import type { JsonObject, JsonValue } from "@elgato/utils";
import { type Card, cardDial, cardKey, type Steps } from "../lib/card";
import { connection, type DeckState, type DeckTile } from "../lib/connection";
import { compact, countdown, decimal } from "../lib/format";
import { lang, t } from "../lib/i18n";
import { type Tile, type Tone, tone } from "../lib/render";
import { MRadminAction } from "./base";

/** How long a page of a rotating card stays unless its settings say otherwise. */
const SLIDE_MILLIS = 5_000;
/** After turning a dial, the card stays on the chosen page this long before it rotates again. */
const HOLD_MILLIS = 15_000;

/** The most important state among pages: a problem, else attention, else all good (calm otherwise). */
function worst(pages: Page[]): Tone {
	const tones = new Set(pages.map((p) => p.tone));
	return tones.has("bad") ? "bad" : tones.has("warn") ? "warn" : tones.has("good") ? "good" : tones.has("info") ? "info" : "off";
}

/** A page of a card, with the page of the web interface a press opens. */
type Page = Card & { page?: string };

/**
 * A player card: works as a key and as a dial of the Stream Deck + (touch strip). It has pages - the server card goes
 * through them by itself, the others show the one chosen in the settings of the key; on a dial, turning goes through
 * them. Not connected: the same notes as all keys (set up, code, offline …).
 */
abstract class CardAction<S extends JsonObject = JsonObject> extends MRadminAction<S> {
	/** Dial per action id: the page turned to and when. */
	private dials = new Map<string, { pick: number; turned: number }>();
	private timer: NodeJS.Timeout | null = null;

	/** Goes through its pages by itself (and is redrawn every second). */
	protected rotates = false;

	/** How long a page stays when the card goes through them by itself. */
	protected slideMillis(_settings: S): number {
		return SLIDE_MILLIS;
	}

	/** All pages the card has right now (empty = {@link empty}). */
	protected abstract pages(state: DeckState, settings: S): Page[];

	/** What the card shows without any page. */
	protected abstract empty(state: DeckState, settings: S): Page;

	/** Which page a key shows when it does not rotate (e.g. the chosen chunk loader); -1 = the chosen one is gone. */
	protected chosen(_pages: Page[], _settings: S): number {
		return 0;
	}

	/** A press on the page shown - by default opens its page of the web interface. */
	protected async use(_action: Action<S>, _state: DeckState, _settings: S, page: Page | undefined): Promise<void> {
		await connection.open(page?.page ?? "/");
	}

	protected override view(state: DeckState, settings: S): Tile | null {
		const page = this.pages(state, settings)[0] ?? this.empty(state, settings);
		return { icon: page.icon, title: page.label, value: page.value, detail: page.sub, tone: page.tone };
	}

	/** The page shown now, the page dots and - for a key going through pages - one steady frame colour. */
	private current(action: Action<S>, state: DeckState, settings: S): { page: Page; steps?: Steps; frame?: Tone } {
		const pages = this.pages(state, settings);
		if (pages.length === 0) {
			return { page: this.empty(state, settings) };
		}
		const auto = Math.floor(Date.now() / this.slideMillis(settings)) % pages.length;
		if (action.isDial()) {
			const dial = this.dials.get(action.id);
			const held = dial && (!this.rotates || Date.now() - dial.turned < HOLD_MILLIS);
			const index = held ? ((dial.pick % pages.length) + pages.length) % pages.length
				: this.rotates ? auto : Math.max(0, this.chosen(pages, settings));
			return { page: pages[index]!, steps: { index, count: pages.length } };
		}
		if (this.rotates) {
			return { page: pages[auto]!, steps: { index: auto, count: pages.length }, frame: pages.length > 1 ? worst(pages) : undefined };
		}
		const index = this.chosen(pages, settings);
		return index < 0 ? { page: this.empty(state, settings) } : { page: pages[index]! };
	}

	protected override async draw(action: Action<S>, settings: S): Promise<void> {
		const status = this.statusTile();
		const state = connection.state;
		let card: Card;
		let steps: Steps | undefined;
		let frame: Tone | undefined;
		if (status) {
			card = { icon: status.icon, label: status.title, value: status.value, sub: status.detail, tone: status.tone ?? "info" };
		} else if (!state) {
			return;
		} else {
			({ page: card, steps, frame } = this.current(action, state, settings));
		}
		if (action.isDial()) {
			await action.setFeedback({ canvas: cardDial(card, steps) });
		} else if (action.isKey()) {
			await action.setImage(cardKey(card, steps, frame));
			await action.setTitle("");
		}
	}

	protected override async pressed(action: Action<S>, state: DeckState, settings: S): Promise<void> {
		await this.use(action, state, settings, this.current(action, state, settings).page);
	}

	// ------------------------------------------------------------- events

	override async onWillAppear(ev: WillAppearEvent<S>): Promise<void> {
		if (ev.action.isDial()) {
			await ev.action.setFeedbackLayout("layouts/dial.json");
		}
		await super.onWillAppear(ev);
		if (this.rotates && !this.timer) {
			this.timer = setInterval(() => {
				for (const { action, settings } of this.shown.values()) {
					void this.draw(action, settings);
				}
			}, 1_000);
		}
	}

	override onWillDisappear(ev: WillDisappearEvent<S>): void {
		super.onWillDisappear(ev);
		this.dials.delete(ev.action.id);
		if (this.shown.size === 0 && this.timer) {
			clearInterval(this.timer);
			this.timer = null;
		}
	}

	override async onDialRotate(ev: DialRotateEvent<S>): Promise<void> {
		const state = connection.state;
		if (!state || connection.status !== "ok") {
			return;
		}
		const dial = this.dials.get(ev.action.id);
		const start = dial && (!this.rotates || Date.now() - dial.turned < HOLD_MILLIS) ? dial.pick
			: this.rotates ? Math.floor(Date.now() / this.slideMillis(ev.payload.settings)) : Math.max(0, this.chosen(this.pages(state, ev.payload.settings), ev.payload.settings));
		this.dials.set(ev.action.id, { pick: start + ev.payload.ticks, turned: Date.now() });
		await this.draw(ev.action, ev.payload.settings);
	}

	private async dialPressed(action: Action<S>, settings: S): Promise<void> {
		const state = connection.state;
		if (connection.status === "ok" && state) {
			await this.pressed(action, state, settings);
		} else if (connection.status === "linking" && connection.link?.url) {
			await streamDeck.system.openUrl(connection.link.url);
		} else {
			await connection.refresh();
		}
	}

	override async onDialDown(ev: DialDownEvent<S>): Promise<void> {
		await this.dialPressed(ev.action, ev.payload.settings);
	}

	override async onTouchTap(ev: TouchTapEvent<S>): Promise<void> {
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

/** What the server card can show, in this order (all by default). */
const SERVER_PAGES = ["alerts", "maintenance", "players", "tps", "restart", "inbox"];

type ServerSettings = { pages?: string[]; seconds?: string };

/**
 * Server: goes through what the player chose in its settings (default all) - warnings (each its own page, first), an
 * announced maintenance, players online, TPS, the next restart, unread notifications - at the chosen pace; while a
 * maintenance runs it shows only that (if maintenance is chosen). One page chosen = a fixed card.
 */
@action({ UUID: "at.marcelr.mradmin.server" })
export class ServerCard extends CardAction<ServerSettings> {
	protected override rotates = true;

	protected override slideMillis(settings: ServerSettings): number {
		const seconds = Number(settings.seconds);
		return Number.isFinite(seconds) && seconds >= 2 ? seconds * 1000 : SLIDE_MILLIS;
	}

	protected override pages(state: DeckState, settings: ServerSettings): Page[] {
		const shown = new Set(Array.isArray(settings.pages) ? settings.pages : SERVER_PAGES);
		const now = connection.now();
		const maintenance = shown.has("maintenance") ? state.maintenance : undefined;
		if (maintenance?.phase === "active") {
			return [{
				icon: "tool",
				label: t("card.maintenance"),
				value: maintenance.end ? countdown(maintenance.end - now) : t("card.maintenanceOn"),
				sub: maintenance.end ? t("card.until", { time: clock(maintenance.end) }) : maintenance.title || t("card.openEnd"),
				tone: "warn",
				page: "/news",
			}];
		}
		const pages: Page[] = [];
		for (const alert of shown.has("alerts") ? state.alerts ?? [] : []) {
			pages.push({ icon: "alert", label: t("card.alert"), value: alert.title, tone: alert.critical ? "bad" : "warn", page: "/news" });
		}
		if (maintenance && (maintenance.phase === "upcoming" || maintenance.phase === "planned") && maintenance.start) {
			const left = maintenance.start - now;
			pages.push({
				icon: "tool",
				label: t("card.maintenance"),
				value: left < 24 * HOUR ? countdown(left) : dayClock(maintenance.start),
				sub: left < 24 * HOUR ? t("card.at", { time: clock(maintenance.start) }) : t("card.announced"),
				tone: "info",
				page: "/news",
			});
		}
		const server = state.server;
		if (server && shown.has("players")) {
			pages.push({ icon: "users", label: t("card.players"), value: String(server.online), unit: `/ ${server.max}`, sub: t("card.online"),
				tone: server.online > 0 ? "good" : "off" });
		}
		if (server?.tps !== undefined && shown.has("tps")) {
			const tps = server.tps;
			pages.push({ icon: "pulse", label: "TPS", value: decimal(tps, lang()),
				sub: t(tps < 15 ? "card.lagging" : tps < 18 ? "card.strained" : "card.smooth"),
				tone: tps < 15 ? "bad" : tps < 18 ? "warn" : "good" });
		}
		const restart = state.restart;
		if (restart && shown.has("restart")) {
			const left = restart.at - now;
			pages.push({
				icon: "power",
				label: t(restart.restart ? "card.restart" : "card.stop"),
				value: restart.countdown || left < HOUR ? countdown(left) : left < 24 * HOUR ? clock(restart.at) : dayClock(restart.at),
				sub: restart.countdown ? t("card.countdownRuns") : left < HOUR ? t("card.at", { time: clock(restart.at) }) : t("card.planned"),
				tone: restart.countdown ? "warn" : "info",
			});
		} else if (shown.has("restart")) {
			pages.push({ icon: "power", label: t("card.restart"), value: "–", sub: t("card.noRestart"), tone: "off" });
		}
		const inbox = state.inbox;
		if (inbox && shown.has("inbox")) {
			pages.push({
				icon: "mail",
				label: t("card.inbox"),
				value: String(inbox.unread),
				sub: inbox.alarm ? t("inbox.alarm") : inbox.unread > 0 ? t("card.unread") : t("card.nothingNew"),
				tone: inbox.alarm ? "bad" : inbox.unread > 0 ? "info" : "off",
			});
		}
		return pages;
	}

	protected override empty(_state: DeckState, settings: ServerSettings): Page {
		const nothing = Array.isArray(settings.pages) && settings.pages.length === 0;
		return { icon: "server", label: t("server.title"), value: "–", sub: t(nothing ? "card.choose" : "card.quiet"), tone: "off" };
	}
}

// ------------------------------------------------------------------ chunk loader

type LoaderSettings = { tile?: string };

const loaders = (state: DeckState | null): DeckTile[] => (state?.tiles ?? []).filter((tile) => tile.kind === "chunkloader");

/**
 * Chunk loader: one of the player's loaders, own or invited to (MRchunks through MRadmin) - a press switches it on or
 * off. The key shows the one chosen in its settings; on a dial, turning goes through all of them.
 */
@action({ UUID: "at.marcelr.mradmin.chunkloader" })
export class ChunkloaderCard extends CardAction<LoaderSettings> {
	protected override pages(state: DeckState): Page[] {
		const control = this.mayControl(state);
		return loaders(state).map((tile) => ({
			icon: "grid",
			label: tile.title,
			value: tile.value,
			sub: tile.pressable && !control ? t("viewOnly") : tile.detail,
			tone: tone(tile.tone),
			page: tile.id,
		}));
	}

	protected override empty(state: DeckState, settings: LoaderSettings): Page {
		return { icon: "grid", label: "Chunkloader", value: "–",
			sub: settings.tile && loaders(state).length > 0 ? t("tile.none") : t("dial.noLoaders"), tone: "off" };
	}

	protected override chosen(pages: Page[], settings: LoaderSettings): number {
		return settings.tile ? pages.findIndex((page) => `mrchunks/${page.page}` === settings.tile || page.page === settings.tile) : 0;
	}

	protected override async use(action: Action<LoaderSettings>, state: DeckState, _settings: LoaderSettings, page: Page | undefined): Promise<void> {
		const tile = loaders(state).find((t) => t.id === page?.page);
		if (!tile || !tile.pressable || !this.mayControl(state)) {
			await this.refuse(action);
			return;
		}
		await this.act(action, { action: "module", module: tile.module, tile: tile.id });
	}

	protected override options(state: DeckState | null): JsonValue {
		return { tiles: loaders(state).map((tile) => ({ value: `${tile.module}/${tile.id}`, label: tile.title })) };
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

type StatSettings = { stat?: string };

/** One of the own game statistics (chosen in the settings of the key); on a dial, turning goes through all of them. */
@action({ UUID: "at.marcelr.mradmin.stats" })
export class StatsCard extends CardAction<StatSettings> {
	protected override pages(state: DeckState): Page[] {
		return (state.stats ?? []).map((stat) => {
			const { value, unit } = compact(stat.value, lang());
			return { icon: "chart", label: statName(stat.key), value, unit: unit || undefined, sub: t("stats.title"), tone: "info", page: "/stats" };
		});
	}

	protected override empty(): Page {
		return { icon: "chart", label: t("stats.title"), value: "–", tone: "off", page: "/stats" };
	}

	protected override chosen(_pages: Page[], settings: StatSettings): number {
		const key = settings.stat ?? "play-time";
		return Math.max(0, (connection.state?.stats ?? []).findIndex((stat) => stat.key === key));
	}

	protected override options(state: DeckState | null): JsonValue {
		return { stats: (state?.stats ?? []).map((s) => ({ value: s.key, label: statName(s.key) })) };
	}
}
