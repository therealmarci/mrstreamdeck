# Kacheln für Spieler

Für Spieler gibt es drei Kacheln. Jede geht als **normale Taste** und auf dem **Stream Deck +** als **Drehregler** mit dem Display darüber.

Jede Kachel zeigt oben ein Symbol im farbigen Kreis, in der Mitte groß den Wert (Einheiten wie „min“ klein daneben) und darunter die Beschriftung. Ein farbiger Rahmen rund um die Kachel zeigt den Zustand - auch schräg von der Seite gut zu sehen (Farben siehe [unten](#was-die-farben-bedeuten)). Hat eine Kachel mehrere Seiten, stehen unten Punkte - der große Punkt ist die Seite, die gerade zu sehen ist. Lange Texte (Warnungen, Namen von Chunkloadern) werden erst kleiner und brechen dann in zwei Zeilen um.

| Kachel | Zeigt | Drücken (Taste) |
|---|---|---|
| **Server** | Warnungen, Wartung, Spieler online, TPS, nächster Neustart und Post - siehe [unten](#die-inhalte-der-server-kachel) | öffnet die passende Seite der Weboberfläche |
| **Chunkloader** | Name, Zustand (an, aus, gesperrt …) und Größe eines deiner Chunkloader - eigener oder einer, zu dem du eingeladen bist | **schaltet ihn an oder aus** (nur wenn das Stream Deck [schalten darf](verbinden.md#nur-anzeigen-oder-auch-schalten)) |
| **Statistik** | deine Spielstatistiken - große Zahlen gerundet: ab 10.000 „12,3 Tsd.“, ab einer Million „1,23 Mio.“ | Statistik-Seite |

Die Chunkloader-Kachel gibt es nur, wenn der Server MRchunks hat.

## Kacheln einstellen
Das Einstellungsfenster einer Kachel (Taste anklicken in der Stream-Deck-App) hat bei allen dreien denselben Aufbau:

- **Inhalt:** alle möglichen Inhalte untereinander, jeder mit einem Schalter. Schalte einen oder mehrere ein. Die Reihenfolge änderst du, indem du eine Zeile am Griff links an eine andere Stelle ziehst. Bei der **Chunkloader-Taste** wählst du genau einen Loader aus einer Liste - die Taste wechselt nicht durch. Beim **Chunkloader-Drehregler** schaltest du mehrere Loader ein und sortierst sie; Drehen geht von einem zum nächsten (ohne automatisches Wechseln). Darunter kannst du ihm einen **Anzeigenamen** geben, der nur auf dem Stream Deck gilt (leer = echter Name).
- **Anzeige:** **Pro Seite** legt fest, wie lange jeder Inhalt zu sehen ist (3 bis 30 Sekunden, Standard 5). Mit nur einem Inhalt bleibt die Kachel fest stehen.
- **Verbindung:** ganz unten; solange das Stream Deck verbunden ist, eine kompakte Zeile mit Spieler, Server und ob das Stream Deck schalten darf. Ein Klick klappt sie auf.

Ohne eigene Wahl zeigt die Server-Kachel alle Inhalte, die Chunkloader-Kachel deinen ersten Chunkloader und die Statistik-Kachel die Spielzeit.

## Was die Farben bedeuten
| Kachel | Farbe des Rahmens |
|---|---|
| **Server** | **blau** im Normalfall, **orange** während einer Wartung oder wenn ein Neustart in den nächsten 5 Minuten kommt, **rot** bei einer Warnung - gleich, welche Seite gerade zu sehen ist |
| **Chunkloader** | **grün** läuft, **grau** aus, **orange** pausiert (alle Loader vom Team angehalten) oder wegen Lags abgeschaltet, **rot** wegen überschrittener Grenzen gesperrt |
| **Statistik** | immer **blau** |

## Die Inhalte der Server-Kachel
| Inhalt | Zeigt |
|---|---|
| **Warnungen** | jede aktive Warnung des Servers als eigene Seite (rot kritisch, gelb Warnung) - immer zuerst, egal wo sie in der Reihenfolge steht |
| **Wartung** | eine angekündigte Wartung: Countdown bis zum Beginn (mehr als einen Tag vorher Tag und Uhrzeit) |
| **Spieler online** | Spieler online / maximal |
| **TPS** | die Leistung des Servers |
| **Nächster Neustart** | der nächste Neustart oder Stopp: Countdown, bei geplanten Neustarts die Uhrzeit |
| **Post** | deine ungelesenen Benachrichtigungen (rot bei einem Absturz) |

Warnungen und Wartung erscheinen nur, wenn es gerade welche gibt. Läuft eine Wartung, zeigt die Server-Kachel **nur noch die Wartung** mit der Zeit bis zum Ende.

## Stream Deck +
Als Drehregler zeigt jede Kachel dasselbe auf dem Display - jeder Drehregler auf einer eigenen dunklen Fläche, das Symbol immer an derselben Stelle links, Wert und Beschriftung mittig daneben, der Zustand als farbiger Ring um das Symbol (gleiche Farben wie der Rahmen der Taste):

| Drehregler | Drehen | Drücken / Tippen |
|---|---|---|
| **Server** | blättert durch die eingeschalteten Inhalte (nach 15 Sekunden geht es von selbst weiter) | öffnet die passende Seite der Weboberfläche |
| **Chunkloader** | geht zum nächsten der eingeschalteten Chunkloader (bleibt dort stehen) | **schaltet den gezeigten an oder aus** |
| **Statistik** | blättert durch die eingeschalteten Statistiken | Statistik-Seite |

Fürs Team gibt es zusätzlich **Leistung live** und **Neustart** als Drehregler - siehe [Tasten fürs Team](team-tasten.md#stream-deck-).
