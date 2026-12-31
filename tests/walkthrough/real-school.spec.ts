import type { Page } from "@playwright/test";
import { expect, openScene, path, setStory, switchTo, test } from "./helpers";

/** Things that work on any day, besides the eight prepared moments. */

const main = (page: Page) => page.locator("main");
const click = (page: Page, name: string | RegExp) => main(page).getByRole("button", { name, exact: true }).click();
const heading = (page: Page, name: string | RegExp) => main(page).getByRole("heading", { name });
const bell = (page: Page) => page.getByRole("button", { name: /^Notifications/ });

test("a lesson that was not finished gets a new date, from the teacher to the family", async ({ page }) => {
  await openScene(page, "A normal school day");
  await page.goto("/teacher/class");
  await click(page, "Start class");
  await click(page, "Finish lesson");
  await page.getByRole("dialog").getByRole("button", { name: /^Partly done/ }).click();
  await main(page).getByRole("link", { name: "Choose a new date" }).click();
  await expect(heading(page, "Class 5 Mathematics: 1 lesson without a new date")).toBeVisible();
  await expect(main(page).getByText("16 lessons get new dates.")).toBeVisible();
  await main(page).getByRole("radio", { name: /^Give a recording/ }).check();
  await expect(main(page).getByText(/the recording is ready on Tuesday 13 April/)).toBeVisible();
  await main(page).getByRole("radio", { name: /^Move the next lessons along/ }).check();
  await main(page).getByLabel("Note for the coordinator (optional)").fill("Two examples are missing.");
  await click(page, "Send for approval");
  await expect(heading(page, "Waiting for Imtiaz Rahim")).toBeVisible();

  await switchTo(page, "Imtiaz Rahim");
  await expect(main(page).getByText("Two examples are missing.")).toBeVisible();
  await click(page, "Approve");
  await expect(heading(page, "Catch-up plan approved")).toBeVisible();
  await expect(main(page).getByRole("region", { name: "Decided" }).getByRole("listitem").first()).toContainText("Class 5 Mathematics");
  await main(page).getByRole("link", { name: "See all missed lessons" }).click();
  await click(page, "All");
  await expect(main(page).getByRole("listitem").filter({ hasText: "Adding like fractions" }).getByText("New date Tuesday 13 April")).toBeVisible();

  await page.goto("/guardian/calendar?date=2027-04-13");
  await expect(main(page).getByRole("listitem").filter({ hasText: "Adding like fractions" }).getByText("11:40")).toBeVisible();
});

test("Farhana teaches the next class, and corrects the attendance", async ({ page }) => {
  await openScene(page, "The teacher is sick");
  await page.goto("/teacher/class");
  await click(page, "Start class");
  const present = main(page).getByRole("heading", { name: /students are present$/ });
  await expect(present).toHaveText("23 of 24 students are present");
  await click(page, "Correct attendance");
  await main(page).getByRole("checkbox", { name: "Tuli Akter" }).uncheck();
  await click(page, "Save");
  await expect(present).toHaveText("22 of 24 students are present");
  await expect(main(page).getByText("Absent", { exact: true })).toHaveCount(2);
  await switchTo(page, "Salma Khatun");
  await expect(main(page).getByText("Tuli was not in this class.")).toBeVisible();
});

test("an absence can be reported for any school day", async ({ page }) => {
  await openScene(page, "A normal school day");
  await main(page).getByRole("heading", { level: 1 }).waitFor();
  await page.goto("/teacher");
  await main(page).getByRole("link", { name: "Report absence" }).click();
  await expect(page).toHaveURL(path("/teacher/absence"));
  for (const day of ["Monday 12 April", "Tuesday 13 April"]) await main(page).getByRole("checkbox", { name: day }).uncheck();
  await expect(main(page).getByRole("button", { name: "Report absence" })).toBeDisabled();
  await main(page).getByRole("checkbox", { name: "Wednesday 21 April" }).check();
  await click(page, "Report absence");
  await click(page, "Skip");
  await expect(heading(page, /periods? (is|are) covered/)).toBeVisible();
  await expect(heading(page, "Wednesday 21 April")).toBeVisible();
  await switchTo(page, "Imtiaz Rahim");
  await bell(page).click();
  await expect(page.getByRole("menuitem").first()).toContainText("Farhana Kabir");
});

