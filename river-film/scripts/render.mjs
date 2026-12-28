import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const cwd = fileURLToPath(new URL("../", import.meta.url));
const cli = resolve(cwd, "node_modules/.bin", process.platform === "win32" ? "remotion.cmd" : "remotion");
mkdirSync(resolve(cwd, "out"), { recursive: true });
const render = (...args) => execFileSync(cli, args, { cwd, stdio: "inherit" });
const all = ["StoryDemo", "Trailer", "BehindTheLetter"];
const selections = process.argv.slice(2);
for (const id of selections.length ? selections : all) {
  const creator = id === "CreatorDemo";
  if (!creator && !all.includes(id)) throw Error("Unknown film " + id);
  if (creator) await import("./creator-audio.mjs");
  render(
    "render",
    id,
    "out/" + id + ".mp4",
    "--codec=h264",
    "--pixel-format=yuv420p",
    creator ? "--x264-preset=veryfast" : "--x264-preset=medium",
    creator ? "--crf=17" : "--crf=15",
    "--color-space=bt709",
    creator ? "--jpeg-quality=96" : "--jpeg-quality=97",
    creator ? "--audio-bitrate=192K" : "--audio-bitrate=320K",
    "--concurrency=" + (process.env.FILM_JOBS || 4),
    "--log=info",
  );
}
