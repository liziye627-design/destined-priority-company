import { copyFileSync, mkdirSync, writeFileSync, chmodSync, mkdtempSync, rmSync } from 'node:fs'
import { execFileSync, spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
const where = mkdtempSync(tmpdir() + '/evening-demo-')
const painted = process.argv.includes('--painted')
const quay = process.argv.includes('--quay')
const name = painted ? '晚风镇·千禧江岸' : quay ? '晚风镇·千禧江岸3D' : '命中注定有限公司·晚风镇'
const buildDir = painted ? 'dist/千禧江岸' : quay ? 'dist/江岸建模' : 'dist'
const exitLabel = painted || quay ? '回到江边' : '回到镇上'
const dir = where + '/' + name
try {
  for (const d of ['tools', 'src']) mkdirSync(dir + '/' + d, { recursive: true })
  for (const f of ['src/town.js', 'src/district.js', 'src/dialogue.js', 'tools/local-dialogue.mjs', 'tools/portable.mjs', 'tools/Resident.swift'])
    copyFileSync(f, dir + '/' + f)
  copyFileSync(buildDir + '/index.html', dir + '/index.html')
  copyFileSync(buildDir + '/江岸直达.html', dir + '/江岸直达.html')
  if (painted) copyFileSync('docs/preview/江岸/江岸与四家小店.jpg', dir + '/江岸与四家小店.jpg')
  else copyFileSync('dist/江岸模型馆.html', dir + '/江岸模型馆.html')
  copyFileSync('tools/晚风镇.command', dir + '/启动本机对白.command')
  chmodSync(dir + '/启动本机对白.command', 0o755)
  writeFileSync(dir + '/package.json', '{"type":"module","private":true}\n')
  writeFileSync(
    dir + '/写给实习生.txt',
    `命中注定有限公司 · 晚风镇  0.2${painted ? '　千禧江岸插画版' : quay ? '　千禧江岸 3D 版' : ''}

直接双击 index.html 即可离线游玩。请使用支持 WebGL 2 的桌面浏览器，首选 Chrome。
想先逛老街，可在同一目录双击「江岸直达.html」。点店招进门，点下方「${exitLabel}」出店。
面馆能给夜班客人留面，花铺能接电话，照相馆能冲印进门前的街景，裁缝铺能缝布花。
在江边或店里按 V 暂停看风景。再按 V 或点画面返回。${painted ? '想先看实机图，打开「江岸与四家小店.jpg」。' : '按住鼠标右键水平拖动可以转动镜头，按 0 回正。\n双击「江岸模型馆.html」可随意转动缩放、换白模、导出场景。点左下角镜头名可选单体。'}
在支持中文 Apple 本机语言模型的 Mac 上，安装 Node.js 22+ 和 Swift 工具链后，
可在这个目录运行 node tools/portable.mjs，或双击「启动本机对白.command」。
看到“本机 AI”字样后可点“写句话”。模型临时没有回应时，固定选项仍可继续使用。
游戏只访问本机，不消耗可灵积分。地址或浏览器改变，回信簿会分开保存。

红帽用 WASD、E、Q，蓝帽用方向键、回车、英文句号。鼠标点机关可自动走近。
首局可点左上方的伞牌，再点留声机。调唱针要等指针滑入金色区域再点一下。
任意造景，取信纸、熬封蜡、放上封信台。两样齐了再点一次盖印。
赶末班轮渡的 105 秒从插牌开始计算。读信、对话、看戏和暂停时停表。
点圆窗出门，向江边居民接委托或送信。按 J 查手帐，L 读回信，Esc 暂停或重看序章。

序章、居民插画和可选的三段纸影短片使用可灵 AI 生成。没有短片时，游戏会现场绘制皮影并显示字幕。${painted ? '江岸和四家小店的背景由 ImageGen 绘制。' : ''}
两位实习生、饭团、街坊、轮渡和互动道具由实时 3D 程序绘制。
`,
  )
  const target = resolve('dist', name + '.zip')
  // The macOS zip utility writes Chinese names without the UTF-8 flag.
  // Set it via zipfile so the launcher and preview also extract on Windows.
  const python = process.platform === 'win32' ? 'python' : 'python3'
  if (spawnSync(python, ['--version']).status === 0)
    execFileSync(python, ['-m', 'zipfile', '-c', 'demo.zip', name], { cwd: where })
  else execFileSync('zip', ['-q', '-r', 'demo.zip', name], { cwd: where })
  copyFileSync(where + '/demo.zip', target)
  console.log(target)
} finally {
  rmSync(where, { recursive: true, force: true })
}
