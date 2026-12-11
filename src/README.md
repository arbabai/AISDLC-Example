# src/

Application source for **Neon Arena** (change `0001`). The stack is plain JavaScript ES modules, Three.js and Vite; see ADR-0001.

| Path | Contents |
|---|---|
| `index.html`, `styles.css` | Page shell, HUD and overlay screens |
| `main.js` | Bootstraps the game: fixed-step loop, keyboard, view, HUD, audio |
| `game/` | **Pure game rules** with no DOM or Three.js (ADR-0002): arena, geometry, movement, weapon, bot, pickups, match, seeded RNG, balance duels, and `constants.js` with all tuning values |
| `input.js` | Keyboard mapping and latches |
| `render/` | Three.js scene and shot effects; they only read the game state |
| `ui/hud.js` | HUD values and overlays |
| `ui/flash-limit.js` | One shared gate so all flashing effects together flash at most 3 times per second (NFR-5, AC-43) |
| `audio/sfx.js` | Sound effects synthesised with Web Audio (no audio files) |
| `perf.js` | Frame-time statistics for the `?perf` readout and the shadow fallback |
