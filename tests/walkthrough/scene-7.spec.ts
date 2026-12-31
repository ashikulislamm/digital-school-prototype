import type { Page } from "@playwright/test";
import { expect, openScene, path, setStory, switchTo, test } from "./helpers";

const main = (page: Page) => page.locator("main");
const click = (page: Page, name: string | RegExp) => main(page).getByRole("button", { name, exact: true }).click();
const heading = (page: Page, name: string | RegExp) => main(page).getByRole("heading", { name });

test("scene 7: marks are checked, changed, approved and seen by Tuli and Salma", async ({ page }) => {
  await openScene(page, "Mark and publish");
  await expect(heading(page, "42 already checked, 6 left")).toBeVisible();
  await click(page, "Accept 4 out of 4");
  await click(page, "Accept 3 out of 4");
  await click(page, "Accept 3 out of 4");
  await expect(heading(page, "Emon Mia")).toBeFocused();
  await expect(main(page).getByText("Low confidence, please read carefully.")).toBeVisible();
  await main(page).getByRole("group", { name: "Or give another mark" }).getByRole("button", { name: "4" }).click();
  await main(page).getByLabel("Why 4 and not 1?").fill("Different method, correct");
  await click(page, "Save 4 out of 4");
  await click(page, "Accept 0 out of 4");
  await click(page, "Accept 4 out of 4");
  await expect(heading(page, "All written answers are checked")).toBeVisible();
  await click(page, "Send results for approval");
  await expect(heading(page, "The results are with Shirin Sultana")).toBeVisible();

  // Tuli and Salma see nothing until the results are published.
  for (const [name, link] of [["Tuli Akter", "Results"], ["Salma Khatun", "Results"]] as const) {
    await switchTo(page, name);
    await page.getByRole("link", { name: link, exact: true }).click();
    await expect(main(page).getByText("The Fractions result is not published yet")).toBeVisible();
    await expect(main(page).getByRole("region", { name: /marks$/ })).toHaveCount(0);
    await expect(main(page).getByRole("region", { name: "Earlier tests" })).not.toContainText("Fractions");
  }

  await switchTo(page, "Shirin Sultana");
  await main(page).getByRole("link", { name: "Open the results" }).click();
  await expect(main(page).getByRole("region", { name: "Class average" }).getByText("13.1 out of 20")).toBeVisible();
  await expect(main(page).getByRole("listitem").filter({ hasText: "Mixed numbers, lowest" })).toContainText("46%");
  const changed = main(page).getByRole("region", { name: "Marks that the teacher changed" }).getByRole("listitem");
  await expect(changed).toHaveCount(1);
  await expect(changed).toContainText("From 1 to 4 out of 4");
  await expect(changed).toContainText("Different method, correct");
  await expect(main(page).getByRole("table").getByRole("row")).toHaveCount(25);
  await click(page, "Publish results");
  await expect(main(page).getByText("Published to 24 students and their guardians")).toBeVisible();

  await switchTo(page, "Tuli Akter");
  await main(page).getByRole("link", { name: "See the result" }).click();
  await expect(page).toHaveURL(path("/student/results"));
  await expect(main(page).getByRole("region", { name: "Your marks" }).getByText("17 out of 20")).toBeVisible();
  await expect(main(page).getByText("Good clear working.")).toBeVisible();
  await expect(main(page).getByRole("region", { name: "Each question" }).getByRole("listitem")).toHaveCount(8);
  await expect(main(page).getByText("Not right")).toHaveCount(1);
  await expect(main(page)).not.toContainText(/average|13\.1|rank/i);
  const practice = main(page).getByRole("region", { name: "Practise mixed numbers" });
  await practice.getByLabel("Your answer").fill("3/2");
  await practice.getByRole("button", { name: "Check my answer" }).click();
  await expect(practice.getByText("1 is 2 halves. 2 halves and 1 half make 3 halves.")).toBeVisible();
  await practice.getByRole("button", { name: "Next question" }).click();
  await practice.getByLabel("Your answer").fill("5/3");
  await practice.getByRole("button", { name: "Check my answer" }).click();
  await expect(practice.getByText("The answer is")).toBeVisible();
  await practice.getByRole("button", { name: "Next question" }).click();
  await practice.getByLabel("Your answer").fill("15/4");
  await practice.getByRole("button", { name: "Check my answer" }).click();
  await practice.getByRole("button", { name: "Finish the practice" }).click();
  await expect(practice.getByText("You have finished the practice.")).toBeVisible();

  await switchTo(page, "Salma Khatun");
  await page.getByRole("link", { name: "Results", exact: true }).click();
  await expect(main(page).getByRole("region", { name: "Tuli's marks" }).getByText("17 out of 20")).toBeVisible();
  await expect(main(page).getByRole("region", { name: "How to help at home" })).toContainText("Ask Tuli to turn 1");
  await expect(main(page).getByRole("table", { name: "" }).getByRole("row", { name: /Mathematics 25 59/ })).toBeVisible();
});

