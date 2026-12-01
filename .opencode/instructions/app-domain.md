# Applications under test

This repository tests two public demo sites. They are not owned by this project: tests only read and interact with them as any visitor would, and never depend on data that other visitors can change. Use this context to interpret stories, risks, defects, bugs, and tests. If a concept needed for the task is unclear, ask.

Exact UI texts, URLs, locators, and known discrepancies: read `.opencode/context/app-reference.md` when the task needs them.

## TodoMVC demo (`TODO_APP_URL`, default `https://demo.playwright.dev/todomvc/`)

A single-page todo list. State lives in the browser's local storage, so every scenario starts with an empty list (each scenario has its own browser context).

User flow:
1. **Add**: type a title in the "What needs to be done?" input and press Enter. Empty titles are ignored; titles are trimmed.
2. **Complete / reopen**: the checkbox of an item toggles it; "Mark all as complete" toggles every item.
3. **Edit**: double-click a title, change it, and press Enter (Escape cancels). Clearing the title deletes the item.
4. **Delete**: the "Delete" button of an item (visible on hover).
5. **Counter**: footer text "N items left" ("1 item left" in singular) counts the pending items.
6. **Filters**: "All", "Active", "Completed" links (URL hash `#/`, `#/active`, `#/completed`).
7. **Clear completed**: button shown only when at least one item is completed.

## Playwright docs (`DOCS_URL`, default `https://playwright.dev/`)

Documentation site (Docusaurus).

User flow:
1. **Home**: hero with a "Get started" link that opens the Installation guide (`/docs/intro`).
2. **Main navigation**: Docs, MCP, CLI, API links and a language selector (Node.js, Python, Java, .NET). Changing the language keeps the current page and adds the language prefix to the URL (`/python/docs/intro`).
3. **Search**: Algolia DocSearch dialog (third-party service; avoid asserting on its results).

## Testing priorities

- Behavior the user sees: list contents, counters, filters, navigation, page headings.
- Independence: no scenario depends on another or on data created outside the scenario.
- Stability over breadth: these sites change without notice; assert on stable, user-facing texts and roles, never on marketing copy.
