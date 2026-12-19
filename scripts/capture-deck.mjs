/**
 * Captures the screenshots and screen recordings used in the pitch deck.
 *
 *   npm run build && npm start          (in one terminal, port 3000)
 *   npm run deck                        (in another)
 *
 * Options: DECK_URL=http://localhost:3100 to point at another server,
 *          DECK_ONLY=shots | videos to run one half.
 *
 * Uses the Chrome installed on this machine (no browser download) and the ffmpeg binary from
 * `ffmpeg-static` to encode Chrome's screencast frames as MP4, which PowerPoint plays everywhere.
 * Output goes to docs/screenshots and docs/videos. Every run starts from a fresh browser, so the
 * app shows its demo data.
 */
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";
import { chromium } from "playwright-core";

const BASE = process.env.DECK_URL ?? "http://localhost:3000";
const ONLY = process.env.DECK_ONLY;
const ROOT = path.resolve(import.meta.dirname, "..");
const SHOTS_DIR = path.join(ROOT, "docs", "screenshots");
const VIDEOS_DIR = path.join(ROOT, "docs", "videos");

const DESKTOP = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
const MOBILE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
};
const VIDEO_SIZE = { width: 1280, height: 720 };
/** Below the sticky header, the same offset the guided demo uses. */
const HEADER_OFFSET = 96;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const settle = async (page, ms = 1200) => {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await sleep(ms);
};

const scrollToTarget = async (page, selector, { smooth = false, offset = HEADER_OFFSET } = {}) => {
  await page.locator(selector).first().waitFor({ state: "visible", timeout: 15_000 });
  await page.evaluate(
    ({ selector, offset, smooth }) => {
      const element = document.querySelector(selector);
      const top = element.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: smooth ? "smooth" : "instant" });
    },
    { selector, offset, smooth },
  );
  await sleep(smooth ? 1400 : 600);
};

/* ------------------------------------------------------------------ screenshots */

/** Each shot: page, device, optional element to scroll to, optional setup. */
const SHOTS = [
  { name: "01-home-hero", url: "/", device: DESKTOP },
  { name: "02-home-modules", url: "/", device: DESKTOP, target: '[data-demo="modules"]' },
  { name: "03-campus-pulse", url: "/", device: DESKTOP, target: '[data-demo="campus-pulse"]' },
  { name: "04-fest-home", url: "/fest", device: DESKTOP },
  { name: "05-fest-wizard", url: "/fest/new", device: DESKTOP },
  {
    name: "06-fest-budget",
    url: "/fest/technofest-day-1",
    device: DESKTOP,
    setup: async (page) => {
      await page.getByRole("button", { name: "Fit my budget" }).first().click();
      await sleep(800);
    },
  },
  {
    name: "07-fest-delivery-waves",
    url: "/fest/dance-rehearsal-dinner",
    device: DESKTOP,
    target: '[data-demo="delivery-waves"]',
  },
  { name: "08-fest-invoice", url: "/fest/dance-rehearsal-dinner/invoice", device: DESKTOP },
  {
    name: "09-treat-matches",
    url: "/treat/placement-treat",
    device: DESKTOP,
    target: '[data-demo="treat-matches"]',
  },
  {
    name: "10-treat-vote-and-heatmap",
    url: "/treat/placement-treat",
    device: DESKTOP,
    target: '[data-demo="vote-panel"]',
  },
  {
    name: "11-scene-results",
    url: "/scene?q=Squid%20Game%20marathon",
    device: DESKTOP,
    target: '[data-demo="scene-plate"]',
    offset: 180,
  },
  { name: "12-impact", url: "/impact", device: DESKTOP, target: '[data-demo="impact-calculator"]' },
  { name: "m01-home", url: "/", device: MOBILE },
  { name: "m02-fest-workspace", url: "/fest/technofest-day-1", device: MOBILE },
  { name: "m03-approver", url: "/fest/technofest-day-1/approve", device: MOBILE, pending: true },
  { name: "m04-treat-vote", url: "/treat/placement-treat/vote", device: MOBILE },
  {
    name: "m05-scene",
    url: "/scene?q=Naruto%20ramen",
    device: MOBILE,
    target: '[data-demo="scene-plate"]',
    offset: 470,
  },
];

