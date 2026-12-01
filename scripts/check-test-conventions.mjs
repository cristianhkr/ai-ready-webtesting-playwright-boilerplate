#!/usr/bin/env node
// Deterministic layer over the test conventions described in
// .opencode/instructions/test-conventions.md (sections 2, 3 and 8).
//
// Covers only mechanically checkable rules. Judgment rules (locator priority,
// wording reuse, formal/informal classification, assertion quality beyond
// "does the Then step assert at all") stay in review.
//
// Run with: npm run check:conventions

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXCLUDED_DIRS = new Set(['.features-gen', 'node_modules']);

// Steps that are intentionally registered as Then without asserting:
// evidence steps capture a screenshot with a metadata footer (see
// test-conventions.md section 2, "Structure").
const THEN_EXEMPT_STEPS = [/User captures screenshot evidence/];

const violations = [];
const report = (file, line, message) => {
  violations.push(`${file}:${line} ${message}`);
};

/** Recursively lists files under a relative directory, skipping excluded dirs. */
function listFiles(relDir, extension) {
  const files = [];
  const visit = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!EXCLUDED_DIRS.has(entry.name)) visit(path.join(dir, entry.name));
        continue;
      }
      if (entry.name.endsWith(extension)) {
        files.push(path.relative(ROOT, path.join(dir, entry.name)));
      }
    }
  };
  visit(path.join(ROOT, relDir));
  return files.sort();
}

const readLines = (file) => readFileSync(path.join(ROOT, file), 'utf8').split('\n');

// ---------------------------------------------------------------------------
// Feature files: feature tag, Background vs @formal, formal naming, one ID per scenario
// ---------------------------------------------------------------------------

function checkFeatureFiles() {
  const files = listFiles('tests/acceptance/features', '.feature');
  const formalPrefixes = new Map();
  const scenarios = [];

  for (const file of files) {
    const lines = readLines(file);

    if (!/^@\w+/.test(lines[0] ?? '')) {
      report(file, 1, 'the first line of every feature file must be a feature-level tag (e.g. @todoManagement)');
    }

    const hasFormalScenario = lines.some((line) => /^\s*@formal\b/.test(line));
    const backgroundLine = lines.findIndex((line) => /^\s*Background:/.test(line));
    if (hasFormalScenario && backgroundLine !== -1) {
      report(file, backgroundLine + 1, 'files containing @formal scenarios must not use Background: (step-based evidence traceability)');
    }

    let pendingTags = [];
    let current = null;
    lines.forEach((line, index) => {
      const tagMatch = line.match(/^\s*(@[\w-]+(?:\s+@[\w-]+)*)\s*$/);
      if (tagMatch) {
        pendingTags = tagMatch[1].split(/\s+/);
        return;
      }

      const scenarioMatch = line.match(/^\s*(Scenario(?: Outline)?):\s*(.+?)\s*$/);
      if (scenarioMatch) {
        if (current) {
          scenarios.push(current);
        }
        current = { file, line: index + 1, kind: scenarioMatch[1], name: scenarioMatch[2], tags: pendingTags, body: [] };
        pendingTags = [];
        return;
      }

      if (current) {
        current.body.push(line);
      }
    });
    if (current) {
      scenarios.push(current);
    }
  }

  for (const scenario of scenarios) {
    const { file, line, kind, name, tags, body } = scenario;
    const hasFormalTag = tags.includes('@formal');
    const formalPrefixMatch = name.match(/^DEMO\d+_/);
    const isFormal = hasFormalTag || Boolean(formalPrefixMatch);

    if (kind === 'Scenario Outline' && isFormal) {
      report(file, line, 'a formal test must be automated by exactly one scenario, never a Scenario Outline');
    }

    if (hasFormalTag && !formalPrefixMatch) {
      report(file, line, 'a @formal scenario must be named DEMO<ID>_<Jira Test title with underscores>');
    }

    if (formalPrefixMatch && !hasFormalTag) {
      report(file, line, 'a scenario named DEMO<ID>_ carries the formal automation of a Jira Test and must be tagged @formal');
    }

    if (formalPrefixMatch) {
      const prefix = formalPrefixMatch[0];
      if (formalPrefixes.has(prefix)) {
        report(file, line, `scenario prefix ${prefix} is already used in ${formalPrefixes.get(prefix)} (one Jira Test = one scenario)`);
      } else {
        formalPrefixes.set(prefix, file);
      }
    }

    if (isFormal && !body.some((bodyLine) => /User captures screenshot evidence/.test(bodyLine))) {
      report(file, line, 'formal scenarios must capture screenshot evidence at key verification points (missing "User captures screenshot evidence" step)');
    }
  }

  return files.length;
}

