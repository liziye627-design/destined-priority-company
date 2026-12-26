// Run after npm run playtest:painted. Use only the unmodified frames captured from the game.
import { chromium } from 'playwright-core'
import { readFileSync, mkdirSync, existsSync } from 'node:fs'
const chrome =
  process.env.CHROME_PATH ||
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
    process.env.PROGRAMFILES + '\\Google\\Chrome\\Application\\chrome.exe',
  ].find((f) => existsSync(f))
const br = await chromium.launch({ executablePath: chrome })
const p = await br.newPage({ viewport: { width: 1536, height: 2160 } })
const dir = 'docs/preview/江岸/'
const path = (key) =>
  'data:image/png;base64,' + readFileSync('qa-captures/painted/' + key + '.png').toString('base64')
const indoors = [
  ['43-noodles', '晚风面馆', '给下夜班的许知留一碗面。'],
  ['45-florist', '花信铺', '听听老电话那头，谁想留一枝白山茶。'],
  ['47-photo', '拾光照相馆', '把进店前的那个瞬间，冲成一张彩照。'],
  ['49-tailor', '祝岚裁缝铺', '缝一枚布花，看看门框上的身高刻度。'],
]
const stream = (id) => '<img src="' + path(id) + '">'
try {
  mkdirSync(dir, { recursive: true })
  await p.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
 <style>
 *{box-sizing:border-box}body{margin:0;color:#172e3c;font:500 21px "PingFang SC",sans-serif}
 main{padding:0 48px 34px;background:#fcf4e5;border-top:14px solid #143344}
 header,footer,.tag,figcaption{display:flex;align-items:center}
 header{height:134px;gap:24px}
 h1{font:900 60px/1.08 "Songti SC",serif;letter-spacing:6px;margin:0}
 .bar{height:40px;border-right:1px solid #9c8164}
 header p{font:700 31px "Songti SC",serif;letter-spacing:3px}
 time{font:600 23px "Avenir Next",sans-serif;letter-spacing:3px;color:#933f27;border:2px solid;border-radius:4px;padding:8px 14px}
 .spacer{flex:1}
 .film{letter-spacing:3px;font:600 20px "PingFang SC";color:#4f6068}
 img{display:block;width:100%;aspect-ratio:16/9}
 section{display:grid;grid-template-columns:1fr 1fr;gap:28px 24px;padding:0 0 22px}
 figure{margin:0}
 figcaption{height:64px;gap:15px;white-space:nowrap}
 strong{font-family:"Songti SC",serif;font-size:29px;color:#1c3c49;letter-spacing:2px}
 mark{background:none;color:#a04d33;font:700 22px/1 "Courier New"}
 .desc{color:#53493d;font-size:20px}
 .tag{height:106px;gap:22px}
 .tag span{font-weight:650;letter-spacing:2px}
 .rule{flex:1;height:1px;background:#ae9774}
 .tag small{font-size:19px;color:#675337;letter-spacing:1px}
 footer{border-top:1px solid #ae9774;padding-top:24px;font-size:20px;letter-spacing:1px;color:#655643}
 footer b{font-size:21px;color:#1d414b;letter-spacing:3px}
 svg{width:68px;height:65px;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;fill:none;stroke:#244c59}
 </style>
 <main>
 <header><svg viewBox="0 0 32 32"><path d="M3 20h26l-5 5H8zM7 19v-7h16v7M11 12V7h8v5M12 15v2m5-2v2m4-2v2M4 28q3-2 6 0t6 0 6 0 6 0"/><path stroke="#c2643d" d="M18 7V2l5 2-5 1"/></svg><h1>晚风镇</h1><i class="bar"></i><p>临江老街的夏夜</p><div class="spacer"></div><span class="film">命中注定有限公司　·　实机画面</span><time>2000.07</time></header>
 ${stream('40-quay')}
 <div class="tag"><span>沿街四家店</span><i class="rule"></i><small>点店招一起进门　 /　 点柜台互动　 /　 从画面下方回到江边</small></div>
 <section>${indoors.map(([id, name, line], i) => '<figure>' + stream(id) + '<figcaption><mark>0' + (i + 1) + '</mark><strong>' + name + '</strong><span class="desc">' + line + '</span></figcaption></figure>').join('')}</section>
 <footer><b>晚风镇　·　江岸</b><div class="spacer"></div>按 V 隐去人物和提示，静静看一会儿风景。再按 V 或点画面返回。</footer>
 </main></html>`)
  await p.evaluate(() => document.fonts.ready)
  const area = p.locator('main')
  await p.evaluate(() => Promise.all([...document.images].map((img) => img.decode())))
  await area.screenshot({ path: dir + '江岸与四家小店.jpg', quality: 96 })
  await p.setViewportSize({ width: 1440, height: 810 })
  for (const [id, file] of [
    ['40-quay', '临江老街'],
    ['41-riverside', '江岸赏景'],
    ['36-river', '冒雨送信'],
    ['36c-rain-evening', '雨后江岸'],
    ['36b-window-rain', '雨夜窗边'],
    ['48-developed', '街景冲印'],
    ...indoors,
  ]) {
    await p.setContent('<body style="margin:0">' + stream(id) + '</body>')
    await p.locator('img').evaluate((img) => img.decode())
    await p.screenshot({ path: dir + file + '.jpg', quality: 94 })
  }
  console.log(dir + '江岸与四家小店.jpg')
} finally {
  await br.close()
}
