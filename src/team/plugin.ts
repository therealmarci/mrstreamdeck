// MRadmin Team: the keys and dials for the team of a server (own plugin, own connection to MRadmin).
import streamDeck from "@elgato/streamdeck";
import { connection } from "../lib/connection";
import { PerformanceDial, RestartDial } from "./dials";
import {
	AdminModeAction,
	AlertsAction,
	AnnounceAction,
	MaintenanceAction,
	PerformanceAction,
	RestartAction,
	StaffChatAction,
	WaitroomAction,
} from "./keys";
import { ChunkWarningsAction, ReviewAction } from "./plugins";
import { TicketsAction } from "./tickets";

// Never "trace": it would write the messages with the key of the Stream Deck into the log.
streamDeck.logger.setLevel("info");

for (const action of [
	new TicketsAction(), new PerformanceAction(), new AlertsAction(), new ChunkWarningsAction(), new ReviewAction(),
	new MaintenanceAction(), new WaitroomAction(), new StaffChatAction(), new AdminModeAction(), new RestartAction(),
	new AnnounceAction(), new PerformanceDial(), new RestartDial(),
]) {
	streamDeck.actions.registerAction(action);
}

await streamDeck.connect();
await connection.init();
