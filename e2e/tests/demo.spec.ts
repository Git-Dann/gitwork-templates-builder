import { expect, test } from "@playwright/test";

/**
 * The demo's promise is that the blocks are real. These check the claims the
 * page makes out loud, so a regression that turns an interactive block into a
 * picture fails the build rather than quietly shipping.
 */
test("the pricing switch recalculates every tier", async ({ page }) => {
  await page.goto("/demo");

  const annual = page.getByRole("button", { name: /^Annual/ }).first();
  await expect(annual).toBeVisible();

  // Retry the click rather than firing it once: a click that lands before React
  // has attached its handler is simply lost, and this page now hydrates more than
  // it used to. Asserting after a single lost click made the test flaky under
  // parallel load — it was never the block that was broken.
  await expect(async () => {
    await annual.click();
    await expect(page.getByText("£15", { exact: true }).first()).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 20000 });

  await expect(page.getByText(/billed £180 yearly/).first()).toBeVisible();

  await page.getByRole("button", { name: /^Monthly/ }).first().click();
  await expect(page.getByText("£19", { exact: true }).first()).toBeVisible();
});

test("the device toggle genuinely reflows blocks, not just scales them", async ({
  page,
  viewport,
}) => {
  // Only meaningful on a wide viewport: on a phone the desktop frame is already
  // narrow, so both states are one column and the assertion proves nothing.
  test.skip((viewport?.width ?? 0) < 1000, "needs a wide viewport to have two states");
  await page.goto("/demo");
  await page.waitForTimeout(1200);

  const columns = () =>
    page.evaluate(() => {
      const grid = document.querySelector('[class*="@xl:grid-cols-2"][class*="@3xl:grid-cols-3"]');
      return grid ? getComputedStyle(grid).gridTemplateColumns.split(" ").length : 0;
    });

  const wide = await columns();
  await page.getByRole("button", { name: "Mobile" }).click();
  await page.waitForTimeout(1000);
  const narrow = await columns();

  // Container queries, not a CSS transform: the grid really collapses.
  expect(wide).toBeGreaterThan(narrow);
  expect(narrow).toBe(1);
});

test("the project grid filters for real", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("tab", { name: /Portfolio/ }).click();
  await expect(page.getByText(/Showing 6 of 6 projects/)).toBeVisible();

  await page.getByRole("button", { name: "Editorial", exact: true }).click();
  await expect(page.getByText(/Showing 2 of 6 projects/)).toBeVisible();
});

test("the newsletter block validates, then confirms without overclaiming", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("tab", { name: /Marketing/ }).click();

  const email = page.getByLabel("Get the next one");
  await email.scrollIntoViewIfNeeded();

  await email.fill("not-an-email");
  await page.getByRole("button", { name: /^Subscribe/ }).click();

  // Found through aria-describedby rather than by a fixed id. The block's ids are
  // per-instance now, because the harness renders it once per variant and four
  // copies of #newsletter-email would point every label at the first one. The
  // association is also the part worth asserting: an error nobody is pointed at
  // is an error a screen-reader user never hears.
  const describedBy = await email.getAttribute("aria-describedby");
  expect(describedBy).toBeTruthy();
  await expect(page.locator(`[id="${describedBy}"]`)).toContainText(
    /doesn’t look like an email/,
  );

  await email.fill("dan@gitwork.co.uk");
  await page.getByRole("button", { name: /^Subscribe/ }).click();
  // It must not claim to have subscribed anyone — there is no mailing list.
  await expect(page.getByText("Validated, not subscribed")).toBeVisible();
});

test("the FAQ accordion is a real disclosure", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("tab", { name: /Marketing/ }).click();

  const trigger = page.getByRole("button", { name: /Who owns the code/ });
  await trigger.scrollIntoViewIfNeeded();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");

  await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
});

test("switching kits loads that kit's blocks", async ({ page }) => {
  await page.goto("/demo");
  // Blocks are code-split per kit, so this also covers the lazy chunks resolving.
  await page.getByRole("tab", { name: /Portfolio/ }).click();
  await expect(page.getByRole("heading", { name: /Case-study header/ })).toBeVisible();

  await page.getByRole("tab", { name: /Marketing/ }).click();
  await expect(page.getByRole("heading", { name: /Testimonial wall/ })).toBeVisible();
});
