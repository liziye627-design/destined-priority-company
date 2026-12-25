import { copyFileSync, mkdirSync, writeFileSync, chmodSync, mkdtempSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
const where = mkdtempSync(tmpdir() + '/evening-demo-')
const name = '命中注定有限公司·晚风镇'
const dir = where + '/' + name
try {
  for (const d of ['tools', 'src']) mkdirSync(dir + '/' + d, { recursive: true })
  for (const f of ['src/town.js', 'tools/local-dialogue.mjs', 'tools/portable.mjs', 'tools/Resident.swift'])
    copyFileSync(f, dir + '/' + f)
  copyFileSync('dist/index.html', dir + '/index.html')
  copyFileSync('tools/晚风镇.command', dir + '/启动本机对白.command')
  chmodSync(dir + '/启动本机对白.command', 0o755)
  writeFileSync(dir + '/package.json', '{"type":"module","private":true}\n')
  writeFileSync(
    dir + '/写给实习生.txt',
    `命中注定有限公司 · 晚风镇  0.2

直接双击 index.html 即可离线游玩。请使用支持 WebGL 2 的桌面浏览器，首选 Chrome。
在支持中文 Apple 本机语言模型的 Mac 上，安装 Node.js 22+ 和 Swift 工具链后，
可在这个目录运行 node tools/portable.mjs，或双击「启动本机对白.command」。
看到“本机 AI”字样后可点“写句话”。模型临时没有回应时，固定选项仍可继续使用。
游戏只访问本机，不消耗可灵积分。地址或浏览器改变，回信簿会分开保存。

红帽用 WASD、E、Q，蓝帽用方向键、回车、英文句号。鼠标点机关可自动走近。
首局可点左上方的伞牌，再点留声机。调唱针要等指针滑入金色区域再点一下。
任意造景，取信纸、熬封蜡、放上封信台。两样齐了再点一次盖印。
赶末班轮渡的 105 秒从插牌开始计算。读信、对话、看戏和暂停时停表。
点圆窗出门，向江边居民接委托或送信。按 J 查手帐，L 读回信，Esc 暂停或重看序章。

序章、居民插画和三段纸影短片使用可灵 AI 生成。两位实习生、饭团和江岸场景由实时 3D 程序绘制。
`,
  )
  const target = resolve('dist', name + '.zip')
  execFileSync('zip', ['-q', '-r', where + '/demo.zip', name], { cwd: where })
  copyFileSync(where + '/demo.zip', target)
  console.log(target)
} finally {
  rmSync(where, { recursive: true, force: true })
}
