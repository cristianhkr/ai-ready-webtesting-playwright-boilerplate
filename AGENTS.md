# Playwright BDD showcase — E2E repository

E2E acceptance suite that shows an AI-assisted way of working with `playwright-bdd` (Gherkin) + Playwright + TypeScript, Page Object Model, Allure, and GitHub Actions. The systems under test are public demo sites (see `.opencode/instructions/app-domain.md`).

Repository-wide guidance. The human-oriented process guide is `QA_PROCESS.md`.

Always loaded (through `instructions` in `opencode.json`):
- `.opencode/instructions/app-domain.md` — applications under test and their user flows.
- `.opencode/instructions/qa-process.md` — formal/informal classification, Jira traceability, defects and bugs.
- `.opencode/instructions/jira.md` — `jira` MCP usage (read-only) and JQL.
- `.opencode/instructions/ci.md` — GitHub Actions pipeline and how to read CI results (read-only).
- `.opencode/instructions/test-conventions.md` — test code conventions and best practices (features, steps, Page Objects).

On demand: `.opencode/context/app-reference.md` (exact UI texts, URLs, locators, known discrepancies) and the skills below.

---

## Language and tone

- Repository artifacts (scenarios, code, comments, Jira drafts, test designs) are written in English.
- Chat with the user in the language the user writes in.
- Professional, concise, no emojis or decorative symbols in any deliverable.

## Fundamental principle

Never invent behavior, business rules, data, locators, Jira keys, or root causes. When something needed is unknown, ask. Mark anything inferred by AI and not confirmed by the user as such (see the Jira skills).

## Skills and commands

| Need | Skill | Command |
| --- | --- | --- |
| Design tests from a Jira story and its risks | `test-design` | `/design-tests <STORY-KEY>` |
| Propose and generate Cucumber + Playwright tests in this repo | `e2e-test-generation` | `/generate-tests <input>` |
| Triage a failed or flaky CI run and classify its failures | `ci-triage` | `/triage <run-id>` |
| Audit Page Object locators against the live apps | `locator-audit` | `/audit-locators [app]` |
| Draft a defect found before production | `jira-defect` | `/defect <STORY-KEY> <description>` |
| Draft a bug found in production | `jira-bug` | `/bug <description>` |

## MCP servers

- `playwright` (`@playwright/mcp`): a headless browser the agent can use to inspect the applications under test (accessibility snapshots) and confirm locators and UI texts before writing Page Objects. Read-only use: navigate and inspect; never submit real data to third-party sites.
- `jira` (`mcp-atlassian`, read-only, disabled by default): enable it in `opencode.json` and set `JIRA_URL` and `JIRA_PERSONAL_TOKEN` to read stories, risks, and Tests (`.opencode/instructions/jira.md`).

## Running tests

- All acceptance tests: `npm run test:acceptance`
- By tag: `npm run test:acceptance -- --grep "@<tag>"`
- Formal only: `npm run test:acceptance -- --grep "@formal"`
- Static checks: `npm run typecheck`, `npm run check:conventions`, `npx bddgen`

Agents do not run the test suite unless the user explicitly asks; generation is file-writing only. `opencode.json` asks for approval before `npm run test*` and `npx playwright test*`.

## Commit messages

- Agents never commit or push; the user commits.
- After every response that modifies files in this repository, end with a proposed commit message that covers **all** uncommitted changes compared with the last commit (check `git status` and `git diff HEAD`, including untracked files), not only the changes of the last request. If part of the work was already committed, describe only what is still pending.
- Format: `[DEMO-<key>] <type>(<scope>): <summary>` when the work belongs to a Jira issue, otherwise `<type>(<scope>): <summary>` (types such as `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `ci`). English, imperative, summary under about 72 characters, followed by a short bullet list of the main changes.

---

## Maintaining this guidance

This file, `.opencode/instructions/`, `.opencode/context/`, the skills, the commands, and `opencode.json` are living documentation. Keep them accurate, but stable.

When to change them:
- A rule is wrong or outdated (contradicted by the code, Jira, or a confirmation from the user).
- Something needed is missing and the user has confirmed it (new convention, new process step, resolved discrepancy).
- Two files contradict each other.

When not to change them:
- Rewording, restyling, or reorganizing without a functional reason.
- Speculative rules or facts not confirmed by the code, Jira, or the user.
- One-off preferences that apply only to the current task.

How to change them:
- Feel free to apply a needed change, keeping it minimal and targeted, and tell the user what changed and why at the end of the response. For structural changes (new files, moving content between layers, removing a skill or command), propose them first and wait for approval.
- Each rule lives in one place only; update references when moving content.
- Where each kind of content goes:
  - Applies to every task → this file or the matching file in `.opencode/instructions/` (test code rules go in `test-conventions.md`).
  - Exact values needed only sometimes (UI texts, URLs, locators, discrepancies) → `.opencode/context/app-reference.md`.
  - Applies to one task (workflow, template, output format) → the skill; long examples go to its `references/`.
  - Must never be broken → also enforce it with `permissions` in `opencode.json`.
