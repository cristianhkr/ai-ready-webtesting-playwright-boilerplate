---
name: jira-defect
description: Draft a defect, an issue found before production while testing a story, as a Jira Sub-task of the story with label defect, a "blocks" link to the story, the [DEFECT] [FE|BE|FE+BE] title format, and the standard description sections, marking AI-inferred sections as [AI GENERATED]. The output is a copy-paste-ready draft.
---

# Jira defect (issue found before production)

A **defect** is a deviation from the expected behavior of a story found **before production** (dev, test, staging) while the story is being developed or tested. If the issue is in production, use the `jira-bug` skill instead. If unsure which applies, ask.

The `jira` MCP server is **read-only**: read with it, never claim to create anything. The deliverable is a draft the user pastes into Jira.

The applications under test are always in context; exact texts and known discrepancies are in `.opencode/context/app-reference.md`. See `references/example.md` for an example defect.

---

## Workflow

1. **Intake.** Required: the story key and a description of the observed behavior. Read the story with the `jira` MCP server (summary, acceptance criteria, sprint, sub-tasks). Use the acceptance criteria to state the expected behavior. If the defect was detected by a failing CI run, read it with the GitHub CLI (`.opencode/instructions/ci.md`): use its failure message and stack trace as evidence, and confirm it is an application problem and not a test problem before drafting.
2. **Duplicate check.** List the story's sub-tasks with label `defect` and search for open issues with a similar summary. If a likely duplicate exists, show it and ask before continuing.
3. **Reproduce (optional).** When the user asks, reproduce the behavior on the live application with the `playwright` MCP server and describe exactly what was observed.
4. **Clarify** (grouped, numbered questions) only what is missing: environment, exact steps, expected vs actual behavior, layer (FE/BE), evidence, priority.
5. **Root cause (optional).** If the application source code is available to you, inspect it read-only and cite the components involved; otherwise write "Not analysed".
6. **Draft** the defect in the format below and present it. Iterate until the user approves.
7. **After the fix**, offer a regression scenario with the `e2e-test-generation` skill (`@regression`, `# Regression: DEMO-<defect key>`).

## Jira fields

| Field | Value |
| --- | --- |
| Project | `DEMO` |
| Issue type | Sub-task |
| Parent | The story key |
| Summary | `[DEFECT] [FE] <summary>`, `[DEFECT] [BE] <summary>` or `[DEFECT] [FE+BE] <summary>` |
| Labels | `defect` |
| Priority | Jira priority (e.g. Low, Medium, High), consistent with the impact assessment |
| Sprint | The story's current sprint |
| Issue link | `blocks` → the story key |
| Attachments | Screenshots or video of the observed behavior, when available |

## Title rules

- `[DEFECT]` always first, then the layer:
  - `[FE]` — frontend/UI only.
  - `[BE]` — backend/API/data only.
  - `[FE+BE]` — the fix requires changes in both layers. Exactly this form: no spaces, no question marks.
- Choose the layer from the root cause analysis when available. If it is not clear, ask; never mark both just because it is unknown.
- `<summary>`: one sentence, sentence case, no final period, describing the **actual wrong behavior** in user terms (e.g. `Items left counter is not updated after completing a todo`).
- Specific enough to be found in a search; no ticket text copied verbatim.

## Description template

Section titles on their own line, plain text (no Markdown), in this order. Append ` [AI GENERATED]` to a section title when its content was inferred by the AI and not provided or confirmed by the user; remove the mark once the user confirms the content.

```text
Environment detection <Dev | Test | Staging> (add "(also tested in <env> and same behaviour)" when applicable)

Expected behavior

<What should happen, based on the story's acceptance criteria.>

Story definition (<story key>, verbatim)

<Optional: the sentences of the story that define the expected behavior, copied word for word, each one under the name of the field it comes from.>

Steps to reproduce

1. <Precondition or navigation step>
2. <Action>
3. Observe that <actual wrong behavior>.

Impact assessment

<Priority level>. <Who/what is affected and the consequence for the user or data.>

Root cause analysis

<Why it happens: missing requirement implementation, component responsible. "Not analysed" if unknown.>

Solution

<Proposed fix in one or two sentences.>
```

## Writing rules

- English, concise, factual; no emojis.
- Steps are numbered, reproducible from a clean state, and the last step starts with `Observe ...` describing the actual behavior.
- Expected behavior is traceable to the story; never invent requirements. If the story does not define it, say so and ask.
- The impact assessment starts with the priority level and justifies it (data loss or irreversible actions raise priority).
- Never include credentials, tokens, or personal data. Environment URLs are allowed as examples.
- Output: the fields table followed by the description inside one `text` fenced block, ready to copy.
