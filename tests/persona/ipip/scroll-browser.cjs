/* eslint-disable @typescript-eslint/no-require-imports -- isolated browser regression. */
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3183").origin;
const path = origin + "/persona/test";
const settleScroll = page => page.evaluate(() => new Promise(resolve => {
  requestAnimationFrame(() => requestAnimationFrame(() => resolve(scrollY)));
}));

async function check(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 667 } : { width: 1366, height: 640 },
    isMobile: mobile, hasTouch: mobile, serviceWorkers: "block",
  });
  try {
    await page.route("**/*", route => {
      const request = route.request();
      return new URL(request.url()).origin === origin && request.method() === "GET"
        ? route.continue()
        : route.abort();
    });
    await page.goto(path);
    const answer = page.getByRole("group").getByRole("button").nth(2);
    async function question(number) {
      await page.getByText("Påstående " + number + " av 120", { exact: true }).waitFor();
      await page.waitForFunction(() => document.activeElement?.id === "fraga");
    }
    await question(1);
    await page.evaluate(() => scrollTo({ top: 160, behavior: "instant" }));
    const before = await settleScroll(page);
    assert(before > 80, "test starts at a scrolled position");
    const box = await answer.boundingBox();
    assert(box && box.y > 0 && box.y + box.height < page.viewportSize().height);
    const point = [box.x + box.width / 2, box.y + box.height / 2];
    if (mobile) await page.touchscreen.tap(...point);
    else await page.mouse.click(...point);
    await question(2);
    const after = await settleScroll(page);
    if (mobile) {
      assert.equal(after, 0, "mobile still brings the next question into view");
    } else {
      assert(Math.abs(after - before) <= 35, `desktop pointer answer moved from ${before} to ${after}`);
      for (let number = 3; number <= 8; number++) {
        await page.keyboard.press("3");
        await question(number);
        assert(await settleScroll(page) > 80, "keyboard answers keep the desktop scroll position");
      }
      await page.keyboard.press("ArrowLeft");
      await question(7);
      assert(await settleScroll(page) > 80, "going back keeps the desktop scroll position");
    }
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await check(browser, false);
    await check(browser, true);
    console.log("PASS desktop and mobile Persona question scroll and heading focus");
  } finally { await browser.close(); }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
