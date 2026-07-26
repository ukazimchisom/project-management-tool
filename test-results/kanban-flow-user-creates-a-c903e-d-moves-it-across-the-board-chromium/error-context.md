# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: kanban-flow.spec.ts >> user creates a project, adds a task, and moves it across the board
- Location: e2e\kanban-flow.spec.ts:16:5

# Error details

```
Error: locator.fill: value: expected string, got undefined
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - main [ref=e2]:
    - generic [ref=e3]:
      - heading "Welcome back" [level=2] [ref=e4]
      - paragraph [ref=e5]: Enter your details to access your workspace
    - generic [ref=e8]:
      - group [ref=e9]:
        - generic [ref=e10]: Email Address
        - textbox "Email Address" [ref=e11]:
          - /placeholder: name@company.com
      - group [ref=e12]:
        - generic [ref=e14]: Password
        - textbox "Password" [ref=e15]:
          - /placeholder: ••••••••
        - link "Forgot password?" [ref=e17] [cursor=pointer]:
          - /url: /forgot-password
      - button "Sign in to account" [ref=e18]
    - paragraph [ref=e19]:
      - text: Don't have an account?
      - link "Start free trial" [ref=e20] [cursor=pointer]:
        - /url: /register
  - region "Notifications alt+T"
```

# Test source

```ts
  1  | import { test, expect } from "@playwright/test";
  2  | 
  3  | /**
  4  |  * This test assumes a test account already exists and has at least one
  5  |  * team set up (created manually once via the UI, or seeded directly in
  6  |  * Supabase). We log in, create a fresh project, add a task, and drag it
  7  |  * to a different column — covering the exact flow your MVP brief specifies.
  8  |  *
  9  |  * Set these in a .env.test file or your shell before running:
  10 |  *   E2E_TEST_EMAIL, E2E_TEST_PASSWORD
  11 |  */
  12 | 
  13 | const TEST_EMAIL = process.env.E2E_TEST_EMAIL!;
  14 | const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD!;
  15 | 
  16 | test("user creates a project, adds a task, and moves it across the board", async ({
  17 |   page,
  18 | }) => {
  19 |   // 1. Log in
  20 |   await page.goto("/login");
> 21 |   await page.getByPlaceholder("name@company.com").fill(TEST_EMAIL);
     |                                                   ^ Error: locator.fill: value: expected string, got undefined
  22 |   await page.getByPlaceholder("••••••••").fill(TEST_PASSWORD);
  23 |   await page.getByRole("button", { name: /sign in/i }).click();
  24 |   await expect(page).toHaveURL("/dashboard");
  25 | 
  26 |   // 2. Create a new project
  27 |   await page.goto("/projects");
  28 |   await page.getByRole("button", { name: /new project/i }).click();
  29 | 
  30 |   const projectName = `E2E Test Project ${Date.now()}`;
  31 |   await page.getByLabel("Project Name").fill(projectName);
  32 |   await page.getByRole("button", { name: /create project/i }).click();
  33 | 
  34 |   await expect(page.getByText(projectName)).toBeVisible();
  35 | 
  36 |   // 3. Open the project and add a task to "To Do"
  37 |   await page.getByText(projectName).click();
  38 |   await expect(page.getByText("To Do")).toBeVisible();
  39 | 
  40 |   const todoColumn = page.locator("text=To Do").locator("..").locator("..");
  41 |   await todoColumn.getByRole("button", { name: /add task/i }).click();
  42 | 
  43 |   const taskTitle = "E2E test task";
  44 |   await page.getByPlaceholder("Task title...").fill(taskTitle);
  45 |   await page.getByRole("button", { name: /^add$/i }).click();
  46 | 
  47 |   await expect(page.getByText(taskTitle)).toBeVisible();
  48 | 
  49 |   // 4. Drag the task from "To Do" to "In Progress"
  50 |   const taskCard = page.getByText(taskTitle);
  51 |   const inProgressColumn = page.getByText("In Progress");
  52 | 
  53 |   const taskBox = await taskCard.boundingBox();
  54 |   const targetBox = await inProgressColumn.boundingBox();
  55 | 
  56 |   if (!taskBox || !targetBox) {
  57 |     throw new Error("Could not locate task or target column for drag test");
  58 |   }
  59 | 
  60 |   await page.mouse.move(
  61 |     taskBox.x + taskBox.width / 2,
  62 |     taskBox.y + taskBox.height / 2,
  63 |   );
  64 |   await page.mouse.down();
  65 |   await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + 100, {
  66 |     steps: 10,
  67 |   });
  68 |   await page.mouse.up();
  69 | 
  70 |   // 5. Confirm the task now appears in the In Progress column
  71 |   const inProgressColumnBody = page
  72 |     .locator("text=In Progress")
  73 |     .locator("..")
  74 |     .locator("..");
  75 |   await expect(inProgressColumnBody.getByText(taskTitle)).toBeVisible();
  76 | });
  77 | 
```