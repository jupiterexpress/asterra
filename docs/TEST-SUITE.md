# Asterra test suite and coverage

Run `npm run test:unit` for the 20 Node tests. Run `npm run test:browser` for the Chromium gameplay checks. Run `npm run test:all` for both. The browser command builds the game and starts its own preview server. Two optional reference checks run when `ORIGINAL_GAME_URL` and `CITY_PROTOTYPE_URL` point to the preserved games.

## Requested examples

| Category | Example | What it checks |
| --- | --- | --- |
| Black-box | `tests/quality.test.js`, hex coordinates | Public `neighbors` and `position` outputs, independent of implementation |
| White-box | `tests/quality.test.js`, validation boundaries | Specific reservation, boundary, occupied terrain and bridge orientation branches |
| Adversarial | `tests/quality.test.js`, malformed saves and invalid purchases | Bad JSON, unsupported save version, noninteger coordinates and duplicate keys |
| Unit | `tests/quality.test.js`, settings and hex helpers | Pure functions in isolation |
| Subsystem | `tests/quality.test.js`, atomic purchases across reload | City validation, store balance and persistence together |
| Integration | `tests/journey.spec.js` | Onboarding, stacking, contract completion, city purchases and reload through the browser |

`tests/reveal.spec.js` checks grades A+ through D using a real contract end and confirms the visible results text. It also checks reduced motion, a rebuild reward, moving and rotating a completed building, and responsive hub screenshots. `tests/settings.spec.js`, `tests/navigation.spec.js` and `tests/village-opening.spec.js` cover settings, game navigation and the opening earthquake. `tests/physics.spec.js` compares the integrated game with the preserved original when its URL is supplied.

## Coverage

Use `npm run test:coverage` to regenerate the Node V8 coverage table. The captured report is [TEST-COVERAGE.txt](TEST-COVERAGE.txt). The measured core modules achieved **95.12% line**, **88.27% branch** and **92.98% function** coverage across 20 passing tests. This scope includes `city/state.js`, `shared/settings.js`, `shared/store.js`, `src/blueprints.js` and `src/wear-config.js`. Node's built-in coverage report measures only modules loaded by the Node suite. Browser-only rendering, animation, audio, analytics and UI modules are exercised by the Chromium tests but are outside this coverage percentage. The report is a core-logic coverage figure, not a whole-application percentage.
