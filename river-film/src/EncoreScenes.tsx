import type { Caption } from "@remotion/captions";
import { Audio, Video } from "@remotion/media";
import {
  AbsoluteFill,
  CanvasImage,
  Easing,
  Interactive,
  Track,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { StoryDemo } from "./Story";
import { BehindTheLetter } from "./Mechanic";
import {
  Fade,
  Flash,
  Marker,
  Take,
  Talk,
  black,
  clamp,
  full,
  media,
  mix,
  song,
  sans,
  gold,
} from "./Film";
import cues from "./encore-cues.json";

// Retain live game framing, input callouts and frame-accurate foley from the
// original composition. Each insert has its own timebase and its own sound.
export const Play = Interactive.create({
  Component: () => <StoryDemo actionsOnly />,
  layout: "absolute-fill",
  schema: {},
});
export const Picture = Interactive.create({
  Component: () => <StoryDemo actionsOnly captioned={false} />,
  layout: "absolute-fill",
  schema: {},
});
export const Letters = Interactive.create({
  Component: () => <BehindTheLetter score={false} />,
  layout: "absolute-fill",
  schema: {},
});

type Spoken = Caption & { voice: string };
const Captions = ({ captions }: { captions: Spoken[] }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const now = (1000 * f) / fps;
  const line = captions.find((c) => now >= c.startMs && now < c.endMs);
  if (!line) return null;
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 82,
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 23,
          alignItems: "center",
          textShadow: "0 2px 10px #070b18,0 1px 2px #040811",
          opacity: interpolate(now - line.startMs, [0, 82], [0.62, 1], clamp),
        }}
      >
        <span
          style={{
            fontFamily: sans,
            fontSize: 34,
            color: gold,
            fontWeight: 650,
            letterSpacing: 3,
            borderRight: "2px solid #ffdfad99",
            paddingRight: 21,
          }}
        >
          {line.voice}
        </span>
        <span
          style={{
            fontFamily: song,
            fontSize: 57,
            fontWeight: 900,
            color: "#fff6d8",
            letterSpacing: 3,
            lineHeight: 1.3,
          }}
        >
          {line.text}
        </span>
      </div>
    </AbsoluteFill>
  );
};
const PrintLines = Interactive.create({
  Component: Captions,
  layout: "absolute-fill",
  schema: { ...Interactive.captionsSchema },
});

