# Dylan & Theo's Gamedeck

Run locally with `npm install` and `npm run dev`. Run tests with `npm test` and build with `npm run build`.

The Christmas welcome appears when the site is opened or refreshed, followed by the Dylan or Theo player selection. The leaderboard stores each player's best scores in the browser's local storage on that device. Scores do not sync across browsers or devices and can be lost when browser data is cleared or private browsing ends. Previously saved Firebase scores are not imported. The existing individual game bests remain separate from the leaderboard.

Reef Swim has one leaderboard entry per player: corals passed are multiplied by 1 for Easy, 2 for Medium, or 3 for Hard. Tap or hold the right arrow to swim faster. Easy has unlimited boosts; Medium and Hard start with one two-second boost and earn another every three or five corals respectively, up to three saved. Holding the arrow uses available boosts in succession. Easy ends with a sea-creature party after 15 corals; Medium and Hard continue until the player crashes. Existing per-difficulty scores are preserved and included. Jigsaw is untimed and does not appear on the leaderboard; old Jigsaw records remain in browser storage.

To add a Jigsaw starter picture, put an image you have permission to use in `public/puzzles/` and add it to `public/puzzles/index.json`. For example, `{"name": "Dinosaurs", "file": "dinosaurs.jpg", "group": "downloaded"}` puts it with the downloaded pictures; omit `group` or use `"created"` for the created pictures. These files are public when the site is deployed. Players can also choose their own pictures in the game without adding them to the site.

In Gem Mine Maze, use the arrow keys, WASD, or the on-screen arrows to collect all three gems and reach the exit. The leaderboard records the fastest completion time. Older step-based records remain in browser storage but are not shown.

The site can be hosted on GitHub Pages: the build uses relative asset paths and hash routes. The **Deploy Gamedeck** GitHub Actions workflow can be run manually after configuring GitHub Pages to use GitHub Actions as its source. No Firebase configuration is needed.
