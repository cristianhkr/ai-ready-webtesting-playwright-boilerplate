---
name: ci-triage
description: Triage a failed or flaky run of the E2E workflow with the GitHub CLI (read-only), classify each failure as a test problem, an infrastructure problem, or an application problem with evidence, and route application problems to the jira-defect or jira-bug skill for drafting. Proposal-first: no fix is written without approval, except the locator-drift heal of the test-doctor workflow.
---

# CI triage (failed or flaky E2E run)

Classifies the failures of an E2E workflow run into **test problems** (the test or this repository is wrong: locator drift, outdated expectation, timing, startup/config error, the third-party site changed), **infrastructure problems** (runner, dependencies, browsers, permissions) and **application problems** (the system under test behaves wrongly), with evidence, and routes application problems to the Jira drafting skills.

The GitHub CLI is read-only for the agent: `opencode.json` denies reruns, cancellations, workflow changes, and secrets. `.opencode/instructions/ci.md` governs its use.

---

## Workflow

1. **Intake.** Required: run id or run URL (or `latest`). Resolve the id and read the run with `gh run view <id>` (jobs, steps, result). State the run id, branch, commit, and conclusion in every report.
2. **Read the failures.** `gh run view <id> --log-failed` first; download the artifacts (Playwright HTML report, Allure results) to a temporary folder only if the logs are not enough. Never download into the repository.
3. **Group.** Failures that repeat across runs and failures sharing the same error signature usually have a common cause: group them and triage per group, not per test.
4. **Classify each failure/group**, with evidence in this order of preference:
   - The failing step definition and Page Object in this repository (the sites are third-party demos that change without notice, so check the test side first; a ~1-second run means a startup error, not test failures).
   - The failure message and stack trace from the log.
   - The live page, inspected read-only with the `playwright` MCP server, when a site change is plausible.
   If the evidence is inconclusive, say so and ask; never guess the classification.
5. **Report** per failure/group: classification, evidence, and the next action:
   - Test problem → propose the fix as a diff; write nothing until the user approves (inside the test-doctor workflow, see Healing).
   - Application problem → draft through `jira-defect` (found before production, while testing a story) or `jira-bug` (found in production), following those skills' workflows and `[AI GENERATED]` marks.
   - Infrastructure problem → describe the root cause and the concrete fix.
6. **Flakiness.** CI retries once; a test that passes on retry is reported flaky. Name flaky tests explicitly and propose the anti-flakiness fix (deterministic waits, independent data); do not present the run as clean.

## Healing (automated test doctor)

When the triage runs inside the `test-doctor` workflow (`.github/workflows/test-doctor.yml`), a `healed` classification opens the pull request path. The healing rules:

- Heal **only locator drift**: an element moved, was renamed, or its accessible name changed, while the behavior the scenario asserts is unchanged. Never heal changed expectations, scenario texts, or step wording: those are behavior changes and take the issue path.
- Follow the `locator-audit` skill to verify every replacement locator against the live page before writing it (read-only `playwright` MCP server, accessibility snapshot; an ambiguous match is a failure, not a heal).
- Update `.opencode/context/app-reference.md` in the same heal when a UI text the Page Objects rely on changed, recording the discrepancy.
- Never commit, push, or run the test suite: the workflow is the orchestrator and does the verification, the commit, and the pull request. Your token is read-only, and a heal that changes any file other than the Page Objects (`tests/page-objects/`) and `app-reference.md` fails verification.

Write the result to `./doctor-outcome.json`; the workflow reads it:

```json
{
  "classification": "healed | behavior-change | infrastructure | inconclusive",
  "diagnosis": "markdown: per failure or group, classification and evidence, with run id, branch, commit, and result",
  "changedFiles": ["tests/page-objects/todo-page.ts"],
  "prTitle": "fix(tests): what drifted and where",
  "prBody": "markdown: run link, diagnosis, changed locators (old -> new), [AI GENERATED] marks",
  "issueTitle": "classification summary",
  "issueBody": "markdown: diagnosis, evidence, next actions, [AI GENERATED] marks"
}
```

`prTitle`, `prBody`, and `changedFiles` are required when the classification is `healed`; `issueTitle` and `issueBody` are required otherwise.

## Writing rules

- English, concise; no emojis.
- Always state run id, branch, commit, and result.
- Never claim an issue exists in Jira; the deliverable is a draft the user pastes.
- Outside the test-doctor workflow, no fix is written without the user's approval. Inside it, only the locator-drift heal described under Healing is written; the workflow's verification and the pull-request review are the approval.
