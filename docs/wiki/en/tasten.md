# Cards for players

There are three cards for players. Each works as a **normal key** and, on the **Stream Deck +**, as a **dial** with the display above it.

Every card shows a symbol in a coloured circle at the top, the value large in the middle (units like "min" small next to it) and the label below. A coloured frame all around the card shows the state - easy to see from an angle too: **green** all good, **yellow** attention, **red** problem, **blue** note, **grey** off or nothing going on. If a card has several pages, dots at the bottom show them - the large dot is the page shown right now. The frame does not change with every page but shows the most important state of all pages (red before yellow before green). Long texts (e.g. warnings) wrap into two lines.

| Card | Shows | Press (key) |
|---|---|---|
| **Server** | warnings, maintenance, players online, TPS, next restart and inbox - see [below](#the-contents-of-the-server-card) | opens the matching page of the web interface |
| **Chunk loader** | name, state (on, off, locked …) and size of your chunk loaders - your own or ones you are invited to | **switches the one shown on or off** (only if the Stream Deck [may switch](verbinden.md#view-only-or-also-switch)) |
| **Statistics** | your game statistics - big numbers rounded: from 10,000 "12.3k", from a million "1.23M" | statistics page |

The chunk loader card only exists if the server has MRchunks.

## Setting up a card
The settings window of a card (click the key in the Stream Deck app) is built the same way for all three:

- **Contents:** all possible contents one below the other, each with a switch. Switch one or several on. To change the order, drag a row by the grip on the left to another place.
- **Display:** **Per page** sets how long each content stays (3 to 30 seconds, default 5). With only one content the card stays fixed.
- **Connection:** at the very bottom; while the Stream Deck is connected, just one line with its state.

Without a choice of your own, the server card shows all contents, the chunk loader card your first chunk loader and the statistics card the play time.

> [!TIP]
> Several chunk loaders on one key: pressing always switches the one shown right now.

## The contents of the server card
| Content | Shows |
|---|---|
| **Warnings** | every active warning of the server as a page of its own (red critical, yellow warning) - always first, wherever it stands in the order |
| **Maintenance** | an announced maintenance: countdown to its start (more than a day ahead: day and time) |
| **Players online** | players online / maximum |
| **TPS** | the performance of the server |
| **Next restart** | the next restart or stop: countdown, for planned restarts the time |
| **Inbox** | your unread notifications (red on a crash) |

Warnings and maintenance only appear while there are any. While a maintenance runs, the server card shows **only the maintenance** with the time until its end.

## Stream Deck +
As a dial, every card shows the same on the display - symbol and value centred side by side, the state as a coloured ring around the symbol:

| Dial | Turn | Press / tap |
|---|---|---|
| **Server** | goes through the contents switched on (after 15 seconds it goes on by itself) | opens the matching page of the web interface |
| **Chunk loader** | goes through the chunk loaders switched on | **switches the one shown on or off** |
| **Statistics** | goes through the statistics switched on | statistics page |

For the team there are also **Performance live** and **Restart** as dials - see [Keys for the team](team-tasten.md#stream-deck-).
