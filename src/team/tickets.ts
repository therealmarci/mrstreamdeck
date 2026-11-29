import { action } from "@elgato/streamdeck";
import type { DeckState } from "../lib/connection";
import { t } from "../lib/i18n";
import type { Tile } from "../lib/render";
import { MRadminAction } from "../shared/base";

/** Tickets (team): the open tickets of the server, unread ones in yellow. */
@action({ UUID: "at.marcelr.mradmin.team.tickets" })
export class TicketsAction extends MRadminAction {
	protected override view(state: DeckState): Tile | null {
		const tickets = state.team?.tickets;
		if (!tickets) {
			return null;
		}
		return {
			icon: "ticket",
			title: t("tickets.title"),
			value: String(tickets.open),
			detail: tickets.unread > 0 ? t("tickets.unread", { n: tickets.unread }) : tickets.open > 0 ? t("tickets.open") : t("tickets.none"),
			tone: tickets.unread > 0 ? "warn" : tickets.open > 0 ? "info" : "good",
		};
	}

	protected override page(): string {
		return "/admin/community/tickets";
	}
}
