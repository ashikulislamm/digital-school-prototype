import { expect, openScene, path, switchTo, test } from "./helpers";

test("scene 3: Farhana reports two days away, and everyone sees which classes are not held", async ({ page }) => {
  await openScene(page, "The teacher is sick");
  const main = page.locator("main");
  await expect(page).toHaveURL(path("/teacher/absence"));
  for (const day of ["Thursday 15 April", "Sunday 18 April"]) await expect(main.getByText(day, { exact: true }).last()).toBeVisible();
  await main.getByLabel("Reason (optional)").fill("Fever");
  await main.getByRole("button", { name: "Report absence" }).click();
  await expect(main.getByRole("heading", { name: "Checking period 1 of 6" })).toBeVisible();
  await expect(main.getByText("Not checked yet").first()).toBeVisible();
  // The checks appear one after another, without a click.
  await expect(main.getByRole("heading", { name: "Four of six periods are covered. Class 5 Mathematics is not held on 15 and 18 April." })).toBeVisible();
  await expect(main.getByText("Rezaul Karim Khan takes this class.")).toHaveCount(3);
  await expect(main.getByText("Mitali Das takes this class.")).toHaveCount(1);
  await expect(main.getByText("Not held", { exact: true })).toHaveCount(2);
  await expect(main.getByText("You get a catch-up plan")).toHaveCount(0);

  // Her own day shows the same result.
  await main.getByRole("link", { name: "Back to Today" }).click();
  const row = (name: string) => main.getByRole("list", { name: "Classes today" }).getByRole("listitem").filter({ hasText: name });
  await expect(row("Class 5").getByText("Not held")).toBeVisible();
  await expect(row("Class 6").getByText("Rezaul Karim Khan takes this class.")).toBeVisible();

  await switchTo(page, "Tuli Akter");
  const maths = main.getByRole("listitem").filter({ hasText: "Mixed numbers" });
  await expect(maths.getByText("10:30")).toBeVisible();
  await expect(maths.getByText("Not held")).toBeVisible();
  await expect(maths.getByText("The new time will show here.")).toBeVisible();

  await switchTo(page, "Imtiaz Rahim");
  await page.getByRole("link", { name: "Progress" }).click();
  await expect(main.getByRole("heading", { name: "Class 7 Science is behind. Three classes need attention." })).toBeVisible();
  await main.getByRole("button", { name: "Class 5 Mathematics: At risk" }).click();
  await expect(main.getByRole("region", { name: /^Class 5 Mathematics/ }).getByText("It has 3 reserve periods before the half-yearly exam, and 2 of them are needed to catch up.")).toBeVisible();
  await expect(main.getByText("Reason given: Fever")).toBeVisible();
});

test("the checks can be skipped, and are finished after a reload", async ({ page }) => {
  await openScene(page, "The teacher is sick");
  const main = page.locator("main");
  const result = main.getByRole("heading", { name: /^Four of six periods are covered/ });
  await main.getByRole("button", { name: "Report absence" }).click();
  await main.getByRole("button", { name: "Skip" }).click();
  await expect(result).toBeVisible();
  await page.reload();
  await expect(result).toBeVisible();
  await expect(main.getByText("Reason given")).toHaveCount(0);
});
