import type { Page } from "@playwright/test";
import { story } from "@/lib/data";
import { screens } from "@/lib/routes";
import type { StoryState } from "@/lib/story/store";
import { expect, openScene, pageWidth, path, setStory, test } from "./helpers";

const main = (page: Page) => page.locator("main");
const day = (page: Page, name: RegExp) => main(page).getByRole("table").getByRole("button", { name });
const published: Partial<StoryState> = { closureStatus: "published", planVersion: "v3" };

test("Tuli browses the year by pointer, keyboard and filter", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openScene(page, "A normal school day");
  await page.getByRole("link", { name: "Calendar" }).click();
  await expect(main(page).getByRole("heading", { name: "Monday 12 April" })).toBeVisible();
  await day(page, /^Wednesday 14 April\. Bengali New Year/).click();
  await expect(main(page).getByRole("heading", { name: "Wednesday 14 April" })).toBeVisible();
  await expect(main(page).getByText("No classes on this day.")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(day(page, /^Thursday 15 April/)).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect(main(page).getByRole("heading", { name: "May 2027" })).toBeVisible();
  await expect(day(page, /^Saturday 15 May/)).toBeFocused();
  await main(page).getByRole("button", { name: "Previous month" }).click();

  await main(page).getByRole("button", { name: "Tests", exact: true }).click();
  await expect(main(page).getByRole("heading", { name: "Tests in April 2027" })).toBeVisible();
  await main(page).getByRole("button", { name: /^Fractions: topic test/ }).click();
  await expect(main(page).getByRole("heading", { name: "Tuesday 20 April" })).toBeVisible();
  await main(page).getByRole("link", { name: "Fractions: topic test" }).click();
  await expect(main(page).getByText("This test is on Tuesday 20 April at 11:40.")).toBeVisible();
  await page.goBack();
  await expect(main(page).getByRole("heading", { name: "Tuesday 20 April" })).toBeVisible();

  await page.goto("/student/calendar?date=2027-08-26");
  await main(page).getByRole("button", { name: "Holidays" }).click();
  await expect(main(page).getByText("Date may change").first()).toBeVisible();
  for (const [date, disabled] of [["2027-01-05", "Previous month"], ["2027-12-05", "Next month"]] as const) {
    await page.goto(`/student/calendar?date=${date}`);
    await expect(main(page).getByRole("button", { name: disabled })).toBeDisabled();
  }
});

test("the year on Today opens a day in the calendar", async ({ page }) => {
  await openScene(page, "A normal school day");
  await page.getByRole("slider", { name: "School year 2027" }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/calendar\/?\?date=2027-04-13$/);
  await expect(main(page).getByRole("heading", { name: "Tuesday 13 April" })).toBeVisible();
});

for (const [device, width] of [["phone", 390], ["laptop", 1280]] as const) {
  test(`lessons open by subject and topic on a ${device}, and back returns to the same place`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await openScene(page, "A normal school day");
    await page.getByRole("link", { name: "Lessons" }).click();
    const topic = (name: RegExp) => main(page).getByRole("button", { name });
    await expect(main(page).getByRole("button", { name: /done$/ }).filter({ visible: true }).first()).toBeVisible();
    await topic(/^Mathematics/).click();
    await topic(/^Fractions/).click();
    await expect(main(page).getByText("Watch recording").filter({ visible: true })).toHaveCount(6);
    // A second click closes a subject on a phone. Beside the list it stays open.
    await topic(/^Mathematics/).click();
    await expect(topic(/^Fractions/)).toHaveCount(device === "phone" ? 0 : 1);
    if (device === "phone") {
      await topic(/^Mathematics/).click();
      await topic(/^Fractions/).click();
    }
    await main(page).getByRole("link", { name: "Comparing fractions" }).click();
    await expect(main(page).getByRole("button", { name: "Play" })).toBeVisible();
    await page.goBack();
    await expect(main(page).getByRole("link", { name: "Comparing fractions" })).toBeVisible();
    await page.goto("/student/lesson");
    await main(page).getByRole("link", { name: "Go to Lessons" }).click();
    await expect(page).toHaveURL(path("/student/lessons"));
  });
}

test("a class that is not held gets its new date after plan A", async ({ page }) => {
  await openScene(page, "The teacher is sick");
  await setStory(page, { absenceReported: true, catchupStatus: "needsChoice" });
  await page.goto("/student");
  const maths = main(page).getByRole("listitem").filter({ hasText: "Mixed numbers" });
  await expect(maths.getByText("Not held")).toBeVisible();
  await expect(maths.getByText("The new time will show here.")).toBeVisible();

  await openScene(page, "Three lessons left, one period");
  await setStory(page, { catchupStatus: "approved", catchupChoice: "A", planVersion: "v2" });
  for (const person of ["student", "guardian"]) {
    await page.goto(`/${person}`);
    await expect(main(page).getByText("The Fractions test has moved")).toBeVisible();
    await expect(main(page).getByText("It is now on Thursday 22 April at 10:30.")).toBeVisible();
    await expect(main(page).getByText("Moved here from 15 April")).toBeVisible();
    await expect(main(page).locator("del")).toHaveText("15 April");
  }
  await page.goto("/student/calendar?date=2027-04-15");
  await expect(main(page).getByText("Now on Monday 19 April at 09:45")).toBeVisible();
  await page.goto("/guardian/messages");
  await expect(main(page).getByText("Tuli's Fractions test has moved to Thu 22 April, 10:30.")).toBeVisible();
});

