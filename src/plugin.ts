import streamDeck from "@elgato/streamdeck";
import { ChunkloaderCard, ServerCard, StatsCard } from "./actions/cards";
import { PerformanceDial, RestartDial } from "./actions/dials";
import { ChunkWarningsAction, ReviewAction } from "./actions/plugins";
import {
	AdminModeAction,
	AlertsAction,
	AnnounceAction,
	MaintenanceAction,
	PerformanceAction,
	RestartAction,
	StaffChatAction,
	WaitroomAction,
} from "./actions/team";
import { TicketsAction } from "./actions/tickets";
import { connection } from "./lib/connection";

// Never "trace": it would write the messages with the key of the Stream Deck into the log.
streamDeck.logger.setLevel("info");

for (const action of [
	// everyone - each as a key and as a dial of the Stream Deck +
	new ServerCard(), new ChunkloaderCard(), new StatsCard(),
	// team
	new TicketsAction(), new PerformanceAction(), new AlertsAction(), new ChunkWarningsAction(), new ReviewAction(),
	new MaintenanceAction(), new WaitroomAction(), new StaffChatAction(), new AdminModeAction(), new RestartAction(),
	new AnnounceAction(), new PerformanceDial(), new RestartDial(),
]) {
	streamDeck.actions.registerAction(action);
}

await streamDeck.connect();
await connection.init();
