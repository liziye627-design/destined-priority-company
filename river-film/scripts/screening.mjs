import { join } from "node:path";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { titles, root, dest, chapters, covers, lengths } from "./timeline.mjs";
const data = JSON.parse(readFileSync(join(root, "out", "choices.json")));
const a = JSON.parse(readFileSync(join(root, "public/agent/live.json")));
const transcript = {
  question: a.question,
  solo: a.solo,
  topic: a.topic,
  chen: a.chen,
  lin: a.lin,
  slip: a.postscript.input.playerNote,
  ps: a.postscript.result.line,
};
const template = readFileSync(join(root, "screening", "index.html"), "utf8");
const labels = {
  Full: "完整 Demo",
  Trailer: "短宣传片",
  StoryDemo: "八班主线",
  BehindTheLetter: "居民 Agent",
};
const subtitles = {
  Full: "两人的合照",
  Trailer: "快门之前",
  StoryDemo: "两位实习生",
  BehindTheLetter: "纸上回声",
};
const entry = (key, file) => ({
  label: labels[key],
  file,
  title: subtitles[key],
  cover: covers[key],
  len: lengths[key] / 30,
  chapters: chapters[key].map(([frame, title]) => [frame / 30, title]),
});
const page = (entries, game) =>
  template
    .replaceAll("__GAME__", game)
    .replace("__FILMS__", () => JSON.stringify(entries))
    .replace("__CHOICES__", () => JSON.stringify(data))
    .replace("__INTERVIEW__", () => JSON.stringify(transcript).replaceAll("<", "\\u003c"));
const album = join(dest, "照相馆");
mkdirSync(album, { recursive: true });
for (const [image, caption] of [
  ["answer", "陈屿的回答"],
  ["lin", "林夏的回应"],
  ["postscript", "来自林夏的信"],
]) {
  copyFileSync(join(root, "public/agent", image + ".jpg"), join(album, caption + ".jpg"));
}
const share = join(root, "out", "share");
mkdirSync(share, { recursive: true });
writeFileSync(
  join(dest, "index.html"),
  page(
    Object.keys(titles).map((key) => entry(key, titles[key] + ".mp4")),
    "../",
  ),
);
writeFileSync(
  join(share, "放映室.html"),
  page(
    [
      entry("Full", "命中注定有限公司·晚风镇-核心玩法实机演示.mp4"),
      entry("Trailer", "有空再拍-36秒实机宣传片.mp4"),
    ],
    "../1-可运行Demo/",
  ),
);
