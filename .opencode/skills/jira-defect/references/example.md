# Reference example — defect

Fictitious example used to calibrate tone, granularity, and structure. Do not copy its content.

Fields

| Field | Value |
| --- | --- |
| Project | DEMO |
| Issue type | Sub-task |
| Parent | DEMO-10 Complete todo items |
| Key | DEMO-15 |
| Summary | [DEFECT] [FE] Items left counter is not updated after completing a todo |
| Priority | Medium |
| Labels | defect |
| Sprint | Sprint 12 |
| Issue link | blocks DEMO-10 Complete todo items |

Description

```text
Environment detection Staging

Expected behavior

After a todo item is completed, the footer counter shows the number of pending items (e.g. "1 item left" when one of two items is completed).

Steps to reproduce

1. Open the todo app with an empty list.
2. Add the items "Buy milk" and "Walk the dog".
3. Mark "Buy milk" as completed.
4. Observe that the counter still shows "2 items left".

Impact assessment

Medium. Users get a wrong count of pending work; no data is lost and the list itself is correct.

Root cause analysis [AI GENERATED]

Not analysed.

Solution [AI GENERATED]

Recalculate the counter from the pending items whenever an item changes state.
```
