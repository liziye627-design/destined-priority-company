import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  CanvasImage,
  Interactive,
  Track,
  staticFile,
  useCurrentFrame,
  interpolate,
} from "remotion";
import { clamp, full, sans } from "./Film";
import visits from "./visits.json";

// The images and transcripts are recorded in the game. Each topic was typed in
// the actual duo UI. Keep the two responses intact when enlarging the subtitles.
const Exchange: React.FC<{ pair: number; turn: number }> = ({ pair, turn }) => {
  const frame = useCurrentFrame();
  const typing = turn === 0;
  const shot = typing ? Math.min(6, Math.floor(frame / 5)) : 6 + turn;
  const item = visits[pair];
  const who = typing ? "玩家递来的纸条" : item.names[turn - 1];
  const text = typing ? item.prompt : item.lines[turn - 1];
  const zoom = typing
    ? interpolate(frame, [0, 57], [1, 1.13], clamp)
    : interpolate(frame, [0, 90], [1.02, 1.077], clamp);
  return (
    <AbsoluteFill
      style={{
        color: "#fff9eb",
        background: "#102d32",
        fontFamily: sans,
        overflow: "hidden",
      }}
    >
      <CanvasImage
        name="双人即兴剧场实录"
        src={staticFile("creator-dialogue/" + pair + "/" + shot + ".jpg")}
        width={1920}
        height={1080}
        fit="cover"
        style={{
          ...full,
          transformOrigin: typing
            ? "50% 40%"
            : turn === 1
              ? "22% 14%"
              : "78% 14%",
          scale: zoom,
        }}
      />
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          background:
            "linear-gradient(transparent 50%,rgba(7,27,33,.28) 58%,#0e292f 69%,#0e292f 100%)",
        }}
      >
        <div
          style={{
            height: 340,
            display: "flex",
            gap: 18,
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: 36,
            opacity: interpolate(frame, [0, 4], [0.55, 1], clamp),
          }}
        >
          <div
            style={{
              fontSize: 35,
              letterSpacing: 3,
              color: "#ffd58c",
              fontWeight: 700,
            }}
          >
            {item.place}{"\u3000·\u3000"}{who}
          </div>
          <div
            style={{
              fontSize: text.length > 51 ? 45 : 54,
              lineHeight: 1.43,
              maxWidth: 1570,
              fontWeight: 600,
              textAlign: "center",
              textWrap: "balance",
            }}
          >
            {text}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Beat = Interactive.create({
  Component: Exchange,
  layout: "absolute-fill",
  schema: {
    pair: {
      type: "number",
      integer: true,
      hiddenFromList: false,
      min: 0,
      max: 2,
      default: 0,
      description: "角色组合",
    },
    turn: {
      type: "number",
      integer: true,
      hiddenFromList: false,
      min: 0,
      max: 2,
      default: 0,
      description: "纸条或角色接话",
    },
  },
});
const room = (id: string) => staticFile("creator/" + id + ".mp3");
export const ResidentVisits = ({ pair }: { pair: number }) => (
  <AbsoluteFill>
    <Track name="玩家和两位街坊">
      <Beat name="写纸条" pair={pair} turn={0} from={0} durationInFrames={60} />
      <Beat
        name={visits[pair].names[0]}
        pair={pair}
        turn={1}
        from={60}
        durationInFrames={90}
      />
      <Beat
        name={visits[pair].names[1]}
        pair={pair}
        turn={2}
        from={150}
        durationInFrames={90}
      />
    </Track>
    <Track name="游戏原有的环境音">
      <Audio
        name="店里或渡口"
        src={room(["fan", "counter", "ferry"][pair])}
        from={0}
        durationInFrames={148}
        volume={(f) =>
          interpolate(f, [0, 8, 137, 147], [0, 1.13, 1.13, 0], clamp)
        }
      />
      <Audio
        name="江边"
        src={room(pair === 2 ? "ferry" : "fan")}
        from={148}
        durationInFrames={92}
        volume={(f) =>
          interpolate(f, [0, 8, 76, 91], [0, 1.05, 1.05, 0], clamp)
        }
      />
    </Track>
    <Track name="纸条递到两人手里">
      <Audio name="纸声" src={room("page")} from={1} volume={0.66} />
      <Audio name="第一位街坊" src={room("tap")} from={60} volume={0.59} />
      <Audio name="第二位街坊" src={room("tap")} from={150} volume={0.59} />
    </Track>
  </AbsoluteFill>
);
