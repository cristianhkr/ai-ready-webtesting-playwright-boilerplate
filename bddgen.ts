import { execFile } from 'node:child_process';
import path from 'node:path';

const generatedConfigs = new Set<string>();

function resolveBddGenScript() {
  try {
    return require.resolve('playwright-bdd/dist/cli/index.js', { paths: [__dirname] });
  } catch (error) {
    throw new Error('bddgen binary not found. Install dependencies before running tests.', {
      cause: error,
    });
  }
}

async function runBddGen(configPath: string) {
  const resolvedConfig = path.resolve(configPath);

  if (
    generatedConfigs.has(resolvedConfig) ||
    process.env.TEST_WORKER_INDEX ||
    process.env.PLAYWRIGHT_BDD_AUTO_GEN ||
    process.env.PLAYWRIGHT_BDD_GEN
  ) {
    return;
  }

  const bddgenScript = resolveBddGenScript();

  try {
    await new Promise<void>((resolve, reject) => {
      const child = execFile(process.execPath, [bddgenScript, '--config', resolvedConfig], {
        env: { ...process.env, PLAYWRIGHT_BDD_AUTO_GEN: '1' },
        windowsHide: true,
      });

      child.stdout?.pipe(process.stdout);
      child.stderr?.pipe(process.stderr);

      child.once('error', reject);
      child.once('exit', (code, signal) => {
        if (code === 0) {
          resolve();
          return;
        }

        const reason = code === null ? `signal ${signal}` : `exit code ${code}`;
        reject(new Error(`bddgen failed with ${reason}`));
      });
    });

    generatedConfigs.add(resolvedConfig);
  } catch (error) {
    console.error('Failed to generate BDD test files before running Playwright.', error);
    throw error instanceof Error ? error : new Error(String(error));
  }
}

export function ensureBddGen(configPath: string) {
  return runBddGen(configPath);
}

export function createBddGlobalSetup(...configPaths: string[]) {
  return async () => {
    for (const configPath of configPaths) {
      await runBddGen(configPath);
    }
  };
}
