import { openBrowser } from './browser.mjs'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
const browser = await openBrowser()
const dir = 'qa-captures/model/'
mkdirSync(dir, { recursive: true })
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  await p.context().setOffline(true)
  p.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) console.log(m.text().slice(0, 200))
  })
  p.on('pageerror', (e) => console.error(e.stack))
  await p.goto(pathToFileURL(resolve('dist/江岸模型馆.html')).href + '?manual')
  await p.waitForFunction(() => !!window.modelCheck, null, { timeout: 5000 })
  for (const k of process.argv.slice(2)) {
    const [place, shot = '0', mode = 'colour', w = 1120, h = 630] = k.split('-')
    await p.setViewportSize({ width: Number(w), height: Number(h) })
    await p.evaluate(
      ([place, shot, mode]) => {
        window.modelCheck.choose(place, Number(shot))
        document.querySelector('[data-mode=' + mode + ']').click()
        window.modelCheck.advance(0.31)
      },
      [place, shot, mode],
    )
    await p.screenshot({ path: dir + 'gallery-' + k + '.png', animations: 'disabled' })
    console.log(k)
  }
} finally {
  await browser.close()
}
