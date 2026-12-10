---
paths:
  - "changes/**"
---

# Writing change artifacts

- Start from the templates in `changes/_template/`. Keep their section structure so reviewers and the session-context hook can find things. Write "n/a" or "None" rather than deleting a section.
- **IDs are stable.** `FR-n`, `NFR-n`, `AC-n`, `Q-n`, `A-n` and `R-n` are never renumbered once a gate has passed. Retire an item by striking it through and giving the reason.
- **Gate blocks** record only decisions a human explicitly gave in the conversation: who, which role, the date. Never pre-fill them.
- **After approval**, edit an artifact only with a version bump and a note in `record.md` under Deviations.
- **`record.md` is append-only** for its logs. Keep the Status table current at the end of every working session.
- Write plainly for workshop participants. Prefer tables and short sentences, and avoid unexplained jargon.
- Change folders are named `NNNN-kebab-slug`, numbered sequentially, and never reused.
