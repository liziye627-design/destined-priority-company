// Preserve one actual on-device exchange. Refuse to mislabel scripted fallback.
import { copyFileSync, readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import assert from "node:assert/strict";
import { root } from "./timeline.mjs";
const source = resolve(process.argv[2] || join(root, "../qa-captures/river-film/fan/agent-new"));
const letter = resolve(process.argv[3] || join(root, "../qa-captures/river-film/fan/note-new"));
const dir = join(root, "public/agent");
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
mkdirSync(dir, { recursive: true });
const msg = json(join(source, "evidence.json"));
const log = json(join(letter, "record.json"));
const { postscript } = log;
const solo = msg.trace.find((t) => t.mode === "solo" && t.question === msg.question);
const duo = msg.trace.find((t) => t.mode === "duo" && t.topic === msg.topic);
assert.ok(msg.success);
assert.ok([solo?.data, duo?.data, postscript?.result].every((r) => r?.source === "local-ai"));
assert.equal(msg.solo, solo.data.line);
assert.deepEqual(
  [msg.chen, msg.lin],
  duo.data.beats.map((b) => b.text),
);
assert.ok(log.reply.includes(postscript.result.line));
assert.deepEqual(log.checkpoints.sent1.effects, ["photo", "rain", "wind"]);
assert.ok(log.checkpoints.sent1.special.sharedUmbrella && log.checkpoints.sent1.order.duoSeal);
assert.equal(msg.mood, solo.data.mood);
assert.equal(msg.after.intelCount, msg.before.intelCount + 1);
assert.equal(msg.after.chen.room, "post");
const img = (which, name, target = name) =>
  copyFileSync(join(which, name + ".jpg"), join(dir, target + ".jpg"));
for (const name of [
  "shop",
  "hello",
  "blank",
  "input",
  "response",
  "answer",
  "duo-question",
  "chen",
  "lin",
  "together",
  "two",
  "cg",
])
  img(source, name);
for (const [prefix, t] of [
  ["note", msg.question],
  ["topic", msg.topic],
]) {
  for (let i = 0; i < [...t].length; i++) img(source, prefix + "-" + String(i).padStart(2, "0"));
}
img(letter, "slip");
img(letter, "reply1", "postscript");
writeFileSync(
  join(dir, "live.json"),
  JSON.stringify({ ...msg, postscript, letter: log.reply }, null, 2) + "\n",
);
console.log(
  msg.question,
  msg.mood,
  solo.data.source,
  duo.data.source,
  postscript.result.source,
  existsSync(join(dir, "arrival.mp4")) ? "arrival ready" : "arrival still needed",
);
