import type { Page } from "@playwright/test";
import { screens } from "@/lib/routes";
import { slotKey, STORY_CLASS } from "@/lib/story/classes";
import type { StoryState } from "@/lib/story/store";
import { expect, openScene, setStory, test } from "./helpers";

/** Small phone, phones, small and large tablets, laptops, desktop and a very wide monitor. */
const widths = [320, 360, 390, 430, 600, 768, 820, 1024, 1280, 1536, 1920, 2560];
const DESK = 900;
const LAPTOP = 1024;
const PAGE = 1440;
const SIDE_BAR = 216;

/** What is wrong with the page at this width, in words. */
const problems = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    const wide = document.documentElement.scrollWidth;
    if (wide > window.innerWidth) found.push(`the page is ${wide} px wide`);
    for (const el of document.querySelectorAll<HTMLElement>("header *, main *, nav *")) {
      const box = el.getBoundingClientRect();
      if (box.width === 0 || getComputedStyle(el).position === "absolute" || el.closest(".sr-only")) continue;
      // A wide table scrolls inside its own frame.
      if (el.closest("table")?.parentElement?.matches(".overflow-x-auto")) continue;
      if (box.right > window.innerWidth + 1 || box.left < -1) found.push(`outside: ${el.tagName} ${el.textContent?.slice(0, 40)}`);
      if (el.matches("button, a, p, h1, h2, h3") && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && getComputedStyle(el).display !== "inline") {
        found.push(`cut: ${el.tagName} ${el.textContent?.slice(0, 40)}`);
      }
    }
    return found;
  });

const moments: [string, string, Partial<StoryState>][] = [
  ["the test", "Take the test", { examStatus: "inProgress", internetOn: true, now: "2027-04-22T10:30" }],
  ["the test rules in Bangla", "Take the test", { language: "bn" }],
  ["the results in English", "Mark and publish", { marksStatus: "published" }],
  ["the live class in English", "A normal school day", { mathsClass: "live", now: "2027-04-12T09:45" }],
  ["the closure in Bangla", "A sudden closure", { closureStatus: "published", planVersion: "v3", language: "bn" }],
  ["before the plan", "Plan the year", {}],
];
for (const [name, scene, change] of moments) {
  for (const person of ["student", "guardian"] as const) {
    test(`${person} screens fit and fill every width: ${name}`, async ({ page }) => {
      await openScene(page, scene);
      await setStory(page, change);
      if (change.examStatus === "inProgress" && person === "guardian") return;
      const questions = change.examStatus === "inProgress" ? ["1", "2", "4", "6", "7", "end"].map((q) => `/student/exam?q=${q}`) : [];
      const lessons = person === "student" ? [...questions, "/student/lessons?subject=bgs&unit=Work+and+economy", "/student/lesson?id=L0316"] : [];
      for (const route of screens[person].map((s) => s.path).concat(lessons)) {
        await page.goto(route);
        await expect(page.locator("main time")).toBeVisible();
        for (const width of widths) {
          await page.setViewportSize({ width, height: 900 });
          expect(await problems(page), `${route} at ${width}`).toEqual([]);
          // The content uses the whole width, up to the widest page.
          const content = await page.locator("main > div").boundingBox();
          const room = width < LAPTOP ? width : Math.min(PAGE, width - SIDE_BAR);
          expect(Math.round(content?.width ?? 0), `${route} at ${width}`).toBe(room);
          await expect(page.getByRole("navigation")).toHaveCount(1);
        }
      }
    });
  }
}

/** The Mathematics lesson of 12 April was not finished. */
const unfinished: Partial<StoryState> = { mathsClass: "done", now: "2027-04-12T10:25", classLog: { [slotKey(STORY_CLASS)]: { status: "done", outcome: "partlyDone" } } };

