# Testing Process Guide

Human-oriented summary of how tests are planned, designed, automated, and tracked in this repository. The agent-oriented rules are in `AGENTS.md` and `.opencode/instructions/`. Jira keys such as `DEMO-101` are fictitious examples.

## 1. Planning (Refinement)
- **Definition:** The team adds the User Story to the Sprint.
- **Strategy:** QAs and the risk owner identify critical scenarios and the required test types.

## 2. Design and Classification

Every test case is classified along two independent axes:

| Axis | Options | How it is decided |
|------|---------|-------------------|
| **Rigor** | Formal / Informal | The risk owner creates the risks of the Story (Risk Assessments). The Test Automation Engineer maps each test to the risks it covers: a test that covers a risk with Risk Priority 1 or 2 is Formal; additional tests that cover no such risk (including Risk Priority 3 risks) are Informal |
| **Execution** | Automated / Manual | QAs |

This produces four possible combinations:

| Type | Tracking |
|------|----------|
| **Formal + Manual** | Test issue in Jira (Risk Assessment `is tested by` Test, and Story `is tested by` Test) |
| **Formal + Automated** | Test issue in Jira (Risk Assessment `is tested by` Test, and Story `is tested by` Test) **+** code in this repository (linked via the Jira ID in the scenario name) |
| **Informal + Automated** | Code in this repository (no Jira issue) |
| **Informal + Manual** | Test issue in Jira **without** Fix Version, linked directly to the Story (no Risk Assessment required) |

## 3. Test Design (Story and Risks)

Tests are designed from two Jira sources:
- The **Story** and its acceptance criteria: informal tests (happy paths, negative and edge cases).
- The **risks** of the Story: each risk is a **Risk Assessment** sub-task of the Story (description `Risk:` / `Effect:`, severity, Risk Priority). They drive the formal tests: every Risk Assessment with Risk Priority 1 or 2 is covered by at least one formal Test, linked with `is tested by`; Risk Priority 3 risks do not require a formal Test.

Each test case is written in a behaviour-driven style ("Verify ..."), validates one behaviour, and is classified as described in section 2. Test design also lists the required test data, exploratory focus areas, and open questions.

## 4. Automation and Naming Convention
- **Informal tests:** the scenario name starts with `Verify ...` and carries no Jira ID.
- **Formal tests:** the scenario name is `DEMO<ID>_<Jira Test title with spaces replaced by _>` (Jira Test key without hyphen; the Jira title keeps its spaces), and the scenario is tagged `@formal`. Each formal Jira Test is automated by exactly one scenario named after it (never a `Scenario Outline`, never two scenarios with the same ID). Feature files containing formal scenarios do not use `Background:`, so every step is visible and numbered in the evidence.
    ```gherkin
    @smoke @formal
    Scenario: DEMO101_Verify_completing_a_todo_item_updates_the_items_left_counter
      Given User opens the todo app
      And User adds the todo items:
        | Buy milk     |
        | Walk the dog |
      When User completes the todo item 'Buy milk'
      Then The todo item 'Buy milk' should be marked as completed
      And The todo counter should show '1 item left'
      And User captures screenshot evidence 'Todo_completed_and_counter_updated'
    ```

## 5. Organisation of Automated Tests (Feature Files)

Automated tests (informal and formal) live in `.feature` files under `tests/acceptance/features/`. Each file groups scenarios around a **functional area** (e.g. todo management, docs navigation), not around a single Jira story. One functional area may be impacted by several stories over time, so new scenarios are added to the existing feature file of their area.

## 6. Test Data Management

The applications under test are public demo sites. Each scenario runs in a fresh browser context and creates the data it needs (for example, the todo items it works with), so scenarios never depend on each other or on shared state.

## 7. Running Only Formal Tests

```bash
npm run test:acceptance -- --grep "@formal"
```

In CI, run the workflow manually (**Actions → E2E acceptance tests → Run workflow**) with `@formal` as the `grep` input.

## 8. Defects and Bugs

| Type | When | Jira |
|------|------|------|
| **Defect** | Found **before production** while testing a Story | Sub-task of the Story, label `defect`, issue link `blocks` the Story. Title: `[DEFECT] [FE] <summary>`, `[DEFECT] [BE] <summary>` or `[DEFECT] [FE+BE] <summary>` |
| **Bug** | Found **in production** | Issue type Bug, no `defect` label. Title: `[FE] <summary>`, `[BE] <summary>` or `[FE+BE] <summary>` |

Both use the same description sections: Environment detection, Expected behavior, Steps to reproduce, Impact assessment, Root cause analysis, and Solution. Sections written by AI and not confirmed by the team are marked `[AI GENERATED]`.

After a defect or bug is fixed, a regression scenario can be added, tagged `@regression` and with the comment `# Regression: DEMO-<key>` under the scenario title.

## 9. AI assistance (OpenCode)

The repository ships OpenCode guidance, organised by when it is needed:

| Layer | Files | Loaded |
|-------|-------|--------|
| Core rules | `AGENTS.md` | Always |
| Shared context and code conventions | `.opencode/instructions/` (`app-domain.md`, `qa-process.md`, `jira.md`, `ci.md`, `test-conventions.md`), listed in `opencode.json` | Always |
| Detailed reference | `.opencode/context/app-reference.md` (UI texts, URLs, locators, known discrepancies) | On demand |
| Task workflows | `.opencode/skills/` (`test-design`, `e2e-test-generation`, `ci-triage`, `locator-audit`, `jira-defect`, `jira-bug`), with examples and checklists in `references/` | On demand |
| Shortcuts | `.opencode/commands/` | When invoked |
| Tools | MCP servers in `opencode.json`: `playwright` (browser to inspect pages and confirm locators) and `jira` (read-only, disabled by default) | When enabled |
| Guardrails | `permissions` in `opencode.json` (no push, read-only CI, no secrets, approval before running tests) | Always enforced |

Commands:

| Command | Purpose |
|---------|---------|
| `/design-tests <STORY-KEY>` | Design tests from a Story and its risks |
| `/generate-tests <input>` | Propose and generate automated scenarios |
| `/triage <run-id>` | Triage a failed or flaky CI run |
| `/audit-locators [app]` | Audit Page Object locators against the live apps |
| `/defect <STORY-KEY> <description>` | Draft a defect |
| `/bug <description>` | Draft a production bug |

The agent never writes to Jira: issues are delivered as drafts to copy into Jira. CI is read-only for the agent too: it reads runs, logs, and reports with the GitHub CLI, but never triggers or changes anything.

This guidance is living documentation: humans and agents update it when it becomes wrong, outdated, or incomplete. The rules for changing it, and where each kind of rule goes, are in the "Maintaining this guidance" section of `AGENTS.md`.
