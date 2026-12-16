# Proposed features and design boundaries

These are design sketches, not current player promises. Any implementation should preserve version 1 saves and the existing three-contract flow.

## Staged grade verdict and home presentation

The current reveal clips a grade-worn model upward from the blocks. A future verdict could first show the pristine building, hold it briefly, then stage grade-specific sound and wear before results. The final state should match the static city model and reduced-motion users should reach it without transitional effects. The Overview text also needs a readable backing and camera framing at desktop and phone widths. These changes need visual and keyboard checks at multiple viewport sizes.

## City traffic

A future vehicle system needs a continuous route graph derived from road centerlines, endpoints and intersections. Store navigable path data separately from meshes so visual changes do not alter routing. Cars should spawn only where a route component has sufficient length, follow centerlines, and despawn safely when roads are edited. The current road tile renderer and `connectedHomes` adjacency check do not provide this graph.

## Building repair and later wear

Wear is currently determined by saved grade and is cosmetic. A later repair system could add a building action menu with an explicit price. It would need separate saved repair state and a migration strategy, since grade alone currently determines all appearance. Do not infer collapse, lost coins or automatic damage from the present wear value. A future rebuild could allow a better grade through stacking while paying only the reward difference. Move and Rotate actions would also require persisted site/orientation data and validation.

## Larger city and cloud saves

A larger city needs map bounds, population/performance budgets and camera framing tests at multiple viewport sizes. Cloud sync would need player identity, a server schema, versioned migrations and conflict resolution for simultaneous browser sessions. The current store is localStorage-only and has no account concept. Keep local reset and offline play predictable if sync is introduced.
