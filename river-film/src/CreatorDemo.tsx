import React from "react";
import {
  AbsoluteFill,
  CanvasImage,
  Easing,
  Interactive,
  interpolate,
  staticFile,
  Track,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import type { Caption } from "@remotion/captions";
import { Take, Flash, black, full, sans, song, clamp } from "./Film";
import { CreatorSound } from "./CreatorSound";

// The timebase is the game's original 30 fps capture. The two characters' local
// responses are screenshots of public/agent/live.json, not newly written dialogue.
type CardProps = {
  where: string;
  line: string;
  quote?: boolean;
  final?: boolean;
};
const Readout: React.FC<CardProps> = ({
  where,
  line,
  quote = false,
  final = false,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: final ? 89 : 72,
        background: quote
          ? "linear-gradient(transparent 70%,rgba(17,12,30,.76))"
          : "linear-gradient(transparent 64%,rgba(16,12,31,.28) 73%,rgba(16,12,31,.91) 93%,rgba(16,12,31,.97))",
      }}
    >
      <div
        style={{
          color: "#fff9eb",
          textAlign: "center",
          textShadow: "0 2px 12px #120e19bd",
          opacity: interpolate(f, [0, 5], [0.55, 1], clamp),
          translate: interpolate(f, [0, 8], ["0px 9px", "0px 0px"], {
            ...clamp,
            easing: Easing.bezier(0.2, 0.69, 0.15, 1),
          }),
        }}
      >
        {where ? (
          <div
            style={{
              fontFamily: sans,
              color: "#ffda8d",
              fontWeight: 650,
              letterSpacing: quote ? 5 : 3,
              fontSize: quote ? 30 : 33,
              marginBottom: quote ? 9 : 14,
            }}
          >
            {where}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: final || quote ? song : sans,
            fontSize: final ? 74 : quote ? 56 : 55,
            fontWeight: final || quote ? 900 : 650,
            letterSpacing: final ? 5 : 2,
            lineHeight: 1.14,
            whiteSpace: "nowrap",
          }}
        >
          {line}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const Line = Interactive.create({
  Component: Readout,
  layout: "absolute-fill",
  schema: {
    where: { type: "string", default: "", description: "玩法或地点" },
    line: { type: "string", default: "", description: "画面说明" },
    quote: { type: "boolean", default: false, description: "角色原话" },
    final: { type: "boolean", default: false, description: "片尾字号" },
  },
});

const WishInner: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const f = useCurrentFrame(),
    { fps } = useVideoConfig();
  const time = (f * 1000) / fps;
  const text = captions.find((c) => time >= c.startMs && time < c.endMs)?.text;
  return text ? <Readout where="林夏" quote line={text} /> : null;
};
const WishLines = Interactive.create({
  Component: WishInner,
  layout: "absolute-fill",
  schema: { ...Interactive.captionsSchema },
});
const LetterInner = () => (
  <>
    <Video
      name="第一颗心愿球的原片"
      src={staticFile("media/lin.mp4")}
      style={full}
      objectFit="fill"
      muted
    />
    <Audio
      name="林夏原声与江面环境声"
      src={staticFile("media/lin.mp4")}
      volume={0.94}
    />
    <WishLines
      name="林夏的原片字幕"
      captions={[
        {
          text: "他总是说，落日很好看。",
          startMs: 0,
          endMs: 5540,
          timestampMs: null,
          confidence: null,
        },
        {
          text: "可我翻遍了四年的照片，才发现，",
          startMs: 5620,
          endMs: 9100,
          timestampMs: null,
          confidence: null,
        },
        {
          text: "我们好像没有一张合照。",
          startMs: 9180,
          endMs: 13060,
          timestampMs: null,
          confidence: null,
        },
        {
          text: "他一直在拍我。",
          startMs: 13140,
          endMs: 16080,
          timestampMs: null,
          confidence: null,
        },
        {
          text: "而我，也一直在画他。",
          startMs: 16160,
          endMs: 19980,
          timestampMs: null,
          confidence: null,
        },
      ]}
    />
  </>
);
export const FirstLetter = Interactive.create({
  Component: LetterInner,
  layout: "absolute-fill",
  schema: {},
});

