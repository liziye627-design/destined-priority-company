import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { openBrowser } from "../../tools/quay/browser.mjs";

const html = new URL(
  "../../dist/晚风镇·剧情实机版/index.html",
  import.meta.url,
);
const ids = process.argv.includes("--short-only")
  ? ["Encore"]
  : ["Encore", "EncoreLong"];
const browser = await openBrowser();
const errors = [];
try {
  const page = await browser.newPage({
    offline: true,
    viewport: { width: 1400, height: 920 },
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (/^http/.test(r.url())) errors.push(r.url());
  });
  page.on("requestfailed", (r) => {
    if (!r.failure()?.errorText.includes("ERR_ABORTED")) errors.push(r.url());
  });
  await page.goto(html.href);
  const main = page.locator("#mainfilm");
  const ready = async (length) =>
    page.waitForFunction((len) => {
      const v = document.getElementById("mainfilm");
      return v.readyState >= 1 && v.duration === len;
    }, length);
  await ready(179);
  await main.evaluate((v) => {
    v.muted = true;
  });
  const jump = async (selector, at) => {
    await selector.click();
    await page.waitForFunction((t) => {
      const v = document.getElementById("mainfilm");
      return (
        v.readyState >= 2 &&
        !v.paused &&
        !v.seeking &&
        v.currentTime >= t - 0.02 &&
        v.currentTime < t + 2
      );
    }, at);
    await main.evaluate((v) => v.pause());
  };
  assert.equal(
    await page.locator("#tabs button:not(#pass)").count(),
    ids.length,
  );
  for (const [index, id] of ids.entries()) {
    const { name, chapters, length } = JSON.parse(
      readFileSync(
        new URL("../out/encore/" + id + ".json", import.meta.url),
        "utf8",
      ),
    );
    if (index) await page.locator("#tabs button").nth(index).click();
    await ready(length / 30);
    assert.equal(await page.locator(".chapter").count(), chapters.length);
    assert.equal(
      await page.locator("#sheet").getAttribute("href"),
      name + "·分镜.jpg",
    );
    assert.equal(
      await page.locator("#download").getAttribute("href"),
      name + ".mp4",
    );
    await jump(page.locator("#pass"), (chapters[2][0] - 74) / 30);
    for (const i of [2, 4, chapters.length - 2, chapters.length - 1]) {
      await jump(page.locator(".chapter").nth(i), chapters[i][0] / 30);
    }
    for (const href of await page
      .locator("a")
      .evaluateAll((a) => a.map((link) => link.href))) {
      assert.ok(existsSync(fileURLToPath(href)), href);
    }
    console.log(
      id,
      chapters.length,
      "chapters, preview jump and last chapter OK",
    );
  }
  for (const target of ["#clean", "#retry"]) {
    await page.locator(target).click();
    await page.waitForFunction(() => {
      const v = document.getElementById("branch");
      return !v.paused && v.currentTime > 0.1;
    });
    await page.locator("#branch").evaluate((v) => v.pause());
  }
  await page.locator("details summary").click();
  await page
    .locator("#notes img")
    .evaluateAll((list) => Promise.all(list.map((i) => i.decode())));
  for (const [size, width, height] of [
    ["desk", 1400, 920],
    ["mobile", 390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(html.href + "?" + size + "#grad");
    await ready(179);
    await page.waitForFunction(
      () =>
        Math.abs(document.getElementById("mainfilm").currentTime - 16.1) < 0.04,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      size,
    );
    await page.screenshot({
      path: fileURLToPath(
        new URL("../out/encore/room-" + size + ".jpg", import.meta.url),
      ),
      type: "jpeg",
      quality: 84,
    });
  }
  if (ids.length === 2) {
    await page.goto(html.href + "?test#long");
    await ready(280);
  }
  assert.deepEqual(errors, []);
  console.log(
    "Offline playback, alternative takes, interview, layout and timed entry OK.",
  );
} finally {
  await browser.close();
}
