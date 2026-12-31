import type { Page } from "@playwright/test";
import { story } from "@/lib/data";
import { clock, expect, openPanel, panel, path, switchTo, test } from "./helpers";

const main = (page: Page) => page.locator("main");
const click = (page: Page, name: string | RegExp) => main(page).getByRole("button", { name, exact: true }).click();
const follow = (page: Page, name: string) => main(page).getByRole("link", { name, exact: true }).click();
const heading = (page: Page, name: string | RegExp) => main(page).getByRole("heading", { name });
const menu = (page: Page, name: string | RegExp) => page.getByRole("navigation").getByRole("link", { name }).click();

/** Goes on with the panel, as the presenter does. The clock and the first screen belong to the new scene. */
async function nextScene(page: Page, number: number) {
  await openPanel(page);
  await panel(page).getByRole("button", { name: "Next scene" }).click();
  const scene = story.scenes.find((s) => s.number === number);
  await expect(page).toHaveURL(path(scene?.startRoute ?? "?"));
  await expect(main(page).locator("time")).toHaveText(clock(scene?.now ?? "?"));
}

test("all eight scenes run in one go, without loading the page again", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/");
  await page.evaluate(() => Object.assign(window, { samePage: true }));

  // 1. Plan the year
  await openPanel(page);
  await panel(page).getByRole("button", { name: "Plan the year" }).click();
  await follow(page, "Check the lessons");
  for (const left of ["2 left to check", "1 left to check"]) {
    await click(page, "Accept");
    await expect(heading(page, left)).toBeVisible();
  }
  await click(page, "Accept");
  await click(page, "Approve 157 lessons");
  await follow(page, "Open the calendar");
  await click(page, "Approve calendar");
  await follow(page, "Open the year plan");
  await click(page, "Build the plan");
  await click(page, "Skip");
  await click(page, "Publish plan");
  await expect(heading(page, "Plan published")).toBeVisible();

  // 2. A normal school day
  await nextScene(page, 2);
  await click(page, "Join class");
  await click(page, "Raise hand");
  await switchTo(page, "Farhana Kabir");
  await follow(page, "Go to the class");
  await click(page, "Finish lesson");
  await page.getByRole("dialog", { name: "How did the lesson go?" }).getByRole("button", { name: /^Done/ }).click();
  await switchTo(page, "Tuli Akter");
  await click(page, "Mark as done, Mathematics");
  await switchTo(page, "Salma Khatun");
  await expect(main(page).getByRole("listitem").filter({ hasText: "Mathematics" }).getByText("Tuli attended this class.")).toBeVisible();

  // 3. The teacher is sick
  await nextScene(page, 3);
  await click(page, "Report absence");
  await click(page, "Skip");
  await expect(heading(page, /^Four of six periods are covered/)).toBeVisible();

  // 4. Three lessons left, one period
  await nextScene(page, 4);
  await follow(page, "Choose a plan");
  await main(page).getByRole("article", { name: "A. Move the test" }).getByRole("button", { name: "Choose this plan" }).click();
  await switchTo(page, "Imtiaz Rahim");
  await click(page, "Approve");
  await expect(heading(page, "Catch-up plan approved")).toBeVisible();
  await switchTo(page, "Salma Khatun");
  await menu(page, /^Messages/);
  await expect(main(page).getByText("Tuli's Fractions test has moved to Thu 22 April, 10:30.")).toBeVisible();

  // 5. Prepare the test
  await nextScene(page, 5);
  await click(page, "Approve");
  await expect(heading(page, "Question 2: Comparing fractions")).toBeVisible();
  await click(page, "Approve");
  await page.getByRole("dialog", { name: "Check the answer" }).getByRole("button", { name: "Change the answer" }).click();
  await main(page).getByLabel("Answer", { exact: true }).fill("3/4");
  await click(page, "Save and approve");
  await expect(heading(page, "2 left to check")).toBeVisible();
  await click(page, "Approve");
  await expect(heading(page, "1 left to check")).toBeVisible();
  await click(page, "Approve");
  await click(page, "Send paper for approval");
  await switchTo(page, "Shirin Sultana");
  await follow(page, "Open the paper");
  await click(page, "Approve paper");
  await expect(main(page).getByText("Locked until Thursday 22 April, 10:30")).toBeVisible();

  // 6. Take the test
  await nextScene(page, 6);
  await follow(page, "Go to the test");
  await click(page, "Start the test");
  await openPanel(page);
  await panel(page).getByRole("button", { name: "Fill in Tuli's answers" }).click();
  await click(page, "Question 8, answered");
  await click(page, "Check and finish");
  await click(page, "Finish the test");
  await expect(heading(page, "Test finished")).toBeVisible();

  // 7. Mark and publish
  await nextScene(page, 7);
  for (let i = 0; i < 6; i++) await click(page, /^Accept \d out of 4$/);
  await click(page, "Send results for approval");
  await switchTo(page, "Shirin Sultana");
  await follow(page, "Open the results");
  await click(page, "Publish results");
  await switchTo(page, "Tuli Akter");
  await follow(page, "See the result");
  await expect(main(page).getByRole("region", { name: "Your marks" }).getByText("17 out of 20")).toBeVisible();

  // 8. A sudden closure
  await nextScene(page, 8);
  await click(page, "Draft a new plan");
  await click(page, "Skip");
  await click(page, "Publish and tell everyone");
  await switchTo(page, "Tuli Akter");
  await expect(main(page).getByText("No school on 28 and 29 April")).toBeVisible();
  await menu(page, "Results");
  await expect(main(page).getByRole("region", { name: "Your marks" }).getByText("17 out of 20")).toBeVisible();

  // There is no scene after this one. "Start again" returns to the beginning.
  await openPanel(page);
  await expect(panel(page).getByRole("button", { name: "Next scene" })).toHaveCount(0);
  await panel(page).getByRole("button", { name: "Start again" }).click();
  await expect(page).toHaveURL(path("/"));
  expect(await page.evaluate(() => "samePage" in window)).toBe(true);
  await openPanel(page);
  await panel(page).getByRole("button", { name: "Plan the year" }).click();
  await expect(heading(page, "7 new files from three sources")).toBeVisible();
  await menu(page, "Year plan");
  await expect(main(page).getByRole("button", { name: "Build the plan" })).toHaveCount(0);
});