test("a reload never shows the start of the story, not even for a moment", async ({ page }) => {
  await openScene(page, "Mark and publish");
  await setStory(page, { marksStatus: "published", language: "bn" });
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    new MutationObserver(() => {
      const title = document.querySelector("main h2")?.textContent;
      if (title && !seen.includes(title)) seen.push(title);
    }).observe(document, { subtree: true, childList: true, characterData: true });
  });
  for (const [route, title] of [["/student/results", "তোমার নম্বর"], ["/guardian/results", "তুলির নম্বর"]] as const) {
    await page.goto(route);
    await expect(main(page).getByText("২০-এর মধ্যে ১৭").first()).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([title]);
  }
});

test("Salma asks for re-marking, and Shirin answers", async ({ page }) => {
  await openScene(page, "Mark and publish");
  await setStory(page, { marksStatus: "published" });
  await page.goto("/guardian/results");
  await click(page, "Ask for re-marking");
  await main(page).getByLabel("Which question?").selectOption({ index: 7 });
  await main(page).getByLabel("Why should it be checked again?").fill("The drawing was explained well.");
  await click(page, "Send the request");
  await expect(heading(page, "Request sent to the exam controller")).toBeVisible();
  await switchTo(page, "Shirin Sultana");
  await expect(heading(page, "Tuli Akter: one answer to check again")).toBeVisible();
  await expect(main(page).getByText("The drawing was explained well.")).toBeVisible();
  await expect(main(page).getByText("Answer, 3 of 4 marks")).toBeVisible();
  await click(page, "Approve");
  await expect(heading(page, "Re-marking approved")).toBeVisible();
  await switchTo(page, "Salma Khatun");
  await page.getByRole("link", { name: "Results", exact: true }).click();
  await expect(heading(page, "The exam controller accepted your request")).toBeVisible();
});

test("the results can be sent back, and a mark can be changed again", async ({ page }) => {
  await openScene(page, "Mark and publish");
  for (let i = 0; i < 6; i++) await click(page, /^Accept \d out of 4$/);
  await click(page, "Send results for approval");
  await switchTo(page, "Shirin Sultana");
  await page.getByRole("link", { name: "Results", exact: true }).click();
  await click(page, "Send back");
  await main(page).getByLabel("What should change?").fill("Please read Emon's answer again.");
  await click(page, "Send back with this comment");
  await expect(main(page).getByText("Farhana Kabir has not sent them yet.")).toBeVisible();
  await switchTo(page, "Farhana Kabir");
  await expect(heading(page, "The results were sent back")).toBeVisible();
  await main(page).getByRole("link", { name: "Check the answers" }).click();
  await expect(main(page).getByText("Please read Emon's answer again.")).toBeVisible();
  await main(page).getByRole("button", { name: /^Emon Mia/ }).click();
  await click(page, "Change this mark");
  await expect(heading(page, "47 already checked, 1 left")).toBeVisible();
});
