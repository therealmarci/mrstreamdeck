// Settings window of every MRadmin key. Talks with the Stream Deck app over its WebSocket: the connection (address,
// code, key) goes to the plugin, which answers with its status - the key itself never comes back here. Settings of
// the single key (e.g. the tickets view) are stored with the key.

const TEXTS = {
	de: {
		connection: "Verbindung",
		address: "Server-Adresse",
		name: "Name",
		connectCode: "Mit Code verbinden",
		withKey: "Mit Schlüssel verbinden",
		key: "Schlüssel",
		connectKey: "Verbinden",
		keyHint: "Den Schlüssel erzeugst du in der Weboberfläche unter Konto → Geräte → Stream Deck.",
		openBrowser: "Im Browser bestätigen",
		cancel: "Abbrechen",
		disconnect: "Trennen",
		linkHint: "Bestätige den Code im Spiel mit <code>/web link {code}</code> oder im Browser. Er gilt 5 Minuten.",
		"status.setup": "Nicht verbunden",
		"status.linking": "Wartet auf Bestätigung",
		"status.ok": "Verbunden als {player}",
		"mode.view": "Nur anzeigen",
		"mode.control": "Darf schalten",
		"status.offline": "Server nicht erreichbar",
		"status.signed-out": "Abgemeldet - neu verbinden",
		"status.no-permission": "Kein Recht (mradmin.deck)",
		"status.off": "Am Server ausgeschaltet",
		"error.unreachable": "Unter dieser Adresse antwortet nichts.",
		"error.no-mradmin": "Unter dieser Adresse läuft keine MRadmin-Weboberfläche.",
		"error.deck-off": "Stream Decks sind auf diesem Server ausgeschaltet.",
		"error.expired": "Der Code ist abgelaufen - bitte neu verbinden.",
		"error.key-wrong": "Der Schlüssel stimmt nicht.",
		"error.rate-limit": "Zu viele Versuche - kurz warten.",
		"error.no-url": "Bitte die Adresse eingeben.",
		metric: "Wert",
		metricMspt: "Tick-Zeit",
		minutes: "Countdown",
		restartHint: "Zweimal drücken startet den Neustart. Läuft einer, bricht zweimal Drücken ihn ab. Notfall-Neustarts gehen nur im Browser.",
		preset: "Vorlage",
		announceHint: "Zweimal drücken sendet die Vorlage. Nur Vorlagen ohne einzusetzende Werte.",
		tile: "Taste",
		contentsTitle: "Inhalt",
		loaderTitle: "Chunkloader",
		aliasTitle: "Anzeigename",
		aliasHint: "Nur auf dem Stream Deck - im Spiel behält der Chunkloader seinen Namen. Leer = echter Name.",
		displayTitle: "Anzeige",
		settingsTitle: "Einstellungen",
		seconds: "Pro Seite",
		secondsHint: "Gilt, wenn mehrere Inhalte an sind - sie wechseln dann nach dieser Zeit. Ein Inhalt bleibt fest stehen.",
		"hint.server": "Ziehen ändert die Reihenfolge. Warnungen stehen immer zuerst, eine laufende Wartung verdrängt alle anderen Seiten.",
		"hint.chunkloader": "Drücken schaltet den Chunkloader an oder aus. Am Drehregler wählt Drehen einen anderen.",
		"hint.chunkloaderDial": "Schalte die Chunkloader ein, durch die das Drehen blättern soll, und zieh sie in die Reihenfolge. Drücken schaltet den gezeigten an oder aus.",
		"conn.ok": "verbunden",
		"hint.stats": "Ziehen ändert die Reihenfolge. Große Zahlen werden gerundet (12,3 Tsd.).",
		drag: "Ziehen zum Sortieren",
		auto: "Automatisch (erste)",
		nothing: "Noch nichts da",
	},
	en: {
		connection: "Connection",
		address: "Server address",
		name: "Name",
		connectCode: "Connect with a code",
		withKey: "Connect with a key",
		key: "Key",
		connectKey: "Connect",
		keyHint: "Make the key in the web interface under Account → Devices → Stream Deck.",
		openBrowser: "Confirm in the browser",
		cancel: "Cancel",
		disconnect: "Disconnect",
		linkHint: "Confirm the code in game with <code>/web link {code}</code> or in the browser. It works for 5 minutes.",
		"status.setup": "Not connected",
		"status.linking": "Waiting for confirmation",
		"status.ok": "Connected as {player}",
		"mode.view": "View only",
		"mode.control": "May switch",
		"status.offline": "Server unreachable",
		"status.signed-out": "Signed out - connect again",
		"status.no-permission": "No permission (mradmin.deck)",
		"status.off": "Switched off on the server",
		"error.unreachable": "Nothing answers at this address.",
		"error.no-mradmin": "There is no MRadmin web interface at this address.",
		"error.deck-off": "Stream Decks are switched off on this server.",
		"error.expired": "The code has expired - please connect again.",
		"error.key-wrong": "The key is wrong.",
		"error.rate-limit": "Too many attempts - wait a moment.",
		"error.no-url": "Please enter the address.",
		metric: "Value",
		metricMspt: "Tick time",
		minutes: "Countdown",
		restartHint: "Press twice to start the restart. While one runs, pressing twice cancels it. Emergency restarts only work in the browser.",
		preset: "Template",
		announceHint: "Press twice to send the template. Only templates without values to fill in.",
		tile: "Key",
		contentsTitle: "Contents",
		loaderTitle: "Chunk loader",
		aliasTitle: "Display name",
		aliasHint: "Only on the Stream Deck - in game the chunk loader keeps its name. Empty = real name.",
		displayTitle: "Display",
		settingsTitle: "Settings",
		seconds: "Per page",
		secondsHint: "Counts when several contents are on - they then change after this time. A single content stays.",
		"hint.server": "Drag to change the order. Warnings always come first, a running maintenance replaces all other pages.",
		"hint.chunkloader": "Pressing switches the chunk loader on or off. On a dial, turning picks another one.",
		"hint.chunkloaderDial": "Switch on the chunk loaders turning should go through and drag them into order. Pressing switches the one shown on or off.",
		"conn.ok": "connected",
		"hint.stats": "Drag to change the order. Big numbers are rounded (12.3k).",
		drag: "Drag to sort",
		auto: "Automatic (first)",
		nothing: "Nothing there yet",
	},
};