test("Tuli joins the next class, says how it went and does the homework of it", async ({ page }) => {
  await openScene(page, "A normal school day");
  await setStory(page, { mathsClass: "done", now: "2027-04-12T10:25" });
  await page.goto("/student");
  await click(page, "Join class");
  await expect(page).toHaveURL(path("/student/class"));
  await main(page).getByRole("region", { name: "Quick check" }).getByRole("button").first().click();
  await expect(main(page).getByRole("region", { name: "Quick check" }).getByRole("status")).not.toHaveText("");
  await click(page, "Leave class");
  await click(page, "Mark as done, English");
  await expect(main(page).getByRole("button", { name: "Mark as done, English" })).toHaveCount(0);
});

test("a report of a concern reaches only the focal person, who answers and closes it", async ({ page }) => {
  await openScene(page, "A normal school day");
  await click(page, "Join class");
  await click(page, "Report a concern");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox").fill("Somebody wrote unkind words in the chat.");
  await dialog.getByRole("button", { name: "Send the report" }).click();
  await expect(dialog).toHaveCount(0);
  await switchTo(page, "Laila Arzu");
  await expect(heading(page, "Two reports need your care")).toBeVisible();
  await expect(main(page).getByText("Somebody wrote unkind words in the chat.")).toBeVisible();
  await expect(main(page).getByRole("button", { name: "Close the report" })).toBeDisabled();
  await main(page).getByLabel("Add a note").fill("Spoke with Tuli and Salma.");
  await click(page, "Save note");
  await click(page, "Close the report");
  await expect(heading(page, "One report needs your care")).toBeVisible();
  for (const person of ["Imtiaz Rahim", "Farhana Kabir"]) {
    await switchTo(page, person);
    await bell(page).click();
    await expect(page.getByRole("menu")).not.toContainText(/unkind|concern/i);
    await page.keyboard.press("Escape");
  }
});

test("Shirin gives Tuli a date for the missed test, and Tuli sees it", async ({ page }) => {
  await openScene(page, "Three lessons left, one period");
  await page.goto("/exams/make-up");
  await expect(heading(page, "3 students without a date")).toBeVisible();
  const tuli = main(page).getByRole("listitem").filter({ hasText: "Tuli Akter" });
  await tuli.getByLabel("New date for Tuli Akter").selectOption({ label: "Wednesday 21 April at 13:55" });
  await tuli.getByRole("button", { name: "Set the date" }).click();
  await expect(heading(page, "2 students without a date")).toBeVisible();
  await switchTo(page, "Tuli Akter");
  await page.goto("/student/results");
  await expect(main(page).getByRole("region", { name: "Upcoming tests" }).getByText("Wednesday 21 April at 13:55")).toBeVisible();
  await page.goto("/student/calendar?date=2027-04-21");
  await expect(main(page).getByText(/Make-up test: Rivers and seasons: topic test/)).toBeVisible();
});

test("Imtiaz moves a lesson and locks it", async ({ page }) => {
  await openScene(page, "A normal school day");
  await page.goto("/office/plan");
  await click(page, "Move Mixed numbers");
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("New date").selectOption({ label: "Sunday 18 April at 11:40" });
  await expect(dialog.getByText("2 lessons get new dates.")).toBeVisible();
  await dialog.getByRole("button", { name: "Move the lesson" }).click();
  const row = main(page).getByRole("listitem").filter({ hasText: "Mixed numbers" });
  await expect(row.getByText("Sunday 18 April at 11:40")).toBeVisible();
  await click(page, "Lock the date of Mixed numbers");
  await expect(row.getByRole("button", { name: "Move Mixed numbers" })).toHaveCount(0);
  await page.goto("/student/calendar?date=2027-04-18");
  await expect(main(page).getByRole("listitem").filter({ hasText: "Mixed numbers" }).getByText("11:40")).toBeVisible();
});

