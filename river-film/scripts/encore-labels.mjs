import { lines, root } from "./timeline.mjs";
import { join } from "node:path";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const voiced = JSON.parse(
  readFileSync(join(root, "src/encore-cues.json"), "utf8"),
);
const standard = [
  [0, "半只袖子的工牌照"],
  [315, "一把键盘和一颗心愿球"],
  [557, "差一点 · 毕业那天"],
  [1007, "转摇柄，落唱针"],
  [1234, "镜头之外 · 林夏的四年"],
  [1834, "玻璃上的两个人"],
  [2013, "红帽造雨，蓝帽吹风"],
  [2333, "末班船前的同心印"],
  [2661, "面馆 · 异地早餐"],
  [2893, "留给妈妈的春天"],
  [3253, "一朵白山茶，两只鞋"],
  [3379, "留一盏灯"],
  [3739, "照亮台阶，带夜宵回家"],
  [3997, "拾光照相馆 · 本机 AI 接话"],
  [4344, "两张没署名的烟花订单"],
  [4776, "两个人的下班照"],
];
const long = [
  [0, "没拍成的入职照"],
  [360, "一把键盘，两名实习生"],
  [647, "差一点 · 20 秒原声"],
  [1247, "一个很小的「们」"],
  [1573, "两人启动留声机"],
  [1732, "唱针再退一圈 · 落针"],
  [1800, "镜头之外"],
  [2400, "取景 · 两个人的倒影"],
  [2579, "风把蓝伞吹走了"],
  [2899, "封信，赶上末班船"],
  [3394, "另一种结果 · 清晨的两个口袋"],
  [3754, "面馆 · 隔着两座城干杯"],
  [4102, "第二章 · 差不多这么大"],
  [4552, "留给妈妈的春天"],
  [4912, "白山茶与布环"],
  [5164, "留一盏灯"],
  [5524, "夜班后的两条路"],
  [5860, "拾光照相馆 · 本机模型实录"],
  [6175, "一起接住上一句话"],
  [6522, "游戏判定风力，模型补写附言"],
  [6910, "给今晚跟我一起值班的人"],
  [7320, "两朵一起开"],
  [7680, "这一次，谁也没留在镜头外"],
  [8283, "有空常来"],
];
const fmt = (f) =>
  new Date(Math.round((1000 * f) / 30))
    .toISOString()
    .slice(11, 23)
    .replace(".", ",");
