import { Page, TestInfo, Locator } from '@playwright/test';
import { captureScreenshotWithMetadata } from './screenshot-evidence';

type BddContextLike = {
  testInfo: TestInfo;
  step?: {
    title?: string;
  };
  stepIndex?: number;
};

const DEFAULT_ATTACHMENT_PREFIX = 'system-out';

/**
 * Formats the log message to maintain visual consistency.
 */
const formatLog = (
  name: string,
  stepName: string,
  description: string,
  url: string,
  evidenceLogs: string[],
) => {
  const indent = '\t';
  const logs: string[] = [];
  logs.push('\n');
  logs.push(`${indent}=====================================`);
  logs.push(`${indent}Testname: ${name}`);
  logs.push(`${indent}Step: ${stepName}`);
  logs.push(`${indent}URL: ${url}`);
  logs.push(`${indent}Description: ${description}`);
  logs.push(`${indent}----- Test Evidence starts here ----`);
  evidenceLogs.forEach((log) => {
    String(log ?? '')
      .split('\n')
      .forEach((line) => logs.push(`${indent}${line}`));
  });
  logs.push(`${indent}----- Test Evidence ends here ----`);
  return logs.join('\n');
};

const controlCharsRange = `${String.fromCodePoint(0x00)}-${String.fromCodePoint(0x1f)}`;
const invalidFileNameChars = new RegExp(`[<>:"/\\\\|?*${controlCharsRange}]`, 'g');

function safeFileNamePart(value: string) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
    .replace(invalidFileNameChars, '_');
}

/**
 * Base function to log evidence.
 * Attaches a text file to the Playwright report and prints it to the console.
 */
const logEvidence = async (
  testInfo: TestInfo,
  name: string,
  stepName: string,
  description: string,
  evidenceLogs: string[],
  page?: Page,
  opts?: { attachmentPrefix?: string; attachmentLabel?: string; alsoConsole?: boolean },
) => {
  const url = page ? page.url() : 'N/A';
  const logContent = formatLog(name, stepName, description, url, evidenceLogs);

  // Attachment name shown in the Playwright and Allure reports
  const prefix = opts?.attachmentPrefix ?? DEFAULT_ATTACHMENT_PREFIX;
  const label = opts?.attachmentLabel || description || stepName || 'evidence';
  const safeLabel = safeFileNamePart(label);
  const attachmentName = safeLabel ? `${prefix} - ${safeLabel}` : prefix;

  await testInfo.attach(attachmentName, {
    body: Buffer.from(logContent, 'utf8'),
    contentType: 'text/plain',
  });

  console.log(logContent);
};

/**
 * Prints the HTML of a specific selector as evidence.
 */
export const printTestDOMEvidence = async (
  page: Page,
  bddContext: BddContextLike,
  elementOrSelector: string | Locator,
  description: string,
) => {
  const testInfo = bddContext.testInfo;
  const testName = testInfo.title;
  const stepName = bddContext.step?.title || 'N/A';
  let element: Locator;
  let selectorLog: string;

  if (typeof elementOrSelector === 'string') {
    if (!elementOrSelector) {
      throw new Error('selector must not be undefined');
    }
    element = page.locator(elementOrSelector).first();
    selectorLog = elementOrSelector;
  } else {
    element = elementOrSelector.first();
    selectorLog = elementOrSelector.toString();
  }

  try {
    const outerHTML = await element.evaluate((el) => el.outerHTML);
    await logEvidence(
      testInfo,
      testName,
      stepName,
      description,
      [`Selector: ${selectorLog}\n${outerHTML}`],
      page,
      { attachmentPrefix: DEFAULT_ATTACHMENT_PREFIX, alsoConsole: true },
    );
  } catch (error) {
    await logEvidence(
      testInfo,
      testName,
      stepName,
      description,
      [`Selector: ${selectorLog}\nError retrieving element: ${String(error)}`],
      page,
      { attachmentPrefix: DEFAULT_ATTACHMENT_PREFIX, alsoConsole: true },
    );
  }
};

/**
 * Prints value comparison evidence (Expected vs Actual).
 * Equivalent to printTestPlainEvidence in Cypress.
 */
export const printTestPlainEvidence = async (
  bddContext: BddContextLike,
  expectedValue: string,
  actualValue: string,
  description: string,
  page?: Page,
) => {
  const testInfo = bddContext.testInfo;
  const testName = testInfo.title;
  const stepName = bddContext.step?.title || 'N/A';

  if (expectedValue === undefined || actualValue === undefined) {
    throw new Error('expectedValue and actualValue must not be undefined');
  }

  await logEvidence(
    testInfo,
    testName,
    stepName,
    description,
    [
      `Expected Result:\n${String(expectedValue)}`,
      `Actual Result:\n${String(actualValue)}`,
    ],
    page,
    { attachmentPrefix: DEFAULT_ATTACHMENT_PREFIX, alsoConsole: true },
  );
};

/**
 * Takes a screenshot with a metadata footer and attaches it as evidence to the report,
 * together with a text log that explains which screenshot was taken and at which step.
 */
export const takeScreenshotEvidence = async (
  page: Page,
  bddContext: BddContextLike,
  description: string = 'Screenshot evidence',
) => {
  const testInfo = bddContext.testInfo;
  const testName = testInfo.title;
  const stepName = bddContext.step?.title || 'N/A';
  // playwright-bdd stepIndex is 0-based (-1 before the first step), Background steps included.
  const stepNumber = typeof bddContext.stepIndex === 'number' && bddContext.stepIndex >= 0
    ? bddContext.stepIndex + 1
    : undefined;
  const stepLabel = stepNumber ? `Step ${stepNumber} - ${stepName}` : stepName;

  const screenshotLog = await captureScreenshotWithMetadata({
    page,
    testInfo,
    stepName,
    stepNumber,
    mode: 'fullPage',
  });

  await logEvidence(
    testInfo,
    testName,
    stepLabel,
    description,
    [screenshotLog || `Screenshot taken using captureScreenshotWithMetadata.`],
    page,
    { attachmentPrefix: DEFAULT_ATTACHMENT_PREFIX, attachmentLabel: stepName, alsoConsole: true },
  );
};