let socket;
let context;
let actionId;
let settings = {};
let texts = TEXTS.en;
let lastStatus = "";
/** The settings window belongs to a dial of the Stream Deck + (not a key). */
let isDial = false;

const $ = (id) => document.getElementById(id);
const t = (key, values = {}) => (texts[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => values[k] ?? "");
const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function send(event, payload) {
	socket.send(JSON.stringify({ event, context, action: actionId, payload }));
}

function toPlugin(payload) {
	send("sendToPlugin", payload);
}

/** Called by the Stream Deck app when the window opens. */
// eslint-disable-next-line no-unused-vars
function connectElgatoStreamDeckSocket(port, uuid, registerEvent, info, actionInfo) {
	context = uuid;
	const app = JSON.parse(info);
	const action = JSON.parse(actionInfo);
	actionId = action.action;
	isDial = action.controller === "Encoder";
	settings = action.payload?.settings ?? {};
	texts = String(app.application?.language ?? "en").startsWith("de") ? TEXTS.de : TEXTS.en;

	for (const el of document.querySelectorAll("[data-t]")) {
		el.textContent = t(el.dataset.t);
	}
	for (const block of document.querySelectorAll("section.key")) {
		block.hidden = !block.dataset.action.split(" ").includes(actionId);
	}
	for (const field of document.querySelectorAll("[data-setting]")) {
		if (settings[field.dataset.setting] !== undefined) {
			field.value = settings[field.dataset.setting];
		}
		field.addEventListener("change", () => {
			settings[field.dataset.setting] = field.value;
			send("setSettings", settings);
		});
	}
	setupCard();
	$("name").value = "Stream Deck";

	socket = new WebSocket("ws://127.0.0.1:" + port);
	socket.onopen = () => {
		socket.send(JSON.stringify({ event: registerEvent, uuid }));
		toPlugin({ type: "status" });
	};
	socket.onmessage = (message) => {
		const data = JSON.parse(message.data);
		if (data.event === "sendToPropertyInspector" && data.payload?.type === "status") {
			show(data.payload);
		}
	};
}

/** Fills the choices of this key (statistics, countdowns, templates, plugin keys) - the selection stays. */
function fill(options) {
	for (const select of document.querySelectorAll("select[data-options]")) {
		const list = options?.[select.dataset.options];
		if (!Array.isArray(list)) {
			continue;
		}
		const current = settings[select.dataset.setting] ?? "";
		const items = list.map((o) => (typeof o === "object" ? o : { value: String(o), label: select.dataset.options === "minutes" ? o + " min" : String(o) }));
		const auto = ["tiles", "presets"].includes(select.dataset.options) ? [{ value: "", label: t(items.length ? "auto" : "nothing") }] : [];
		if (current && !items.some((o) => o.value === current)) {
			items.push({ value: current, label: current });
		}
		select.innerHTML = [...auto, ...items].map((o) => `<option value="${escape(o.value)}">${escape(o.label)}</option>`).join("");
		select.value = current;
	}
}

function show(s) {
	fill(s.options);
	contents(s.options);
	// the connection unfolds by itself when something is to do there, and folds once connected
	if (s.status !== lastStatus) {
		$("connBox").open = s.status !== "ok";
		lastStatus = s.status;
	}
	const tone = s.status === "ok" ? "ok" : s.status === "linking" ? "warn" : s.status === "setup" ? "" : "bad";
	$("dot").className = "dot " + tone;
	if (s.status === "ok") {
		$("who").textContent = s.player;
		$("where").textContent = s.server ? " · " + s.server : "";
		$("mode").hidden = false;
		$("mode").textContent = t(s.control ? "mode.control" : "mode.view");
		$("mode").className = "badge" + (s.control ? " on" : "");
	} else {
		$("who").textContent = t("status." + s.status, { player: s.player });
		$("where").textContent = "";
		$("mode").hidden = true;
	}
	$("setup").hidden = !["setup", "signed-out", "off", "offline", "no-permission"].includes(s.status) || (s.status === "offline" && s.player);
	$("linking").hidden = s.status !== "linking";
	$("connected").hidden = !["ok", "offline", "no-permission"].includes(s.status) || !s.player;
	if (s.url && !$("url").value) {
		$("url").value = s.url;
	}
	$("code").textContent = s.code;
	$("linkHint").innerHTML = t("linkHint", { code: escape(s.code) });
	$("openLink").hidden = !s.linkUrl;
	$("error").hidden = !s.error;
	$("error").textContent = s.error ? t("error." + s.error) : "";
	for (const b of document.querySelectorAll("button")) {
		b.disabled = false;
	}
}

function busy() {
	for (const b of document.querySelectorAll("button")) {
		b.disabled = true;
	}
}

$("connect").addEventListener("click", () => {
	busy();
	toPlugin({ type: "connect", url: $("url").value, name: $("name").value });
});
$("useKey").addEventListener("click", () => {
	busy();
	toPlugin({ type: "key", url: $("url").value, key: $("key").value });
	$("key").value = "";
});
$("openLink").addEventListener("click", () => toPlugin({ type: "open-link" }));
$("cancel").addEventListener("click", () => toPlugin({ type: "cancel" }));
$("disconnect").addEventListener("click", () => toPlugin({ type: "disconnect" }));

// ------------------------------------------------------------------ player cards

/** The ids the choice list was last built from - rebuilt only when they change (never while dragging). */
let contentsKey = "";
let defaults = [];
let dragged = null;
/** content id -> its name, for the placeholder of the display name */
let labels = {};

/** The chosen content of a single-content card (chunk loader) - the one the display name belongs to. */
function chosenOne() {
	return $("pick").value || null;
}

/** Shows the display name of the chosen loader (its real name as placeholder). */
function showAlias() {
	const id = chosenOne();
	const field = $("alias");
	field.disabled = !id;
	field.value = id && settings.aliases ? settings.aliases[id] ?? "" : "";
	field.placeholder = id ? (labels[id] ?? "").replace(/ ([^)]*)$/, "") : "";
}

