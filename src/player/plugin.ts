// MRadmin for players: three cards (server, chunk loader, statistics), each as a key and as a dial of the Stream Deck +.
import streamDeck from "@elgato/streamdeck";
import { connection } from "../lib/connection";
import { ChunkloaderCard, ServerCard, StatsCard } from "./cards";

// Never "trace": it would write the messages with the key of the Stream Deck into the log.
streamDeck.logger.setLevel("info");

for (const action of [new ServerCard(), new ChunkloaderCard(), new StatsCard()]) {
	streamDeck.actions.registerAction(action);
}

await streamDeck.connect();
await connection.init();
