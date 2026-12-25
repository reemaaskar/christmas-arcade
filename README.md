# Reema x Tahir Christmas Arcade

Four original Christmas arcade games that run in the browser. No installs and no build step: it's plain HTML, CSS and JavaScript.

| Game | Style | Two players |
|---|---|---|
| **Sleigh Dash** | Maze chase: collect presents, dodge snowmen, hot cocoa melts them | Co-op |
| **Reindeer Run** | Snake style: grow your reindeer team | Versus |
| **Penguin Crossing** | Road crosser: hop over roads and ride ice floes home | Versus |
| **Tinsel Turbo** | Kart racer: three tracks, snowballs and candy-cane boosts | Split screen |

Every game has Easy, Normal and Hard modes, levels, and best scores saved on each device. The music is traditional public-domain carols played as chiptunes.

## Play it

Open the GitHub Pages link for this repository (Settings > Pages shows it). Share that link with friends.

To play locally, serve the folder with any static server, for example:

```
python -m http.server 8000
```

then open http://localhost:8000.

## Controls

- **1 player:** arrow keys or WASD. P pauses. On phones, swipe or use the on-screen buttons.
- **2 players:** Player 1 uses the arrow keys (plus Enter for items in Tinsel Turbo). Player 2 uses WASD (plus Space).

## Project layout

```
index.html               arcade home page
shared/arcade.css        shared look
shared/arcade.js         settings bar, best scores, sound, music, game-over card
games/<game>/index.html  one file per game
```
