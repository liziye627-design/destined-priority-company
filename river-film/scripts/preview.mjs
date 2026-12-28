import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { root, titles, dest } from "./timeline.mjs";

const ff = (...args) =>
  execFileSync(
    process.env.FFMPEG_PATH || "ffmpeg",
    ["-nostdin", "-y", "-v", "error", "-xerror", "-threads", "4", ...args],
    { stdio: "inherit" },
  );
const film = join(dest, titles.Full + ".mp4");
if (!process.argv.includes("--grid-only")) {
  const replay = join(dest, "风扇回放");
  mkdirSync(replay, { recursive: true });
  const data = [];
  for (const key of ["", "retry-"]) {
    const file = (name) => join(root, "public/play", key + name);
    const { frames, fps } = JSON.parse(readFileSync(file("fan-trace.json")));
    const stage = JSON.parse(readFileSync(file("stage-fan-trace.json")));
    assert.deepEqual(frames, stage.frames);
    const rain = frames.findIndex((r) => r.rain);
    const wind = frames.findIndex((r) => r.wind);
    const early = frames.findIndex((r) => r.mistakes);
    const pct = (n, field) => Math.round(frames[n - 1][field] * 100) + "%";
    const name = key ? "过早松手" : "一次成功";
    // The inset is the texture seen on the theatre screen, with the same input timeline.
    // Expand it above the props without covering either player's meter or avatar.
    const filter = [
      "[0:v]scale=1280:720:flags=lanczos,setsar=1[room]",
      "[1:v]scale=560:315:flags=lanczos,setsar=1,pad=568:324:4:4:0xfff1cc[p]",
      "[room][p]overlay=x=372:y='min(10,-324+max(0,n-39)*32)':shortest=1,format=yuv420p[v]",
    ].join(";");
    ff(
      "-i",
      file("fan.mp4"),
      "-i",
      file("stage-fan.mp4"),
      "-filter_complex",
      filter,
      "-map",
      "[v]",
      "-an",
      "-c:v",
      "libx264",
      "-threads",
      "4",
      "-crf",
      "17",
      "-preset",
      "fast",
      "-colorspace",
      "bt709",
      "-color_trc",
      "bt709",
      "-color_primaries",
      "bt709",
      "-movflags",
      "+faststart",
      join(replay, name + ".mp4"),
    );
    const moments = [
      [0, "两人分头跑。红帽去左边接雨水，蓝帽到右边等风。"],
      [rain / fps, "红帽在 " + pct(rain, "red") + " 松开 E。下雨了，两个人各自撑了一把伞。"],
      ...(early < 0
        ? []
        : [[early / fps, "风力只有 " + pct(early, "blue") + "，蓝伞还在。等扇叶再转快一点！"]]),
      [
        wind / fps,
        (key ? "第二次" : "蓝帽") + "在 " + pct(wind, "blue") + " 松开回车。强力风扇吹翻了陈屿的蓝伞。",
      ],
      [(wind + 57) / fps, "林夏把黄伞往陈屿那边偏了三寸。两个人终于站到一把伞下。"],
    ];
    data.push({ name, moments });
  }
  ff(
    "-ss",
    "5.27",
    "-i",
    join(replay, "一次成功.mp4"),
    "-frames:v",
    "1",
    "-q:v",
    "2",
    join(replay, "阁楼和纸幕.jpg"),
  );
  writeFileSync(join(root, "out", "choices.json"), JSON.stringify(data));

  ff(
    "-ss",
    String(1345 / 30),
    "-i",
    film,
    "-map",
    "0:v:0",
    "-map",
    "0:a:0",
    "-map_chapters",
    "-1",
    "-map_metadata",
    "-1",
    "-t",
    String(320 / 30),
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-threads",
    "5",
    "-crf",
    "15",
    "-preset",
    "fast",
    "-af",
    "afade=t=in:d=0.06,afade=t=out:d=0.36:st=10.3",
    "-c:a",
    "aac",
    "-b:a",
    "224k",
    "-movflags",
    "+faststart",
    join(dest, "强力风扇实机节选.mp4"),
  );
}
const scenes = [155, 551, 1117, 1316, 1507, 1549, 3547, 4320 + 580];
const inputs = scenes.flatMap((n) => ["-ss", String(n / 30), "-i", film]);
const grid =
  scenes.map((_, i) => "[" + i + ":v]scale=800:450,setsar=1[shot" + i + "];").join("") +
  scenes.map((_, i) => "[shot" + i + "]").join("") +
  "xstack=inputs=8:layout=0_0|808_0|0_458|808_458|0_916|808_916|0_1374|808_1374:fill=0x142d2c";
ff(...inputs, "-filter_complex", grid, "-frames:v", "1", "-q:v", "2", join(dest, "实机分镜预览.jpg"));
