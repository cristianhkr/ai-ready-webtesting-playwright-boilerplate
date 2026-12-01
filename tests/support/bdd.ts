import { createBdd, test } from 'playwright-bdd';

// Cucumber-style bindings backed by Playwright Test fixtures.
// Custom fixtures can be added with test.extend() and passed here.
export const {
  Before,
  BeforeAll,
  After,
  AfterAll,
  AfterStep,
  Given,
  When,
  Then,
} = createBdd(test);
