# Jira

- Jira is read through the **`jira` MCP server** (`mcp-atlassian`, configured in `opencode.json` with `--read-only` and disabled by default). Use its read tools (e.g. `jira_get_issue`, `jira_search` with JQL) to read stories, Risk Assessments, Tests, defects, and bugs.
- The agent never writes to Jira. Anything that must be created or changed in Jira (Tests, defects, bugs, links, descriptions, test steps) is delivered as a copy-paste-ready draft for the user. Never claim an issue exists until the user gives its key.
- Never call the Jira REST API directly (shell, webfetch) or read `JIRA_PERSONAL_TOKEN`; `opencode.json` blocks it on purpose. If the MCP is disabled or unavailable, ask the user to paste the content (setup: README, "MCP servers").
- Jira project key: `DEMO` (fictitious; replace it with your own project key in `opencode.json` and these instructions).

## Useful JQL

| Need | JQL |
| --- | --- |
| Risk Assessments of a story | `parent = DEMO-10 AND issuetype = "Risk Assessment"` |
| Tests of a Risk Assessment | `issuetype = Test AND issue in linkedIssues("DEMO-11")` |
| Defects of a story | `parent = DEMO-10 AND labels = defect` |
| All sub-tasks of a story | `parent = DEMO-10` |
| Open bugs about a topic | `project = DEMO AND issuetype = Bug AND statusCategory != Done AND text ~ "<keywords>"` |
