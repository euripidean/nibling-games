# Dylan & Theo's Gamedeck

Run locally with `npm install` and `npm run dev`. Run tests with `npm test` and build with `npm run build`.

Choose Dylan or Theo before playing. The leaderboard stores each player's best scores in the browser's local storage on that device. Scores do not sync across browsers or devices and can be lost when browser data is cleared or private browsing ends. Previously saved Firebase scores are not imported. The existing individual game bests remain separate from the leaderboard.

In Gem Mine Maze, use the arrow keys, WASD, or the on-screen arrows to collect all three gems and reach the exit. The leaderboard records the fewest steps in a completed maze.

The site can be hosted on GitHub Pages: the build uses relative asset paths and hash routes. The **Deploy Gamedeck** GitHub Actions workflow can be run manually after configuring GitHub Pages to use GitHub Actions as its source. No Firebase configuration is needed.
