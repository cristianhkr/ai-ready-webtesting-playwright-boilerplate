---
name: locator-audit
description: Audit the Page Object locators of this repository against the live applications with the playwright MCP server (read-only accessibility snapshots), report drifted, broken, or ambiguous locators with evidence, and propose fixes. Proposal-first: no files are written without approval, except the locator-drift heal of the test-doctor workflow.
---

# Locator audit (Page Objects vs live pages)

The applications under test are public demo sites that change without notice. This audit verifies that every locator used by the Page Objects still resolves to the intended element on the live page — before CI finds out the hard way.

The `playwright` MCP server is used read-only: navigate and inspect; never submit real data to the sites.

---

## Workflow

1. **Scope.** By default audit all Page Objects in `tests/page-objects/`; optionally restrict to one app (`todo`, `docs`). Read the Page Object(s) and list the locators to verify: constructor-initialized fields and locator-returning methods, each with its intent (role, name, text).
2. **Open the app.** URLs come from `tests/support/environment.ts` (defaults in `.env.template`); exact UI texts are in `.opencode/context/app-reference.md`. Navigate with the `playwright` MCP server to the page and state each locator needs (e.g. add todo items and complete one so the counter, filters, and item controls exist).
3. **Verify each locator** against the accessibility snapshot of the live page: does an element with that role/name/text exist, and is it the intended one? An ambiguous match (several elements) is a failure, not a pass.
4. **Report** a table per app: locator | Page Object | intent | live result | verdict (`OK`, `drifted`, `broken`, `ambiguous`). Include the audit date: the sites are live and results expire.
5. **Propose fixes** for everything that is not `OK`, as diffs, without writing files. If a UI text changed on the site, the proposal updates `.opencode/context/app-reference.md` in the same change and records the discrepancy.
6. **Never** fix by weakening an assertion, adding waits, or switching to a structural selector to make the audit pass. If a locator cannot be verified, say so and ask.

## Writing rules

- English, concise; no emojis.
- The audit itself is read-only; fixes are written only after the user approves them. Inside the test-doctor workflow, the locator-drift heal of the `ci-triage` skill (Healing) is written without that approval; the workflow's verification and the pull-request review are the approval.
- Report locators verified per app and the date, so the next audit knows its baseline.
