import { Locator, Page, TestInfo } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
import { generateScreenshot, ScreenshotMode } from './screenshot-with-metadata';

export interface ScreenshotOptions {
  page: Page;
  testInfo: TestInfo;
  stepName: string;
  /** 1-based position of the BDD step in the scenario (Background steps included). */
  stepNumber?: number;
  screenshotBaseDir?: string;
  mode?: ScreenshotMode;
  element?: Locator | string;
  screenshotOptions?: Omit<Parameters<Page['screenshot']>[0], 'path' | 'fullPage'>;
}

const sanitize = (value: string): string =>
  value.replace(/[^a-z0-9]+/gi, '_').replace(/(?:^_+)|(?:_+$)/g, '').slice(0, 120);

export async function captureScreenshotWithMetadata({
  page,
  testInfo,
  stepName,
  stepNumber,
  screenshotBaseDir,
  mode = 'viewport',
  element,
  screenshotOptions = {}
}: ScreenshotOptions) {
  if (!stepName) {
    throw new Error("The parameter 'stepName' is required.");
  }

  const screenshotId = crypto.randomUUID();
  const hasStepNumber = typeof stepNumber === 'number' && stepNumber > 0;
  const metadata = {
    project: process.env.GITHUB_REPOSITORY || 'N/A',
    env: process.env.CI ? 'CI' : 'local',
    build: process.env.GITHUB_RUN_NUMBER || 'N/A',
    date: new Date().toLocaleString('sv-SE', { timeZoneName: 'short' }),
    commit: process.env.GITHUB_SHA || 'N/A',
    scenario: testInfo.title,
    error: testInfo.error?.message?.split('\n')[0] || 'Unknown Error',
    step: stepName,
    stepNumber: hasStepNumber ? `Step ${stepNumber}` : 'N/A',
    screenshotId: screenshotId,
    mode,
  } as const;

  if (page.isClosed()) {
    console.warn(`[Screenshot Warning] Skipped screenshot for step '${stepName}' because the page is closed.`);
    return;
  }

  try {
    // 1. Generate the screenshot with metadata using the generator module
    const finalImageBuffer = await generateScreenshot({
      page,
      mode,
      element,
      metadata,
      screenshotOptions
    });

    // 2. Save the final image and attach it to the report
    const baseDir = screenshotBaseDir || path.join(testInfo.outputDir, 'screenshots');
    const scenarioDirName = sanitize(testInfo.title);
    const scenarioDirPath = path.join(baseDir, scenarioDirName);
    await fs.promises.mkdir(scenarioDirPath, { recursive: true });

    const stepPrefix = hasStepNumber ? `Step${String(stepNumber).padStart(2, '0')}_` : '';
    const fileBaseName = `${stepPrefix}${sanitize(stepName)}_${screenshotId}`;
    const fileName = `${fileBaseName}.png`;
    const screenshotPath = path.join(scenarioDirPath, fileName);

    await fs.promises.writeFile(screenshotPath, finalImageBuffer);
    await testInfo.attach(fileBaseName, { path: screenshotPath, contentType: 'image/png' });

    // 3. Log evidence
    const hash = crypto.createHash('sha256').update(finalImageBuffer).digest('hex');
    return `[Screenshot] ${metadata.scenario} | step_number=${metadata.stepNumber} | step=${metadata.step} | id=${metadata.screenshotId} | mode=${metadata.mode} | hash_sha256=${hash} | path=${screenshotPath}`;
  } catch (error) {
    const errorMessage = `[Screenshot Error] Failed to capture/save screenshot for step '${stepName}': ${error instanceof Error ? error.message : String(error)}`;
    console.error(errorMessage);
    return errorMessage;
  }
}
