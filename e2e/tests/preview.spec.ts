import { expect, test } from "@playwright/test";

/**
 * The demo sites at /preview/<kit>.
 *
 * These pages are deliberately convincing — they are dressed as real clients'
 * sites — so the things worth testing are the things that would make them
 * dishonest or broken rather than how they look:
 *
 *   - no dead links pretending to work,
 *   - the "this is a demo" labelling still present,
 *   - Gitwork's own chrome absent, since these pages opt out of it via a route
 *     group and a stray layout change would silently put it back,
 *   - and the width toggle genuinely reflowing the page rather than scaling it.
 */
const KITS = [
  { path: "/preview/saas", brand: "Northwind", sections: ["features", "pricing", "compare"] },
  { path: "/preview/portfolio", brand: "Ellis Hart", sections: ["work", "about"] },
  { path: "/preview/marketing", brand: "Frontier", sections: ["voices", "faq", "updates"] },
];

for (const kit of KITS) {
  test(`${kit.path} renders as ${kit.brand}'s own site`, async ({ page }) => {
    await page.goto(kit.path);

    // The demo site's brand, not Gitwork's, and exactly one h1.
    await expect(page.locator("header").first().getByText(kit.brand).first()).toBeVisible();
    await expect(page.locator("h1")).toHaveCount(1);

    // Launch Kit's own header and footer must not be here.
    await expect(page.getByRole("link", { name: /Try the blocks/i })).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(0);

    // Still labelled as a demo, at both ends of the page.
    await expect(page.getByText(/is an invented client/i)).toBeVisible();
    await expect(page.getByText(/is a fictional client/i)).toBeVisible();
  });

  test(`${kit.path} has no link that goes nowhere`, async ({ page }) => {
    await page.goto(kit.path);

    const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href") ?? ""));
    expect(hrefs.length).toBeGreaterThan(8);

    for (const href of hrefs) {
      // No placeholder hrefs. A "#" or a javascript: link is exactly the kind of
      // faked affordance these demos are not allowed to have.
      expect(href).not.toBe("#");
      expect(href).not.toMatch(/^javascript:/);

      if (href.startsWith("#")) {
        // Every in-page anchor must resolve to something on this page.
        await expect(page.locator(href)).toHaveCount(1);
      } else {
        expect(href).toMatch(/^(\/|mailto:)/);
      }
    }
  });

  test(`${kit.path} nav anchors land clear of both sticky bars`, async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) < 900, "the inline nav folds into the menu at phone width");
    await page.goto(kit.path);

    for (const id of kit.sections) {
      await page.click(`header nav a[href="#${id}"]`);
      await page.waitForTimeout(700);

      const landed = await page.evaluate((anchor) => {
        const target = document.querySelector(anchor)!.getBoundingClientRect();
        const header = document.querySelector("header")!.getBoundingClientRect();
        return { top: Math.round(target.top), headerBottom: Math.round(header.bottom) };
      }, `#${id}`);

      // The section's top edge must be at or below the header, not tucked under it.
      expect(landed.top).toBeGreaterThanOrEqual(landed.headerBottom - 2);
    }
  });
}

test("the width toggle reflows the site instead of scaling it", async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) < 640, "the control is desktop-only — a phone is already narrow");
  await page.goto("/preview/saas");
  await page.waitForTimeout(600);

  const measure = () =>
    page.evaluate(() => {
      const nav = document.querySelector("header nav")!;
      const grid = document.querySelector("#features [class*='grid']")!;
      return {
        navDisplay: getComputedStyle(nav).display,
        columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
        siteWidth: Math.round(document.querySelector("header")!.getBoundingClientRect().width),
      };
    });

  const wide = await measure();
  expect(wide.navDisplay).not.toBe("none");
  expect(wide.columns).toBeGreaterThan(1);

  await page.click('button[aria-label="Phone width"]');
  await page.waitForTimeout(900);

  const narrow = await measure();
  expect(narrow.siteWidth).toBeLessThanOrEqual(390);
  // Container queries, not a transform: the nav folds and the grid collapses.
  expect(narrow.navDisplay).toBe("none");
  expect(narrow.columns).toBeLessThan(wide.columns);
  await expect(page.locator("header button[aria-label^='Open the']")).toBeVisible();
});

test("the demo site's own menu opens centred and only offers real anchors", async ({
  page,
  viewport,
}) => {
  test.skip((viewport?.width ?? 0) > 900, "the menu is the phone-width nav");
  await page.goto("/preview/marketing");
  await page.click("header button[aria-label^='Open the']");

  const panel = page.getByRole("dialog");
  await expect(panel).toBeVisible();

  // The Launch Kit header shipped this bug once: a keyframe animating transform
  // composed over Tailwind's centring translate and threw the panel to the corner.
  const box = (await panel.boundingBox())!;
  const width = viewport?.width ?? 375;
  expect(Math.abs(box.x - (width - box.width) / 2)).toBeLessThan(8);

  const hrefs = await panel.locator("a").evaluateAll((as) =>
    as.map((a) => a.getAttribute("href") ?? ""),
  );
  expect(hrefs.length).toBeGreaterThan(2);
  for (const href of hrefs) {
    expect(href.startsWith("#")).toBe(true);
    await expect(page.locator(href)).toHaveCount(1);
  }
});

test("reduced motion leaves every section of a demo site visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/preview/marketing");
  await page.waitForTimeout(1200);

  await expect(page.locator("[data-reveal]")).toHaveCount(0);
  const hidden = await page.evaluate(
    () =>
      [...document.querySelectorAll("main *")].filter(
        (el) => getComputedStyle(el).opacity === "0" && (el as HTMLElement).offsetHeight > 40,
      ).length,
  );
  expect(hidden).toBe(0);
});

test("the demo pages are reachable from the marketing page and the gallery", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Walk through a demo site/i }).click();
  await expect(page).toHaveURL(/\/preview\/saas$/);

  await page.goto("/demo");
  await page.getByRole("link", { name: /Open the demo site/i }).first().click();
  await expect(page).toHaveURL(/\/preview\/(saas|portfolio|marketing)$/);
});
