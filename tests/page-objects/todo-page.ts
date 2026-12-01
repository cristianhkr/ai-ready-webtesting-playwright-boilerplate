import { Locator, Page } from '@playwright/test';
import { environment } from '../support/environment';

export class TodoPage {
  readonly newTodoInput: Locator;
  readonly todoItems: Locator;
  readonly todoTitles: Locator;
  readonly todoCount: Locator;

  constructor(private page: Page) {
    this.newTodoInput = page.getByPlaceholder('What needs to be done?');
    this.todoItems = page.getByTestId('todo-item');
    this.todoTitles = page.getByTestId('todo-title');
    this.todoCount = page.getByTestId('todo-counter');
  }

  async open() {
    console.log(`Navigating to the todo app: ${environment.todoAppUrl}`);
    await this.page.goto(environment.todoAppUrl);
  }

  async addTodo(title: string) {
    await this.newTodoInput.fill(title);
    await this.newTodoInput.press('Enter');
  }

  getTodoItem(title: string): Locator {
    return this.todoItems.filter({ has: this.page.getByTestId('todo-title').getByText(title, { exact: true }) });
  }

  getTodoToggle(title: string): Locator {
    return this.getTodoItem(title).getByRole('checkbox', { name: 'Toggle Todo' });
  }

  async completeTodo(title: string) {
    await this.getTodoToggle(title).check();
  }

  async selectFilter(filterName: string) {
    await this.page.getByRole('link', { name: filterName, exact: true }).click();
  }
}
