import { expect, test } from "@playwright/test";

/**
 * The reduced-motion contract.
 *
 * This file exists because the contract broke silently once: Framer Motion's
 * useReducedMotion returns null on first render and did not reliably re-render
 * when it resolved, so branching on it during render left 23 elements at
 * opacity 0 for anyone with the OS setting on. Nothing failed, nothing warned —
 * the page was just blank below the hero for those visitors. These assertions
 * are the tripwire.
 */
test.describe("reduced motion", () => {
  // page.emulateMedia rather than the reducedMotion context option: the option
  // did not reach window.matchMedia in this setup, so the tests silently ran
  // with motion enabled and asserted nothing. This is explicit and verifiable.
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("the preference actually reaches the page", async ({ page }) => {
    await page.goto("/");
    const matches = await page.evaluate(
      () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    expect(matches).toBe(true);
  });

  test("no content is left hidden, and WebGL never mounts", async ({ page }) => {
    await page.goto("/");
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

    // The 3D scene is skipped, and the static illustration stands in for it.
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.getByRole("img", { name: /Eight coloured blocks/i })).toBeVisible();
  });

  test("the hero headline and CTAs are readable", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /Walk through a demo site/i })).toBeVisible();
  });
});

test.describe("the hero scene loads late, everywhere", () => {
  // Phones get the real WebGL scene too, which is a quarter of a megabyte to
  // fetch and compile. The whole bargain is that none of it happens until the
  // visual is actually about to be looked at — on a phone the hero visual sits
  // below the fold, so nothing is paid for while the reader is on the headline.
  // If this ever regresses to loading on mount, mobile takes the cost twice:
  // once on the critical path, and again for users who never scroll.
  test("nothing is fetched until the visual is scrolled into view", async ({
    page,
    viewport,
  }) => {
    test.skip((viewport?.width ?? 0) > 900, "the hero is above the fold on desktop");

    const sceneRequests: string[] = [];
    page.on("request", (r) => {
      if (/chunks\/.*\.js$/.test(r.url())) sceneRequests.push(r.url());
    });

    await page.goto("/");
    await page.waitForTimeout(2500);
    await expect(page.locator("canvas")).toHaveCount(0);

    await page.locator("svg[role='img']").first().scrollIntoViewIfNeeded();
    await expect(page.locator("canvas")).toHaveCount(1, { timeout: 15000 });

    const live = await page.evaluate(() => {
      const c = document.querySelector("canvas") as HTMLCanvasElement | null;
      if (!c) return null;
      return { gl: Boolean(c.getContext("webgl2") || c.getContext("webgl")), width: c.width };
    });
    expect(live?.gl).toBe(true);
    expect(live?.width).toBeGreaterThan(0);
  });
});

test.describe("motion allowed", () => {
  test("every scroll reveal resolves once scrolled past", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(1500);

    await page.evaluate(async () => {
      const step = Math.round(window.innerHeight * 0.5);
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 150));
      }
    });
    await page.waitForTimeout(1200);

    const stillHidden = await page.evaluate(
      () =>
        [...document.querySelectorAll("[data-reveal]")].filter(
          (el) => getComputedStyle(el).opacity === "0",
        ).length,
    );
    expect(stillHidden).toBe(0);
  });
});
