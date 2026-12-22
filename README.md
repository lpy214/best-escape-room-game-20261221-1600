# The Night Archivist

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/lpy214/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/lpy214/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete escape-room game in a single frame. The archive door of Room 13
has clicked shut behind you, and it is held by **three locks**: a chain and
padlock, a four-digit keypad bolt, and — hidden behind the lighthouse
painting — a rotary-dial safe. Everything you need is in the room, and most
of it is hiding in plain sight: the clock stopped at 11:47 years ago, the
bookshelves remember in threes, and the rug sits crooked.

## How to play

Open `game/index.html` in any desktop browser (or serve `game/` with any
static file server). No network, no build step, no external assets — the
room is drawn on canvas and every sound is synthesized with WebAudio.

- **Click** anything that glows on hover: the rug, drawer, painting,
  shelves, clock, keypad, padlock, door…
- **Inventory** lives in the bar at the bottom; click an item to examine it.
  The three locks and their state are tallied beside it.
- **Keypad**: click the digits or type `0–9`; `⌫`/`Backspace` erases.
- **Dial safe**: `◀ ▶` buttons, arrow keys (Shift = ±5), then
  **ENTER NUMBER**, three times.
- **Hint** (`H`): locked until you have been stuck about 45 seconds or
  fumbled a lock three times — then it names the next link in the chain.
- `Esc` closes a close-up, `M` mutes, Restart starts the night over.
- Escape as fast as you can; the ending grades your time and hint use
  from *Dusty Intern* to *Head Archivist*.

## The puzzle chain (spoiler-light)

1. Something small and brass hides where the rug sits crooked.
2. A small key, a locked desk drawer, a UV torch and a torn note.
3. Archivists write in invisible ink — mind the painting.
4. The shelves remember in threes: count only the gilded spines.
5. The safe keeps an iron key; the chain wants exactly that.
6. The keypad remembers the hour she left. The clock has shown it all along.
7. Chain off, bolt thrown — the handle is yours.

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` / `game/style.css` | Page shell; one 1280×720 canvas |
| `game/src/room-art.js` | Paints the room; owns hotspot geometry |
| `game/src/puzzles.js` | The chain of locks and every click's consequence |
| `game/src/panels.js` | Close-ups: keypad, dial, note, shelves, UV painting, clock |
| `game/src/inventory.js` | Message line, item bar, item icons, lock tally |
| `game/src/state.js` | Flags, items, secrets, timer, hint ladder |
| `game/src/audio.js` | All sound, synthesized: clicks, chain, bolt, creak |
| `game/src/main.js` | Input routing, HUD, ending screen, screenshot poses |
| `main.ts` | Packages `game/` + `screenshots/` and writes `dossier.json` |

MIT licensed — see `LICENSE`.
