// The team plugin uses the same settings window and dial layout as the player plugin: copied over before every build,
// so they exist only once in the repository (at.marcelr.mradmin.sdPlugin/ui and /layouts).
import fs from "node:fs";

const from = "at.marcelr.mradmin.sdPlugin";
const to = "at.marcelr.mradmin.team.sdPlugin";
for (const dir of ["ui", "layouts"]) {
	fs.rmSync(`${to}/${dir}`, { recursive: true, force: true });
	fs.cpSync(`${from}/${dir}`, `${to}/${dir}`, { recursive: true });
}
console.log(`Copied ui and layouts into ${to}`);
