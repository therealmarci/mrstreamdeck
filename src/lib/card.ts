/**
 * The player cards (server, chunk loader, statistics) in design B "centred with symbol" - made to be read at the real
 * size of a key (72 px on a Stream Deck MK.2): the symbol in a tinted circle at the top, the value as the hero in the
 * middle (a unit like "min" small next to it), the label below, the state as a frame all around (readable from any
 * angle) and page dots when the card goes through several pages. Type comes in fixed steps (never squeezed to fit);
 * long texts wrap into two lines.
 * The same card is drawn for a key (144 x 144) and, laid out side by side, for the touch strip of a dial (200 x 100).
 */
import { COLORS, escape, FONT, ICONS, type Icon, svgUrl, type Tone } from "./render";

export type Card = {
	icon: Icon;
	label: string;
	value: string;
	/** small next to the value ("min", "/ 20") - found by itself for "12 min", "45 s", "36,5 h" */
	unit?: string;
	/** a second line, only shown on the wider dial strip */
	sub?: string;
	tone: Tone;
	/** the whole card lights up (second press asked) */
	flash?: boolean;
};

/** Where in a row of pages the card is (page dots). */
export type Steps = { index: number; count: number };

const SOFT = "#c4cbd6";
/** The label under the value - brighter than the grey of small texts, which is hard to read on the device. */
const LABEL = "#d3d9e2";

/**
 * Advance widths of Segoe UI (the font of the Stream Deck app on Windows; macOS falls back to a similar sans) in em -
 * close enough to keep texts inside the frame. Unknown characters count as a wide letter.
 */
const WIDTHS: Record<string, number> = {
	a: 0.53, b: 0.58, c: 0.46, d: 0.58, e: 0.53, f: 0.32, g: 0.58, h: 0.56, i: 0.24, j: 0.24, k: 0.49, l: 0.24, m: 0.85,
	n: 0.56, o: 0.59, p: 0.58, q: 0.58, r: 0.35, s: 0.43, t: 0.33, u: 0.56, v: 0.48, w: 0.73, x: 0.47, y: 0.48, z: 0.44,
	A: 0.64, B: 0.58, C: 0.63, D: 0.72, E: 0.51, F: 0.49, G: 0.7, H: 0.73, I: 0.28, J: 0.36, K: 0.58, L: 0.47, M: 0.91,
	N: 0.75, O: 0.76, P: 0.56, Q: 0.76, R: 0.6, S: 0.53, T: 0.52, U: 0.7, V: 0.62, W: 0.93, X: 0.59, Y: 0.56, Z: 0.56,
	"ä": 0.53, "ö": 0.59, "ü": 0.56, "Ä": 0.64, "Ö": 0.76, "Ü": 0.7, "ß": 0.57,
	" ": 0.27, ".": 0.27, ",": 0.27, ":": 0.27, ";": 0.27, "!": 0.3, "?": 0.45, "'": 0.22, '"': 0.38, "-": 0.39,
	"–": 0.5, "·": 0.27, "/": 0.38, "(": 0.3, ")": 0.3, "×": 0.6, "%": 0.83, "+": 0.68, "#": 0.6, "&": 0.76, "…": 0.8,
	"_": 0.48,
};

/** Width of a text in pixels at weight 500-600 (a little wider than regular). */
function measure(text: string, size: number, _bold = false): number {
	let em = 0;
	for (const c of text) {
		em += WIDTHS[c] ?? (c >= "0" && c <= "9" ? 0.53 : 0.62);
	}
	return em * size * 1.04;
}

/** Value and unit: an explicit unit, or a trailing time unit split off ("12 min" -> "12" + "min"). */
function split(card: Card): { value: string; unit: string } {
	if (card.unit) {
		return { value: card.value, unit: card.unit };
	}
	const m = /^(.+?) (s|min|h)$/.exec(card.value);
	return m ? { value: m[1]!, unit: m[2]! } : { value: card.value, unit: "" };
}

/** Greedy lines of a text at one size, words kept whole (a single word wider than the line stays as it is). */
function lines(text: string, size: number, width: number): string[] {
	const out: string[] = [];
	let line = "";
	for (const word of text.split(/\s+/).filter(Boolean)) {
		const next = line ? `${line} ${word}` : word;
		if (measure(next, size, true) <= width) {
			line = next;
		} else {
			if (line) out.push(line);
			line = word;
		}
	}
	if (line) out.push(line);
	return out;
}

/** The lines if they fit in at most {@code max} lines and none is too wide, else null. */
function wrap(text: string, size: number, width: number, max: number): string[] | null {
	const out = lines(text, size, width);
	return out.length <= max && out.every((l) => measure(l, size, true) <= width) ? out : null;
}

