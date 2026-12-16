# Architecture and lifecycle

## Runtime structure

`index.html` loads `src/main.js`. It creates the stacking scene and initializes input, UI, tutorial, contract, city hub, analytics, and the requestAnimationFrame loop. The loop delegates to the opening scene while the story is active, to `Home.tick` while the city hub is visible, or to the stacking simulation otherwise. Both 3D views use Three.js. The city has its own canvas and camera in `city/world.js`, while stacking uses `src/scene.js` and `src/camera.js`.

```text
index.html → src/main.js
  ├─ opening/tutorial → src/opening.js, src/tutorial.js
  ├─ stacking → src/game.js → src/physics.js, src/world.js
  ├─ contract → src/contract.js → src/village-buildings.js
  ├─ city hub → src/home.js → city/state.js, city/world.js
  └─ persistence/settings → shared/store.js, shared/settings.js
```

`src/state.js` holds live stacking state. `src/world.js` stores occupied stacking cells. `shared/store.js` owns the persistent city and currency. These are distinct on purpose: incomplete moving pieces are not serialized. `Contract.end()` queues a complete result in the store before the reveal; `showResults()` commits its cells, grade and reward. On reload, store recovery commits a queued result once.

## Startup and return

The tutorial completion flag decides whether startup enters the city. A new player sees the opening and tutorial. A player who finished the opening but not the tutorial resumes at the tutorial. `Home.show()` recovers a queued completed contract before drawing the city, then builds the city renderer lazily. Returning from a contract disposes the temporary building reveal and returns to the hub.

## Dependencies and assets

Vite bundles the JavaScript and CSS. Three.js r128 powers procedural geometry, imported GLB/OBJ scenery, shadows and water. `public/models/scenery.glb` and `public/models/city/Balcony_Cross_Straight.obj` are runtime assets. License files sit beside them. PostHog is optional and initialized by `src/analytics.js` only when a build-time public project key is present. There is no backend.

## Invariants

Only the store changes persistent coins, city tiles and completed contracts. City rendering reads those records and can be rebuilt after each transaction. Stacking completion checks blueprint fill, while the grade uses density including stray blocks. All finished buildings remain playable regardless of wear. Failed placement leaves balance and tile state intact.
