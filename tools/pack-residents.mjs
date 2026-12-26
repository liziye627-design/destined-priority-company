import { build } from 'esbuild'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { execFileSync, spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { profiles } from '../src/residents/profiles.js'

const result = await build({
  entryPoints: ['src/residents/showcase.js'],
  bundle: true, format: 'iife', target: 'es2021', minify: true, write: false, legalComments: 'none',
})
const title = '晚风镇·江岸人物志'
const packName = '晚风镇·江岸人物素材'
const portraits = profiles.map((_, i) => 'data:image/webp;base64,' + readFileSync(`media/portraits/${i}.webp`).toString('base64'))
const text = f => readFileSync(f, 'utf8')
const css = text('src/residents/showcase.css')
const code = `window.ink=${JSON.stringify(portraits)};\n${result.outputFiles[0].text}`
const license = text('node_modules/three/LICENSE')
const html = text('src/residents/showcase.html')
  .replace('/*STYLE*/', () => css)
  .replace('/*SCRIPT*/', () => `/* Three.js\n${license}*/\n${code.replaceAll('</script', '<\\/script')}`)
mkdirSync('dist', { recursive: true })
const viewer = `dist/${title}.html`
writeFileSync(viewer, html)
console.log(viewer, (Buffer.byteLength(html) / 1048576).toFixed(2), 'MiB')

if (!process.argv.includes('--preview')) {
  const root = mkdtempSync(join(tmpdir(), 'river-cast-'))
  const target = join(root, packName)
  const include = (file, path = file) => {
    const dest = join(target, path)
    mkdirSync(dirname(dest), { recursive: true })
    copyFileSync(file, dest)
  }
  try {
    include(viewer, '江岸人物志.html')
    include('art/residents/README.md')
    include('art/residents/立绘提示词.md')
    include('docs/晚风镇街坊造型.md')
    for (const name of ['江岸人物志', '改造前后', '模型三视图', '表情贴纸', '纸影小剧场', '居民对话', '母女同页', '江岸远景'])
      include(`docs/preview/江岸人物志/${name}.jpg`)
    for (const [i, { slug }] of profiles.entries()) {
      include(`media/portraits/${i}.webp`)
      include(`media/people/${i}.webp`)
      include(`art/residents/portraits/${slug}.png`)
      include(`art/residents/puppets/${slug}.png`)
      include(`art/residents/models/${slug}.glb`)
      for (const dir of ['front', 'side', 'back', 'gesture']) include(`art/residents/models/${slug}-${dir}.png`)
      for (const mood of ['idle', 'happy', 'shy', 'shock']) include(`art/residents/expressions/${slug}-${mood}.svg`)
    }
    writeFileSync(join(target, '打开说明.txt'), `晚风镇 · 江岸人物素材

双击「江岸人物志.html」逐个查看角色。使用支持 WebGL 2 的桌面浏览器即可离线转动模型。
想看六人合照、对比图和三视图，请打开 docs/preview/江岸人物志。
透明立绘、独立模型、可编辑表情和动作索引在 art/residents 里。
media/people 是原来的带背景照片，media/portraits 是游戏用的新透明立绘。
本包只含人物素材，玩游戏请打开另附的离线试玩包。
`)
    const python = process.platform === 'win32' ? 'python' : 'python3'
    if (spawnSync(python, ['--version']).status === 0)
      execFileSync(python, ['-m', 'zipfile', '-c', 'cast.zip', packName], { cwd: root })
    else execFileSync('zip', ['-qr', 'cast.zip', packName], { cwd: root })
    copyFileSync(join(root, 'cast.zip'), `dist/${packName}.zip`)
    console.log(`dist/${packName}.zip`)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}
