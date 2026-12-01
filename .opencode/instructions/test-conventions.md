# Test code conventions (`tests/`)

Applies to every `.feature`, step definition, Page Object, and support file under `tests/`. These rules combine the official Playwright best practices with this repository's conventions. When a file has a dominant style, preserve it over generic preferences. Classification and Jira traceability are in `qa-process.md`; the propose-review-generate workflow is the `e2e-test-generation` skill.

## 1. Scope and layout

- `tests/acceptance/` — acceptance suite: UI E2E scenarios. New tests go here.
- Unit tests are out of scope for this repository.

| Artifact | Path |
| --- | --- |
| Feature files (one per functional area, not per story) | `tests/acceptance/features/<FeatureName>.feature` |
| Step definitions | `tests/acceptance/step_definitions/<area>.steps.ts`; shared steps in `common.steps.ts` |
| Page Objects | `tests/page-objects/<area>-page.ts` |
| Shared support (hooks, `bdd` bindings, environment URLs, evidence) | `tests/support/` |

Layer responsibilities:
- `.feature`: business behavior, readable by non-developers.
- Step definitions: orchestration and assertions.
- Page Objects: selectors and UI interactions; no assertions.

## 2. Feature files

Tags:
1. **Feature-level tag (mandatory)**: first line of every feature file, `@<featureNameCamelCase>` (e.g. `@todoManagement` above `Feature: Todo Management`). Preserve it when editing; add it when creating a file.
2. **Scenario purpose tags (optional)**:
   - None: standard acceptance test.
   - `@smoke`: core flows that must always work. Fast and minimal.
   - `@regression`: critical journeys, high-risk areas, and previously fixed defects/bugs.
   - `@formal`: automation of a formal Jira Test. Only when the test is classified as formal.
   - Combinable: `@smoke @formal`, `@regression @formal`.
3. `@skip` temporarily disables a scenario or feature; keep a reason nearby.
- Do not add other tags unless the user asks.

Scenario names:
- Informal: `Verify ...`, one behavior goal per scenario.
- Formal: `DEMO<JiraTestID>_<Jira Test title with spaces replaced by _>` (key without hyphen; rule in `qa-process.md`). Exactly one scenario per Jira Test in the whole repository, never a `Scenario Outline`.
- Regression after a defect or bug fix: `@regression` and `# Regression: DEMO-<key>` under the scenario title.

Structure:
- Use `Background:` for setup shared by all scenarios of the file, **except** in files containing any `@formal` scenario. There, write the setup steps inline in every scenario: Background steps run as hooks and are hidden in step-based evidence, breaking traceability and the step numbering of screenshot evidence. Adding a `@formal` scenario to a file with `Background:` means moving those steps inline into every scenario.
- Formal scenarios capture evidence at key verification points with `User captures screenshot evidence '<Descriptive_name>'` (screenshot with a metadata footer: scenario, step number, CI run, commit).
- Use data tables for tabular expectations and `Scenario Outline` when the same behavior is checked with several inputs (informal scenarios only).
- Reuse the wording of existing steps; do not create a new phrasing for an existing step.
- No narrative explanations of the feature; keep only comments that add real value (regression references, non-obvious data constraints).

## 3. Step definitions

- Import bindings from the repo wrapper: `import { Given, When, Then } from '../../support/bdd';`. Import `DataTable` from `playwright-bdd`.
- The first parameter is always the object-destructuring fixture argument: `async ({ page }, value: string) => {}`; with no fixtures, `async ({}, value: string) => {}`. Required by `bddgen`.
- Steps orchestrate and assert; UI interaction is delegated to Page Objects.
- Compose existing steps first. New steps must be generic, reusable, and aligned with existing wording and parameter style (`{string}` with single quotes in the feature, `{int}`).
- Per-scenario state shared between steps goes in a custom fixture (`test.extend` in `tests/support/bdd.ts`), never in module-level variables.

Assertions:
- Use `expect` from `@playwright/test`, preferring web-first assertions (`toBeVisible`, `toHaveText`, `toHaveCount`, `toBeChecked`, `toHaveURL`, ...).
- Use `expect.soft(actual, 'descriptive message')` when validating several independent fields so every mismatch is reported.
- Ambiguous assertions carry a message with the expected value and context.
- Assertions are the core of this testing strategy: a scenario is only as strong as what its assertions prove. Every `Then` step must assert with `expect` the user-visible behavior that the scenario name declares it verifies — not something else, and not a tautology (re-checking input data that the system never transformed). Evidence steps (`User captures screenshot evidence ...`) are the only exempt `Then` registrations. Enforced by `npm run check:conventions`.

