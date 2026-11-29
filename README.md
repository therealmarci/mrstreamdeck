# MRstreamdeck

**MRadmin auf dem Stream Deck - dein Minecraft-Server auf deinen Tasten.**

[Download](https://mrtechnology.marcelr.at/download/mrstreamdeck/) · [Wiki](https://mrtechnology.marcelr.at/wiki/mrstreamdeck/) · [Fehler melden](https://mrtechnology.marcelr.at/report/mrstreamdeck/)

> [!NOTE]
> In Entwicklung - noch kein Release.

## Auf einen Blick
- Plugin für das **Elgato Stream Deck** (Stream Deck 7.1 oder neuer, Windows und macOS)
- Braucht einen Server mit **MRadmin** und eingeschalteter Weboberfläche
- Für Spieler und das Team - jede Taste zeigt nur, was du auch in der Weboberfläche siehst

## Was kann MRstreamdeck?
- **Für Spieler:** Server (Spieler online, TPS, nächster Neustart, Post, Warnungen, Wartung im Wechsel), Chunkloader an/aus, Statistik
- **Fürs Team** (eigenes Plugin „MRadmin Team“): Leistung mit Kurve, Warnungen, Chunkloader-Warnungen, Duelle zur Prüfung, Wartung, Warteraum, Staff-Chat, Admin-Modus, Neustart, Ankündigung
- **Stream Deck +:** jede Spieler-Kachel auch als Drehregler, fürs Team Leistung live und Neustart

## Schnellstart
1. Plugin installieren (Doppelklick auf die `.streamDeckPlugin`-Datei; fürs Team zusätzlich die Datei mit `Team`).
2. Eine MRadmin-Taste aufs Stream Deck ziehen, Server-Adresse eintragen, **Mit Code verbinden**.
3. Den Code im Spiel mit `/web link <Code>` bestätigen - fertig.

## Anleitung
| Thema | Wiki |
|---|---|
| Installieren und verbinden | [Schnellstart](https://mrtechnology.marcelr.at/wiki/mrstreamdeck/schnellstart/), [Verbinden](https://mrtechnology.marcelr.at/wiki/mrstreamdeck/verbinden/) |
| Alle Tasten | [für Spieler](https://mrtechnology.marcelr.at/wiki/mrstreamdeck/tasten/), [fürs Team](https://mrtechnology.marcelr.at/wiki/mrstreamdeck/team-tasten/) |
| Probleme | [Häufige Fragen](https://mrtechnology.marcelr.at/wiki/mrstreamdeck/faq/) |

## Lizenz
[MRtechnology Lizenz 1.0](LICENSE)

## Für Entwickler
`npm install`, `npm run build` (beide Plugins nach `at.marcelr.mradmin.sdPlugin/bin` und `at.marcelr.mradmin.team.sdPlugin/bin`), `npm run icons` (Symbole), `npm run validate`, `npm run pack` (beide `.streamDeckPlugin` nach `dist/`). Die Daten kommen von MRadmin (`/api/deck/...`, siehe `mradmin/src/main/java/at/marcelr/mradmin/web/deck/DeckRoutes.java`); Plugins liefern eigene Tasten über die Modul-API (`deckTiles`, ab API 17).
