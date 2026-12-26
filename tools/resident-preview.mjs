// Compose the cast sheets from the original cutouts and the validated 3D renders.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { residents } from '../src/town.js'
import { profiles } from '../src/residents/profiles.js'
import { wishes } from '../src/story.js'
import { chibiSticker } from '../src/chibi.js'
import { openBrowser } from './quay/browser.mjs'

const out = 'docs/preview/江岸人物志'
const assets = 'art/residents'
const moods = { idle: '平常', happy: '高兴', shy: '害羞', shock: '吃惊' }
mkdirSync(out, { recursive: true })
mkdirSync(assets + '/expressions', { recursive: true })
mkdirSync(assets + '/puppets', { recursive: true })
const rows = residents.map(({ i, name, job, wish }) => {
  const { slug, color, cue } = profiles[i]
  const icons = {}
  for (const mood of Object.keys(moods)) {
    const svg = chibiSticker(i, mood)
    writeFileSync(`${assets}/expressions/${slug}-${mood}.svg`, svg + '\n')
    icons[mood] = svg
  }
  return { i, name, job: job.split(' · ')[0], title: wishes[wish].title, slug, color, cue, icons }
})

const image = path => `<img src="data:image/png;base64,${readFileSync(assets + '/' + path + '.png').toString('base64')}">`
const model = (actor, pose) => image('models/' + actor.slug + '-' + pose)
const columns = make => rows.map(r => `<article style="--ink:${r.color}">${make(r)}</article>`).join('')
const header = text => `<header><h1>${text}</h1><em>晚风镇</em><i></i>
  <strong>命中注定有限公司</strong><small>2000　·　07</small></header>`