// The final live pass is at scale 1.54, centered on (0.513, 0.464).
// The aperture of the loft screen is [984, 150, 350, 197] in that capture.
// Place the first 15/18 frames of A01 inside it, easing the whole set away.
// The movie stays on its native clock. There is no still of the actors.
const Projection = ({ film }: { film: "grad" | "grad20" }) => {
  const f = useCurrentFrame();
  const u = interpolate(f, [0, film === "grad" ? 15 : 18], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.31, 0.06, 0.33, 1),
  });
  const zoom = 1.54 * Math.pow(1920 / 350 / 1.54, u);
  const w = 350 * zoom;
  const x = (1 - u) * (960 + (984 - 1920 * 0.513) * 1.54);
  const y = (1 - u) * (540 + (150 - 1080 * 0.464) * 1.54);
  const shutter = f - (film === "grad" ? 433 : 576);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#24232b" }}>
      {u < 1 && (
        <AbsoluteFill
          style={{
            width: 1920,
            height: 1080,
            scale: zoom,
            transformOrigin: "0 0",
            left: x - 984 * zoom,
            top: y - 150 * zoom,
          }}
        >
          <CanvasImage
            name="最后一帧的愿望阁"
            src={media("encore/gate.png")}
            style={full}
          />
          <AbsoluteFill style={{ background: "#171735", opacity: 0.45 * u }} />
        </AbsoluteFill>
      )}
      <AbsoluteFill
        style={{
          width: w,
          height: (w * 9) / 16,
          left: x,
          top: y,
          overflow: "hidden",
          opacity: interpolate(f, [0, 3], [0.13, 1], clamp),
        }}
      >
        <Video
          name="江边台阶的六句对话"
          muted
          src={media("encore/" + film + ".mp4")}
          style={{
            width: 1920,
            height: 1080,
            scale: w / 1920,
            transformOrigin: "0 0",
          }}
          objectFit="cover"
        />
      </AbsoluteFill>
      {shutter >= 0 && shutter <= 10 && (
        <AbsoluteFill>
          <CanvasImage
            name="林夏伸出的手"
            src={media("encore/hand.png")}
            style={full}
            fit="cover"
          />
          <CanvasImage
            name="晨光里的桥"
            src={media("encore/river.png")}
            style={{
              ...full,
              opacity: interpolate(shutter, [0, 10], [0, 1], clamp),
            }}
            fit="cover"
          />
          <AbsoluteFill
            style={{
              backgroundColor: "#fff3de",
              opacity: interpolate(shutter, [0, 5, 10], [0, 0.27, 0], clamp),
            }}
          />
        </AbsoluteFill>
      )}
      <AbsoluteFill
        style={{ opacity: interpolate(f, [0, 16], [1, 0.82], clamp) }}
      >
        <Fade bottom={325} />
      </AbsoluteFill>
      <PrintLines name="差一点 · 逐句原话" captions={cues[film]} />
      <Marker
        name="时间和地点"
        part="毕业那天 · 17:40"
        title="江边台阶"
        from={19}
        durationInFrames={76}
        length={76}
      />
      <Audio
        name="差一点 · 完整同期声"
        src={media("encore/" + film + ".mp4")}
        volume={1.08}
      />
    </AbsoluteFill>
  );
};
export const Graduation = Interactive.create({
  Component: Projection,
  layout: "absolute-fill",
  schema: {
    film: {
      type: "enum",
      default: "grad",
      description: "差一点原声版本",
      variants: { grad: {}, grad20: {} },
    },
  },
});

const wishNames = {
  mirror: ["油纸伞", "林夏的心愿"],
  flower: ["白山茶", "阿棠的心愿"],
  moon: ["月亮", "许知的心愿"],
};
type WishKey = keyof typeof wishNames;
const WishScene = ({ film }: { film: WishKey }) => {
  const f = useCurrentFrame();
  const [part, title] = wishNames[film];
  const end = film === "mirror" ? 600 : 360;
  return (
    <AbsoluteFill style={black}>
      <Video
        name="留声机原片"
        muted
        src={media("encore/" + film + ".mp4")}
        style={full}
        objectFit="cover"
      />
      <Audio
        name="心愿完整独白与环境音"
        src={media("encore/" + film + ".mp4")}
        volume={0.92}
      />
      <AbsoluteFill
        style={{
          opacity: interpolate(
            f,
            [0, 10, end - 12, end - 1],
            [0.75, 0.87, 0.87, 0.71],
            clamp,
          ),
        }}
      >
        <Fade bottom={310} />
      </AbsoluteFill>
      <Marker
        name="委托人"
        part={part}
        title={title}
        from={0}
        durationInFrames={91}
        length={91}
      />
      <PrintLines name="三封心愿的原声字幕" captions={cues[film]} />
    </AbsoluteFill>
  );
};
export const Wish = Interactive.create({
  Component: WishScene,
  layout: "absolute-fill",
  schema: {
    film: {
      type: "enum",
      default: "mirror",
      description: "心愿",
      variants: { mirror: {}, flower: {}, moon: {} },
    },
  },
});

const extraGain = {
  slip: 1.16,
  needle: 1.26,
  station: 1.67,
  hands: 1.02,
  lights: 1.92,
};
const ExtraScene = ({ film }: { film: keyof typeof extraGain }) => (
  <AbsoluteFill style={black}>
    <Video
      name="剧场原画面"
      muted
      src={media("encore/" + film + ".mp4")}
      objectFit="cover"
      style={full}
    />
    <Audio
      name="剧场环境声"
      src={media("encore/" + film + ".mp4")}
      volume={extraGain[film]}
    />
  </AbsoluteFill>
);
export const Reel = Interactive.create({
  Component: ExtraScene,
  layout: "absolute-fill",
  schema: {
    film: {
      type: "enum",
      default: "needle",
      description: "剧场片段",
      variants: { slip: {}, needle: {}, station: {}, hands: {}, lights: {} },
    },
  },
});

