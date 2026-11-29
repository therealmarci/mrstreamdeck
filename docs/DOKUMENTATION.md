# Code-Aufbau

MRstreamdeck sind **zwei** Node.js-Plugins für die Stream-Deck-App (`@elgato/streamdeck` 3, SDK-Version 3, Node 24, Stream Deck 7.1+) aus einem Quellcode: **MRadmin** für Spieler (UUID `at.marcelr.mradmin`) und **MRadmin Team** (UUID `at.marcelr.mradmin.team`). Die globalen Einstellungen der Stream-Deck-App gehören je zum Plugin - damit einmal Verbinden für beide reicht, teilen sie sich die Verbindung über `src/lib/shared-connection.ts` (Datei `MRstreamdeck/connection.json` im Benutzerordner: `%APPDATA%`, macOS `~/Library/Application Support`; jede Änderung mit Zeitstempel, der neuere Stand gewinnt, Trennen schreibt einen Stand ohne Schlüssel). Der Manifest-Eintrag `Nodejs.Debug` fehlt mit Absicht: im Entwicklermodus gibt die App ihn als Startargument an Node weiter. Beide zeigen nur, was MRadmin liefert - alle Rechte prüft der Server.

## Ordner
| Pfad | Inhalt |
|---|---|
| `src/player/plugin.ts`, `src/team/plugin.ts` | Einstieg je Plugin: registriert dessen Aktionen, verbindet mit der Stream-Deck-App |
| `src/lib/connection.ts` | die Verbindung zu MRadmin: globale Einstellungen (`url`, `token`, `player`), Abfrage alle 3 s solange Tasten sichtbar, Verbinden mit Code/Schlüssel, Trennen, `press`, `open` |
| `src/lib/render.ts` | zeichnet die Team-Tasten (144 px) und die Hinweise (Verbinden, Offline …) als SVG-data-URL im MRadmin-Look |
| `src/lib/card.ts` | zeichnet die Spieler-Kacheln im Design „zentriert mit Symbol“ für Taste (144 px) und Drehregler-Display (200 × 100): Symbol im Kreis, Wert in festen Schriftstufen (Einheit als kleiner tspan, lange Texte zweizeilig), Beschriftung, Zustandsrahmen, Seitenpunkte; alle Bilder als base64-SVG (`render.ts` `svgUrl` - das Drehregler-Display nimmt nur base64) |
| `src/lib/i18n.ts`, `format.ts` | Texte DE/EN (nach der Sprache der App), Countdown und Zahlen |
| `src/shared/base.ts` | `MRadminAction`: Zustände (Verbinden, Code, Offline …), Zeichnen, zweimal drücken (`confirm`), `act` (Druck an MRadmin mit ✓/⚠), Nachrichten des Einstellungsfensters |
| `src/player/cards.ts` | die Spieler-Kacheln Server, Chunkloader, Statistik - je Taste **und** Drehregler über `CardAction`: Einstellungen `contents`/`order`/`seconds`/`aliases`, `items` je Inhalt mit `first`/`exclusive`, `ring` (Farbe von Rahmen/Ring je Kachel), `single` (genau ein Inhalt, Chunkloader), automatisches Blättern, Drehen; das Einstellungsfenster bekommt `options.contents` + `defaults` + `single` |
| `src/team/*.ts` | das Team-Plugin: `keys` (Leistung, Warnungen, Wartung, Warteraum, Staff-Chat, Admin-Modus, Neustart, Ankündigung), `tickets`, `plugins` (Team-Tasten der Module), `dials` (Team-Drehregler) |
| `at.marcelr.mradmin.sdPlugin/` | das Spieler-Plugin: `manifest.json` (+ `de.json`), `ui/settings.*` (Einstellungsfenster beider Plugins, eigener WebSocket-Code ohne Fremdbibliothek), `layouts/dial.json`, `imgs/` (aus `npm run icons`) |
| `at.marcelr.mradmin.team.sdPlugin/` | das Team-Plugin: eigenes `manifest.json` (+ `de.json`) und `imgs/`; `ui/` und `layouts/` kopiert `scripts/sync-team.mjs` beim Bauen aus dem Spieler-Plugin (nicht im Repo) |
| `scripts/` | `icons.mjs` (PNG-Symbole beider Plugins), `set-version.mjs` (Version in beide Manifeste), `sync-team.mjs` (Einstellungsfenster/Layout ins Team-Plugin), `fake-deck.mjs` (Test ohne Stream Deck, `--team` für das Team-Plugin) |

## Schnittstelle zu MRadmin
`mradmin/src/main/java/at/marcelr/mradmin/web/deck/DeckRoutes.java`:
- ohne Anmeldung: `GET /api/deck/hello`, `POST /api/deck/link {name}` → `{code, poll, url}`, `POST /api/deck/link/poll {poll}` → `pending` / `done` (+ `token`) / `expired`
- mit Schlüssel (`Authorization: Bearer <token>`): `GET /api/deck/state?lang=de|en` (alles für alle Tasten), `POST /api/deck/press {action, …}` (`module`, `staffchat-seen`, `admin-mode`, `restart`, `restart-cancel`, `announce`), `POST /api/deck/logout`
- Tasten anderer Plugins kommen über die Modul-API (`WebModule#deckTiles`/`deckPress`, ab API 17) und erscheinen in `state.tiles`.

Änderungen ohne MRadmin-Gegenstück sind nicht möglich; neue Felder in `state` nur additiv, damit ältere Plugin-Versionen weiterlaufen.

## Bauen und Testen
- `npm install`, `npm run build` (beide Plugins nach `…sdPlugin/bin`), `npm run validate`, `npm run pack` (beide Dateien)
- Zum Ausprobieren beide Ordner mit `npx streamdeck link at.marcelr.mradmin.sdPlugin` bzw. `npx streamdeck link at.marcelr.mradmin.team.sdPlugin` in die Stream-Deck-App hängen, nach dem Bauen `npx streamdeck restart at.marcelr.mradmin` bzw. `at.marcelr.mradmin.team`.
- Ohne Stream Deck: `node scripts/fake-deck.mjs <adresse> <schlüssel> <bild.png> server chunkloader 'stats={"contents":["jumps"]}' --press chunkloader` (Team: `… --team tickets restart --press restart`) spielt die App, startet das gebaute Plugin und speichert die gezeichneten Tasten als Bild.
- Log: `at.marcelr.mradmin.sdPlugin/logs/` - nie Stufe `trace` (würde den Schlüssel mitschreiben).

## Abhängigkeiten
`zod` (über `@elgato/utils`) ist per `overrides` auf eine Version ohne bekannte Lücke gehoben - beim Aktualisieren des SDK prüfen, ob das noch nötig ist (`npm audit --omit=dev`).
