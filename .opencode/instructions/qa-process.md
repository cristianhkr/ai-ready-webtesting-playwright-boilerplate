# QA process: test classification, traceability, defects and bugs

Jira project used in the examples: `DEMO` (fictitious). Every `DEMO-<n>` key in this repository is an example of the convention, not a real issue.

## Classification

Every test is classified on two independent axes:

| Axis | Options | How it is decided |
| --- | --- | --- |
| Rigor | Formal / Informal | Follows from risk coverage (see below) |
| Execution | Automated / Manual | Decided by the QAs |

How rigor is decided:
1. The **risk owner** analyses the story and creates as many risks as needed (one Risk Assessment per risk).
2. The **Test Automation Engineer** designs the tests and maps each test to the risks it covers.
3. A test that covers at least one risk with **Risk Priority 1 or 2** is **Formal**. Every risk with Risk Priority 1 or 2 must be covered by at least one formal test. Risks with Risk Priority 3 do not require a formal test; they may be covered by informal tests.
4. Additional tests that do not cover any risk with Risk Priority 1 or 2 (acceptance criteria, edge cases, regression, smoke, Risk Priority 3 risks) are **Informal**. They are welcome; informal does not mean less important.

The risk owner does not label tests as formal or informal; the mapping test → risk does. The agent may **propose** that mapping and the execution type with a short rationale, but never presents them as decided.

Decision guide:
1. Does the test cover a risk (a Risk Assessment of the story) with Risk Priority 1 or 2? Yes → Formal, linked to that Risk Assessment. No → Informal.
2. Viable and valuable to automate (stable data, accessible UI/API, repeatable)? Yes → Automated. No → Manual, stating the blocker.
3. Apply the tracking row of the resulting type.

## Risks in Jira

- Each risk is a **Risk Assessment** sub-task of the story (e.g. story `DEMO-10` → Risk Assessment `DEMO-11`).
- Fields: Severity of Impact, Probability of Detection, Risk Priority Number, Risk Priority, Fix Version (release). Description: `Risk: ...` / `Effect: ...`.
- Linked to its formal Jira Tests with link type `Tests`: the Risk Assessment `is tested by` the Test; the Test `tests` the Risk Assessment.

## Tracking per type

| Type | Jira | Repository |
| --- | --- | --- |
| Formal + Manual | Jira Test linked to the Risk Assessment (`is tested by`) and to the story (`is tested by`) | — |
| Formal + Automated | Jira Test linked to the Risk Assessment (`is tested by`) and to the story (`is tested by`) | Scenario tagged `@formal`, named `DEMO<ID>_<Jira Test title with underscores>` |
| Informal + Manual | Jira Test **without Fix Version**, linked directly to the story | — |
| Informal + Automated | No Jira issue | Scenario named `Verify ...`, no Jira ID |

## Formal + Automated rules

- The scenario name is the link with Jira: `<ID>` is the Jira Test key without hyphen and `<title>` its summary exactly as in Jira with every space replaced by `_` (Jira title `Verify completing a todo item updates the items left counter` → scenario `DEMO101_Verify_completing_a_todo_item_updates_the_items_left_counter`). The Jira title keeps its spaces. If the Jira title changes, rename the scenario.
- Jira Tests are created by the user. Until the user provides the real key, a formal scenario stays a proposal. Never invent a key or reword the title.
- Formal Jira Tests carry the release of the Risk Assessment as Fix Version (it can stay empty while the Test is To Do).
- A formal Jira Test is linked (link type `Tests`) both to every Risk Assessment it covers and to the story itself, and both links are checked in the match check.
- Every Jira Test of an automated test carries in its description, right below the line stating that the test is automated, a link to the feature files on the main branch of this repository, so anyone can go from Jira to the test.
- Jira Test content of an automated formal test mirrors its scenario:
  - **Test steps**: exactly one step per Gherkin step, in scenario order. Test Step = the Gherkin step text exactly as in the feature file, including `Given/When/Then/And` and evidence steps, with its data table appended below it. Test Data stays empty. Expected Result = what the step verifies or what the system does after it. Generate the step texts from the feature file, never retype them.
  - **Description**, in this order: a line stating that the test is automated with the feature file and scenario name, followed by the link to the feature files; what the test ensures; **Preconditions** (application state and data actually used by the scenario).
- **One Jira Test = exactly one scenario.** Only one scenario in the whole repository may carry a given `DEMO<ID>_` prefix, and a formal scenario is never a `Scenario Outline` (an Outline produces one test per example, all with the same ID). When a formal test checks several inputs or rules, the single scenario checks them one after the other, and the description of the Jira Test lists them in a table.
- After changing a formal scenario or its Jira Test, check that they still match: scenario name = `DEMO<ID>_` + Jira summary with spaces replaced by `_`; the same name in the description; one scenario per ID; test steps equal to the Gherkin steps (same count, same order, same text including data tables), Test Data empty and every Expected Result filled. Report the result of the check.
- Code-level rules (`@formal` tag, no `Background:`, evidence steps) are in `test-conventions.md`.

## Defects and bugs

- Issues found **before production** are **defects**: Jira Sub-task of the story, label `defect`, link `blocks` the story, title `[DEFECT] [FE|BE|FE+BE] <summary>`. Skill: `jira-defect`.
- Issues found **in production** are **bugs**: Jira Bug, title `[FE|BE|FE+BE] <summary>`. Skill: `jira-bug`.
- After the fix, a regression scenario may be added with `@regression` and `# Regression: DEMO-<key>`.
