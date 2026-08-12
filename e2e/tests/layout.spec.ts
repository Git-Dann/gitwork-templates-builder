import { expect, test } from "@playwright/test";

const PAGES = ["/", "/demo", "/preview/saas", "/preview/portfolio", "/preview/marketing"];

/**
 * body.scrollWidth is not a usable measure here: the comparison table sets a
 * min-width inside an overflow-x-auto wrapper, and that inflates the figure even
 * though the content is clipped and the page cannot move. It reads as a failure on
 * /preview/saas, where the table sits directly in the page, and as a pass on
 * /demo, where the device frame happens to clip it — the same markup, two answers.
 *
 * So the test asks the two questions a reader would actually notice: can the page
 * be dragged sideways, and is anything sticking out past the right edge that is
 * not inside something built to scroll.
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

      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 80));

      const contained = (el: Element) => {
        for (let p = el.parentElement; p; p = p.parentElement) {
          const overflow = getComputedStyle(p).overflowX;
          if (overflow === "auto" || overflow === "scroll" || overflow === "hidden") return true;
        }
        return false;
      };

      const overhanging = [...document.querySelectorAll("body *")]
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.right > window.innerWidth + 1 && !contained(el);
        })
        .slice(0, 4)
        .map((el) => `${el.tagName}.${el.className?.toString?.().slice(0, 60)}`);

      return { maxX, overhanging };
    });

    expect(result.maxX).toBe(0);
    expect(result.overhanging).toEqual([]);
  });

  test(`${path} does not make a phone zoom out to fit it`, async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) > 900, "this is a mobile-emulation behaviour");
    await page.goto(path);
    await page.waitForTimeout(1200);

    // The failure this catches is not a scrollbar. When a fixed-width descendant
    // widens the document — even one clipped inside overflow-x:auto, as the
    // comparison table's 34rem min-width did — a mobile browser widens its layout
    // viewport to fit and renders the whole page scaled down. Every word ends up
    // smaller than it was designed to be, and nothing about it looks broken.
    const view = await page.evaluate(() => ({
      layout: window.innerWidth,
      visual: document.documentElement.clientWidth,
    }));
    expect(view.layout).toBe(view.visual);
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
