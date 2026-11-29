# Cards for players

There are three cards for players. Each works as a **normal key** and, on the **Stream Deck +**, as a **dial** with the display above it.

Every card shows a symbol in a coloured circle at the top, the value large in the middle (units like "min" small next to it) and the label below. A coloured frame all around the card shows the state - easy to see from an angle too (colours see [below](#what-the-colours-mean)). If a card has several pages, dots at the bottom show them - the large dot is the page shown right now. Long texts (warnings, names of chunk loaders) first get smaller and then wrap into two lines.

| Card | Shows | Press (key) |
|---|---|---|
| **Server** | warnings, maintenance, players online, TPS, next restart and inbox - see [below](#the-contents-of-the-server-card) | opens the matching page of the web interface |
| **Chunk loader** | name, state (on, off, locked …) and size of one of your chunk loaders - your own or one you are invited to | **switches it on or off** (only if the Stream Deck [may switch](verbinden.md#view-only-or-also-switch)) |
| **Statistics** | your game statistics - big numbers rounded: from 10,000 "12.3k", from a million "1.23M" | statistics page |

The chunk loader card only exists if the server has MRchunks.

## Setting up a card
The settings window of a card (click the key in the Stream Deck app) is built the same way for all three:

- **Contents:** all possible contents one below the other, each with a switch. Switch one or several on. To change the order, drag a row by the grip on the left to another place. For the **chunk loader key** you pick exactly one loader from a list - the key does not change through them. For the **chunk loader dial** you switch several loaders on and sort them; turning goes from one to the next (no automatic changing). Below you can give it a **display name** that only counts on the Stream Deck (empty = real name).
- **Display:** **Per page** sets how long each content stays (3 to 30 seconds, default 5). With only one content the card stays fixed.
- **Connection:** at the very bottom; while the Stream Deck is connected, a compact line with player, server and whether the Stream Deck may switch things. A click unfolds it.

Without a choice of your own, the server card shows all contents, the chunk loader card your first chunk loader and the statistics card the play time.

## What the colours mean
| Card | Colour of the frame |
|---|---|
| **Server** | **blue** normally, **orange** during a maintenance or when a restart comes within the next 5 minutes, **red** with a warning - whatever page is shown |
| **Chunk loader** | **green** running, **grey** off, **orange** paused (all loaders stopped by the team) or switched off because of lag, **red** locked for going over its limits |
| **Statistics** | always **blue** |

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
As a dial, every card shows the same on the display - each dial on a dark panel of its own, the symbol always at the same spot on the left, value and label centred next to it, the state as a coloured ring around the symbol (the same colours as the frame of the key):

| Dial | Turn | Press / tap |
|---|---|---|
| **Server** | goes through the contents switched on (after 15 seconds it goes on by itself) | opens the matching page of the web interface |
| **Chunk loader** | goes to the next of the chunk loaders switched on (stays there) | **switches the one shown on or off** |
| **Statistics** | goes through the statistics switched on | statistics page |

For the team there are also **Performance live** and **Restart** as dials - see [Keys for the team](team-tasten.md#stream-deck-).
