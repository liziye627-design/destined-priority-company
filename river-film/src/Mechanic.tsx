import React from "react";
import {
  AbsoluteFill,
  CanvasImage,
  Interactive,
  Sequence,
  Track,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import {
  black,
  camera,
  clamp,
  Fade,
  full,
  gold,
  ink,
  media,
  mix,
  mono,
  paper,
  pen,
  play,
  progress,
  red,
  sans,
  song,
  Talk,
  Marker,
} from "./Film";
import { PhotoPaper, Seal } from "./Print";
import data from "../public/agent/live.json";
import trace from "../public/play/fan-trace.json";

const agent = (path: string) => staticFile("agent/" + path);

// All input states were photographed in the actual game after each keystroke.
// Timing omits the local model's processing pauses and the player's reading time.
const Note: React.FC<{ duo: boolean }> = ({ duo }) => {
  const f = useCurrentFrame();
  const text = duo ? data.topic : data.question;
  const i = Math.min([...text].length - 1, Math.max(0, Math.floor((f - 12) / 3)));
  const shot = !duo && f < 11 ? "hello" : (duo ? "topic-" : "note-") + String(i).padStart(2, "0");
  const path = duo
    ? camera(f, [
        [0, 1.05, 0.5, 0.465],
        [59, 1.77, 0.5, 0.413],
        [100, 1.83, 0.5, 0.412],
      ])
    : camera(f, [
        [0, 1.04, 0.5, 0.48],
        [55, 1.56, 0.673, 0.455],
        [99, 1.62, 0.694, 0.457],
      ]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CanvasImage src={agent(shot + ".jpg")} style={{ ...full, transformOrigin: "0 0", transform: path }} />
      <Fade top={222} bottom={388} />
      <div
        style={{
          position: "absolute",
          top: 60,
          left: 78,
          display: "flex",
          alignItems: "center",
          gap: 25,
          textShadow: "0 3px 9px #000a",
        }}
      >
        <span style={{ font: "600 33px " + sans, letterSpacing: 3, color: gold }}>
          {duo ? "双人对话" : "本机实录"}
        </span>
        <span style={{ height: 30, borderLeft: "2px solid #fff8" }} />
        <span style={{ font: "700 40px " + song, letterSpacing: 3 }}>
          {duo ? "给他们递个话头" : "模型结合人设、地点和记忆回话"}
        </span>
      </div>
    </AbsoluteFill>
  );
};
const Writing = Interactive.create({
  Component: Note,
  layout: "absolute-fill",
  schema: { duo: { type: "boolean", default: false } },
});

const AnswerInner = () => {
  const f = useCurrentFrame();
  const arrive = progress(f, 11, 27);
  const strike = progress(f, 33, 47);
  return (
    <AbsoluteFill>
      <CanvasImage
        src={agent("response.jpg")}
        style={{
          ...full,
          transform: camera(f, [
            [0, 1.01],
            [44, 1.1, 0.463, 0.466],
            [114, 1.16, 0.456, 0.437],
          ]),
          transformOrigin: "0 0",
        }}
      />
      <AbsoluteFill
        style={{
          background: "linear-gradient(95deg,transparent 25%,#19140828 43%,#20170982 95%)",
          opacity: arrive,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 131,
          top: 264,
          width: 926,
          height: 487,
          color: ink,
          transformOrigin: "60% 80%",
          opacity: arrive,
          transform: "translateY(" + (1 - arrive) * 150 + "px) rotate(" + (-1.6 + (1 - arrive) * 7) + "deg)",
          background:
            "repeating-linear-gradient(0deg,#b5a7783d 0px,#b5a7783d 1px,transparent 2px,transparent 51px),linear-gradient(131deg,#fffcf1,#fcf1d8)",
          boxShadow: "0 14px 32px #090e0f90",
          padding: "58px 66px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -23,
            left: 315,
            width: 277,
            height: 55,
            transform: "rotate(3deg)",
            background:
              "repeating-linear-gradient(40deg,#eaa880de 0px,#eaa880de 9px,#f9c795de 9px,#f9c795de 18px)",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 23,
            color: red,
            font: "650 34px " + sans,
            letterSpacing: 3,
          }}
        >
          <span>陈屿</span>
          <span style={{ borderLeft: "2px solid #b08169", paddingLeft: 23 }}>收到纸条后，害羞了</span>
        </div>
        <div style={{ font: "700 63px " + song, marginTop: 32, letterSpacing: 5 }}>越擦越亮的镜头</div>
        <svg viewBox="0 0 497 24" width="497" style={{ position: "absolute", top: 208, left: 55 }}>
          <path
            d="M 11 15 Q 282 4 481 9"
            fill="none"
            stroke="#a5442b"
            strokeWidth="5"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - strike}
          />
        </svg>
        <div style={{ marginTop: 39, font: "700 45px/1.52 " + pen, opacity: progress(f, 21, 36) }}>
          每次提起「明天」或「离城」，
          <br />
          陈屿就会低头擦镜头。
        </div>
        <div style={{ position: "absolute", right: 55, bottom: 49, opacity: strike }}>
          <Seal chars="心事入档" tilt={9} size={98} scale={1.36 - 0.36 * strike} />
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 38,
            left: 66,
            font: "600 28px " + sans,
            letterSpacing: 3,
            color: "#91543e",
          }}
        >
          心事线索 {data.before.intelCount} → {data.after.intelCount}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const Answer = Interactive.create({ Component: AnswerInner, layout: "absolute-fill", schema: {} });

