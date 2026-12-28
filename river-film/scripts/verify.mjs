import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import assert from "node:assert/strict";
import { join, dirname } from "node:path";
import { platform, arch } from "node:process";
import { titles, root, dest, lines, srt, chapters, lengths } from "./timeline.mjs";
const ff = process.env.FFMPEG_PATH || "ffmpeg";
const bin = join(root, "node_modules/@remotion/compositor-" + platform + "-" + arch);
const probe =
  process.env.FFPROBE_PATH || (existsSync(join(bin, "ffprobe")) ? join(bin, "ffprobe") : "ffprobe");
const env = { ...process.env, DYLD_LIBRARY_PATH: dirname(probe), LD_LIBRARY_PATH: dirname(probe) };
const receipt = [];
const raw = (file, frame) =>
  execFileSync(
    ff,
    [
      "-loglevel",
      "error",
      "-xerror",
      "-ss",
      String(frame / 30),
      "-i",
      file,
      "-frames:v",
      "1",
      "-pix_fmt",
      "yuv420p",
      "-f",
      "rawvideo",
      "-",
    ],
    { maxBuffer: 8 * 1024 * 1024 },
  );
for (const [id, title] of Object.entries(titles)) {
  const f = join(dest, title + ".mp4");
  const info = JSON.parse(
    execFileSync(
      probe,
      ["-loglevel", "error", "-show_format", "-show_streams", "-show_chapters", "-of", "json", f],
      { env },
    ),
  );
  const v = info.streams.find((s) => s.codec_type === "video"),
    a = info.streams.find((s) => s.codec_type === "audio");
  assert.deepEqual(
    [v.width, v.height, v.r_frame_rate, +v.nb_frames, v.codec_name, v.pix_fmt, v.color_space],
    [1920, 1080, "30/1", lengths[id], "h264", "yuv420p", "bt709"],
  );
  assert.deepEqual([+a.sample_rate, a.channels, a.codec_name], [48000, 2, "aac"]);
  for (const duration of [v.duration, a.duration, info.format.duration])
    assert.ok(Math.abs(+duration - lengths[id] / 30) < 0.001);
  assert.equal(info.chapters.length, chapters[id].length);
  chapters[id].forEach(([frame, name], i) => {
    assert.equal(info.chapters[i].tags.title, name);
    assert.ok(Math.abs(+info.chapters[i].start_time - frame / 30) < 0.001);
  });
  assert.equal(readFileSync(join(dest, "字幕", title + ".srt"), "utf8"), srt(id));
  const args = [
    "-hide_banner",
    "-nostats",
    "-xerror",
    "-threads",
    "4",
    "-i",
    f,
    "-map",
    "0:v",
    "-map",
    "0:a",
    "-vf",
    "blackdetect=d=0.25:pix_th=0.08,freezedetect=n=-60dB:d=4.4",
    "-af",
    "silencedetect=noise=-52dB:d=2,ebur128=peak=true",
    "-f",
    "null",
    "-",
  ];
  const { spawnSync } = await import("node:child_process");
  const run = spawnSync(ff, args, { encoding: "utf8", maxBuffer: 9000000 });
  const log = run.stderr;
  writeFileSync(join(root, "out", id + "-decode.log"), log);
  assert.equal(run.status, 0, log.slice(-700));
  const faults = log
    .split("\n")
    .filter((x) => /black_start|freeze_start|silence_start|non.monoton|corrupt|Invalid data/.test(x));
  const summary = log.split("Summary:").at(-1);
  const lu = Number(summary.match(/I:\s+([-\d.]+) LUFS/)[1]);
  const peak = Number(summary.match(/Peak:\s+([-\d.]+) dBFS/)[1]);
  assert.ok(peak < -0.65 && lu < -14 && lu > -19, id + " loudness " + lu + "/" + peak);
  console.log(id, v.nb_frames, v.duration, lu, peak, faults.slice(0, 4));
  assert.equal(faults.length, 0);
  if (id === "Full") {
    for (const [n, source, sourceFrame] of [
      [0, "StoryDemo", 0],
      [4319, "StoryDemo", 4319],
      [4320, "BehindTheLetter", 0],
      [5369, "BehindTheLetter", 1049],
    ]) {
      const a = raw(f, n),
        b = raw(join(root, "out", source + ".mp4"), sourceFrame);
      assert.equal(a.length, 1920 * 1080 * 1.5);
      assert.ok(a.equals(b), "frame mismatch " + n);
    }
  }
  receipt.push({
    id,
    title,
    seconds: +v.duration,
    frames: +v.nb_frames,
    bytes: statSync(f).size,
    lufs: lu,
    peak,
    chapters: info.chapters.length,
    cues: lines(id).length,
  });
}
const read = (name) => JSON.parse(readFileSync(join(root, "public/play", name + ".json")));
const main = read("record");
assert.equal(main.checkpoints.reload.shifts.total, 8);
assert.equal(main.checkpoints.reload.shifts.hung, true);
assert.equal(main.checkpoints.interrupted.shifts.loft.stage, "pose");
const branch = [];
for (const prefix of ["", "retry-"]) {
  const replay = read(prefix + "record");
  const { frames, fps } = read(prefix + "fan-trace");
  const stage = read(prefix + "stage-fan-trace");
  assert.equal(fps, 30);
  assert.equal(frames.length, prefix ? 379 : 320);
  assert.deepEqual(frames, stage.frames, "separate theatre capture must match the entire playthrough");
  assert.deepEqual(
    replay.checkpoints["fan-stations"].players.map((p) => p.near),
    ["rain", "wind"],
  );
  const releases = replay.events
    .filter((v) => v.scene === "fan" && ["-e", "-Enter"].includes(v.action))
    .map((v) => v.frame);
  assert.deepEqual(releases, prefix ? [91, 153, 230] : [91, 171]);
  assert.equal(
    replay.events.some((e) => /^[+-]?[xy,]$/i.test(e.action)),
    false,
  );
  const rain = frames.findIndex((r) => r.rain),
    wind = frames.findIndex((r) => r.wind);
  assert.equal(rain, 91);
  assert.equal(wind, releases.at(-1));
  const percent = (n, field) => Math.round(frames[n - 1][field] * 1000) / 10;
  assert.equal(percent(rain, "red"), 56);
  assert.equal(percent(wind, "blue"), 73);
  if (prefix) {
    assert.equal(percent(153, "blue"), 29.2);
    assert.ok(!frames[153].wind && !frames[153].shared && frames[153].mistakes === 1);
    assert.deepEqual(replay.checkpoints.early.effects, ["photo", "rain"]);
    assert.match(replay.checkpoints.early.toast, /风还不够劲/);
  }
  frames.forEach((r, f) => {
    assert.equal(r.frame, f);
    assert.equal(r.zone, "room");
    assert.equal(r.rain, f >= rain);
    assert.equal(r.wind, f >= wind);
    assert.equal(r.shared, r.rain && r.wind);
    assert.equal(r.holder, r.shared ? 1 : null);
    assert.equal(r.mistakes, prefix && f >= 153 ? 1 : 0);
  });
  branch.push({
    name: prefix ? "early then retry" : "first try",
    rain,
    wind,
    frames: frames.length,
    releasePercent: percent(wind, "blue"),
    miss: prefix ? percent(153, "blue") : null,
    holder: "林夏",
  });
}
assert.deepEqual(main.checkpoints.sent1.effects, ["photo", "rain", "wind"]);
assert.ok(main.checkpoints.sent1.order.duoSeal && main.checkpoints.sent1.special.sharedUmbrella);
assert.match(main.reply, /电扇一阵晚风吹翻多余的蓝伞/);
const live = JSON.parse(readFileSync(join(root, "public/agent/live.json")));
const solo = live.trace.find((t) => t.mode === "solo" && t.question === live.question);
const duo = live.trace.find((t) => t.mode === "duo" && t.topic === live.topic);
assert.ok(
  live.success && [solo.data, duo.data, live.postscript.result].every((v) => v.source === "local-ai"),
);
assert.equal(live.solo, solo.data.line);
assert.equal(live.mood, solo.data.mood);
assert.equal(live.mood, "shy");
assert.deepEqual(
  duo.data.beats.map((b) => b.text),
  [live.chen, live.lin],
);
assert.ok(live.chen.includes("旧胶片") && live.lin.includes("旧胶片"));
assert.equal(live.after.intelCount, live.before.intelCount + 1);
assert.ok(live.after.chen.mem.some((s) => s.includes("低头擦镜头")));
assert.ok(live.letter.includes(live.postscript.result.line));
assert.match(live.postscript.input.facts, /合照、小雨、吹风.*同心双印/);
const excerpts = lines("BehindTheLetter").filter((v) => v.text.startsWith("【"));
assert.equal(excerpts.length, 7);
for (const { text } of excerpts) {
  const quote = text.split("】")[1].replaceAll("……", "");
  assert.ok(
    [live.question, live.solo, live.topic, live.chen, live.lin, live.postscript.result.line].some((t) =>
      t.includes(quote),
    ),
    "Quote absent in transcript: " + quote,
  );
}
for (const id of Object.keys(titles)) {
  const script = srt(id);
  assert.ok(!/借走|收走|借伞|逗号/.test(script));
  if (id !== "BehindTheLetter") assert.match(script, /风扇/);
}
const residents = {
  source: live.source,
  modes: [solo.mode, duo.mode, live.postscript.input.mode],
  mood: live.mood,
  quotedCues: excerpts.length,
  clues: [live.before.intelCount, live.after.intelCount],
};
writeFileSync(
  join(root, "out", "delivery.json"),
  JSON.stringify({ receipt, branch, residents }, null, 2) + "\n",
);
console.log(
  "PASS four movie decodes, chapters, subtitles, join frames, 699 pairs of game samples, 8/8 save and on-device dialogue",
);
