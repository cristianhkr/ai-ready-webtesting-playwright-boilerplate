import { expect } from '@playwright/test';
import { Then } from '../../support/bdd';
import { takeScreenshotEvidence } from '../../support/test-evidence';

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

Then('The page title should contain {string}', async ({ page }, text: string) => {
  await expect(page).toHaveTitle(new RegExp(escapeRegExp(text)));
});

Then('The URL should contain {string}', async ({ page }, urlPart: string) => {
  await expect(page).toHaveURL(new RegExp(escapeRegExp(urlPart)));
});

Then('User captures screenshot evidence {string}', async ({ page, $bddContext }, snapshotName: string) => {
  await takeScreenshotEvidence(page, $bddContext, snapshotName);
});
