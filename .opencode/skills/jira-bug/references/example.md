# Reference example — bug

Fictitious example used to calibrate tone, granularity, and structure. Do not copy its content.

Fields

| Field | Value |
| --- | --- |
| Project | DEMO |
| Issue type | Bug |
| Key | DEMO-42 |
| Summary | [FE] Language selector loses the current page when switching to Python |
| Priority | Low |
| Labels | — |

Description

```text
Environment detection Production (also tested in Staging and same behaviour)

Expected behavior

Changing the docs language keeps the current page and only adds the language prefix to the URL (e.g. /docs/intro becomes /python/docs/intro).

Steps to reproduce

1. Open the docs home page.
2. Click "Get started" to open the Installation guide.
3. Select "Python" in the language selector of the main navigation.
4. Observe that the Python home page opens instead of the Python Installation guide.
Example: https://docs.example.com/docs/intro

in Staging same bug-> https://staging.docs.example.com/docs/intro

Impact assessment [AI GENERATED]

Low. Users switching language lose their place in the docs and have to navigate again; no data is affected.

Root cause analysis [AI GENERATED]

Not analysed.

Solution [AI GENERATED]

Build the target URL of each language option from the current path instead of the language root, and add a regression scenario for the language switch.
```
