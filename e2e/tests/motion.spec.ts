import { expect, test } from "@playwright/test";

/**
 * The reduced-motion contract.
 *
 * This file exists because the contract broke silently once: Framer Motion's
 * useReducedMotion returns null on first render and did not reliably re-render
 * when it resolved, so branching on it during render left 23 elements at
 * opacity 0 for anyone with the OS setting on. Nothing failed, nothing warned —
 * the page was just blank for those visitors. These assertions are the tripwire.
 *
 * Retargeted from the marketing homepage to /demo when the marketing site was
 * removed. The hero-specific tests went with it (there is no WebGL scene in the
 * product, by design), but the contract itself belongs to the Reveal components,
 * which every page with blocks on it still uses.
 */
test.describe("reduced motion", () => {
  // page.emulateMedia rather than the reducedMotion context option: the option
  // did not reach window.matchMedia in this setup, so the tests silently ran
  // with motion enabled and asserted nothing. This is explicit and verifiable.
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("the preference actually reaches the page", async ({ page }) => {
    await page.goto("/demo");
    const matches = await page.evaluate(
      () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    expect(matches).toBe(true);
  });

  test("no content is left hidden", async ({ page }) => {
    await page.goto("/demo");
    await page.waitForTimeout(2500);

    // Reveal wrappers collapse to plain elements entirely.
    await expect(page.locator("[data-reveal]")).toHaveCount(0);

    // Nothing anywhere is sitting at opacity 0 waiting for an animation.
    const hiddenCount = await page.evaluate(
      () =>
        [...document.querySelectorAll("main *")].filter(
          (el) => getComputedStyle(el).opacity === "0" && (el as HTMLElement).offsetHeight > 40,
        ).length,
    );
    expect(hiddenCount).toBe(0);
  });

  test("the sign-in page is fully readable", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(1200);

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("button", { name: /Send me a link/ })).toBeVisible();
    // No WebGL anywhere in the product. The one scene the company owned lived on
    // the marketing site and cost 28 Lighthouse points; nothing here reintroduces it.
    await expect(page.locator("canvas")).toHaveCount(0);
  });
});

test("every scroll reveal resolves once scrolled past", async ({ page }) => {
  await page.goto("/demo");
  await page.waitForTimeout(1500);

  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, document.body.scrollHeight);
  });
  await page.waitForTimeout(1500);

  // The failure this catches is a reveal that never fires — invisible content
  // with nothing logged anywhere.
  const stuck = await page.evaluate(
    () =>
      [...document.querySelectorAll("[data-reveal]")].filter(
        (el) => getComputedStyle(el).opacity !== "1",
      ).length,
  );
  expect(stuck).toBe(0);
});