const captureShots = async (browser) => {
  mkdirSync(SHOTS_DIR, { recursive: true });
  for (const shot of SHOTS) {
    // A fresh context per shot: demo data, no leftovers. Reduced motion makes counters and
    // entrances land on their final frame, so screenshots are sharp and repeatable.
    const context = await browser.newContext({ ...shot.device, reducedMotion: "reduce" });
    const page = await context.newPage();
    if (shot.pending) await sendTechnoFestForApproval(page);
    await page.goto(BASE + shot.url);
    await settle(page);
    if (shot.setup) await shot.setup(page);
    if (shot.target) await scrollToTarget(page, shot.target, { offset: shot.offset });
    await sleep(400);
    await page.screenshot({ path: path.join(SHOTS_DIR, `${shot.name}.png`) });
    await context.close();
    console.log(`  shot  ${shot.name}`);
  }
};

/** The approver page only has buttons while the order is waiting for approval. */
const sendTechnoFestForApproval = async (page) => {
  await page.goto(`${BASE}/fest/technofest-day-1`);
  await settle(page, 600);
  await page.getByRole("button", { name: /^Send to / }).click();
  await sleep(600);
};

/* ------------------------------------------------------------------ videos */

/**
 * Headless recordings show no mouse, so a small dot follows the pointer. Clicks move it
 * smoothly to the target first, so viewers can see what is being pressed.
 */
const POINTER_SCRIPT = `
  window.addEventListener("DOMContentLoaded", () => {
    const dot = document.createElement("div");
    dot.style.cssText = "position:fixed;z-index:2147483647;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(2,6,12,.35);border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.3);pointer-events:none;transition:transform .15s;left:-50px;top:-50px";
    document.body.appendChild(dot);
    window.addEventListener("mousemove", (e) => { dot.style.left = e.clientX + "px"; dot.style.top = e.clientY + "px"; }, true);
    window.addEventListener("mousedown", () => { dot.style.transform = "scale(.7)"; }, true);
    window.addEventListener("mouseup", () => { dot.style.transform = "scale(1)"; }, true);
  });
`;

const pointAndClick = async (page, locator) => {
  const target = locator.first();
  await target.scrollIntoViewIfNeeded();
  await sleep(300);
  const box = await target.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 25 });
  await sleep(350);
  await page.mouse.down();
  await sleep(90);
  await page.mouse.up();
};

const FLOWS = [
  {
    name: "fest-desk",
    run: async (page) => {
      await page.goto(`${BASE}/fest/technofest-day-1`);
      await settle(page, 1500);
      await pointAndClick(page, page.getByRole("button", { name: "Fit my budget" }));
      await sleep(1800);
      await scrollToTarget(page, '[data-demo="budget-meter"]', { smooth: true });
      await sleep(1500);
      await pointAndClick(page, page.getByRole("button", { name: /^Send to / }));
      await sleep(2000);
      await page.goto(`${BASE}/fest/technofest-day-1/approve`);
      await settle(page, 2000);
      await pointAndClick(page, page.getByRole("button", { name: "Approve", exact: true }));
      await sleep(2000);
      await page.goto(`${BASE}/fest/technofest-day-1`);
      await settle(page, 1200);
      await pointAndClick(page, page.getByRole("button", { name: /^Place order/ }));
      await sleep(2500);
      await scrollToTarget(page, '[data-demo="delivery-waves"]', { smooth: true });
      await sleep(3500);
      await pointAndClick(page, page.getByRole("link", { name: /View GST invoice/ }));
      await settle(page, 3000);
    },
  },
  {
    name: "treat-planner",
    run: async (page) => {
      await page.goto(`${BASE}/treat/placement-treat`);
      await settle(page, 1500);
      const slider = page.locator("#treat-budget");
      await pointAndClick(page, slider);
      for (let step = 0; step < 6; step++) {
        await page.keyboard.press("ArrowLeft");
        await sleep(350);
      }
      await sleep(1200);
      for (let step = 0; step < 8; step++) {
        await page.keyboard.press("ArrowRight");
        await sleep(250);
      }
      await scrollToTarget(page, '[data-demo="vote-panel"]', { smooth: true });
      await pointAndClick(page, page.getByRole("button", { name: "Simulate friends voting" }));
      await sleep(7000);
      await scrollToTarget(page, '[data-demo="heatmap"]', { smooth: true });
      await sleep(3000);
    },
  },
  {
    name: "scene-to-plate",
    run: async (page) => {
      await page.goto(`${BASE}/scene`);
      await settle(page, 1500);
      const input = page.locator("main form input").first();
      await pointAndClick(page, input);
      await page.keyboard.type("Squid Game marathon", { delay: 70 });
      await sleep(500);
      await pointAndClick(page, page.getByRole("button", { name: "Plate it" }));
      await page.locator('[data-demo="scene-plate"]').waitFor({ timeout: 20_000 });
      await sleep(2500);
      await scrollToTarget(page, '[data-demo="scene-plate"]', { smooth: true, offset: 180 });
      await sleep(2500);
      await page.mouse.wheel(0, 600);
      await sleep(2500);
      await page.mouse.wheel(0, 600);
      await sleep(2500);
    },
  },
  {
    name: "guided-demo-full",
    run: async (page) => {
      await page.goto(BASE);
      await settle(page, 1500);
      await pointAndClick(page, page.getByRole("button", { name: "Start guided demo" }));
      // The demo plays on its own (3 s a step once each step has loaded) and stops on the last
      // step, where the Next button turns into Finish.
      await page.getByRole("button", { name: "Finish" }).waitFor({ timeout: 120_000 });
      await sleep(3500);
    },
  },
];

