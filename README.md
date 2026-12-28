<h1 align="center">命中注定有限公司 · 晚风镇</h1>

<p align="center"><strong>爱磕 CP 的人，在晚风镇有两个工位。<br>你负责下雨，搭档吹走多余的伞。</strong></p>

<p align="center">
  <a href="https://github.com/liziye627-design/destined-priority-company/releases/download/v0.2-wanfeng-demo/wanfeng-game-offline.zip">下载离线游戏</a> · <a href="https://github.com/liziye627-design/destined-priority-company/releases/download/v0.2-wanfeng-demo/wanfeng-demo-165s.mp4">观看 Demo（2 分 45 秒）</a> · <a href="docs/游玩指南.md">游玩指南</a> · <a href="docs/比赛汇报/晚风镇-比赛汇报.pdf">路演 PDF</a> · <a href="docs/项目说明文档.md">项目说明</a>
</p>

<p align="center">
  <img src="docs/preview/有空再拍/雨中共伞.webp" alt="愿望阁实机录屏。陈屿和林夏原本各撑一把伞，蓝伞被风吹走，林夏把黄伞偏向陈屿。" width="100%">
  <br>
  <em>风是你们吹的。伞，是林夏自己偏的。</em>
</p>

2000 年 7 月，晚风镇。林夏明早七点半就要走了。她翻遍四年的照片，找不出一张自己和陈屿的合影。他一直在拍她，她也一直在画他。

她在取相单上写下「能帮我拍一张照片吗？」扣上笔盖，又拔开，在「我」后面挤进一个很小的「们」。

**这回，怎么让陈屿也走进照片里？**

《晚风镇》是一款可以单人游玩，也能两人共用一把键盘的 **3D 合作叙事游戏**。你们扮演红帽和蓝帽，在江边的阁楼一起值八个班。替六位街坊安排一点巧合，把他们藏在心里的那句「我爱你」送到对方手里。

## 开始游戏

