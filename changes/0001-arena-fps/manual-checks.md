# Manual check script — 0001 Neon Arena

Use this for the acceptance criteria that need a person or a real browser (plan §5). Record each result in `verification.md` with the date, who ran it, the browser and version, the machine and GPU, and the evidence type (**Manual check** for a person, or **Executed (browser automation)** where a tool drove the browser).

**Setup for every check:** from a fresh clone (or `git clean -xfd` while on the branch), run `npm ci`, then `npm start`, and open the printed URL. Use a desktop browser at 100% zoom.

| ID | Covers | Steps | Pass when |
|---|---|---|---|
| M-1 | AC-1 | Open DevTools → Network before loading the page. Run the two commands from a fresh clone. Load the page | The start screen shows the title and the controls. The Network panel shows requests only to `localhost` |
| M-2 | AC-3, AC-32 | Press Enter | The match starts. The HUD shows You 100, Bot 100, Ammo 8 / 8, the crosshair, the control hint and "sound: on". The view is at eye height inside a walled arena with cover blocks |
| M-3 | AC-7, AC-43, FR-14, NFR-5 | (a) Turn until the bot is under the crosshair and tap Space once. (b) Hold Space on the bot for 2 s. (c) Watch the bot fire at you. (d) Finish the match, press Enter, and repeat (a) straight away | (a) One muzzle flash, one cyan tracer, an orange hit marker, and the bot's health drops by 10. (b) Tracers and recoil on every shot; muzzle flash, hit marker and white bot flash visible, and the screen as a whole never strobes, also while the bot is hitting you (all flashes together at most 3 per second, AC-43). (c) A muzzle flash at the bot's gun plus an orange tracer. (d) Flash and hit marker appear at once in the new match |
| M-4 | AC-23 | With sound on, fire, get hit, pick up a crystal, reload, and finish a match. Press M, fire again, then press M again | Each event has an audible sound. After M nothing is heard and the HUD shows "sound: off". The second M restores sound |
| M-5 | AC-25 | Let the bot shoot you from the side or from behind | A red vignette flashes (never strobing, at most 3 per second) and a red arc points towards the bot |
| M-6 | AC-26 | Resize the window (or use DevTools device toolbar, desktop sizes) to 1280×720, 1920×1080 and 2560×1440 | The view and HUD fill the window with no distortion and no scrollbars, and the HUD text is readable at every size |
| M-7 | AC-27 | Open `/?perf` at 1920×1080 in Chrome. Start a match, play for 5 s (warm-up), then for 60 s. Read the panel | Average ≥ 55 fps (or ≥ 95% of the display refresh rate) and p95 ≤ 25 ms. Record the machine, GPU, browser and refresh rate, and whether shadows stayed on |
| M-8 | AC-28 | In Chrome, Edge and Firefox, run the AC-31 script below with DevTools Console open | It completes in all three with no console errors |
| M-9 | AC-30 | Use a contrast checker (for example DevTools CSS overview or the colour picker) on the HUD and overlay text against their panels. Inspect `#announcer` | Every text/panel pair is ≥ 4.5:1. Health shows numbers. On win or lose, `#announcer` (role=status, aria-live) contains the result text |
| M-10 | AC-31 | First-time player script: start, find the bot, fight using cover, reload, pause and resume, pick up health, win or lose, restart. Product owner at G4 | Everything is possible from on-screen information alone. The product owner judges the arena visually engaging and the bot challenging but beatable |
| M-11 | AC-38 | Chrome: start with `--disable-webgl` (or turn off "Use graphics acceleration" and WebGL), then load the page | A "3D graphics are not available" message appears instead of a blank screen |
