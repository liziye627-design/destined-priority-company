import React, { type CSSProperties } from "react";
import {
  AbsoluteFill,
  CanvasImage,
  Easing,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Video } from "@remotion/media";

export const W = 1920,
  H = 1080;
export const paper = "#fff7e3",
  red = "#bd3e2b",
  ink = "#153a38",
  gold = "#ffda8c";
export const sans = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
export const song = '"Songti SC", "STSong","SimSun","Noto Serif CJK SC",serif';
export const pen = '"Kaiti SC", "STKaiti", "KaiTi", "FangSong", ' + song;
export const brush = '"Xingkai SC","STXingkai","Kaiti SC",' + song;
export const mono = '"Menlo","Consolas",monospace';
export const full: CSSProperties = { position: "absolute", width: "100%", height: "100%", left: 0, top: 0 };
export const black: CSSProperties = {
  background: "#0e1d1a",
  color: paper,
  fontFamily: sans,
  overflow: "hidden",
};
export const ease = Easing.bezier(0.39, 0, 0.19, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const progress = (f: number, a: number, b: number, v = 0, z = 1, curve = ease) =>
  interpolate(f, [a, b], [v, z], { ...clamp, easing: curve });
export const linear = (f: number, a: number, b: number, v = 0, z = 1) =>
  progress(f, a, b, v, z, Easing.linear);
export const envelope = (f: number, inFrames: number, end: number, release = 5) =>
  Math.min(progress(f, 0, inFrames), linear(f, end - release, end, 1, 0));
export const play = (name: string) => staticFile("play/" + name);
export const mix = (name: string) => staticFile("mix/" + name + ".wav");
export const media = (name: string) => staticFile("media/" + name);
export const pct = (n: number) => n * 100 + "%";
export type Pose = readonly [number, number, number?, number?]; // frame, magnification, focus x/y in source space
export type Path = readonly Pose[];
export const camera = (f: number, keys: Path) => {
  let a = keys[0],
    b = keys[0];
  for (const key of keys) {
    b = key;
    if (f < key[0]) break;
    a = key;
  }
  const u = a[0] === b[0] ? 0 : progress(f, a[0], b[0]);
  const at = (i: 1 | 2 | 3) => (1 - u) * (a[i] ?? 0.5) + u * (b[i] ?? 0.5);
  const s = at(1);
  const place = (n: number, d: number) => Math.min(0, Math.max(1 - s, 0.5 - n * s)) * d;
  return "translate3d(" + place(at(2), W) + "px," + place(at(3), H) + "px,0) scale(" + s + ")";
};

type TakeProps = { file: string; path?: Path; offset?: number; original?: boolean };
const TakeInner: React.FC<TakeProps> = ({ file, path = [[0, 1]], offset = 0, original = false }) => {
  const f = useCurrentFrame();
  const src = (original ? media : play)(file);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: camera(f, path), transformOrigin: "0 0" }}>
        {/\.mp4$/.test(file) ? (
          <Video
            name={file}
            src={src}
            muted
            style={{ width: W, height: H }}
            objectFit="cover"
            trimBefore={offset}
          />
        ) : (
          <CanvasImage src={src} name={file} width={W} height={H} fit="cover" />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const Take = Interactive.create({
  Component: TakeInner,
  layout: "absolute-fill",
  schema: {
    file: { type: "string", default: "ledger.jpg", description: "实录文件" },
    offset: {
      type: "number",
      default: 0,
      min: 0,
      max: 1000,
      hiddenFromList: false,
      integer: true,
      description: "素材起始帧",
    },
    original: { type: "boolean", default: false, description: "使用游戏内原片" },
  },
});

export const Fade: React.FC<{ bottom?: number; top?: number; color?: string }> = ({
  bottom = 0,
  top = 0,
  color = "10,21,24",
}) => (
  <>
    {bottom > 0 && (
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(0deg,rgba(" +
            color +
            ",.98) 0%,rgba(" +
            color +
            ",.94) 23%,rgba(" +
            color +
            ",.72) 44%,rgba(" +
            color +
            ",.20) 74%,rgba(" +
            color +
            ",0) 100%)",
          top: "auto",
          height: bottom,
        }}
      />
    )}
    {top > 0 && (
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg,rgba(" + color + ",.77),rgba(" + color + ",0))",
          height: top,
        }}
      />
    )}
  </>
);

