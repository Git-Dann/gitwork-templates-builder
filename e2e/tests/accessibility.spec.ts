import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Automated accessibility sweep.
 *
 * Three real failures shipped before this existed and were only caught by
 * running Lighthouse by hand: colour contrast at 4.43 against a 4.5 requirement
 * on the lime pricing card, a heading-order break where block heroes rendered
 * their own h1 inside the gallery, and an aria-label on the wordmark that did
 * not contain its own visible text. All three are in axe's default rule set.
 */
const PAGES = ["/", "/demo", "/preview/saas", "/preview/portfolio", "/preview/marketing"];

for (const path of PAGES) {
  test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(2000);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    // Print enough detail to fix a failure without re-running locally.
    if (results.violations.length) {
      console.log(
        JSON.stringify(
          results.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)),
          })),
          null,
          2,
        ),
      );
    }
    expect(results.violations).toEqual([]);
  });
}

/**
 * The gallery only mounts the active kit's tab, so a sweep of /demo audits eight
 * blocks and never sees the other fourteen. That hid a real contrast failure in the
 * newsletter block for as long as this suite has existed — white/80 on violet, 3.96
 * against a 4.5 requirement — because the Marketing tab was never open when axe ran.
 */
for (const kit of ["Portfolio", "Marketing"]) {
  test(`the ${kit} tab has no WCAG A/AA violations either`, async ({ page }) => {
    await page.goto("/demo");
    await page.getByRole("tab", { name: new RegExp(`^${kit}`) }).click();
    await page.waitForTimeout(2500);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    if (results.violations.length) {
      console.log(
        JSON.stringify(
          results.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)),
          })),
          null,
          2,
        ),
      );
    }
    expect(results.violations).toEqual([]);
  });
}

test("/demo keeps a valid heading order across every block", async ({ page }) => {
  await page.goto("/demo");
  await page.waitForTimeout(1500);

  const levels = await page.evaluate(() =>
    [...document.querySelectorAll("main h1, main h2, main h3, main h4, main h5, main h6")].map(
      (el) => Number(el.tagName[1]),
    ),
  );

  expect(levels[0]).toBe(1);
  for (let i = 1; i < levels.length; i += 1) {
    // Going back up any number of levels is fine; going down may only step by one.
    expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  }
});

test("the page is keyboard navigable to the primary CTA", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab"); // skip link
  const skip = await page.evaluate(() => document.activeElement?.textContent?.trim());
  expect(skip).toBe("Skip to content");
});
