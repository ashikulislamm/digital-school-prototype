import { clock, expect, openScene, path, switchTo, test } from "./helpers";

test("scene 2: Tuli joins, Farhana finishes the lesson, Tuli does the homework, and Salma sees it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openScene(page, "A normal school day");
  const main = page.locator("main");
  await expect(main.getByRole("heading", { name: "Mathematics starts in 5 min" })).toBeVisible();
  await expect(main.getByText("Class 5", { exact: true })).toBeVisible();

  await main.getByRole("button", { name: "Join class" }).click();
  await expect(page).toHaveURL(path("/student/class"));
  await expect(page.locator("main time")).toHaveText(clock("2027-04-12T09:45"));
  await expect(main.getByText("Only the teacher and the slide are recorded.")).toBeVisible();
  await main.getByRole("button", { name: "Raise hand" }).click();
  await expect(main.getByText("Your hand is up")).toBeVisible();
  await main.getByRole("button", { name: "Next slide" }).click();
  await expect(main.getByText("Slide 2 of 3")).toBeVisible();
  await main.getByRole("button", { name: "5 over 16" }).click();
  await expect(main.getByText("Not yet. Try again.")).toBeVisible();
  await main.getByRole("button", { name: "5 over 8" }).click();
  await expect(main.getByText("Correct.")).toBeVisible();
  await expect(main.getByRole("timer")).not.toHaveText("00:00");

  await main.getByRole("button", { name: "Leave class" }).click();
  await expect(page).toHaveURL(path("/student"));
  await expect(main.getByRole("heading", { name: "Mathematics is on now" })).toBeVisible();
  await main.getByRole("button", { name: "Join class" }).click();
  await expect(main.getByText("Your hand is up")).toBeVisible();

  await switchTo(page, "Salma Khatun");
  await expect(main.getByRole("heading", { name: "Tuli is in Mathematics now" })).toBeVisible();
  await expect(main.getByText("Not done yet")).toBeVisible();
  await page.getByRole("link", { name: /^Messages.*1 new$/ }).click();
  await expect(main.getByText("She joined Mathematics at 09:44.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Messages", exact: true })).toBeVisible();

  await switchTo(page, "Farhana Kabir");
  await expect(main.getByRole("heading", { name: "Class 5 Mathematics is on now" })).toBeVisible();
  await main.getByRole("link", { name: "Go to the class" }).click();
  await expect(page).toHaveURL(path("/teacher/class"));
  await expect(main.getByRole("heading", { name: "22 of 24 students are present" })).toBeVisible();
  await expect(main.getByText("Absent")).toHaveCount(2);
  await expect(main.getByRole("region", { name: "Raised hands" }).getByText("Tuli Akter")).toBeVisible();
  await main.getByRole("button", { name: "Finish lesson" }).click();
  await page.getByRole("dialog", { name: "How did the lesson go?" }).getByRole("button", { name: /^Done/ }).click();
  await expect(page.getByText("Lesson marked as done", { exact: true }).first()).toBeVisible();
  await expect(page.locator("main time")).toHaveText(clock("2027-04-12T10:25"));

  await switchTo(page, "Tuli Akter");
  await expect(main.getByRole("heading", { name: "English starts in 5 min" })).toBeVisible();
  await page.goto("/student/class");
  await expect(main.getByRole("heading", { name: "Class finished" })).toBeVisible();
  await main.getByRole("link", { name: "Back to Today" }).click();
  await expect(main.getByRole("heading", { name: "English starts in 5 min" })).toBeVisible();
  await expect(main.getByRole("button", { name: "Join class" })).toHaveCount(1);
  await expect(main.getByRole("listitem").filter({ hasText: "Mathematics" }).getByText("Done", { exact: true })).toBeVisible();
  await main.getByRole("button", { name: "Mark as done, Mathematics" }).click();
  await expect(page.getByText("Homework marked as done", { exact: true }).first()).toBeVisible();
  await expect(main.getByRole("button", { name: "Mark as done, Mathematics" })).toHaveCount(0);

  await main.getByRole("link", { name: "Adding like fractions" }).click();
  await expect(page).toHaveURL(/lesson\/?\?id=L0320$/);
  const place = main.getByRole("slider", { name: "Place in the recording" });
  await expect(main.getByRole("heading", { name: "Equal parts" })).toBeVisible();
  await main.getByRole("button", { name: "Play" }).click();
  await expect(place).not.toHaveValue("0");
  await main.getByRole("button", { name: "Pause" }).click();
  await place.focus();
  await page.keyboard.press("End");
  await expect(main.getByRole("heading", { name: "Your turn" })).toBeVisible();
  await expect(place).toHaveAttribute("aria-valuetext", "38:00 of 38:00 minutes");

  await switchTo(page, "Salma Khatun");
  const today = main.getByRole("listitem").filter({ hasText: "Mathematics" });
  await expect(today.getByText("Tuli attended this class.")).toBeVisible();
  await expect(main.getByText("Mathematics: 3 sums").locator("..").getByText("Done")).toBeVisible();
});
