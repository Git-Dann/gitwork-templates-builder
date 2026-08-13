import { readFile } from "node:fs/promises";

import { expect, test } from "@playwright/test";

/**
 * The builder.
 *
 * The things worth guarding here are the ones that were actually broken during the
 * build and would break silently again:
 *
 *   - typing into the canvas. The block's own MutationObserver re-applies the
 *     document's text on every mutation, which meant the first version reverted
 *     every keystroke as it was typed. It looked like dropped letters, not like a
 *     bug in an observer.
 *   - the theme reaching the blocks. It works because the blocks were written
 *     against tokens and the canvas overrides the custom properties; if a block
 *     ever hardcodes a hex, this is what notices.
 *   - the export being a real page. It has to carry the edits, the theme and the
 *     fonts, and it must NOT carry the editor's own furniture — the selection
 *     outline, or the classes that make a block's buttons inert while editing.
 *     A built page whose every link is dead looks perfect in a screenshot.
 */
test.describe("builder", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1000, "desktop tool");

  test("opens on a page of real blocks", async ({ page }) => {
    await page.goto("/builder");
    await page.waitForTimeout(2500);

    await expect(page.locator("[data-block-id]")).toHaveCount(8);
    // The blocks are the real components, not previews of them.
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // And their text has been indexed for editing.
    expect(await page.locator("[data-builder-run]").count()).toBeGreaterThan(50);
  });

  test("typing on the canvas sticks, and survives a re-render", async ({ page }) => {
    await page.goto("/builder");
    await page.waitForTimeout(2500);

    const heading = page.locator("[data-block-id] h1").first();
    await heading.dblclick();
    await page.keyboard.type("A headline typed in the builder");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(600);
    await expect(heading).toHaveText("A headline typed in the builder");

    // Force a re-render of the whole canvas by changing the theme, then check the
    // edit is still there. This is the regression that the observer guard fixes.
    await page.getByRole("button", { name: "Theme" }).click();
    await page
      .locator('aside input[type="color"]')
      .first()
      .evaluate((input: HTMLInputElement) => {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
        set.call(input, "#123456");
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
    await page.waitForTimeout(800);
    await expect(heading).toHaveText("A headline typed in the builder");

    // And it survives a reload, because the document is persisted.
    await page.reload();
    await page.waitForTimeout(2500);
    await expect(page.locator("[data-block-id] h1").first()).toHaveText(
      "A headline typed in the builder",
    );
  });

  test("text that inherits its colour inherits ink, not the editor's cream", async ({ page }) => {
    await page.goto("/builder");
    await page.waitForTimeout(2500);

    // The bug this catches: the editor shell is ink with text-cream, and several
    // blocks set a background but no text colour — the feature grid's headings, the
    // steps, the agenda. On the real site they inherit from body, which is ink. In
    // the builder they inherited from the chrome, so every one of those headings and
    // every currentColor icon came out cream on white: invisible, below the fold,
    // and with nothing logged anywhere.
    //
    // The invariant is simply that the canvas restates what body states.
    const canvasColour = await page.evaluate(() => {
      const canvas = document
        .querySelector("[data-block-id]")!
        .closest("[style*='--color-ink']") as HTMLElement;
      return getComputedStyle(canvas).color;
    });
    // #17121f, the ink token these blocks are written against.
    expect(canvasColour).toBe("rgb(23, 18, 31)");

    // And the element that actually disappeared: a feature-grid heading, which sets
    // a size and a face but no colour, on a paper background.
    await expect(page.getByRole("heading", { name: "Preview per branch" })).toHaveCSS(
      "color",
      "rgb(23, 18, 31)",
    );
  });

  test("the theme reaches every block", async ({ page }) => {
    await page.goto("/builder");
    await page.waitForTimeout(2000);

    await page.getByRole("button", { name: "Theme" }).click();
    await page
      .locator('aside input[type="color"]')
      .first()
      .evaluate((input: HTMLInputElement) => {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
        set.call(input, "#0d2b1d");
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
    await page.waitForTimeout(600);

    const applied = await page.evaluate(() => {
      const block = document.querySelector("[data-block-id]")!;
      const canvas = block.closest("[style*='--color-ink']") as HTMLElement | null;
      return {
        token: canvas ? getComputedStyle(canvas).getPropertyValue("--color-ink").trim() : null,
        // A block that hardcodes a hex instead of using the token would not change.
        painted: getComputedStyle(block.firstElementChild!).backgroundColor,
      };
    });
    expect(applied.token).toBe("#0d2b1d");
    expect(applied.painted).toBe("rgb(13, 43, 29)");
  });

  test("blocks can be added, reordered and removed", async ({ page }) => {
    await page.goto("/builder");
    await page.waitForTimeout(2000);

    const outline = page.locator("aside ol li");
    const startCount = await outline.count();

    await page.getByRole("button", { name: /^Portfolio/ }).click();
    await page
      .getByRole("button", { name: /^Process/ })
      .first()
      .click();
    await page.waitForTimeout(900);
    await expect(outline).toHaveCount(startCount + 1);

    const first = await outline.first().innerText();
    await outline.nth(1).hover();
    await outline
      .nth(1)
      .getByRole("button", { name: /Move .* up/ })
      .click();
    await page.waitForTimeout(400);
    expect(await outline.first().innerText()).not.toBe(first);

    await outline.first().hover();
    await outline
      .first()
      .getByRole("button", { name: /Remove/ })
      .click();
    await page.waitForTimeout(400);
    await expect(outline).toHaveCount(startCount);
  });

  test("undo and redo walk the document", async ({ page }) => {
    await page.goto("/builder");
    await page.waitForTimeout(2000);

    const outline = page.locator("aside ol li");
    const before = await outline.count();
    await page.getByRole("button", { name: /^Marketing/ }).click();
    await page
      .getByRole("button", { name: /^Agenda/ })
      .first()
      .click();
    await page.waitForTimeout(700);
    expect(await outline.count()).toBe(before + 1);

    await page.getByRole("button", { name: "Undo" }).click();
    await page.waitForTimeout(400);
    expect(await outline.count()).toBe(before);

    await page.getByRole("button", { name: "Redo" }).click();
    await page.waitForTimeout(400);
    expect(await outline.count()).toBe(before + 1);
  });

  test("preview hands interactivity back and hides the editor", async ({ page }) => {
    await page.goto("/builder");
    await page.waitForTimeout(2000);

    await expect(page.locator("aside")).toHaveCount(2);
    await page.getByRole("button", { name: "Preview" }).click();
    await page.waitForTimeout(500);
    await expect(page.locator("aside")).toHaveCount(0);

    // In preview the block's own controls work again.
    const pointerEvents = await page.evaluate(() => {
      const button = document.querySelector("[data-block-id] button");
      return button ? getComputedStyle(button).pointerEvents : null;
    });
    expect(pointerEvents).toBe("auto");
  });

  test("the app view puts the page in a device, and stays out of the build", async ({ page }) => {
    await page.goto("/builder");
    await page.waitForTimeout(2500);

    await page.getByRole("button", { name: "App view" }).click();
    await page.waitForTimeout(1000);

    const framed = await page.evaluate(() => {
      const block = document.querySelector("[data-block-id]")!;
      const canvas = block.parentElement!.parentElement!;
      const grid = document.querySelector("[data-block-id] .grid");
      return {
        canvasWidth: Math.round(canvas.getBoundingClientRect().width),
        rails: document.querySelectorAll("aside").length,
        // The chrome is drawn, not operable: nothing in it may take focus.
        focusableChrome: document.querySelectorAll(
          "[aria-hidden='true'] button, [aria-hidden='true'] a, [aria-hidden='true'] input",
        ).length,
        // Container queries, not a transform: the hero collapses to one column.
        heroColumns: grid ? getComputedStyle(grid).gridTemplateColumns.split(" ").length : 0,
      };
    });

    expect(framed.canvasWidth).toBe(390);
    expect(framed.rails).toBe(0);
    expect(framed.focusableChrome).toBe(0);
    expect(framed.heroColumns).toBe(1);
    await expect(page.getByText(/the app chrome are a mock-up/i)).toBeVisible();

    // Building from the app view must produce the page, not the device. The chassis
    // sits outside the element the export reads, which is what guarantees it.
    await page.getByRole("button", { name: "Build", exact: true }).click();
    await page.waitForTimeout(3000);
    const built = await page.locator("[role='dialog'] pre").innerText();
    expect(built).toContain("<!doctype html>");
    expect(built).not.toContain("9:41");
    expect(built).not.toContain("Saved");
    await page.keyboard.press("Escape");

    // And the editor comes back.
    await page.getByRole("button", { name: "App view" }).click();
    await page.waitForTimeout(600);
    await expect(page.locator("aside")).toHaveCount(2);
  });

  test("a design can be shared as a link", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/builder");
    await page.waitForTimeout(2000);

    const heading = page.locator("[data-block-id] h1").first();
    await heading.dblclick();
    await page.keyboard.type("Shared by link");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(500);

    await page.getByRole("button", { name: "Share" }).click();
    await page.waitForTimeout(500);
    const url = await page.evaluate(() => navigator.clipboard.readText());
    expect(url).toContain("/builder#d=");

    // Open the link in a page with no stored document of its own.
    const other = await context.newPage();
    await other.addInitScript(() => window.localStorage.clear());
    await other.goto(url);
    await other.waitForTimeout(2500);
    await expect(other.locator("[data-block-id] h1").first()).toHaveText("Shared by link");
    await other.close();
  });

  test("a style preset restyles the canvas, and sticks", async ({ page }) => {
    await page.goto("/builder");
    await page.waitForTimeout(2500);
    await page.getByRole("button", { name: "Theme" }).click();

    const read = () =>
      page.evaluate(() => {
        const block = document.querySelector("[data-block-id]")!;
        const canvas = block.closest("[style*='--color-ink']") as HTMLElement;
        const heading = document.querySelector("[data-block-id] h1")!;
        // The canary for a block that hardcodes a hex rather than reading a token.
        const bar = document.querySelector('[role="img"][aria-label*="Bar chart"] div:last-child')!;
        return {
          ink: getComputedStyle(canvas).getPropertyValue("--color-ink").trim(),
          radius: getComputedStyle(canvas).getPropertyValue("--radius-3xl").trim(),
          font: getComputedStyle(heading).fontFamily.split(",")[0].replace(/["']/g, ""),
          chart: getComputedStyle(bar).backgroundColor,
        };
      });

    expect((await read()).font).toBe("Fraunces");

    await page
      .locator("aside")
      .getByRole("button", { name: /^Bloom/ })
      .click();
    await page.waitForTimeout(1200);
    expect(await read()).toEqual({
      ink: "#3a2430",
      radius: "25px",
      font: "Playfair Display",
      chart: "rgb(246, 201, 213)",
    });

    await page
      .locator("aside")
      .getByRole("button", { name: /^Deep product/ })
      .click();
    await page.waitForTimeout(1200);
    const deep = await read();
    expect(deep).toEqual({
      ink: "#0a1628",
      radius: "12.5px",
      font: "Inter",
      chart: "rgb(126, 179, 240)",
    });

    // The style's typography is not modelled in the editable theme — only the
    // palette and the radius are — so the id has to be persisted alongside them.
    // Without it the fonts would revert the moment someone reloaded, or nudged a
    // swatch, which is the failure this half of the test exists for.
    await page.reload();
    await page.waitForTimeout(2500);
    expect((await read()).font).toBe("Inter");

    await page.getByRole("button", { name: "Theme" }).click();
    await page
      .locator('aside input[type="color"]')
      .first()
      .evaluate((input: HTMLInputElement) => {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
        set.call(input, "#101820");
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
    await page.waitForTimeout(800);
    const nudged = await read();
    expect(nudged.ink).toBe("#101820");
    expect(nudged.font).toBe("Inter");
  });

  test("the build carries the style, and only the fonts it uses", async ({ page }) => {
    await page.goto("/builder");
    await page.waitForTimeout(2500);
    await page.getByRole("button", { name: "Theme" }).click();
    await page
      .locator("aside")
      .getByRole("button", { name: /^Deep product/ })
      .click();
    await page.waitForTimeout(1200);

    await page.getByRole("button", { name: "Build", exact: true }).click();
    await page.waitForTimeout(3000);

    // The downloaded file, not the preview pane: the pane truncates at 20k
    // characters, and the theme block is the last thing in the document. Reading
    // the artefact is the better test anyway — it is what gets sent to a client.
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /^Download/ }).click(),
    ]);
    const html = await readFile(await download.path(), "utf8");

    expect(html).toContain("#0a1628");
    expect(html).toContain("--font-inter");
    // Self-contained: the faces are embedded, not linked at a path that only
    // resolves on this origin. Otherwise the export looks right in the browser
    // that made it and falls back to Times everywhere else.
    expect(html).not.toContain("url(/_next/static/media/");

    // But only the faces the canvas is actually set in. The site declares seven
    // families so that any preset can be applied without a rebuild, and embedding
    // all of them took a 530KB export to 1.09MB — half a megabyte of fonts nobody
    // was looking at. Unused families keep their absolute URL rather than being
    // dropped, so the worst case is a page that wants the network, not one with
    // no fonts.
    const facesFor = (family: string) =>
      (html.match(/@font-face\s*{[^}]*}/g) ?? []).filter((block) => block.includes(family));
    expect(facesFor("Inter").some((block) => block.includes("data:font/woff2"))).toBe(true);
    expect(facesFor("Playfair Display").length).toBeGreaterThan(0);
    expect(facesFor("Playfair Display").some((block) => block.includes("data:"))).toBe(false);

    await page.getByRole("button", { name: /Next.js page/ }).click();
    const code = await page.locator("[role='dialog'] pre").innerText();
    expect(code).toContain("--font-inter");
    expect(code).toContain("--tracking-display");
  });

  test("the build produces a page, without the editor in it", async ({ page }) => {
    await page.goto("/builder");
    await page.waitForTimeout(2000);

    await page.getByRole("button", { name: "Build", exact: true }).click();
    await page.waitForTimeout(3000);

    const built = await page.locator("[role='dialog'] pre").innerText();
    expect(built).toContain("<!doctype html>");
    // The editor's own furniture must not be in the output.
    expect(built).not.toContain("data-builder-run");
    expect(built).not.toContain("data-block-id");
    expect(built).not.toContain("builder-editing");

    await page.getByRole("button", { name: /Next.js page/ }).click();
    const code = await page.locator("[role='dialog'] pre").innerText();
    expect(code).toContain("export default function Page()");
    expect(code).toContain("@/components/blocks/");
  });
});