const StationScene = () => (
  <AbsoluteFill style={black}>
    <Reel
      name="清晨的两个口袋"
      film="station"
      from={0}
      durationInFrames={360}
    />
    <Marker
      name="岔路说明"
      part="另一种结果"
      title="错过末班船"
      length={133}
      from={0}
      durationInFrames={133}
    />
    <Fade bottom={277} />
    <Track name="车窗内外">
      <Talk
        name="迟到的信"
        from={8}
        durationInFrames={108}
        text="要是没赶上船，照片会在清晨送到车站。"
      />
      <Talk
        name="指一指"
        from={121}
        durationInFrames={87}
        text="林夏指了指他的口袋。"
      />
      <Talk
        name="两张"
        from={224}
        durationInFrames={99}
        text="两张照片，一人一张。"
      />
    </Track>
  </AbsoluteFill>
);
export const Station = Interactive.create({
  Component: StationScene,
  layout: "absolute-fill",
  schema: {},
});

const HandScene = () => (
  <AbsoluteFill style={black}>
    <Reel name="差不多这么大" film="hands" from={0} durationInFrames={450} />
    <Marker
      name="第二章"
      part="互动剧场 · 第二章"
      title="差不多这么大"
      from={0}
      length={102}
      durationInFrames={102}
    />
    <Fade bottom={282} />
    <Track name="从江边到面馆">
      <Talk
        name="描图"
        from={21}
        durationInFrames={112}
        text="电话那头，林夏沿着自己的手描了一圈。"
      />
      <Talk
        name="等信"
        from={139}
        durationInFrames={77}
        text="几天后，陈屿收到了这张纸。"
      />
      <Talk
        name="想起江边"
        from={222}
        durationInFrames={65}
        voice="林夏"
        spoken
        text="陈屿，往左一点。嗯，别动。"
      />
      <Talk
        name="指缝"
        from={334}
        durationInFrames={104}
        text="她的小指，刚好从他的指缝里露出来。"
      />
    </Track>
  </AbsoluteFill>
);
export const Hands = Interactive.create({
  Component: HandScene,
  layout: "absolute-fill",
  schema: {},
});

// Two controlled, warm flashes. One agrees with the camera shutter, the
// other bridges the amber record groove and the first sunset reflection.
export const Shutter = Interactive.create({
  Component: () => (
    <AbsoluteFill>
      <Flash name="快门余光" soft from={2} durationInFrames={15} />
      <Audio
        name="同学按下快门"
        src={mix("snap")}
        volume={0.57}
        from={0}
        durationInFrames={19}
      />
    </AbsoluteFill>
  ),
  layout: "absolute-fill",
  schema: {},
});

export const ShortStart = Interactive.create({
  Component: () => (
    <AbsoluteFill style={black}>
      <Play name="工牌照 · 只拍到半只袖子" from={0} durationInFrames={315} />
      <Picture
        name="心愿球、笔尖和抛接"
        from={315}
        trimBefore={405}
        durationInFrames={242}
      />
      <Track name="一把键盘上的两人">
        <Talk
          name="同屏"
          from={315}
          durationInFrames={99}
          text="我是红帽，蓝帽和我共用一把键盘。"
          keys="r/WASD/移动|b/方向键/移动"
        />
        <Talk
          name="们"
          from={414}
          durationInFrames={69}
          text="看，她又添了一个「们」。"
        />
        <Talk
          name="传球"
          from={483}
          durationInFrames={74}
          text="林夏明早就走了。接住！"
          keys="r/Q/抛出心愿/41|b/回车/放进留声机/70"
        />
      </Track>
      <Audio
        name="翻到第一封心愿"
        src={mix("page")}
        from={311}
        durationInFrames={13}
      />
    </AbsoluteFill>
  ),
  layout: "absolute-fill",
  schema: {},
});