**直接试玩**　[下载离线游戏包](https://github.com/liziye627-design/destined-priority-company/releases/download/v0.2-wanfeng-demo/wanfeng-game-offline.zip)（约 66 MiB），完整解压后用桌面 Chrome 打开 `index.html`。想直接值第一班，可以打开 `有空再拍.html`。

**先看实机**　[《差一点》Demo](https://github.com/liziye627-design/destined-priority-company/releases/download/v0.2-wanfeng-demo/wanfeng-demo-165s.mp4)（2 分 45 秒，含剧情剧透） · [下载页与文件校验值](https://github.com/liziye627-design/destined-priority-company/releases/tag/v0.2-wanfeng-demo)

**从 GitHub 源码运行**　准备 Git、Node.js 和 npm。以下步骤在 Node.js 24 和支持 WebGL 2 的桌面 Chrome 上验证过。

```sh
git clone --depth 1 https://github.com/liziye627-design/destined-priority-company.git
cd destined-priority-company
npm ci
npm run dev
```

等终端显示地址，打开 [本机游戏](http://127.0.0.1:4176/) 看序章，或从 [八班排班簿](http://127.0.0.1:4176/?shifts) 直接上班。运行 `npm run build` 可生成离线版，带走 `dist/index.html` 这一个文件就够了。

- **单人**　用鼠标点工位，按 `Tab` 换人。
- **双人同屏**　红帽用 `WASD` 移动、`E` 互动。蓝帽用方向键移动、回车互动。
- **继续游戏**　存档保存在浏览器里。请用同一个浏览器和地址续玩。演出时按空格可以跳过。

## 第一晚，先别急着开电扇

<p align="center">
  <img width="49%" src="docs/preview/有空再拍/愿望阁.jpg" alt="红帽和蓝帽在愿望阁，留声机在两人中间">
  <img width="49%" src="docs/preview/town.png" alt="两位实习生走出阁楼，江岸广场上有四家店和一艘轮渡">
</p>

1. **听信。** 在愿望阁左上角的扭蛋机选「油纸伞」，把它放上留声机。一人转摇柄，一人调唱针。读完林夏的信，按 `N` 去取景。把镜头往右挪，玻璃里正好有两个人。
2. **借一阵风。** 先去左边的云雨工坊下雨。等两人各自撑开伞，再到右边的电扇旁蓄风。指针进了金色区，松手！看看江边少了哪一把伞。
3. **赶末班船。** 一人取纸，一人熬蜡，在封信台会合，盖印后回留声机寄出。放上扭蛋后有 **105 秒**，读信和看演出时停表。错过船，信会在第二天清晨送到。

按 `L` 打开回信簿。林夏还记得那把被吹走的蓝伞。

> 他那把蓝伞突然不见了。我把杏黄伞往相机那边挪了挪，才发现镜头里一直是我。

## 信寄到了，后来呢？

林夏去了外地。陈屿给她寄了张早餐照，拍了满满一碗热干面。没几天，照片就被退了回来。

> 「面我认识。你呢？」

回到晚风面馆，你拍陈屿，搭档挑林夏的画。两边各有三种选法。拼好桌沿，有时两个人隔着电话碰了碰汽水瓶，有时陈屿困得低下头，刚好睡在林夏画的掌心里。

<p align="center">
  <img width="49%" src="docs/preview/有空再拍/早餐合印.jpg" alt="面馆回访。两张相纸拼成一张桌子，两只汽水瓶隔着画面碰到一起">
  <img width="49%" src="docs/preview/有空再拍/鞋花.jpg" alt="裁缝铺回访。一人转绣框，一人踩踏板，合力给妈妈缝鞋花">
</p>

主线 **《有空再拍》共八班**。三封初信任选先后，每寄出一封，就能回访那一家。你们还会帮阿棠给妈妈缝一对鞋花，替晚归的许知照亮缺了角的台阶。等周野下班，先听听他想坐下吃面，还是打包回家。两种回答都能让故事继续。

还记得入职那天吗？橘猫饭团叼走快门绳，你们连张像样的工牌照都没拍成。

三次回访之后，打字机吐出两张没署名的订单。一张红笔，一张蓝笔，写的都是「给今晚跟我一起值班的人。」

**最后两班，留给你和搭档。**

<details>
<summary>想看最后两班怎么配合？展开会透露结局</summary>

第七班，楼下的人转摇柄，楼上的人看烟花。怎么才能两个人都看到最后一朵？可以把线牵上楼，也可以用镜子把光送下来。

![同一朵烟花的两个视角。楼下的红帽只看得见信封，楼上的蓝帽看见窗外的烟花](docs/preview/有空再拍/两边的窗.jpg)

第八班，陈屿扛着脚架回来替你们拍照。只要有一人走出取景框，倒计时就会停。照片可以下载，双方都同意才会挂回阁楼。

[八个班次的走法、存档规则和试玩记录](docs/有空再拍.md)

</details>

## 在晚风镇多留一会儿

- **想逛街**，从愿望阁的圆窗下楼。去照相馆给两人递张纸条，或在江岸按 `G` 登上晚风号，和搭档在甲板上传一杯热茶。[江岸上的四家店](docs/晚风镇沿江街巷.md)　[轮渡与任务簿](docs/晚风号与任务簿.md)
- **想追后续**，在愿望阁按 `B` 进入双章互动剧场，按 `T` 回看短片。带着毕业合照回到面馆，亲手留一碗面，电话才会响。[剧情与触发条件](docs/晚风镇双章剧本与触发.md)
- **想换个玩法**，按 `K` 打开任务看板和七款小游戏。也可以在江岸按 `U` 和搭档抢伞。[借伞与抢伞](docs/借走一把伞.md)

## 项目资料

[《有空再拍》实机影片与 Remotion 工程](river-film/README.md)包括 36 秒宣传片、2 分 24 秒的八班主线和 35 秒的居民 Agent 实录。完整 Demo 含结局。制作工程另需录制素材。生成影片后，打开 `dist/有空再拍·实机影片/index.html`，按 **1** 或 **2** 回放强力风扇的两次操作，还能展开照相馆的对话和回信。

- **π客松参赛资料**　[项目说明](docs/项目说明文档.md) · [参赛版 PDF](docs/项目说明文档.pdf) · [12 页路演 PDF](docs/比赛汇报/晚风镇-比赛汇报.pdf) · [下载 PPTX（含实机动图与逐页讲稿）](docs/比赛汇报/晚风镇-比赛汇报.pptx?raw=true)
- **制作与开发**　[街坊造型](docs/晚风镇街坊造型.md) · [江岸建模](docs/晚风镇江岸模型.md) · [构建、测试与离线打包](docs/开发与验证.md)

游戏使用 Three.js、WebGL 2 和 esbuild，游玩无需 API 密钥。支持中文本机模型的 Mac 还可开启[街坊即兴对话](docs/开发与验证.md#本机对白)。公开源码包含三封心愿和双章剧场，未附带可选的 45 秒先导片。
