# Cards for players

There are three cards for players. Each works as a **normal key** and, on the **Stream Deck +**, as a **dial** with the display above it.

Every card shows a symbol in a coloured circle at the top, the value large in the middle (units like "min" small next to it) and the label below. A coloured frame all around the card shows the state - easy to see from an angle too: **green** all good, **yellow** attention, **red** problem, **blue** note, **grey** off or nothing going on. If a card has several pages, dots at the bottom show them - the large dot is the page shown right now. The frame does not change with every page but shows the most important state of all pages (red before yellow before green). Long texts (e.g. warnings) wrap into two lines.

| Card | Shows | Press (key) |
|---|---|---|
| **Server** | changes every 5 seconds between the pages below | opens the matching page of the web interface |
| **Chunk loader** | name, state (on, off, locked …) and size of one of your chunk loaders - your own or one you are invited to | **switches it on or off** (only if the Stream Deck [may switch](verbinden.md#view-only-or-also-switch)) |
| **Statistics** | one of your game statistics - big numbers rounded: from 10,000 "12.3k", from a million "1.23M" | statistics page |

> [!TIP]
> Which chunk loader or which statistic: choose it in the settings of the key. Without a choice the key takes the first chunk loader or the play time.

The chunk loader card only exists if the server has MRchunks.

## The pages of the server card
| Page | Shows |
|---|---|
| **Warning** | an active warning of the server (red critical, yellow warning) - every warning has a page of its own and comes first |
| **Maintenance** | an announced maintenance: countdown to its start (more than a day ahead: day and time) |
| **Players** | players online / maximum |
| **TPS** | the performance of the server (smooth, strained, lagging) |
| **Restart** | the next restart or stop: countdown, for planned restarts the time |
| **Inbox** | your unread notifications (red on a crash) |

While a maintenance runs, the server card shows **only the maintenance** with the time until its end.

### Setting up the server card
In the settings of the key, choose under **Contents** which pages it shows - one or several, all by default. With one page the card stays fixed, with several it changes after the **time per page** (3 to 30 seconds, default 5). Warnings and maintenance only appear while there are any.

## Stream Deck +
As a dial, every card shows the same on the display - symbol and value centred side by side, the state as a coloured ring around the symbol:

| Dial | Turn | Press / tap |
|---|---|---|
| **Server** | goes through the pages (after 15 seconds it goes on by itself) | opens the matching page of the web interface |
| **Chunk loader** | goes through your chunk loaders | **switches the one shown on or off** |
| **Statistics** | goes through your statistics | statistics page |

For the team there are also **Performance live** and **Restart** as dials - see [Keys for the team](team-tasten.md#stream-deck-).
