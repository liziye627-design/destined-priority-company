// Format conversion only. Keep the original painted alpha, including thin hairs.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { profiles } from '../src/residents/profiles.js'
import { openBrowser } from './quay/browser.mjs'

const browser = await openBrowser()
try {
  const page = await browser.newPage()
  mkdirSync('media/portraits', { recursive: true })
  for (const [i, { slug }] of profiles.entries()) {
    const png = readFileSync(`art/residents/portraits/${slug}.png`)
    const result = await page.evaluate(async (src) => {
      const img = new Image()
      img.src = src
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const c = canvas.getContext('2d')
      c.drawImage(img, 0, 0)
      const data = c.getImageData(0, 0, canvas.width, canvas.height).data
      let visible = 0
      for (let j = 3; j < data.length; j += 4) if (data[j] >= 128) visible++
      return { width: canvas.width, height: canvas.height, coverage: 4 * visible / data.length,
        webp: canvas.toDataURL('image/webp', 0.91) }
    }, 'data:image/png;base64,' + png.toString('base64'))
    const { width, height, coverage, webp } = result
    assert.ok(coverage > 0.36 && coverage < 0.9, slug + ' silhouette')
    assert.ok(width >= 768 && height >= 1024, slug + ' portrait resolution')
    assert.match(webp, /^data:image\/webp;base64,/)
    const bytes = Buffer.from(webp.split(',')[1], 'base64')
    writeFileSync(`media/portraits/${i}.webp`, bytes)
    console.log(slug, width, height, (coverage * 100).toFixed(1) + '%', Math.ceil(bytes.length / 1024) + ' KiB')
  }
} finally {
  await browser.close()
}
