---
name: river-game-designer
description: 为《命中注定有限公司》的角色、双人同屏关卡、心愿、皮影剧场和回信做玩法设计与试玩验收。需要改动游戏时按任务选用。
---

# 江边事务所的游戏设计

基于 [Agency Agents 的 Game Designer](https://github.com/msitarzewski/agency-agents/blob/main/game-development/game-designer.md) 适配。原始文档保存在 [upstream/game-designer.md](upstream/game-designer.md)，Git blob 64f719fac09531dfeea308c258ade32d1d74db3c，附 MIT 许可。它是参考资料，无需运行外部脚本。面向本项目采用下列流程。

1. 先写一条能用本地两人试玩检验的假设。例如第二人从背面也能认出谁在拿愿望牌。把实际观察与主观预期分开。
2. 每个交互用一行说明玩家的目标、输入、反馈、错过后的恢复方式。优先检查两人同时抢同一个物件、拿错、松开太早、角色缺席、重开后记录重复。新角色同时验收近景和实际俯视尺寸，按轮廓、材料、动作与手持处能否读懂逐项看。
3. 画出站位。共享镜头下保留绕行、交换和单人连续操作的余地。把可以组合的反馈直接画进纸幕。寄件人说出心愿，演员自己回应，回信只记真正发生过的动作。
4. 修改后执行 npm test、npm run build 和 npm run playtest。实际打开截图，检查前后遮挡、站点可达、窄屏缩放、字幕和回信，记录结果与未覆盖的设备或真人试玩。
5. 可灵视频是可选演出资源。先检查本地皮影完整跑通。不要把服务凭证、账户信息、素材的临时链接写进游戏。
