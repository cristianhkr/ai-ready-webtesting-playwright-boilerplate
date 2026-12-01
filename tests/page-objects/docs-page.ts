import { Locator, Page } from '@playwright/test';
import { environment } from '../support/environment';

export class DocsPage {
  readonly mainNavigation: Locator;
  readonly languageSelector: Locator;
  readonly mainHeading: Locator;

  constructor(private page: Page) {
    this.mainNavigation = page.getByRole('navigation', { name: 'Main' });
    this.languageSelector = this.mainNavigation.getByRole('button', { name: /^(Node\.js|Python|Java|\.NET)$/ });
    this.mainHeading = page.getByRole('heading', { level: 1 });
  }

  async open() {
    console.log(`Navigating to the Playwright docs: ${environment.docsUrl}`);
    await this.page.goto(environment.docsUrl);
  }

  getLink(linkName: string): Locator {
    return this.page.getByRole('link', { name: linkName, exact: true });
  }

  async clickLink(linkName: string) {
    await this.getLink(linkName).click();
  }

  async selectLanguage(language: string) {
    await this.languageSelector.hover();
    await this.mainNavigation.getByRole('link', { name: language, exact: true }).click();
  }
}
