import { test, expect } from "@playwright/test";

test.describe("Source.io End-to-End User Journeys", () => {
  test("Homepage loads with branding, a working sample, the role picker and the film", async ({ page }) => {
    await page.goto("/");

    // 1. Verify title & brand presence
    await expect(page).toHaveTitle(/AI Study Notes, Flashcards & Quizzes with Citations \| Source.io/i);

    // 2. Verify H1 content
    const heading = page.locator("h1");
    await expect(heading).toContainText("show their source");
    await expect(page.getByRole("link", { name: "Start free" }).first()).toBeVisible();

    // 3. The sample workspace works: references change the page, tabs change the tool
    const preview = page.locator("#modes");
    await preview.getByRole("button", { name: "Show page 14 of the source" }).click();
    await expect(preview.getByText("Superposition lets a quantum system hold")).toBeVisible();
    await preview.getByRole("tab", { name: "Flashcards" }).click();
    await preview.getByRole("button", { name: "Show answer" }).click();
    await expect(preview.getByText(/Unwanted interaction with heat/)).toBeVisible();
    await preview.getByRole("tab", { name: "Quiz" }).click();
    await preview.getByRole("button", { name: "Environmental decoherence" }).click();
    await expect(preview.getByLabel("Correct answer")).toBeVisible();

    // The role picker rewrites its example
    const roles = page.locator("#personas");
    await roles.getByRole("tab", { name: "Researcher" }).click();
    await expect(roles.getByText("No coherence times are reported", { exact: false })).toBeVisible();

    // 4. Open the film
    await page.getByRole("button", { name: /watch the 20-second film/i }).click();
    const modalTitle = page.getByRole("heading", { name: /Source.io in 20 seconds/i });
    await expect(modalTitle).toBeVisible();

    const video = page.locator("video");
    await expect(video).toBeVisible();
    await expect(video).toHaveAttribute("src", "/videos/brag.mp4");

    // 5. Close it with Escape
    await page.keyboard.press("Escape");
    await expect(modalTitle).not.toBeVisible();
  });

  test("Comparison page (/vs-notebooklm) displays feature table, breadcrumbs, and AEO FAQ", async ({ page }) => {
    await page.goto("/vs-notebooklm");

    // Verify title optimized for SERPs
    await expect(page).toHaveTitle("Source.io vs NotebookLM: Feature & Citation Comparison");

    // Verify main comparison heading
    const title = page.locator("h1");
    await expect(title).toContainText("Source.io vs. Google NotebookLM");

    // Verify comparison table exists
    const table = page.locator("table");
    await expect(table).toBeVisible();
    await expect(table).toContainText("Learning capability");
    await expect(table).toContainText("Citations in chat");

    // Verify AEO FAQ section exists and renders direct answers
    const faqSection = page.locator("#faq");
    await expect(faqSection).toBeVisible();
    await expect(faqSection.getByRole("heading", { name: /Frequently Asked Questions/i })).toBeVisible();
    await expect(faqSection.getByText(/What is the difference between Source.io and Google NotebookLM\?/i)).toBeVisible();
    await expect(faqSection.getByText(/one document at a time/i)).toBeVisible();
    await expect(faqSection.getByText(/Does Source.io render LaTeX and maths formulas\?/i)).toBeVisible();
    await expect(faqSection.getByText(/Can I make flashcards and quizzes from a PDF textbook chapter\?/i)).toBeVisible();
  });

  test("Pricing page (/pricing) displays plans and features", async ({ page }) => {
    await page.goto("/pricing");

    await expect(page).toHaveTitle(/Pricing & Plans/i);
    await expect(page.getByText(/Free Forever/i).first()).toBeVisible();
    await expect(page.getByText(/Scholar Pass/i).first()).toBeVisible();
  });

  test("Unauthenticated access to /app redirects to /auth", async ({ page }) => {
    await page.goto("/app");

    // RequireAuth redirects guest to /auth
    await page.waitForURL(/\/auth/);
    await expect(page.getByRole("heading", { name: /Welcome back|Sign in/i })).toBeVisible();
  });

  test("Non-existent URL renders custom 404 recovery screen", async ({ page }) => {
    await page.goto("/random-unmatched-route-xyz");

    await expect(page.getByText("Error 404")).toBeVisible();
    await expect(page.getByText("This page doesn't exist")).toBeVisible();

    // Click back to home
    const homeBtn = page.getByRole("link", { name: /back to home/i });
    await expect(homeBtn).toBeVisible();
    await homeBtn.click();

    await page.waitForURL("/");
    await expect(page).toHaveTitle(/Source.io/i);
  });
});