type Value = { kind: "one"; value: string; unit: string; size: number } | { kind: "lines"; lines: string[]; size: number };

/** The value in the first size step that fits; else wrapped into two lines; else two lines cut with "…". */
function layoutValue(card: Card, steps: number[], lineSteps: number[], width: number): Value {
	const { value, unit } = split(card);
	for (const size of steps) {
		const unitSize = Math.round(size * 0.45);
		const w = measure(value, size, true) + (unit ? measure(" " + unit, unitSize) : 0);
		if (w <= width) {
			return { kind: "one", value, unit, size };
		}
	}
	const text = unit ? `${value} ${unit}` : value;
	for (const size of lineSteps) {
		const lines = wrap(text, size, width, 2);
		if (lines) {
			return { kind: "lines", lines, size };
		}
	}
	const size = lineSteps[lineSteps.length - 1]!;
	const all = lines(text, size, width);
	const cut = (t: string) => (measure(t, size, true) <= width ? t : shorten(t, size, width));
	return { kind: "lines", lines: all.length <= 1 ? [cut(text)] : [cut(all[0]!), cut(all.slice(1).join(" "))], size };
}

/** A text cut with "…" until it fits. */
function shorten(text: string, size: number, width: number): string {
	let cut = text;
	while (cut.length > 1 && measure(cut + "…", size, true) > width) {
		cut = cut.slice(0, -1);
	}
	return cut.trimEnd() + "…";
}

/** The value as SVG text: one line (unit as a smaller tspan) or up to two centred lines. */
function valueSvg(v: Value, x: number, center: number, anchor: "middle" | "start", ink: string, soft: string): string {
	if (v.kind === "one") {
		const unit = v.unit
			? `<tspan font-size="${Math.round(v.size * 0.45)}" font-weight="500" fill="${soft}" dx="${Math.round(v.size * 0.12)}">${escape(v.unit)}</tspan>`
			: "";
		return `<text x="${x}" y="${(center + v.size * 0.35).toFixed(1)}" text-anchor="${anchor}" font-family="${FONT}" font-size="${v.size}" font-weight="600" fill="${ink}">${escape(v.value)}${unit}</text>`;
	}
	const lh = v.size * 1.18;
	const first = center - ((v.lines.length - 1) * lh) / 2 + v.size * 0.35;
	return v.lines.map((line, i) =>
		`<text x="${x}" y="${(first + i * lh).toFixed(1)}" text-anchor="${anchor}" font-family="${FONT}" font-size="${v.size}" font-weight="600" fill="${ink}">${escape(line)}</text>`).join("");
}

/** Page dots (current one larger, in the colour of the state). */
function dots(steps: Steps, cx: number, y: number, color: string): string {
	const count = Math.min(steps.count, 8);
	const index = steps.count > 8 ? Math.round((steps.index / (steps.count - 1)) * (count - 1)) : steps.index;
	return Array.from({ length: count }, (_, i) =>
		`<circle cx="${(cx - (count - 1) * 5 + i * 10).toFixed(1)}" cy="${y}" r="${i === index ? 3.2 : 2.3}" fill="${i === index ? color : COLORS.off}"/>`).join("");
}

function symbol(icon: Icon, cx: number, cy: number, r: number, color: string, flash: boolean): string {
	const size = r * 1.3;
	return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${flash ? COLORS.background : color}" opacity="${flash ? 0.25 : 0.16}"/>`
		+ `<g transform="translate(${(cx - size / 2).toFixed(1)} ${(cy - size / 2).toFixed(1)}) scale(${(size / 24).toFixed(3)})" fill="none" stroke="${flash ? COLORS.background : color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[icon]}"/></g>`;
}

