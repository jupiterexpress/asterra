# Stacking engine design

## Model and loop

`src/poly.js` defines the polycube piece shapes. `src/rng.js` supports the daily seed in `src/config.js`. `src/game.js` owns spawn, rotation, flip, axis switching, drop, trimming, landing, misses, tile value, powerups and per-frame updates. `src/state.js` holds the current piece and phase. `src/world.js` tracks occupied `(x,y,z)` cells. `src/physics.js` finds landings and evaluates support and stability. `src/movement.js` advances a moving piece. `src/camera.js` follows the build and handles orbit/zoom.

`src/main.js` calls `step(dt)` on active stacking frames. The frame delta is capped before simulation. Rendering uses `src/scene.js`, `src/scenery.js`, `src/fx.js`, and `src/guides.js`. The tutorial uses the same controls and mechanics, with staged prompts in `src/tutorial.js`.

## Contract boundaries

`Contract.start()` temporarily applies a blueprint's baseplate dimensions and piece count, resets the build, then enables the challenge. `Contract.clear()` restores the previous configuration and removes transient guide/reveal resources. `Contract.end()` reads occupied world cells, calculates blueprint fill and density, and queues complete results in the persistent store. See [contracts and economy](CONTRACTS-ECONOMY.md).

## Intended behavior and limits

The stacker's cells and physics determine the grade, but the visible finished architecture is a selected village model scaled to the built footprint. This deliberate abstraction avoids turning irregular dropped blocks directly into walls and windows. The current design does not resume individual moving pieces after a reload; it retains earned tile coins and releases an unfinished site. A queued complete result can be recovered exactly once.
