# Reveal and grades

Complete a stacking contract to watch the finished house stand pristine for one second. A+ and A receive a glow and chime. B settles as cracks appear. C adds soot and falling tiles that expose the timber beneath the visible roof slope. D adds broken glass, staggered boards, timber supports, dust, a lean, muted colors and dark entry lanterns. Players who prefer reduced motion see the final building and results immediately. The results card explains the grade in the requested wording.

The transform lasts 2.8 seconds, the hold lasts 1 second and the verdict lasts 1.6 seconds. The final building and the city use the same model factory and grade. Wear affects its appearance only. The existing density calculation can award D even on a completed blueprint when enough blocks land outside it.

## City actions

In Overview, hover over a building to see its grade. Click or tap it to open its menu. Move previews a vacant meadow and requires confirmation. Rotate turns the house by 60°. Both preserve the original stacked cells, garden and grade.

Rebuild starts the same contract on its current site. An improved grade replaces the stored cells and pays the positive difference from the previous density reward. Equal or worse attempts keep the existing building and pay zero. A queued successful completion survives reloading and pays once. Leaving before completion keeps the original building. The first attempt is free. Later attempts charge **150 coins when started**, including attempts the player abandons. Old version 1 saves begin with zero rebuild attempts and their existing orientation.

## Tuning and implementation

- `src/wear-config.js` holds the placeholder repeat fee, wear levels, badge colors, crack weights, tile counts, lean, glow and animation timing. The lower-grade tie rule for nearby groves and lanterns remains a placeholder.
- `src/village-buildings.js` and `src/building-wear.js` build the pristine and worn states from the existing village geometry. Canvas textures draw the cracks. The animation changes individual pane overlays, boards and loose roof parts. The city shows the final state.
- `src/contract.js` sequences the reveal and results. `src/audio.js` synthesizes the cues using Web Audio.
- `src/home.js`, `city/world.js` and `src/integrated.css` handle the grade badge, actions and responsive camera framing. The home overview uses a translucent reading panel. Placement and management use their previous framing.
- `shared/store.js` persists the building site, orientation, attempt count and rebuild payout. Existing analytics calls are retained, and the four building events include the contract number and previous and resulting grades.
- The work uses the existing asset packs. No model conversion or audio download was required.

## Review images

| Grade | Pristine hold | Final wear | Results |
| --- | --- | --- | --- |
| A+ | [Hold](reveal/Aplus-pristine.png) | [Final](reveal/Aplus-final.png) | [Results](reveal/Aplus-results.png) |
| A | [Hold](reveal/A-pristine.png) | [Final](reveal/A-final.png) | [Results](reveal/A-results.png) |
| B | [Hold](reveal/B-pristine.png) | [Final](reveal/B-final.png) | [Results](reveal/B-results.png) |
| C | [Hold](reveal/C-pristine.png) | [Final](reveal/C-final.png) | [Results](reveal/C-results.png) |
| D | [Hold](reveal/D-pristine.png) | [Final](reveal/D-final.png) | [Results](reveal/D-results.png) |

[1280 × 720](reveal/home-1280x720.png) · [1440 × 900](reveal/home-1440x900.png) · [1920 × 1080](reveal/home-1920x1080.png) · [390 × 844](reveal/home-390x844.png) · [Grade badge and actions](reveal/bubble-actions.png)

The grade screenshots use the real contract end and results screens. A test fixture fills the first blueprint and adds a different number of stray blocks for each grade. The full journey test uses the regular stacking controls and physics. Screenshot timing is controlled so each grade can be reviewed at the same stage.

## Verification

The state suite covers zero wear at A+ and A, better-grade retention, difference-only payouts, reload recovery, repeat fees, cancellation, movement and rotation. The Chromium tests exercise the real building menu, the five verdicts and exact results text, plus a reduced-motion rebuild from D to A+.

The supplementary wear gallery checked all 15 combinations of model and grade, the reveal clipping planes, garden coexistence, and restored building and environment wear from a pre-change city save. Its reload comparison checked the tiles, completed contracts and coin balance. All 15 combinations passed.

Browser checks used Chromium with software WebGL. Phone layout was checked at 390 × 844. The synthesized audio cues ran in headless Chromium and were not auditioned on speakers. Analytics was disabled in verification builds to keep test sessions out of production metrics.

The production build passed. All 10 state tests, 3 additional wear state tests and 13 browser suite tests passed, including the two preserved reference games. The final roof and wall art was verified again with all 7 reveal and city-action browser tests and the 15 model/grade gallery checks. There are 20 review screenshots.
