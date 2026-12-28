import { AbsoluteFill, Track, interpolate } from "remotion";
import { Audio } from "@remotion/media";
import { Flash, Marker, Talk, black, clamp, mix } from "./Film";
import {
  ShortStart,
  Play,
  Picture,
  Graduation,
  Reel,
  Shutter,
  Wish,
  Mail,
  Breakfast,
  Sewing,
  Walk,
  Letters,
  Curtain,
  Station,
  Hands,
} from "./EncoreScenes";

export const Encore = () => (
  <AbsoluteFill style={black}>
    <Track name="从心愿球到两个人的下班照">
      <ShortStart name="工牌照与心愿球" from={0} durationInFrames={557} />
      <Graduation
        name="差一点 · 六句同期声"
        film="grad"
        from={557}
        durationInFrames={450}
      />
      <Play
        name="两个人调好唱针"
        from={1007}
        trimBefore={647}
        durationInFrames={159}
      />
      <Reel
        name="唱针再退一圈"
        film="needle"
        from={1166}
        durationInFrames={68}
      />
      <Wish name="镜头之外" film="mirror" from={1234} durationInFrames={600} />
      <Play
        name="取景台、云雨工坊和强力风扇"
        from={1834}
        trimBefore={1166}
        durationInFrames={499}
      />
      <Mail name="合力盖印，寄出合照" from={2333} durationInFrames={328} />
      <Breakfast
        name="回到面馆，让两只瓶子碰到一起"
        from={2661}
        durationInFrames={232}
      />
      <Wish
        name="留给妈妈的春天"
        film="flower"
        from={2893}
        durationInFrames={360}
      />
      <Sewing name="一起缝鞋花" from={3253} durationInFrames={126} />
      <Wish name="留一盏灯" film="moon" from={3379} durationInFrames={360} />
      <Walk name="照亮台阶，打包夜宵" from={3739} durationInFrames={258} />
      <Letters
        name="拾光照相馆 · 双人接话"
        from={3997}
        trimBefore={315}
        durationInFrames={347}
      />
      <Play
        name="给今晚跟我一起值班的人"
        from={4344}
        trimBefore={3096}
        durationInFrames={432}
      />
      <Curtain name="两个人的下班照" from={4776} durationInFrames={594} />
    </Track>
    <Track name="从演出回到操作">
      <Shutter name="人群涌进来，快门按下" from={1003} durationInFrames={19} />
      <Flash name="唱片的金光接落日" from={1231} durationInFrames={15} soft />
      <Marker
        name="照相馆"
        part="本机 AI 实录"
        title="拾光照相馆"
        length={91}
        from={3997}
        durationInFrames={91}
      />
    </Track>
    <Track name="江边的风先到">
      <Audio
        name="风从纸幕里吹来"
        src={mix("ferry")}
        from={533}
        durationInFrames={88}
        volume={(f) =>
          interpolate(f, [0, 20, 40, 87], [0, 0.56, 0.33, 0], clamp)
        }
      />
      <Audio name="回到取景台" src={mix("page")} from={1830} volume={0.57} />
      <Audio name="翻开压花" src={mix("page")} from={2888} volume={0.55} />
      <Audio
        name="渡口的江风"
        src={mix("ferry")}
        from={3358}
        durationInFrames={70}
        volume={(f) => interpolate(f, [0, 20, 69], [0, 0.56, 0], clamp)}
      />
      <Audio
        name="照相馆的风扇"
        src={mix("fan")}
        from={3992}
        durationInFrames={298}
        volume={0.27}
      />
    </Track>
    <Track name="原配乐 · 对白处压低">
      <Audio
        name="入职"
        src={mix("score")}
        from={0}
        durationInFrames={1049}
        volume={(f) =>
          interpolate(
            f,
            [0, 287, 516, 554, 960, 1020, 1048],
            [0.88, 0.91, 0.84, 0.18, 0.16, 0.27, 0],
            clamp,
          )
        }
      />
      <Audio
        name="转动唱针，直到最后一张照片"
        src={mix("score")}
        from={1050}
        durationInFrames={4320}
        volume={(f) =>
          interpolate(
            f,
            [
              0, 47, 120, 181, 758, 810, 1240, 1635, 1810, 1842, 2194, 2221,
              2305, 2329, 2675, 2720, 2926, 2990, 3269, 3431, 3650, 3820, 4199,
              4319,
            ],
            [
              0, 0.84, 0.81, 0.22, 0.24, 0.96, 0.91, 0.99, 0.84, 0.21, 0.22,
              0.92, 0.71, 0.18, 0.21, 0.87, 0.8, 0.75, 0.85, 0.99, 1.1, 0.87, 1,
              0,
            ],
            clamp,
          )
        }
      />
    </Track>
  </AbsoluteFill>
);

