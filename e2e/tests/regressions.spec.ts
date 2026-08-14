import { expect, test } from "@playwright/test";

/**
 * Three bugs found on a real iOS device, all worth a permanent guard.
 *
 * Two of them share a root cause that is easy to reintroduce: Tailwind v4 moved
 * translate, scale and rotate off `transform` and onto the standalone CSS
 * properties of the same name. Anything that animates or transitions
 * `transform` therefore silently does nothing, or composes on top of Tailwind's
 * translate and lands somewhere unintended.
 */

test("the mobile menu opens centred, with no jump from the corner", async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) > 900, "the burger menu is mobile-only");

  await page.goto("/demo");
  await page.waitForTimeout(1000);
  await page.getByRole("button", { name: "Open menu" }).click();

  // One frame in. The panel is centred by Tailwind's -translate-x-1/2, and the
  // open animation must not translate it again: doing so put it at left -158 on
  // a 390px viewport, so it appeared in the top-left corner and snapped to the
  // middle when the animation ended.
  await page.waitForTimeout(16);
  const early = await page.evaluate(() => {
    const el = document.querySelector('[role="dialog"]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { centre: r.left + r.width / 2, top: r.top, viewportCentre: window.innerWidth / 2 };
  });

  expect(early).not.toBeNull();
  expect(Math.abs(early!.centre - early!.viewportCentre)).toBeLessThan(4);
  expect(early!.top).toBeGreaterThan(0);

  // And it stays there.
  await page.waitForTimeout(500);
  const settled = await page.evaluate(() => {
    const r = document.querySelector('[role="dialog"]')!.getBoundingClientRect();
    return { centre: r.left + r.width / 2, viewportCentre: window.innerWidth / 2 };
  });
  expect(Math.abs(settled.centre - settled.viewportCentre)).toBeLessThan(4);
});

test("the page canvas matches the footer, so overscroll shows no light band", async ({ page }) => {
  await page.goto("/demo");

  // iOS paints the canvas in the rubber-band area past either end of the page.
  // If body's cream propagates there, scrolling past the ink footer shows a
  // cream gap. html must carry its own background for the canvas to be ink.
  const canvas = await page.evaluate(() => {
    const html = getComputedStyle(document.documentElement).backgroundColor;
    const footer = getComputedStyle(document.querySelector("footer")!).backgroundColor;
    const body = getComputedStyle(document.body).backgroundColor;
    return { html, footer, body };
  });

  expect(canvas.html).not.toBe("rgba(0, 0, 0, 0)");
  expect(canvas.html).toBe(canvas.footer);
  expect(canvas.html).not.toBe(canvas.body);
});

test("hover lifts transition the property they actually change", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(800);

  // `-translate-y-1` sets the `translate` property in Tailwind v4, so a
  // transition list naming only `transform` leaves the lift snapping while the
  // shadow eases.
  const offenders = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[class*='hover:-translate-y']")]
      .filter((el) => {
        const props = getComputedStyle(el).transitionProperty;
        return !props.includes("translate") && !props.includes("all");
      })
      .map((el) => el.className.toString().slice(0, 80)),
  );

  expect(offenders).toEqual([]);
});
