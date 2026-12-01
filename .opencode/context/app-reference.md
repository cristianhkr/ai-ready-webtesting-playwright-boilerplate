# Applications under test — reference

Exact values to use in assertions and locators. Verified against the live sites; they are third-party sites and can change, so confirm with the `playwright` MCP server (accessibility snapshot) when something does not match.

## TodoMVC demo

URL: `TODO_APP_URL` (default `https://demo.playwright.dev/todomvc/`).

| Element | Locator | Notes |
| --- | --- | --- |
| New todo input | `getByPlaceholder('What needs to be done?')` | Enter adds the item; blank titles are ignored; titles are trimmed |
| Todo item | `getByTestId('todo-item')` | One `li` per item |
| Todo title | `getByTestId('todo-title')` | Double-click to edit |
| Item checkbox | `getByRole('checkbox', { name: 'Toggle Todo' })` inside the item | Checked = completed |
| Edit input | `getByRole('textbox', { name: 'Edit' })` inside the item | Enter saves, Escape cancels, empty title deletes the item |
| Delete button | `getByRole('button', { name: 'Delete' })` inside the item | Visible on hover |
| Mark all | `getByLabel('Mark all as complete')` | Toggles every item |
| Counter | `getByTestId('todo-count')` | `1 item left`, `2 items left`, `0 items left` |
| Filters | `getByRole('link', { name: 'All' \| 'Active' \| 'Completed', exact: true })` | URL hash `#/`, `#/active`, `#/completed` |
| Clear completed | `getByRole('button', { name: 'Clear completed' })` | Only rendered when at least one item is completed |

## Playwright docs

URL: `DOCS_URL` (default `https://playwright.dev/`).

| Element | Locator | Notes |
| --- | --- | --- |
| Page title | `expect(page).toHaveTitle(/Playwright/)` | Exact title text is marketing copy; match only `Playwright` |
| Get started | `getByRole('link', { name: 'Get started', exact: true })` | Home hero; opens `/docs/intro` |
| Page heading | `getByRole('heading', { level: 1 })` | `/docs/intro` heading is `Installation` |
| Main navigation | `getByRole('navigation', { name: 'Main' })` | Docs, MCP, CLI, API links |
| Language selector | `getByRole('button', { name: 'Node.js' })` inside the main navigation | Hover to open; options are links `Node.js`, `Python`, `Java`, `.NET` |

Language prefixes: Node.js none, Python `/python/`, Java `/java/`, .NET `/dotnet/`. The current page is kept (e.g. `/docs/intro` → `/python/docs/intro`).

## Known discrepancies

None recorded. Add an entry here when the observed behavior differs from the expected one and the user has not yet decided which one the tests should assert.
