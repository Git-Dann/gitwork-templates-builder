import { expect, test } from "@playwright/test";

/**
 * The main navigation.
 *
 * The bug worth a permanent guard: "Live blocks" pointed at `/demo`, and the
 * page most likely to have it clicked *is* `/demo`. So on that page it was a
 * link to the URL you were already on — no navigation, no scroll, nothing. It
 * did not look broken in code review and it did not throw; it just did nothing,
 * which is the worst kind of dead control because the visitor concludes the site
 * is broken rather than that they misread a label.
 *
 * The invariant, therefore, is behavioural rather than structural: from every
 * page the header appears on, every entry in the main nav must change either the
 * URL or the scroll position.
 */
const PAGES = ["/", "/demo"];

test.describe("main navigation", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "the inline row is lg and up");

  for (const from of PAGES) {
    test(`every main-nav entry does something from ${from}`, async ({ page }) => {
      const nav = page.getByRole("navigation", { name: "Main" });

      await page.goto(from);
      await page.waitForTimeout(1200);
      const labels = await nav.getByRole("link").allInnerTexts();
      expect(labels.length).toBeGreaterThan(0);

      for (const label of labels) {
        await page.goto(from);
        await page.waitForTimeout(1200);
        const before = { url: page.url(), y: await page.evaluate(() => window.scrollY) };

        await nav.getByRole("link", { name: label, exact: true }).click();
        await page.waitForTimeout(1200);
        const after = { url: page.url(), y: await page.evaluate(() => window.scrollY) };

        expect(
          after.url !== before.url || after.y !== before.y,
          `"${label}" from ${from} changed neither the URL nor the scroll position`,
        ).toBe(true);
      }
    });
  }

  test("the demo sites are reachable from the header, by name", async ({ page }) => {
    await page.goto("/demo");
    await page.waitForTimeout(1200);

    const nav = page.getByRole("navigation", { name: "Main" });
    await nav.getByRole("button", { name: /Demo sites/ }).click();

    const items = await page.getByRole("menuitem").allInnerTexts();
    // The three invented clients, plus the way to the cards that explain them.
    expect(items.length).toBe(4);
    expect(items.join(" ")).toContain("Northwind");
    expect(items.join(" ")).toContain("Ellis Hart");
    expect(items.join(" ")).toContain("Frontier");

    await page.getByRole("menuitem", { name: /Northwind/ }).click();
    await page.waitForTimeout(1500);
    expect(page.url()).toContain("/preview/saas");
  });

  test("the section entries land on their section, not the top of the page", async ({ page }) => {
    await page.goto("/demo");
    await page.waitForTimeout(1200);

    const nav = page.getByRole("navigation", { name: "Main" });
    await nav.getByRole("link", { name: "Live blocks" }).click();
    await page.waitForTimeout(1200);

    // The gallery heading is on screen, and below the sticky header rather than
    // under it — which is what the section's scroll-margin buys.
    const heading = page.getByRole("heading", { name: /Or take them one at a time/ });
    await expect(heading).toBeInViewport();
    const top = await heading.evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThan(0);
  });
});

test("the phone menu lists the demo sites, and every link in it is real", async ({
  page,
  viewport,
}) => {
  test.skip((viewport?.width ?? 0) >= 1024, "the sheet is below lg");

  await page.goto("/");
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.waitForTimeout(600);

  const sheet = page.getByRole("dialog");
  await expect(sheet.getByRole("link", { name: "Northwind" })).toBeVisible();
  await expect(sheet.getByRole("link", { name: "Ellis Hart" })).toBeVisible();
  await expect(sheet.getByRole("link", { name: "Frontier" })).toBeVisible();

  // No href="#" and nothing pointing at a route that does not exist. A menu is
  // exactly where a placeholder link survives longest, because it is one click
  // away from every page and nobody clicks all of it.
  const hrefs = await sheet.getByRole("link").evaluateAll((links) =>
    links.map((link) => link.getAttribute("href") ?? ""),
  );
  expect(hrefs.length).toBeGreaterThan(5);
  for (const href of hrefs) {
    expect(href).not.toBe("#");
    expect(href.startsWith("/")).toBe(true);
    const response = await page.request.get(href.split("#")[0] || "/");
    expect(response.status(), `${href} is a dead link`).toBe(200);
  }
});
