import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { chromium } from 'playwright-core'

const chrome =
  process.env.CHROME_PATH ||
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
  ].find((f) => existsSync(f))

const dir = join(tmpdir(), 'river-stickers-' + process.pid)
mkdirSync(dir, { recursive: true })
mkdirSync('media/stickers', { recursive: true })

const bin = join(dir, 'MakeStickers')
console.log('Compiling MakeStickers.swift...')
execFileSync('swiftc', ['-O', 'tools/MakeStickers.swift', '-o', bin], { stdio: 'inherit' })

const pngPaths = []
for (let i = 0; i < 6; i++) {
  const src = `media/people/${i}.webp`
  const outPng = join(dir, `${i}.png`)
  execFileSync(bin, [src, outPng, String(100 + i * 37)], { stdio: 'inherit' })
  pngPaths.push(outPng)
}

// Convert transparent PNGs -> crisp compact WebP via headless Chrome Canvas
const browser = await chromium.launch({
  executablePath: chrome,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
for (let i = 0; i < 6; i++) {
  const b64 = readFileSync(pngPaths[i]).toString('base64')
  const webpDataUrl = await page.evaluate(async (src) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + src
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.naturalWidth
    c.height = img.naturalHeight
    const ctx = c.getContext('2d')
    ctx.drawImage(img, 0, 0)
    return c.toDataURL('image/webp', 0.88)
  }, b64)
  const out = `media/stickers/${i}.webp`
  const buf = Buffer.from(webpDataUrl.split(',')[1], 'base64')
  writeFileSync(out, buf)
  console.log(out, (buf.length / 1024).toFixed(1) + ' KB')
}
await browser.close()
rmSync(dir, { recursive: true, force: true })