const MailScene = () => (
  <AbsoluteFill style={black}>
    <Track name="一人熬蜡，一人取纸">
      <Picture
        name="分开取材料"
        trimBefore={1739}
        from={0}
        durationInFrames={148}
      />
      <Picture
        name="同心印"
        trimBefore={1893}
        from={148}
        durationInFrames={70}
      />
      <Take
        name="寄信"
        file="mail.mp4"
        offset={2}
        from={218}
        durationInFrames={26}
        path={[
          [0, 1.27, 0.527, 0.6],
          [25, 1.4, 0.54, 0.53],
        ]}
      />
      <Take
        name="第一张合照"
        file="reply1.jpg"
        from={244}
        durationInFrames={84}
        path={[
          [0, 1.13, 0.5, 0.47],
          [80, 1.82, 0.5, 0.355],
        ]}
      />
    </Track>
    <AbsoluteFill from={218} durationInFrames={110}>
      <Fade bottom={298} />
    </AbsoluteFill>
    <Track name="寄信和回信">
      <Talk
        name="分头"
        from={0}
        durationInFrames={81}
        text="我熬蜡，你取纸。"
        keys="r/1/熬蜡|b/2/取纸"
      />
      <Talk
        name="快跑"
        from={81}
        durationInFrames={67}
        text="火漆九秒就凉，快来！"
      />
      <Talk
        name="合力落印"
        from={148}
        durationInFrames={96}
        text="一起盖印，赶上末班船！"
        keys="n/空格/落印/28|n/点摇柄/寄出/70"
      />
      <Talk
        name="回信"
        from={244}
        durationInFrames={84}
        voice="林夏回信"
        spoken
        text="这回，照片里有我们两个。"
      />
    </Track>
    <Audio name="纸的脆响" src={mix("page")} from={241} durationInFrames={13} />
  </AbsoluteFill>
);
export const Mail = Interactive.create({
  Component: MailScene,
  layout: "absolute-fill",
  schema: {},
});

export const Breakfast = Interactive.create({
  Component: () => (
    <AbsoluteFill style={black}>
      <Track name="隔着两座城">
        <Take
          name="早餐被退回来了"
          file="invitation.jpg"
          from={0}
          durationInFrames={89}
          path={[
            [0, 1.075, 0.52, 0.45],
            [88, 1.39, 0.58, 0.43],
          ]}
        />
        <Take
          name="两张桌子"
          file="breakfast.mp4"
          from={89}
          durationInFrames={143}
          path={[
            [0, 1.08, 0.49, 0.47],
            [70, 1.24, 0.415, 0.478],
            [119, 1.49, 0.34, 0.481],
            [141, 1.61, 0.31, 0.486],
          ]}
        />
      </Track>
      <Fade bottom={306} />
      <Track name="早餐合印">
        <Talk
          name="异地"
          from={0}
          durationInFrames={89}
          text="陈屿寄来的早餐照里，又只有面。"
        />
        <Talk
          name="分工"
          from={89}
          durationInFrames={92}
          text="我拍陈屿，你挑林夏的画。"
          keys="r/D › E/夹住照片/48|b/→ › 回车/夹住画/89"
        />
        <Talk
          name="碰杯"
          from={181}
          durationInFrames={51}
          text="隔着两座城，干杯！"
        />
      </Track>
      <Audio
        name="面馆"
        src={mix("counter")}
        from={0}
        durationInFrames={232}
        volume={0.59}
      />
      <Audio
        name="碰瓶"
        src={mix("clink")}
        from={200}
        durationInFrames={29}
        volume={1.17}
      />
      <Audio
        name="夹住照片"
        src={mix("latch")}
        from={137}
        durationInFrames={9}
      />
      <Audio name="夹住画" src={mix("latch")} from={178} durationInFrames={9} />
    </AbsoluteFill>
  ),
  layout: "absolute-fill",
  schema: {},
});