// The second resident receives the first resident's actual line. Keep both
// portraits and the game's speaking / listening poses in one continuous eyeline.
const ExchangeInner = () => {
  const f = useCurrentFrame();
  const lin = f >= 116;
  const t = lin ? f - 116 : f;
  const enter = progress(t, 0, 11);
  const key = "旧胶片";
  const mark = progress(t, lin ? 12 : 54, lin ? 30 : 74);
  return (
    <AbsoluteFill>
      <CanvasImage
        src={agent(lin ? "lin.jpg" : "chen.jpg")}
        style={{
          ...full,
          transformOrigin: "0 0",
          transform: camera(
            t,
            lin
              ? [
                  [0, 1.16, 0.555, 0.422],
                  [129, 1.31, 0.592, 0.387],
                ]
              : [
                  [0, 1.13, 0.46, 0.439],
                  [114, 1.27, 0.42, 0.391],
                ],
          ),
        }}
      />
      <Fade bottom={415} top={167} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 150,
          background: "linear-gradient(#180d0bfd 36%,#180d0bd9 62%,transparent)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 50,
          left: 84,
          display: "flex",
          gap: 24,
          alignItems: "center",
          font: "600 33px " + sans,
          letterSpacing: 2,
          color: gold,
        }}
      >
        <span>双人即兴</span>
        <span style={{ height: 28, borderLeft: "2px solid #fff8" }} />
        <span style={{ color: paper, font: "700 39px " + song, letterSpacing: 3 }}>
          {lin ? "林夏读过他的原话，再接下一句" : "陈屿先回答"}
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          left: lin ? 456 : 865,
          top: 370,
          opacity: enter,
          transform: "translateY(" + (1 - enter) * 34 + "px) rotate(" + (lin ? -4 : 3) + "deg)",
          width: 610,
          height: 161,
          background: "linear-gradient(123deg,#fffef5,#fee9c5)",
          boxShadow: "0 15px 25px #180f0d70",
          color: ink,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 44,
            top: 28,
            font: "700 56px/1.6 " + pen,
            letterSpacing: 2,
            whiteSpace: "nowrap",
          }}
        >
          {lin ? "你这脸红得像" : "脸直接红得像"}
          <span style={{ color: red }}>{key}</span>
        </div>
        <svg width={224} height={28} style={{ position: "absolute", top: 113, right: 19 }}>
          <path
            d="M 15 14 Q 112 8 195 12"
            fill="none"
            stroke="#c15a37"
            strokeWidth={4}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - mark}
          />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
const Exchange = Interactive.create({ Component: ExchangeInner, layout: "absolute-fill", schema: {} });

