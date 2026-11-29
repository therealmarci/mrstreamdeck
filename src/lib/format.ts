/** "in 12 min", "in 45 s", "in 2:05 h" style countdown (keys refresh every few seconds - minutes are enough). */
export function countdown(ms: number): string {
	const s = Math.max(0, Math.round(ms / 1000));
	if (s < 120) {
		return `${s} s`;
	}
	const m = Math.round(s / 60);
	if (m < 120) {
		return `${m} min`;
	}
	return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} h`;
}

/** 19.96 -> "20,0" (German) or "20.0". */
export function decimal(value: number, lang: "de" | "en"): string {
	const text = value.toFixed(1);
	return lang === "de" ? text.replace(".", ",") : text;
}

/** German and English names of the big steps (thousand, million, billion). */
const STEPS: Record<"de" | "en", [number, string][]> = {
	de: [[1e9, "Mrd."], [1e6, "Mio."], [1e3, "Tsd."]],
	en: [[1e9, "B"], [1e6, "M"], [1e3, "k"]],
};

/**
 * A number as MRadmin formats it ("1.234.567", "12.345,6 km", "36,7 h") made short enough for a key: at most four
 * digits stay visible - "1.234" stays, "12.345" becomes "12,3" + "Tsd.", "1.234.567" becomes "1,23" + "Mio."; from
 * 1,000 on without decimals. The unit of the statistic (h, km) stays behind the step. Not a number: unchanged.
 */
export function compact(raw: string, lang: "de" | "en"): { value: string; unit: string } {
	const m = /^([\d.,\s  ]+?)(?:\s+(.+))?$/.exec(raw.trim());
	if (!m) {
		return { value: raw, unit: "" };
	}
	const [thousands, point] = lang === "de" ? [".", ","] : [",", "."];
	const number = Number(m[1]!.replace(/[\s  ]/g, "").split(thousands).join("").replace(point, "."));
	if (!Number.isFinite(number)) {
		return { value: raw, unit: "" };
	}
	const unit = m[2] ?? "";
	const show = (n: number, digits: number) =>
		n.toLocaleString(lang === "de" ? "de-DE" : "en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits });
	if (Math.abs(number) < 1000) {
		return { value: m[1]!.trim(), unit };
	}
	if (Math.abs(number) < 10_000) {
		return { value: show(Math.round(number), 0), unit };
	}
	for (const [size, name] of STEPS[lang]) {
		if (Math.abs(number) >= size) {
			const n = number / size;
			const digits = Math.abs(n) < 10 ? 2 : Math.abs(n) < 100 ? 1 : 0;
			return { value: show(n, digits), unit: unit ? `${name} ${unit}` : name };
		}
	}
	return { value: m[1]!.trim(), unit };
}
