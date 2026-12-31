import { personas, story } from "@/lib/data";
import { screens } from "@/lib/routes";
import { clock, expect, openPanel, openScene, pageWidth, panel, path, test } from "./helpers";

for (const scene of story.scenes) {
  test(`day ${scene.number} opens from the presenter panel`, async ({ page }) => {
    await page.goto("/");
    await openPanel(page);
    await panel(page).getByRole("button", { name: scene.title }).click();
    await expect(page).toHaveURL(path(scene.startRoute));
    await expect(page.locator("main time")).toHaveText(clock(scene.now));
    await openPanel(page);
    await expect(panel(page).locator("[aria-current=step]")).toContainText(scene.title);
    const person = personas.find((p) => p.id === scene.startAs);
    await expect(panel(page).locator("[aria-current=true]")).toContainText(person?.name ?? "?");
  });
}

test("next scene, people and start again", async ({ page }) => {
  await openScene(page, "A normal school day");
  await expect(page).toHaveURL(path("/student"));
  await openPanel(page);
  await panel(page).getByRole("button", { name: "Next scene" }).click();
  await expect(page).toHaveURL(path("/teacher/absence"));
  for (const person of personas) {
    await openPanel(page);
    await panel(page).getByRole("button", { name: person.name }).click();
    await expect(page).toHaveURL(path(person.home));
    await expect(page.locator("main time")).toHaveText(clock("2027-04-15T07:20"));
  }
  await page.goBack();
  await openPanel(page);
  await expect(panel(page).locator("[aria-current=true]")).toContainText(personas.at(-2)?.name ?? "?");
  await panel(page).getByRole("button", { name: "Start again" }).click();
  await expect(page).toHaveURL(path("/"));
  await openPanel(page);
  await expect(panel(page).locator("time")).toHaveText(clock("2027-04-12T09:40"));
});

for (const [person, list] of Object.entries(screens)) {
  test(`${person} screens show their titles and fit 360 px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    for (const screen of list) {
      await page.goto(screen.path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(screen.title);
      await expect(page.locator("header").getByText("Prototype", { exact: true })).toBeVisible();
      expect(await pageWidth(page), screen.path).toBeLessThanOrEqual(360);
    }
  });
}

test("the story and language survive a reload", async ({ page }) => {
  await openScene(page, "A normal school day");
  await page.locator("header").getByRole("button", { name: "বাংলা" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("আজ");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("আজ");
  await expect(page.locator("main time")).toHaveText("সোমবার ১২ এপ্রিল, ০৯:৪০");
});

test("damaged or blocked storage does not break the demo", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("digital-school-demo", "{broken"));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }));
  await openScene(page, "Take the test");
  await expect(page.locator("main time")).toHaveText(clock("2027-04-22T10:28"));
});

test("only the H key opens the presenter panel, and the internet comes back by itself", async ({ page }) => {
  await openScene(page, "Take the test");
  await expect(panel(page)).toBeHidden();
  await expect(page.locator("body")).not.toContainText(/demo|scene|presenter/i);
  await openPanel(page);
  await page.keyboard.press("h");
  await expect(panel(page)).toBeHidden();
  await openPanel(page);
  const internet = panel(page).getByRole("switch", { name: "Internet" });
  await internet.click();
  await expect(internet).toHaveAttribute("aria-checked", "false");
  await expect(internet).toHaveAttribute("aria-checked", "true", { timeout: 8000 });
  await panel(page).getByRole("button", { name: "Fill in Tuli's answers" }).click();
  await expect(page.getByText("Tuli's answers are filled in", { exact: true }).first()).toBeVisible();
});

test("each person signs in with an account that is filled in, and nothing can be typed", async ({ page }) => {
  for (const person of personas) {
    await page.goto("/");
    await page.getByRole("radio", { name: person.name }).check();
    await expect(page.getByLabel("User name")).toHaveValue(person.username);
    await expect(page.getByLabel("User name")).not.toBeEditable();
    await expect(page.getByLabel("Password", { exact: true })).not.toBeEditable();
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(path(person.home));
  }
});

for (const scene of story.scenes) {
  test(`no screen has words of the demo, or a button to another day: day ${scene.number}`, async ({ page }) => {
    await openScene(page, scene.title);
    for (const { path: route } of Object.values(screens).flat()) {
      await page.goto(route);
      await expect(page.locator("main time")).toBeVisible();
      await expect(page.locator("body"), `${route}, day ${scene.number}`).not.toContainText(/\bdemo\b|\bscene\b|\bstory\b|lorem|coming soon/i, { timeout: 1000 });
    }
  });
}

test("the desk menu works on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/office");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("menuitem", { name: "Progress" }).click();
  await expect(page).toHaveURL(path("/office/progress"));
});
