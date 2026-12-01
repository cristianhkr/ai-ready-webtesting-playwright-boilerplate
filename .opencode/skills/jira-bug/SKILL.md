---
name: jira-bug
description: Draft a production bug as a Jira Bug with the [FE|BE|FE+BE] title format and the standard description sections (environment, expected behavior, steps to reproduce with example links, impact, root cause, solution), marking AI-inferred sections as [AI GENERATED]. The Jira MCP is read-only, so the output is a copy-paste-ready draft.
---

# Jira bug (issue found in production)

A **bug** is a wrong behavior found in **production** (released functionality). It may also be reproduced in other environments. If the issue was found before production while testing a story, use the `jira-defect` skill instead. If unsure which applies, ask.

The `jira` MCP server is **read-only**: read with it, never claim to create anything. The deliverable is a draft the user pastes into Jira.

The applications under test are always in context; exact texts and known discrepancies are in `.opencode/context/app-reference.md`. See `references/example.md` for an example bug.

---

## Workflow

1. **Intake.** Required: description of the observed behavior and where it was seen (URL). Read any referenced story or previous issue with the `jira` MCP server to state the expected behavior. If the bug was detected by a failing CI run, read it with the GitHub CLI (`.opencode/instructions/ci.md`) and use its failure message and stack trace as evidence, after confirming it is an application problem and not a test problem.
2. **Duplicate check.** Search Jira for open bugs and defects with a similar summary or affected area. If a likely duplicate exists, show it and ask before continuing.
3. **Reproduce.** When possible, reproduce the behavior on the live application with the `playwright` MCP server and note the exact URL and observed result.
4. **Clarify** (grouped, numbered questions) only what is missing: exact steps, expected vs actual behavior, other environments checked, layer (FE/BE), example URLs, evidence, priority.
5. **Root cause and solution.** If the application source code is available to you, inspect it read-only, cite the components involved, explain why the behavior happens, and propose a fix including the tests to update and any data remediation needed. Otherwise mark these sections as not analysed.
6. **Draft** the bug in the format below and present it. Iterate until the user approves.
7. **After the fix**, offer a regression scenario with the `e2e-test-generation` skill (`@regression`, `# Regression: DEMO-<bug key>`).

## Jira fields

| Field | Value |
| --- | --- |
| Project | `DEMO` |
| Issue type | Bug |
| Summary | `[FE] <summary>`, `[BE] <summary>` or `[FE+BE] <summary>` |
| Labels | None (do not use `defect`) |
| Priority | Jira priority (e.g. Low, Medium, High), consistent with the impact assessment |
| Parent / links | None by default; add a link only if the user asks |
| Attachments | Screenshots or video of the observed behavior, when available |

## Title rules

- Layer first:
  - `[FE]` — frontend/UI only.
  - `[BE]` — backend/API/data only.
  - `[FE+BE]` — the fix requires changes in both layers. Exactly this form: no spaces, no question marks.
- Choose the layer from the root cause analysis. If it is not clear, ask; never mark both just because it is unknown.
- `<summary>`: one sentence, sentence case, no final period, describing the **actual wrong behavior** and its trigger (e.g. `Language selector loses the current page when switching to Python`).
- No `[DEFECT]` prefix.

## Description template

Section titles on their own line, plain text (no Markdown), in this order. Append ` [AI GENERATED]` to a section title when its content was inferred by the AI (typically Impact assessment, Root cause analysis, and Solution) and not provided or confirmed by the user; remove the mark once the user confirms the content.

```text
Environment detection Production (also tested in <env> and same behaviour)

Expected behavior

<What should happen.>

Steps to reproduce

1. <Precondition or navigation step>
2. <Action>
3. Observe <actual wrong behavior>.
Example: <URL in production>

in <env> same bug-> <URL in other environment>

Impact assessment

<Who/what is affected, scope, and consequence.>

Root cause analysis

<Component responsible and why it happens.>

Solution

<Proposed fix, tests to update, and remediation of already affected data.>
```

## Writing rules

- English, concise, factual; no emojis.
- Steps are numbered, reproducible, and the last step starts with `Observe ...`. Add example URLs after the steps for each environment where it was reproduced.
- Expected behavior comes from the story, the existing behavior, or the user; never invent requirements.
- The impact assessment states the real scope (e.g. whether all records are affected or only new ones).
- Never include credentials, tokens, or personal data.
- Output: the fields table followed by the description inside one `text` fenced block, ready to copy.
