import { expect, test } from "@playwright/test";

const EXPERIMENT_SLUGS = [
  "earth-scale",
  "horizon",
  "eratosthenes",
  "lunar-eclipse",
  "day-and-night",
  "stars-and-latitude",
  "flight-routes",
  "gravity",
];

test.describe("Beyond the Horizon E2E Verification", () => {
  test("homepage loads cleanly without console errors and links to all exhibits", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Beyond the Horizon\./i })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Earth in numbers/i })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /The evidence is all around us\./i })
    ).toBeVisible();

    for (const slug of EXPERIMENT_SLUGS) {
      await expect(
        page.locator(`a[href="/experiments/${slug}"]`).first()
      ).toBeVisible();
    }

    // No horizontal overflow
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasOverflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test("all eight experiment routes render interactive laboratories", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    for (const slug of EXPERIMENT_SLUGS) {
      await page.goto(`/experiments/${slug}`);
      await expect(page.locator("h1")).toBeVisible();
      await expect(
        page.getByRole("region", { name: /Interactive scientific laboratory/i })
      ).toBeVisible();
    }

    // Verify toggling annotations on Day & Night 3D globe triggers zero React unmount errors
    await page.goto("/experiments/day-and-night", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Hide annotations/i }).click();
    await page.getByRole("button", { name: /Show annotations/i }).click();
    expect(consoleErrors).toEqual([]);
  });

  test("earth-scale guided mode, presets, and sources page work", async ({
    page,
  }) => {
    await page.goto("/experiments/earth-scale", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /^Human\s*5 m$/i }).click();
    await expect(page.getByText(/5\.0 m/i).first()).toBeVisible();

    await page.getByRole("tab", { name: /Guided Mode/i }).click();
    await expect(page.getByText(/Step 1 \/ 4/i)).toBeVisible();

    await page.goto("/sources");
    await expect(
      page.getByRole("heading", { name: /Scientific sources & references/i })
    ).toBeVisible();

    await page.goto("/about");
    await expect(
      page.getByRole("heading", { name: /Curiosity first\./i })
    ).toBeVisible();
  });

  test("respects prefers-reduced-motion and handles WebGL fallback gracefully", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      reducedMotion: "reduce",
    });
    const page = await context.newPage();

    // Override WebGL context creation to verify 2D orthographic fallback renders cleanly
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") {
          return null;
        }
        return (orig as (...a: unknown[]) => unknown).apply(this, [type, ...args]);
      } as typeof HTMLCanvasElement.prototype.getContext;
    });

    await page.goto("/experiments/flight-routes");
    await expect(
      page.getByText(/2D Orthographic Projection \(WebGL fallback\)/i)
    ).toBeVisible();
    await context.close();
  });
});