export function labels(id) {
  if (!["Encore", "EncoreLong"].includes(id)) throw Error(id);
  const extended = id === "EncoreLong";
  const name = extended
    ? "晚风镇·有空再拍·九场加长版"
    : "晚风镇·有空再拍·路演版";
  const length = extended ? 8400 : 5370;
  const chapters = extended ? long : standard;
  const out = join(root, "out/encore");
  mkdirSync(out, { recursive: true });
  const rows = [];
  const add = (a, b, text, voice = "") =>
    rows.push({
      start: a,
      end: b,
      text: (voice ? "【" + voice + "】" : "") + text,
    });
  const game = (at, src, len, source = "StoryDemo") => {
    for (const cue of lines(source)) {
      const a = Math.max(cue.start, src),
        b = Math.min(cue.end, src + len);
      if (a < b) add(at + a - src, at + b - src, cue.text);
    }
  };
  const reel = (at, key) =>
    voiced[key].forEach(({ startMs, endMs, text, voice }) =>
      add(
        at + Math.ceil(startMs * 0.03),
        at + Math.ceil(endMs * 0.03),
        text,
        voice,
      ),
    );
  if (!extended) {
    game(0, 0, 315);
    add(
      315,
      414,
      "我是红帽，蓝帽和我共用一把键盘。\n红帽 [WASD] 移动    蓝帽 [方向键] 移动",
    );
    add(414, 483, "看，她又添了一个「们」。");
    add(
      483,
      557,
      "林夏明早就走了。接住！\n红帽 [Q] 抛出心愿    蓝帽 [回车] 放进留声机",
    );
    reel(557, "grad");
    game(1007, 647, 159);
    reel(1234, "mirror");
    game(1834, 1166, 499);
    add(2333, 2414, "我熬蜡，你取纸。\n红帽 [1] 熬蜡    蓝帽 [2] 取纸");
    add(2414, 2481, "火漆九秒就凉，快来！");
    add(2481, 2577, "一起盖印，赶上末班船！\n[空格] 落印    [点摇柄] 寄出");
    add(2577, 2661, "这回，照片里有我们两个。", "林夏回信");
    add(2661, 2750, "陈屿寄来的早餐照里，又只有面。");
    add(
      2750,
      2842,
      "我拍陈屿，你挑林夏的画。\n红帽 [D › E] 夹住照片    蓝帽 [→ › 回车] 夹住画",
    );
    add(2842, 2893, "隔着两座城，干杯！");
    reel(2893, "flower");
    add(
      3253,
      3379,
      "这回，轮到阿棠把花缝在妈妈的鞋上。\n红帽 [A D] 转绣框    蓝帽 [回车] 踩踏板",
    );
    reel(3379, "moon");
    add(
      3739,
      3834,
      "给许知照亮缺了一角的台阶。\n红帽 [D] 调灯    蓝帽 [←] 试走台阶",
    );
    add(3834, 3900, "我想自己走走。", "周野");
    add(3900, 3997, "那就把夜宵打包，画一条回家的路。");
    game(3997, 315, 347, "BehindTheLetter");
    game(4344, 3096, 432);
    add(4776, 4842, "陈屿带着脚架回来了。");
    game(4842, 3777, 302);
    game(5144, 4094, 226);
  } else {
    game(0, 0, 647);
    reel(647, "grad20");
    game(1573, 647, 159);
    reel(1800, "mirror");
    game(2400, 1166, 994);
    add(3402, 3510, "要是没赶上船，照片会在清晨送到车站。");
    add(3515, 3602, "林夏指了指他的口袋。");
    add(3618, 3717, "两张照片，一人一张。");
    game(3754, 2160, 348);
    add(4123, 4235, "电话那头，林夏沿着自己的手描了一圈。");
    add(4241, 4318, "几天后，陈屿收到了这张纸。");
    add(4324, 4389, "陈屿，往左一点。嗯，别动。", "林夏");
    add(4436, 4540, "她的小指，刚好从他的指缝里露出来。");
    reel(4552, "flower");
    add(4912, 4984, "先去花信铺，找那朵白山茶。");
    add(
      4984,
      5098,
      "这回，阿棠想把花缝在妈妈的鞋上。\n红帽 [A D] 转绣框    蓝帽 [回车] 踩踏板",
    );
    add(5098, 5164, "余布，正好接长快门绳。");
    reel(5164, "moon");
    add(
      5524,
      5599,
      "把灯对准那一级缺了角的台阶。\n红帽 [D] 调灯    蓝帽 [←] 试走台阶",
    );
    add(5599, 5674, "我想自己走走。", "周野");
    add(5674, 5788, "那就把面打包，画一张回家的地图。");
    add(5788, 5860, "什么弹簧都夹得住。", "周野");
    game(5860, 0, 1050, "BehindTheLetter");
    game(6910, 3096, 410);
    game(7680, 3600, 720);
  }
  rows.forEach(({ start, end, text }, i) => {
    if (
      start < 0 ||
      start >= end ||
      end > length ||
      (i && start < rows[i - 1].end)
    )
      throw Error(text);
  });
  const metadata =
    ";FFMETADATA1\ntitle=" +
    name +
    "\nartist=命中注定有限公司\n" +
    chapters
      .map(
        ([at, title], i) =>
          "[CHAPTER]\nTIMEBASE=1/30\nSTART=" +
          at +
          "\nEND=" +
          (chapters[i + 1]?.[0] || length) +
          "\ntitle=" +
          title +
          "\n",
      )
      .join("");
  writeFileSync(join(out, id + ".ini"), metadata);
  writeFileSync(
    join(out, id + ".srt"),
    rows
      .map(
        ({ start, end, text }, i) =>
          i + 1 + "\n" + fmt(start) + " --> " + fmt(end) + "\n" + text + "\n",
      )
      .join("\n"),
  );
  writeFileSync(
    join(out, id + ".json"),
    JSON.stringify({ id, name, length, chapters, cues: rows }, null, 2),
  );
  console.log(name, rows.length, chapters.length, length);
  return { id, name, length, chapters, rows };
}
for (const id of ["Encore", "EncoreLong"]) labels(id);
