import type { Page } from "@playwright/test";
import { expect, openPanel, openScene, panel, path, switchTo, test } from "./helpers";

const main = (page: Page) => page.locator("main");
const sent = "Sent to Imtiaz Rahim for approval";
const plan = (page: Page, name: string) => main(page).getByRole("article", { name });
async function choose(page: Page, name: string) {
  await openScene(page, "Three lessons left, one period");
  await main(page).getByRole("link", { name: "Choose a plan" }).click();
  await expect(page).toHaveURL(path("/teacher/catch-up"));
  await plan(page, name).getByRole("button", { name: "Choose this plan" }).click();
  await expect(main(page).getByText(sent)).toBeVisible();
}
async function approve(page: Page) {
  await switchTo(page, "Imtiaz Rahim");
  await main(page).getByRole("button", { name: "Approve", exact: true }).click();
  await expect(main(page).getByRole("heading", { name: "Catch-up plan approved" })).toBeVisible();
}
const day = (page: Page, title: string) => main(page).getByRole("listitem").filter({ hasText: title });

test("scene 4: plan A goes from choice to approval, and Tuli, Salma, Imtiaz and Farhana see the same dates", async ({ page }) => {
  await openScene(page, "Three lessons left, one period");
  await expect(main(page).getByRole("heading", { name: "Class 5 needs a catch-up plan" })).toBeVisible();
  await expect(main(page).getByText("Three lessons are left and there is one period before the test.")).toBeVisible();
  await expect(main(page).getByRole("listitem").filter({ hasText: "Class 5 Mathematics" }).getByText("At risk")).toBeVisible();
  await main(page).getByRole("link", { name: "Choose a plan" }).click();
  await expect(main(page).getByText("3 lessons left, 1 period before the test. That is 2 periods short.")).toBeVisible();
  await expect(main(page).getByRole("article")).toHaveCount(3);
  await plan(page, "A. Move the test").getByRole("button", { name: "Choose this plan" }).click();
  await expect(main(page).getByText(sent)).toBeVisible();

  await switchTo(page, "Imtiaz Rahim");
  await expect(main(page).getByRole("list").first().getByRole("listitem").first()).toContainText("Catch-up plan");
  await expect(main(page).getByRole("heading", { name: "A. Move the test" })).toBeVisible();
  await expect(main(page).getByText("23 lessons get new dates.")).toBeVisible();
  await expect(main(page).getByText("24 students in Class 5 and their guardians and Farhana Kabir")).toBeVisible();
  await main(page).getByRole("button", { name: "Show all 23 changes" }).click();
  await expect(main(page).getByText("Measurement: lesson 6")).toBeVisible();
  await main(page).getByRole("button", { name: "Approve", exact: true }).click();
  await expect(main(page).getByRole("heading", { name: "Catch-up plan approved" })).toBeVisible();

  await switchTo(page, "Tuli Akter");
  await page.getByRole("link", { name: "Calendar", exact: true }).click();
  const dates = [["19", "Mixed numbers", "09:45"], ["20", "Fraction word problems", "11:40"], ["21", "Fractions: revision", "09:00"], ["22", "Fractions: topic test", "10:30"]] as const;
  for (const [date, title, time] of dates) {
    await main(page).locator(`button[data-date="2027-04-${date}"]`).click();
    await expect(day(page, title).getByText(time)).toBeVisible();
  }
  await switchTo(page, "Salma Khatun");
  await page.getByRole("link", { name: /^Messages/ }).click();
  await expect(main(page).getByText("Tuli's Fractions test has moved to Thu 22 April, 10:30.")).toBeVisible();

  await switchTo(page, "Imtiaz Rahim");
  await page.getByRole("link", { name: "Progress" }).click();
  await expect(main(page).getByRole("heading", { name: "Class 7 Science is behind. Two classes need attention." })).toBeVisible();
  await main(page).getByRole("button", { name: "Class 5 Mathematics: On time" }).click();
  await expect(main(page).getByRole("region", { name: /^Class 5 Mathematics/ }).getByText("Its 1 reserve period before the half-yearly exam is still free.")).toBeVisible();

  await switchTo(page, "Shirin Sultana");
  await page.getByRole("link", { name: "Papers", exact: true }).click();
  await expect(main(page).getByText("The Fractions test is on Thursday 22 April, 10:30.")).toBeVisible();

  // Farhana sees the same dates in her own week, and confirms them.
  await switchTo(page, "Farhana Kabir");
  await main(page).getByRole("link", { name: "See the changes" }).click();
  await expect(main(page).getByText("23 Class 5 Mathematics lessons get new dates with the catch-up plan.")).toBeVisible();
  const week = main(page).getByRole("table", { name: "My week, 18 April to 22 April" });
  const test10 = week.getByRole("cell").filter({ hasText: "Fractions: topic test" }).filter({ hasText: "Decimals: lesson 2" });
  await expect(test10.locator("del")).toHaveText("Decimals: lesson 2");
  await main(page).getByRole("button", { name: "Confirm changes" }).click();
  await expect(main(page).getByRole("heading", { name: "Changes confirmed" })).toBeVisible();
  await page.getByRole("link", { name: "Today" }).click();
  await expect(main(page).getByRole("heading", { name: "Your calendar has changed" })).toHaveCount(0);
});

