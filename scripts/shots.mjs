/**
 * Visual smoke shots. Not part of npm test.
 * Builds, previews, and writes docs/screens/after at 1440 and 390.
 */
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");

const out = "docs/screens/after";
await mkdir(out, { recursive: true });
const build = spawn("npm", ["run", "build"], { stdio: "inherit" });
await new Promise((resolve, reject) => {
  build.on("exit", (code) => (code === 0 ? resolve() : reject(new Error("build failed"))));
});
const preview = spawn("npm", ["run", "preview"], { stdio: "inherit" });
await new Promise((resolve) => setTimeout(resolve, 800));

const today = new Date();
const day = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const progress = JSON.stringify({
  xp: 420,
  steps: {},
  lessons: ["units/prefixes", "units/scientific", "units/rearrange", "units/ratios", "units/triangles", "units/boss-drawer"],
  badges: ["units"],
  streak: 3,
  bestStreak: 3,
  lastDay: day,
  hints: 4,
  reveals: 1,
  introSeen: true,
});
const routes = [
  ["home", "/#/"],
  ["path", "/#/path"],
  ["lesson", "/#/learn/ohm/charge"],
  ["quiz", "/#/learn/ohm/charge"],
  ["bench", "/#/bench"],
];
const sizes = [
  [1440, 900],
  [390, 844],
];
const browser = await chromium.launch();
const hosts = new Set();
try {
  for (const [width, height] of sizes) {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on("request", (request) => {
      try {
        hosts.add(new URL(request.url()).host);
      } catch {
        /* ignore */
      }
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript((saved) => localStorage.setItem("voltage-academy-progress-v1", saved), progress);
    for (const [name, hash] of routes) {
      await page.goto(`http://127.0.0.1:4173${hash}`, { waitUntil: "networkidle" });
      if (name === "quiz") {
        const hint = page.getByRole("button", { name: /Hint/ });
        if (await hint.count()) {
          await hint.first().click();
        }
        const practice = page.locator(".practice");
        if (await practice.count()) await practice.first().scrollIntoViewIfNeeded();
      }
      const h1 = await page.locator("h1").count();
      if (!h1) throw new Error(`missing h1 ${width} ${name}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
      if (!overflow) throw new Error(`horizontal overflow ${width} ${name}`);
      await page.screenshot({ path: `${out}/${width}-${name}.png` });
    }
    if (errors.length) throw new Error(errors.join("\n"));
    await page.close();
  }
} finally {
  preview.kill("SIGTERM");
  await browser.close();
}
console.log("hosts", [...hosts].join(", "));
