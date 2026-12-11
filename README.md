# Playwright BDD showcase

[![E2E acceptance tests](https://github.com/cristianhkr/ai-ready-webtesting-playwright-boilerplate/actions/workflows/e2e.yml/badge.svg)](https://cristianhkr.github.io/ai-ready-webtesting-playwright-boilerplate/)

E2E test repository that shows how I work with **Playwright + Cucumber (playwright-bdd) + TypeScript**, **Allure**, **GitHub Actions**, and an **AI coding agent** ([OpenCode](https://opencode.ai)) guided by repository instructions, skills, and guardrails.

The tests run against public demo sites:
- [TodoMVC demo](https://demo.playwright.dev/todomvc/) — `TodoManagement.feature`
- [Playwright docs](https://playwright.dev/) — `PlaywrightDocsNavigation.feature`

Jira keys such as `DEMO-101` are fictitious and only illustrate the traceability conventions.

---

## 1. Stack

| Concern | Tool |
| --- | --- |
| Test runner and browser automation | [Playwright Test](https://playwright.dev) |
| Gherkin / BDD | [playwright-bdd](https://vitalets.github.io/playwright-bdd) (Cucumber syntax on the Playwright runner) |
| Language | TypeScript |
| Design pattern | Page Object Model |
| Reports | Allure (published to GitHub Pages with history), Playwright HTML report (CI artifact) |
| Evidence | Screenshots with a metadata footer (scenario, step number, CI run, commit) |
| Deterministic conventions layer | `scripts/check-test-conventions.mjs` (CI + pre-commit) |
| CI | GitHub Actions |
| AI agent | OpenCode with `AGENTS.md`, instructions, skills, commands, MCP servers, and permissions |

## 2. Repository structure

```
.
├── .github/workflows/e2e.yml          # CI: tests, artifacts, Allure on GitHub Pages
├── .github/workflows/test-doctor.yml # Self-healing: agent triages failures, heals locators, opens PRs
├── .opencode/
│   ├── instructions/                  # Always-loaded agent context and rules
│   ├── context/app-reference.md       # On-demand reference (UI texts, locators)
│   ├── skills/                        # Task workflows (test design, generation, defects, bugs)
│   └── commands/                      # Slash commands that load the skills
├── AGENTS.md                          # Core rules for the agent
├── QA_PROCESS.md                      # Human-oriented testing process guide
├── opencode.json                      # Agent config: instructions, MCP servers, permissions
├── playwright.config.ts               # Playwright + playwright-bdd config, reporters
├── bdd-global-setup.ts / bddgen.ts    # Generates the specs from the feature files before each run
├── scripts/check-test-conventions.mjs # Deterministic layer over the test conventions (CI + pre-commit)
└── tests/
    ├── acceptance/
    │   ├── features/                  # Gherkin feature files, one per functional area
    │   └── step_definitions/          # Step definitions (orchestration + assertions)
    ├── page-objects/                  # Page Objects (locators + interactions, no assertions)
    └── support/                       # BDD bindings, hooks, environment URLs, evidence helpers
```

## 3. Getting started

Requirements: Node.js 20+ (22 recommended). Java 11+ only to generate the Allure report locally.

```bash
npm ci
npx playwright install chromium
```

Optional: copy `.env.template` to `.env` to override the application URLs or timeouts. Every value has a default.

## 4. Running tests

```bash
npm run test:acceptance                          # all scenarios
npm run test:acceptance -- --grep "@smoke"       # by tag
npm run test:acceptance -- --grep "@formal"      # formal tests only
npm run test:acceptance -- --grep "@todoManagement"
npm run test:acceptance -- --headed              # see the browser
npm run typecheck                                # static check
npm run check:conventions                        # deterministic test-convention checks
```

`playwright test` generates the specs from the feature files automatically (global setup), so `npx bddgen` is not needed first.

Tags:

| Tag | Meaning |
| --- | --- |
| `@<featureName>` | Feature-level tag, first line of every feature file |
| `@smoke` | Core flows that must always work |
| `@regression` | Critical journeys and fixed defects/bugs |
| `@formal` | Automation of a formal Jira Test (`DEMO<ID>_<title>` naming, screenshot evidence, no `Background:`) |

## 5. Reports

| Report | Local | CI |
| --- | --- | --- |
| Playwright HTML | `npx playwright show-report test-results/reports/html` | Artifact `playwright-html-report` |
| Allure | `npm run allure:generate` then `npm run allure:open` | Published to GitHub Pages from `main` (with history and trends); raw results as artifact `allure-results` |

Failed scenarios keep a trace, a video, and a screenshot. Formal scenarios attach step screenshots with a metadata footer.

## 6. CI: GitHub Actions

Workflow `.github/workflows/e2e.yml`:

- **Triggers:** push to `main`, pull requests, Mondays at 06:00 UTC (weekly schedule), and manual runs with an optional `grep` tag expression.
- **Job `test`:** `npm ci`, Chromium install, type check, test-convention checks, acceptance tests, upload of the Playwright HTML report and the Allure results. Reports are uploaded even when tests fail; the job fails at the end if any test failed.
- **Job `allure-report`:** only on `main`. Restores the previous Allure history from GitHub Pages, generates the report with CI executor info, and deploys it.

Self-healing: the separate workflow **Test doctor** (`.github/workflows/test-doctor.yml`) runs when the suite fails on `main`. An OpenCode agent triages the run, heals Page Object locator drift verified against the live pages with the Playwright MCP server, and the workflow opens a pull request with the fix — only after checking that the heal touched Page Objects and `app-reference.md` only, and re-running the full verification on it. The agent runs with a read-only token; a separate job without an agent opens the pull request or issue. Behavior changes, infrastructure problems, and runs without a valid outcome become issues labeled `test-doctor`. It can also be started by hand from the Actions tab with the id of a failed run. Setup: see `.opencode/instructions/ci.md` (the `OPENCODE_API_KEY` secret, or the key of the provider behind the `DOCTOR_MODEL` repository variable).

One-time setup in the GitHub repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**. The report is then available at `https://<owner>.github.io/<repo>/`.

## 7. Working with the AI agent

The agent (OpenCode) reads `AGENTS.md` and the files listed in `opencode.json` on every session, so it knows the applications under test, the QA process, the code conventions, and its limits before writing anything.

| Layer | Purpose |
| --- | --- |
| `AGENTS.md` | Core rules: language, "never invent", commit message format, how to maintain the guidance |
| `.opencode/instructions/` | Always loaded: application domain, QA process, Jira usage, CI usage, test conventions |
| `.opencode/context/` | Loaded on demand: exact UI texts, URLs, and locators |
| `.opencode/skills/` | Step-by-step workflows with templates and checklists |
| `.opencode/commands/` | Shortcuts that load a skill |
| `opencode.json` `permissions` | Guardrails: no push, approval before running tests, read-only CI, no secrets |

Typical flow:

1. `/design-tests DEMO-10` — reads the story and its risks, asks clarifying questions, proposes numbered tests classified Formal/Informal and Automated/Manual, a coverage matrix, Jira Test drafts, and an automation handoff.
2. `/generate-tests <handoff or description>` — analyses existing features, steps, and Page Objects, proposes scenarios for review, and only after approval writes the feature, Page Object, and step code, checked against a quality checklist. Locators are confirmed on the live page with the Playwright MCP server.
3. The user runs the tests and commits; the agent proposes the commit message.
4. When CI fails, the agent triages the run (`/triage <run-id>`): it reads the run with the GitHub CLI, separates test problems from application problems, and, if it is an application problem, drafts the defect (`/defect`) or bug (`/bug`) ready to paste into Jira. For failures on `main`, the **Test doctor** workflow does this automatically: it heals verified locator drift and opens a pull request, and reports anything else as an issue. Page Object drift is caught before CI by `/audit-locators`, which verifies every locator against the live pages with the Playwright MCP server.

Principles enforced across the guidance: proposal before generation, never invent behavior, data, locators, or Jira keys, mark AI-inferred content as `[AI GENERATED]`, and keep each rule in one place.

### MCP servers

| Server | Default | Use |
| --- | --- | --- |
| `playwright` (`@playwright/mcp`) | Enabled | Headless browser for the agent to inspect pages (accessibility snapshots) and confirm locators |
| `jira` (`mcp-atlassian`, read-only) | Disabled | Read stories, risks, and Tests |

To enable Jira: install [uv](https://docs.astral.sh/uv/), set the environment variables `JIRA_URL` and `JIRA_PERSONAL_TOKEN`, replace the `DEMO` project key in `opencode.json` and `.opencode/instructions/`, and remove `"disabled": true` from the `jira` server in `opencode.json`. The agent never writes to Jira.

## 8. Conventions

- Test code: `.opencode/instructions/test-conventions.md`
- Process, classification, and naming: `QA_PROCESS.md` and `.opencode/instructions/qa-process.md`
- Commits: `<type>(<scope>): <summary>` or `[DEMO-<key>] <type>(<scope>): <summary>`
