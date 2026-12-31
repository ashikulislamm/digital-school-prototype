import type { Page } from "@playwright/test";
import { classes, teachers } from "@/lib/data";
import { expect, openScene, path, setStory, switchTo, test } from "./helpers";

const main = (page: Page) => page.locator("main");
const click = (page: Page, name: string) => main(page).getByRole("button", { name, exact: true }).click();
const heading = (page: Page, name: string) => main(page).getByRole("heading", { name });

test("scene 1: from new files to a published plan that Tuli can see", async ({ page }) => {
  await openScene(page, "Plan the year");
  await expect(page).toHaveURL(path("/office/sources"));
  await expect(heading(page, "7 new files from three sources")).toBeVisible();
  await main(page).getByRole("link", { name: "Check the lessons" }).click();

  await expect(heading(page, "3 left to check")).toBeVisible();
  await click(page, "Accept");
  await expect(heading(page, "Unclear line on page 22")).toBeFocused();
  await expect(heading(page, "2 left to check")).toBeVisible();
  await click(page, "Accept");
  await expect(main(page).getByText("38% sure. Compare it with the scan.")).toBeVisible();
  await expect(main(page).getByRole("figure")).toContainText("Total157");
  await expect(main(page).getByRole("button", { name: "Approve 157 lessons" })).toHaveCount(0);
  await click(page, "Accept");
  await expect(main(page).getByRole("region", { name: "Checked by Imtiaz Rahim" })).toContainText("Area: 13 periods");
  await click(page, "Approve 157 lessons");
  await expect(heading(page, "157 lessons approved")).toBeVisible();
  await main(page).getByRole("link", { name: "Open the calendar" }).click();

  await expect(heading(page, "2027 has 174 teaching days")).toBeVisible();
  for (const [name, days] of [["Days in the year", "365"], ["Weekly holidays", "105"], ["Other holidays", "54"], ["Exam days", "24"], ["Results and closing days", "8"], ["Teaching days", "174"]]) {
    await expect(main(page).getByRole("row", { name }).getByRole("cell")).toContainText(days ?? "");
  }
  await expect(main(page).getByRole("listitem").filter({ hasText: "Ramadan and Eid-ul-Fitr" })).toContainText("24 February to 11 March, 12 school days");
  await expect(main(page).getByRole("listitem").filter({ hasText: "Ramadan and Eid-ul-Fitr" }).getByText("Date may change")).toBeVisible();
  await click(page, "Approve calendar");
  await main(page).getByRole("link", { name: "Open the year plan" }).click();

  await click(page, "Build the plan");
  for (const step of ["Reading 174 teaching days", "Placing lessons for 10 classes", "Adding topic tests", "Keeping reserve periods", "Checking for clashes"]) {
    await expect(main(page).locator("[aria-current=step]")).toContainText(step);
  }
  await expect(heading(page, "No clashes found")).toBeVisible();
  await click(page, "Class 5");
  await expect(main(page).getByText("1,044 periods, of which 942 are planned and 102 are reserve.")).toBeVisible();
  await expect(main(page).getByText("12 periods, 4 April to 20 April.").first()).toBeVisible();

  // Nobody else sees the draft.
  await switchTo(page, "Tuli Akter");
  await page.getByRole("link", { name: "Calendar", exact: true }).click();
  await expect(main(page).locator("button[data-date]")).toHaveCount(0);
  await switchTo(page, "Imtiaz Rahim");
  await expect(main(page).getByText("Draft plan for all ten classes").first()).toBeVisible();
  await main(page).getByRole("link", { name: "Open the year plan" }).click();
  await click(page, "Publish plan");
  await expect(heading(page, "Plan published")).toBeVisible();

  await switchTo(page, "Tuli Akter");
  await page.getByRole("link", { name: "Calendar", exact: true }).click();
  await expect(main(page).locator("button[data-date]").first()).toBeVisible();
  await expect(main(page).getByRole("slider")).toBeVisible();
});

test("the draft can be sent back, and the comment shows above the build button", async ({ page }) => {
  await openScene(page, "Plan the year");
  await setStory(page, { extractionApproved: true, calendarApproved: true });
  await page.goto("/office/plan");
  await click(page, "Build the plan");
  await click(page, "Skip");
  await click(page, "Send back");
  await main(page).getByLabel("What should change?").fill("Fewer tests in June.");
  await click(page, "Send back with this comment");
  await expect(main(page).getByText("Fewer tests in June.")).toBeVisible();
  await expect(main(page).getByRole("button", { name: "Build the plan" })).toBeVisible();
});

test("the plan waits for the lessons and the calendar", async ({ page }) => {
  await openScene(page, "Plan the year");
  await page.getByRole("link", { name: "Year plan" }).click();
  await expect(heading(page, "Not everything is approved yet")).toBeVisible();
  await expect(main(page).getByRole("button", { name: "Build the plan" })).toHaveCount(0);
  await expect(main(page).getByRole("link", { name: "Open the calendar" })).toBeVisible();
  await main(page).getByRole("link", { name: "Check the lessons" }).click();
  // A suggestion can be corrected by hand, and opened again.
  await click(page, "Edit");
  await main(page).getByLabel("Correct text").fill("Fractions, lesson 4: Equal fractions");
  await click(page, "Save");
  await click(page, "Page 14, checked");
  await expect(main(page).getByText("Fractions, lesson 4: Equal fractions")).toBeVisible();
  await click(page, "Check it again");
  await expect(heading(page, "3 left to check")).toBeVisible();
});

test("official files can be checked again and added by hand", async ({ page }) => {
  await openScene(page, "Plan the year");
  await click(page, "Check now");
  await expect(heading(page, "Checking the four sources")).toBeVisible();
  await expect(main(page).getByText("No other new files")).toBeVisible();
  await expect(main(page).getByText("Sunday 27 December 2026, 10:00")).toHaveCount(5);
  await main(page).getByLabel("Choose a file").setInputFiles({ name: "class-3-plan.pdf", mimeType: "application/pdf", buffer: Buffer.from("demo") });
  await expect(main(page).getByRole("listitem").filter({ hasText: "class-3-plan.pdf" })).toContainText("Added by hand");
});

test("the routine shows all ten classes, and every teacher", async ({ page }) => {
  await openScene(page, "Plan the year");
  await page.getByRole("link", { name: "Routine" }).click();
  for (const { name, periodsPerDay } of classes) {
    await click(page, name);
    const table = main(page).getByRole("table", { name: `${name}, weekly routine` });
    await expect(table.getByRole("rowheader").filter({ hasText: /\d/ })).toHaveCount(periodsPerDay);
    await expect(table.getByText("Free", { exact: true })).toHaveCount(0);
  }
  await expect(main(page).getByRole("table").getByText("Science: Physics").first()).toBeVisible();
  await click(page, "By teacher");
  await expect(heading(page, "Farhana Kabir")).toBeVisible();
  const picker = main(page).getByLabel("Teacher", { exact: true });
  for (const teacher of teachers) {
    await picker.selectOption(teacher.id);
    await expect(heading(page, teacher.name)).toBeVisible();
    await expect(main(page).getByRole("table").getByRole("cell").filter({ hasText: /^.*Class \d/ })).toHaveCount(teacher.periodsPerWeek);
  }
});
