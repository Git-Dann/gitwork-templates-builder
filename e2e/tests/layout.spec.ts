import { expect, test } from "@playwright/test";

const PAGES = ["/", "/demo"];

/**
 * documentElement.scrollWidth over-reports when a clipped scroll container holds
 * wider content — the demo's comparison table sets a min-width inside an
 * overflow-x-auto wrapper and trips it. The honest test is whether the page can
 * actually be scrolled sideways.
 */
for (const path of PAGES) {
  test(`${path} never scrolls sideways`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(1500);

    const result = await page.evaluate(async () => {
      const de = document.documentElement;
      let maxX = 0;
      for (let y = 0; y < de.scrollHeight; y += 700) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
        window.scrollTo(9999, y);
        await new Promise((r) => setTimeout(r, 60));
        maxX = Math.max(maxX, Math.round(window.scrollX));
      }
      return { maxX, bodyWidth: document.body.scrollWidth, viewport: de.clientWidth };
    });

    expect(result.maxX).toBe(0);
    expect(result.bodyWidth).toBeLessThanOrEqual(result.viewport + 1);
  });

  test(`${path} logs no console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console: ${m.text()}`);
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
    });

    await page.goto(path);
    await page.waitForTimeout(3000);
    expect(errors).toEqual([]);
  });
}

test("the marketing page renders every section", async ({ page }) => {
  await page.goto("/");
  for (const heading of [
    /Stop rebuilding/,
    /Three kits/,
    /over and over/,
    /No archaeology/,
    /What it has done/,
    /already built/,
  ]) {
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
});

test("placeholder content stays labelled as placeholder", async ({ page }) => {
  await page.goto("/");
  // The traction figures are invented; if that label ever disappears, the page
  // starts making claims it cannot support.
  await expect(page.getByText("Placeholder data")).toBeVisible();
  await expect(page.getByText("Placeholder client names")).toBeVisible();
});