test("every class has a plan for the whole year, and a lesson of a group can be moved and locked", async ({ page }) => {
  await openScene(page, "A normal school day");
  await page.goto("/office/plan");
  for (let n = 1; n <= 10; n++) {
    await click(page, `Class ${n}`);
    await expect(heading(page, new RegExp(`^Class ${n}(, Science)?, the whole year$`))).toBeVisible();
    await expect(main(page).getByText(/^At the start of the year: [\d,]+ periods, of which [\d,]+ are planned and \d+ are reserve\.$/)).toBeVisible();
    await expect(main(page).getByRole("listitem").filter({ has: page.getByRole("button", { name: /^Lock the date of/ }) }).first()).toBeVisible();
  }
  await page.goto("/office/plan?class=c9&group=Business");
  await expect(heading(page, "Class 9, Business, the whole year")).toBeVisible();
  await click(page, "Move Exponents and logs: lesson 7");
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("New date").selectOption({ label: "Thursday 15 April at 10:30" });
  await expect(dialog.getByText("2 lessons get new dates.")).toBeVisible();
  await dialog.getByRole("button", { name: "Move the lesson" }).click();
  const row = main(page).getByRole("listitem").filter({ hasText: "Exponents and logs: lesson 7" });
  await expect(row.getByText("Thursday 15 April at 10:30")).toBeVisible();
  await click(page, "Lock the date of Exponents and logs: lesson 7");
  await expect(row.getByRole("button", { name: /^Move / })).toHaveCount(0);
  // The groups share these periods.
  await main(page).getByRole("group", { name: "Group" }).getByRole("button", { name: "Science" }).click();
  await expect(row.getByText("Thursday 15 April at 10:30")).toBeVisible();
});

test("a lesson of Class 4 that was not finished gets a new date in its own plan", async ({ page }) => {
  await openScene(page, "A normal school day");
  await setStory(page, { mathsClass: "done", now: "2027-04-12T10:25" });
  await page.goto("/teacher/class");
  await expect(heading(page, "Class 4 Mathematics starts at 11:40")).toBeVisible();
  await click(page, "Start class");
  await click(page, "Finish lesson");
  await page.getByRole("dialog").getByRole("button", { name: /^Partly done/ }).click();
  await main(page).getByRole("link", { name: "Choose a new date" }).click();
  await expect(heading(page, "Class 4 Mathematics: 1 lesson without a new date")).toBeVisible();
  await expect(main(page).getByText("10 lessons get new dates.")).toBeVisible();
  await click(page, "Send for approval");
  await switchTo(page, "Imtiaz Rahim");
  await expect(main(page).getByText(/^Who will be told: 26 students in Class 4/)).toBeVisible();
  await click(page, "Approve");
  await page.goto("/office/plan?class=c4");
  await main(page).getByRole("button", { name: /^Long division/ }).first().click();
  await expect(main(page).getByRole("listitem").filter({ hasText: "Long division: lesson 7" }).getByText(/^Tuesday 13 April at/)).toBeVisible();
  // Class 5 keeps its dates.
  await page.goto("/guardian/calendar?date=2027-04-13");
  await expect(main(page).getByRole("listitem").filter({ hasText: "Adding unlike fractions" })).toHaveCount(1);
});

test("the calendar of any class can be printed, also of Class 10 with its own exam", async ({ page }) => {
  await page.addInitScript(() => { window.print = () => undefined; });
  await openScene(page, "A normal school day");
  await page.goto("/office/calendar");
  const sheet = page.locator(".print-sheet");
  for (const [view, title] of [["c1", "Class 1"], ["c10-Business", "Class 10, Business"]] as const) {
    await page.emulateMedia({ media: "screen" });
    await main(page).getByLabel("Class", { exact: true }).selectOption(view);
    await click(page, "Save as PDF");
    await page.emulateMedia({ media: "print" });
    await expect(sheet.getByRole("heading", { name: `Digital School, ${title}, 2027` })).toBeVisible();
    await expect(sheet.getByText("Class 10 selection exam")).toHaveCount(view === "c1" ? 0 : 1);
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await expect(sheet).toHaveCount(0);
  }
});

