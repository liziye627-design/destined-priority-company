// Stage only the existing in-game recordings. No request to a voice service.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const reels = new URL("../../media/reels/", import.meta.url);
const assets = new URL("../public/", import.meta.url);
for (const name of ["creator/", "media/"]) {
  mkdirSync(new URL(name, assets), { recursive: true });
}
const clips = JSON.parse(readFileSync(new URL("foley/index.json", reels), "utf8"));
const score = readFileSync(new URL("../src/CreatorSound.tsx", import.meta.url), "utf8");
const cues = new Set([...score.matchAll(/sound\("([a-z]+)"\)/g)].map((m) => m[1]));
if (!cues.size) throw Error("The creator sound track is missing its cues.");
for (const id of cues) {
  const input = new URL("foley/" + id + ".mp3", reels);
  const sha = createHash("sha256").update(readFileSync(input)).digest("hex");
  if (clips[id]?.source !== "kling-edit" || sha !== clips[id].sha256) {
    throw Error("Check the original recording in media/reels/foley for " + id);
  }
  copyFileSync(input, new URL("creator/" + id + ".mp3", assets));
}
copyFileSync(new URL("wishes/mirror.mp4", reels), new URL("media/lin.mp4", assets));
