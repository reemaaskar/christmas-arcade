# Reema x Tahir Christmas Arcade

Four original Christmas arcade games that run in the browser. No installs and no build step: it's plain HTML, CSS and JavaScript.

| Game | Style | Two players |
|---|---|---|
| **Sleigh Dash** | Maze chase: collect presents, dodge snowmen, hot cocoa melts them | Co-op |
| **Reindeer Run** | Snake style: grow your reindeer team | Versus |
| **Penguin Crossing** | Road crosser: hop over roads and ride ice floes home | Versus |
| **Tinsel Turbo** | Kart racer: three tracks, snowballs and candy-cane boosts | Split screen |

Every game has Easy, Normal and Hard modes, levels, best scores saved on each device, and an optional online friends leaderboard. The music is traditional public-domain carols played as chiptunes.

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

## Turning on the friends leaderboard

The arcade works without this. Scores are then saved on each device only.

1. Create a free project at https://supabase.com.
2. In the project, open **SQL Editor**, paste the contents of `supabase.sql` and press **Run**.
3. Open **Project Settings > API** and copy the **Project URL** and the **anon public** key.
4. Paste them into `shared/config.js`, then commit and push.

The anon key is designed to be public. The database rules in `supabase.sql` only allow reading scores and adding new ones. Anyone with the link could still post a made-up score, which is fine for a game among friends.

## Project layout

```
index.html               arcade home page
shared/arcade.css        shared look
shared/arcade.js         settings bar, scores, sound, music, game-over panel, leaderboard
shared/config.js         leaderboard settings
games/<game>/index.html  one file per game
supabase.sql             leaderboard table and rules
```