test("a closure gives new dates to every class", async ({ page }) => {
  await openScene(page, "A sudden closure");
  await setStory(page, { closureStatus: "draft" });
  await page.goto("/office/closure");
  for (const [name, title] of [["Class 1", "Class 1"], ["Class 9", "Class 9, Science"]] as const) {
    await click(page, name);
    const moved = main(page).getByRole("region", { name: `${title}, before and after` });
    await expect(moved.getByText(/^\d+ lessons from the closed days get new dates\.$/)).toBeVisible();
    await expect(moved.getByText(new RegExp(`^${title} uses \\d+ reserve periods?\\.`))).toBeVisible();
    await expect(moved.getByRole("listitem").first()).toBeVisible();
  }
  await click(page, "Publish and tell everyone");
  await page.goto("/office/plan?class=c1");
  await expect(heading(page, "Class 1, the whole year")).toBeVisible();
});

test("Rashed accepts a child, asks for a paper, and blocks an account", async ({ page }) => {
  await openScene(page, "A normal school day");
  await switchTo(page, "Rashed Mahmud");
  await expect(heading(page, "3 applications to decide")).toBeVisible();
  await main(page).getByRole("article", { name: "Nishat Tasnim, Class 5" }).getByRole("button", { name: "Accept" }).click();
  await expect(heading(page, "2 applications to decide")).toBeVisible();
  await click(page, "Ask for the last report card");
  await expect(main(page).getByText("Shahidul Kabir was asked for the last report card.")).toBeVisible();
  await main(page).getByRole("article", { name: "Purnima Tripura, Class 1" }).getByRole("button", { name: "Refuse" }).click();
  await main(page).getByLabel("Why is the application refused?").fill("The family moves in May.");
  await click(page, "Refuse with this reason");
  await click(page, "Undo the decision for Purnima Tripura");
  await page.getByRole("link", { name: "Accounts" }).click();
  await main(page).getByLabel("Search by name, class or username").fill("nishat");
  await expect(heading(page, "1 account")).toBeVisible();
  await main(page).getByLabel("Search by name, class or username").fill("salma");
  await click(page, "Block Salma Khatun");
  await expect(main(page).getByText("Blocked", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Account of Rashed Mahmud" }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await page.getByRole("radio", { name: "Salma Khatun" }).check();
  await expect(page.getByText("This account is blocked. Please ask the school office.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeDisabled();
});

test("the year can be printed, with nothing else on the paper", async ({ page }) => {
  await page.addInitScript(() => { window.print = () => undefined; });
  await openScene(page, "A normal school day");
  await page.goto("/student/calendar");
  await click(page, "Save as PDF");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("heading", { name: "Digital School, Class 5, 2027" })).toBeVisible();
  await expect(main(page)).toBeHidden();
  await expect(page.locator(".print-sheet").getByText("Prototype", { exact: true })).toBeVisible();
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(page.locator(".print-sheet")).toHaveCount(0);
});

test("on every day there is something to see: earlier tests, papers, results and closures", async ({ page }) => {
  await openScene(page, "A normal school day");
  for (const [route, title] of [
    ["/teacher/questions", "Question bank: Fractions"], ["/teacher/marking", "Earlier tests"], ["/teacher/catch-up", "Lessons with a new date"],
    ["/exams/paper", "Earlier papers"], ["/exams/results", "Published results"], ["/office/closure", "Earlier closures"],
    ["/office", "Decided"], ["/exams", "Decided"], ["/student/results", "Earlier tests"], ["/guardian/results", "Upcoming tests"],
  ] as const) {
    await page.goto(route);
    await expect(main(page).getByRole("region", { name: title }).getByRole(route === "/exams/results" || route.startsWith("/teacher/m") || route === "/teacher/questions" ? "group" : "listitem").first(), route).toBeVisible();
  }
});