const FPS = 25;

/**
 * Records a page with Chrome's own screencast and pipes the frames into ffmpeg. Chrome only sends
 * a frame when the picture changes, so the last frame is repeated on a fixed clock to keep the
 * video in real time.
 */
const startRecording = async (context, page, outFile) => {
  const ffmpeg = spawn(ffmpegPath, [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "image2pipe",
    "-framerate",
    String(FPS),
    "-i",
    "-",
    "-vf",
    `scale=${VIDEO_SIZE.width}:${VIDEO_SIZE.height}:force_original_aspect_ratio=decrease,pad=${VIDEO_SIZE.width}:${VIDEO_SIZE.height}:(ow-iw)/2:(oh-ih)/2:white`,
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "23",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    outFile,
  ]);
  const cdp = await context.newCDPSession(page);
  let lastFrame = null;
  cdp.on("Page.screencastFrame", (frame) => {
    lastFrame = Buffer.from(frame.data, "base64");
    cdp.send("Page.screencastFrameAck", { sessionId: frame.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 90,
    maxWidth: VIDEO_SIZE.width,
    maxHeight: VIDEO_SIZE.height,
  });

  const startedAt = Date.now();
  let framesWritten = 0;
  const clock = setInterval(() => {
    if (!lastFrame) return;
    const due = Math.floor(((Date.now() - startedAt) / 1000) * FPS);
    for (; framesWritten < due; framesWritten++) ffmpeg.stdin.write(lastFrame);
  }, 1000 / FPS);

  return async () => {
    clearInterval(clock);
    await cdp.send("Page.stopScreencast").catch(() => {});
    ffmpeg.stdin.end();
    await new Promise((resolve, reject) =>
      ffmpeg.on("close", (code) =>
        code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)),
      ),
    );
  };
};

const recordVideos = async (browser) => {
  mkdirSync(VIDEOS_DIR, { recursive: true });
  for (const flow of FLOWS) {
    const context = await browser.newContext({ viewport: VIDEO_SIZE });
    await context.addInitScript(POINTER_SCRIPT);
    const page = await context.newPage();
    const mp4 = path.join(VIDEOS_DIR, `${flow.name}.mp4`);
    const stop = await startRecording(context, page, mp4);
    await flow.run(page);
    await sleep(500);
    await stop();
    await context.close();
    console.log(`  video ${flow.name} (${(statSync(mp4).size / 1e6).toFixed(1)} MB)`);
  }
};

/* ------------------------------------------------------------------ main */

const main = async () => {
  const health = await fetch(BASE).catch(() => null);
  if (!health?.ok) {
    console.error(
      `Nothing is running at ${BASE}. Start the app first (npm run build && npm start).`,
    );
    process.exit(1);
  }
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    if (ONLY !== "videos") {
      console.log("Screenshots →", path.relative(ROOT, SHOTS_DIR));
      await captureShots(browser);
    }
    if (ONLY !== "shots") {
      console.log("Videos →", path.relative(ROOT, VIDEOS_DIR));
      await recordVideos(browser);
    }
  } finally {
    await browser.close();
  }
  console.log("Done:", readdirSync(SHOTS_DIR).length, "screenshots");
};

await main();
