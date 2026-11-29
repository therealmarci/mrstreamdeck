# Kacheln für Spieler

Für Spieler gibt es drei Kacheln. Jede geht als **normale Taste** und auf dem **Stream Deck +** als **Drehregler** mit dem Display darüber.

Jede Kachel zeigt oben ein Symbol im farbigen Kreis, in der Mitte groß den Wert (Einheiten wie „min“ klein daneben) und darunter die Beschriftung. Ein farbiger Rahmen rund um die Kachel zeigt den Zustand - auch schräg von der Seite gut zu sehen: **grün** alles gut, **gelb** Achtung, **rot** Problem, **blau** Hinweis, **grau** aus oder nichts los. Hat eine Kachel mehrere Seiten, stehen unten Punkte - der große Punkt ist die Seite, die gerade zu sehen ist. Der Rahmen wechselt dabei nicht mit jeder Seite, sondern zeigt den wichtigsten Zustand aller Seiten (rot vor gelb vor grün). Lange Texte (z.B. Warnungen) brechen in zwei Zeilen um.

| Kachel | Zeigt | Drücken (Taste) |
|---|---|---|
| **Server** | wechselt alle 5 Sekunden zwischen den Seiten unten | öffnet die passende Seite der Weboberfläche |
| **Chunkloader** | Name, Zustand (an, aus, gesperrt …) und Größe eines deiner Chunkloader - eigener oder einer, zu dem du eingeladen bist | **schaltet ihn an oder aus** (nur wenn das Stream Deck [schalten darf](verbinden.md#nur-anzeigen-oder-auch-schalten)) |
| **Statistik** | eine deiner Spielstatistiken - große Zahlen gerundet: ab 10.000 „12,3 Tsd.“, ab einer Million „1,23 Mio.“ | Statistik-Seite |

> [!TIP]
> Welcher Chunkloader bzw. welche Statistik: in den Einstellungen der Taste wählen. Ohne Auswahl nimmt die Taste den ersten Chunkloader bzw. die Spielzeit.

Die Chunkloader-Kachel gibt es nur, wenn der Server MRchunks hat.

## Die Seiten der Server-Kachel
| Seite | Zeigt |
|---|---|
| **Warnung** | eine aktive Warnung des Servers (rot kritisch, gelb Warnung) - jede Warnung hat eine eigene Seite und kommt zuerst |
| **Wartung** | eine angekündigte Wartung: Countdown bis zum Beginn (mehr als einen Tag vorher Tag und Uhrzeit) |
| **Spieler** | Spieler online / maximal |
| **TPS** | die Leistung des Servers (flüssig, angespannt, laggt) |
| **Neustart** | der nächste Neustart oder Stopp: Countdown, bei geplanten Neustarts die Uhrzeit |
| **Post** | deine ungelesenen Benachrichtigungen (rot bei einem Absturz) |

Läuft eine Wartung, zeigt die Server-Kachel **nur noch die Wartung** mit der Zeit bis zum Ende.

### Server-Kachel einstellen
In den Einstellungen der Taste wählst du unter **Inhalte**, welche Seiten sie zeigt - eine oder mehrere, Standard alle. Mit einer Seite bleibt die Kachel fest stehen, mit mehreren wechselt sie nach der **Anzeigedauer** (3 bis 30 Sekunden, Standard 5). Warnungen und Wartung erscheinen nur, wenn es gerade welche gibt.

## Stream Deck +
Als Drehregler zeigt jede Kachel dasselbe auf dem Display - Symbol und Wert mittig nebeneinander, der Zustand als farbiger Ring um das Symbol:

| Drehregler | Drehen | Drücken / Tippen |
|---|---|---|
| **Server** | blättert durch die Seiten (danach läuft sie nach 15 Sekunden von selbst weiter) | öffnet die passende Seite der Weboberfläche |
| **Chunkloader** | blättert durch deine Chunkloader | **schaltet den gezeigten an oder aus** |
| **Statistik** | blättert durch deine Statistiken | Statistik-Seite |

Fürs Team gibt es zusätzlich **Leistung live** und **Neustart** als Drehregler - siehe [Tasten fürs Team](team-tasten.md#stream-deck-).
