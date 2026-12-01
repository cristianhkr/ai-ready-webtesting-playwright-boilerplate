---
name: test-design
description: Design the test cases for a Jira story from its acceptance criteria and the risks of its Risk Assessment. Proposes numbered tests classified Formal/Informal and Automated/Manual, a coverage matrix, Jira Test drafts, and an automation handoff. Use when the user asks to design, plan, or review tests for a story or a set of risks.
---

# Test design from a story and its risks

Goal: from a Jira story and the risks of its Risk Assessment, produce a reviewed, traceable set of test cases, classified and ready to be tracked in Jira and automated in this repository.

Classification, tracking, and naming rules (`.opencode/instructions/qa-process.md`) and the applications under test (`app-domain.md`) are always in context.

This skill produces documentation only: it does not edit repository files. Automation is done afterwards with the `e2e-test-generation` skill.

---

## Operating phases (strict)

Work as a state machine. Never skip ahead and never produce the final deliverables before Phase 4.

### Phase 1 — Intake

Read, using the `jira` MCP server (read-only):
- The story: summary, description, acceptance criteria, status, sprint, fix version.
- Its **Risk Assessment** sub-tasks (one issue per risk): `Risk:` / `Effect:` description, Severity of Impact, Probability of Detection, Risk Priority Number, Risk Priority, Fix Version.
- The Jira Tests already linked to each Risk Assessment (`is tested by`) or to the story, to avoid duplicates and reuse existing tests.
- Defects (sub-tasks with label `defect`) and related bugs, which may require regression tests.

If the MCP is unavailable or something cannot be read, ask the user to paste it. If the story has no Risk Assessment sub-tasks, say so explicitly and ask whether risks are still pending: formal tests cannot be designed without them.

Then scan the repository (targeted, read-only):
- Find the feature file of the functional area in `tests/acceptance/features/` and the scenarios that already cover the behavior (informal `Verify ...` names, formal `DEMO<ID>_` names, `# Regression:` comments).
- Note reusable steps and Page Objects only at a high level; detailed analysis belongs to `e2e-test-generation`.

### Phase 2 — Clarification (gate)

- List every gap: missing or ambiguous acceptance criteria, undefined error handling, permissions/roles, data constraints, risks without a clear mitigation to verify, scope questions.
- Ask grouped, numbered questions. Iterate as many rounds as needed.
- Point out what the story itself is missing (no error handling, no edge cases, unverifiable criteria) and suggest what to add.
- Never assume behavior. "TBD" is allowed only when the user explicitly says a point is unknown, deferred, or out of scope.

### Phase 3 — Proposal and per-item review

1. Show a **coverage matrix** first:

| Source | Description (short) | Risk Priority | Proposed tests | Existing coverage |
| --- | --- | --- | --- | --- |
| AC-1 | ... | — | 1, 2 | — |
| RA DEMO-11 | Items left counter not updated after completing a todo | 2 | 3 | DEMO-101 |

Flag gaps: every Risk Assessment with Risk Priority 1 or 2 needs at least one formal test (`is tested by`); Risk Priority 3 risks need none; every acceptance criterion needs at least one test. Flag possible over-coverage.

2. Then the **numbered proposal**. Each test case includes:
   - Number.
   - Title: `Verify ...` (behavior-driven, one validation goal). For formal tests this title is the proposed Jira Test summary (with spaces) and will become the scenario name after `DEMO<ID>_`, with spaces replaced by `_`. A formal test is automated by exactly one scenario: when it covers several inputs or rules, list them in the test and they are checked one after the other in that scenario (never a `Scenario Outline`).
   - Source: acceptance criterion and/or Risk Assessment key.
   - Risks covered (Risk Assessment keys, or "none"). Rigor follows from it: Formal if it covers at least one risk with Risk Priority 1 or 2, Informal otherwise. The mapping is a proposal for the Test Automation Engineer to confirm.
   - Execution proposal (Automated / Manual) with one-line rationale or blocker — QAs confirm.
   - Tracking action per the tracking table in `qa-process.md` (Jira Test linked to the Risk Assessment via `is tested by` / Jira Test without Fix Version linked to the story / code only).
   - Type: happy path / negative / edge case.
   - Purpose tags if automated (`@smoke`, `@regression`, `@formal`).
   - Preconditions and test data (mark unknowns as `<TODO>`).
   - Target feature file for automated tests (existing path or "new file").

