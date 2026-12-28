import { Audio } from "@remotion/media";
import { Track, interpolate, staticFile } from "remotion";
import { clamp } from "./Film";

// These are the town's existing Kling recordings, indexed in media/reels/foley.
// The stereo track of the complete 20-second film is on FirstLetter itself.
const sound = (id: string) => staticFile("creator/" + id + ".mp3");
const bed =
  (frames: number, gain = 1.3) =>
  (f: number) =>
    interpolate(f, [0, 12, frames - 18, frames - 1], [0, gain, gain, 0], clamp);

export const CreatorSound = () => (
  <>
    <Track name="阁楼、江岸和街坊店里的环境声">
      <Audio
        name="阁楼"
        src={sound("fan")}
        from={0}
        durationInFrames={286}
        volume={bed(286, 1.08)}
      />
      <Audio
        name="窗外的轮渡"
        src={sound("ferry")}
        from={286}
        durationInFrames={134}
        volume={bed(134, 1.48)}
      />
      <Audio
        name="江岸"
        src={sound("ferry")}
        from={1020}
        durationInFrames={293}
        volume={bed(293, 1.5)}
      />
      <Audio
        name="电扇"
        src={sound("fan")}
        from={1313}
        durationInFrames={247}
        volume={bed(247, 1.61)}
      />
      <Audio
        name="末班船"
        src={sound("ferry")}
        from={1560}
        durationInFrames={283}
        volume={bed(283)}
      />
      <Audio
        name="信到了"
        src={sound("boat")}
        from={1843}
        durationInFrames={107}
        volume={bed(107, 1.09)}
      />
      <Audio
        name="早班"
        src={sound("counter")}
        from={1950}
        durationInFrames={288}
        volume={bed(288, 1.45)}
      />
      <Audio
        name="玻璃瓶"
        src={sound("fizz")}
        from={2238}
        durationInFrames={68}
        volume={0.86}
      />
      <Audio
        name="裁缝铺"
        src={sound("fan")}
        from={2310}
        durationInFrames={221}
        volume={bed(221, 1.12)}
      />
      <Audio
        name="渡口的灯"
        src={sound("ferry")}
        from={2531}
        durationInFrames={120}
        volume={bed(120, 1.31)}
      />
      <Audio
        name="夜宵"
        src={sound("counter")}
        from={2651}
        durationInFrames={229}
        volume={bed(229, 1.58)}
      />
      <Audio
        name="门口"
        src={sound("ferry")}
        from={2880}
        durationInFrames={197}
        volume={bed(197, 1.58)}
      />
      <Audio
        name="暗房"
        src={sound("fan")}
        from={3077}
        durationInFrames={283}
        volume={bed(283, 1.02)}
      />
      <Audio
        name="江边的夜晚"
        src={sound("ferry")}
        from={3360}
        durationInFrames={295}
        volume={bed(295, 1.47)}
      />
      <Audio
        name="烟花远处"
        src={sound("boat")}
        from={3655}
        durationInFrames={95}
        volume={bed(95, 0.97)}
      />
      <Audio
        name="旧相纸"
        src={sound("fan")}
        from={3750}
        durationInFrames={256}
        volume={bed(256, 0.97)}
      />
      <Audio
        name="晚风"
        src={sound("ferry")}
        from={4006}
        durationInFrames={263}
        volume={bed(263, 1.45)}
      />
      <Audio
        name="回到阁楼"
        src={sound("counter")}
        from={4269}
        durationInFrames={231}
        volume={bed(231, 1.34)}
      />
    </Track>
    <Track name="一起值班的声音">
      <Audio name="扭动" src={sound("metal")} from={22} volume={0.48} />
      <Audio name="落下" src={sound("drop")} from={74} volume={0.74} />
      <Audio name="开球" src={sound("latch")} from={126} volume={0.76} />
      <Audio name="抛" src={sound("rush")} from={219} volume={0.67} />
      <Audio name="接住" src={sound("drop")} from={243} volume={0.7} />
      <Audio name="放上去" src={sound("latch")} from={267} volume={0.61} />
      <Audio name="唱针" src={sound("metal")} from={355} volume={0.43} />
      <Audio name="接通" src={sound("spark")} from={385} volume={0.49} />
      <Audio name="试拍" src={sound("snap")} from={1072} volume={0.52} />
      <Audio name="换个角度" src={sound("tap")} from={1129} volume={0.63} />
      <Audio name="确认" src={sound("latch")} from={1181} volume={0.56} />
      <Audio name="倒影" src={sound("snap")} from={1223} volume={0.83} />
      <Audio name="水声" src={sound("drop")} from={1321} volume={0.72} />
      <Audio name="按住" src={sound("latch")} from={1385} volume={0.61} />
      <Audio name="风起" src={sound("rush")} from={1427} volume={0.8} />
      <Audio name="合伞" src={sound("breeze")} from={1461} volume={1.1} />
      <Audio name="拿信纸" src={sound("page")} from={1608} volume={0.84} />
      <Audio name="取蜡" src={sound("metal")} from={1672} volume={0.51} />
      <Audio name="放纸" src={sound("page")} from={1742} volume={0.61} />
      <Audio name="盖章" src={sound("latch")} from={1776} volume={0.96} />
      <Audio name="寄出" src={sound("rush")} from={1822} volume={0.65} />
      <Audio name="回信" src={sound("page")} from={1859} volume={0.88} />
      <Audio name="走近面馆" src={sound("step")} from={1975} volume={0.61} />
      <Audio name="进门" src={sound("step")} from={1988} volume={0.53} />
      <Audio name="拆信" src={sound("page")} from={2060} volume={0.67} />
      <Audio name="照相" src={sound("snap")} from={2181} volume={0.59} />
      <Audio name="合印" src={sound("latch")} from={2256} volume={0.55} />
      <Audio name="接单" src={sound("page")} from={2315} volume={0.77} />
      <Audio name="踏板" src={sound("metal")} from={2431} volume={0.58} />
      <Audio name="绣框" src={sound("latch")} from={2474} volume={0.66} />
      <Audio name="鞋花" src={sound("spark")} from={2500} volume={0.44} />
      <Audio name="灯亮" src={sound("latch")} from={2567} volume={0.61} />
      <Audio name="灯光相遇" src={sound("spark")} from={2625} volume={0.36} />
      <Audio name="开口" src={sound("distant")} from={2663} volume={0.64} />
      <Audio
        name="打包"
        src={sound("stool")}
        from={2754}
        durationInFrames={108}
        volume={0.81}
      />
      <Audio
        name="到照相馆"
        src={sound("knock")}
        from={2906}
        durationInFrames={62}
        volume={0.53}
      />
      <Audio name="纸条" src={sound("page")} from={2972} volume={0.81} />
      <Audio name="递出" src={sound("latch")} from={3085} volume={0.51} />
      <Audio name="林夏回话" src={sound("tap")} from={3214} volume={0.56} />
      <Audio name="两人签收" src={sound("page")} from={3361} volume={0.68} />
      <Audio name="转摇柄" src={sound("metal")} from={3400} volume={0.45} />
      <Audio
        name="纸烟花绽放"
        src={sound("breeze")}
        from={3493}
        volume={0.71}
      />
      <Audio name="票夹" src={sound("latch")} from={3564} volume={0.63} />
      <Audio name="布环" src={sound("rush")} from={3629} volume={0.53} />
      <Audio name="一起看" src={sound("spark")} from={3704} volume={0.46} />
      <Audio name="工牌" src={sound("page")} from={3751} volume={0.76} />
      <Audio name="三脚架" src={sound("metal")} from={3882} volume={0.6} />
      <Audio name="固定相机" src={sound("latch")} from={3941} volume={0.6} />
      <Audio name="站定" src={sound("tap")} from={4005} volume={0.55} />
      <Audio name="离开" src={sound("step")} from={4032} volume={0.72} />
      <Audio name="回来" src={sound("step")} from={4112} volume={0.77} />
      <Audio name="三" src={sound("tap")} from={4125} volume={0.6} />
      <Audio name="二" src={sound("tap")} from={4155} volume={0.63} />
      <Audio name="一" src={sound("tap")} from={4185} volume={0.7} />
      <Audio name="下班照" src={sound("snap")} from={4210} volume={0.96} />
      <Audio name="你点头" src={sound("tap")} from={4258} volume={0.68} />
      <Audio name="我也点头" src={sound("tap")} from={4298} volume={0.7} />
      <Audio name="夹起相纸" src={sound("latch")} from={4314} volume={0.62} />
      <Audio
        name="风从窗台吹进来"
        src={sound("breeze")}
        from={4383}
        volume={0.82}
      />
      <Audio
        name="远处的轮渡"
        src={sound("distant")}
        from={4440}
        volume={0.78}
      />
    </Track>
  </>
);
