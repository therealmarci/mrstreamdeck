/**
 * The player cards (server, chunk loader, statistics) in design B "centred with symbol" - made to be read at the real
 * size of a key (72 px on a Stream Deck MK.2): the symbol in a tinted circle at the top, the value as the hero in the
 * middle (a unit like "min" small next to it), the label below, the state as a frame all around (readable from any
 * angle) and page dots when the card goes through several pages. Type comes in fixed steps (never squeezed to fit);
 * long texts wrap into two lines.
 * The same card is drawn for a key (144 x 144) and, laid out side by side, for the touch strip of a dial (200 x 100).
 */
import { COLORS, escape, FONT, ICONS, type Icon, measure as rough, svgUrl, type Tone } from "./render";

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

/** Width of a text at weight 500-600: the rough measure of the keys is made for extra bold and runs about 15 % wide. */
function measure(text: string, size: number, bold = false): number {
	return rough(text, size, bold) * 0.86;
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

/** The state as a frame all around the card - readable from any angle, unlike a thin bar at the bottom. */
function frame(w: number, h: number, inset: number, stroke: number, radius: number, color: string): string {
	return `<rect x="${inset}" y="${inset}" width="${w - 2 * inset}" height="${h - 2 * inset}" rx="${radius}" fill="none" stroke="${color}" stroke-width="${stroke}"/>`;
}

/** The card on a key (144 x 144). */
export function cardKey(card: Card, steps?: Steps): string {
	const color = COLORS[card.tone];
	const flash = card.flash === true;
	const ink = flash ? COLORS.background : COLORS.text;
	const soft = flash ? COLORS.background : LABEL;
	const value = layoutValue(card, [42, 34, 28], [19, 16], 116);
	const labelText = measure(card.label, 19) <= 116 ? card.label : shorten(card.label, 19, 116);
	const lines = value.kind === "lines";
	const paging = steps !== undefined && steps.count > 1;
	const parts = [
		`<rect width="144" height="144" fill="${flash ? color : COLORS.background}"/>`,
		flash ? "" : frame(144, 144, 4, 7, 22, color),
		symbol(card.icon, 72, 34, 16, color, flash),
		valueSvg(value, 72, lines ? (paging ? 84 : 88) : (paging ? 72 : 78), "middle", ink, flash ? COLORS.background : SOFT),
		lines ? "" : `<text x="72" y="${paging ? 112 : 116}" text-anchor="middle" font-family="${FONT}" font-size="19" font-weight="600" fill="${soft}">${escape(labelText)}</text>`,
		paging ? dots(steps, 72, 126, flash ? COLORS.background : color) : "",
	];
	return svg(144, 144, parts);
}

/** The card on the touch strip of a dial (200 x 100): symbol left, value and caption beside it, framed like a key. */
export function cardDial(card: Card, steps?: Steps): string {
	const color = COLORS[card.tone];
	const flash = card.flash === true;
	const ink = flash ? COLORS.background : COLORS.text;
	const soft = flash ? COLORS.background : LABEL;
	const value = layoutValue(card, [32, 27, 23], [16, 14], 118);
	const captionFull = [card.label, card.sub].filter(Boolean).join(" · ");
	const caption = measure(captionFull, 15) <= 112 ? captionFull : shorten(captionFull, 15, 112);
	const lines = value.kind === "lines";
	const paging = steps !== undefined && steps.count > 1;
	const parts = [
		`<rect width="200" height="100" fill="${flash ? color : COLORS.background}"/>`,
		flash ? "" : frame(200, 100, 3, 5, 14, color),
		symbol(card.icon, 38, 50, 18, color, flash),
		valueSvg(value, 70, lines ? 46 : (paging ? 38 : 42), "start", ink, flash ? COLORS.background : SOFT),
		lines ? "" : `<text x="70" y="${paging ? 64 : 70}" font-family="${FONT}" font-size="15" font-weight="600" fill="${soft}">${escape(caption)}</text>`,
		paging ? dots(steps, 129, 81, flash ? COLORS.background : color) : "",
	];
	return svg(200, 100, parts);
}
