# Changelog

Alle wichtigen Änderungen an MRstreamdeck.

## [Unveröffentlicht]

### Neu
- **Verbinden mit MRadmin:** Server-Adresse eintragen und mit einem Code verbinden (bestätigt im Spiel mit `/web link <Code>` oder im Browser) - oder mit einem Schlüssel aus Konto → Geräte. Trennen in den Einstellungen jeder Taste.
- **Drei Kacheln für Spieler, als Taste und als Drehregler (Stream Deck +):** **Server** wechselt alle 5 Sekunden zwischen Spielern online, TPS, nächstem Neustart und ungelesenen Benachrichtigungen; jede aktive Warnung und eine angekündigte Wartung kommen als eigene Seite dazu (Warnungen zuerst), während einer Wartung zeigt sie nur noch die Wartung. **Chunkloader** schaltet einen eigenen oder eingeladenen Chunkloader an und aus (Taste: Chunkloader in den Einstellungen wählen). **Statistik** zeigt eine Spielstatistik nach Wahl, große Zahlen gerundet (höchstens vier Ziffern: „12,3 Tsd.“, „1,23 Mio.“). Am Drehregler blättert Drehen durch die Seiten bzw. Chunkloader und Statistiken, Drücken oder Tippen schaltet bzw. öffnet die Seite im Browser.
- **Gut lesbar auf dem Gerät:** Symbol im farbigen Kreis, großer Wert (Einheit klein daneben), Beschriftung darunter, Zustand als dezenter farbiger Rahmen rund um die Taste (aus jedem Blickwinkel zu sehen; bei mehreren Seiten der wichtigste Zustand aller Seiten, damit er beim Wechseln nicht flackert), mehrere Seiten als Punkte. Am Drehregler Symbol und Wert mittig, der Zustand als Ring um das Symbol, ohne zweite Zeile. Ein Druck, der klappt, zeigt keinen grünen Haken mehr - die Kachel ändert sich selbst; abgelehnte Drücke zeigen weiter das Warndreieck. Feste Schriftstufen statt zusammengedrückter Texte, lange Texte (z.B. Warnungen) brechen in zwei Zeilen um.
- **Drehregler fürs Team (Stream Deck +):** **Team: Leistung live** (breite Kurve, drehen wechselt TPS / Tick-Zeit / RAM) und **Team: Neustart** (drehen wählt die Zeit, zweimal drücken startet bzw. bricht ab, Restzeit als Balken).
- **Drehregler-Display (Stream Deck +):** Bilder gehen jetzt im Format an die App, das das Display verlangt (vorher falsch dargestellt).
- **Server-Kachel einstellbar:** in den Einstellungen der Taste die Inhalte wählen (Warnungen, Wartung, Spieler online, TPS, nächster Neustart, Post - eine oder mehrere) und die Anzeigedauer (3 bis 30 Sekunden). Eine Seite = feste Kachel.
- **Team: Tickets** und **Team: Wartung:** reine Team-Tasten (offene Tickets des Servers, ungelesene gelb; laufende oder nächste Wartung).
- **Tasten fürs Team:** Leistung (TPS, Tick-Zeit oder RAM mit Kurve der letzten 10 Minuten), Warnungen, Chunkloader-Warnungen, Duelle zur Prüfung, Wartung, Warteraum, Staff-Chat (Drücken = gelesen), Admin-Modus, Neustart (15/30/60 min; läuft einer, bricht er ab) und Ankündigungsvorlage. Tasten mit Wirkung leuchten beim ersten Druck auf und brauchen einen zweiten innerhalb von 5 Sekunden.
- **Spieler und Team getrennt:** Team-Tasten stehen in der Tastenliste unten mit „Team:“ davor.
- **Nur anzeigen oder schalten:** Darf das Stream Deck nicht schalten (Freigabe beim Verbinden, änderbar unter Konto → Geräte), zeigen Tasten mit Wirkung „nur anzeigen“ und lehnen ab; die Einstellungen jeder Taste zeigen den Stand.
- **Texte passen in die Tasten:** zu lange Texte werden erst kleiner, nur notfalls gekürzt.
