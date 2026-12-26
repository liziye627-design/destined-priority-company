# 晚风镇 · 江岸人物素材

解压后先打开素材包根目录的「江岸人物志.html」。按 1 到 6 选人，拖动看侧面和背面，点「放大」看脸与手。点表情或动作即可切换，点「定格」停在当前姿势。看样页离线运行，查看实时模型需要 WebGL 2。

| 人物 | 半身立绘 | 带动作模型 | 招牌动作 | 动作名 |
| --- | --- | --- | --- | --- |
| 陈屿 | [透明 PNG](portraits/chen-yu.png) | [GLB](models/chen-yu.glb) | [擦镜头](models/chen-yu-gesture.png) | `wipe_lens` |
| 林夏 | [透明 PNG](portraits/lin-xia.png) | [GLB](models/lin-xia.glb) | [拿画本挡脸](models/lin-xia-gesture.png) | `hide_sketch` |
| 阿棠 | [透明 PNG](portraits/a-tang.png) | [GLB](models/a-tang.glb) | [嘘，别说](models/a-tang-gesture.png) | `keep_secret` |
| 祝岚 | [透明 PNG](portraits/zhu-lan.png) | [GLB](models/zhu-lan.glb) | [引线](models/zhu-lan-gesture.png) | `draw_thread` |
| 周野 | [透明 PNG](portraits/zhou-ye.png) | [GLB](models/zhou-ye.glb) | [扶帽递票](models/zhou-ye-gesture.png) | `tip_cap` |
| 许知 | [透明 PNG](portraits/xu-zhi.png) | [GLB](models/xu-zhi.glb) | [捧杯暖手](models/xu-zhi-gesture.png) | `warm_hands` |

## 文件与使用

- [portraits](portraits) 存放透明原图。游戏采用[同序号 WebP](../../media/portraits)，从 0 开始编号。两个角色对视时，右侧立绘在界面里水平翻转，文件保持原方向。[立绘制作记录](立绘提示词.md)列有来源和逐人提示词。
- [models](models) 中的 GLB 使用 glTF 2.0 部件节点动画，Y 轴向上，正面朝向 +Z。各自包含待机 `idle`、小跑 `walk`、表中的招牌动作、微笑 `smile`、害羞 `shy`、吃惊 `shock`。载入时选一段播放。手、衣袖、物件和头发分部件运动，按节点编辑即可。没有通用人体骨骼。
- 同目录的 `-front`、`-side`、`-back`、`-gesture` 分别是正面、侧面、背面、招牌动作，均为 1024 × 1024 透明 PNG。不同查看器的灯光、绒面和投影会有差异。模型和看样页展示日常服装，祝岚的白山茶胸针在游戏里随送达记录出现。
- [expressions](expressions) 存放每人四张独立 SVG，对应平常 `idle`、高兴 `happy`、害羞 `shy` 和吃惊 `shock`。可直接打开或导入矢量编辑器。
- [puppets](puppets) 里的六张透明 PNG 取自程序皮影。工坊纸幕、接雨、放飞纸飞机、推影子和无影片时的放映都使用这些纸偶。[三幕预览](../../docs/preview/江岸人物志/纸影小剧场.jpg)里可以看到实际画面。

[立绘与模型总览](../../docs/preview/江岸人物志/江岸人物志.jpg) · [三视图](../../docs/preview/江岸人物志/模型三视图.jpg) · [表情表](../../docs/preview/江岸人物志/表情贴纸.jpg) · [角色造型与试玩记录](../../docs/晚风镇街坊造型.md)

在源码仓库里，造型与动作在 `src/residents/`，表情在 `src/chibi.js`。运行 `npm run residents` 重导模型和立绘，`npm run preview:residents` 重导表情和总览，`npm run pack:residents` 打包。改动游戏后另行运行 `npm run build` 和 `npm run test:residents`。
