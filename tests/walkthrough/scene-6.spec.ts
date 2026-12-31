import type { Page } from "@playwright/test";
import { clock, expect, openPanel, openScene, panel, path, switchTo, test } from "./helpers";

const main = (page: Page) => page.locator("main");
const click = (page: Page, name: string | RegExp) => main(page).getByRole("button", { name, exact: true }).click();
const heading = (page: Page, name: string | RegExp) => main(page).getByRole("heading", { name });

async function start(page: Page) {
  await openScene(page, "Take the test");
  await expect(heading(page, "Your test starts at 10:30")).toBeVisible();
  await main(page).getByRole("link", { name: "Go to the test" }).click();
  await expect(page).toHaveURL(path("/student/exam"));
  await expect(main(page).getByText("8 questions, 20 marks, 30 minutes")).toBeVisible();
  await click(page, "Start the test");
  await expect(main(page).locator("time")).toHaveText(clock("2027-04-22T10:30"));
}

test("scene 6: Tuli takes the test, the internet drops and nothing is lost", async ({ page }) => {
  await start(page);
  // Tuli's own set, in its own order.
  await expect(heading(page, "Question 1 of 8, 2 marks")).toBeVisible();
  await main(page).getByLabel("Your answer").fill("15");
  await expect(main(page).getByText("Answer saved")).toBeVisible();
  await click(page, "Next question");
  await expect(heading(page, "Question 2 of 8, 2 marks")).toBeFocused();
  await main(page).getByRole("radio", { name: "3 over 4" }).check();
  await click(page, "Next question");
  await main(page).getByRole("radio", { name: "2 over 3" }).check();
  await click(page, "Next question");

  await openPanel(page);
  await panel(page).getByRole("switch", { name: "Internet" }).click();
  await panel(page).getByRole("button", { name: "Close presenter panel" }).click();
  await expect(main(page).getByText("No internet. Your answers are safe. Keep going.")).toBeVisible();
  await main(page).getByRole("radio", { name: "9 over 12" }).check();
  await expect(main(page).getByText("Answer saved")).toBeVisible();
  await expect(main(page).getByText("Back online. All answers are saved.")).toBeVisible({ timeout: 8000 });

  await page.goBack();
  await expect(heading(page, "Question 3 of 8, 2 marks")).toBeVisible();
  await expect(main(page).getByRole("radio", { name: "2 over 3" })).toBeChecked();
  await click(page, "Question 8, not answered");
  await click(page, "Check and finish");
  await expect(main(page).getByText("These questions have no answer yet. Choose one to go back to it.")).toBeVisible();
  await click(page, "Question 5");
  await main(page).getByRole("radio", { name: "False" }).check();

  await openPanel(page);
  await panel(page).getByRole("button", { name: "Fill in Tuli's answers" }).click();
  await click(page, "Question 8, answered");
  await click(page, "Check and finish");
  await expect(main(page).getByText("All 8 questions are answered.")).toBeVisible();
  await click(page, "Finish the test");
  await expect(heading(page, "Test finished")).toBeVisible();
  await expect(main(page).locator("time")).toHaveText(clock("2027-04-22T10:52"));
  await expect(main(page).getByText("Your teacher will check the written answers.")).toBeVisible();
  // The answers cannot change after the test.
  await openPanel(page);
  await expect(panel(page).getByRole("button", { name: "Fill in Tuli's answers" })).toHaveCount(0);
  await panel(page).getByRole("button", { name: "Close presenter panel" }).click();
  await main(page).getByRole("link", { name: "Back to Today" }).click();
  await expect(main(page).getByRole("listitem").filter({ hasText: "Fractions: topic test" }).getByText("Done")).toBeVisible();
});

test("the test keeps its answers and its time when Tuli leaves the screen or reloads", async ({ page }) => {
  await start(page);
  await main(page).getByLabel("Your answer").fill("15");
  await expect(main(page).getByRole("timer")).toHaveText(/^29:5[0-8]$/);
  await switchTo(page, "Salma Khatun");
  await expect(heading(page, "Tuli is taking a test now")).toBeVisible();
  await switchTo(page, "Tuli Akter");
  await expect(heading(page, "Your test is on now")).toBeVisible();
  await main(page).getByRole("link", { name: "Continue the test" }).click();
  await expect(main(page).getByRole("timer")).toHaveText(/^29:[0-5][0-8]$/);
  await expect(main(page).getByLabel("Your answer")).toHaveValue("15");
  await page.reload();
  await expect(main(page).getByLabel("Your answer")).toHaveValue("15");
});

test("an answer given by hand counts in the result", async ({ page }) => {
  await start(page);
  await openPanel(page);
  await panel(page).getByRole("button", { name: "Fill in Tuli's answers" }).click();
  await click(page, "Question 6, answered");
  // The question before stays on screen for a moment, and its answer has the same label.
  await expect(heading(page, /^Question 6 of 8/)).toBeVisible();
  await main(page).getByLabel("Your answer").fill("17/5");
  await click(page, "Next question");
  await expect(heading(page, /^Question 7 of 8/)).toBeVisible();
  await click(page, "Next question");
  await click(page, "Check and finish");
  await click(page, "Finish the test");
  await openPanel(page);
  await panel(page).getByRole("button", { name: "Next scene" }).click();
  await expect(page).toHaveURL(path("/teacher/marking"));
  for (let i = 0; i < 6; i++) await click(page, /^Accept \d out of 4$/);
  await click(page, "Send results for approval");
  await switchTo(page, "Shirin Sultana");
  await main(page).getByRole("link", { name: "Open the results" }).click();
  await expect(main(page).getByText("Farhana Kabir accepted all 6 suggested marks.")).toBeVisible();
  await expect(main(page).getByRole("row", { name: "Tuli Akter 12 7 19" })).toBeVisible();
});
