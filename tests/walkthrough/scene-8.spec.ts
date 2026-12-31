import type { Page } from "@playwright/test";
import { closure } from "@/lib/data";
import { expect, openScene, path, switchTo, test } from "./helpers";

const main = (page: Page) => page.locator("main");
const click = (page: Page, name: string | RegExp) => main(page).getByRole("button", { name, exact: true }).click();
const heading = (page: Page, name: string | RegExp) => main(page).getByRole("heading", { name });
const closedDays = ["2027-04-28", "2027-04-29"];

test("scene 8: a closure becomes a new plan, and Tuli, Salma and Farhana see it", async ({ page }) => {
  await openScene(page, "A sudden closure");
  await expect(page).toHaveURL(path("/office/closure"));
  await expect(heading(page, closure.notice.title)).toBeVisible();
  await expect(main(page).getByText(/^116 periods in 10 classes are affected\./)).toBeVisible();
  await click(page, "Draft a new plan");
  for (const step of ["Closing 28 and 29 April", "Reading 116 periods in 10 classes", "Finding reserve periods", "Keeping the term exams on their dates", "Checking for clashes"]) {
    await expect(main(page).locator("[aria-current=step]")).toContainText(step);
  }
  await expect(heading(page, "The new plan is ready to check")).toBeFocused();
  await expect(main(page).getByText("Every lost lesson has a new date. No term exam moves.")).toBeVisible();
  await expect(main(page).getByText("Class 5 uses 12 reserve periods. 85 later lessons move along until each subject is back on plan.")).toBeVisible();
  const moved = main(page).getByRole("region", { name: "Class 5, before and after" });
  await expect(moved.getByText("12 lessons from the closed days get new dates.")).toBeVisible();
  await expect(moved.getByRole("listitem")).toHaveCount(5);
  await moved.getByRole("button", { name: "Show all 12 changes" }).click();
  await expect(moved.getByRole("listitem")).toHaveCount(12);
  await expect(main(page).getByText(closure.sms.en)).toBeVisible();
  await expect(main(page).getByText(closure.sms.bn)).toBeVisible();
  // The two days are red on the ribbon.
  await expect(main(page).getByRole("slider")).toHaveAttribute("aria-valuetext", /28 April.*School closed/);

  // Nobody else sees the draft.
  await switchTo(page, "Tuli Akter");
  await expect(main(page).getByText("No school on 28 and 29 April")).toHaveCount(0);
  await switchTo(page, "Imtiaz Rahim");
  await page.getByRole("link", { name: "Closures" }).click();
  await click(page, "Publish and tell everyone");
  await expect(heading(page, "New plan published")).toBeFocused();
  await main(page).getByRole("link", { name: "See Class 5 in Progress" }).click();
  await expect(main(page).getByRole("button", { name: "Class 5 Mathematics: Behind" })).toBeVisible();

  await switchTo(page, "Tuli Akter");
  await expect(main(page).getByText("No school on 28 and 29 April")).toBeVisible();
  await expect(main(page).getByText("Updated", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Calendar", exact: true }).click();
  await expect(main(page).getByText("Updated", { exact: true })).toBeVisible();
  for (const date of closedDays) {
    await main(page).locator(`button[data-date="${date}"]`).click();
    await expect(main(page).getByText("School closed").first()).toBeVisible();
  }

  await switchTo(page, "Salma Khatun");
  await page.getByRole("link", { name: /^Messages/ }).click();
  await expect(main(page).getByText(closure.sms.en)).toBeVisible();

  await switchTo(page, "Farhana Kabir");
  await main(page).getByRole("link", { name: "See the changes" }).click();
  await expect(page).toHaveURL(path("/teacher/calendar"));
  await click(page, "Confirm changes");
  await expect(heading(page, "Changes confirmed")).toBeVisible();
});

test("the closure works in Bangla, and the steps can be skipped", async ({ page }) => {
  await openScene(page, "A sudden closure");
  await click(page, "Draft a new plan");
  await click(page, "Skip");
  await click(page, "Publish and tell everyone");
  await switchTo(page, "Salma Khatun");
  await page.locator("header").getByRole("button", { name: "বাংলা" }).click();
  await expect(main(page).getByText("নতুন তথ্য", { exact: true })).toBeVisible();
  await page.goto("/guardian/messages");
  await expect(main(page).getByText(closure.sms.bn)).toBeVisible();
});

test("a change is marked Updated on the first visit only, for each person", async ({ page }) => {
  await openScene(page, "A sudden closure");
  await click(page, "Draft a new plan");
  await click(page, "Skip");
  await click(page, "Publish and tell everyone");
  const mark = main(page).getByText("Updated", { exact: true });
  for (const name of ["Tuli Akter", "Salma Khatun"]) {
    await switchTo(page, name);
    await expect(mark).toBeVisible();
    await page.getByRole("link", { name: "Calendar", exact: true }).click();
    await expect(page).toHaveURL(/\/calendar\/?$/);
    await expect(mark).toBeVisible();
    await page.getByRole("link", { name: "Today", exact: true }).click();
    await expect(main(page).getByText("No school on 28 and 29 April")).toBeVisible();
    await expect(mark).toHaveCount(0);
  }
  // Opening the scene again starts the news again.
  await openScene(page, "A sudden closure");
  await click(page, "Draft a new plan");
  await click(page, "Skip");
  await click(page, "Publish and tell everyone");
  await switchTo(page, "Tuli Akter");
  await expect(mark).toBeVisible();
});

test("without a closure, the screen says so", async ({ page }) => {
  await openScene(page, "Mark and publish");
  await page.goto("/office/closure");
  await expect(heading(page, "No closure now")).toBeVisible();
  await expect(heading(page, closure.notice.title)).toHaveCount(0);
});