// Same input schedule, recorded twice from the workshop camera and the paper
// theatre's own canvas. The indicator uses a real simulation sample per frame.
const release = trace.frames.findIndex((r) => r.wind);
const pickup = 122;
const PlaybackInner = () => {
  const t = useCurrentFrame() + pickup;
  const row = trace.frames[t];
  const value = trace.frames[Math.min(t, release - 1)].blue ?? 0;
  const success = row.wind && row.rain && row.shared && row.holder === 1;
  return (
    <AbsoluteFill style={{ background: "#0b2022" }}>
      <CanvasImage src={media("desk.webp")} style={{ ...full, opacity: 0.18 }} />
      <div
        style={{ position: "absolute", top: 52, left: 74, display: "flex", gap: 21, alignItems: "center" }}
      >
        <span style={{ font: "600 35px " + sans, letterSpacing: 3, color: gold }}>实机判定</span>
        <span style={{ height: 28, borderLeft: "2px solid #fff8" }} />
        <span style={{ font: "700 45px " + song, letterSpacing: 3 }}>强力风扇怎样吹走蓝伞？</span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 67,
          right: 77,
          font: "500 29px " + sans,
          letterSpacing: 2,
          color: paper,
        }}
      >
        云雨工坊已开启 · 小雨
      </div>
      <div
        style={{
          position: "absolute",
          top: 154,
          left: 73,
          width: 651,
          height: 612,
          overflow: "hidden",
          boxShadow: "0 0 0 5px #fff4d1",
        }}
      >
        <Video
          src={play("fan.mp4")}
          name="蓝帽操作风扇"
          muted
          trimBefore={pickup}
          style={{ position: "absolute", width: 2480, height: 1395, left: -1726, top: -356 }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: 154,
          left: 758,
          width: 1088,
          height: 612,
          overflow: "hidden",
          boxShadow: "0 0 0 5px #fff4d1",
        }}
      >
        <Video
          src={play("stage-fan.mp4")}
          name="江岸纸幕 · 原始画布"
          muted
          trimBefore={pickup}
          style={{ ...full }}
        />
      </div>
      <div
        style={{ position: "absolute", top: 795, left: 71, display: "flex", alignItems: "center", gap: 24 }}
      >
        <div style={{ font: "700 36px " + sans, letterSpacing: 2, color: "#bcdff5", width: 307 }}>
          蓝帽 {success ? "松开回车" : row.blue === null ? "准备吹风" : "按住回车"}
        </div>
        <div
          style={{ font: "700 50px " + mono, color: success ? gold : paper, width: 133, textAlign: "right" }}
        >
          {Math.round(value * 100)}%
        </div>
        <div
          style={{
            position: "relative",
            width: 603,
            height: 23,
            borderRadius: 12,
            background: "#fff3df38",
            marginLeft: 7,
            marginRight: 24,
          }}
        >
          <div
            style={{ position: "absolute", left: "61%", width: "27%", top: 0, bottom: 0, background: gold }}
          />
          <div
            style={{
              position: "absolute",
              left: value * 100 + "%",
              width: 11,
              top: -13,
              height: 49,
              background: "#f77756",
              borderRadius: 4,
              boxShadow: "0 0 0 3px #fff3dc",
              marginLeft: -5,
            }}
          />
        </div>
        <div style={{ font: "650 35px " + sans, color: success ? gold : paper, letterSpacing: 1 }}>
          {success ? "蓝伞被吹走，两人共撑一把黄伞" : "风力到 61% 至 88% 时松手"}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const Playback = Interactive.create({ Component: PlaybackInner, layout: "absolute-fill", schema: {} });

