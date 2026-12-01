import { FullConfig } from '@playwright/test';
import { ensureBddGen } from './bddgen';

// Generates the Playwright test files from the feature files, so `playwright test`
// works without running `bddgen` first (CLI, VS Code extension, CI).
export default async function globalSetup(config: FullConfig) {
  if (!config.configFile) {
    return;
  }

  await ensureBddGen(config.configFile);
}
