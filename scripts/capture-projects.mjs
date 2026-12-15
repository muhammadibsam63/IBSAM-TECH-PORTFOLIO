/**
 * Captures genuine 1440x900 previews of the six live showcase projects.
 *
 *   npm run capture:projects
 *
 * Uses an installed Chromium browser (Chrome or Edge) through playwright-core.
 * Set PLAYWRIGHT_CHROMIUM_EXECUTABLE to use a specific browser binary.
 */
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import path from "node:path";

const candidates = [
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);

const executablePath = candidates.find((candidate) => existsSync(candidate));
if (!executablePath) {
  console.error("No Chromium browser found. Set PLAYWRIGHT_CHROMIUM_EXECUTABLE.");
  process.exit(1);
}

const targets = [
  ["freelancerhub-x", "https://freelancerhub-x.vercel.app/"],
  ["trimora-traders", "https://trimora-traders.vercel.app/"],
  ["aerotrip", "https://aero-trip-jet.vercel.app/"],
  ["skillforge-pro", "https://skillforgepro-web.vercel.app/"],
  ["luxury-stay", "https://pro-luxuary-stay-hostel-fj51.vercel.app/"],
  ["luxora-watches", "https://luxora-watches-phi.vercel.app/"],
];

const browser = await chromium.launch({ executablePath, headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  colorScheme: "dark",
  reducedMotion: "reduce",
});

for (const [slug, url] of targets) {
  const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(4500);
    await page.screenshot({
      path: path.join("public", "images", "projects", `${slug}.png`),
      animations: "disabled",
      caret: "hide",
    });
    console.log(`captured ${slug} — ${await page.title()}`);
  } catch (error) {
    console.error(`failed ${slug}:`, error.message);
  } finally {
    await page.close();
  }
}

await browser.close();
