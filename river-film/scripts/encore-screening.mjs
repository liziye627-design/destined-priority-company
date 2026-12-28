// The two new edits share the original screening room's game recordings and
// interview. Keep the existing four-film release and the live deck untouched.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root, dest as original } from "./timeline.mjs";

const dir = join(root, "../dist/晚风镇·剧情实机版");
const read = (p) => readFileSync(p, "utf8");
const json = (p) => JSON.parse(read(p));
const encode = (data) => JSON.stringify(data).replaceAll("<", "\\u003c");
const file = (key) => join(root, "out/encore", key + ".json");
mkdirSync(dir, { recursive: true });
const films = (
  process.argv.includes("--short-only") ? ["Encore"] : ["Encore", "EncoreLong"]
).map((key) => {
  const info = json(file(key));
  const long = key === "EncoreLong";
  return {
    label: long ? "九场加长版" : "路演版",
    title: long ? "九场加长版" : "路演版",
    file: info.name + ".mp4",
    sheet: info.name + "·分镜.jpg",
    cover: "主线封面.jpg",
    len: info.length / 30,
    chapters: info.chapters.map(([at, name]) => [at / 30, name]),
    pass: (info.chapters[2][0] - 74) / 30,
  };
});
const choices = json(join(root, "out/choices.json"));
const a = json(join(root, "public/agent/live.json"));
const lines = {
  question: a.question,
  solo: a.solo,
  topic: a.topic,
  chen: a.chen,
  lin: a.lin,
  slip: a.postscript.input.playerNote,
  ps: a.postscript.result.line,
};
for (const item of [
  "主线封面.jpg",
  "风扇回放/阁楼和纸幕.jpg",
  ...choices.map(({ name }) => "风扇回放/" + name + ".mp4"),
  ...["陈屿的回答", "林夏的回应", "来自林夏的信"].map(
    (s) => "照相馆/" + s + ".jpg",
  ),
]) {
  const to = join(dir, item);
  mkdirSync(join(to, ".."), { recursive: true });
  copyFileSync(join(original, item), to);
}
const room = read(join(root, "screening/index.html"))
  .replaceAll("__GAME__", "../")
  .replace("__FILMS__", () => encode(films))
  .replace("__CHOICES__", () => encode(choices))
  .replace("__INTERVIEW__", () => encode(lines))
  .replace("愿望阁放映室", "剧情实机放映室")
  .replace(
    'href="实机分镜预览.jpg"',
    'id="sheet" href="' + films[0].sheet + '"',
  )
  .replace(
    "get('download').href=item.file;",
    "get('download').href=item.file;get('sheet').href=item.sheet;",
  )
  .replace(
    "</style>",
    `
#pass{margin-left:auto;color:var(--gold);display:inline-flex;align-items:center;gap:9px}
#pass::before{display:block;content:"";width:0;height:0;border:5px solid transparent;border-left:8px solid var(--gold)}
@media(max-width:620px){#pass{margin-left:0;font-size:14px}}
</style>`,
  )
  .replace(
    "change(0);",
    `
const pass=document.createElement('button');
pass.id="pass"; pass.textContent="从递球看《差一点》";
pass.onclick=()=>{
  branch.pause();
  main.currentTime=editions[current].pass;
  main.play().catch(()=>{});
};
get('tabs').appendChild(pass);
const first=location.hash==='#long'&&editions.length>1?1:0;
change(first);
if(location.hash==='#grad'){
  main.addEventListener('loadedmetadata',()=>{main.currentTime=editions[current].pass;},{once:true});
}
`,
  );
if (
  !room.includes('id="sheet"') ||
  !room.includes("pass.onclick") ||
  !room.includes("get('sheet').href")
) {
  throw Error("Update the screening template integration before publishing.");
}
writeFileSync(join(dir, "index.html"), room);
console.log(films.map((f) => [f.file, f.chapters.length]));