/** The time per page (button row) and the hint of the card; the content list comes with the first status. */
function setupCard() {
	const card = document.querySelector("section.card");
	if (card.hidden) {
		return;
	}
	const kind = actionId.split(".").pop();
	$("contentsHint").textContent = t("hint." + kind + (kind === "chunkloader" && isDial ? "Dial" : ""));
	$("contentsTitle").textContent = t(kind === "chunkloader" ? "loaderTitle" : "contentsTitle");
	const seconds = String(settings.seconds ?? "5");
	for (const button of $("seconds").querySelectorAll("button")) {
		button.classList.toggle("active", button.dataset.value === seconds);
		button.addEventListener("click", () => {
			settings.seconds = button.dataset.value;
			for (const b of $("seconds").querySelectorAll("button")) {
				b.classList.toggle("active", b === button);
			}
			send("setSettings", settings);
		});
	}
	$("pick").addEventListener("change", () => {
		settings.contents = $("pick").value ? [$("pick").value] : [];
		send("setSettings", settings);
		showAlias();
	});
	$("alias").addEventListener("change", () => {
		const id = chosenOne();
		if (!id) {
			return;
		}
		const aliases = { ...(settings.aliases ?? {}) };
		const name = $("alias").value.trim();
		if (name) {
			aliases[id] = name;
		} else {
			delete aliases[id];
		}
		settings.aliases = aliases;
		send("setSettings", settings);
	});
	const list = $("contents");
	list.addEventListener("dragover", (event) => {
		if (!dragged) {
			return;
		}
		event.preventDefault();
		const before = [...list.children].find((row) => row !== dragged
			&& event.clientY < row.getBoundingClientRect().top + row.offsetHeight / 2);
		if (before) {
			list.insertBefore(dragged, before);
		} else {
			list.appendChild(dragged);
		}
	});
}

