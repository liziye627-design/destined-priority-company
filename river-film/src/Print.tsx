import React from "react";
import { AbsoluteFill, CanvasImage, Interactive, useCurrentFrame } from "remotion";
import {
  Corners,
  H,
  W,
  brush,
  full,
  gold,
  ink,
  media,
  mono,
  paper,
  pen,
  play,
  progress,
  sans,
  song,
} from "./Film";

type PhotoKind = "before" | "after" | "family" | "actor";
// The intro's two prints are already taped at -2.1 degrees by the game's CSS.
// Unroll that angle inside a 16:9 mask, retaining the real image and all its props.
export const Photo: React.FC<{ kind: PhotoKind }> = ({ kind }) => {
  if (kind === "actor") return <CanvasImage src={media("memory.webp")} fit="cover" style={full} />;
  if (kind === "family") return <CanvasImage src={play("family.jpg")} fit="cover" style={full} />;
  return (
    <CanvasImage
      name="工牌相纸 · 游戏原图"
      src={play(kind + "-print.jpg")}
      fit="fill"
      style={{
        ...full,
        width: "110.3%",
        height: "137.5%",
        top: "-9.45%",
        left: "-5%",
        transform: "rotate(2.1deg)",
      }}
    />
  );
};
export const PhotoPaper: React.FC<{
  kind: PhotoKind;
  caption: string;
  w: number;
  cx: number;
  cy: number;
  tilt: number;
  shadow?: boolean;
}> = ({ kind, caption, w, cx, cy, tilt, shadow = true }) => {
  const mat = w * 0.026,
    h = ((w - mat * 2) * 9) / 16;
  return (
    <div
      style={{
        position: "absolute",
        left: cx - w / 2,
        top: cy - h / 2 - mat,
        width: w,
        height: h + w * 0.158,
        transform: "rotate(" + tilt + "deg)",
        background: "linear-gradient(129deg,#fffef4,#fff9e8 54%,#efe3c7)",
        boxShadow: shadow ? "0px 4px 4px #24170966, 0 15px 39px #160e0666, inset 0 0 4px #b4976a80" : "none",
        borderRadius: 4,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: mat,
          top: mat,
          width: w - mat * 2,
          height: h,
          overflow: "hidden",
        }}
      >
        <Photo kind={kind} />
        <AbsoluteFill
          style={{
            boxShadow: "inset 0 0 9px #191b193b",
            background: "linear-gradient(110deg,#ffe49b0b,#ffedcb03,#3b2a0e0d)",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: h + mat,
          height: w * 0.125,
          width: "100%",
          textAlign: "center",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          font: "700 " + w * 0.042 + "px " + pen,
          letterSpacing: 4,
          color: "#574333",
        }}
      >
        {caption}
      </div>
      <div
        style={{
          position: "absolute",
          width: "27%",
          height: "6.6%",
          top: "-3.3%",
          left: "37%",
          rotate: "4deg",
          background:
            "repeating-linear-gradient(52deg,#db926fc4 0px,#db926fc4 12px,#e7ae89de 12px,#e7ae89de 21px)",
          clipPath:
            "polygon(1% 0%,99% 0%,100% 18%,99% 38%,100% 51%,99% 73%,100% 100%,0% 100%,1% 88%,0% 69%,1% 48%,0% 30%)",
        }}
      />
    </div>
  );
};
const Cord: React.FC<{ t: number; shadow?: boolean }> = ({ t, shadow = true }) => {
  const d =
    "M-28 768 C113 762 173 916 314 878 C466 835 454 978 657 954 C823 933 903 982 988 897 C1086 799 1037 653 1179 622 C1335 588 1475 675 1579 637 C1673 603 1578 541 1560 604 C1541 551 1472 586 1530 629 C1605 692 1709 595 1950 619";
  return (
    <svg
      viewBox="0 0 1920 1080"
      style={{ ...full, filter: shadow ? "drop-shadow(0 5px 3px #27120895)" : undefined }}
      fill="none"
      strokeLinecap="round"
    >
      <path
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - t}
        d={d}
        stroke="#922e24"
        strokeWidth="12"
      />
      <path
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - t}
        d={d}
        stroke="#e05b42"
        strokeWidth="8"
        transform="translate(0 -2)"
      />
      <path
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - t}
        d={d}
        stroke="#ffab74"
        strokeWidth="2.4"
        opacity=".72"
        transform="translate(0 -4)"
      />
    </svg>
  );
};
export const Seal: React.FC<{ chars: string; size?: number; scale?: number; tilt?: number }> = ({
  chars,
  size = 78,
  scale = 1,
  tilt = 8,
}) => (
  <div
    style={{
      fontFamily: song,
      fontWeight: 900,
      background: "#bc3825f4",
      boxShadow: "inset 0 0 0 3px #ffdfbd, 1px 2px 2px #37181064",
      border: "3px solid #b83a27",
      boxSizing: "border-box",
      borderRadius: size * 0.097,
      color: "#fff1cb",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      fontSize: size * 0.365,
      alignItems: "center",
      textAlign: "center",
      lineHeight: 1,
      width: size,
      height: size,
      padding: size * 0.071,
      transform: "rotate(" + tilt + "deg) scale(" + scale + ")",
    }}
  >
    {Array.from(chars).map((c, i) => (
      <span key={i}>{c}</span>
    ))}
  </div>
);
export const FrameShot: React.FC<{ kind: PhotoKind; start?: number; focus?: boolean }> = ({
  kind,
  start = 0,
  focus = false,
}) => {
  const f = useCurrentFrame() - start;
  const push = progress(f, 0, 100, 1.012, 1.09);
  const punch = focus ? progress(f, 4, 24, 1, 1.54) : 1;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: "scale(" + push * punch + ")",
          transformOrigin: focus ? "54% 82%" : "50% 44%",
          overflow: "hidden",
        }}
      >
        <Photo kind={kind} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at 50% 43%,transparent 54%,rgba(18,10,4,.36))" }}
      />
      <Corners x={89} y={86} w={1742} h={885} alpha={0.74} />
    </AbsoluteFill>
  );
};
const ViewInner: React.FC<{ close?: boolean; count?: boolean }> = ({ close = false, count = false }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FrameShot kind="before" focus={close} />
      <div
        style={{
          position: "absolute",
          left: 133,
          top: 112,
          color: paper,
          display: "flex",
          alignItems: "center",
          gap: 19,
          textShadow: "0 2px 8px #121b13bb",
        }}
      >
        <span style={{ font: "bold 32px " + mono, letterSpacing: 4 }}>2000.07</span>
        <span style={{ font: "700 37px " + song, letterSpacing: 5 }}>晚风镇</span>
      </div>
      {count && (
        <div
          style={{
            position: "absolute",
            top: 104,
            right: 142,
            font: "600 58px " + mono,
            color: paper,
            textShadow: "0 4px 12px #2009",
          }}
        >
          {Math.max(1, 3 - Math.floor(f / 26))}
        </div>
      )}
    </AbsoluteFill>
  );
};
export const View = Interactive.create({ Component: ViewInner, layout: "absolute-fill", schema: {} });
type TableProps = {
  variant: "start" | "end" | "preview" | "poster" | "case";
  heading?: string;
  note?: string;
};
const TableInner: React.FC<TableProps> = ({ variant, heading = "有空再拍", note }) => {
  const f = useCurrentFrame();
  const start = variant === "start",
    end = variant === "end",
    poster = variant === "poster",
    example = variant === "case";
  const fixed = poster || example;
  const t = fixed ? 148 : f;
  const settle = progress(t, start ? 69 : 0, start ? 109 : 29);
  const enter = progress(t, start ? 91 : 13, start ? 119 : 36);
  const rewind = end ? progress(f, 47, 57) : 0;
  const reveal = end ? progress(f, 56, 70) : 0;
  const title = example ? "纸上回声" : heading;
  const left = start ? 2290 : 2140;
  const size = left - (left - 998) * settle;
  const kind = start ? "after" : end ? "family" : example ? "actor" : "before";
  const caption = start
    ? "入职日　·　半只蓝袖子"
    : end
      ? "下班照　·　两顶帽子都在了"
      : example
        ? "末班轮渡　·　陈屿和林夏"
        : "新员工，请交一张合照。";
  const show = progress(t, start ? 104 : 25, start ? 123 : 46);
  const endTitle = end && rewind === 1 ? "常来" : title.slice(2);
  const line =
    note ||
    (start
      ? "谁来替我们拍一张？"
      : end
        ? "下次来，记得一起入镜。"
        : example
          ? "他们会怎么回答你？"
          : "这一回，谁来按快门？");
  const revealBottom = end ? progress(f, 67, 84) : show;
  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: ink,
        transform: "scale(" + (fixed || start ? 1 : progress(f, 28, 165, 1, 1.024)) + ")",
      }}
    >
      <CanvasImage src={media("desk.webp")} width={W} height={H} fit="cover" style={full} />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(88deg,#170c0012 8%,#29170710 29%,#201b10a6 59%,#102321dc 100%),radial-gradient(ellipse at 35% 28%,#fff1b829 7%,transparent 56%,#231e1950)",
        }}
      />
      <div style={{ ...full, opacity: show }}>
        <Cord t={progress(t, start ? 92 : 15, start ? 136 : 54)} />
      </div>
      <PhotoPaper
        kind={kind}
        caption={caption}
        w={size + (start ? progress(t, 1, 69, 40, 145) : 0) * (1 - settle)}
        cx={960 - 384 * settle + (start ? progress(t, 2, 68, 0, -76) : 0) * (1 - settle)}
        cy={540 - 52 * settle}
        tilt={-5.7 * settle}
      />
      {end && (
        <div
          style={{
            position: "absolute",
            transform: "scale(" + enter + ")",
            transformOrigin: "0 100%",
            left: -25,
            top: 627,
          }}
        >
          <PhotoPaper w={480} cx={294} cy={195} tilt={8} kind="after" caption="入职日　·　半只蓝袖子" />
        </div>
      )}
      <div
        style={{
          position: "absolute",
          top: 258,
          left: 1084,
          width: 789,
          height: 590,
          textAlign: "center",
          opacity: enter,
          transform: "translateY(" + (1 - enter) * 27 + "px)",
          textShadow: "0 5px 13px #140c075e",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 21,
            color: "#ffe8ac",
          }}
        >
          <div style={{ background: gold, width: 51, height: 2 }} />
          <span style={{ font: "700 36px " + song, letterSpacing: 7 }}>命中注定有限公司</span>
          <div style={{ background: gold, width: 51, height: 2 }} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 84,
            height: 227,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: "rotate(-4deg)",
            color: paper,
            font: "400 173px " + brush,
            letterSpacing: -4,
            whiteSpace: "nowrap",
          }}
        >
          {Array.from(title.slice(0, 2) + endTitle).map((char, i) => {
            const ty = (start ? 87 : 13) + i * 4;
            const u = progress(t, ty, ty + 11);
            const swap = end && i > 1 ? (rewind === 1 ? reveal : 1 - rewind) : 1;
            return (
              <span
                key={i}
                style={{
                  display: "block",
                  transform:
                    "translateY(" +
                    ((1 - u) * 19 + (i % 2 ? 7 : -4)) +
                    "px) rotate(" +
                    (i % 2 ? -3 : 1) +
                    "deg)",
                  opacity: u * swap,
                  color: end && i > 1 && rewind === 1 ? "#ffe2a0" : paper,
                }}
              >
                {char}
              </span>
            );
          })}
        </div>
        <div style={{ position: "absolute", right: 8, top: 74, opacity: show }}>
          <Seal chars="晚风镇印" size={67} tilt={6} scale={1 + 0.53 * (1 - show)} />
        </div>
        <div
          style={{
            position: "absolute",
            top: 426,
            left: 0,
            right: 0,
            opacity: show,
            font: "700 49px " + pen,
            letterSpacing: 2,
            color: "#fff6da",
          }}
        >
          {line}
        </div>
        <div
          style={{
            position: "absolute",
            top: 533,
            left: 0,
            right: 0,
            opacity: revealBottom,
            font: "600 30px " + sans,
            letterSpacing: 3.4,
            color: "#f3d596",
          }}
        >
          {start || poster
            ? "晚风镇 · 双人同屏实机"
            : example
              ? "居民 Agent 设计　·　本机实录"
              : "单人或双人同屏　·　愿望阁按 N 开始"}
        </div>
      </div>
    </AbsoluteFill>
  );
};
export const Table = Interactive.create({
  Component: TableInner,
  layout: "absolute-fill",
  schema: {
    heading: { type: "string", default: "有空再拍", description: "片名" },
    note: { type: "string", default: "", description: "题记" },
  },
});
export const Poster = () => <Table variant="poster" name="实机封面" />;
export const CasePoster = () => <Table variant="case" name="居民 Agent" />;
export const Brand = () => <Table variant="poster" name="宣传片封面" note="两个人，怎么拍一张合照？" />;
