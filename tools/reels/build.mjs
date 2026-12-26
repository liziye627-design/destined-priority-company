import { build } from 'esbuild'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { reelAssets, tracedRoutes } from './media.mjs'
import { exportBook } from './export.mjs'
import { buildSalon } from './mini/salon.mjs'
function webp(name) {
  const file = 'media/' + name + '.webp'
  return existsSync(file) ? 'data:image/webp;base64,' + readFileSync(file).toString('base64') : ''
}
export async function buildTheatre() {
  const result = await build({
    entryPoints: ['src/reels/standalone.js'],
    bundle: true,
    format: 'iife',
    target: 'es2021',
    minify: true,
    write: false,
    legalComments: 'none',
  })
  const source = result.outputFiles[0].text.replaceAll('</script', '<\\/script')
  const assets = {
    reels: reelAssets(true, webp),
    stickers: Array.from(
      { length: 6 },
      (_, i) => webp('portraits/' + i) || webp('stickers/' + i) || webp('people/' + i),
    ),
    intro: { attic: webp('intro/attic'), desk: webp('intro/desk'), umbrella: webp('intro/umbrella') },
  }
  const style = readFileSync('src/reels/theatre.css', 'utf8')
  const html = `<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>晚风镇 · 双章互动剧场</title><style>
    body{margin:0;display:grid;place-items:center;background:#102932;height:100vh;height:100dvh}
    main{position:relative;aspect-ratio:16/9;width:min(100vw,177.77778vh);width:min(100vw,177.77778dvh);container-type:inline-size}
    ${style}</style><body><main></main><script>window.riverArt=${JSON.stringify(assets).replaceAll('<', '\\u003c')};${source}</script></body></html>`
  mkdirSync('dist', { recursive: true })
  const output = 'dist/晚风镇·互动剧场.html'
  writeFileSync(output, html)
  exportBook(tracedRoutes())
  buildSalon()
  console.log(
    output,
    (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MB',
    assets.reels.lines.length + ' 个已录可灵台词编号',
  )
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await buildTheatre()
