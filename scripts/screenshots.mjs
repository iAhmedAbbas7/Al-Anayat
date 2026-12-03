#!/usr/bin/env node
/**
 * Visual QA: captures the page at every target breakpoint using the locally installed Chrome
 * (playwright-core, no browser download), and reports horizontal overflow and console errors.
 *
 * Usage: node scripts/screenshots.mjs [url] [outDir] [widths] [--sections] [--motion]
 *   url       default http://localhost:3000
 *   outDir    default .screenshots
 *   widths    comma-separated, default 360,390,768,1024,1280,1440,1920
 *   --sections  also capture each <section> / [data-section] element on its own
 *   --motion    keep animations (default emulates prefers-reduced-motion for stable captures)
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const flags = new Set(args.filter((arg) => arg.startsWith("--")));
const [url = "http://localhost:3000", outDir = ".screenshots", widthList = "360,390,768,1024,1280,1440,1920"] =
  args.filter((arg) => !arg.startsWith("--"));
const widths = widthList.split(",").map(Number);

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
let failures = 0;

for (const width of widths) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: flags.has("--motion") ? "no-preference" : "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(url, { waitUntil: "networkidle" });
  // Scroll the full page so lazy images load and in-view reveals settle.
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.75);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(400);

  const metrics = await page.evaluate(() => {
    const docWidth = document.documentElement.scrollWidth;
    const offenders = [];
    const isClipped = (element) => {
      for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
        const { overflowX } = getComputedStyle(node);
        if (overflowX !== "visible") return true;
      }
      return false;
    };
    if (docWidth > window.innerWidth) {
      for (const element of document.querySelectorAll("body *")) {
        const rect = element.getBoundingClientRect();
        if (rect.right > window.innerWidth + 1 && rect.width > 0 && !isClipped(element)) {
          offenders.push(
            `${element.tagName.toLowerCase()}.${String(element.className).slice(0, 60)} right=${Math.round(rect.right)}`,
          );
        }
        if (offenders.length >= 8) break;
      }
    }
    return { overflow: docWidth - window.innerWidth, height: document.documentElement.scrollHeight, offenders };
  });

  const file = path.join(outDir, `page-${width}.png`);
  await page.screenshot({ path: file, fullPage: true });

  if (flags.has("--sections")) {
    const sections = await page.$$("main > section, main [data-section], header, footer");
    for (const [index, section] of sections.entries()) {
      const name = (await section.getAttribute("data-section")) ?? (await section.getAttribute("id")) ?? `part-${index}`;
      await section.screenshot({ path: path.join(outDir, `${width}-${String(index).padStart(2, "0")}-${name}.png`) });
    }
  }

  const status = metrics.overflow > 0 || errors.length > 0 ? "FAIL" : "ok";
  if (status === "FAIL") failures += 1;
  console.log(
    `[${status}] ${width}px  height=${metrics.height}  overflowX=${metrics.overflow}  consoleErrors=${errors.length}  -> ${file}`,
  );
  for (const offender of metrics.offenders) console.log(`        overflow: ${offender}`);
  for (const error of errors.slice(0, 5)) console.log(`        error: ${error.slice(0, 200)}`);
  await context.close();
}

await browser.close();
process.exitCode = failures > 0 ? 1 : 0;