/** Stores the order of the rows and which ones are on. */
function saveContents() {
	const rows = [...$("contents").children];
	settings.order = rows.map((row) => row.dataset.value);
	settings.contents = rows.filter((row) => row.querySelector("input").checked).map((row) => row.dataset.value);
	send("setSettings", settings);
}

/** The contents to choose as rows: grip to drag, name, switch - in the player's order, chosen ones switched on. */
function contents(options) {
	const card = document.querySelector("section.card");
	const list = options?.contents;
	if (card.hidden || !Array.isArray(list)) {
		return;
	}
	defaults = Array.isArray(options.defaults) ? options.defaults : [];
	const single = options.single === true;
	$("displayBlock").hidden = options.auto === false;
	$("aliasBlock").hidden = !single;
	labels = Object.fromEntries(list.map((c) => [c.value, c.label]));
	const key = JSON.stringify(list);
	if (key === contentsKey || dragged) {
		return;
	}
	contentsKey = key;
	const chosen = new Set(Array.isArray(settings.contents) ? settings.contents : defaults);
	// one content (chunk loader): a drop-down instead of the list of switches
	$("contents").hidden = single;
	$("pickLine").hidden = !single;
	if (single) {
		const pick = $("pick");
		pick.innerHTML = list.length === 0 ? `<option value="">${escape(t("nothing"))}</option>`
			: list.map((c) => `<option value="${escape(c.value)}">${escape(c.label)}</option>`).join("");
		const current = list.find((c) => chosen.has(c.value))?.value ?? list[0]?.value ?? "";
		pick.value = current;
		showAlias();
		return;
	}
	const order = Array.isArray(settings.order) ? settings.order : [];
	const rank = (value) => (order.includes(value) ? order.indexOf(value) : Number.MAX_SAFE_INTEGER);
	const sorted = list.map((choice, i) => ({ choice, i })).sort((a, b) => rank(a.choice.value) - rank(b.choice.value) || a.i - b.i);
	const ul = $("contents");
	ul.innerHTML = sorted.length === 0 ? `<li class="empty">${escape(t("nothing"))}</li>` : sorted.map(({ choice }) => `
		<li draggable="true" data-value="${escape(choice.value)}">
			<span class="grip" title="${escape(t("drag"))}">⋮⋮</span>
			<span class="name">${escape(choice.label)}</span>
			<label class="switch"><input type="checkbox"${chosen.has(choice.value) ? " checked" : ""} /><span></span></label>
		</li>`).join("");
	for (const row of ul.querySelectorAll("li[data-value]")) {
		row.querySelector("input").addEventListener("change", saveContents);
		row.addEventListener("dragstart", (event) => {
			dragged = row;
			row.classList.add("dragging");
			event.dataTransfer.effectAllowed = "move";
		});
		row.addEventListener("dragend", () => {
			row.classList.remove("dragging");
			dragged = null;
			saveContents();
		});
	}
}
