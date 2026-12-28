import React from "react";
import { AbsoluteFill, CanvasImage, Interactive, staticFile, useCurrentFrame } from "remotion";
import { full, gold, media, paper, pen, play, progress, song } from "./Film";
import { Seal } from "./Print";
type ItemProps = { item: "tripod" | "loops" | "clip"; gift: string; place: string; index: number };
const ReceiptInner: React.FC<ItemProps> = ({ item, gift, place, index }) => {
  const f = useCurrentFrame();
  const u = progress(f, 0, 14),
    v = progress(f, 4, 17);
  // All three snapshots are the game's .ys-post layout. The left print stays
  // exactly as composed by the game, with its own date, tape and frame.
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CanvasImage src={media("desk.webp")} width={1920} height={1080} fit="cover" />
      <AbsoluteFill
        style={{
          background: "linear-gradient(105deg,#160f030d 20%,#23140819 40%,#092321ef 76%,#0a2422fa 100%)",
        }}
      />
      <div
        style={{
          ...full,
          transform: "translateY(" + (1 - u) * -76 + "px) rotate(" + (-1 - 3 * (1 - u)) + "deg)",
          transformOrigin: "25% 45%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 114,
            top: 116,
            width: 926,
            height: 701,
            filter: "drop-shadow(0 13px 20px #190f0880)",
          }}
        >
          <div
            style={{
              ...full,
              clipPath:
                "polygon(0.8% 8.8%,35.6% 6.95%,35.6% 3.6%,64.9% 4.05%,64.9% 5.6%,97.2% 4%,99.5% 93.2%,3.2% 98.1%)",
              overflow: "hidden",
            }}
          >
            <CanvasImage
              src={play(item + ".jpg")}
              style={{ position: "absolute", width: 2150, height: 1209, left: -155, top: -252 }}
            />
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 1063,
          top: 99,
          width: 800,
          height: 744,
          opacity: v,
          transform: "scale(" + (0.92 + 0.08 * v) + ")",
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 21, color: gold }}
        >
          <div style={{ height: 2, width: 49, background: "#dfc18c9c" }} />
          <span style={{ font: "700 35px " + song, letterSpacing: 6 }}>{place}</span>
          <div style={{ height: 2, width: 49, background: "#dfc18c9c" }} />
        </div>
        <div
          style={{
            position: "absolute",
            width: 590,
            height: 510,
            left: 105,
            top: 70,
            filter: "drop-shadow(0px 16px 15px #041715bb)",
          }}
        >
          <CanvasImage
            name="原游戏道具模型"
            src={staticFile("props/" + item + "-" + Math.min(f, [83, 65, 71][index - 1]) + ".webp")}
            style={full}
          />
        </div>
        <div
          style={{
            position: "absolute",
            top: 599,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 24,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ font: "700 71px " + pen, letterSpacing: 6, color: paper }}>{gift}</span>
          <Seal size={69} chars={"回礼之" + ["一", "二", "三"][index - 1]} tilt={-9} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
export const Receipt = Interactive.create({
  Component: ReceiptInner,
  layout: "absolute-fill",
  schema: {
    place: { type: "string", description: "回访地点", default: "" },
    gift: { type: "string", description: "回礼", default: "" },
  },
});
