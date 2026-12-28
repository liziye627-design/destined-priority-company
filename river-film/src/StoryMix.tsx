import { interpolate, Track } from "remotion";
import { Audio } from "@remotion/media";
import { clamp, mix } from "./Film";

// In frames, at 30 fps. Leave the breath at the end of each spoken line.
// The third return gives way to a quieter passage before the shared firework.
const bed = (frame: number) =>
  interpolate(
    frame,
    [
      0, 91, 142, 211, 316, 358, 562, 778, 808, 1165, 1184, 1299, 1545, 1774, 2014, 2380, 2489, 2510, 2615,
      2636, 2743, 2760, 2859, 2885, 3064, 3101, 3183, 3472, 3516, 3534, 3662, 3910, 3968, 3992, 4029, 4128,
      4260, 4319,
    ],
    [
      0.94, 1, 1, 1, 1.1, 1, 0.88, 0.93, 0.37, 0.36, 1.14, 1.04, 0.93, 0.9, 0.91, 1, 0.91, 0.31, 0.31, 0.88,
      0.88, 0.29, 0.29, 0.82, 0.83, 0.91, 1.16, 1.2, 1, 0.7, 0.66, 0.82, 0.74, 0.57, 0.8, 1.1, 1, 0,
    ],
    clamp,
  );
export const StoryMix = () => (
  <>
    <Track name="配乐 · 有空再拍">
      <Audio name="木管与毡音钢琴" src={mix("score")} from={0} durationInFrames={4320} volume={bed} />
    </Track>
    <Track name="游戏原声 · 三封心愿">
      <Audio
        name="林夏 · 镜头之外"
        src={mix("lin")}
        from={806}
        durationInFrames={198}
        volume={(f) => interpolate(f, [191, 197], [1.03, 0], clamp)}
      />
      <Audio name="江边 · 别贴" src={mix("notice")} from={1004} durationInFrames={162} volume={1.01} />
      <Audio name="阿棠 · 留给妈妈的春天" src={mix("tang")} from={2508} durationInFrames={114} volume={1} />
      <Audio name="许知 · 留一盏灯" src={mix("last")} from={2753} durationInFrames={113} volume={1} />
    </Track>
    <StoryFoley />
  </>
);

