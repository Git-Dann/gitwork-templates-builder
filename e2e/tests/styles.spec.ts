import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * The style presets, on every demo site.
 *
 * A style is custom properties on a wrapper, which means a palette can be swapped
 * in a second and a contrast failure can be shipped just as fast. Twelve
 * combinations is more than anyone will check by eye, so axe checks all of them.
 *
 * The palettes are written against one constraint the blocks impose: `bg-lime`
 * always carries `text-ink`, so the accent slot has to stay light. This sweep is
 * what stops a future style forgetting that.
 */
const SITES = ["/preview/saas", "/preview/portfolio", "/preview/marketing"];
const STYLES = ["Launch Kit", "Deep product", "Bloom", "Enterprise"];

for (const path of SITES) {
  for (const style of STYLES) {
    test(`${path} in "${style}" has no WCAG A/AA violations`, async ({ page }) => {
      await page.goto(path);
      await page.getByRole("button", { name: /Design style:/ }).click();
      await page.getByRole("menuitemradio", { name: new RegExp(style) }).click();
      await page.waitForTimeout(1200);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      if (results.violations.length) {
        console.log(
          `${path} · ${style}`,
          JSON.stringify(
            results.violations.map((v) => ({
              id: v.id,
              impact: v.impact,
              nodes: v.nodes.slice(0, 4).map((n) => ({
                html: n.html.slice(0, 120),
                summary: n.failureSummary?.slice(0, 160),
              })),
            })),
            null,
            2,
          ),
        );
      }
      expect(results.violations).toEqual([]);
    });
  }
}

test("a style reaches the tokens, the fonts and the corners", async ({ page }) => {
  await page.goto("/preview/saas");
  await page.waitForTimeout(1500);

  const read = () =>
    page.evaluate(() => {
      const site = document.querySelector("[data-preview-site]") as HTMLElement;
      const computed = getComputedStyle(site);
      const heading = document.querySelector("h1")!;
      // A block that hardcodes a hex instead of a token would not move.
      const bar = document.querySelector('[role="img"][aria-label*="Bar chart"] div:last-child')!;
      return {
        ink: computed.getPropertyValue("--color-ink").trim(),
        radius: computed.getPropertyValue("--radius-3xl").trim(),
        font: getComputedStyle(heading).fontFamily.split(",")[0].replace(/["']/g, ""),
        tracking: getComputedStyle(heading).letterSpacing,
        chartBar: getComputedStyle(bar).backgroundColor,
      };
    });

  const house = await read();
  expect(house.font).toBe("Fraunces");
  expect(house.chartBar).toBe("rgb(200, 242, 80)");

  await page.getByRole("button", { name: /Design style:/ }).click();
  await page.getByRole("menuitemradio", { name: /Deep product/ }).click();
  await page.waitForTimeout(1500);
  const deep = await read();

  expect(deep.ink).toBe("#0a1628");
  expect(deep.radius).toBe("14px");
  expect(deep.font).toBe("Inter");
  expect(deep.tracking).not.toBe(house.tracking);
  // The chart bar is the canary for hardcoded colour inside a block.
  expect(deep.chartBar).toBe("rgb(126, 179, 240)");
});

test("import design says it is not built, and does not open a file picker", async ({ page }) => {
  await page.goto("/preview/saas");
  await page.getByRole("button", { name: /Design style:/ }).click();
  await page.getByRole("menuitem", { name: /Import design/ }).click();

  const panel = page.getByRole("dialog");
  await expect(panel).toBeVisible();
  await expect(panel.getByText(/not accepting files yet/i)).toBeVisible();
  // A drop zone that took a file it cannot parse would be the dishonest version.
  await expect(panel.locator("input[type='file']")).toHaveCount(0);
});
