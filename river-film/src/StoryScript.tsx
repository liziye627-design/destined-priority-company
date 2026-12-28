import { Track } from "remotion";
import { Talk } from "./Film";

export const StoryScript = () => (
  <Track name="红帽的值班手记 · 游戏原声与操作">
    <Talk name="第一天" from={0} durationInFrames={86} text="来晚风镇实习，得先交一张合照。" />
    <Talk
      name="猫嘴里的线"
      from={86}
      durationInFrames={53}
      text="饭团，松开快门绳！"
      keys="r/1/扶住凳子/46"
    />
    <Talk name="只剩半只" from={142} durationInFrames={88} text="凳子扶住了，蓝帽只拍到半只袖子。" />

    <Talk
      name="共同操作"
      from={360}
      durationInFrames={108}
      text="我是红帽。蓝帽跟我用同一把键盘。"
      keys="r/WASD/红帽移动|b/方向键/蓝帽移动|n/N/翻排班簿"
    />
    <Talk name="心愿扭蛋" from={468} durationInFrames={105} text="我们的工作，是替人安排一场巧合。" />
    <Talk
      name="抛接"
      from={573}
      durationInFrames={74}
      text="林夏明早就要走了。接住！"
      keys="r/Q/抛出心愿/41|b/回车/放进留声机/70"
    />
    <Talk name="计时开始" from={647} durationInFrames={88} text="离末班船开走，还剩 105 秒。" />
    <Talk
      name="两人协作"
      from={735}
      durationInFrames={71}
      text="你摇，我在金色区松手。"
      keys="r/E/压唱针/6|b/回车/转摇柄/6"
    />
    <Talk
      name="林夏 · 四年"
      from={810}
      durationInFrames={105}
      voice="林夏"
      spoken
      text="可我翻遍了四年的照片，才发现，"
    />
    <Talk name="林夏 · 缺席" from={915} durationInFrames={89} spoken text="我们好像没有一张合照。" />
    <Talk
      name="江边 · 一句请求"
      from={1004}
      durationInFrames={44}
      voice="林夏"
      spoken
      text="我想跟你拍一张。"
    />
    <Talk
      name="橱窗"
      from={1048}
      durationInFrames={84}
      voice="同学"
      spoken
      small
      text="这张好！洗出来我给贴班里的橱窗去。"
    />
    <Talk name="别贴" from={1132} durationInFrames={34} voice="林夏" spoken text="别贴！" />
    <Talk
      name="听林夏说完"
      from={1166}
      durationInFrames={72}
      text="她只想留一张两个人的照片。"
      keys="n/N/进取景台|r/E/听完请求/15|b/回车/试取景/32"
    />
    <Talk
      name="换个角度"
      from={1238}
      durationInFrames={107}
      text="往右，看玻璃！这下只剩他们俩了。"
      keys="b/→/调整取景/2|b/回车/锁定/52|n/空格/拍两张/100"
    />
    <Talk
      name="红帽造雨"
      from={1345}
      durationInFrames={91}
      text="我去左边的云雨工坊，下一场小雨。"
      keys="r/E/按住接雨，金色区松手/61"
    />
    <Talk
      name="风扇"
      from={1436}
      durationInFrames={80}
      text="两个人，两把伞。蓝帽，开强力风扇！"
      keys="b/回车/按住蓄风，金色区松手/50"
    />
    <Talk name="蓝伞飞走" from={1516} durationInFrames={74} text="呼——陈屿的蓝伞飞了！" />
    <Talk name="三寸" from={1590} durationInFrames={75} text="林夏把伞往他那边偏了三寸。" />
    <Talk
      name="赶在末班船之前"
      from={1665}
      durationInFrames={113}
      text="还得赶在开船前，把这一晚寄给她。"
      keys="r/1/红帽熬蜡|b/2/蓝帽取纸"
    />
    <Talk name="回合" from={1778} durationInFrames={109} text="火漆九秒就凉。快，封信台见！" />
    <Talk
      name="盖印寄信"
      from={1887}
      durationInFrames={117}
      text="肩并肩盖好同心印，寄出去！"
      keys="n/空格/落印/34|n/点摇柄/寄出/83"
    />
    <Talk
      name="林夏的回信"
      from={2004}
      durationInFrames={72}
      voice="林夏回信"
      spoken
      text="这回，照片里有我们两个。"
    />
    <Talk
      name="背面的字"
      from={2076}
      durationInFrames={84}
      voice="照片背面"
      spoken
      text="下周六，老地方吃早饭。"
    />

    <Talk
      name="相隔两地"
      from={2160}
      durationInFrames={120}
      text="林夏去了外地。陈屿寄来的早餐照里，只有面。"
      small
    />
    <Talk
      name="合印"
      from={2280}
      durationInFrames={92}
      text="我拍陈屿，你挑一张林夏的画。"
      keys="r/D › E/夹住照片/48|b/→ › 回车/夹住画/89"
    />
    <Talk name="同时碰杯" from={2372} durationInFrames={72} text="隔着两座城，干杯！" />
    <Talk name="脚架" from={2444} durationInFrames={64} text="陈屿说，垫张旧照片就稳了。" />

    <Talk
      name="阿棠的童年"
      from={2508}
      durationInFrames={117}
      voice="阿棠"
      spoken
      text="小时候，她把最好看的花别在我头上。"
    />
    <Talk
      name="鞋花"
      from={2625}
      durationInFrames={75}
      text="这次，给妈妈缝一对鞋花。"
      keys="r/A D/转绣框|b/回车/踩踏板"
    />
    <Talk name="快门绳" from={2700} durationInFrames={60} text="余布，正好接长快门绳。" />
    <Talk
      name="轮渡"
      from={2760}
      durationInFrames={96}
      voice="许知"
      spoken
      text="今晚的轮渡，还是最后一班。"
      keys="r/D/调灯|b/←/试走台阶"
    />
    <Talk name="问过本人" from={2856} durationInFrames={70} voice="周野" spoken text="我想自己走走。" />
    <Talk name="不硬凑一桌" from={2926} durationInFrames={98} text="那就打包，再画一张回家的地图。" />
    <Talk name="票夹" from={3024} durationInFrames={72} voice="周野" spoken text="什么弹簧都夹得住。" />

    <Talk
      name="两份订单"
      from={3096}
      durationInFrames={93}
      text="两张都写着「给今晚跟我一起值班的人」。"
      small
      keys="r/E/摇三圈/36|b/回车/去楼上/39"
    />
    <Talk name="楼上" from={3189} durationInFrames={48} voice="蓝帽" spoken text="开了！你看见了吗？" />
    <Talk name="楼下" from={3237} durationInFrames={64} voice="红帽" spoken text="嗯……信封上的爱心是红的。" />
    <Talk name="最后一朵" from={3301} durationInFrames={76} text="原来，我们都想放给对方看。" />
    <Talk
      name="把绳牵上楼"
      from={3377}
      durationInFrames={92}
      text="票夹卡住摇柄，布环一人牵一头。"
      small
      keys="n/1/把绳牵上楼|n/空格/一起拉/76"
    />
    <Talk name="一人一头" from={3469} durationInFrames={76} text="这朵，我们一起看。" />

    <Talk
      name="回来了"
      from={3600}
      durationInFrames={77}
      text="天一亮，六位街坊都回来了。"
      keys="r/E/接快门线/48|b/回车/夹住定时器/60"
    />
    <Talk name="旧照片" from={3677} durationInFrames={88} text="林夏用那张早餐照，垫稳了脚架。" />
    <Talk
      name="走出圈"
      from={3795}
      durationInFrames={82}
      text="我一走开，倒数就停了。"
      keys="r/S/走出圈/6|r/E/回到搭档身边/49"
    />
    <Talk
      name="同意"
      from={3992}
      durationInFrames={87}
      text="两个人都点头，才能挂在阁楼里。"
      keys="r/E/红帽同意/19|b/回车/蓝帽同意/45|n/2/挂起来/81"
    />
    <Talk name="都在" from={4131} durationInFrames={72} spoken text="这一次，谁也没留在镜头后面。" />
  </Track>
);
