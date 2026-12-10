# Change folder template

Copy this folder to `changes/<NNNN>-<short-slug>/` to start a change, for example `changes/0001-initial-release/`.
Normally `/sdlc-intake` does this for you.

| File | Stage (playbook) | Created by | Gate | Required for tier |
|---|---|---|---|---|
| `intent.md` | Plan | `/sdlc-intake` | G1 Intent accepted | 1 (short), 2 |
| `spec.md` | Design | `/sdlc-spec` | G2 Spec approved | 1, 2 |
| `plan.md` | Build (planning) | `/sdlc-plan` | G3 Plan approved | 1, 2 |
| `record.md` | Build, all stages | every stage | – | 1, 2 |
| `verification.md` | Test | `/sdlc-verify` | G4 Verification accepted | 1, 2 |

Tier 0 (quick change) does not use a change folder. See `docs/process/governance.md`.

Delete this `README.md` from the copied folder.
