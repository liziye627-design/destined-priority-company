import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

// Use the uncaptioned game cuts. The presentation masters have burned-in text.
const root = fileURLToPath(new URL("../", import.meta.url));
const path = (file) => join(root, "../media/reels", file);
const load = (file) => JSON.parse(readFileSync(path(file), "utf8"));
const first = load("selected.json"),
  encore = load("encore.json");
const wishes = load("wishes/manifest.json").program;
const exports = [
  ["grad", first.A01short],
  ["grad20", first.A01],
  ["slip", encore.A03],
  ["needle", encore.A05],
  ["station", encore.A13],
  ["hands", encore.B26a],
  ["lights", encore.P09a],
  ...wishes.map((m) => [m.key, { ...m, file: "wishes/" + m.key + ".mp4" }]),
];
const folder = join(root, "public/media/encore");
mkdirSync(folder, { recursive: true });
const subtitles = {};
for (const [key, source] of exports) {
  const file = path(source.file);
  const hash = createHash("sha256").update(readFileSync(file)).digest("hex");
  if (hash !== source.sha256) throw Error("The game movie has changed: " + key);
  copyFileSync(file, join(folder, key + ".mp4"));
  subtitles[key] = source.cues.map(([start, end, voice, text]) => ({
    startMs: Math.round(1000 * start),
    endMs: Math.round(1000 * end),
    text,
    voice,
    timestampMs: null,
    confidence: null,
  }));
  console.log(
    key,
    source.file,
    source.duration + "s",
    source.cues.length + " lines",
  );
}
writeFileSync(
  join(root, "src/encore-cues.json"),
  JSON.stringify(subtitles, null, 2) + "\n",
);
// Last live frame before the projector takes over. Keep the frame inside the
// set until it fills the viewer's screen, so the first syllable is never cut.
execFileSync(process.env.FFMPEG_PATH || "ffmpeg", [
  "-loglevel",
  "error",
  "-y",
  "-i",
  join(root, "public/play/pass.mp4"),
  "-vf",
  "select=eq(n\\,73)",
  "-frames:v",
  "1",
  join(folder, "gate.png"),
]);

// The stage original closes its shutter to black for exactly five 24 fps
// frames. Use the two adjacent images as a warm photographic dissolve.
for (const [key, t] of [
  ["hand", 14.43],
  ["river", 14.75],
]) {
  execFileSync(process.env.FFMPEG_PATH || "ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-ss",
    String(t),
    "-i",
    join(folder, "grad.mp4"),
    "-frames:v",
    "1",
    join(folder, key + ".png"),
  ]);
}
