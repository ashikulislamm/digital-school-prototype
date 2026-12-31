import type { Page } from "@playwright/test";
import { story } from "@/lib/data";
import { screens } from "@/lib/routes";
import type { StoryState } from "@/lib/story/store";
import { expect, openPanel, openScene, panel, path, setStory, test } from "./helpers";

/** What a screen reader, a keyboard or a person with low vision would stumble over, in words. */
const barriers = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    const words = (el: Element) => `${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 40)}"`;
    const seen = (el: Element) => el.checkVisibility({ visibilityProperty: true }) && !el.closest(".sr-only");

    const levels = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].filter((h) => h.checkVisibility());
    if (levels.filter((h) => h.tagName === "H1").length !== 1) found.push("there is not exactly one h1");
    levels.reduce((before, h) => {
      const level = Number(h.tagName[1]);
      if (level > before + 1) found.push(`a heading level is skipped before ${words(h)}`);
      return level;
    }, 0);

    const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
    for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) found.push(`the id ${id} is used twice`);
    const pointed = (el: Element, name: string) => (el.getAttribute(name) ?? "").split(/\s+/).filter(Boolean);
    for (const name of ["aria-labelledby", "aria-describedby"]) {
      for (const el of document.querySelectorAll(`[${name}]`)) {
        for (const id of pointed(el, name)) if (!document.getElementById(id)) found.push(`${name} points to ${id}, which is missing`);
      }
    }

    for (const el of document.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, [role=slider], [role=switch]")) {
      if (!el.checkVisibility()) continue;
      const name = el.getAttribute("aria-label")
        ?? (pointed(el, "aria-labelledby").map((id) => document.getElementById(id)?.textContent).join(" ")
        || [...((el as HTMLInputElement).labels ?? [])].map((l) => l.textContent).join(" ")
        || (el.matches("a, button") ? el.textContent : ""));
      if (!name?.trim()) found.push(`no name: ${el.outerHTML.slice(0, 120)}`);
    }
    for (const el of document.querySelectorAll("img:not([alt]), svg:not([aria-hidden]):not([aria-label]):not([role]):not([aria-labelledby])")) {
      if (!el.closest("[aria-hidden]")) found.push(`a picture has no text: ${el.outerHTML.slice(0, 80)}`);
    }

    // Fingers: 48 px on student and guardian screens. Links inside a sentence are allowed to be smaller.
    if (/^\/(student|guardian)/.test(location.pathname)) {
      for (const el of document.querySelectorAll<HTMLElement>("main a[href], main button, main input, main select, main textarea, nav a")) {
        if (!seen(el) || getComputedStyle(el).display === "inline") continue;
        const box = (el.matches("[type=radio], [type=checkbox]") ? el.closest("label") ?? el : el).getBoundingClientRect();
        if (box.height < 47.5 || box.width < 43.5) found.push(`${Math.round(box.width)} by ${Math.round(box.height)} px: ${words(el)} ${el.getAttribute("aria-label") ?? ""}`);
      }
    }

    const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (color: string) => {
      if (!pen) return [0, 0, 0, 1];
      pen.clearRect(0, 0, 1, 1);
      pen.fillStyle = color;
      pen.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0, a = 0] = pen.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    };
    const light = (color: string) => {
      const [r = 0, g = 0, b = 0] = rgb(color).slice(0, 3).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const behind = (el: Element | null): string => {
      for (let at = el; at; at = at.parentElement) {
        const color = getComputedStyle(at).backgroundColor;
        if ((rgb(color)[3] ?? 0) > 0.99) return color;
      }
      return "white";
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const weak = new Set<string>();
    while (walker.nextNode()) {
      const el = walker.currentNode.parentElement;
      if (!el || !walker.currentNode.textContent?.trim() || el.matches("script, style, option, svg *") || !seen(el) || el.closest(":disabled")) continue;
      const [a, b] = [light(getComputedStyle(el).color), light(behind(el))].sort((x, y) => y - x) as [number, number];
      const ratio = (a + 0.05) / (b + 0.05);
      if (ratio < 4.5) weak.add(`contrast ${ratio.toFixed(1)}: ${words(el)}`);
    }
    return [...new Set(found), ...weak];
  });

const routes = Object.values(screens).flat().map((s) => s.path);
for (const scene of story.scenes) {
  test(`every screen can be read and used by everyone: scene ${scene.number}`, async ({ page }) => {
    test.setTimeout(60_000);
    await openScene(page, scene.title);
    const all: Record<string, string[]> = {};
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator("main time")).toBeVisible();
      const found = await barriers(page);
      if (found.length) all[route] = found;
    }
    expect(all).toEqual({});
  });
}

