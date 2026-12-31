import type { Page } from "@playwright/test";
import { expect, openScene, path, switchTo, test } from "./helpers";

const main = (page: Page) => page.locator("main");
const click = (page: Page, name: string | RegExp) => main(page).getByRole("button", { name, exact: true }).click();
const heading = (page: Page, name: string | RegExp) => main(page).getByRole("heading", { name });

async function checkAll(page: Page) {
  await openScene(page, "Prepare the test");
  await expect(heading(page, "4 left to check")).toBeVisible();
  await click(page, "Approve");
  await expect(heading(page, "Question 2: Comparing fractions")).toBeFocused();
  // The answer of the second draft is wrong. It cannot be approved unchanged.
  await click(page, "Approve");
  const ask = page.getByRole("dialog", { name: "Check the answer" });
  await expect(ask.getByText("2/3 is smaller than 3/4. Do you want to change the answer?")).toBeVisible();
  await ask.getByRole("button", { name: "Change the answer" }).click();
  await main(page).getByLabel("Answer", { exact: true }).fill("3/4");
  await click(page, "Save and approve");
  await expect(heading(page, "2 left to check")).toBeVisible();
  await click(page, "Approve");
  await expect(heading(page, "Question 4: Adding fractions")).toBeVisible();
  await click(page, "Approve");
  await expect(heading(page, "All questions are checked")).toBeVisible();
}

test("scene 5: the questions are checked, the paper is approved and locked", async ({ page }) => {
  await checkAll(page);
  await click(page, "Question 2, approved");
  await expect(main(page).getByRole("region", { name: "Checked by Farhana Kabir" }).locator("del")).toContainText("2 over 3");
  await click(page, "Send paper for approval");
  await expect(heading(page, "The paper is with Shirin Sultana")).toBeVisible();
  await page.getByRole("link", { name: "Today" }).click();
  await expect(heading(page, "The test paper is with Shirin Sultana")).toBeVisible();

  await switchTo(page, "Shirin Sultana");
  await main(page).getByRole("link", { name: "Open the paper" }).click();
  await expect(page).toHaveURL(path("/exams/paper"));
  await expect(main(page).getByLabel("First student")).toHaveValue("s07");
  await expect(main(page).getByLabel("Second student")).toHaveValue("s01");
  await expect(main(page).getByText("Different questions, same topics, 20 marks each.")).toBeVisible();
  await main(page).getByLabel("Second student").selectOption({ label: "Bithi Rani Das" });
  await expect(main(page).getByText(/^\d of 8 questions are different, same topics, 20 marks each\.$/)).toBeVisible();
  await click(page, "Approve paper");
  await expect(main(page).getByText("Locked until Thursday 22 April, 10:30")).toBeVisible();
  await page.getByRole("link", { name: "Approvals" }).click();
  await expect(main(page).getByRole("button", { name: /Fractions/ })).toHaveCount(0);
  await switchTo(page, "Farhana Kabir");
  await page.getByRole("link", { name: "Questions" }).click();
  await expect(heading(page, "The paper is approved")).toBeVisible();
});

test("a question can be edited, sent back and opened again, and the paper can come back", async ({ page }) => {
  await openScene(page, "Prepare the test");
  await click(page, "Edit");
  await main(page).getByLabel("Question", { exact: true }).fill("Write 5 1/2 as an improper fraction.");
  await main(page).getByLabel("Answer", { exact: true }).fill("11/2");
  await click(page, "Save and approve");
  await click(page, "Question 1, approved");
  await expect(main(page).getByText("Checked by Farhana Kabir")).toBeVisible();
  await click(page, "Check it again");
  await click(page, "Send back");
  await main(page).getByLabel("What should change?").fill("Use smaller numbers.");
  await click(page, "Send back with this comment");
  await click(page, "Question 1, sent back");
  await expect(main(page).getByText("Use smaller numbers.")).toBeVisible();

  await checkAll(page);
  await click(page, "Send paper for approval");
  await switchTo(page, "Shirin Sultana");
  await page.getByRole("link", { name: "Papers", exact: true }).click();
  await click(page, "Send back");
  await main(page).getByLabel("What should change?").fill("Question 4 is too easy.");
  await click(page, "Send back with this comment");
  await expect(heading(page, "No paper waits for you")).toBeVisible();
  await switchTo(page, "Farhana Kabir");
  await page.getByRole("link", { name: "Questions", exact: true }).click();
  await expect(main(page).getByText("Question 4 is too easy.")).toBeVisible();
  await expect(main(page).getByRole("button", { name: "Send paper for approval" })).toBeVisible();
});

test("questions, paper, marking and results say what comes next when nothing waits", async ({ page }) => {
  await openScene(page, "A normal school day");
  const missing = [
    ["/teacher/questions", "Nothing to check"], ["/teacher/marking", "Nothing to check"],
    ["/exams/paper", "No paper waits for you"], ["/exams/results", "No results wait for you"],
    ["/student/exam", "No test is open now"], ["/student/results", "Earlier tests"], ["/guardian/results", "Earlier tests"],
  ] as const;
  for (const [route, title] of missing) {
    await page.goto(route);
    await expect(heading(page, title)).toBeVisible();
  }
});
