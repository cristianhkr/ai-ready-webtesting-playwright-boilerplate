import { expect } from '@playwright/test';
import { DataTable } from 'playwright-bdd';
import { Given, When, Then } from '../../support/bdd';
import { TodoPage } from '../../page-objects/todo-page';

Given('User opens the todo app', async ({ page }) => {
  const todoPage = new TodoPage(page);
  await todoPage.open();
});

When('User adds the todo items:', async ({ page }, dataTable: DataTable) => {
  const todoPage = new TodoPage(page);
  for (const [title] of dataTable.raw()) {
    await todoPage.addTodo(title);
  }
});

When('User completes the todo item {string}', async ({ page }, title: string) => {
  const todoPage = new TodoPage(page);
  await todoPage.completeTodo(title);
});

When('User selects the {string} filter', async ({ page }, filterName: string) => {
  const todoPage = new TodoPage(page);
  await todoPage.selectFilter(filterName);
});

Then('The todo list should contain exactly the items:', async ({ page }, dataTable: DataTable) => {
  const todoPage = new TodoPage(page);
  const expectedTitles = dataTable.raw().map(([title]) => title);
  await expect(todoPage.todoTitles, `Expected the todo list to be [${expectedTitles.join(', ')}]`).toHaveText(expectedTitles);
});

Then('The todo item {string} should be marked as completed', async ({ page }, title: string) => {
  const todoPage = new TodoPage(page);
  await expect(todoPage.getTodoToggle(title), `Expected "${title}" to be completed`).toBeChecked();
});

Then('The todo item {string} should not be marked as completed', async ({ page }, title: string) => {
  const todoPage = new TodoPage(page);
  await expect(todoPage.getTodoToggle(title), `Expected "${title}" to be pending`).not.toBeChecked();
});

Then('The todo counter should show {string}', async ({ page }, counterText: string) => {
  const todoPage = new TodoPage(page);
  await expect(todoPage.todoCount).toHaveText(counterText);
});
