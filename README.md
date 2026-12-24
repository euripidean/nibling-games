# Dylan & Theo's Gamedeck

A collection of browser games built with React, Redux Toolkit and Vite. The app
is a static site: player selection and leaderboard scores stay in the browser,
with no backend or Firebase configuration.

## Screenshots

<img src="docs/screenshots/welcome.png" alt="Gamedeck welcome screen" width="250"> <img src="docs/screenshots/games.png" alt="Gamedeck home screen and leaderboard" width="250"> <img src="docs/screenshots/jigsaw.png" alt="Jigsaw puzzle with a highlighted hint" width="250">

## Development

Use Node.js 22 (the version used by CI) and npm:

```sh
npm ci
npm run dev
```

Vite prints the local development URL. Other useful commands:

```sh
npm test                              # Run the Vitest suite
npm test -- path/to/example.test.js    # Run a specific test file
npm run build                         # Build into dist/
npm run preview                       # Preview the production build
```

## Project structure

- [`src/App.jsx`](src/App.jsx) defines the welcome and player-selection flow,
  routes and score-tracking wrappers.
- [`src/Components/`](src/Components/) contains game and shared UI components.
- [`src/features/`](src/features/) contains game state, logic and leaderboard
  handling; [`src/app/store.js`](src/app/store.js) configures the Redux store.
- [`src/features/home/games.js`](src/features/home/games.js) registers the
  games displayed on the home page.
- [`src/utils/sounds.js`](src/utils/sounds.js) provides shared sound effects.
- [`public/puzzles/`](public/puzzles/) contains the Jigsaw starter pictures.

To add a game, create its UI and state as needed, register its route in
`App.jsx` and add a home-page entry to `games.js`. For a scored game, integrate
its result transitions with the leaderboard and wrap its route in
`ScoreTracker`; see the existing games for examples.

## Leaderboard and storage

The leaderboard uses browser local storage under `gamedeck-leaderboard`. Scores
are specific to the browser and device, can be removed by clearing browser data,
and are not synchronized. Existing Firebase scores are not imported, and
individual game bests may be stored separately.

[`ScoreTracker`](src/features/leaderboard/ScoreTracker.jsx) observes game-state
transitions; [`results.js`](src/features/leaderboard/results.js) defines when
to record a result and how to compare scores. Jigsaw is not tracked. Legacy maze
records are retained in storage but hidden from the current unified scoring
display.

## Jigsaw assets

Place images you have permission to use in `public/puzzles/` and add entries to
[`index.json`](public/puzzles/index.json). Each entry has a `name` and `file`;
`group` is optional and may be `created` (the default) or `downloaded`.

```json
{ "name": "Dinosaurs", "file": "dinosaurs.jpg", "group": "downloaded" }
```

These assets are public in the deployed site.

## GitHub Pages deployment

Configure the repository's Pages source as **GitHub Actions**, then manually run
the **Deploy Gamedeck** workflow from the Actions tab. The
[workflow](.github/workflows/deploy.yml) installs dependencies, builds the site
and publishes `dist/`; it does not deploy automatically on push.

Vite uses a relative asset base and the app uses hash routing, so the build
works under a GitHub Pages repository subpath. The `npm run deploy` script is
an alternative that builds and publishes `dist/` via `gh-pages`; configure
Pages for the appropriate deployment source if using that method instead.

The social preview in [`index.html`](index.html) uses an absolute GitHub Pages
image URL for link-sharing crawlers. Update that URL if the site moves. Its
editable artwork is [`docs/share-preview.svg`](docs/share-preview.svg), and its
published PNG is [`public/share-preview.png`](public/share-preview.png).
