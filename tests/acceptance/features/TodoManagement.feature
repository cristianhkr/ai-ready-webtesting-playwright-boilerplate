@todoManagement
Feature: Todo Management

  Scenario: Verify new todo items are added to the list
    Given User opens the todo app
    When User adds the todo items:
      | Buy milk     |
      | Walk the dog |
    Then The todo list should contain exactly the items:
      | Buy milk     |
      | Walk the dog |
    And The todo counter should show '2 items left'

  # Formal example: DEMO-101 is a fictitious Jira Test key used to show the naming convention.
  # Doctor self-test: the expectation below is intentionally wrong (the app shows '1 item left')
  # to exercise the test doctor's issue path. TEST ONLY, safe to close; do not merge.
  @smoke @formal
  Scenario: DEMO101_Verify_completing_a_todo_item_updates_the_items_left_counter
    Given User opens the todo app
    And User adds the todo items:
      | Buy milk     |
      | Walk the dog |
    When User completes the todo item 'Buy milk'
    Then The todo item 'Buy milk' should be marked as completed
    And The todo item 'Walk the dog' should not be marked as completed
    And The todo counter should show '3 items left'
    And User captures screenshot evidence 'Todo_completed_and_counter_updated'

  Scenario: Verify the Active filter shows only pending todo items
    Given User opens the todo app
    And User adds the todo items:
      | Buy milk     |
      | Walk the dog |
    And User completes the todo item 'Buy milk'
    When User selects the 'Active' filter
    Then The todo list should contain exactly the items:
      | Walk the dog |
