---
name: e2e-test-generation
description: Propose, review, and generate Cucumber (playwright-bdd) + Playwright TypeScript tests in this repository, for informal tests, formal tests linked to Jira Tests (DEMO<ID>_ naming, @formal), and regression tests after defects or bugs. Proposal-first; files are written only after explicit approval and tests are not executed.
---

# E2E test generation (propose → review → generate)

Goal: maintainable, stable, traceable acceptance tests that follow this repository's conventions and reuse its existing steps and Page Objects.

Rules applied:
- Always in context: classification, formal/informal naming, Jira linkage (`qa-process.md`), the applications under test (`app-domain.md`), and the code conventions (`test-conventions.md`).

Operating mode:
- **Proposal-first.** Never write files before the user approves the proposal.
- **Generation-only.** Write files, but do not run the tests. Run a static check (`npm run typecheck`, `npx bddgen`) only if the user asks.
- **In-place by default.** Edit existing files; create new ones only when no suitable target exists.

---

## Step 0 — Intake and repository analysis (no file changes)

Accepted input, in order of preference:
1. The automation handoff (deliverable C) of the `test-design` skill.
2. A Jira story / Jira Test key (read it with the read-only `jira` MCP server, if enabled).
3. A defect or bug key, for a regression test.
4. A written description by the user.

For every test, confirm:
- Rigor: Formal or Informal. Formal requires the **Jira Test key and its exact title**; read them from Jira when possible. If the key does not exist yet, ask for it; never invent it. Informal automated tests have no Jira Test.
- Behavior to verify, preconditions, test data.
- Purpose tags, and for regression tests the defect/bug key.

Repository analysis (targeted searches, not whole-file reads):
- Feature files in `tests/acceptance/features/`: the file of the functional area, its feature-level tag, whether it has `Background:` and/or `@formal` scenarios, and scenarios that already cover the behavior (`Verify ...`, `DEMO<ID>_`, `# Regression:`).
- Step definitions in `tests/acceptance/step_definitions/`: steps to reuse or compose.
- Page Objects in `tests/page-objects/`: classes, methods, and locators to reuse.
- Support: hooks, environment URLs, evidence steps.
- Exact UI texts and locators: `.opencode/context/app-reference.md`. If the behavior is listed under "Known discrepancies", ask which one applies before asserting it.
- New locators or texts: confirm them on the live page with the `playwright` MCP server (navigate, take an accessibility snapshot) instead of guessing.

Output a short analysis: target feature file (existing or new), existing coverage, reusable steps and methods, relevant hooks/data, and blocking questions. Resolve blocking questions before Step 1.

**Formal tests and Background:** adding a `@formal` scenario to a file that has a `Background:` requires moving the Background steps inline into every scenario of that file. Call this out in the proposal.

## Step 1 — Proposal and per-item review (no file changes)

1. A compact coverage table:

| Source (AC / risk / Jira Test / defect / bug) | Proposed scenarios | Already covered by |
| --- | --- | --- |

2. A numbered list of candidate scenarios. Each item:
   - Number.
   - Scenario name: `Verify ...` (informal) or `DEMO<ID>_<Jira Test title with spaces replaced by _>` (formal).
   - Source and rigor.
   - Type: happy path / negative / edge case.
   - Tags: purpose (`@smoke`, `@regression`, `@formal`) with the reason.
   - Target file and reused vs new steps / Page Object methods.
   - Feasibility notes and `TODO`s (uncertain locators or data).

Default depth: 1–2 happy paths plus the relevant negative/edge cases per behavior, scaled to risk. Do not pad. A formal test maps to exactly one scenario, the automation of its Jira Test: never several scenarios with the same `DEMO<ID>_` prefix and never a `Scenario Outline` (several inputs are checked one after the other inside that scenario; see `qa-process.md`).

3. The user keeps / changes / deletes each item by number or adds new ones. Re-show affected items after each change. Iterate until explicit approval.

## Step 2 — Generation (after explicit approval only)

Order:
1. **Feature file**: mandatory first-line tag, scenarios with the approved names and tags, `# Regression: DEMO-<key>` for regression scenarios, data tables, evidence steps for formal scenarios, no `Background:` if the file has `@formal` scenarios. Reuse existing step phrasing.
2. **Page Objects**: only the locators and methods the new steps need, following the POM rules.
3. **Step definitions**: only the new steps, bindings from `../../support/bdd`, object-destructuring first parameter, assertions with `expect` / `expect.soft`.

Before writing, run the checklist in `references/quality-checklist.md` against the code you are about to write and fix every failing item. Mark uncertain locators/data with `// TODO:` / `<TODO_TEST_DATA>` instead of inventing them.

## Report after generation

- Files created vs modified (repository-relative paths).
- Scenarios added/updated, with their source (Jira Test key, risk, AC, defect/bug).
- New steps and Page Object methods (or "none").
- `TODO` placeholders and the input needed to resolve them.
- Formal scenarios whose Jira Test key or title is still pending.
- One suggested command to run them (not executed), e.g. `npm run test:acceptance -- --grep "@<featureTag>"`.