test("scene 4: plan B borrows the Arts period and gives revision as a recording", async ({ page }) => {
  await choose(page, "B. Swap and record");
  await switchTo(page, "Imtiaz Rahim");
  await expect(main(page).getByText("Fractions: revision is given as a recording on Monday 19 April.")).toBeVisible();
  await expect(main(page).getByText(/Farhana Kabir and Rumana Islam/)).toBeVisible();
  await approve(page);
  await switchTo(page, "Tuli Akter");
  await expect(day(page, "Fraction word problems").getByText("12:25")).toBeVisible();
  await expect(day(page, "Music and rhythm")).toHaveCount(0);
  await switchTo(page, "Farhana Kabir");
  await expect(day(page, "Fraction word problems").getByText("12:25")).toBeVisible();
  await switchTo(page, "Salma Khatun");
  await page.getByRole("link", { name: /^Messages/ }).click();
  await expect(main(page).getByText(/test has moved/)).toHaveCount(0);
  await openPanel(page);
  await expect(panel(page).getByText("The next scenes continue with the plan that moves the test.")).toBeVisible();
});

test("scene 4: plan C leaves two lessons out of the test", async ({ page }) => {
  await choose(page, "C. Test fewer lessons");
  await approve(page);
  await main(page).getByRole("link", { name: "See Class 5 in Progress" }).click();
  await expect(main(page).getByRole("heading", { name: /^Class 5 Mathematics On time/ })).toBeVisible();
  await switchTo(page, "Tuli Akter");
  await expect(day(page, "Mixed numbers").getByText("09:45")).toBeVisible();
  await page.goto("/student/calendar?date=2027-04-20");
  await expect(day(page, "Fractions: topic test").getByText("11:40")).toBeVisible();
});

test("scene 4: a plan can be changed, sent back with a comment, and written by hand", async ({ page }) => {
  await choose(page, "C. Test fewer lessons");
  await expect(plan(page, "C. Test fewer lessons").getByText("You chose this plan")).toBeVisible();
  await main(page).getByRole("button", { name: "Change my choice" }).click();
  await plan(page, "A. Move the test").getByRole("button", { name: "Choose this plan" }).click();

  await switchTo(page, "Imtiaz Rahim");
  await main(page).getByRole("button", { name: "Send back", exact: true }).click();
  await expect(main(page).getByRole("button", { name: "Send back with this comment" })).toBeDisabled();
  await expect(main(page).getByLabel("What should change?")).toBeFocused();
  await main(page).getByLabel("What should change?").fill("Please keep Thursday free.");
  await main(page).getByRole("button", { name: "Send back with this comment" }).click();
  await expect(main(page).getByRole("heading", { name: "Catch-up plan sent back" })).toBeVisible();

  await switchTo(page, "Farhana Kabir");
  await main(page).getByRole("link", { name: "Choose a plan" }).click();
  await expect(main(page).getByText("Please keep Thursday free.")).toBeVisible();
  await main(page).getByRole("button", { name: "Choose my own dates" }).click();
  await main(page).getByLabel("Fractions: revision").selectOption({ label: "Thursday 22 April at 10:30" });
  await main(page).getByLabel("Note for the coordinator (optional)").fill("Wednesday stays free for questions.");
  await main(page).getByRole("button", { name: "Send my plan" }).click();
  await expect(main(page).getByText(sent)).toBeVisible();

  await switchTo(page, "Imtiaz Rahim");
  await expect(main(page).getByText("Wednesday stays free for questions.")).toBeVisible();
  await approve(page);
  await main(page).getByRole("link", { name: "See Class 5 in Progress" }).click();
  await expect(main(page).getByRole("heading", { name: /^Class 5 Mathematics On time/ })).toBeVisible();
  // The family sees the dates that Farhana chose.
  await switchTo(page, "Tuli Akter");
  await page.goto("/student/calendar?date=2027-04-22");
  await expect(day(page, "Fractions: revision").getByText("10:30")).toBeVisible();
});
