import { expect, type Page, test } from "@playwright/test";

const cv = "Frontend developer with five years of React and TypeScript. ".repeat(4);

const startMockInterview = async (page: Page) => {
  await page.goto("/interviews/new");
  await page.getByLabel("CV").fill(cv);
  await page.getByRole("button", { name: "Start Interview Session" }).click();
  await page.getByRole("button", { name: "Start Mock Interview" }).click();
};

test("a Candidate completes a Mock Interview and gets Feedback", async ({ page }) => {
  // Slows each turn down, so the typing message stays long enough to check.
  await page.route("**/api/mock-interview", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.continue();
  });
  await startMockInterview(page);

  const conversation = page.getByRole("log", { name: "Mock Interview" });
  const answer = page.getByLabel("Your Answer");
  const getFeedback = page.getByRole("button", { name: "Get Feedback" });

  await answer.fill("a");
  await answer.press("Enter");
  await expect(answer).toHaveAccessibleDescription(/Answer must be at least 2 characters\./);
  await expect(answer).toHaveValue("a");
  await answer.clear();

  for (const question of [
    "How does React decide when to re-render a component?",
    "Tell me about a time you disagreed with a teammate.",
    "Which TypeScript project are you most proud of?",
  ]) {
    await expect(conversation).toContainText(question);
    await expect(getFeedback).toBeHidden();
    await expect(answer).toBeFocused();
    await expect(answer).toHaveValue("");
    await answer.fill("Here is my Answer.");
    await answer.press("Enter");
    await expect(conversation.getByText("Interviewer is typing…")).toBeVisible();
  }

  await expect(conversation).toContainText("Thank you for your time.");
  await expect(page.getByText("Mock Interview complete")).toBeVisible();
  await getFeedback.click();

  const feedback = page.getByRole("region", { name: "Feedback" });
  await expect(feedback.getByRole("heading", { name: "Feedback" })).toBeFocused();
  await expect(feedback).toContainText("Overall Score: 3.7 / 5");
  await expect(feedback).toContainText("Practise giving concrete examples next.");
  await expect(feedback.getByText("Weak Point 2", { exact: true })).toBeVisible();

  const modelAnswer = feedback.getByText("Model Answer 1", { exact: true });
  await expect(modelAnswer).toBeHidden();
  await feedback.getByText("Show Model Answer").first().click();
  await expect(modelAnswer).toBeVisible();
});

test("a failed turn and failed Feedback focus Try again, and retrying recovers", async ({
  page,
}) => {
  await startMockInterview(page);
  const answer = page.getByLabel("Your Answer");
  const tryAgain = page.getByRole("button", { name: "Try again" });

  await page.route("**/api/mock-interview", (route) => route.fulfill({ status: 500 }), {
    times: 1,
  });
  await answer.fill("Here is my Answer.");
  await answer.press("Enter");
  await expect(tryAgain).toBeFocused();
  await tryAgain.press("Enter");

  for (const question of [
    "Tell me about a time you disagreed with a teammate.",
    "Which TypeScript project are you most proud of?",
  ]) {
    await expect(page.getByRole("log")).toContainText(question);
    await expect(answer).toBeFocused();
    await answer.fill("Here is my Answer.");
    await answer.press("Enter");
  }

  // The Server Action posts to the page's own URL.
  await page.route("**/interviews/new", (route) => route.abort(), { times: 1 });
  await page.getByRole("button", { name: "Get Feedback" }).click();
  await expect(tryAgain).toBeFocused();
  await tryAgain.press("Enter");
  await expect(page.getByRole("heading", { name: "Feedback", exact: true })).toBeFocused();
});
