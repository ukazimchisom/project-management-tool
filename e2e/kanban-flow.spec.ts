import { test, expect } from "@playwright/test";

/**
 * This test assumes a test account already exists and has at least one
 * team set up (created manually once via the UI, or seeded directly in
 * Supabase). We log in, create a fresh project, add a task, and drag it
 * to a different column — covering the exact flow your MVP brief specifies.
 *
 * Set these in a .env.test file or your shell before running:
 *   E2E_TEST_EMAIL, E2E_TEST_PASSWORD
 */

const TEST_EMAIL = process.env.E2E_TEST_EMAIL!;
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD!;

test("user creates a project, adds a task, and moves it across the board", async ({
  page,
}) => {
  // 1. Log in
  await page.goto("/login");
  await page.getByPlaceholder("name@company.com").fill(TEST_EMAIL);
  await page.getByPlaceholder("••••••••").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL("/dashboard");

  // 2. Create a new project
  await page.goto("/projects");
  await page.getByRole("button", { name: /new project/i }).click();

  const projectName = `E2E Test Project ${Date.now()}`;
  await page.getByLabel("Project Name").fill(projectName);
  await page.getByRole("button", { name: /create project/i }).click();

  await expect(page.getByText(projectName)).toBeVisible();

  // 3. Open the project and add a task to "To Do"
  await page.getByRole("link", { name: projectName }).click();
  await page.waitForURL(/\/projects\/[a-f0-9-]+$/);
  await expect(page.getByText("To Do")).toBeVisible({ timeout: 15000 });

  const todoColumn = page.locator("text=To Do").locator("..").locator("..");
  await todoColumn.getByRole("button", { name: /add task/i }).click();

  const taskTitle = "E2E test task";
  await page.getByPlaceholder("Task title...").fill(taskTitle);
  await page.getByRole("button", { name: /^add$/i }).click();

  await expect(page.getByText(taskTitle)).toBeVisible();

  // 4. Drag the task from "To Do" to "In Progress"
  const taskCard = page.getByText(taskTitle);
  const inProgressColumn = page.getByText("In Progress");

  const taskBox = await taskCard.boundingBox();
  const targetBox = await inProgressColumn.boundingBox();

  if (!taskBox || !targetBox) {
    throw new Error("Could not locate task or target column for drag test");
  }

  await page.mouse.move(
    taskBox.x + taskBox.width / 2,
    taskBox.y + taskBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + 100, {
    steps: 10,
  });
  await page.mouse.up();

  // 5. Confirm the task now appears in the In Progress column
  const inProgressColumnBody = page
    .locator("text=In Progress")
    .locator("..")
    .locator("..");
  await expect(inProgressColumnBody.getByText(taskTitle)).toBeVisible();
});
