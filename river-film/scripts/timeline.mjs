import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const dest = resolve(process.env.RIVER_RELEASE || resolve(root, "../dist/有空再拍·实机影片"));
export const titles = {
  Full: "01-有空再拍-完整Demo",
  Trailer: "02-有空再拍-宣传片",
  StoryDemo: "03-有空再拍-主线演示",
  BehindTheLetter: "04-纸上回声-居民Agent设计",
};
export const lengths = { StoryDemo: 4320, Trailer: 1080, BehindTheLetter: 1050, Full: 5370 };
export const covers = {
  StoryDemo: "主线封面.jpg",
  Trailer: "宣传片封面.jpg",
  BehindTheLetter: "居民Agent封面.jpg",
  Full: "主线封面.jpg",
};
const story = [
  [0, "那张没拍成的工牌照"],
  [360, "一把键盘，两名实习生"],
  [806, "林夏缺的那张照片"],
  [1004, "别贴在全班的橱窗里"],
  [1345, "强力风扇吹走蓝伞"],
  [1665, "赶在末班船前寄信"],
  [2160, "隔着两座城干杯"],
  [2508, "把花还给妈妈"],
  [2760, "给夜班人画一条回家路"],
  [3096, "摇烟花的人看不见"],
  [3600, "这回，谁来按快门？"],
  [3992, "把照片挂回愿望阁"],
];
const behind = [
  [0, "走进拾光照相馆"],
  [102, "写纸条，读出心事"],
  [315, "让两位居民接话"],
  [662, "风力由游戏判定"],
  [850, "把现场写进附言"],
];
export const chapters = {
  StoryDemo: story,
  BehindTheLetter: behind,
  Trailer: [
    [0, "毕业前夕"],
    [145, "两位实习生"],
    [411, "云雨工坊和强力风扇"],
    [722, "给一起值班的人"],
  ],
  Full: [...story, ...behind.map(([at, t]) => [at + 4320, t])],
};
const subtitleFiles = {
  StoryDemo: "StoryScript.tsx",
  BehindTheLetter: "Mechanic.tsx",
  Trailer: "Trailer.tsx",
};
// Use the JSX syntax tree so source formatting never changes subtitle timings.
export const elements = (file, tag) => {
  const source = readFileSync(resolve(root, "src", file), "utf8");
  const src = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const rows = [];
  function visit(node) {
    if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(src) === tag) {
      const attrs = {};
      for (const x of node.attributes.properties)
        if (ts.isJsxAttribute(x)) {
          const a = x.initializer;
          attrs[x.name.getText(src)] = !a
            ? true
            : ts.isStringLiteral(a)
              ? a.text
              : a.expression?.getText(src);
        }
      rows.push(attrs);
    }
    ts.forEachChild(node, visit);
  }
  visit(src);
  return rows;
};
const getLines = (id) => {
  const rows = elements(subtitleFiles[id], "Talk").map((line) => {
    const start = Number(line.from);
    const keyText = line.keys
      ? line.keys
          .split("|")
          .map((part) => {
            const [person, key, action] = part.split("/");
            return (person === "r" ? "红帽 " : person === "b" ? "蓝帽 " : "") + "[" + key + "] " + action;
          })
          .join("    ")
      : "";
    const text = [(line.voice ? "【" + line.voice + "】" : "") + line.text, keyText]
      .filter(Boolean)
      .join("\n");
    return { start, end: start + Number(line.durationInFrames), text };
  });
  if (id === "StoryDemo")
    rows.push(
      { start: 264, end: 355, text: "《有空再拍》\n谁来替我们拍一张？" },
      { start: 4231, end: 4254, text: "有空再拍" },
      { start: 4269, end: 4320, text: "有空常来。" },
    );
  if (id === "Trailer") rows.push({ start: 963, end: 1080, text: "《有空再拍》\n这一回，谁来按快门？" });
  if (!rows.length) throw Error("Missing subtitle data " + id);
  rows.sort((a, b) => a.start - b.start);
  rows.forEach((r, i) => {
    if (!(r.start >= 0 && r.end > r.start && r.end <= lengths[id] && (!i || rows[i - 1].end <= r.start)))
      throw Error("Subtitle overlap " + JSON.stringify(r));
  });
  return rows;
};
export const lines = (id) =>
  id === "Full"
    ? [
        ...getLines("StoryDemo"),
        ...getLines("BehindTheLetter").map((r) => ({ ...r, start: r.start + 4320, end: r.end + 4320 })),
      ]
    : getLines(id);
const fmt = (frame) =>
  new Date(Math.round((frame * 1000) / 30)).toISOString().substring(11, 23).replace(".", ",");
export const srt = (id) =>
  lines(id)
    .map(({ start, end, text }, n) => n + 1 + "\n" + fmt(start) + " --> " + fmt(end) + "\n" + text + "\n")
    .join("\n");
export const metadata = (id) =>
  ";FFMETADATA1\ntitle=命中注定有限公司 · 晚风镇 ｜ " +
  titles[id].slice(3).replace("-", " · ") +
  "\nartist=命中注定有限公司\n" +
  chapters[id]
    .map(
      ([at, t], i) =>
        "[CHAPTER]\nTIMEBASE=1/30\nSTART=" +
        at +
        "\nEND=" +
        (chapters[id][i + 1]?.[0] ?? lengths[id]) +
        "\ntitle=" +
        t +
        "\n",
    )
    .join("");
