---
name: ci-triage
description: Triage a failed or flaky run of the E2E workflow with the GitHub CLI (read-only), classify each failure as a test problem, an infrastructure problem, or an application problem with evidence, and route application problems to the jira-defect or jira-bug skill for drafting. Proposal-first: no fix is written without approval.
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
   - The failing step definition and Page Object in this repository (most failures are test problems; a ~1-second run means a startup error, not test failures).
   - The failure message and stack trace from the log.
   - The live page, inspected read-only with the `playwright` MCP server, when a site change is plausible.
   If the evidence is inconclusive, say so and ask; never guess the classification.
5. **Report** per failure/group: classification, evidence, and the next action:
   - Test problem → propose the fix as a diff; write nothing until the user approves.
   - Application problem → draft through `jira-defect` (found before production, while testing a story) or `jira-bug` (found in production), following those skills' workflows and `[AI GENERATED]` marks.
   - Infrastructure problem → describe the root cause and the concrete fix.
6. **Flakiness.** CI retries once; a test that passes on retry is reported flaky. Name flaky tests explicitly and propose the anti-flakiness fix (deterministic waits, independent data); do not present the run as clean.

## Writing rules

- English, concise; no emojis.
- Always state run id, branch, commit, and result.
- Never claim an issue exists in Jira; the deliverable is a draft the user pastes.
- No fix is written without approval.