const RoomInner: React.FC<{ shot: "type" | "chen" | "lin" }> = ({ shot }) => {
  const f = useCurrentFrame();
  const typing = shot === "type";
  const frame = typing
    ? "topic-" +
      String(Math.max(0, Math.min(15, Math.floor((f - 6) / 3.6)))).padStart(
        2,
        "0",
      )
    : shot;
  const actor = shot === "chen" ? "陈屿" : "林夏";
  return (
    <AbsoluteFill style={{ background: "#1e172b", overflow: "hidden" }}>
      <CanvasImage
        name="照相馆双人对话实录"
        src={staticFile("agent/" + frame + ".jpg")}
        width={1920}
        height={1080}
        style={{
          ...full,
          transformOrigin: typing
            ? "50% 40%"
            : shot === "chen"
              ? "15% 24%"
              : "85% 24%",
          scale: typing
            ? interpolate(f, [0, 68], [1, 1.66], {
                ...clamp,
                easing: Easing.bezier(0.36, 0.05, 0.18, 0.95),
              })
            : interpolate(f, [0, 107], [1.055, 1.114], clamp),
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(transparent 52%,#191326fc 69%,#191326 78%)",
          alignItems: "center",
          justifyContent: "flex-end",
          paddingBottom: 105,
        }}
      >
        <div
          style={{
            fontFamily: sans,
            color: "#ffda8d",
            fontSize: 34,
            fontWeight: 650,
            letterSpacing: 3,
            marginBottom: 21,
          }}
        >
          {typing
            ? "照相馆的纸条　 本机 AI 对话实录"
            : actor + "　 本机 AI 对话节选"}
        </div>
        <div
          style={{
            fontFamily: song,
            color: "#fff6dc",
            fontWeight: 850,
            fontSize: 55,
            lineHeight: 1.48,
            letterSpacing: 1,
            textAlign: "center",
            whiteSpace: "pre-line",
          }}
        >
          {typing
            ? "陈屿，放下相机，和林夏拍一张吧。"
            : shot === "chen"
              ? "……光一照就觉得心慌，脸直接红得像旧胶片。"
              : "陈屿你这脸红得像旧胶片，可我看着你笨拙的动作，\n心跳反而快得像未完成的速写。"}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Reply = Interactive.create({
  Component: RoomInner,
  layout: "absolute-fill",
  schema: {
    shot: {
      type: "enum",
      default: "type",
      description: "纸条或回答",
      variants: { type: {}, chen: {}, lin: {} },
    },
  },
});

export const CreatorDemo = () => (
  <AbsoluteFill style={black}>
    <Track name="从心愿球到合照，游戏实录">
      <Take
        name="心愿扭蛋机出球"
        file="draw.mp4"
        from={0}
        durationInFrames={126}
        offset={42}
      />
      <Take
        name="林夏的委托"
        file="capsule.jpg"
        from={126}
        durationInFrames={61}
        path={[
          [0, 1],
          [60, 1.025, 0.5, 0.5],
        ]}
      />
      <Take
        name="把心愿传给搭档"
        file="pass.mp4"
        from={187}
        durationInFrames={74}
        path={[
          [0, 1.24, 0.4, 0.43],
          [42, 1.36, 0.418, 0.44],
          [73, 1.48, 0.506, 0.45],
        ]}
      />
      <Take
        name="两个人调好留声机"
        file="tune.mp4"
        from={261}
        durationInFrames={159}
        path={[
          [0, 1.18, 0.405, 0.43],
          [60, 1.24, 0.46, 0.44],
          [105, 1.8, 0.5, 0.421],
          [157, 1.97, 0.509, 0.43],
        ]}
      />
      <FirstLetter
        name="油纸伞心愿完整演出《镜头之外》"
        from={420}
        durationInFrames={600}
      />
      <Take
        name="找不到两人合照"
        file="group.jpg"
        from={1020}
        durationInFrames={54}
        path={[
          [0, 1.07],
          [53, 1.17, 0.471, 0.49],
        ]}
      />
      <Take
        name="先试一次，大合影"
        file="miss.jpg"
        from={1074}
        durationInFrames={54}
        path={[
          [0, 1.17, 0.471, 0.49],
          [53, 1.3, 0.48, 0.49],
        ]}
      />
      <Take
        name="蓝帽向右移一个机位"
        file="reflection.jpg"
        from={1128}
        durationInFrames={52}
        path={[
          [0, 1.3, 0.48, 0.49],
          [51, 1.42, 0.394, 0.49],
        ]}
      />
      <Take
        name="两个人都确认，拍下玻璃倒影"
        file="locked.jpg"
        from={1180}
        durationInFrames={50}
        path={[
          [0, 1.42, 0.394, 0.49],
          [49, 1.8, 0.315, 0.498],
        ]}
      />
      <Take
        name="红帽在云雨工坊接水"
        file="fan.mp4"
        from={1230}
        durationInFrames={93}
        path={[
          [0, 1.13, 0.5, 0.466],
          [37, 1.03, 0.5, 0.485],
          [74, 1.73, 0.251, 0.48],
          [92, 1.79, 0.25, 0.48],
        ]}
      />
      <Take
        name="纸幕里两个人都撑起了伞"
        file="stage-fan.mp4"
        from={1323}
        offset={93}
        durationInFrames={60}
        path={[
          [0, 1.31, 0.5, 0.56],
          [59, 1.38, 0.5, 0.56],
        ]}
      />
      <Take
        name="蓝帽蓄风，金色区松手"
        file="fan.mp4"
        from={1383}
        durationInFrames={44}
        offset={127}
        path={[
          [0, 1.72, 0.761, 0.499],
          [35, 2.01, 0.798, 0.494],
        ]}
      />
      <Take
        name="蓝伞飞走，黄伞偏向陈屿"
        file="stage-fan.mp4"
        from={1427}
        offset={171}
        durationInFrames={133}
        path={[
          [0, 1.39, 0.62, 0.54],
          [50, 1.46, 0.572, 0.54],
          [132, 1.59, 0.507, 0.551],
        ]}
      />
      <Take
        name="一人取纸，一人熬蜡"
        file="paper.mp4"
        from={1560}
        offset={57}
        durationInFrames={182}
        path={[
          [0, 1.12, 0.5, 0.485],
          [96, 1.22, 0.484, 0.47],
          [180, 1.28, 0.51, 0.612],
        ]}
      />
      <Take
        name="封信台一起落印"
        file="seal.mp4"
        from={1742}
        durationInFrames={78}
        path={[
          [0, 1.07],
          [60, 1.15, 0.5, 0.444],
        ]}
      />
      <Take
        name="送上末班船"
        file="mail.mp4"
        from={1820}
        offset={2}
        durationInFrames={38}
        path={[[0, 1.12, 0.5, 0.45]]}
      />
      <Take
        name="新回信和合照"
        file="reply1.jpg"
        from={1858}
        durationInFrames={92}
        path={[
          [0, 1.04, 0.5, 0.48],
          [91, 1.56, 0.5, 0.39],
        ]}
      />
      <Take
        name="沿江走回面馆"
        file="town.mp4"
        from={1950}
        durationInFrames={112}
        offset={14}
        path={[
          [0, 1.025, 0.5, 0.46],
          [110, 1.16, 0.496, 0.49],
        ]}
      />
      <Take
        name="面我认识，你呢"
        file="invitation.jpg"
        from={2062}
        durationInFrames={96}
        path={[
          [0, 1.07, 0.524, 0.459],
          [95, 1.39, 0.58, 0.431],
        ]}
      />
      <Take
        name="把两座城的桌沿拼在一起"
        file="breakfast.mp4"
        from={2158}
        offset={9}
        durationInFrames={152}
        path={[
          [0, 1.11, 0.492, 0.498],
          [70, 1.24, 0.419, 0.476],
          [123, 1.45, 0.332, 0.486],
          [151, 1.52, 0.328, 0.485],
        ]}
      />
      <Take
        name="为阿棠接一封白山茶"
        file="job2.mp4"
        from={2310}
        offset={12}
        durationInFrames={85}
        path={[
          [0, 1.04],
          [84, 1.13, 0.467, 0.46],
        ]}
      />
      <Take
        name="裁缝铺转绣框踩踏板"
        file="tailor.mp4"
        from={2395}
        offset={9}
        durationInFrames={145}
        path={[
          [0, 1.06],
          [68, 1.37, 0.345, 0.496],
          [142, 1.44, 0.352, 0.49],
        ]}
      />
      <Take
        name="点亮缺了一角的台阶"
        file="job3.mp4"
        from={2540}
        offset={4}
        durationInFrames={120}
        path={[
          [0, 1.06],
          [52, 1.29, 0.419, 0.47],
          [119, 1.61, 0.322, 0.45],
        ]}
      />
      <Take
        name="周野今天想自己走走"
        file="answer.jpg"
        from={2660}
        durationInFrames={90}
        path={[
          [0, 1.052],
          [88, 1.18, 0.53, 0.464],
        ]}
      />
      <Take
        name="尊重他的回答，打包夜宵"
        file="supper.mp4"
        from={2750}
        durationInFrames={130}
        offset={12}
        path={[
          [0, 1.07],
          [115, 1.22, 0.423, 0.517],
        ]}
      />
      <Video
        name="走进拾光照相馆"
        src={staticFile("agent/arrival.mp4")}
        from={2880}
        trimBefore={40}
        durationInFrames={90}
        muted
        style={full}
      />
      <Reply
        name="玩家把话题递给他们"
        shot="type"
        from={2970}
        durationInFrames={126}
      />
      <Reply
        name="陈屿想到旧胶片"
        shot="chen"
        from={3096}
        durationInFrames={117}
      />
      <Reply
        name="林夏接住旧胶片"
        shot="lin"
        from={3213}
        durationInFrames={147}
      />
      <Take
        name="写给一起值班的人"
        file="crank.mp4"
        from={3360}
        durationInFrames={90}
        path={[
          [0, 1.03],
          [88, 1.22, 0.424, 0.563],
        ]}
      />
      <Take
        name="楼下和楼上同时看见的画面"
        file="split.mp4"
        from={3450}
        durationInFrames={110}
      />
      <Take
        name="票夹固定，布环接长"
        file="string.mp4"
        from={3560}
        durationInFrames={190}
        path={[
          [0, 1.05],
          [76, 1.15, 0.49, 0.452],
          [133, 1.21, 0.482, 0.391],
          [189, 1.36, 0.5, 0.38],
        ]}
      />
      <Take
        name="入职照里只有半只袖子"
        file="after-print.jpg"
        from={3750}
        durationInFrames={90}
        path={[
          [0, 1],
          [88, 1.12, 0.562, 0.476],
        ]}
      />
      <Take
        name="街坊们回来帮忙拍照"
        file="rig.mp4"
        from={3840}
        durationInFrames={156}
        offset={7}
        path={[
          [0, 1.1, 0.5, 0.556],
          [82, 1.23, 0.495, 0.571],
          [155, 1.085, 0.5, 0.479],
        ]}
      />
      <Take
        name="红帽走出圈，倒数中断"
        file="wait.mp4"
        from={3996}
        durationInFrames={114}
        path={[[0, 1.03, 0.5, 0.481]]}
      />
      <Take
        name="重回站位，再按快门"
        file="shutter.mp4"
        from={4110}
        durationInFrames={109}
        path={[[0, 1.03, 0.5, 0.481]]}
      />
      <Take
        name="两人点头"
        file="consent.mp4"
        from={4219}
        durationInFrames={90}
      />
      <Take
        name="两个人的照片挂进阁楼"
        file="hung.mp4"
        from={4309}
        offset={9}
        durationInFrames={60}
        path={[
          [0, 1.05, 0.5, 0.45],
          [28, 1.23, 0.54, 0.393],
          [59, 1.58, 0.56, 0.34],
        ]}
      />
      <Take
        name="游戏拍下的照片"
        file="family.jpg"
        from={4369}
        durationInFrames={131}
        path={[
          [0, 1],
          [130, 1.044, 0.5, 0.49],
        ]}
      />
    </Track>
    <CreatorLines />
    <Track name="快门和印章">
      <Flash name="合照" from={1224} durationInFrames={15} />
      <Flash name="盖火漆" from={1776} durationInFrames={15} soft />
      <Flash name="留在镜头里" from={4211} durationInFrames={15} />
    </Track>
    <CreatorSound />
  </AbsoluteFill>
);
const CreatorLines = () => (
  <Track name="玩家的决定与街坊的回应">
    <Line
      name="心愿球"
      from={0}
      durationInFrames={84}
      where="愿望阁"
      line="扭开第一颗心愿球，看看谁需要帮忙。"
    />
    <Line
      name="传球"
      from={187}
      durationInFrames={74}
      where="红帽和蓝帽"
      line="我把林夏的心愿抛给你。"
    />
    <Line
      name="唱针与摇柄"
      from={261}
      durationInFrames={159}
      where="留声机"
      line="你转摇柄，我来调唱针。听听她怎么说。"
    />
    <Line
      name="大家的合照"
      from={1020}
      durationInFrames={108}
      where="取景台"
      line="试拍一张，怎么全班都来了？"
    />
    <Line
      name="只要我们俩"
      from={1128}
      durationInFrames={102}
      where="取景台"
      line="往右挪一格。玻璃里，正好就他们俩。"
    />
    <Line
      name="造雨"
      from={1230}
      durationInFrames={93}
      where="云雨工坊"
      line="红帽，下一场雨，让他们共撑一把伞。"
    />
    <Line
      name="数伞"
      from={1323}
      durationInFrames={60}
      where=""
      line="糟了，两把伞。"
    />
    <Line
      name="风扇"
      from={1383}
      durationInFrames={76}
      where="强力风扇"
      line="蓝帽，指针进金色区就松手！"
    />
    <Line
      name="伞偏三寸"
      from={1459}
      durationInFrames={101}
      where="江岸"
      line="风是我们吹的，伞是林夏自己偏的。"
    />
    <Line
      name="分工"
      from={1560}
      durationInFrames={126}
      where="末班船前"
      line="你取纸，我熬蜡。火漆凉了就得重来。"
    />
    <Line
      name="合力封信"
      from={1686}
      durationInFrames={102}
      where="封信台"
      line="快来搭把手，一起把印盖上。"
    />
    <Line
      name="那三个字"
      from={1790}
      durationInFrames={68}
      where=""
      line="这一封，赶上了末班船。"
    />
    <Line
      name="回信"
      from={1858}
      durationInFrames={92}
      where="他们收到的三个字"
      line="「我爱你。」"
      quote
    />
    <Line
      name="走进面馆"
      from={1950}
      durationInFrames={112}
      where="第七个周六"
      line="陈屿寄了张早餐照，拍了一整碗面。"
    />
    <Line
      name="退回早餐"
      from={2062}
      durationInFrames={96}
      where="林夏的回信"
      line="「面我认识。你呢？」"
      quote
    />
    <Line
      name="拼桌"
      from={2158}
      durationInFrames={152}
      where="晚风面馆"
      line="我拍陈屿，你挑林夏的画。拼在一起，干杯！"
    />
    <Line
      name="妈妈"
      from={2310}
      durationInFrames={85}
      where="白山茶"
      line="阿棠想送妈妈一朵花。"
    />
    <Line
      name="鞋花"
      from={2395}
      durationInFrames={145}
      where="裁缝铺"
      line="你转绣框，我踩踏板。把花缝上妈妈的鞋。"
    />
    <Line
      name="缺角的台阶"
      from={2540}
      durationInFrames={120}
      where="月亮"
      line="许知下夜班了。咱俩把灯对准缺了角的台阶。"
    />
    <Line
      name="问本人"
      from={2660}
      durationInFrames={90}
      where="铜钟渡口"
      line="想约周野吃夜宵？他说今晚想自己走走。"
    />
    <Line
      name="打包夜宵"
      from={2750}
      durationInFrames={130}
      where="晚风面馆"
      line="那就把面打包，再画张回家的地图。"
    />
    <Line
      name="对话"
      from={2880}
      durationInFrames={90}
      where="拾光照相馆"
      line="还想问点什么？给两个人递张纸条。"
    />
    <Line
      name="纸烟花"
      from={3360}
      durationInFrames={90}
      where="第七班"
      line="这回，收信人是陪你值班的搭档。"
    />
    <Line
      name="两头"
      from={3450}
      durationInFrames={110}
      where="纸烟花"
      line="楼上看得见，楼下摇手柄的人却看不见。"
    />
    <Line
      name="用礼物"
      from={3560}
      durationInFrames={102}
      where="街坊的回礼"
      line="拿周野的票夹卡住摇柄，用布环把线接上楼。"
    />
    <Line
      name="同看"
      from={3662}
      durationInFrames={88}
      where=""
      line="最后一朵，咱们一起看。"
    />
    <Line
      name="半张工牌"
      from={3750}
      durationInFrames={90}
      where="入职那天"
      line="搭档只拍进了半只袖子。"
    />
    <Line
      name="轮到我们"
      from={3840}
      durationInFrames={156}
      where="第八班"
      line="今天，陈屿带着三脚架回来了。"
    />
    <Line
      name="停一下"
      from={4029}
      durationInFrames={81}
      where=""
      line="我一走，倒计时就停了。"
    />
    <Line
      name="挂墙"
      from={4219}
      durationInFrames={147}
      where="下班照"
      line="等我们俩都点头，照片才挂进阁楼。"
    />
    <Line
      name="最后一句"
      from={4369}
      durationInFrames={131}
      where="在晚风镇，这样说「我爱你」"
      final
      line="等一下，你也进来。"
    />
  </Track>
);
