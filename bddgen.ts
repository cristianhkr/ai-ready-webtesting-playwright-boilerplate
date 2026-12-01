import { execFile } from 'node:child_process';
import path from 'node:path';

const generatedConfigs = new Set<string>();

interface PlaywrightBddPackageJson {
  bin?: string | { bddgen?: string };
}

function resolveBddGenScript() {
  try {
    // playwright-bdd >= 9 restricts subpath imports via "exports", so the CLI
    // cannot be resolved by its dist path. Resolve the package through the
    // exported package.json and read the CLI location from its "bin" entry.
    const packageJsonPath = require.resolve('playwright-bdd/package.json', { paths: [__dirname] });
    const packageJson = require(packageJsonPath) as PlaywrightBddPackageJson;
    const bin = typeof packageJson.bin === 'string' ? packageJson.bin : packageJson.bin?.bddgen;

    if (!bin) {
      throw new Error('playwright-bdd does not declare a bddgen bin entry.');
    }

    return path.join(path.dirname(packageJsonPath), bin);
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
