// Run with Node in the repo checkout after recording the two routes.
// All pictures and dialogue come from this build of the game. New recordings
// and the original instrumental masters live outside its offline bundle.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
const root = fileURLToPath(new URL("../../", import.meta.url));
const dest = fileURLToPath(new URL("../public", import.meta.url));
const originals = process.env.RIVER_SOUND;
const ffmpeg = process.env.FFMPEG_PATH || "ffmpeg";
for (const path of ["media", "mix"]) mkdirSync(resolve(dest, path), { recursive: true });
const game = (name) => resolve(root, "media/reels", name);
for (const [name, file] of Object.entries({
  "desk.webp": "../intro/desk.webp",
  "request.mp4": "A03-480.mp4",
  "fireworks.mp4": "P09a-480.mp4",
  "memory.webp": "../cg/pair0.webp",
  "lin.mp4": "wishes/mirror.mp4",
  "bridge.mp4": "A01-15-480.mp4",
  "flower.mp4": "wishes/flower.mp4",
  "moon.mp4": "wishes/moon.mp4",
})) {
  const output = resolve(dest, "media", name);
  if (existsSync(game(file)) || !existsSync(output)) copyFileSync(game(file), output);
}
const sound = (name) => (originals ? resolve(originals, name + ".wav") : null);
const mix = (name, src, length, offset = 0, gain = 0, extra = "anull", fade = 0.011) => {
  const out = resolve(dest, "mix", name + ".wav");
  // The checked-in music and effects have already been trimmed and mastered.
  // RIVER_SOUND is only needed when intentionally replacing them with raw takes.
  if (src === null) {
    execFileSync(ffmpeg, [
      "-v",
      "error",
      "-y",
      "-i",
      resolve(dest, "../sound", name + ".flac"),
      "-c:a",
      "pcm_s16le",
      out,
    ]);
    return;
  }
  if (!existsSync(src) && existsSync(out)) return;
  execFileSync(ffmpeg, [
    "-y",
    "-loglevel",
    "error",
    "-ss",
    String(offset),
    "-i",
    src,
    "-vn",
    "-ar",
    "48000",
    "-ac",
    "2",
    "-af",
    [
      "aresample=48000",
      "atrim=duration=" + length,
      "asetpts=PTS-STARTPTS",
      extra,
      "volume=" + gain + "dB",
      "alimiter=limit=0.88:attack=3:release=80:level=0:latency=1",
      "afade=t=in:d=0.004",
      "afade=t=out:st=" + Math.max(0, length - fade) + ":d=" + fade,
      "apad=whole_dur=" + length,
    ].join(","),
    "-t",
    String(length),
    "-c:a",
    "pcm_s16le",
    out,
  ]);
};
// Light compression keeps small gestures audible and preserves the big final reprise.
mix(
  "score",
  sound("score"),
  144,
  0,
  3.5,
  "highpass=f=40,acompressor=threshold=0.105:ratio=2.2:attack=13:release=235:knee=2.5:makeup=1",
  0.5,
);
mix("trailer", sound("promo"), 31.2, 4.38, 4.3, "highpass=f=35", 0.6);
mix(
  "rain",
  sound("rain"),
  11.5,
  0,
  26,
  "highpass=f=105,acompressor=threshold=0.008:ratio=3.5:attack=1:release=80",
  1.05,
);
for (const [name, from, len, gain] of [
  ["shutter", 0.156, 1.2, 1],
  ["type", 5.42, 1.7, 2],
  ["crank", 9.02, 1.92, -1.5],
  ["stamp", 12.3, 1.34, 0],
  ["clink", 15.65, 0.98, 3.7],
  ["burst", 18.28, 2.49, 2.7],
])
  mix(name, sound("objects"), len, from, gain, "highpass=f=65", 0.07);
for (const [name, from, len, gain] of [
  ["timer", 0.34, 2.67, -1.4],
  ["kitten", 4.12, 0.98, 3.3],
  ["feet", 6.48, 1.45, 3.1],
  ["parasol", 9.18, 2.06, 5.7],
  ["crackle", 12.18, 2.63, 5.2],
  ["punch", 15.44, 0.56, -2.2],
  ["bell", 18.96, 2.86, 4.5],
])
  mix(name, sound("details"), len, from, gain, "highpass=f=62", 0.05);
for (const [name, len, gain] of [
  ["page", 0.46, 3],
  ["tap", 0.2, -0.8],
  ["spark", 0.59, 5.5],
  ["latch", 0.33, 0.5],
  ["snap", 0.65, -1.6],
  ["rush", 0.59, 3.2],
  ["drop", 0.45, 3],
  ["step", 0.31, 4.2],
  ["metal", 0.21, 4],
  ["breeze", 1.37, 4],
  ["ferry", 10, 3],
  ["boat", 3.68, 4],
  ["counter", 10, 4],
  ["fizz", 2.3, 6],
  ["hinge", 2.3, 4],
  ["knock", 2.3, 5],
  ["ring", 2.9, 6],
  ["bird", 3.9, 5],
  ["fan", 10, 2],
  ["return", 3.7, 5],
])
  mix(name, game("foley/" + name + ".mp3"), len, 0, gain, "anull", len > 1 ? 0.23 : 0.015);
for (const [name, src, from, secs] of [
  ["lin", "wishes/mirror.m4a", 5.4, 10.0],
  ["tang", "wishes/flower.m4a", 0, 3.82],
  ["last", "wishes/moon.m4a", 0, 3.78],
  ["bridge", "A01-15-480.mp4", 0, 5.21],
  ["notice", "A01-15-480.mp4", 3.7, 5.4],
  ["together", "voices/original/A01-4.mp3", 0, 1.81],
  ["class", "voices/original/A01-9.mp3", 0, 2.84],
  ["please", "voices/original/A01-7.mp3", 0, 1.16],
])
  mix(name, game(src), secs, from, 0, "highpass=f=76", 0.032);
console.log("Film sound, scenes and dialogue ready");
