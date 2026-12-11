# CI: GitHub Actions

- Pipeline: `.github/workflows/e2e.yml`, workflow **E2E acceptance tests**. Triggers: push to `main`, pull requests, a weekly schedule (Monday 06:00 UTC), and manual runs (`workflow_dispatch`, optional `grep` input with a tag expression such as `@smoke`).
- Job `test`: installs dependencies and Chromium, runs `npm run typecheck`, `npm run check:conventions`, and `npm run test:acceptance`, uploads the artifacts `playwright-html-report` and `allure-results`, and fails at the end if any test failed (reports are uploaded either way).
- Job `allure-report` (only on `main`, never on pull requests): restores the Allure history from the published site, generates the report, and deploys it to GitHub Pages. The URL is shown in the run summary (environment `github-pages`).
- CI retries a failed test once (`retries: 1` in `playwright.config.ts`); a test that passes on retry is reported as flaky.

## Test doctor (self-healing)

Workflow `.github/workflows/test-doctor.yml`, workflow **Test doctor**. Triggers: failure of the acceptance suite on the default branch (push, schedule) and manual runs (`workflow_dispatch`, optional failed run id; empty uses the latest failed run). Every run checks out the revision of the failed run, not the current default branch.

It runs an OpenCode agent (`opencode run --standalone`, model from the `DOCTOR_MODEL` repository variable, default `opencode-go/glm-5.3`) that loads the `ci-triage` and `locator-audit` skills: it triages the failed run read-only, heals Page Object **locator drift** verified against the live pages, and writes `doctor-outcome.json`. The agent never commits, pushes, or runs the suite, and its job has a read-only token; the workflow is the orchestrator, and a separate publish job, which runs no agent, holds the write permissions:

- Classification `healed`: the workflow verifies the heal (only Page Objects and `app-reference.md` changed, `npm run check:conventions`, typecheck, and the full acceptance suite) and, only if green, commits to `heal/run-<id>` and opens a pull request for review. The PR body carries the diagnosis and `[AI GENERATED]` marks.
- Behavior change, infrastructure, inconclusive, a heal that fails verification, or a run without a valid `doctor-outcome.json`: an issue labeled `test-doctor` with the diagnosis.

Setup: the `OPENCODE_API_KEY` secret, a personal API key from the OpenCode Console (Account > Personal API keys) covered by the OpenCode Go subscription, or the key of whatever provider `DOCTOR_MODEL` points to. The repository must also allow Actions to open pull requests: Settings > Actions > General > Workflow permissions > "Allow GitHub Actions to create and approve pull requests". A pull request opened with the default `GITHUB_TOKEN` does not trigger its own CI run; the doctor's in-job verification is the gate, and the suite runs again after the merge.

## Reading results (read-only)

The agent reads CI with the GitHub CLI (`gh`), already authenticated by the user. Never re-run, cancel, trigger, or reconfigure workflows, and never read or change secrets or variables; `opencode.json` denies those commands.

| Need | Command |
| --- | --- |
| Latest runs | `gh run list --workflow e2e.yml --limit 10` |
| Summary of a run (jobs, steps, result) | `gh run view <run-id>` |
| Log of the failed steps only (start here) | `gh run view <run-id> --log-failed` |
| Download the Playwright HTML report | `gh run download <run-id> -n playwright-html-report -D <temp dir>` |
| Download the raw Allure results | `gh run download <run-id> -n allure-results -D <temp dir>` |

Always state which run id, branch, and commit you read, and its result. Download artifacts to a temporary folder, never into the repository. Filter logs instead of loading them whole.

## Interpreting failures

- A failing test is not automatically a defect. Tell apart a problem of the test (locator, data, timing, outdated expectation, the third-party site changed) from a problem of the application, reading the step definitions and Page Objects of this repository and, if needed, inspecting the live page with the `playwright` MCP server. Say which one it is and on what evidence; if it is unclear, say so and ask.
- Failures that repeat across runs and failures sharing the same error usually have a common cause; group them.
