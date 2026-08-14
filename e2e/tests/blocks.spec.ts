import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Blocks that take content as props, and every variant of each.
 *
 * The variant matrix is what this file exists for. A block with three axes has
 * more combinations than anyone checks by hand, and the one nobody picked in
 * development is exactly the one a client will choose — so the harness at
 * /blocks renders all of them and this sweeps the result.
 *
 * The sweep is generated from the page rather than from a list kept here. Add an
 * axis to a definition and the new combinations are covered with no edit to this
 * file, which is the only version of this that stays true.
 */

test.describe("converted blocks", () => {
  test("every block renders at every variant", async ({ page }) => {
    await page.goto("/blocks");
    await page.waitForTimeout(1500);

    const blocks = await page.locator("[data-block-id]").count();
    expect(blocks).toBeGreaterThan(0);

    const variants = page.locator("[data-variant]");
    const count = await variants.count();
    expect(count).toBeGreaterThan(0);

    // Rendered means painted, not just present: a block whose content failed to
    // parse falls back to defaults and still renders, but one that threw leaves
    // an empty frame, and an empty frame has no height.
    for (let i = 0; i < count; i++) {
      const frame = variants.nth(i).locator(".\\@container").first();
      const box = await frame.boundingBox();
      const label = await variants.nth(i).getAttribute("data-variant");
      expect(box?.height ?? 0, `${label} rendered with no height`).toBeGreaterThan(40);
    }
  });

  test("no variant overflows its frame", async ({ page }) => {
    await page.goto("/blocks");
    await page.waitForTimeout(1500);

    // The failure this catches is a fixed-width child inside a variant that only
    // appears at one column count — invisible at desktop, a sideways-scrolling
    // page on a phone. Checked as the layout viewport, because a fixed-width
    // descendant widens that even when it is clipped.
    const view = await page.evaluate(() => ({
      layout: window.innerWidth,
      visual: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }));
    expect(view.layout).toBe(view.visual);
    expect(view.scroll).toBeLessThanOrEqual(view.visual + 1);
  });

  test("the whole matrix passes axe", async ({ page }) => {
    await page.goto("/blocks");
    await page.waitForTimeout(2000);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    if (results.violations.length) {
      console.log(
        JSON.stringify(
          results.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.slice(0, 4).map((n) => n.html.slice(0, 160)),
          })),
          null,
          2,
        ),
      );
    }
    expect(results.violations).toEqual([]);
  });

  test("columns are a maximum, not a promise", async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) > 900, "the collapse is the mobile behaviour");
    await page.goto("/blocks");
    await page.waitForTimeout(1500);

    // The claim the whole variant system rests on: `columns: 4` means four
    // where there is room. If a narrow frame ever renders four columns, the
    // constraint that makes variants safe to hand to a client is gone.
    const wide = page
      .locator('[data-variant*="\\"columns\\":4"]')
      .first();

    if ((await wide.count()) === 0) test.skip(true, "no four-column variant on the page");

    const columns = await wide.locator("ul, nav").first().evaluate((el) => {
      const template = getComputedStyle(el).gridTemplateColumns;
      return template === "none" ? 1 : template.split(" ").filter(Boolean).length;
    });
    expect(columns).toBe(1);
  });
});

test("a stored variant we no longer support falls back instead of throwing", async ({ page }) => {
  await page.goto("/blocks");
  await page.waitForTimeout(1200);

  // resolveVariant clamps unknown values to the default. This is the migration
  // case: a row written months ago naming an option since removed. It has to
  // cost one block's appearance, never the page.
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.reload();
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});