## 4. Page Objects

- One class per page/area: `export class <Area>Page` with `constructor(private page: Page)`.
- Locators are class fields initialized in the constructor (no separate locator files, no selectors in steps).
- Repeated UI components are small classes wrapping a `Locator`, or methods returning a scoped `Locator` (e.g. `getTodoItem(title)`).
- Intention-revealing methods that return data, booleans, or locators (`completeTodo(title)`, `selectLanguage(language)`).
- Application URLs come from `tests/support/environment.ts` (overridable through environment variables).
- Reuse existing methods before adding new ones.

Locators, in priority order:
1. `getByTestId(...)` (`data-testid`).
2. `getByRole` / `getByLabel` / `getByPlaceholder` / `getByText` (user-facing, accessible).
3. Stable, specific CSS.
4. Structural CSS or XPath — last resort.
- Scope with chaining and filtering (`locator(parent).locator(child)`, `.filter({ has })`).
- Confirm new locators against the live page (the `playwright` MCP server gives an accessibility snapshot). If a locator is still uncertain, add a `// TODO:` with candidate locators and ask the user.

## 5. Design, isolation, and stability

- Test user-visible behavior, not implementation details (CSS classes, internal state, function names).
- A little duplication is acceptable when it makes a scenario clearer.
- Each scenario runs independently: no ordering dependencies, no shared mutable state. Every scenario creates the data it needs.
- Do not test third-party services embedded in the sites (search providers, analytics, social widgets).
- Rely on auto-waiting and web-first assertions. Explicit state waits when needed: `locator.waitFor({ state: 'visible' })`, `page.waitForURL(...)`, `page.waitForLoadState('domcontentloaded')`. Rely on default and global timeouts.

## 6. Data, security, and style

- Exact UI texts and locators of the applications under test are in `.opencode/context/app-reference.md`.
- Unknown data is marked, never invented: `'<TODO_TEST_DATA>'`, or `| field | <TODO> |` in data tables.
- No hardcoded credentials, tokens, or environment data; use `process.env` and GitHub Actions secrets. Never commit real secrets or `.env` files.
- Match the surrounding file: indentation, quotes, import order; no unused imports, no trailing spaces.
- Always `await` Playwright calls (no floating promises); code must pass `npm run typecheck`.
- No emojis or decorative symbols. Comments only where they add value that the code does not express.
- `console.log` only for short navigation traces in Page Objects, matching existing usage; no noisy logging in steps.

## 7. Feasibility and file policy

- Do not force automation of something classified as manual. If a case looks automatable but was excluded, ask for the blocker before proposing workarounds.
- If a scenario needs data or behavior that is not documented or accessible, surface the blocker and ask.
- Prefer editing existing files: same functional area → same feature file, step file, and Page Object. Create new files only when no suitable target exists.
- Changes must be backward-safe and must not break existing scenarios or steps.
- After changing files, report which were modified and which were created.

## 8. Prohibited

- `Background:` in a file containing `@formal` scenarios.
- Formal scenarios without the `DEMO<ID>_` prefix, with an invented ID, or with a title that differs from the Jira Test.
- More than one scenario with the same `DEMO<ID>_` prefix, or a formal `Scenario Outline`: one Jira Test is automated by exactly one scenario.
- Fixed sleeps (`page.waitForTimeout(...)`) or hardcoded timeouts.
- Manual UI-presence checks such as `expect(await locator.isVisible()).toBe(true)`.
- Assertions in Page Objects.
- Bindings imported from `@cucumber/cucumber` in step files.
- Inline selectors in steps.
- Absolute XPath, generic classes, or positional selectors (`:nth-child(3)`) when a stable alternative exists.
- Duplicate steps, methods, classes, or selectors that already exist.

The mechanically checkable rules of this section and the Then-must-assert rule of section 3 are enforced by `npm run check:conventions` (`scripts/check-test-conventions.mjs`), which runs in CI and pre-commit. The remaining rules (locator priority, wording reuse, assertion quality beyond asserting at all, classification against Jira) are enforced in review.
