# Persistence and settings

`shared/store.js` owns the single localStorage key `asterra-integrated-v1`. A version 1 save contains `coins`, `nextIndex`, `completed`, `city`, `profile`, `settings` and `activeRun`. Each city tile stores its coordinates, primary kind and relevant optional fields. Completed contracts store their cells, grade, site and reward, with optional garden data on their city tile. Older saves receive normalized settings. `shared/settings.js` normalizes old or invalid settings and rejects duplicate key bindings.

Store transactions are `reserve` for a build site, `complete` for one-time contract commit, `buy` for a city purchase, and `abort` for an unfinished attempt. They save immediately. `queueResult` writes a completed pending result before the reveal. On city return, `recover` commits a queued complete result once or releases an unfinished reservation. Completed buildings have no edit or rebuild transaction in this version.

If a save is malformed, the store starts a fresh in-memory session and displays a warning; it does not overwrite the unreadable saved value. The New game control resets only this namespaced save. No server or cloud sync exists. Browser storage is origin-specific, so changing a URL or browser can expose a different local city.
