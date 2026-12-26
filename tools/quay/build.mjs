import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const read = (f) => readFileSync(f, 'utf8')
export async function buildGallery() {
  const result = await build({
    entryPoints: ['src/quay/gallery.js'],
    bundle: true,
    format: 'iife',
    target: ['es2021'],
    minify: true,
    write: false,
    legalComments: 'none',
  })
  const js = result.outputFiles[0].text.replaceAll('</script', '<\\/script')
  const html = read('src/quay/gallery.html')
    .replace('<!--STYLE-->', () => '<style>' + read('src/quay/gallery.css') + '</style>')
    .replace('<!--VIEWER-->', () => '<script>' + js + '</script>')
    .replace('</html>', () => '<!--\n' + read('node_modules/three/LICENSE') + '\n--></html>')
  mkdirSync('dist', { recursive: true })
  writeFileSync('dist/江岸模型馆.html', html)
  console.log('dist/江岸模型馆.html', (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MB')
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await buildGallery()
