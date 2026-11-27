/**
 * The player cards (server, chunk loader, statistics): made to be read on the real device - a small key is shown at
 * 72 pixels, so only three things with big type: a label with symbol at the top, the value large in the middle (long
 * texts wrap into two lines), one short line below. At the bottom a bar in the colour of the state; a card that goes
 * through several pages shows them as segments there (the current one bright).
 * The same card is drawn for a key (144 x 144) and for the touch strip of a dial on the Stream Deck + (200 x 100).
 */
import { COLORS, escape, fit, FONT, ICONS, type Icon, type Tone } from "./render";

export type Card = {
	icon: Icon;
	label: string;
	value: string;
	sub?: string;
	tone: Tone;
	/** the whole card lights up (second press asked) */
	flash?: boolean;
};

/** Where in a row of pages the card is (segments in the bar). */
export type Steps = { index: number; count: number };

/** Brighter than "muted" of the keys - small grey text is hard to read on the device. */
const LABEL = "#b8c0cd";

/** Splits a text into lines of at most {@code width} pixels at that size (words kept whole where possible). */
function wrap(text: string, size: number, width: number, lines: number): string[] | null {
	const words = text.split(/\s+/).filter(Boolean);
	const out: string[] = [];
	let line = "";
	for (const word of words) {
		const next = line ? `${line} ${word}` : word;
		if (fit(next, size, size, width, true).text === next) {
			line = next;
		} else {
			if (line) out.push(line);
			line = word;
		}
	}
	if (line) out.push(line);
	return out.length <= lines && out.every((l) => fit(l, size, size, width, true).text === l) ? out : null;
}

/** The value: one line as big as fits, else two lines, else two lines cut with "…". */
function valueLines(text: string, max: number, minOne: number, minTwo: number, width: number): { lines: string[]; size: number } {
	const one = fit(text, max, minOne, width, true);
	if (one.text === text) {
		return { lines: [text], size: one.size };
	}
	for (let size = minOne - 2; size >= minTwo; size--) {
		const lines = wrap(text, size, width, 2);
		if (lines) {
			return { lines, size };
		}
	}
	const first = wrap(text, minTwo, width, 99) ?? [text];
	const rest = first.slice(1).join(" ");
	return { lines: [first[0]!, fit(rest, minTwo, minTwo, width, true).text], size: minTwo };
}

/** The bar at the bottom: one block, or segments (current bright), or with many pages a moving piece on a track. */
function bar(x: number, y: number, w: number, h: number, color: string, steps?: Steps): string {
	if (!steps || steps.count <= 1) {
		return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
	}
	if (steps.count > 8) {
		const piece = Math.max(h * 2, w / steps.count);
		const at = x + ((w - piece) * steps.index) / (steps.count - 1);
		return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" opacity="0.25"/>`
			+ `<rect x="${at.toFixed(1)}" y="${y}" width="${piece.toFixed(1)}" height="${h}" fill="${color}"/>`;
	}
	const gap = 4;
	const seg = (w - gap * (steps.count - 1)) / steps.count;
	return Array.from({ length: steps.count }, (_, i) =>
		`<rect x="${(x + i * (seg + gap)).toFixed(1)}" y="${y}" width="${seg.toFixed(1)}" height="${h}" fill="${color}" opacity="${i === steps.index ? 1 : 0.25}"/>`).join("");
}

type Layout = {
	w: number; h: number;
	icon: { x: number; y: number; scale: number };
	label: { x: number; y: number; max: number; min: number; width: number };
	value: { center: number; centerWithSub: number; max: number; minOne: number; minTwo: number; width: number };
	sub: { y: number; max: number; min: number; width: number };
	bar: { x: number; y: number; w: number; h: number };
};

const KEY: Layout = {
	w: 144, h: 144,
	icon: { x: 11, y: 11, scale: 1.1 },
	label: { x: 44, y: 33, max: 24, min: 17, width: 92 },
	value: { center: 86, centerWithSub: 74, max: 52, minOne: 28, minTwo: 20, width: 130 },
	sub: { y: 122, max: 20, min: 15, width: 132 },
	bar: { x: 0, y: 132, w: 144, h: 12 },
};

const DIAL: Layout = {
	w: 200, h: 100,
	icon: { x: 8, y: 6, scale: 0.85 },
	label: { x: 34, y: 22, max: 18, min: 13, width: 158 },
	value: { center: 58, centerWithSub: 49, max: 34, minOne: 22, minTwo: 15, width: 188 },
	sub: { y: 83, max: 15, min: 11, width: 188 },
	bar: { x: 0, y: 94, w: 200, h: 6 },
};

function draw(card: Card, steps: Steps | undefined, l: Layout): string {
	const color = COLORS[card.tone];
	const ink = card.flash ? COLORS.background : COLORS.text;
	const soft = card.flash ? COLORS.background : LABEL;
	const label = fit(card.label, l.label.max, l.label.min, l.label.width, true);
	const value = valueLines(card.value, l.value.max, l.value.minOne, l.value.minTwo, l.value.width);
	const sub = card.sub ? fit(card.sub, l.sub.max, l.sub.min, l.sub.width) : null;
	const center = sub ? l.value.centerWithSub : l.value.center;
	const lineHeight = value.size * 1.08;
	const firstBaseline = center - ((value.lines.length - 1) * lineHeight) / 2 + value.size * 0.35;
	const parts = [
		`<svg xmlns="http://www.w3.org/2000/svg" width="${l.w}" height="${l.h}" viewBox="0 0 ${l.w} ${l.h}">`,
		`<rect width="${l.w}" height="${l.h}" fill="${card.flash ? color : COLORS.background}"/>`,
		card.flash ? "" : `<rect width="${l.w}" height="${l.h}" fill="${color}" opacity="0.08"/>`,
		`<g transform="translate(${l.icon.x} ${l.icon.y}) scale(${l.icon.scale})" fill="none" stroke="${card.flash ? COLORS.background : color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[card.icon]}"/></g>`,
		`<text x="${l.label.x}" y="${l.label.y}" font-family="${FONT}" font-size="${label.size}" font-weight="700" fill="${soft}">${escape(label.text)}</text>`,
		...value.lines.map((line, i) =>
			`<text x="${l.w / 2}" y="${(firstBaseline + i * lineHeight).toFixed(1)}" text-anchor="middle" font-family="${FONT}" font-size="${value.size}" font-weight="800" fill="${ink}">${escape(line)}</text>`),
		sub ? `<text x="${l.w / 2}" y="${l.sub.y}" text-anchor="middle" font-family="${FONT}" font-size="${sub.size}" font-weight="600" fill="${soft}">${escape(sub.text)}</text>` : "",
		card.flash ? "" : bar(l.bar.x, l.bar.y, l.bar.w, l.bar.h, color, steps),
		`</svg>`,
	];
	return "data:image/svg+xml;charset=utf8," + encodeURIComponent(parts.join(""));
}

/** The card on a key. */
export function cardKey(card: Card, steps?: Steps): string {
	return draw(card, steps, KEY);
}

/** The card on the touch strip of a dial. */
export function cardDial(card: Card, steps?: Steps): string {
	return draw(card, steps, DIAL);
}
