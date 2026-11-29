/**
 * The connection both plugins (MRadmin and MRadmin Team) share: a small file in the user folder of this computer, so
 * an admin connects once and both plugins use the same device at MRadmin. Every change (connected, key, disconnected)
 * is written with a time; a plugin takes over a newer state from the file, and writes its own when the file is
 * missing (connected before the file existed). The Stream Deck app keeps its own settings in the user folder too -
 * the file is readable only by this user where the system allows it.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export type SharedConnection = {
	url?: string;
	token?: string;
	player?: string;
	/** when this state was written (ms) */
	at: number;
};

function folder(): string {
	if (process.platform === "win32") {
		return path.join(process.env.APPDATA ?? path.join(os.homedir(), "AppData", "Roaming"), "MRstreamdeck");
	}
	if (process.platform === "darwin") {
		return path.join(os.homedir(), "Library", "Application Support", "MRstreamdeck");
	}
	return path.join(os.homedir(), ".config", "MRstreamdeck");
}

const FILE = path.join(folder(), "connection.json");

/** The shared state, or null if there is none (or it cannot be read). */
export function readShared(): SharedConnection | null {
	try {
		const data = JSON.parse(fs.readFileSync(FILE, "utf8"));
		return data && typeof data.at === "number" ? (data as SharedConnection) : null;
	} catch {
		return null;
	}
}

/** Writes the state for the other plugin. Errors are ignored - each plugin still works on its own. */
export function writeShared(state: SharedConnection): void {
	try {
		fs.mkdirSync(folder(), { recursive: true });
		const temp = FILE + ".tmp";
		fs.writeFileSync(temp, JSON.stringify(state), { mode: 0o600 });
		fs.renameSync(temp, FILE);
	} catch {
		// not writable: the plugins then connect separately
	}
}