function svg(w: number, h: number, body: string[]): string {
	return svgUrl(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body.join("")}</svg>`);
}

/** The state as a quiet frame all around the key - readable from any angle, unlike a thin bar at the bottom. */
function frame(color: string): string {
	return `<rect x="4" y="4" width="136" height="136" rx="22" fill="none" stroke="${color}" stroke-width="4" opacity="0.7"/>`;
}

/**
 * A label in the first size step that fits - names players type themselves (chunk loaders, warnings) can be long;
 * only below the smallest step is it cut with "…".
 */
function fitLabel(text: string, steps: number[], width: number, twoLines: boolean): { lines: string[]; size: number } {
	for (const size of steps) {
		if (measure(text, size) <= width) {
			return { lines: [text], size };
		}
	}
	const size = steps[steps.length - 1]!;
	if (twoLines) {
		// room for a second line: break between words, cut only what is left after it
		const all = lines(text, size, width);
		if (all.length > 1) {
			const second = all.slice(1).join(" ");
			const cut = (t: string) => (measure(t, size) <= width ? t : shorten(t, size, width));
			return { lines: [cut(all[0]!), cut(second)], size };
		}
	}
	return { lines: [shorten(text, size, width)], size };
}

/** The label lines as SVG text. */
function labelSvg(label: { lines: string[]; size: number }, x: number, y: number, anchor: "middle" | "start", fill: string): string {
	const lh = label.size * 1.15;
	return label.lines.map((line, i) =>
		`<text x="${x.toFixed(1)}" y="${(y + i * lh).toFixed(1)}" text-anchor="${anchor}" font-family="${FONT}" font-size="${label.size}" font-weight="600" fill="${fill}">${escape(line)}</text>`).join("");
}

/**
 * The card on a key (144 x 144). {@code ring} = the state of the frame, set by the card (the server card, for example,
 * is blue in normal times whatever page it shows); without it the frame follows the page.
 */
export function cardKey(card: Card, steps?: Steps, ring?: Tone): string {
	const color = COLORS[card.tone];
	const flash = card.flash === true;
	const ink = flash ? COLORS.background : COLORS.text;
	const soft = flash ? COLORS.background : LABEL;
	const value = layoutValue(card, [42, 34, 28], [19, 16], 116);
	const lines = value.kind === "lines";
	const paging = steps !== undefined && steps.count > 1;
	const label = fitLabel(card.label, [19, 16, 14], 116, !paging);
	const twoLabels = label.lines.length > 1;
	const parts = [
		`<rect width="144" height="144" fill="${flash ? color : COLORS.background}"/>`,
		flash ? "" : frame(COLORS[ring ?? card.tone]),
		symbol(card.icon, 72, 34, 16, color, flash),
		valueSvg(value, 72, lines ? (paging ? 84 : 88) : paging ? 72 : twoLabels ? 70 : 78, "middle", ink, flash ? COLORS.background : SOFT),
		lines ? "" : labelSvg(label, 72, paging ? 112 : twoLabels ? 104 : 116, "middle", soft),
		paging ? dots(steps, 72, 126, flash ? COLORS.background : color) : "",
	];
	return svg(144, 144, parts);
}

/** Width of the value as drawn by {@link valueSvg}. */
function valueWidth(v: Value): number {
	if (v.kind === "lines") {
		return Math.max(...v.lines.map((l) => measure(l, v.size, true)));
	}
	const unit = v.unit ? Math.round(v.size * 0.12) + measure(v.unit, Math.round(v.size * 0.45)) : 0;
	return measure(v.value, v.size, true) + unit;
}

/** The strip around the dials, slightly darker than their panels - so dials side by side stand apart without colour. */
const STRIP = "#0d0f12";
const PANEL = "#1a1e24";

/**
 * The card on the touch strip of a dial (200 x 100): a quiet panel per dial (dials side by side stand apart), symbol
 * and text as one group centred on it. No frame - the state is a ring around the symbol ({@code ring}, set by the
 * card like the frame of a key); only the label, no second line.
 */
export function cardDial(card: Card, steps?: Steps, ring?: Tone): string {
	const color = COLORS[card.tone];
	const flash = card.flash === true;
	const ink = flash ? COLORS.background : COLORS.text;
	const soft = flash ? COLORS.background : LABEL;
	const r = 19;
	const gap = 14;
	const room = 200 - 20 - (2 * r + gap);
	const value = layoutValue(card, [32, 27, 23], [16, 14], room);
	const lines = value.kind === "lines";
	const paging = steps !== undefined && steps.count > 1;
	const label = fitLabel(card.label, [15, 13, 12], room, !paging);
	const twoLabels = label.lines.length > 1;
	const textWidth = Math.max(valueWidth(value), lines ? 0 : Math.max(...label.lines.map((l) => measure(l, label.size))));
	const left = Math.max(10, (200 - (2 * r + gap + textWidth)) / 2);
	const cy = 44; // the same height with and without page dots, so dials side by side line up
	const textX = left + 2 * r + gap;
	const parts = [
		`<rect width="200" height="100" fill="${STRIP}"/>`,
		`<rect x="3" y="3" width="194" height="94" rx="12" fill="${flash ? color : PANEL}"/>`,
		symbol(card.icon, left + r, cy, r, color, flash),
		`<circle cx="${(left + r).toFixed(1)}" cy="${cy}" r="${r}" fill="none" stroke="${flash ? COLORS.background : COLORS[ring ?? card.tone]}" stroke-width="3"/>`,
		valueSvg(value, textX, lines ? cy : twoLabels ? cy - 14 : cy - 9, "start", ink, flash ? COLORS.background : SOFT),
		lines ? "" : labelSvg(label, textX, twoLabels ? cy + 14 : cy + 21, "start", soft),
		paging ? dots(steps, 100, 87, flash ? COLORS.background : color) : "",
	];
	return svg(200, 100, parts);
}
