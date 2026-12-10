# changes/

Feature-specific context: **one folder per significant feature, change request or higher-risk modification** (Tier 1 and Tier 2; see `docs/process/governance.md`).

```text
changes/
├── _template/                 Copy this folder to start a change (normally done by /sdlc-intake)
├── 0001-<first-intent>/       e.g. the initial product
├── 0002-<next-change>/        e.g. a later feature
└── …
```

Each change folder holds the artifact chain for that change: `intent.md`, `spec.md`, `plan.md`, `record.md` and `verification.md`. Changes are independent of each other, but all of them **read** the global context in `docs/` and `.claude/rules/`, and **update** it when they close.

The starter state contains only the template. No product intent has been introduced yet.
