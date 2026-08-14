import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * The front door — the only public page on the platform.
 *
 * Two things are worth guarding. It is set in the Gitwork brand rather than the
 * client theme, and those are two separate token sets in one stylesheet, so a
 * mix-up is easy and looks like nothing until a client's purple turns up in our
 * admin. And it must not pretend to sign anyone in: Auth.js lands in milestone
 * 2, so until then the form has to say so rather than showing "check your inbox"
 * for a link that will never arrive.
 */
test.describe("sign in", () => {
  test("is set in the Gitwork brand, not the client theme", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(1200);

    const brand = await page.evaluate(() => {
      const main = document.querySelector("main")!;
      const heading = document.querySelector("h1")!;
      const accent = heading.querySelector("em")!;
      return {
        ground: getComputedStyle(main).backgroundColor,
        accent: getComputedStyle(accent).color,
        headingFont: getComputedStyle(heading).fontFamily.split(",")[0].replace(/["']/g, ""),
        // Not just "the first p" — that is the mono eyebrow. This is the lede,
        // which is the element that has to be in the body face.
        bodyFont: getComputedStyle(
          [...document.querySelectorAll("p")].find((p) =>
            (p.textContent ?? "").includes("Sign in to edit"),
          )!,
        )
          .fontFamily.split(",")[0]
          .replace(/["']/g, ""),
        labelFont: getComputedStyle(
          [...document.querySelectorAll("p")].find((p) =>
            (p.textContent ?? "").includes("From prompt to production"),
          )!,
        )
          .fontFamily.split(",")[0]
          .replace(/["']/g, ""),
      };
    });

    // docs/BRAND.md §1.1 — ink #0C0C18 and signal #6B52FF, and not ours to adjust.
    expect(brand.ground).toBe("rgb(12, 12, 24)");
    expect(brand.accent).toBe("rgb(107, 82, 255)");
    // §1.2 — Fraunces display, Inter body and UI, JetBrains Mono for labels.
    expect(brand.headingFont).toBe("Fraunces");
    expect(brand.bodyFont).toBe("Inter");
    expect(brand.labelFont).toBe("JetBrains Mono");
  });

  test("one accent, per the brand", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(1200);

    // "One purple accent per page. Never two." The submit button is signal
    // because it is the action; the headline's accent run is the same purple as
    // one idea, not a second one. What this catches is a third thing creeping in.
    const purpleFills = await page.evaluate(() => {
      const signal = "rgb(107, 82, 255)";
      return [...document.querySelectorAll("main *")].filter(
        (el) => getComputedStyle(el).backgroundColor === signal,
      ).length;
    });
    expect(purpleFills).toBe(1);
  });

  test("does not pretend to send a link", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(1000);

    const posts: string[] = [];
    page.on("request", (req) => {
      if (req.method() === "POST") posts.push(req.url());
    });

    await page.getByLabel(/Email address/i).fill("someone@example.com");
    await page.getByRole("button", { name: /Send me a link/ }).click();
    await page.waitForTimeout(800);

    // It says what it is, and it has not quietly kept the address.
    await expect(page.getByText(/Not connected yet/i)).toBeVisible();
    await expect(page.getByText(/no link has been sent/i)).toBeVisible();
    expect(posts).toEqual([]);
  });

  test("validates before it explains", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(1000);

    // An empty submit is a different message from a malformed one, and neither
    // should reach the not-built notice — the validation is real and stays real
    // when auth lands.
    await page.getByRole("button", { name: /Send me a link/ }).click();
    await expect(page.getByText(/Enter your email address/i)).toBeVisible();
    await expect(page.getByText(/Not connected yet/i)).toHaveCount(0);

    await page.getByLabel(/Email address/i).fill("not-an-address");
    await page.getByRole("button", { name: /Send me a link/ }).click();
    await expect(page.getByText(/does not look like an email address/i)).toBeVisible();

    // The error is tied to the input, so a screen reader hears it on the field.
    const described = await page
      .getByLabel(/Email address/i)
      .getAttribute("aria-describedby");
    expect(described).toBe("sign-in-error");
  });

  test("has no WCAG A/AA violations", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(1500);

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

  test("stays out of search", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    // The platform is not a marketing site and must not be indexed as one.
    const robots = await page
      .locator('meta[name="robots"]')
      .getAttribute("content");
    expect(robots).toContain("noindex");
  });
});
