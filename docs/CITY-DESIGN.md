# City grid, placement and renderer

## State and rules

`city/state.js` stores the finite axial hex grid as a map keyed by `q,r`. `position(q,r)` converts each axial coordinate to 3D ground coordinates. A tile has one primary `kind` plus optional fields such as `lantern`, `bridge`, `garden`, `rotation`, `grade` and `cells`. `validate` checks boundary, terrain, money and item-specific conditions before `purchase` mutates state. A new land hex must touch the city. A bridge crosses a pond with two opposite dry landing hexes. A garden requires a completed building with exposed roof cells. A lantern pair requires a path or road. `siteError` governs contract and move destinations. `connectedHomes` derives road connection from neighboring routes each time it is called, so placement order does not matter.

## Interaction and display

`src/home.js` owns Overview, Contracts, Manage city, Site selection and building Move modes. Selection and hover are transient. Confirmation calls `Store.buy`, `Store.reserve` or `Store.moveBuilding`. Invalid previews are marked and cannot spend coins. `city/world.js` creates terrain, outlines, roads, bridges, water, buildings, plants, fish and residents from the current tile records. It also handles ray picking, preview meshes and orbit controls. `Home.show()` and successful city transactions call `world.rebuild()` from saved state.

The city scene is decorative outside placement. Fish and residents animate over elapsed city time. Camera framing differs between the Overview reading panel and placement modes. Building rotation is saved in 60° steps. Placement restrictions are centered on tile occupancy and type, not free-form object footprints. See [future features](FUTURE-FEATURES.md) for proposed navigation and city growth.