const PostscriptInner = () => {
  const f = useCurrentFrame();
  const u = progress(f, 38, 60);
  const seal = progress(f, 125, 134);
  const line = data.postscript.result.line;
  return (
    <AbsoluteFill>
      <CanvasImage
        src={agent("postscript.jpg")}
        style={{
          ...full,
          transform: camera(f, [
            [0, 1.04, 0.5, 0.51],
            [56, 1.46, 0.5, 0.66],
          ]),
          transformOrigin: "0 0",
        }}
      />
      <AbsoluteFill style={{ opacity: u }}>
        <CanvasImage src={media("desk.webp")} style={full} />
        <AbsoluteFill style={{ background: "linear-gradient(65deg,#19180f33,#071c1bf0 74%)" }} />
        <div
          style={{
            position: "absolute",
            top: 65,
            left: 85,
            font: "600 35px " + sans,
            letterSpacing: 3,
            color: gold,
          }}
        >
          本机实录 · Apple Foundation Models
        </div>
        <PhotoPaper
          kind="actor"
          w={884}
          cx={508}
          cy={435 + (1 - u) * 164}
          tilt={-4 - (1 - u) * 4}
          caption="第 47 页 · 末班轮渡"
        />
        <div
          style={{
            position: "absolute",
            left: 1005,
            top: 173,
            width: 818,
            height: 607,
            background: "linear-gradient(150deg,#fffdf2,#fcebc5)",
            color: ink,
            transform: "rotate(1.4deg) translateY(" + (1 - u) * 128 + "px)",
            boxShadow: "0 14px 35px #0d110f90",
            padding: "58px 58px",
            boxSizing: "border-box",
          }}
        >
          <div style={{ font: "600 32px " + sans, color: red, letterSpacing: 2 }}>
            这局委托 · 合照、小雨、吹风、双人盖印
          </div>
          <div style={{ borderTop: "2px dashed #caa879", marginTop: 31 }} />
          <div style={{ font: "700 49px " + song, marginTop: 39, letterSpacing: 4 }}>林夏的附言</div>
          <div
            style={{ font: "700 46px/1.56 " + pen, letterSpacing: 2, marginTop: 24, whiteSpace: "pre-line" }}
          >
            {line.replace("陈屿，", "陈屿，\n").replace("影子，", "影子，\n").replace("画面", "画面\n")}
          </div>
          <div style={{ position: "absolute", bottom: 37, right: 45, opacity: seal }}>
            <Seal size={92} chars="晚风镇印" tilt={8} scale={1.4 - 0.4 * seal} />
          </div>
        </div>
      </AbsoluteFill>
      <Fade bottom={335} />
      <AbsoluteFill style={{ background: "#0e1d1a", opacity: progress(f, 187, 200) }} />
    </AbsoluteFill>
  );
};
const Postscript = Interactive.create({ Component: PostscriptInner, layout: "absolute-fill", schema: {} });

