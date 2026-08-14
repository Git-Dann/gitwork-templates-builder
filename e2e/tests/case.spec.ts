import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * The case page, and the demo CTAs that used to be inert.
 *
 * Two different kinds of honesty are under test here.
 *
 * The page's own rule is that every number says whether it was assumed or
 * measured. That distinction is the whole reason the page survives contact with
 * someone who knows the real day rate, and it is exactly the sort of label that
 * gets dropped in a later edit "to tighten the copy" — so it is asserted.
 *
 * The CTAs are the other kind. "Get a ticket — £95" and "Watch the 2-min tour"
 * cannot do the thing they say on a demo, and they used to do nothing at all on
 * the argument that a dead button beats a link to nowhere. It does — but both
 * lose to a button that says what it is, which is the pattern Add to Figma
 * already used. A click with no answer reads as broken in front of a client.
 */

test.describe("the case page", () => {
  test("labels every number as assumed or measured", async ({ page }) => {
    await page.goto("/case");
    await page.waitForTimeout(1200);

    // The commercial figures are estimates and must be flagged as such, next to
    // the file you change them in.
    await expect(page.getByText(/Assumed — set these to your figures/i)).toBeVisible();
    await expect(page.getByText(/These are estimates, not measurements/i)).toBeVisible();
    await expect(page.getByText("src/lib/case.ts")).toBeVisible();

    // The Lighthouse table is a measurement and carries the date it was taken.
    await expect(page.getByText(/^Measured — /)).toBeVisible();

    // The homepage's 72 is in the table rather than omitted, and explained.
    const table = page.getByRole("table").nth(1);
    await expect(table.getByText("72")).toBeVisible();
    await expect(page.getByText(/About the 72:/)).toBeVisible();
  });

  test("the arithmetic on the page follows from the stated inputs", async ({ page }) => {
    await page.goto("/case");
    await page.waitForTimeout(1200);

    // Whatever the assumptions are set to, the three cards must agree with each
    // other — a savings figure that does not equal the difference is the failure
    // that would quietly survive an edit to one number.
    const days = await page.evaluate(() =>
      [...document.querySelectorAll("p")]
        .map((p) => p.textContent ?? "")
        .filter((t) => /^\d+ days$/.test(t.trim()))
        .map((t) => Number(t.trim().split(" ")[0])),
    );
    expect(days.length).toBe(2);
    const [bespoke, kit] = days;
    expect(bespoke).toBeGreaterThan(kit);

    const cut = await page.getByText(/% less elapsed time/).innerText();
    const shown = Number(cut.match(/(\d+)%/)![1]);
    expect(shown).toBe(Math.round(((bespoke - kit) / bespoke) * 100));
  });

  test("does not tick the thing that is not built", async ({ page }) => {
    await page.goto("/case");
    await page.waitForTimeout(1200);

    // The comparison is scoped to shipping a templated client build, which the
    // kit wins outright — so the guard that matters here is the opposite of the
    // usual one. Client content editing is NOT built: the blocks hold their copy
    // in module constants and there is no sign-in. That row must read "In build"
    // and never "Yes". It is the row a client asks to see, and a tick on it is
    // the one claim on this page that could be called out in a meeting.
    //
    // exact, because getByText does case-insensitive substring matching.
    const row = page.getByRole("row").filter({ hasText: /Let the client edit their own copy/ });
    await expect(row.getByText("In build", { exact: true })).toBeVisible();
    await expect(row.getByText("Yes", { exact: true })).toHaveCount(0);

    // And the page states what is actually left, rather than only labelling it.
    await expect(
      page.getByRole("heading", { name: /Handing the content to the client/ }),
    ).toBeVisible();
    await expect(page.getByText(/content props on the blocks and a sign-in/)).toBeVisible();
  });

  test("has no WCAG A/AA violations", async ({ page }) => {
    await page.goto("/case");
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
            nodes: v.nodes.slice(0, 3).map((n) => n.html.slice(0, 140)),
          })),
          null,
          2,
        ),
      );
    }
    expect(results.violations).toEqual([]);
  });
});

test.describe("demo CTAs that cannot do the thing they say", () => {
  const CASES = [
    { path: "/preview/marketing", name: /Get a ticket/, mentions: /ticketing/i },
    { path: "/preview/saas", name: /Watch the 2-min tour/, mentions: /product tour/i },
  ];

  for (const item of CASES) {
    test(`${item.path} — "${item.name.source}" answers the click`, async ({ page }) => {
      await page.goto(item.path);
      await page.waitForTimeout(2000);

      await page.getByRole("button", { name: item.name }).first().click();
      await page.waitForTimeout(500);

      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText(/This one is a demo/)).toBeVisible();
      // It says what the real one would do, rather than only that this one does not.
      await expect(dialog.getByText(item.mentions)).toBeVisible();
    });
  }

  test("a CTA with somewhere real to go is still a link, not an explanation", async ({ page }) => {
    await page.goto("/preview/marketing");
    await page.waitForTimeout(2000);

    // The assembled site has an agenda, so "See the line-up" must take you to it.
    // Explaining yourself is the fallback for having no destination, not a
    // replacement for having one.
    const lineup = page.getByRole("link", { name: /See the line-up/ });
    await expect(lineup).toBeVisible();
    await expect(lineup).toHaveAttribute("href", /#/);
  });
});