const MarkerInner: React.FC<{ part: string; title: string; length: number }> = ({ part, title, length }) => {
  const f = useCurrentFrame();
  const alpha = envelope(f, 8, length, 10);
  return (
    <AbsoluteFill style={{ opacity: alpha }}>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1140,
          height: 370,
          background: "radial-gradient(ellipse 68% 82% at 18% 8%,rgba(10,21,20,.82),transparent)",
        }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 62,
          left: 78,
          alignItems: "center",
          color: paper,
          gap: 24,
          textShadow: "0 2px 12px #0008",
          transform: "translateX(" + (1 - alpha) * -18 + "px)",
        }}
      >
        <span style={{ font: "600 32px " + sans, letterSpacing: 3, color: gold }}>{part}</span>
        <span style={{ height: 28, width: 2, background: "#fff9" }} />
        <span style={{ font: "700 43px " + song, letterSpacing: 4 }}>{title}</span>
      </div>
    </AbsoluteFill>
  );
};
export const Marker = Interactive.create({
  Component: MarkerInner,
  layout: "absolute-fill",
  schema: {
    part: { type: "string", default: "", description: "地点 / 时间" },
    title: { type: "string", default: "", description: "段落标题" },
  },
});
const Act: React.FC<{ value: string; f: number }> = ({ value, f }) => {
  const [who, cap, label, when] = value.split("/");
  const press = when === undefined ? 0 : interpolate(f - Number(when), [-3, 0, 6, 11], [0, 1, 1, 0], clamp);
  const bg = who === "r" ? "#b53f31" : who === "b" ? "#245e77" : "#efe1bc";
  const edge = who === "r" ? "#6f241a" : who === "b" ? "#103848" : "#a28d62";
  const light = who !== "n";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div
        style={{
          font: "750 31px " + sans,
          color: light ? "#fffdf7" : ink,
          background: bg,
          border: "2px solid " + (light ? "#fffd" : "#fffced"),
          padding: "0 14px",
          minWidth: 54,
          height: 48,
          lineHeight: "44px",
          textAlign: "center",
          letterSpacing: 1,
          borderRadius: 9,
          boxShadow: "0 " + (5 - press * 4) + "px 0 " + edge + ",0 3px 7px #0005",
          transform: "translateY(" + press * 4 + "px) scale(" + (1 + 0.08 * press) + ")",
          boxSizing: "border-box",
        }}
      >
        {cap}
      </div>
      <span
        style={{
          font: "600 33px " + sans,
          letterSpacing: 2,
          color: "#ffefd5",
          textShadow: "0 2px 6px #0008",
        }}
      >
        {label}
      </span>
    </div>
  );
};

// Red and blue refer to the game's two input sets. A neutral key affects the scene.
// The optional fourth item on a key is the beat of the action relative to this line.
type TalkProps = { text: string; keys?: string; spoken?: boolean; small?: boolean; voice?: string };
const TalkInner: React.FC<TalkProps> = ({ text, keys, spoken, small, voice }) => {
  const f = useCurrentFrame();
  const alpha = linear(f, 0, 4, 0.44, 1);
  const spokenStyle: CSSProperties = spoken
    ? { fontFamily: song, fontWeight: 900, letterSpacing: 3.5, color: "#fff3cb" }
    : {};
  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: keys ? 49 : 72,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 22,
          alignItems: "center",
          opacity: alpha,
          transform: "translateY(" + (1 - alpha) * 11 + "px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {voice && (
            <span
              style={{
                font: "700 33px " + sans,
                color: gold,
                letterSpacing: 3,
                borderRight: "2px solid #ffe3ab99",
                paddingRight: 21,
              }}
            >
              {voice}
            </span>
          )}
          <span
            style={{
              fontFamily: sans,
              fontSize: small ? 47 : spoken ? 57 : 52,
              letterSpacing: 2.1,
              fontWeight: 600,
              lineHeight: 1.3,
              color: "#fffaf0",
              textShadow: "0 3px 11px rgba(4,8,9,.94),0 1px 3px rgba(0,0,0,.76)",
              ...spokenStyle,
            }}
          >
            {text}
          </span>
        </div>
        {keys && (
          <div style={{ display: "flex", alignItems: "center", gap: 54 }}>
            {keys.split("|").map((key) => (
              <Act key={key} value={key} f={f} />
            ))}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
export const Talk = Interactive.create({
  Component: TalkInner,
  layout: "absolute-fill",
  schema: {
    text: { type: "string", description: "台词", default: "" },
    keys: { type: "string", description: "角色 / 按键 / 动作 / 落点", default: "" },
    voice: { type: "string", description: "说话者", default: "" },
    spoken: { type: "boolean", description: "角色对白", default: false },
  },
});

const FlashInner: React.FC<{ soft?: boolean }> = ({ soft }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: "#fff8ed",
        opacity: interpolate(f, [0, 2, 4, 9, 15], [0, soft ? 0.63 : 1, soft ? 0.22 : 0.87, 0.17, 0], clamp),
      }}
    />
  );
};
export const Flash = Interactive.create({ Component: FlashInner, layout: "absolute-fill", schema: {} });
export const Corners: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  alpha?: number;
  focus?: boolean;
}> = ({ x, y, w, h, alpha = 1, focus = false }) => {
  const color = focus ? "#ffe999" : "#fff8dc";
  const l = focus ? 40 : 69;
  return (
    <svg
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: alpha,
        overflow: "visible",
        filter: "drop-shadow(0 2px 5px #08161665)",
      }}
      width={w}
      height={h}
      fill="none"
      stroke={color}
      strokeWidth={focus ? 6 : 4}
    >
      <path
        d={
          "M0 " +
          l +
          " V0 H" +
          l +
          " M" +
          (w - l) +
          " 0 H" +
          w +
          " V" +
          l +
          " M" +
          w +
          " " +
          (h - l) +
          " V" +
          h +
          " H" +
          (w - l) +
          " M" +
          l +
          " " +
          h +
          " H0 V" +
          (h - l)
        }
      />
    </svg>
  );
};
const AimInner: React.FC<{ x: number; y: number; w: number; h: number; length: number }> = ({
  x,
  y,
  w,
  h,
  length,
}) => {
  const f = useCurrentFrame(),
    t = progress(f, 0, 10, 24, 0);
  return <Corners x={x - t} y={y - t} w={w + 2 * t} h={h + 2 * t} focus alpha={envelope(f, 4, length)} />;
};
export const Aim = Interactive.create({ Component: AimInner, layout: "absolute-fill", schema: {} });