/** Teacher, office and exam screens, in the states that matter. */
const desk: [string, string, Partial<StoryState>, string[]][] = [
  ["the official files", "Plan the year", { uploadedFiles: ["A very long file name without any spaces_".replaceAll(" ", "_").repeat(3)] }, ["/office/sources", "/office/extraction", "/office/extraction?line=x3", "/office/plan"]],
  ["the calendar and the draft plan", "Plan the year", { extractionApproved: true, calendarApproved: true, planStatus: "draft" }, ["/office/calendar", "/office/plan", "/office/plan?class=c9"]],
  ["the routine", "Plan the year", {}, ["/office/routine", "/office/routine?class=c10", "/office/routine?teacher=t01"]],
  ["the live class", "A normal school day", { mathsClass: "live", handUp: true, now: "2027-04-12T09:45" }, ["/teacher", "/teacher/class"]],
  ["the absence", "The teacher is sick", {}, ["/teacher", "/teacher/absence"]],
  ["the reported absence", "The teacher is sick", { absenceReported: true, catchupStatus: "needsChoice" }, ["/teacher/absence", "/office/progress?cell=c5-maths"]],
  ["the choice", "Three lessons left, one period", {}, ["/teacher", "/teacher/catch-up", "/office"]],
  ["the approval", "Three lessons left, one period", { catchupStatus: "waitingApproval", catchupChoice: "B" }, ["/teacher/catch-up", "/office"]],
  ["the questions", "Prepare the test", {}, ["/teacher", "/teacher/questions", "/teacher/questions?question=d2", "/exams"]],
  ["the paper", "Prepare the test", { questionsApproved: true, paperStatus: "waitingApproval" }, ["/teacher/questions", "/exams", "/exams/paper"]],
  ["the marking", "Mark and publish", {}, ["/teacher", "/teacher/marking", "/teacher/marking?answer=m4", "/exams/results"]],
  ["the results", "Mark and publish", { marksStatus: "waitingApproval" }, ["/teacher/marking", "/exams/results"]],
  ["the re-marking", "Mark and publish", { marksStatus: "published", remarkRequest: { questionId: "q8a", reason: "The drawing was explained well." } }, ["/exams", "/exams/results"]],
  ["the new dates", "Three lessons left, one period", { catchupStatus: "approved", catchupChoice: "A", planVersion: "v2" }, ["/teacher", "/teacher/calendar"]],
  ["the closure notice", "A sudden closure", {}, ["/office/closure", "/office"]],
  ["the draft after the closure", "A sudden closure", { closureStatus: "draft" }, ["/office/closure", "/office/calendar"]],
  ["the published closure", "A sudden closure", { closureStatus: "published", planVersion: "v3" }, ["/office/closure", "/office/progress", "/office/calendar", "/office/plan", "/teacher", "/teacher/calendar"]],
  ["the plans of other classes", "A normal school day", {}, ["/office/plan?class=c1", "/office/plan?class=c10&group=Business", "/office/calendar", "/teacher/calendar"]],
  ["the missed lessons and the request", "A normal school day", unfinished, ["/office/missed", "/teacher/catch-up", "/teacher/class"]],
  ["the make-up tests", "Three lessons left, one period", {}, ["/exams/make-up", "/exams/results", "/exams/paper"]],
  ["the question bank and earlier closures", "A normal school day", {}, ["/teacher/questions", "/teacher/marking", "/office/closure", "/office", "/exams"]],
  ["the school office and the focal person", "A normal school day", {}, ["/admin", "/admin/accounts", "/safety"]],
];
for (const [name, scene, change, routes] of desk) {
  test(`teacher and office screens fit every width: ${name}`, async ({ page }) => {
    await openScene(page, scene);
    await setStory(page, change);
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator("main time")).toBeVisible();
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        expect(await problems(page), `${route} at ${width}`).toEqual([]);
        const content = await page.locator("main").boundingBox();
        const room = width < DESK ? width : Math.min(PAGE, width - SIDE_BAR);
        expect(Math.round(content?.width ?? 0), `${route} at ${width}`).toBe(room);
      }
    }
  });
}

/** Forms that open with a button. */
const forms: [string, string, string, string, RegExp][] = [
  ["the teacher's own plan", "Three lessons left, one period", "/teacher/catch-up", "main", /^Choose my own dates/],
  ["a new date for a lesson", "A normal school day", "/office/plan", "main", /^Move Mixed numbers/],
  ["a new date for a lesson of a group", "A normal school day", "/office/plan?class=c9&group=Business", "main", /^Move Exponents and logs: lesson 7/],
  ["the attendance", "A normal school day", "/teacher/class", "main", /^Correct attendance/],
  ["a refused application", "A normal school day", "/admin", "article", /^Refuse/],
  ["a report of a concern", "A normal school day", "/student/class", "main", /^Report a concern/],
];
for (const [name, scene, route, place, button] of forms) {
  test(`a form fits every width: ${name}`, async ({ page }) => {
    await openScene(page, scene);
    if (route.endsWith("/class")) await setStory(page, { mathsClass: "live", now: "2027-04-12T09:45" });
    await page.goto(route);
    await page.locator(place).first().getByRole("button", { name: button }).click();
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      expect(await problems(page), `${width}`).toEqual([]);
      const dialog = page.getByRole("dialog");
      if (await dialog.count()) {
        const box = await dialog.boundingBox();
        expect(box && box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= 900, `${width}`).toBe(true);
      }
    }
  });
}

test("classes and homework are side by side from tablet width, and below each other on a phone", async ({ page }) => {
  await openScene(page, "A normal school day");
  const top = async (name: string) => (await page.getByRole("heading", { name, exact: true }).boundingBox())?.y ?? 0;
  for (const [width, beside] of [[390, false], [768, true], [1280, true]] as const) {
    await page.setViewportSize({ width, height: 900 });
    expect(Math.abs((await top("Homework")) - (await top("Classes today"))) < 5, `${width}`).toBe(beside);
  }
});