export const BehindTheLetter = ({ score = true }: { score?: boolean } = {}) => (
  <AbsoluteFill style={black}>
    <Track name="纸上回声 · 居民 Agent">
      <Video
        name="晚风镇 · 走进照相馆"
        from={0}
        durationInFrames={102}
        trimBefore={37}
        src={agent("arrival.mp4")}
        muted
        style={full}
      />
      <Writing name="给陈屿的纸条" from={102} durationInFrames={98} duo={false} />
      <Answer name="害羞的陈屿 · 读出心事" from={200} durationInFrames={115} />
      <Writing name="双人话题" from={315} durationInFrames={100} duo />
      <Exchange name="陈屿和林夏 · 即兴接话" from={415} durationInFrames={247} />
      <Playback name="双机位 · 风力实录" from={662} durationInFrames={188} />
      <Postscript name="将这局的事写回信里" from={850} durationInFrames={200} />
    </Track>
    <Track name="纸条和实机字幕底光">
      <Sequence name="店门" durationInFrames={102}>
        <Fade bottom={358} />
      </Sequence>
      <Sequence name="合上陈屿的档案" from={200} durationInFrames={115}>
        <Fade bottom={336} />
      </Sequence>
      <Sequence name="游戏判定" from={662} durationInFrames={188}>
        <Fade bottom={208} />
      </Sequence>
    </Track>
    <Marker name="店名" part="居民 Agent" title="拾光照相馆" from={0} durationInFrames={102} length={102} />
    <Track name="台词节选与设计旁注">
      <Talk name="敲门" from={0} durationInFrames={102} text="进照相馆，给陈屿递张纸条。" />
      <Talk
        name="纸条"
        from={102}
        durationInFrames={98}
        text="明早七点半，你最舍不得谁？"
        voice="实习生"
        spoken
      />
      <Talk
        name="回答节选"
        from={200}
        durationInFrames={115}
        text="我差点把镜头藏进袖子，你这话让我手心冒汗……"
        voice="陈屿"
        spoken
        small
      />
      <Talk
        name="实习生提议"
        from={315}
        durationInFrames={100}
        text="陈屿，放下相机，和林夏拍一张吧。"
        voice="实习生"
        spoken
      />
      <Talk
        name="陈屿先开口"
        from={415}
        durationInFrames={116}
        text="……光一照就觉得心慌，脸直接红得像旧胶片。"
        voice="陈屿"
        spoken
        small
      />
      <Talk
        name="林夏接话"
        from={531}
        durationInFrames={66}
        text="陈屿你这脸红得像旧胶片……"
        voice="林夏"
        spoken
      />
      <Talk
        name="林夏说漏了"
        from={597}
        durationInFrames={65}
        text="……心跳反而快得像未完成的速写。"
        voice="林夏"
        spoken
      />
      <Talk name="玩家操作" from={662} durationInFrames={92} text="风扇开多大，看蓝帽什么时候松手。" />
      <Talk name="规则反馈" from={754} durationInFrames={96} text="风力停在 73%，游戏记下了林夏在撑伞。" />
      <Talk
        name="回信"
        from={850}
        durationInFrames={95}
        text="模型根据这一单的经历，写下林夏的附言。"
        small
      />
      <Talk
        name="林夏附言节选"
        from={945}
        durationInFrames={96}
        text="……阁楼里的合照和吹风的画面我都记得。"
        voice="林夏"
        spoken
        small
      />
    </Track>
    {score && <Track name="三封心愿">
      <Audio
        name="间奏"
        src={mix("score")}
        trimBefore={1080}
        from={0}
        durationInFrames={1050}
        volume={(f) => interpolate(f, [0, 8, 200, 720, 988, 1048], [0, 0.97, 1, 0.85, 0.82, 0], clamp)}
      />
    </Track>}
    <Track name="脚步与纸条">
      <Audio name="灯火" src={mix("feet")} from={2} durationInFrames={43} volume={0.72} />
      <Audio name="店门" src={mix("bell")} from={60} durationInFrames={85} volume={0.65} />
      <Audio name="写纸条" src={mix("type")} from={117} durationInFrames={43} volume={0.68} />
      <Audio name="递给他" src={mix("tap")} from={193} durationInFrames={6} />
      <Audio name="新线索" src={mix("page")} from={211} durationInFrames={13} />
      <Audio name="线索解锁" src={mix("spark")} from={232} durationInFrames={17} volume={0.75} />
      <Audio name="递话头" src={mix("type")} from={328} durationInFrames={49} volume={0.65} />
      <Audio name="递过去" src={mix("tap")} from={408} durationInFrames={6} />
      <Audio name="摄影师" src={mix("page")} from={415} durationInFrames={13} volume={0.9} />
      <Audio name="画家" src={mix("page")} from={531} durationInFrames={13} volume={0.9} />
      <Audio name="跳回阁楼" src={mix("rush")} from={657} durationInFrames={17} />
    </Track>
    <Track name="强力风扇和渡口">
      <Audio
        name="江面的雨"
        src={mix("rain")}
        from={662}
        durationInFrames={206}
        volume={(f) => interpolate(f, [0, 15, 178, 205], [0, 0.89, 0.71, 0], clamp)}
      />
      <Audio
        name="扇叶加速"
        src={mix("fan")}
        from={681}
        durationInFrames={123}
        volume={(f) => interpolate(f, [0, 29, 58, 122], [0, 1, 0.95, 0], clamp)}
      />
      <Audio name="松手" src={mix("latch")} from={710} durationInFrames={9} />
      <Audio name="蓝伞翻起" src={mix("parasol")} from={713} durationInFrames={61} />
      <Audio name="回信落桌" src={mix("page")} from={850} durationInFrames={13} />
      <Audio
        name="末班船"
        src={mix("boat")}
        from={879}
        durationInFrames={142}
        volume={(f) => interpolate(f, [0, 22, 81, 141], [0, 0.52, 0.34, 0], clamp)}
      />
      <Audio name="镇印" src={mix("stamp")} from={978} durationInFrames={40} volume={0.65} />
    </Track>
  </AbsoluteFill>
);
