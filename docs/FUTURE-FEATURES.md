# Proposed features and design boundaries

These are design sketches, not current player promises. Implement them after validating the three-contract rebuilding loop and preserving version 1 saves.

## City traffic

A future vehicle system needs a continuous route graph derived from road centerlines, endpoints and intersections. Store navigable path data separately from meshes so visual changes do not alter routing. Cars should spawn only where a route component has sufficient length, follow centerlines, and despawn safely when roads are edited. The current road tile renderer and `connectedHomes` adjacency check do not provide this graph.

## Building repair and later wear

Wear is currently determined by saved grade and is cosmetic. A later repair system could offer a priced, explicit action on the existing building menu. It would need separate saved repair state and a migration strategy, since grade alone currently determines all appearance. Do not infer collapse, lost coins or automatic damage from the present wear value. A rebuild already allows a better grade through stacking.

## Larger city and cloud saves

A larger city needs map bounds, population/performance budgets and camera framing tests at multiple viewport sizes. Cloud sync would need player identity, a server schema, versioned migrations and conflict resolution for simultaneous browser sessions. The current store is localStorage-only and has no account concept. Keep local reset and offline play predictable if sync is introduced.
