# Asterra

Asterra is a browser game about rebuilding a small hexagonal city by completing 3D stacking contracts. The player places moving polycube pieces into a blueprint. A finished contract becomes a village building whose density grade changes its visible wear. Coins earned while stacking buy city terrain and decorations. The city, settings, grades, and coins persist in this browser.

## Start developing

Use Node.js 24 and npm. From this repository directory:

```sh
npm install
npm run dev
```

Open <http://127.0.0.1:4190/>. For a release build, run `npm run build` and `npm run preview`. For tests, run `npm run test:unit`, `npm run test:browser`, or `npm run test:all`. `npm run test:coverage` prints Node V8 coverage for the core logic. Playwright's Chromium is required for browser tests (`npx playwright install chromium` if missing). A local `.env.local` may set `VITE_POSTHOG_KEY`; analytics is silent without it. Do not commit credentials or local save data.

The browser test command builds and starts an isolated preview server. Optional reference comparisons need `ORIGINAL_GAME_URL` and `CITY_PROTOTYPE_URL` pointing to the preserved games. They are skipped when those URLs are absent.

## Player path

A new player enters a name, sees the earthquake story, and completes the stacking tutorial. Returning players with the tutorial completion flag open the city hub. In **Contracts**, the player chooses an empty hex for the next available blueprint. The stacking challenge awards a density grade and coins. In **Manage city**, the player previews and purchases terrain, roads, paths, ponds, bridges, rooftop gardens, groves, and lanterns. Selecting a completed building exposes its grade and Move, Rotate, and Rebuild actions. A better rebuild grade replaces the previous grade and pays only the reward difference.

The game has three contracts and a local browser save. No account or cloud synchronization exists. The city features decorative fish and geometric residents, with no simulated population or traffic.

## Where to work

| Area | Main files | Detailed documentation |
| --- | --- | --- |
| App lifecycle, scenes and input | `src/main.js`, `src/scene.js`, `src/ui.js`, `src/opening.js`, `src/tutorial.js` | [Architecture](docs/ARCHITECTURE.md), [UI/UX specification](docs/UI-UX-SPEC.md) |
| Stacking engine and physics | `src/game.js`, `src/world.js`, `src/physics.js`, `src/movement.js`, `src/camera.js` | [Stacking design](docs/STACKING-DESIGN.md) |
| Contracts, economy and grading | `src/contract.js`, `src/blueprints.js`, `src/config.js` | [Contracts and economy](docs/CONTRACTS-ECONOMY.md) |
| City grid, placement and display | `city/state.js`, `city/world.js`, `src/home.js` | [City design](docs/CITY-DESIGN.md) |
| Saves and settings | `shared/store.js`, `shared/settings.js` | [Persistence design](docs/PERSISTENCE-DESIGN.md) |
| Village models, reveal and wear | `src/village-buildings.js`, `src/building-wear.js`, `src/wear-config.js` | [Visual design](docs/VISUAL-DESIGN.md) |
| Future features | No runtime code | [Future feature designs](docs/FUTURE-FEATURES.md) |
| Tests and metrics | `tests/`, `src/analytics.js` | [Test suite](docs/TEST-SUITE.md), [Analytics](docs/ANALYTICS.md) |

The code uses vanilla JavaScript modules, Three.js r128 for both 3D scenes, Vite for builds, Node's test runner for logic, and Playwright for browser flows. `index.html` is the app entry point. `src/styles.css` is the base presentation layer and `src/integrated.css` styles the integrated city and story. `public/models/` holds the runtime models and licenses. `dist/` is generated output.

## Change workflow

Read the subsystem document, change its owning source file, update the relevant UI or design spec when behavior changes, and run the matching Node and browser tests. The `asterra-integrated-v1` save schema is version 1, so changes to saved fields need a backward compatibility check. Reference checksums and the parent stacking game are historical baselines.

## Limits and design intent

The current city is a finite three-contract neighborhood. Bridges cross one pond hex. Rooftop gardens use terrace structures. Wear is cosmetic. [Future feature designs](docs/FUTURE-FEATURES.md) separate proposed behavior from implemented behavior. See [verification history](docs/VERIFICATION.md) and [grade reveal evidence](docs/REVEAL-AND-GRADES.md).
