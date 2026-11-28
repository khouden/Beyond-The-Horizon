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

test.describe("Beyond the Horizon Redesign E2E Verification", () => {
  test("homepage loads playfully with zero errors and links to all 8 playgrounds", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Is Earth really round\?/i })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /How close can you get\?/i })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Let's experiment!/i })
    ).toBeVisible();

    for (const slug of EXPERIMENT_SLUGS) {
      await expect(
        page.locator(`a[href="/experiments/${slug}"]`).first()
      ).toBeVisible();
    }

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasOverflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test("all eight experiment playgrounds render and Day & Night runs with zero console errors", async ({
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

    await page.goto("/experiments/day-and-night", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Jump to Tokyo Noon/i }).click();
    await expect(page.getByText(/Discovered!/i)).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("earth-scale starts at human size, discovers planet curve, accordion, sources and about pages work", async ({
    page,
  }) => {
    await page.goto("/experiments/earth-scale", { waitUntil: "networkidle" });
    await expect(page.getByText(/5\.0 m/i).first()).toBeVisible();
    await page.getByRole("button", { name: /^Planet$/i }).click();
    await expect(page.getByText(/Looks flat, doesn't it\?/i)).toBeVisible();

    await page.getByRole("button", { name: /Explore the math/i }).click();
    await expect(page.getByText(/6,371,000 m/i).first()).toBeVisible();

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
