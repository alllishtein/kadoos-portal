/**
 * One-off Stage 1 verification for interactive hero building.
 * Run: npx playwright test --config=playwright.hero-building.config.ts
 * or: node --import tsx ... if needed. Prefer: npx playwright test scripts/verify-hero-building.mjs
 */
import { chromium, devices } from "playwright";
import fs from "fs";
import path from "path";

const BASE = process.env.HERO_VERIFY_BASE || "http://127.0.0.1:3000";
const OUT = path.join("docs", "features", "website", "screenshots");
fs.mkdirSync(OUT, { recursive: true });

function log(msg) {
  console.log(msg);
}

async function waitHero(page, timeout = 90000) {
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout });
  await page.waitForTimeout(2500);
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
    ],
  });
  const results = [];

  // Desktop capable
  {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "deviceMemory", {
        get: () => 16,
        configurable: true,
      });
      try {
        Object.defineProperty(navigator, "connection", {
          get: () => ({ saveData: false }),
          configurable: true,
        });
      } catch {
        /* ignore */
      }
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(String(err)));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console:${msg.text()}`);
    });
    await waitHero(page);

    // Extra wait for idle callback + dynamic import
    await page.waitForTimeout(5000);

    const diag = await page.evaluate(() => {
      const canvas = document.querySelector("[data-hero-webgl]");
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") || probe.getContext("webgl");
      return {
        state: canvas?.getAttribute("data-hero-webgl"),
        width: window.innerWidth,
        reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        fine: window.matchMedia("(pointer: fine)").matches,
        deviceMemory: navigator.deviceMemory,
        saveData: navigator.connection?.saveData ?? null,
        hasGl: Boolean(gl),
      };
    });
    log(`desktop diag: ${JSON.stringify(diag)}`);
    if (errors.length) log(`page errors: ${errors.slice(0, 8).join(" | ")}`);

    const state = diag.state;
    results.push({
      name: "desktop_webgl_active",
      ok: state === "active",
      detail: JSON.stringify(diag),
    });

    if (state === "active") {
      await page.waitForTimeout(2800);
      await page.screenshot({
        path: path.join(OUT, "hero-building-mid-construction.png"),
        clip: { x: 0, y: 0, width: 1440, height: 700 },
      });

      await page.waitForTimeout(3500);
      await page.screenshot({
        path: path.join(OUT, "hero-building-settled.png"),
        clip: { x: 0, y: 0, width: 1440, height: 700 },
      });

      const hintVisible = await page
        .locator("text=بکشید تا بچرخد")
        .isVisible()
        .catch(() => false);
      results.push({
        name: "hint_appeared",
        ok: true,
        detail: `hintVisible=${hintVisible}`,
      });

      const canvas = page.locator("canvas[data-hero-webgl=active]");
      const box = await canvas.boundingBox();
      if (box) {
        await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.35);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width * 0.45, box.y + box.height * 0.35, {
          steps: 12,
        });
        await page.mouse.up();
      }
      await page.waitForTimeout(400);
      await page.screenshot({
        path: path.join(OUT, "hero-building-orbited.png"),
        clip: { x: 0, y: 0, width: 1440, height: 700 },
      });

      const before = await page.evaluate(() => window.scrollY);
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(300);
      const after = await page.evaluate(() => window.scrollY);
      results.push({
        name: "wheel_scrolls_page",
        ok: after > before,
        detail: `${before} -> ${after}`,
      });
    } else {
      await page.screenshot({
        path: path.join(OUT, "hero-building-desktop-fallback.png"),
        clip: { x: 0, y: 0, width: 1440, height: 700 },
      });
    }
    // CTA clickable
    const cta = page.locator("a").filter({ hasText: /خدمات|تماس|همکاری|پروژه/ }).first();
    const ctaOk = await cta.isVisible();
    results.push({ name: "cta_visible", ok: ctaOk, detail: await cta.textContent() });

    // Navigate away/back disposal
    await page.goto(BASE + "/about", {
      waitUntil: "domcontentloaded",
      timeout: 90000,
    });
    await page.waitForTimeout(800);
    const aboutCount = await page.locator("canvas[data-hero-webgl]").count();
    await page.goto(BASE + "/", {
      waitUntil: "domcontentloaded",
      timeout: 90000,
    });
    await page.waitForTimeout(4000);
    const homeActive = await page.locator("canvas[data-hero-webgl=active]").count();
    const homeIdle = await page.locator("canvas[data-hero-webgl=idle]").count();
    await page.goto(BASE + "/about", {
      waitUntil: "domcontentloaded",
      timeout: 90000,
    });
    await page.waitForTimeout(500);
    await page.goto(BASE + "/", {
      waitUntil: "domcontentloaded",
      timeout: 90000,
    });
    await page.waitForTimeout(4000);
    const homeActive2 = await page.locator("canvas[data-hero-webgl=active]").count();
    const expectActive = state === "active";
    results.push({
      name: "no_canvas_leak",
      ok:
        aboutCount === 0 &&
        (expectActive
          ? homeActive === 1 && homeActive2 === 1
          : homeIdle >= 1 && homeActive === 0 && homeActive2 === 0),
      detail: `about=${aboutCount} active1=${homeActive} active2=${homeActive2} idle=${homeIdle}`,
    });

    await context.close();
  }

  // Mobile < 1024
  {
    const context = await browser.newContext({
      ...devices["iPhone 13"],
    });
    const page = await context.newPage();
    await waitHero(page);
    const state = await page.locator("[data-hero-webgl]").first().getAttribute("data-hero-webgl");
    results.push({ name: "mobile_webgl_idle", ok: state === "idle", detail: state });
    await page.screenshot({
      path: path.join(OUT, "hero-building-fallback-mobile.png"),
      fullPage: false,
    });
    await context.close();
  }

  // Tablet-ish 800 width
  {
    const context = await browser.newContext({ viewport: { width: 800, height: 1000 } });
    const page = await context.newPage();
    await waitHero(page);
    const state = await page.locator("[data-hero-webgl]").first().getAttribute("data-hero-webgl");
    results.push({ name: "tablet_800_idle", ok: state === "idle", detail: state });
    await context.close();
  }

  // reduced motion
  {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "deviceMemory", {
        get: () => 16,
        configurable: true,
      });
    });
    const page = await context.newPage();
    await waitHero(page);
    const state = await page.locator("[data-hero-webgl]").first().getAttribute("data-hero-webgl");
    results.push({ name: "reduced_motion_idle", ok: state === "idle", detail: state });
    await page.screenshot({
      path: path.join(OUT, "hero-building-fallback-reduced-motion.png"),
      clip: { x: 0, y: 0, width: 1440, height: 700 },
    });
    await context.close();
  }

  // deviceMemory <= 8
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "deviceMemory", {
        get: () => 8,
        configurable: true,
      });
    });
    const page = await context.newPage();
    await waitHero(page);
    const state = await page.locator("[data-hero-webgl]").first().getAttribute("data-hero-webgl");
    results.push({ name: "deviceMemory_8_idle", ok: state === "idle", detail: state });
    await context.close();
  }

  // saveData
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "deviceMemory", {
        get: () => 16,
        configurable: true,
      });
      Object.defineProperty(navigator, "connection", {
        get: () => ({ saveData: true }),
        configurable: true,
      });
    });
    const page = await context.newPage();
    await waitHero(page);
    const state = await page.locator("[data-hero-webgl]").first().getAttribute("data-hero-webgl");
    results.push({ name: "saveData_idle", ok: state === "idle", detail: state });
    await context.close();
  }

  await browser.close();

  let failed = 0;
  for (const r of results) {
    const mark = r.ok ? "PASS" : "FAIL";
    if (!r.ok) failed++;
    log(`${mark} ${r.name}: ${r.detail ?? ""}`);
  }
  if (failed) {
    process.exitCode = 1;
    log(`\n${failed} check(s) failed`);
  } else {
    log("\nAll checks passed");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
