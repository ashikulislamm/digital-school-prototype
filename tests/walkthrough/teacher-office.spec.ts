import { expect, openScene, setStory, test } from "./helpers";

test("the everyday approvals can be approved or sent back, until nothing is left", async ({ page }) => {
  await openScene(page, "Three lessons left, one period");
  await page.goto("/office");
  const main = page.locator("main");
  await expect(main.getByRole("heading", { name: "Class 7 Science: extra class on Tuesday 20 April, period 7" })).toBeVisible();
  await main.getByRole("button", { name: /^Lesson change/ }).click();
  await expect(main.getByRole("heading", { name: /^Class 3 Bangla/ })).toBeVisible();
  await main.getByRole("button", { name: "Send back", exact: true }).click();
  await main.getByLabel("What should change?").fill("One lesson is enough.");
  await main.getByRole("button", { name: "Send back with this comment" }).click();
  await expect(main.getByRole("heading", { name: "Lesson change sent back" })).toBeVisible();
  for (const type of ["Extra class", "Period swap"]) {
    await main.getByRole("button", { name: new RegExp(`^${type}`) }).click();
    await main.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(main.getByRole("heading", { name: `${type} approved` })).toBeVisible();
  }
  await page.reload();
  await expect(main.getByText("Nothing to approve. New items appear here when a teacher sends them.")).toBeVisible();
});

test("Farhana browses weeks by button, ribbon and address", async ({ page }) => {
  await openScene(page, "A normal school day");
  await page.goto("/teacher/calendar");
  const main = page.locator("main");
  const week = (name: string) => main.getByRole("table", { name: `My week, ${name}` });
  await expect(week("11 April to 15 April").getByText("Adding like fractions")).toBeVisible();
  await expect(week("11 April to 15 April").getByText("Bengali New Year")).toBeVisible();
  await expect(main.getByRole("heading", { name: "Changes to confirm" })).toHaveCount(0);
  await main.getByRole("button", { name: "Next week" }).click();
  await expect(week("18 April to 22 April")).toBeVisible();
  await main.getByRole("button", { name: "This week" }).click();
  await expect(week("11 April to 15 April")).toBeVisible();
  await main.getByRole("slider", { name: "School year 2027" }).focus();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(week("26 December to 30 December")).toBeVisible();
  await expect(main.getByRole("button", { name: "Next week" })).toBeDisabled();
  await page.goto("/teacher/calendar?date=2027-01-01");
  await expect(week("3 January to 7 January")).toBeVisible();
});

test("after the closure, Farhana confirms the changed periods", async ({ page }) => {
  await openScene(page, "A sudden closure");
  await setStory(page, { closureStatus: "published", planVersion: "v3" });
  await page.goto("/teacher");
  const main = page.locator("main");
  await main.getByRole("link", { name: "See the changes" }).click();
  await expect(main.getByText("35 Class 5 Mathematics lessons get new dates because school is closed on 28 and 29 April.")).toBeVisible();
  await expect(main.getByText("School closed").first()).toBeVisible();
  await main.getByRole("button", { name: "Confirm changes" }).click();
  await expect(main.getByRole("heading", { name: "Changes confirmed" })).toBeVisible();
  await page.goto("/office/progress");
  await expect(main.getByRole("heading", { name: "Class 5 Mathematics and Class 7 Science are behind. Three classes need attention." })).toBeVisible();
});

test("a class can be started by Farhana, and a lesson can be partly done", async ({ page }) => {
  await openScene(page, "A normal school day");
  await page.goto("/teacher");
  const main = page.locator("main");
  await expect(main.getByRole("heading", { name: "Class 5 Mathematics starts in 5 min" })).toBeVisible();
  await main.getByRole("link", { name: "Open the class" }).click();
  await main.getByRole("button", { name: "Start class" }).click();
  await expect(main.getByText("No hands are up.")).toBeVisible();
  await main.getByRole("button", { name: "Finish lesson" }).click();
  await page.keyboard.press("Escape");
  await main.getByRole("button", { name: "Finish lesson" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /^Partly done/ }).click();
  await expect(page.getByText("Added to catch-up", { exact: true }).first()).toBeVisible();
});

test("teacher and office screens say what is missing, in English also when Tuli reads Bangla", async ({ page }) => {
  await openScene(page, "Plan the year");
  await setStory(page, { language: "bn" });
  for (const route of ["/teacher", "/teacher/absence", "/teacher/catch-up", "/teacher/calendar", "/office/progress"]) {
    await page.goto(route);
    await expect(page.locator("main").getByRole("heading", { name: "The year plan is not published yet" })).toBeVisible();
  }
  await openScene(page, "A normal school day");
  await page.goto("/teacher/catch-up");
  await expect(page.getByRole("heading", { name: "No class needs a catch-up plan" })).toBeVisible();
  await openScene(page, "The teacher is sick");
  await page.goto("/teacher/class");
  await expect(page.getByRole("heading", { name: "Class 5 Mathematics starts at 10:30" })).toBeVisible();
});
