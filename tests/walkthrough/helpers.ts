import { expect, test as base, type Page } from "@playwright/test";
import { personas } from "@/lib/data";
import { dateOf, timeOf } from "@/lib/story/clock";
import type { StoryState } from "@/lib/story/store";
import { formatDate } from "@/lib/text/dates";

/** Every test also fails on a console error or a request to another site. */
export const test = base.extend<{ clean: void }>({
  clean: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
      page.on("pageerror", (e) => problems.push(e.message));
      page.on("request", (r) => !/^(http:\/\/127\.0\.0\.1:4173\/|data:|blob:)/.test(r.url()) && problems.push(r.url()));
      await use();
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

export const path = (route: string) => new RegExp(`127\\.0\\.0\\.1:4173${route === "/" ? "/" : `${route}/?`}$`);
export const panel = (page: Page) => page.getByRole("dialog", { name: "Presenter panel" });
/** Opens a day of the story with the presenter panel, from the sign-in page. */
export async function openScene(page: Page, title: string) {
  await page.goto("/");
  await openPanel(page);
  await panel(page).getByRole("button", { name: title }).click();
  await expect(page).not.toHaveURL(path("/"));
}
/** Sets story flags for steps whose own screens come in a later phase. */
export async function setStory(page: Page, values: Partial<StoryState>) {
  await page.evaluate((change) => {
    const key = "digital-school-demo";
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    localStorage.setItem(key, JSON.stringify({ ...saved, state: { ...saved.state, ...change } }));
  }, values);
}
/** Waits for the new person's home, because two people can have a link with the same name. */
export const switchTo = async (page: Page, name: string) => {
  await openPanel(page);
  await panel(page).getByRole("button", { name }).click();
  await expect(page).toHaveURL(path(personas.find((p) => p.name === name)?.home ?? "/"));
};
/** The H key. A text field that has the focus would take the letter. */
export async function openPanel(page: Page) {
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("h");
  await expect(panel(page)).toBeVisible();
}
export const clock = (now: string) => `${formatDate(dateOf(now))}, ${timeOf(now)}`;
export const pageWidth = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth);
