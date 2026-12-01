import { expect } from '@playwright/test';
import { Given, When, Then } from '../../support/bdd';
import { DocsPage } from '../../page-objects/docs-page';

Given('User opens the Playwright docs home page', async ({ page }) => {
  const docsPage = new DocsPage(page);
  await docsPage.open();
});

When('User clicks on the {string} link', async ({ page }, linkName: string) => {
  const docsPage = new DocsPage(page);
  await docsPage.clickLink(linkName);
});

When('User selects the docs language {string}', async ({ page }, language: string) => {
  const docsPage = new DocsPage(page);
  await docsPage.selectLanguage(language);
});

Then('The {string} link should be visible', async ({ page }, linkName: string) => {
  const docsPage = new DocsPage(page);
  await expect(docsPage.getLink(linkName)).toBeVisible();
});

Then('The page heading should be {string}', async ({ page }, heading: string) => {
  const docsPage = new DocsPage(page);
  await expect(docsPage.mainHeading).toHaveText(heading);
});