// All nine original animated reels. The morning delivery is presented as an
// alternate outcome. The hand drawing is a separate chapter in the theater.
export const EncoreLong = () => (
  <AbsoluteFill style={black}>
    <Track name="八班主线与九场原片">
      <Play name="入职、写下们、递出心愿球" from={0} durationInFrames={647} />
      <Graduation
        name="差一点 · 长版同期声"
        film="grad20"
        from={647}
        durationInFrames={600}
      />
      <Reel
        name="一个很小的们 · 写完取相单"
        film="slip"
        from={1247}
        trimBefore={124}
        durationInFrames={326}
      />
      <Play
        name="留声机的两端"
        from={1573}
        trimBefore={647}
        durationInFrames={159}
      />
      <Reel
        name="唱针再退一圈 · 唱针落下"
        film="needle"
        from={1732}
        durationInFrames={68}
      />
      <Wish name="镜头之外" film="mirror" from={1800} durationInFrames={600} />
      <Play
        name="找倒影、造雨、吹风、寄信"
        from={2400}
        trimBefore={1166}
        durationInFrames={994}
      />
      <Station
        name="另一种结果 · 清晨的两个口袋"
        from={3394}
        durationInFrames={360}
      />
      <Play
        name="回访 · 异地早餐和脚架"
        from={3754}
        trimBefore={2160}
        durationInFrames={348}
      />
      <Hands name="第二章 · 差不多这么大" from={4102} durationInFrames={450} />
      <Wish
        name="留给妈妈的春天"
        film="flower"
        from={4552}
        durationInFrames={360}
      />
      <Picture
        name="白山茶与两只布环"
        from={4912}
        trimBefore={2508}
        durationInFrames={252}
      />
      <Wish name="留一盏灯" film="moon" from={5164} durationInFrames={360} />
      <Picture
        name="渡口与票夹"
        from={5524}
        trimBefore={2760}
        durationInFrames={336}
      />
      <Letters
        name="纸上回声 · 游戏判定与本机即兴"
        from={5860}
        durationInFrames={1050}
      />
      <Play
        name="双人纸烟花"
        from={6910}
        trimBefore={3096}
        durationInFrames={410}
      />
      <Reel
        name="两朵一起开 · 从齿轮到爪印"
        film="lights"
        from={7320}
        durationInFrames={360}
      />
      <Play
        name="第八班 · 你也进来"
        from={7680}
        trimBefore={3600}
        durationInFrames={720}
      />
    </Track>
    <Track name="同一个人，同一个手势">
      <Talk
        name="花签"
        from={4912}
        durationInFrames={72}
        text="先去花信铺，找那朵白山茶。"
      />
      <Talk
        name="绣花"
        from={4984}
        durationInFrames={114}
        text="这回，阿棠想把花缝在妈妈的鞋上。"
        keys="r/A D/转绣框|b/回车/踩踏板"
      />
      <Talk
        name="回礼"
        from={5098}
        durationInFrames={66}
        text="余布，正好接长快门绳。"
      />
      <Talk
        name="台阶"
        from={5524}
        durationInFrames={75}
        text="把灯对准那一级缺了角的台阶。"
        keys="r/D/调灯|b/←/试走台阶"
      />
      <Talk
        name="独处"
        from={5599}
        durationInFrames={75}
        text="我想自己走走。"
        voice="周野"
        spoken
      />
      <Talk
        name="画一条路"
        from={5674}
        durationInFrames={114}
        text="那就把面打包，画一张回家的地图。"
      />
      <Talk
        name="票夹"
        from={5788}
        durationInFrames={72}
        voice="周野"
        spoken
        text="什么弹簧都夹得住。"
      />
    </Track>
    <Track name="快门、玻璃上的光">
      <Shutter name="快门接取相单" from={1243} durationInFrames={19} />
      <Flash name="唱片接落日" from={1797} durationInFrames={15} soft />
      <Flash name="相纸的两面" from={3391} durationInFrames={15} soft />
    </Track>
    <Track name="窗里的江风">
      <Audio
        name="推开窗"
        src={mix("ferry")}
        from={620}
        durationInFrames={98}
        volume={(f) =>
          interpolate(f, [0, 24, 40, 97], [0, 0.6, 0.32, 0], clamp)
        }
      />
      <Audio name="翻到取景台" src={mix("page")} from={2396} volume={0.56} />
      <Audio name="信纸" src={mix("page")} from={4099} volume={0.44} />
      <Audio name="花瓣" src={mix("page")} from={4547} volume={0.57} />
      <Audio
        name="玻璃和水面"
        src={mix("ferry")}
        from={5140}
        durationInFrames={90}
        volume={(f) => interpolate(f, [0, 20, 89], [0, 0.47, 0], clamp)}
      />
      <Audio name="饭团的爪印" src={mix("kitten")} from={7497} volume={0.49} />
      <Audio name="清晨的风" src={mix("breeze")} from={7657} volume={0.74} />
    </Track>
    <Track name="沿用原配乐，给对白留出空间">
      <Audio
        name="值班的第一晚"
        src={mix("score")}
        from={0}
        durationInFrames={1797}
        volume={(f) =>
          interpolate(
            f,
            [0, 450, 606, 645, 1215, 1286, 1512, 1620, 1752, 1796],
            [0.94, 0.98, 0.83, 0.16, 0.18, 0.64, 0.65, 0.85, 0.41, 0],
            clamp,
          )
        }
      />
      <Audio
        name="四季、车站与两张桌子"
        src={mix("score")}
        from={1797}
        durationInFrames={2745}
        volume={(f) =>
          interpolate(
            f,
            [
              0, 18, 569, 631, 1124, 1563, 1690, 1825, 1974, 2294, 2322, 2508,
              2537, 2600, 2669, 2744,
            ],
            [
              0, 0.19, 0.24, 1, 0.94, 0.93, 0.71, 0.72, 0.97, 0.85, 0.55, 0.56,
              0.18, 0.2, 0.55, 0,
            ],
            clamp,
          )
        }
      />
      <Audio
        name="从母亲的花到一起值班的人"
        src={mix("score")}
        from={4542}
        trimBefore={462}
        durationInFrames={3858}
        volume={(f) =>
          interpolate(
            f,
            [
              0, 18, 345, 397, 585, 623, 959, 996, 1325, 1967, 2381, 2752, 2876,
              3077, 3293, 3744, 3857,
            ],
            [
              0, 0.18, 0.2, 0.94, 0.84, 0.18, 0.22, 0.94, 0.83, 0.88, 1.06,
              0.91, 0.66, 0.94, 0.84, 1.1, 0,
            ],
            clamp,
          )
        }
      />
    </Track>
  </AbsoluteFill>
);