test("the closure shows for Tuli and Salma, in both languages", async ({ page }) => {
  await openScene(page, "A sudden closure");
  await page.goto("/student");
  await expect(main(page).getByText("No school on 28 and 29 April")).toHaveCount(0);
  await setStory(page, published);
  await page.goto("/student");
  await main(page).getByRole("link", { name: "See the calendar" }).click();
  await expect(main(page).getByRole("heading", { name: "Wednesday 28 April" })).toBeVisible();
  await expect(main(page).getByText("School closed").last()).toBeVisible();
  await page.goto("/guardian/messages");
  await expect(main(page).getByText(/classes are closed on Wed 28 and Thu 29 April/)).toBeVisible();
  await page.locator("header").getByRole("button", { name: "বাংলা" }).click();
  await expect(main(page).getByText(/২৮ ও ২৯ এপ্রিল \(বুধ ও বৃহস্পতি\) ক্লাস বন্ধ/)).toBeVisible();
});

test("Salma answers the two permissions separately", async ({ page }) => {
  await openScene(page, "A normal school day");
  await page.goto("/guardian/messages");
  await expect(main(page).getByText("No messages yet.")).toBeVisible();
  await page.getByRole("link", { name: "Today" }).click();
  await main(page).getByRole("link", { name: "Answer now" }).click();
  const part = (name: string) => main(page).getByRole("region", { name });
  await part("Open an account for Tuli").getByRole("button", { name: "Give permission", exact: true }).click();
  await expect(part("Open an account for Tuli").getByText("You gave permission.")).toBeVisible();
  await expect(part("Tuli can join recorded classes").getByRole("status")).toHaveText("");
  await part("Tuli can join recorded classes").getByRole("button", { name: "Do not give permission" }).click();
  await expect(main(page).getByText("Tuli can still join. She can also watch recordings later.")).toBeVisible();
  await page.getByRole("link", { name: "Today" }).click();
  await expect(main(page).getByRole("link", { name: "See your permissions" })).toBeVisible();
});

test("screens say what is missing before the plan is published", async ({ page }) => {
  await openScene(page, "Plan the year");
  for (const route of ["/student", "/student/calendar", "/student/lessons", "/student/lesson?id=L0320", "/guardian", "/guardian/calendar"]) {
    await page.goto(route);
    await expect(main(page).getByRole("heading", { name: "The year plan is not published yet" })).toBeVisible();
  }
  await setStory(page, { planStatus: "published", extractionApproved: true });
  await page.goto("/student");
  await expect(main(page).getByText("Next class: Arts, Sunday 3 January at 09:00")).toBeVisible();
  await page.goto("/student/class");
  await expect(main(page).getByRole("heading", { name: "No class is open now" })).toBeVisible();
});

/** Text in Latin letters that is not marked as English. */
const untranslated = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    const check = (element: Element, text: string | null) => {
      if (text && /[A-Za-z]{2,}/.test(text) && element.closest("[lang]")?.getAttribute("lang") === "bn") found.push(text);
    };
    for (const root of document.querySelectorAll("body [lang=bn]")) {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) if (walk.currentNode.parentElement) check(walk.currentNode.parentElement, walk.currentNode.nodeValue);
      for (const el of root.querySelectorAll("*")) for (const name of ["aria-label", "aria-valuetext", "abbr"]) check(el, el.getAttribute(name));
    }
    return [...new Set(found)];
  });

const moments: [string, string, Partial<StoryState>][] = [
  ...story.scenes.map((s): [string, string, Partial<StoryState>] => [`scene ${s.number}`, s.title, {}]),
  ["the live class", "A normal school day", { mathsClass: "live", now: "2027-04-12T09:45" }],
  ["the test", "Take the test", { examStatus: "inProgress", examAnswers: { q3a: "15" } }],
  ["the results", "Mark and publish", { marksStatus: "published" }],
  ["the re-marking request", "Mark and publish", { marksStatus: "published", remarkRequest: { questionId: "q8a", reason: "?" } }],
  ["the moved test", "Three lessons left, one period", { catchupStatus: "approved", catchupChoice: "A", planVersion: "v2" }],
  ["the closure", "A sudden closure", published],
];
for (const [name, scene, change] of moments) {
  test(`${name} is complete in Bangla and fits 360 px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await openScene(page, scene);
    await setStory(page, { ...change, language: "bn" });
    const lessons = ["/student/lessons?subject=maths&unit=Fractions", "/student/lesson?id=L0320", "/student/exam?q=5", "/student/exam?q=7", "/student/exam?q=end"];
    for (const route of [...screens.student, ...screens.guardian].map((s) => s.path).concat(lessons)) {
      await page.goto(route);
      await expect(page.locator("main time")).toBeVisible();
      expect(await untranslated(page), route).toEqual([]);
      expect(await pageWidth(page), route).toBeLessThanOrEqual(360);
    }
  });
}