// ---------------------------------------------------------------------------
// Test code: prohibited patterns (test-conventions.md section 8)
// ---------------------------------------------------------------------------

function checkProhibitedPatterns(files) {
  for (const file of files) {
    const isPageObject = file.includes('page-objects');
    const isStepDefinition = file.includes('step_definitions');
    readLines(file).forEach((line, index) => {
      if (/page\.waitForTimeout\(/.test(line)) {
        report(file, index + 1, 'fixed sleeps (page.waitForTimeout) are prohibited; rely on auto-waiting and web-first assertions');
      }

      if (/isVisible\(\)\)\s*\.toBe\s*\(\s*true/.test(line)) {
        report(file, index + 1, 'manual UI-presence checks are prohibited; await expect(locator).toBeVisible()');
      }

      if (/@cucumber\/cucumber/.test(line) && /(import|require)/.test(line)) {
        report(file, index + 1, 'bindings must be imported from tests/support/bdd, never from @cucumber/cucumber');
      }

      if (isStepDefinition && /page\.(locator|goto)\s*\(|page\.getBy[A-Za-z]+\s*\(/.test(line)) {
        report(file, index + 1, 'inline selectors are prohibited in steps; delegate UI access to Page Objects');
      }

      if (isPageObject && /expect\s*\(/.test(line)) {
        report(file, index + 1, 'assertions are prohibited in Page Objects; steps orchestrate and assert');
      }

      if (isPageObject && /:nth-\w+\(|xpath=|['"]\/\/|['"]\/html/.test(line)) {
        report(file, index + 1, 'positional or absolute XPath selectors are prohibited; use accessible locators (getByRole, getByTestId, ...)');
      }
    });
  }
}

// ---------------------------------------------------------------------------
// Then steps must assert (test-conventions.md section 3)
// ---------------------------------------------------------------------------

function checkThenStepsAssert(files) {
  for (const file of files) {
    const content = readFileSync(path.join(ROOT, file), 'utf8');
    const segments = content.split(/\n(?=(?:export\s+)?(?:Given|When|Then)\s*\()/);

    for (const segment of segments) {
      const header = segment.match(/^(?:export\s+)?Then\s*\(\s*'([^']+)'/);
      if (!header) {
        continue;
      }

      if (THEN_EXEMPT_STEPS.some((pattern) => pattern.test(header[1]))) {
        continue;
      }

      if (!/expect\s*\(/.test(segment)) {
        const lineNumber = segment === content ? 1 : content.split(segment)[0].split('\n').length + 1;
        report(file, lineNumber, `the Then step '${header[1]}' must assert with expect()`);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// One step definition per step text (test-conventions.md section 8)
// ---------------------------------------------------------------------------

function checkDuplicateStepRegistrations(files) {
  const registered = new Map();

  for (const file of files) {
    readLines(file).forEach((line, index) => {
      const registration = line.match(/\b(Given|When|Then)\s*\(\s*'([^']+)'/);
      if (!registration) {
        return;
      }

      const stepText = registration[2];
      if (registered.has(stepText)) {
        report(file, index + 1, `step '${stepText}' is already registered in ${registered.get(stepText)} (duplicate step definitions are prohibited)`);
      } else {
        registered.set(stepText, `${file}:${index + 1}`);
      }
    });
  }
}

const featureCount = checkFeatureFiles();
const codeFiles = listFiles('tests', '.ts');
checkProhibitedPatterns(codeFiles);
checkThenStepsAssert(codeFiles);
checkDuplicateStepRegistrations(codeFiles.filter((file) => file.includes('step_definitions') || file.includes('support')));

if (violations.length > 0) {
  console.error(`check-test-conventions: ${violations.length} violation(s)`);
  for (const violation of violations) {
    console.error(`  ${violation}`);
  }
  process.exit(1);
}

console.log(`check-test-conventions: OK (features: ${featureCount}, code files: ${codeFiles.length})`);
