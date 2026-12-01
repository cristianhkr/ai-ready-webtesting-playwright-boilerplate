# Quality checklist (pre-write and post-write)

Verification list: every item must pass before writing files and again after writing them. It only checks; the rules and their rationale live in `.opencode/instructions/test-conventions.md`.

## Traceability and classification
- [ ] Informal scenarios are named `Verify ...` and carry no Jira ID.
- [ ] Formal scenarios are named `DEMO<ID>_<Jira Test title with spaces replaced by _>` with a real key provided by the user or read from Jira, and are tagged `@formal`.
- [ ] Each `DEMO<ID>_` prefix is used by exactly one scenario in the repository, and no formal scenario is a `Scenario Outline`.
- [ ] Regression scenarios for a defect/bug carry `@regression` and `# Regression: DEMO-<key>`.
- [ ] No duplicated scenario goal in the same feature unless justified.

## Gherkin
- [ ] The feature file keeps its mandatory first-line tag (`@<featureNameCamelCase>`).
- [ ] Shared setup is in `Background:` where appropriate, except in files with `@formal` scenarios, which have no `Background:`.
- [ ] Formal scenarios capture screenshot evidence at key verification points.
- [ ] No narrative feature explanations; only valuable comments.
- [ ] English only.

## Tags
- [ ] Purpose tags limited to `@smoke`, `@regression`, `@formal` (plus `@skip` with a reason).

## Step definitions
- [ ] Bindings imported from `../../support/bdd`; `DataTable` from `playwright-bdd`.
- [ ] First parameter is the object-destructuring fixture argument.
- [ ] Existing steps reused/composed first; new steps generic.
- [ ] Assertions use `expect`; `expect.soft` with descriptive messages for multi-field checks.
- [ ] Every `Then` asserts with `expect` the user-visible behavior its scenario name declares it verifies (evidence steps exempt); no tautological assertions.

## Page Objects
- [ ] Existing classes and methods reused first; new methods intention-revealing.
- [ ] No assertions in Page Objects.
- [ ] Locators are constructor-initialized fields; priority `getByTestId` → accessible locators → stable CSS → XPath.
- [ ] New locators confirmed on the live page (or marked `// TODO:`).

## Stability and data
- [ ] Web-first assertions and explicit state waits; no fixed sleeps or hardcoded timeouts.
- [ ] No `expect(await locator.isVisible()).toBe(true)` for UI presence.
- [ ] Each scenario creates its own data; no dependency on other scenarios.
- [ ] Unknown data marked `'<TODO_TEST_DATA>'` / `<TODO>`.

## Security and style
- [ ] No hardcoded credentials, secrets, or environment data; URLs from `tests/support/environment.ts`.
- [ ] Formatting, quotes, and import order match the surrounding file; no unused imports.
- [ ] Every Playwright call awaited; consistent with `npm run typecheck`.
- [ ] No emojis or decorative symbols.

## File policy
- [ ] Existing files edited in place; new files only when necessary.
- [ ] Changes are backward-safe for existing scenarios and steps.
