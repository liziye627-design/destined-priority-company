import { copyFileSync, mkdirSync, writeFileSync, chmodSync, mkdtempSync, rmSync } from 'node:fs'
import { execFileSync, spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
const where = mkdtempSync(tmpdir() + '/evening-demo-')
const painted = process.argv.includes('--painted')
const quay = process.argv.includes('--quay')
const shifts = process.argv.includes('--shifts') && !painted && !quay
const name = painted ? '晚风镇·千禧江岸' : quay ? '晚风镇·千禧江岸3D' : shifts ? '晚风镇·有空再拍·八班主线' : '命中注定有限公司·晚风镇'
const buildDir = painted ? 'dist/千禧江岸' : quay ? 'dist/江岸建模' : 'dist'
const exitLabel = painted || quay ? '回到江边' : '回到镇上'
const dir = where + '/' + name
try {
  for (const d of ['tools', 'src']) mkdirSync(dir + '/' + d, { recursive: true })
  for (const f of ['src/town.js', 'src/district.js', 'src/rain.js', 'src/dialogue.js', 'tools/local-dialogue.mjs', 'tools/portable.mjs', 'tools/Resident.swift'])
    copyFileSync(f, dir + '/' + f)
  copyFileSync(buildDir + '/index.html', dir + '/index.html')
  copyFileSync(buildDir + '/序章直达.html', dir + '/序章直达.html')
  copyFileSync(buildDir + '/江岸直达.html', dir + '/江岸直达.html')
  copyFileSync(buildDir + '/轮渡直达.html', dir + '/轮渡直达.html')
  copyFileSync(buildDir + '/江岸人物志.html', dir + '/江岸人物志.html')
  copyFileSync(buildDir + '/心愿扭蛋机.html', dir + '/心愿扭蛋机.html')
  copyFileSync(buildDir + '/有空再拍.html', dir + '/有空再拍.html')
  if (painted) copyFileSync('docs/preview/江岸/江岸与四家小店.jpg', dir + '/江岸与四家小店.jpg')
  else copyFileSync('dist/江岸模型馆.html', dir + '/江岸模型馆.html')
  copyFileSync('tools/晚风镇.command', dir + '/启动本机对白.command')
  chmodSync(dir + '/启动本机对白.command', 0o755)
  writeFileSync(dir + '/package.json', '{"type":"module","private":true}\n')
  writeFileSync(
    dir + '/写给实习生.txt',
    `命中注定有限公司 · 晚风镇  0.2${painted ? '　千禧江岸插画版' : quay ? '　千禧江岸 3D 版' : shifts ? '　有空再拍 · 八班主线' : ''}

直接双击 index.html 即可离线游玩。请使用支持 WebGL 2 的桌面浏览器，首选 Chrome。
双击「有空再拍.html」直接玩八班主线。游戏里按 N 翻排班簿，点班次就能看到下一处工位。
三封初信可以任选顺序，每寄完一封就能去回访。星光照常解锁。第八班拍好的照片可以另存。
想跟着一对街坊走下去，可以先去 01、04，再走 02、05 和 03、06，最后是 07、08。
红帽用 WASD 和 E，蓝帽用方向键和回车。也可以一个人点两边的工位。空格可跳过纸烟花和倒数。
在相机前，两人都点头才能把照片挂上阁楼。各留一张也能下班。下次按 N，翻到 08 仍能保存照片。
首次开场会自动推门。已有存档可以打开「序章直达.html」。按 Esc 跳过，T 打开剧情回看。
想先逛老街，可在同一目录双击「江岸直达.html」。点店招进门，点下方「${exitLabel}」出店。
面馆能给夜班客人留面，花铺能接电话，照相馆能冲印进门前的街景，裁缝铺能缝布花。
在江边或店里按 V 暂停看风景。再按 V 或点画面返回。${painted ? '想先看实机图，打开「江岸与四家小店.jpg」。' : '按住鼠标右键水平拖动可以转动镜头，按 0 回正。\n双击「江岸模型馆.html」可随意转动缩放、换白模、导出场景。点左下角镜头名可选单体。'}
在支持中文 Apple 本机语言模型的 Mac 上，安装 Node.js 22+ 和 Swift 工具链后，
可在这个目录运行 node tools/portable.mjs，或双击「启动本机对白.command」。
看到“本机 AI”字样后可点“写句话”。模型临时没有回应时，固定选项仍可继续使用。
游戏只访问本机，不消耗可灵积分。地址或浏览器改变，回信簿会分开保存。

红帽用 WASD、E、Q，蓝帽用方向键、回车、英文句号。鼠标点机关可自动走近。
想直接接单，双击「心愿扭蛋机.html」。平时从阁楼左上角的机器进去。
乘船时可直接打开「轮渡直达.html」。从江岸点「登船」或按 G，两人会一起走到码头上船。
找周野接下值班单。左右舷接灯，给祝岚送热茶，或用三脚架拍照。办好再找周野盖章。
按 K 查任务。向右翻开「值班单」，向左看小游戏。用 W/S 或上下键选单，Q 或英文句号追踪，E 或回车确认。
按 H 或点底部提示，每次走到下一处。长期任务完成后回看板领奖。街坊送件和轮渡盖章的首奖自动到账。
甲板上按 K 直接看船票。盖满三枚船章能看江心灯会。相片可点开保存，重拍会保留第一张。
已盖印的心愿能投进船邮筒。上船暂停岸上的倒计时，迟到的信仍会在清晨送达。按 G 走到舷梯下船。
同一浏览器再次打开原路径可继续已接心愿和委托。灯、热茶和快门等短时操作需要重来。
拖黄铜旋钮或点图案选心愿。空格跳过开蛋，Esc 退回阁楼。选「先拿着」可以和搭档互换。
选「接单上班」会自动走到留声机。调唱针要等指针滑入金色区域再点一下。
任意造景，取信纸、熬封蜡、放上封信台。两样齐了再点一次盖印。
赶末班轮渡的 105 秒从放入扭蛋开始计算。读信、对话、看戏、查任务和上船时停表。
点圆窗出门，向江边居民接委托或送信。按 J 查手帐，L 读回信，Esc 暂停或重看序章。

双击「江岸人物志.html」或在游戏里按 C 打开角色册。上下键翻页，左右键转身，点「小动作」看六位街坊的习惯。
三封心愿沿用原片的普通话旁白。人物按《差一点》和居民原图统一重绘，影片解码失败时由同一组画面和字幕继续放映。开场影片和居民原图来自可灵，动画原画与六张透明立绘由 ImageGen 绘制。${painted ? '江岸和四家小店的背景由 ImageGen 绘制。' : ''}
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
