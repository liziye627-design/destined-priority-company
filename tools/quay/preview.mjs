// Photograph the real meshes and the camera presets used by the offline viewer.
// The plates below are built entirely from those renders.
import { openBrowser } from './browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { names } from '../../src/quay/cameras.js'

const dir = 'docs/preview/江岸建模'
mkdirSync(dir, { recursive: true })
const browser = await openBrowser()
try {
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  await p.context().setOffline(true)
  const errors = []
  p.on('pageerror', (error) => errors.push(error.message))
  await p.goto(pathToFileURL(resolve('dist/江岸模型馆.html')).href + '?manual')
  await p.waitForFunction(() => !!window.modelCheck)
  async function capture(key, index = 0, mode = 'colour', width = 1920, height = 1080, output = null) {
    if (width !== p.viewportSize().width || height !== p.viewportSize().height) {
      await p.setViewportSize({ width, height })
      await p.waitForFunction(
        ([w, h]) =>
          document.querySelector('#model').width === w && document.querySelector('#model').height === h,
        [width, height],
      )
    }
    const image = await p.evaluate(
      ({ key, index, mode }) => {
        const viewer = window.modelCheck
        viewer.choose(key, index)
        document.querySelector('[data-mode=' + mode + ']').click()
        // Fix the pose across materials, including the hanging clothes.
        if (key === 'quay' && index === 6) {
          viewer.capture([16.37, 4.903, 13.75, -1.885, 0, 36, 0.519], 2.63)
        } else {
          viewer.advance(0.41)
        }
        return document.getElementById('model').toDataURL('image/jpeg', 0.955)
      },
      { key, index, mode },
    )
    const bytes = Buffer.from(image.split(',')[1], 'base64')
    assert.ok(bytes.length > 15000, key + ' missing pixels')
    if (output) writeFileSync(dir + '/' + output + '.jpg', bytes)
    return image
  }
  const rooms = Object.entries(names).slice(1)
  const hero = await capture('quay', 0, 'colour', 1920, 1080, '临江老街')
  const interiors = []
  for (const [key, title] of rooms) interiors.push([title, await capture(key, 0, 'colour', 1600, 900, title)])
  await capture('quay', 1, 'colour', 1080, 1440, '沿江路15号')
  const studies = []
  for (const [mode, title] of [
    ['wire', '三角网格'],
    ['clay', '白模'],
    ['colour', '夜景'],
  ]) {
    studies.push([title, await capture('quay', 6, mode, 900, 814)])
  }
  const props = []
  for (const [key, shot, caption] of [
    ['quay', 2, '屋顶花园与晾衣绳'],
    ['quay', 3, '沿街橱窗与冰镇汽水'],
    ['noodles', 2, '刚盛好的面'],
    ['florist', 2, '转盘电话'],
    ['post', 2, '木制照相机'],
    ['tailor', 1, '脚踏缝纫机'],
    ['quay', 8, '7 路公交车'],
    ['quay', 9, '新安渡轮'],
  ])
    props.push([caption, await capture(key, shot, 'colour', 1120, 630)])
  assert.deepEqual(errors, [])
  const album = await browser.newPage({ viewport: { width: 1536, height: 800 } })
  async function print(title, eyebrow, html, file) {
    await album.setContent(`<!doctype html><html lang="zh-CN"><meta charset=utf-8>
    <style>
    *{box-sizing:border-box;margin:0}
    body{background:#10202a;color:#f7e5c5;font-family:"PingFang SC","Noto Sans CJK SC",sans-serif;padding:0 48px 24px}
    header,h2,footer{display:flex;justify-content:space-between;align-items:center}
    header{padding:44px 0 36px}
    h1,h2,figcaption{font-family:"Songti SC","Noto Serif CJK SC",serif;font-weight:700}
    h1{font-size:57px;letter-spacing:6px;line-height:1.1}
    h2{font-size:37px;letter-spacing:3px;margin:44px 0 22px;border-top:1px solid #48616c;padding-top:32px}
    span,aside,footer{font:500 22px/1.4 "PingFang SC","Noto Sans CJK SC",sans-serif;color:#96b9c4;letter-spacing:3px}
    b{font-size:18px;color:#152530;background:#f3c282;display:inline-block;padding:5px 14px 5px 16px;vertical-align:middle;letter-spacing:2px;margin-left:16px}
    img{width:100%;height:auto;display:block}
    section{display:grid;grid-template-columns:repeat(2,1fr);gap:18px 24px}
    .three{grid-template-columns:repeat(3,1fr)}
    .three figure img{border:1px solid #304452}
    figcaption{font-size:29px;letter-spacing:2px;color:#f4e3c6;padding:15px 0 8px;display:flex;align-items:center}
    figcaption:before{content:"";width:12px;height:12px;border-radius:50%;background:#f6b468;display:inline-block;margin:0 16px 0 2px}
    footer{border-top:1px solid #48616c;margin-top:32px;padding-top:24px;font-size:18px}
    </style><body><header><h1>${title}</h1><aside>${eyebrow}<b>2000 · 07 · 16</b></aside></header>${html}
    <footer>命中注定有限公司　/　晚风镇<span>江岸模型馆　 ·　实时三维画面</span></footer></body></html>`)
    await album.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode()))
    })
    await album.screenshot({ path: dir + '/' + file + '.jpg', fullPage: true, type: 'jpeg', quality: 94 })
    console.log(dir + '/' + file + '.jpg')
  }
  const grid = (pairs, cls = '') =>
    '<section class="' +
    cls +
    '">' +
    pairs
      .map(
        ([caption, src]) =>
          '<figure><img src="' + src + '"><figcaption>' + caption + '</figcaption></figure>',
      )
      .join('') +
    '</section>'
  await print(
    '晚风镇 · 临江老街',
    '沿江路 15 — 17 号',
    '<img src="' +
      hero +
      '"><h2>沿江路 15 号<span>西楼　/　同一视角的三种显示方式</span></h2>' +
      grid(studies, 'three') +
      '<h2>推门进店<span>室内　/　四间独立店铺</span></h2>' +
      grid(interiors),
    '江岸建模总览',
  )
  await print('沿江路 · 近看', '窗台、柜台与渡口', grid(props), '街坊物件')
} finally {
  await browser.close()
}