const names = `<div class="names grid">${columns(r => `<h2>${r.name}</h2><small>${r.job}</small>`)}</div>`
const css = `
 * {box-sizing:border-box}
 body {margin:0;background:#fbf4e6;color:#3d2e29;font:600 24px "PingFang SC","Noto Sans CJK SC",sans-serif}
 main {padding:0 66px 54px;border-top:14px solid #293e47;
    background:radial-gradient(ellipse at 65% -15%,#fffef2,transparent 66%),linear-gradient(160deg,#fff4df,#f8ead4)}
 header {display:flex;align-items:center;gap:30px;height:140px}
 h1,h2,h3,strong {font-family:"Songti SC","Noto Serif CJK SC",serif;margin:0}
 h1 {font-size:67px;letter-spacing:9px;color:#233d48}
 header i {flex:1;border-bottom:1px solid #a47d58;height:7px;border-top:2px solid #a47d58}
 header strong {font-size:30px;letter-spacing:6px}
 header small {color:#835440;font:600 24px "Avenir Next",sans-serif;letter-spacing:3px}
 em {font:800 27px "Kaiti SC","Songti SC",serif;color:#ac4931;border:3px double;padding:4px 8px;letter-spacing:3px;transform:rotate(-6deg)}
 .grid {display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}
 article {position:relative;display:flex;align-items:center;justify-content:center;flex-direction:column}
 h2 {color:var(--ink);font-size:42px;letter-spacing:8px;text-indent:8px}
 .names {border-top:2px solid #b99974}
 .names article {padding:20px 0 6px}
 .names small {font:500 22px "PingFang SC",sans-serif;color:#644834;letter-spacing:4px;margin-top:6px}
 .pairs {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
 section {position:relative;overflow:hidden;background:linear-gradient(165deg,#f4e2bd,#dbb797)}
 section:first-child {background:linear-gradient(150deg,#dfede4,#b6c4cd)}
 section:nth-child(2){background:linear-gradient(160deg,#f0e6cb,#c2c8a5)}
 section::before {content:"";inset:0;position:absolute;
   background:radial-gradient(circle,#5d3d1a30 .9px,transparent 1.25px) 0 0/7px 7px}
 h3 {position:relative;text-align:center;font-size:32px;letter-spacing:4px;line-height:2.1}
 h3::before,h3::after {content:"✦";font-size:19px;margin:0 18px;vertical-align:middle;color:#886141}
 .portraits{position:relative;display:flex;height:425px}
 .portraits img {position:absolute;bottom:0;width:55%;left:-3%;filter:drop-shadow(3px 4px 6px #57341d29)}
 .portraits img + img{left:auto;right:-3%;transform:scaleX(-1)}
 .poses {border-bottom:1px solid #b8936b;padding-bottom:30px}
 .poses img {width:392px;position:relative;margin-top:-3px;filter:drop-shadow(1px 5px 3px #54352623)}
 .poses article::before{content:"";position:absolute;bottom:76px;left:20%;width:60%;height:28px;background:radial-gradient(ellipse,#60422c50,transparent 68%)}
 .poses span {font:700 27px "Kaiti SC","KaiTi",serif;letter-spacing:2px;color:var(--ink);margin-top:-9px}
 .views img{width:384px}
 .views .grid:not(:last-child){border-bottom:1px dotted #ba9c7f}
 .faces .grid{border-top:1px dotted #b69479;padding-top:12px}
 .faces svg{width:200px;overflow:visible}
 .faces h3{font-size:24px}
 .prints img{width:100%;display:block}
 .prints {margin-bottom:28px}
 .puppets img{width:386px}
 .puppets {border-bottom:1px solid #b8936b}
`
const browser = await openBrowser()
try {
  const p = await browser.newPage({ viewport: { width: 1920, height: 520 } })
  await p.context().setOffline(true)
  async function sheet(name, content) {
    await p.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>${css}</style>
      <main>${content}</main></html>`)
    const errors = await p.evaluate(async () => {
      await document.fonts.ready
      const problems = []
      const c = document.createElement('canvas')
      const ctx = c.getContext('2d', { willReadFrequently: true })
      for (const img of document.images) {
        await img.decode()
        const w = c.width = img.naturalWidth, h = c.height = img.naturalHeight
        if (img.closest('.portraits,.prints')) continue
        ctx.drawImage(img, 0, 0)
        const pixels = ctx.getImageData(0, 0, w, h).data
        let count = 0, edge = false
        for (let j = 3, i = 0; j < pixels.length; j += 4, i++) {
          if (pixels[j] < 128) continue
          count++
          if (i < w || i >= w * (h-1) || i % w === 0 || i % w === w-1) edge = true
        }
        if (w !== 1024 || h !== 1024 || count < w * h * 0.1 || edge) problems.push({ w, h, count, edge })
      }
      return problems
    })
    assert.deepEqual(errors, [], name + ' missing or cropped models')
    await p.screenshot({ path: out + '/' + name + '.jpg', quality: 95, fullPage: true })
    console.log(name, await p.locator('main').boundingBox())
  }
  const pairs = [0, 2, 4].map(i => `<section><h3>${rows[i].title}</h3><div class="portraits">
    ${image('portraits/' + rows[i].slug)}${image('portraits/' + rows[i+1].slug)}</div></section>`).join('')
  await sheet('江岸人物志', header('江岸人物志') + `<div class="pairs">${pairs}</div>` + names +
    `<div class="grid poses">${columns(r => model(r, 'gesture') + `<span>${r.cue}</span>`)}</div>`)
  await sheet('模型三视图', header('街坊三视图') + names + `<div class="views">` +
    ['front', 'side', 'back'].map(pose => `<div class="grid">${columns(r => model(r, pose))}</div>`).join('') + '</div>')
  await sheet('表情贴纸', header('街坊表情贴纸') + names + `<div class="faces">` +
    Object.entries(moods).map(([mood, label]) =>
      `<h3>${label}</h3><div class="grid">${columns(r => r.icons[mood])}</div>`).join('') + '</div>')

  // Capture the procedural stage without the optional movies. Keep the
  // animated drawing functions in the game as the sole source of cutouts.
  const source = await build({
    entryPoints: ['src/paper.js'], bundle: true, format: 'iife', globalName: 'paper', write: false,
  })
  await p.addScriptTag({ content: source.outputFiles[0].text })
  const { cutouts, scenes } = await p.evaluate(() => {
    const c = document.createElement('canvas')
    const ctx = c.getContext('2d')
    c.width = c.height = 1024
    const cutouts = ['camera', 'sketch', 'flower', 'sew', 'ticket', 'cup'].map((pose, i) => {
      ctx.clearRect(0, 0, 1024, 1024)
      const side = i % 2 ? -1 : 1
      const x = 512 - side * [26, 44, 8, 9, 0, -12][i] * 2.45
      window.paper.puppet(ctx, i, x, 935, 2.43 * side, 0.61, pose)
      return c.toDataURL()
    })
    c.width = 1120
    c.height = 630
    const scenes = [1.6, 4.5, 6.1].map((t, id) => {
      window.paper.picture(ctx, t, { id, playing: true })
      return c.toDataURL('image/jpeg', .96)
    })
    return { cutouts, scenes }
  })
  for (const { i, slug } of rows)
    writeFileSync(`${assets}/puppets/${slug}.png`, Buffer.from(cutouts[i].split(',')[1], 'base64'))
  const screens = scenes.map((url, i) =>
    `<section><h3>${wishes[i].title}</h3><img src="${url}"></section>`).join('')
  await sheet('纸影小剧场', header('纸影小剧场') + `<div class="pairs prints">${screens}</div>` + names +
    `<div class="grid puppets">${columns(r => image('puppets/' + r.slug))}</div>`)
} finally {
  await browser.close()
}
