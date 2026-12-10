---
name: sdlc-intake
description: Start the AI-native SDLC for a new product intent, feature request, change request or bug report. Classifies the change tier, creates the change folder from templates and drafts intent.md for human acceptance (gate G1). Use whenever the user describes something new to build or change.
argument-hint: "[short description of the request]"
---

# Intake: from a request to an accepted intent

Request: $ARGUMENTS

Follow `docs/process/lifecycle.md` (lifecycle steps 1–4) and `docs/process/governance.md`. Do not write application code in this stage.

## Steps

1. **Understand the request.** Restate it in one or two sentences. Keep the originator's own words. They go verbatim into `intent.md` §1.
2. **Read the global context** before asking anything:
   - `docs/product/vision.md`, `docs/architecture/overview.md`, `docs/state/current-state.md`, `docs/state/known-issues.md`
   - `CHANGELOG.md` and any existing `changes/*/intent.md` that look related, to avoid duplicates and conflicts
3. **Classify the tier** using the table and escalators in `docs/process/governance.md`. State the tier and the reason. When unsure, choose the higher tier.
   - **Tier 0:** do not create a change folder. Tell the human it is a quick change, describe the fix and how it will be verified (a failing test first for bugs), and wait for a go-ahead. Then stop following this skill.
4. **Identify gaps.** List missing information, assumptions and constraints. Ask the human the questions that block a good intent, **at most five at a time, most important first**. Do not ask what the repository already answers.
5. **Create the change folder.** Find the next number from existing `changes/NNNN-*` folders (start at `0001`), choose a short kebab-case slug, and copy `changes/_template/intent.md` and `changes/_template/record.md` into `changes/NNNN-slug/`. The later stages copy the other templates.
6. **Draft `intent.md`.** Fill every section. Put unanswered questions in §8 with an owner. For Tier 1 keep it short; one line per section is fine.
7. **Initialise `record.md`.** Set Current stage = Intake, Next action = "Human to accept intent (G1)", Waiting on = the product owner, and the branch name.
8. **Stop at gate G1.** Summarise the intent, the tier and the open questions, and ask the human to accept it, request changes or withdraw it.

## When the human responds

- **Accepted:** fill the G1 block in `intent.md` with their name or role and today's date, update the record's gate history, set Status: Accepted, and commit both files (`docs(NNNN): accept intent`). Then suggest `/sdlc-spec NNNN`.
- **Changes requested:** revise, and ask again.
- Never record an acceptance the human did not explicitly give. Silence is not approval.