const states: [string, string, Partial<StoryState>, string[]][] = [
  ["a live class", "A normal school day", { mathsClass: "live", handUp: true, now: "2027-04-12T09:45" }, ["/student/class", "/teacher/class", "/student/lesson?id=L0316"]],
  ["a running test", "Take the test", { examStatus: "inProgress", internetOn: false, now: "2027-04-22T10:30" }, ["1", "2", "4", "6", "end"].map((q) => `/student/exam?q=${q}`)],
  ["published results in Bangla", "Mark and publish", { marksStatus: "published", language: "bn" }, ["/student/results", "/guardian/results", "/student", "/guardian/messages"]],
  ["a draft plan", "Plan the year", { extractionApproved: true, calendarApproved: true, planStatus: "draft" }, ["/office/plan", "/office/calendar"]],
  ["the plans of other classes", "A normal school day", {}, ["/office/plan?class=c4", "/office/plan?class=c10&group=Business"]],
  ["a draft after the closure", "A sudden closure", { closureStatus: "draft" }, ["/office/closure"]],
  ["a lesson that was not finished", "A normal school day", { mathsClass: "done", now: "2027-04-12T10:25", classLog: { "2027-04-12-c5-2": { status: "done", outcome: "partlyDone" } } }, ["/teacher/catch-up", "/teacher/class", "/office/missed", "/office/progress"]],
  ["a published closure", "A sudden closure", { closureStatus: "published", planVersion: "v3", language: "bn" }, ["/office/closure", "/student", "/student/calendar", "/guardian/calendar", "/teacher", "/teacher/calendar", "/office/progress"]],
];
for (const [name, scene, change, list] of states) {
  test(`every screen can be read and used by everyone: ${name}`, async ({ page }) => {
    await openScene(page, scene);
    const all: Record<string, string[]> = {};
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 850 });
      for (const route of list) {
        await setStory(page, change);
        await page.goto(route);
        await expect(page.locator("main time")).toBeVisible();
        const found = await barriers(page);
        if (found.length) all[`${route} at ${width}`] = found;
      }
    }
    expect(all).toEqual({});
  });
}

/** Presses Tab through the whole page. Every stop must be visible and have a focus ring. */
async function tabThrough(page: Page) {
  const bad: string[] = [];
  let stops = 0;
  for (let i = 0; i < 160; i++) {
    await page.keyboard.press("Tab");
    const at = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const first = !el.dataset.tabbed;
      el.dataset.tabbed = "yes";
      const ringed = [el, el.closest("label"), el.nextElementSibling].some((x) => {
        const style = x && getComputedStyle(x);
        return style && style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2;
      });
      const box = (el.closest("label") ?? el).getBoundingClientRect();
      const shown = box.width > 1 && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
      return { first, name: `${el.tagName} ${el.getAttribute("aria-label") ?? el.textContent?.slice(0, 40)}`, ringed, shown };
    });
    if (!at || !at.first) break;
    stops++;
    if (!at.ringed) bad.push(`no ring: ${at.name}`);
    if (!at.shown) bad.push(`not on screen: ${at.name}`);
  }
  return { stops, bad };
}
for (const [person, scene] of [["student", "A normal school day"], ["guardian", "Mark and publish"], ["teacher", "Three lessons left, one period"], ["coordinator", "A sudden closure"], ["examController", "Mark and publish"], ["admin", "A normal school day"], ["safeguarding", "A normal school day"]] as const) {
  test(`every Tab stop is visible: ${person}`, async ({ page }) => {
    test.setTimeout(60_000);
    await openScene(page, scene);
    const all: Record<string, string[]> = {};
    for (const { path: route } of screens[person]) {
      await page.goto(route);
      await expect(page.locator("main time")).toBeVisible();
      const { stops, bad } = await tabThrough(page);
      expect(stops, route).toBeGreaterThan(2);
      if (bad.length) all[route] = bad;
    }
    expect(all).toEqual({});
  });
}

test("the presenter panel works with the keyboard alone", async ({ page }) => {
  await openScene(page, "A normal school day");
  const join = page.getByRole("button", { name: "Join class" }).first();
  await join.focus();
  await page.keyboard.press("h");
  await expect(panel(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(join).toBeFocused();
  await page.keyboard.press("h");
  await panel(page).getByRole("button", { name: "Next scene" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(path("/teacher/absence"));
});

test("nothing moves when the device asks for reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openScene(page, "A sudden closure");
  for (const route of ["/student/calendar", "/office/plan", "/office/closure"]) {
    await page.goto(route);
    await expect(page.locator("main time")).toBeVisible();
    await openPanel(page);
    const moving = await page.evaluate(() => [...document.querySelectorAll("*")].filter((el) => {
      const style = getComputedStyle(el);
      return style.animationName !== "none" || (style.transitionProperty !== "none" && !/^(0s(, )?)+$/.test(style.transitionDuration));
    }).length);
    expect(moving, route).toBe(0);
    await page.keyboard.press("Escape");
  }
});
