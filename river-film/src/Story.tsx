import { AbsoluteFill, Sequence, Track } from "remotion";
import { Aim, black, Fade, Flash, Marker, Take } from "./Film";
import { Table, View } from "./Print";
import { Receipt } from "./Returns";
import { StoryScript } from "./StoryScript";
import { StoryFoley, StoryMix } from "./StoryMix";

// The print and the string connect the first and last days. Each cut has an
// explicit frame in the edit. All moving game shots play at their native speed.
export const StoryDemo = ({ actionsOnly = false, captioned = true }: { actionsOnly?: boolean; captioned?: boolean } = {}) => (
  <AbsoluteFill style={black}>
    <Track name="底片 · 八班实机与游戏原片">
      <View name="工牌照 · 按快门前" from={0} durationInFrames={86} count />
      <Take
        name="饭团叼绳 · 扶住凳子"
        file="before.jpg"
        from={86}
        durationInFrames={53}
        path={[
          [0, 1.01],
          [49, 1.22, 0.53, 0.51],
        ]}
      />
      <Table
        variant="start"
        name="半只袖子 · 片名"
        from={139}
        durationInFrames={221}
        note="谁来替我们拍一张？"
      />
      <Take
        name="排班簿 · 就我们俩"
        file="ledger.jpg"
        from={360}
        durationInFrames={45}
        path={[
          [0, 1.07, 0.48, 0.48],
          [44, 1.25, 0.45, 0.44],
        ]}
      />
      <Take
        name="愿望阁 · 扭出一封心愿"
        file="draw.mp4"
        from={405}
        durationInFrames={99}
        path={[
          [0, 1.15, 0.48, 0.43],
          [41, 1.22, 0.42, 0.42],
          [54, 1.08, 0.47, 0.49],
          [112, 1.17, 0.43, 0.48],
          [133, 1.02, 0.5, 0.48],
        ]}
      />
      <Take
        name="取相单 · 请写上那个们"
        file="request.mp4"
        original
        from={504}
        durationInFrames={69}
        offset={1}
      />
      <Take
        name="扭蛋传递 · 红帽抛给蓝帽"
        file="pass.mp4"
        from={573}
        durationInFrames={74}
        path={[
          [0, 1.27, 0.4, 0.435],
          [36, 1.35, 0.407, 0.416],
          [66, 1.54, 0.513, 0.464],
        ]}
      />
      <Take
        name="同屏 · 唱针和摇柄"
        file="tune.mp4"
        from={647}
        durationInFrames={159}
        path={[
          [0, 1.14, 0.44, 0.46],
          [58, 1.15, 0.46, 0.45],
          [103, 1.84, 0.506, 0.438],
          [158, 1.98, 0.51, 0.439],
        ]}
      />
      <Take name="林夏 · 镜头之外" file="lin.mp4" original from={806} durationInFrames={198} offset={162} />
      <Take
        name="别贴 · 为什么她不想拍大合照"
        file="bridge.mp4"
        original
        from={1004}
        durationInFrames={162}
        offset={111}
      />
      <Take
        name="听清两个人的请求"
        file="group.jpg"
        from={1166}
        durationInFrames={32}
        path={[
          [0, 1.04],
          [31, 1.2, 0.56, 0.5],
        ]}
      />
      <Take
        name="蓝帽第一次取景 · 人太多"
        file="miss.jpg"
        from={1198}
        durationInFrames={40}
        path={[
          [0, 1.2, 0.56, 0.5],
          [35, 1.54, 0.647, 0.486],
        ]}
      />
      <Take
        name="右移一个机位 · 橱窗"
        file="reflection.jpg"
        from={1238}
        durationInFrames={52}
        path={[
          [0, 1.12, 0.463, 0.5],
          [51, 1.26, 0.401, 0.506],
        ]}
      />
      <Take
        name="两个人都愿意 · 锁定玻璃"
        file="locked.jpg"
        from={1290}
        durationInFrames={55}
        path={[
          [0, 1.26, 0.401, 0.506],
          [45, 1.95, 0.316, 0.505],
        ]}
      />
      <Take
        name="分头跑向两侧工位 · 红帽在金区松开 E"
        file="fan.mp4"
        from={1345}
        durationInFrames={93}
        path={[
          [0, 1.09, 0.5, 0.48],
          [36, 1.015, 0.5, 0.49],
          [45, 1.03, 0.48, 0.5],
          [76, 1.9, 0.218, 0.52],
          [92, 1.94, 0.207, 0.515],
        ]}
      />
      <Take
        name="纸幕近景 · 雨里各撑一把伞"
        file="stage-fan.mp4"
        offset={93}
        from={1438}
        durationInFrames={39}
        path={[
          [0, 1.28, 0.5, 0.566],
          [38, 1.32, 0.5, 0.567],
        ]}
      />
      <Take
        name="右侧强力风扇 · 按住回车蓄风"
        file="fan.mp4"
        offset={132}
        from={1477}
        durationInFrames={39}
        path={[
          [0, 1.75, 0.779, 0.492],
          [27, 2.125, 0.823, 0.502],
          [38, 2.14, 0.824, 0.502],
        ]}
      />
      <Take
        name="纸幕原画面 · 蓝伞旋走，杏黄伞留下"
        file="stage-fan.mp4"
        offset={171}
        from={1516}
        durationInFrames={149}
        path={[
          [0, 1.45, 0.635, 0.539],
          [40, 1.48, 0.575, 0.54],
          [92, 1.455, 0.611, 0.542],
          [144, 1.61, 0.497, 0.56],
        ]}
      />
      <Take
        name="红帽熬蜡 · 蓝帽带纸"
        file="paper.mp4"
        offset={11}
        from={1665}
        durationInFrames={222}
        path={[
          [0, 1.12, 0.5, 0.497],
          [99, 1.32, 0.5, 0.463],
          [137, 1.28, 0.504, 0.484],
          [214, 1.38, 0.506, 0.63],
        ]}
      />
      <Take
        name="一起落印"
        file="seal.mp4"
        from={1887}
        durationInFrames={83}
        path={[
          [0, 1.27],
          [35, 1.39, 0.5, 0.49],
          [62, 1.48, 0.5, 0.51],
        ]}
      />
      <Take
        name="赶在最后一班轮渡前寄出"
        file="mail.mp4"
        from={1970}
        durationInFrames={27}
        path={[
          [0, 1.36, 0.532, 0.65],
          [23, 1.45, 0.531, 0.536],
        ]}
      />
      <Take
        name="林夏来信 · 新的记忆相纸"
        file="reply1.jpg"
        from={1997}
        durationInFrames={79}
        path={[
          [0, 1.17, 0.5, 0.422],
          [20, 1.39, 0.5, 0.4],
          [74, 1.99, 0.5, 0.347],
        ]}
      />
      <Take
        name="这一局解锁的相纸 · 往左一点"
        file="memory.webp"
        original
        from={2076}
        durationInFrames={84}
        path={[
          [0, 1.1, 0.5, 0.435],
          [83, 1.02, 0.5, 0.499],
        ]}
      />
      <Take
        name="第七个周六 · 重新上街"
        file="town.mp4"
        offset={7}
        from={2160}
        durationInFrames={84}
        path={[
          [0, 1.12, 0.5, 0.48],
          [83, 1.27, 0.402, 0.48],
        ]}
      />
      <Take
        name="陈屿在面馆等着"
        file="town.mp4"
        offset={146}
        from={2244}
        durationInFrames={36}
        path={[
          [0, 1.16, 0.502, 0.46],
          [35, 1.22, 0.514, 0.47],
        ]}
      />
      <Take
        name="相纸上拼起两张桌子"
        file="breakfast.mp4"
        from={2280}
        durationInFrames={144}
        path={[
          [0, 1.08, 0.487, 0.48],
          [53, 1.26, 0.4, 0.494],
          [102, 1.27, 0.397, 0.492],
          [126, 1.78, 0.3, 0.46],
          [143, 1.82, 0.3, 0.46],
        ]}
      />
      <Receipt
        name="陈屿带来的三脚架"
        item="tripod"
        index={1}
        place="面馆 · 陈屿"
        gift="短了一截的脚架"
        from={2424}
        durationInFrames={84}
      />
      <Take
        name="第二封初信 · 阿棠"
        file="job2.mp4"
        offset={14}
        from={2508}
        durationInFrames={72}
        path={[
          [0, 1.07],
          [71, 1.32, 0.38, 0.48],
        ]}
      />
      <Take
        name="第五班 · 转绣框，踩踏板"
        file="tailor.mp4"
        offset={18}
        from={2580}
        durationInFrames={114}
        path={[
          [0, 1.13, 0.458, 0.48],
          [36, 1.26, 0.416, 0.456],
          [112, 1.73, 0.304, 0.465],
        ]}
      />
      <Receipt
        name="祝岚缝出的两个布环"
        item="loops"
        index={2}
        place="裁缝铺 · 阿棠和祝岚"
        gift="一大一小的布环"
        from={2694}
        durationInFrames={66}
      />
      <Take
        name="第三封初信 · 渡口留灯"
        file="job3.mp4"
        offset={22}
        from={2760}
        durationInFrames={75}
        path={[
          [0, 1.18, 0.446, 0.473],
          [72, 1.52, 0.35, 0.472],
        ]}
      />
      <Take
        name="第六班 · 听周野答复"
        file="answer.jpg"
        from={2835}
        durationInFrames={75}
        path={[
          [0, 1.04],
          [72, 1.27, 0.551, 0.472],
        ]}
      />
      <Take
        name="打包一碗热汤 · 画回家的路"
        file="supper.mp4"
        offset={14}
        from={2910}
        durationInFrames={114}
        path={[
          [0, 1.19, 0.445, 0.48],
          [45, 1.29, 0.396, 0.486],
          [109, 1.66, 0.327, 0.506],
        ]}
      />
      <Receipt
        name="周野留的票夹"
        item="clip"
        index={3}
        place="渡口 · 周野"
        gift="夹着路线的旧票夹"
        from={3024}
        durationInFrames={72}
      />
      <Take
        name="第七班 · 两份一样的订单"
        file="crank.mp4"
        from={3096}
        durationInFrames={93}
        path={[
          [0, 1.04, 0.5, 0.485],
          [80, 1.27, 0.421, 0.576],
        ]}
      />
      <Take name="同一朵烟花 · 两个人的视角" file="split.mp4" from={3189} durationInFrames={112} />
      <Take
        name="摇的人看不见"
        file="choice.jpg"
        from={3301}
        durationInFrames={58}
        path={[
          [0, 1.16],
          [54, 1.52, 0.5, 0.481],
        ]}
      />
      <Take
        name="牵线 · 最后一朵"
        file="string.mp4"
        from={3359}
        durationInFrames={169}
        path={[
          [0, 1.08, 0.47, 0.515],
          [51, 1.17, 0.457, 0.47],
          [102, 1.23, 0.5, 0.395],
          [180, 1.46, 0.5, 0.343],
          [240, 1.52, 0.5, 0.34],
        ]}
      />
      <Take
        name="饭团在窗边看烟花 · 两朵一起开"
        file="fireworks.mp4"
        original
        from={3528}
        durationInFrames={72}
        offset={96}
      />
      <Take
        name="第八班 · 线和定时器"
        file="rig.mp4"
        from={3600}
        durationInFrames={165}
        path={[
          [0, 1.16, 0.5, 0.558],
          [49, 1.38, 0.5, 0.63],
          [90, 1.25, 0.5, 0.541],
          [153, 1.09, 0.5, 0.472],
        ]}
      />
      <Take name="红帽走出圈 · 倒数中断" file="wait.mp4" from={3765} durationInFrames={117} />
      <Take name="站好后一起按下快门" file="shutter.mp4" from={3882} durationInFrames={110} />
      <Take
        name="你点头，我也点头"
        file="consent.mp4"
        from={3992}
        durationInFrames={87}
        path={[
          [0, 1.01],
          [45, 1.14, 0.543, 0.5],
          [78, 1.18, 0.57, 0.5],
          [92, 1.05],
        ]}
      />
      <Take
        name="再回愿望阁 · 合照真的挂上了墙"
        file="hung.mp4"
        offset={11}
        from={4079}
        durationInFrames={52}
        path={[
          [0, 1.008, 0.5, 0.5],
          [28, 1.41, 0.562, 0.355],
          [51, 4.36, 0.565, 0.222],
        ]}
      />
      <Take
        name="下班照 · 游戏实际下载的照片"
        file="family.jpg"
        from={4131}
        durationInFrames={72}
        path={[
          [0, 1.006, 0.5, 0.5],
          [71, 1.084, 0.499, 0.562],
        ]}
      />
      <Table
        variant="end"
        name="工牌和下班照 · 有空常来"
        from={4203}
        durationInFrames={117}
        note="下次来，记得一起入镜。"
      />
    </Track>
    <Track name="视线">
      <Aim
        name="第一次没对准"
        x={902}
        y={408}
        w={830}
        h={158}
        length={27}
        from={1210}
        durationInFrames={27}
      />
      <Aim
        name="人走进窗玻璃"
        x={524}
        y={167}
        w={943}
        h={580}
        length={28}
        from={1316}
        durationInFrames={28}
      />
    </Track>
    <Track name="快门与落印">
      <Flash name="第一张工牌" from={136} durationInFrames={15} />
      <Flash name="合照" from={1341} durationInFrames={15} />
      <Flash name="火漆" from={1920} durationInFrames={15} soft />
      <Flash name="毕业照与早餐照" from={2421} durationInFrames={15} soft />
      <Flash name="下班照" from={3988} durationInFrames={15} />
    </Track>
    <Track name="字幕底光">
      <Sequence name="开工之前" durationInFrames={230}>
        <Fade bottom={344} />
      </Sequence>
      <Sequence name="晚风镇" from={360} durationInFrames={3240}>
        <Fade bottom={358} />
      </Sequence>
      <Sequence name="一起入镜" from={3600} durationInFrames={286}>
        <Fade bottom={336} />
      </Sequence>
      <Sequence name="两人点头" from={3992} durationInFrames={87}>
        <Fade bottom={336} />
      </Sequence>
      <Sequence name="最后一张" from={4131} durationInFrames={72}>
        <Fade bottom={221} />
      </Sequence>
    </Track>
    <Track name="地点与时间">
      <Marker name="林夏" part="毕业前夕" title="林夏和陈屿" from={806} durationInFrames={112} length={112} />
      <Marker
        name="回访"
        part="第七个周六"
        title="面馆来信"
        from={2160}
        durationInFrames={109}
        length={109}
      />
      <Marker
        name="回到我们"
        part="第七班"
        title="两份没署名的订单"
        from={3096}
        durationInFrames={93}
        length={93}
      />
      <Marker
        name="街坊们来了"
        part="第八班"
        title="开门前十分钟"
        from={3600}
        durationInFrames={107}
        length={107}
      />
    </Track>
    {captioned && <StoryScript />}
    {actionsOnly ? <StoryFoley /> : <StoryMix />}
  </AbsoluteFill>
);