export const Sewing = Interactive.create({
  Component: () => (
    <AbsoluteFill style={black}>
      <Take
        name="绣框和踏板"
        file="tailor.mp4"
        from={0}
        offset={6}
        durationInFrames={126}
        path={[
          [0, 1.09, 0.458, 0.48],
          [56, 1.23, 0.416, 0.456],
          [125, 1.52, 0.31, 0.465],
        ]}
      />
      <Fade bottom={337} />
      <Talk
        name="缝花"
        text="这回，轮到阿棠把花缝在妈妈的鞋上。"
        from={0}
        durationInFrames={126}
        keys="r/A D/转绣框|b/回车/踩踏板"
      />
      <Audio
        name="机器"
        src={mix("fan")}
        volume={0.37}
        durationInFrames={126}
      />
      <Audio name="第一针" src={mix("metal")} from={16} volume={0.61} />
      <Audio name="第二针" src={mix("metal")} from={42} volume={0.61} />
      <Audio name="第三针" src={mix("metal")} from={68} volume={0.61} />
      <Audio name="第四针" src={mix("metal")} from={87} volume={0.61} />
      <Audio name="第五针" src={mix("metal")} from={113} volume={0.61} />
    </AbsoluteFill>
  ),
  layout: "absolute-fill",
  schema: {},
});

export const Walk = Interactive.create({
  Component: () => (
    <AbsoluteFill style={black}>
      <Track name="灯光与打包">
        <Take
          name="点亮台阶"
          file="job3.mp4"
          offset={8}
          from={0}
          durationInFrames={95}
          path={[
            [0, 1.12, 0.46, 0.48],
            [94, 1.42, 0.37, 0.47],
          ]}
        />
        <Take
          name="听周野说"
          file="answer.jpg"
          from={95}
          durationInFrames={66}
          path={[
            [0, 1.06],
            [65, 1.25, 0.55, 0.47],
          ]}
        />
        <Take
          name="画回家路"
          file="supper.mp4"
          offset={30}
          from={161}
          durationInFrames={97}
          path={[
            [0, 1.16, 0.43, 0.46],
            [96, 1.49, 0.34, 0.45],
          ]}
        />
      </Track>
      <Fade bottom={323} />
      <Track name="渡口">
        <Talk
          name="点灯"
          from={0}
          durationInFrames={95}
          text="给许知照亮缺了一角的台阶。"
          keys="r/D/调灯|b/←/试走台阶"
        />
        <Talk
          name="想自己走"
          from={95}
          durationInFrames={66}
          spoken
          voice="周野"
          text="我想自己走走。"
        />
        <Talk
          name="地图"
          from={161}
          durationInFrames={97}
          text="那就把夜宵打包，画一条回家的路。"
        />
      </Track>
      <Audio
        name="船"
        src={mix("ferry")}
        volume={0.52}
        durationInFrames={258}
      />
      <Audio name="开灯" src={mix("latch")} from={40} />
      <Audio name="盒盖" src={mix("page")} from={175} />
      <Audio name="路线" src={mix("tap")} from={214} />
      <Audio name="路标" src={mix("tap")} from={231} />
      <Audio name="家" src={mix("tap")} from={249} />
    </AbsoluteFill>
  ),
  layout: "absolute-fill",
  schema: {},
});

export const Curtain = Interactive.create({
  Component: () => (
    <AbsoluteFill style={black}>
      <Track name="最后一班">
        <Picture
          name="街坊们回到愿望阁"
          trimBefore={3600}
          from={0}
          durationInFrames={66}
        />
        <Play
          name="两个人都在，快门才会按下"
          trimBefore={3777}
          from={66}
          durationInFrames={302}
        />
        <Play
          name="有空常来"
          trimBefore={4094}
          from={368}
          durationInFrames={226}
        />
      </Track>
      <Talk
        name="搭档"
        from={0}
        durationInFrames={66}
        text="陈屿带着脚架回来了。"
      />
    </AbsoluteFill>
  ),
  layout: "absolute-fill",
  schema: {},
});
