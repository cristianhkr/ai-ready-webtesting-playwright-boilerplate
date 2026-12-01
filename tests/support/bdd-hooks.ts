import { After, BeforeAll } from './bdd';
import { takeScreenshotEvidence } from './test-evidence';

BeforeAll(() => {
  const isCI = !!process.env.CI;
  console.log(`Running in ${isCI ? 'CI' : 'local'} mode.`);
  if (isCI) {
    process.env.FORCE_COLOR = '0';
  }
});

After(async ({ page, $bddContext, $testInfo }) => {
  if ($testInfo.status !== $testInfo.expectedStatus) {
    console.log(`Scenario failed: ${$testInfo.title}. Capturing screenshot...`);
    await takeScreenshotEvidence(page, $bddContext, `FAILED_${$testInfo.title}`);
  }
});
