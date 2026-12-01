// URLs of the applications under test. Overridable through environment variables (see .env.template).
export const environment = {
  todoAppUrl: process.env.TODO_APP_URL || 'https://demo.playwright.dev/todomvc/',
  docsUrl: process.env.DOCS_URL || 'https://playwright.dev/',
};
