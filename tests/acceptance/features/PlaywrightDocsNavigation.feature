@playwrightDocsNavigation
Feature: Playwright Docs Navigation

  Background:
    Given User opens the Playwright docs home page

  @smoke
  Scenario: Verify the home page shows the Get started entry point
    Then The page title should contain 'Playwright'
    And The 'Get started' link should be visible

  Scenario: Verify Get started opens the Installation guide
    When User clicks on the 'Get started' link
    Then The page heading should be 'Installation'
    And The URL should contain '/docs/intro'

  Scenario: Verify the language selector switches the docs to Python
    When User clicks on the 'Get started' link
    And User selects the docs language 'Python'
    Then The URL should contain '/python/docs/intro'
    And The page heading should be 'Installation'
