# Contracts, grading and economy

`src/blueprints.js` defines three contracts, their height maps, target fill fractions and available tiles. `src/contract.js` drives the contract UI, computes results and triggers the reveal. The blueprint target decides whether the contract can finish. Its density grade uses `filled / (blueprint cells + placed cells outside the blueprint)`. Thresholds are A+ ≥ 0.95, A ≥ 0.85, B ≥ 0.75, C ≥ 0.65, otherwise D. Thus a player can fill enough blueprint cells to finish with D if many blocks are outside it.

The contract reward is `blueprint cell count × per-grade coin value × contract multiplier`, rounded once. `src/config.js` defines coin values, tile-value drain, multipliers and gameplay settings. Timed tile earnings and penalties are recorded separately in the results breakdown. `shared/store.js` is the persistence authority for final rewards and purchases. The `paid` guard in the contract and the store's active-run check prevent a duplicate completion payout.

Completed contracts cannot be replayed in this version. Once a result commits, its reward is paid once and the building remains at its chosen site. A later rebuild feature is described in [future features](FUTURE-FEATURES.md).

The reveal transforms stacked blocks into the grade-worn building. Reduced-motion preference skips the animation and shows the final building/results. `src/audio.js` synthesizes cues. See [visual design](VISUAL-DESIGN.md).
