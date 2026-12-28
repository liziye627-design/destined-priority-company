import { AbsoluteFill, interpolate, Sequence, Track, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { black, clamp, Corners, Fade, Flash, Marker, mix, mono, paper, progress, Take, Talk } from "./Film";
import { FrameShot, Table, View } from "./Print";

// The first five seconds are the actual scene in which Lin Xia asks Chen Yu.
// At "一张", cut from their photo to the employees' first attempt.
const LastLook = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FrameShot kind="before" />
      <AbsoluteFill style={{ background: "linear-gradient(90deg,#120f0bb3,transparent 40%)" }} />
      <div
        style={{
          position: "absolute",
          left: 126,
          top: 104,
          font: "600 141px " + mono,
          color: paper,
          transform: "scale(" + progress(f % 24, 0, 7, 1.34, 1) + ")",
        }}
      >
        {f < 24 ? 3 : 2}
      </div>
      <Corners x={347} y={169} w={1220} h={653} focus />
    </AbsoluteFill>
  );
};
export const Trailer = () => (
  <AbsoluteFill style={black}>
    <Track name="预告 · 快门响之前">
      <Take name="桥边 · 游戏短场" file="bridge.mp4" original from={0} durationInFrames={145} />
      <View name="饭团和快门绳" close from={145} durationInFrames={37} />
      <Table name="只拍到半只袖子" variant="start" from={182} durationInFrames={56} />
      <Take
        file="draw.mp4"
        name="心愿扭蛋"
        offset={96}
        from={238}
        durationInFrames={68}
        path={[
          [0, 1.09, 0.43, 0.49],
          [64, 1.02],
        ]}
      />
      <Take
        file="pass.mp4"
        name="红帽抛接"
        from={306}
        durationInFrames={45}
        offset={28}
        path={[
          [0, 1.35, 0.393, 0.438],
          [44, 1.57, 0.48, 0.455],
        ]}
      />
      <Take
        file="tune.mp4"
        name="同屏合作"
        from={351}
        durationInFrames={60}
        offset={91}
        path={[
          [0, 1.37, 0.492, 0.44],
          [44, 1.82, 0.516, 0.448],
        ]}
      />
      <Take
        name="左边云雨工坊"
        file="fan.mp4"
        from={411}
        offset={49}
        durationInFrames={44}
        path={[
          [0, 1.22, 0.34, 0.481],
          [38, 1.83, 0.219, 0.51],
        ]}
      />
      <Take
        name="纸幕亮起两把伞"
        file="stage-fan.mp4"
        from={455}
        offset={93}
        durationInFrames={37}
        path={[
          [0, 1.3, 0.5, 0.566],
          [36, 1.32, 0.5, 0.561],
        ]}
      />
      <Take
        name="强力风扇"
        file="fan.mp4"
        from={492}
        offset={132}
        durationInFrames={39}
        path={[
          [0, 1.82, 0.8, 0.484],
          [36, 2.17, 0.837, 0.511],
        ]}
      />
      <Take
        name="吹走蓝伞，共撑一把"
        file="stage-fan.mp4"
        from={531}
        offset={171}
        durationInFrames={72}
        path={[
          [0, 1.45, 0.635, 0.539],
          [36, 1.45, 0.571, 0.539],
          [71, 1.48, 0.521, 0.539],
        ]}
      />
      <Take
        file="breakfast.mp4"
        name="碰杯"
        from={603}
        durationInFrames={46}
        offset={100}
        path={[
          [0, 1.64, 0.299, 0.493],
          [23, 1.81, 0.306, 0.47],
        ]}
      />
      <Take
        file="tailor.mp4"
        name="鞋花"
        from={649}
        durationInFrames={40}
        offset={79}
        path={[
          [0, 1.63, 0.324, 0.475],
          [39, 1.72, 0.3, 0.475],
        ]}
      />
      <Take
        file="seal.mp4"
        name="印章"
        from={689}
        durationInFrames={33}
        offset={24}
        path={[
          [0, 1.39, 0.5, 0.536],
          [31, 1.63, 0.5, 0.55],
        ]}
      />
      <Take
        file="crank.mp4"
        name="两张同样的订单"
        from={722}
        durationInFrames={47}
        offset={46}
        path={[
          [0, 1.07, 0.482, 0.527],
          [46, 1.19, 0.433, 0.51],
        ]}
      />
      <Take file="split.mp4" name="两个人看不到同一朵" from={769} durationInFrames={63} offset={6} />
      <Take
        file="string.mp4"
        name="江面"
        from={832}
        durationInFrames={42}
        offset={106}
        path={[
          [0, 1.3, 0.5, 0.33],
          [41, 1.52, 0.5, 0.333],
        ]}
      />
      <Sequence name="还差一张" from={874} durationInFrames={44}>
        <LastLook />
      </Sequence>
      <Table
        variant="preview"
        name="片名 · 留下问题"
        from={918}
        durationInFrames={162}
        note="这一回，谁来按快门？"
      />
    </Track>
    <Sequence name="预告 · 台词底光" durationInFrames={874}>
      <Fade bottom={305} />
    </Sequence>
    <Track name="快门">
      <Flash name="套在手指上的线" from={179} durationInFrames={15} />
      <Flash name="记下来" from={566} durationInFrames={15} />
      <Flash name="同心印" from={696} durationInFrames={15} soft />
      <Flash name="快门之前" from={915} durationInFrames={15} />
    </Track>
    <Marker name="桥边" part="晚风镇" title="毕业前夕" from={0} durationInFrames={76} length={76} />
    <Track name="预告 · 字幕">
      <Talk name="林夏喊住他" from={0} durationInFrames={72} text="陈屿，往左一点。嗯，别动。" spoken />
      <Talk name="陈屿" from={72} durationInFrames={30} text="你又学我。" spoken />
      <Talk name="想一起" from={102} durationInFrames={56} text="我想跟你拍一张。" spoken />
      <Talk name="自己却没拍成" from={160} durationInFrames={78} text="我们俩实习生，连工牌照都没拍好。" />
      <Talk name="小小的巧合" from={238} durationInFrames={113} text="你和搭档，负责替全镇安排巧合。" />
      <Talk
        name="抛接入机"
        from={351}
        durationInFrames={60}
        text="你摇，我松手。"
        keys="r/E/唱针/3|b/回车/摇柄/3"
      />
      <Talk
        name="造雨"
        from={411}
        durationInFrames={81}
        text="我负责下雨。怎么有两把伞？"
        keys="r/E/云雨工坊/12"
      />
      <Talk
        name="强力风扇"
        from={492}
        durationInFrames={57}
        text="蓝帽，开强力风扇！"
        keys="b/回车/蓄风，松手/9"
      />
      <Talk name="伞下" from={549} durationInFrames={54} text="蓝伞飞走了！" />
      <Talk name="三封" from={603} durationInFrames={119} text="寄出三封心愿，收到两张相同的订单。" />
      <Talk name="同一句话" from={722} durationInFrames={146} text="给今晚跟我一起值班的人。" spoken />
    </Track>
    <Track name="原声与配乐">
      <Audio name="我想跟你拍一张" src={mix("bridge")} from={0} durationInFrames={156} />
    </Track>
    <Track name="预告 · 室内乐">
      <Audio
        name="第一张照片"
        src={mix("trailer")}
        from={146}
        durationInFrames={934}
        volume={(f) =>
          interpolate(f, [0, 15, 164, 223, 746, 806, 918], [0.55, 1.23, 1.22, 0.97, 0.986, 1.05, 0.91], clamp)
        }
      />
    </Track>
    <Track name="手上的动作">
      <Audio name="饭团" src={mix("kitten")} from={150} durationInFrames={29} volume={0.99} />
      <Audio name="糟糕" src={mix("shutter")} from={178} durationInFrames={36} />
      <Audio name="扭蛋" src={mix("crank")} from={232} durationInFrames={57} volume={0.88} />
      <Audio name="接着" src={mix("rush")} from={316} durationInFrames={17} />
      <Audio name="唱针" src={mix("latch")} from={382} durationInFrames={9} />
      <Audio name="两把伞撑开" src={mix("parasol")} from={436} durationInFrames={61} />
      <Audio name="蓝伞飞了" src={mix("rush")} from={531} durationInFrames={17} />
      <Audio name="碰杯" src={mix("clink")} from={615} durationInFrames={29} volume={1.19} />
      <Audio name="第一针" src={mix("metal")} from={655} durationInFrames={6} />
      <Audio name="第二针" src={mix("metal")} from={681} durationInFrames={6} />
      <Audio name="落印" src={mix("stamp")} from={693} durationInFrames={40} />
      <Audio name="第一朵" src={mix("crackle")} from={768} durationInFrames={78} />
      <Audio name="倒数" src={mix("timer")} from={874} trimBefore={33} durationInFrames={41} volume={0.75} />
      <Audio name="落版" src={mix("shutter")} from={915} durationInFrames={36} />
      <Audio name="落字" src={mix("type")} from={958} durationInFrames={51} />
      <Audio name="楼下又响了" src={mix("bell")} from={1008} durationInFrames={72} volume={0.84} />
    </Track>
    <Track name="启动电扇">
      <Audio
        name="扇叶的响声"
        src={mix("fan")}
        from={492}
        durationInFrames={92}
        volume={(f) => interpolate(f, [0, 12, 34, 91], [0, 0.75, 1.2, 0], clamp)}
      />
      <Audio name="翻飞的伞骨" src={mix("parasol")} from={526} durationInFrames={61} volume={0.82} />
      <Audio name="靠近" src={mix("spark")} from={582} durationInFrames={17} />
    </Track>
    <Track name="街上的雨">
      <Audio
        name="小雨"
        src={mix("rain")}
        from={403}
        durationInFrames={193}
        volume={(f) => interpolate(f, [0, 20, 123, 192], [0, 1.14, 1.03, 0], clamp)}
      />
      <Audio name="摇柄" src={mix("crank")} from={713} durationInFrames={57} volume={0.79} />
      <Audio name="最后一朵" src={mix("burst")} from={825} durationInFrames={74} volume={1.1} />
    </Track>
  </AbsoluteFill>
);
