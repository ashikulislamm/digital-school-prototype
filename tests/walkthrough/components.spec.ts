import { expect, pageWidth, test } from "./helpers";

test("the ribbon on the sign-in page works with the keyboard", async ({ page }) => {
  await page.goto("/");
  const ribbon = page.getByRole("slider", { name: "School year 2027" });
  await expect(ribbon.locator("svg:visible rect[data-type]")).toHaveCount(365);
  await expect(ribbon.getByText("Today, 12 April")).toBeVisible();
  const day = (text: string) => expect(ribbon).toHaveAttribute("aria-valuetext", text);
  await ribbon.focus();
  await day("Monday 12 April. School day");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await day("Wednesday 14 April. Bengali New Year");
  await expect(page.getByText("Bengali New Year")).toBeVisible();
  await page.keyboard.press("Home");
  await day("Friday 1 January. Weekly holiday");
  await page.keyboard.press("PageDown");
  await day("Monday 1 February. School day");
  await page.keyboard.press("End");
  await day("Friday 31 December. Weekly holiday");
  await page.keyboard.press("ArrowUp");
  await day("Tuesday 30 November. Annual exam");
});

test("pointing at the ribbon shows the day", async ({ page }) => {
  await page.goto("/");
  const strip = page.getByRole("slider").locator("svg:visible");
  const box = await strip.boundingBox();
  if (!box) throw new Error("The ribbon is not visible");
  // Day 175 is 24 June, the first day of the half-yearly exam.
  await page.mouse.move(box.x + (box.width * 174.5) / 365, box.y + box.height - 4);
  await expect(page.getByText("Thursday 24 June")).toBeVisible();
  await expect(page.getByText("Half-yearly exam")).toBeVisible();
});

test("the ribbon has twelve rows on a phone, and a tap shows the day", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/student/calendar");
  const rows = page.getByRole("slider").locator("svg:visible");
  await expect(rows).toHaveCount(12);
  const box = await rows.nth(1).boundingBox();
  if (!box) throw new Error("The ribbon is not visible");
  await page.mouse.click(box.x + (box.width * 20.5) / 31, box.y + box.height / 2);
  await expect(page.getByText("Sunday 21 February")).toBeVisible();
  expect(await pageWidth(page)).toBeLessThanOrEqual(360);
});

test("only the changed days differ when the plan changes", async ({ page }) => {
  await page.goto("/kit");
  const ribbon = page.getByRole("slider", { name: "School year 2027" }).first();
  const strip = ribbon.locator("svg:visible");
  await expect(strip.locator("[data-type=closed]")).toHaveCount(0);
  await page.getByRole("button", { name: "After the closure" }).click();
  await expect(strip.locator("[data-type=closed]")).toHaveCount(2);
  await expect(strip.locator("[data-type=school]")).toHaveCount(172);
  await expect(page.getByText("School closed").first()).toBeVisible();
});

test("the kit shows every part, and its buttons work", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/kit");
  for (const name of ["Year ribbon", "Day list", "Subject mark", "Status label", "Routine grid", "Plan option", "Change list", "AI note"]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  expect(await pageWidth(page)).toBeLessThanOrEqual(360);
  await page.getByRole("article", { name: "A. Move the test" }).getByRole("button", { name: "Choose this plan" }).click();
  await expect(page.getByText("You chose this plan")).toHaveCount(1);
  await page.getByRole("button", { name: "Approve", exact: true }).click();
  await expect(page.getByText("Checked by Farhana Kabir")).toBeVisible();
  await expect(page.getByRole("link", { name: /kit/i })).toHaveCount(0);
});
