# Why passing tests were not enough: examples from change 0001

At every point below, **all automated checks were green**. Each defect was found by a different technique: an independent reviewer, mutation testing, or a real browser. Full evidence is in [verification.md](verification.md).

## 1. Green tests, broken game

| # | Defect | Tests at the time | Found by | Lesson |
|---|---|---|---|---|
| 1 | **Unshootable bot (BV-1).** The 1.4 m walls were shorter than the 2 m bot. Players could see its head over the wall, but every shot was silently blocked, because the game logic treats cover as blocking in full | 39/39 passed | Independent agent playing in a real browser | Unit tests check the model, not what the player sees. The 2D logic and the 3D picture disagreed. |
| 2 | **Missing bot muzzle flash (IR-1).** The spec says "a muzzle flash when *anyone* fires". Only the player's gun flashed | 39/39 passed | Independent reviewer reading the spec against the code | No test, no failure. A requirement with no test can be silently skipped. |
| 3 | **Accessibility breach (IR-2).** Muzzle flash and hit marker could flash 5 times per second; the spec allows 3 (photosensitivity) | 39/39 passed | Reviewer working it out from the fire rate (0.2 s) | Non-functional requirements need their own checks; they are easy to miss in feature tests. |
| 4 | **Works on my machine (IR-3).** The bundle check failed from any folder with a space in its name, for example `C:\My Projects\` | Passed on the build machine | Reviewer reading the path handling | A check can pass in CI and still fail for a workshop participant. |

## 2. Tests that could not fail: mutation testing

The verifier deliberately broke the code ("mutants") and reran the tests. 26 of 28 mutants were caught. The 2 survivors showed tests that pass whether or not the code is right.

| Test | What it claimed | Why it could not fail | Mutant that survived | Fix |
|---|---|---|---|---|
| AC-19 "restart resets everything" (VF-2) | Used health pickups come back after a restart | The setup marked pickups used with a respawn timer of 0, so they came back on their own one step later, restart or not | Restart that does **not** reset pickups | Set the timer to the full 15 s, so only a restart can bring them back |
| AC-42 "a bot that is shot reacts" (VF-3) | A bot shot from behind turns to face the shooter | It accepted "search **or** chase" and never checked the bot's direction | Removing the turn entirely | Assert state `search` **and** facing the shooter |

After the fixes, the verifier reran both mutants against the new and old tests. The new tests catch them; the old ones did not.

## 3. The fix that broke something else

The fix for the flashing problem (#3) added rate limiters. With it, all 43 tests passed. The independent re-review then found **IR2-1**: the limiters remembered the time of the last flash, but match time restarts at 0. After "Play again", muzzle flashes and hit markers stayed off for as long as the previous match had lasted.

- The limiter was unit-tested only on its own, never across a restart.
- The builder (Claude) did not spot its own regression; the fresh-context reviewer did.
- The fix: a red test first ("after a restart, the first flash is allowed straight away"), then the code. The verifier confirmed that putting the old code back makes the test fail.

## 4. Take-aways for the workshop

1. **Green means "no test noticed", not "correct".** In this example, every defect above shipped past a green suite.
2. **Test your tests.** Mutation testing reveals tests that cannot fail.
3. **Check the real thing.** A browser run found the most visible gameplay defect.
4. **Independent eyes find what the author misses.** That includes the author's own fixes.
5. **Trace requirements to checks.** Untested requirements (FR-14, NFR-5) were the ones that broke.
6. **Label evidence honestly.** Performance and browser compatibility are still *not verified* here, and say so, even though every automated check is green.