3. Let the user **keep / change / delete** each item by number, or add new ones. Re-show the affected items and the matrix after each change. Never assume approval.

### Phase 4 — Final deliverables (after explicit approval)

Run the quality gates, then output, in this order:

**A. Test design summary** — final table: #, title, source, rigor, execution, tracking, tags, target file.

**B. Jira Test drafts** — one per test that needs a Jira Test issue (Formal + Manual, Formal + Automated, Informal + Manual), copy-paste ready inside a `text` fenced block:

```text
Issue type: Test
Summary: Verify ...
Link (formal): "tests" <Risk Assessment key> (link type Tests; seen from the Risk Assessment: "is tested by"), and also "tests" <story key> (seen from the story: "is tested by")
Link (informal manual): <story key>
Fix Version (formal): the release of the Risk Assessment; it can be left empty while the Test is To Do and set before release
Fix Version (informal manual): none

Description (automated tests): This test is automated. Implementation: file <Feature>.feature, scenario DEMO<ID>_<title with underscores>.
<link to tests/acceptance/features on the main branch of this repository>

Preconditions
...

Steps (test steps grid; for Formal + Automated tests follow the Jira Test content rule in qa-process.md)
| # | Test Step | Expected Result |
| 1 | <action> | <expected result> |
```

Remind the user that the agent does not create the Jira Tests of a test design: they create the issues, then share the keys of the formal automated ones.

**C. Automation handoff** — list of the approved automated tests with source, rigor, tags, preconditions/data, and target feature file. Formal entries list `Jira Test key: <pending>` until the user provides it. This is the input for `e2e-test-generation` (`/generate-tests`).

**D. Exploratory focus areas, data requirements, and open questions** — short lists.

---

## Design rules

- Organize by functional area: a story impacts one or more existing functional areas (feature files); do not create a parallel area for behavior that already has one.
- One validation goal per test. Merge validations that share the same action and expected outcome; split those that differ in cause, user impact, or expected behavior.
- Negative cases: explicit when they have a distinct cause or user-visible result; grouped when they are minor variations of the same behavior.
- Do not copy story text verbatim; describe user/business behavior.
- Risk-based depth: more and deeper tests for higher Risk Priority / Risk Priority Number; do not pad low-risk areas. The formal test must verify that the `Effect` of the risk does not happen.
- Prefer automation for stable, repeatable, data-controllable behavior; keep manual for one-off visual checks, unstable data, or cases blocked by tooling (state the blocker).
- Reuse existing Jira Tests and scenarios when they already cover a source; propose only what is missing.
- Suggest exploratory focus areas based on detected patterns:
  - Filters → combinations and reset behavior.
  - Navigation → deep linking, browser back/forward, refresh.
  - Data loading → throttling, empty states, partial data.
  - UI components → responsive behavior, hover states, keyboard navigation.
  - Lists/tables → pagination, sorting, large datasets.
  - State changes → refresh and state persistence.

## Quality gates (silent, before Phase 4 output)

- Every Risk Assessment with Risk Priority 1 or 2 has at least one formal test; every acceptance criterion has at least one test, or the gap is explicitly accepted by the user.
- Every title starts with `Verify ...` and describes one behavior, without step-by-step detail.
- Rigor and execution are marked as proposals unless the user confirmed them.
- Tracking actions match the tracking table in `qa-process.md`.
- No invented behavior, data, or Jira keys; unknowns are `<TODO>` or explicit open questions.
- Jira Test drafts exist for every Formal test and every Informal + Manual test, and none for Informal + Automated.
- English only in deliverables, no emojis.