// The new cuts move complete performances, so only the synchronized action
// sounds travel with a slice of gameplay. Score and dialogue have their own tracks.
export const StoryFoley = () => (
  <>
    <Track name="环境 · 楼下与江面">
      <Audio name="阁楼风扇" src={mix("fan")} from={0} durationInFrames={300} volume={0.17} />
      <Audio name="最后一班" src={mix("boat")} from={631} durationInFrames={110} volume={0.54} />
      <Audio name="晚风起" src={mix("ferry")} from={1066} durationInFrames={300} volume={0.34} />
      <Audio
        name="落在伞面上的雨"
        src={mix("rain")}
        from={1399}
        durationInFrames={344}
        volume={(f) => interpolate(f, [0, 16, 76, 220, 310, 343], [0, 0.9, 1.3, 1.2, 0.89, 0], clamp)}
      />
      <Audio name="摇柄寄出" src={mix("boat")} from={1943} durationInFrames={110} volume={0.7} />
      <Audio name="面馆柜台" src={mix("counter")} from={2158} durationInFrames={300} volume={0.49} />
      <Audio name="轮渡靠岸" src={mix("ferry")} from={2733} durationInFrames={300} volume={0.52} />
      <Audio name="窗外晚风" src={mix("ferry")} from={3139} durationInFrames={300} volume={0.265} />
    </Track>
    <Track name="云雨工坊 · 电扇">
      <Audio name="奔向左右两端" src={mix("feet")} from={1353} durationInFrames={43} volume={0.72} />
      <Audio
        name="扇叶加速"
        src={mix("fan")}
        from={1479}
        durationInFrames={139}
        volume={(f) => interpolate(f, [0, 10, 35, 75, 138], [0, 0.66, 1.06, 0.65, 0], clamp)}
      />
      <Audio name="掠过伞面" src={mix("parasol")} from={1516} durationInFrames={61} volume={0.91} />
      <Audio name="翻看记忆相纸" src={mix("page")} from={2073} durationInFrames={13} volume={0.61} />
      <Audio name="猫也抬起头" src={mix("kitten")} from={3551} durationInFrames={29} volume={0.53} />
    </Track>
    <Track name="相纸 · 快门与翻页">
      <Audio name="一页工牌" src={mix("page")} from={84} durationInFrames={13} />
      <Audio name="第一次快门" src={mix("shutter")} from={135} durationInFrames={36} volume={0.96} />
      <Audio name="退出两格" src={mix("type")} from={216} durationInFrames={51} volume={1.13} />
      <Audio name="开始上班" src={mix("page")} from={356} durationInFrames={13} />
      <Audio name="打开排班簿" src={mix("page")} from={1162} durationInFrames={13} volume={0.71} />
      <Audio name="玻璃里的两个人" src={mix("snap")} from={1341} durationInFrames={19} />
      <Audio name="取相单" src={mix("page")} from={502} durationInFrames={13} />
      <Audio name="一枚同心印" src={mix("stamp")} from={1915} durationInFrames={40} />
      <Audio name="林夏的信" src={mix("page")} from={2000} durationInFrames={13} />
      <Audio name="试样压下" src={mix("page")} from={2391} durationInFrames={13} />
      <Audio name="短脚架" src={mix("rush")} from={2421} durationInFrames={17} />
      <Audio name="两朵鞋花" src={mix("page")} from={2690} durationInFrames={13} />
      <Audio name="一张旧车票" src={mix("page")} from={3020} durationInFrames={13} />
      <Audio name="两张订单" src={mix("type")} from={3083} durationInFrames={51} volume={0.9} />
      <Audio name="最后一朵" src={mix("page")} from={3298} durationInFrames={13} volume={0.81} />
      <Audio name="天亮" src={mix("breeze")} from={3578} durationInFrames={41} />
      <Audio name="快门按下" src={mix("shutter")} from={3987} durationInFrames={36} volume={1.16} />
      <Audio name="各自确认" src={mix("page")} from={4073} durationInFrames={13} />
      <Audio name="下班照" src={mix("rush")} from={4201} durationInFrames={17} volume={0.82} />
      <Audio name="打字机再次退格" src={mix("type")} from={4235} durationInFrames={51} volume={1} />
    </Track>
    <Track name="铃声与机关">
      <Audio name="定时器上弦" src={mix("timer")} from={1} durationInFrames={80} volume={0.64} />
      <Audio name="饭团" src={mix("kitten")} from={69} durationInFrames={29} volume={0.94} />
      <Audio name="凳子摇晃" src={mix("feet")} from={96} durationInFrames={43} volume={0.76} />
      <Audio name="楼下有人" src={mix("bell")} from={296} durationInFrames={85} volume={1.3} />
      <Audio name="开伞" src={mix("parasol")} from={1427} durationInFrames={61} volume={1.05} />
      <Audio name="一只脚短了" src={mix("feet")} from={2450} durationInFrames={43} volume={0.46} />
      <Audio name="面馆门铃" src={mix("bell")} from={2238} durationInFrames={85} />
      <Audio name="车票打孔" src={mix("punch")} from={3026} durationInFrames={16} volume={0.63} />
      <Audio name="票夹弹簧" src={mix("punch")} from={3360} durationInFrames={16} volume={0.62} />
      <Audio name="拉紧" src={mix("parasol")} from={3380} durationInFrames={61} volume={0.69} />
      <Audio name="火光" src={mix("crackle")} from={3470} durationInFrames={78} volume={1.07} />
      <Audio name="店门响起" src={mix("bell")} from={3597} durationInFrames={85} />
      <Audio name="重新站好" src={mix("timer")} from={3907} durationInFrames={80} volume={0.81} />
      <Audio name="猫也在" src={mix("kitten")} from={4158} durationInFrames={29} volume={0.65} />
    </Track>
    <Track name="手指与物件">
      <Audio name="扭蛋摇响" src={mix("crank")} from={461} durationInFrames={57} volume={0.76} />
      <Audio name="打开" src={mix("drop")} from={522} durationInFrames={13} />
      <Audio name="抛给你" src={mix("rush")} from={611} durationInFrames={17} />
      <Audio name="接住" src={mix("latch")} from={636} durationInFrames={9} />
      <Audio name="跑到唱针前" src={mix("return")} from={651} durationInFrames={111} volume={0.6} />
      <Audio name="入金区" src={mix("spark")} from={767} durationInFrames={17} />
      <Audio name="唱片开始" src={mix("metal")} from={803} durationInFrames={6} />
      <Audio name="听清请求" src={mix("tap")} from={1181} durationInFrames={5} />
      <Audio name="误拍" src={mix("latch")} from={1198} durationInFrames={9} volume={0.72} />
      <Audio name="切近一点" src={mix("rush")} from={1235} durationInFrames={17} />
      <Audio name="对焦" src={mix("tap")} from={1290} durationInFrames={5} />
      <Audio name="雨落" src={mix("drop")} from={1436} durationInFrames={13} />
      <Audio name="电扇把蓝伞吹飞" src={mix("rush")} from={1515} durationInFrames={17} />
      <Audio name="相遇" src={mix("spark")} from={1588} durationInFrames={17} />
      <Audio name="取信纸" src={mix("page")} from={1714} durationInFrames={13} volume={0.67} />
      <Audio name="熬蜡" src={mix("fizz")} from={1734} durationInFrames={69} volume={0.71} />
      <Audio name="火漆好了" src={mix("drop")} from={1795} durationInFrames={13} />
      <Audio name="递到桌前" src={mix("latch")} from={1870} durationInFrames={9} />
      <Audio name="余响" src={mix("spark")} from={1926} durationInFrames={17} />
      <Audio name="去面馆" src={mix("step")} from={2195} durationInFrames={9} volume={0.63} />
      <Audio name="陈屿这边" src={mix("tap")} from={2306} durationInFrames={5} />
      <Audio name="第一只夹子" src={mix("latch")} from={2328} durationInFrames={9} />
      <Audio name="林夏那边" src={mix("tap")} from={2350} durationInFrames={5} />
      <Audio name="第二只夹子" src={mix("latch")} from={2372} durationInFrames={9} />
      <Audio name="两头碰杯" src={mix("clink")} from={2392} durationInFrames={29} volume={1.25} />
      <Audio name="水珠" src={mix("drop")} from={2538} durationInFrames={13} volume={0.38} />
      <Audio name="翻面" src={mix("page")} from={2569} durationInFrames={13} volume={0.53} />
      <Audio name="第一针" src={mix("metal")} from={2584} durationInFrames={6} volume={0.58} />
      <Audio name="第二针" src={mix("metal")} from={2610} durationInFrames={6} volume={0.65} />
      <Audio name="第三针" src={mix("metal")} from={2636} durationInFrames={6} volume={0.68} />
      <Audio name="第四针" src={mix("metal")} from={2655} durationInFrames={6} volume={0.68} />
      <Audio name="第五针" src={mix("metal")} from={2681} durationInFrames={6} volume={0.68} />
      <Audio name="亮灯" src={mix("latch")} from={2786} durationInFrames={9} volume={0.55} />
      <Audio name="到家" src={mix("page")} from={2948} durationInFrames={13} />
      <Audio name="笔尖" src={mix("tap")} from={2980} durationInFrames={5} volume={0.48} />
      <Audio name="笔尖" src={mix("tap")} from={2998} durationInFrames={5} volume={0.48} />
      <Audio name="笔尖" src={mix("tap")} from={3016} durationInFrames={5} volume={0.48} />
      <Audio name="摇三圈" src={mix("crank")} from={3131} durationInFrames={57} volume={0.95} />
      <Audio name="楼上" src={mix("burst")} from={3191} durationInFrames={74} volume={0.89} />
      <Audio name="一人一端" src={mix("latch")} from={3452} durationInFrames={9} />
      <Audio name="纸花绽开" src={mix("burst")} from={3464} durationInFrames={74} volume={1.05} />
      <Audio name="再亮一下" src={mix("spark")} from={3543} durationInFrames={17} />
      <Audio name="接线" src={mix("tap")} from={3648} durationInFrames={5} />
      <Audio name="夹住" src={mix("latch")} from={3660} durationInFrames={9} />
      <Audio name="先等等" src={mix("step")} from={3802} durationInFrames={9} />
      <Audio name="站稳了" src={mix("tap")} from={3844} durationInFrames={5} />
      <Audio name="三" src={mix("metal")} from={3897} durationInFrames={6} />
      <Audio name="二" src={mix("metal")} from={3927} durationInFrames={6} />
      <Audio name="一" src={mix("metal")} from={3957} durationInFrames={6} />
      <Audio name="红帽点头" src={mix("tap")} from={4011} durationInFrames={5} />
      <Audio name="蓝帽点头" src={mix("tap")} from={4037} durationInFrames={5} />
      <Audio name="挂起来" src={mix("spark")} from={4073} durationInFrames={17} />
      <Audio name="墙上的相框" src={mix("breeze")} from={4091} durationInFrames={41} volume={0.48} />
    </Track>
  </>
);
