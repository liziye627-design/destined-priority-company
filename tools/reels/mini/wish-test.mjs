// Play all three stories on the real exported page. Corrupt only the test
// browser's in-memory URLs. No film files or personal saves are touched.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { openBrowser } from '../../quay/browser.mjs'
import { wishes } from '../../../src/story.js'

const file = pathToFileURL(resolve(process.argv[2] || 'dist/index.html')).href
const browser = await openBrowser()
const page = await browser.newPage({viewport:{width:1280,height:720}})
const issues = []
const marks = [[3.6,7.1,14.4,17.8],[2.4,6.4,10.8],[1.3,6.2,11.1]]
const step = ms => page.evaluate(t=>window.advanceTime(t),ms)
const save = () => page.evaluate(()=>JSON.stringify(localStorage))
const state = () => page.evaluate(()=>JSON.parse(window.render_game_to_text()))
const shot = async name => {
  await page.locator('#film').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)))
  await page.screenshot({path:'qa-captures/reels/wish-'+name+'.png'})
}
mkdirSync('qa-captures/reels',{recursive:true})
page.setDefaultTimeout(15000)
page.on('pageerror',e=>issues.push(e.message))
page.on('request',r=>{ if(/^https?:/.test(r.url()))issues.push(r.url().slice(0,80)) })
await page.context().setOffline(true)
try {
  await page.goto(file+'?manual')
  await page.keyboard.press('Escape')
  await step(1)
  await page.evaluate(()=>{
    localStorage.setItem('river.attic.v1',JSON.stringify([0,1,2].map(id=>({
      id, effects:['photo'], no:3-id, late:false, stars:3, method:'post',
    }))))
  })
  await page.reload()
  await step(1)
  assert.equal((await state()).overlay,null)
  await page.keyboard.press('t')
  const saved = await save()
  const films = page.locator('[data-watch^=film]')
  assert.equal(await films.count(),3)
  await page.evaluate(async()=>{
    await Promise.all(Array.from(document.querySelectorAll('[data-watch^=film] img'),image=>image.decode()))
    window.speaking=[]
    if (window.speechSynthesis) speechSynthesis.speak = item=>window.speaking.push(item.text)
  })
  await shot('archive')
  for (const [id,times] of marks.entries()) {
    const wish=wishes[id]
    const watch=page.locator('[data-watch=film'+id+']')
    const caption=page.locator('#caption')
    assert.ok((await watch.textContent()).includes(wish.title))
    assert.ok(await watch.locator('img').evaluate((el,id)=>el.src===window.riverArt.wishArt.films[id].cover,id))
    await watch.click()
    await page.waitForFunction(id=>{
      const v=document.querySelector('#kling')
      return v.currentSrc===window.paperFilm[id]&&!v.hidden&&v.readyState>=2&&v.videoHeight===480
    },id)
    await step(times[1]*1000)
    await page.waitForFunction(()=>!document.querySelector('#kling').seeking)
    await shot(id+'-movie')
    await page.keyboard.press('Escape')
    assert.equal((await state()).overlay,'archive')
    // Both a missing movie and a decoding error must preserve the narration.
    await page.evaluate(id=>{window.paperFilm[id]=id?'data:video/mp4;base64,AAAA':''},id)
    await watch.click()
    await page.waitForFunction(id=>{
      const v=document.querySelector('#kling')
      return v.hidden&&v.currentSrc===window.riverArt.wishArt.films[id].audio&&v.readyState>=2&&v.paused
    },id)
    await page.evaluate(async id=>{
      const sheet=new Image()
      sheet.src=window.riverArt.wishArt.films[id].strip
      await sheet.decode()
      window.expectedStrip=sheet
    },id)
    await page.keyboard.press('m')
    assert.ok(await page.locator('#kling').evaluate(v=>v.muted))
    await page.keyboard.press('m')
    assert.ok(await page.locator('#kling').evaluate(v=>!v.muted))
    let last=0
    for(const t of times){
      await step((t-last)*1000)
      last=t
      await page.waitForFunction(t=>{
        const v=document.querySelector('#kling')
        return !v.seeking&&Math.abs(v.currentTime-t)<.05
      },t)
      const matched=await page.evaluate(t=>{
        const source=window.expectedStrip
        const visible=document.querySelector('#paper')
        const scratch=document.createElement('canvas')
        scratch.width=visible.width
        scratch.height=visible.height
        const c=scratch.getContext('2d'), index=Math.floor(t*2)
        c.drawImage(source,(index%4)*512,Math.floor(index/4)*288,512,288,0,0,scratch.width,scratch.height)
        const read=canvas=>canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
        const a=read(visible),b=read(scratch)
        let delta=0
        for(let n=0;n<a.length;n+=79)delta+=Math.abs(a[n]-b[n])
        return delta/(a.length/79)
      },t)
      assert.ok(matched<2,'Wrong backup frame at '+t+' for '+wish.title+' diff='+matched)
      assert.equal(await caption.textContent(),wish.scenes.filter(([a])=>a<=t).at(-1)[1])
      if (t===times[1]||t===times.at(-1)) await shot(id+'-backup-'+t)
    }
    if(id===0)await page.locator('#skip').click()
    else if(id===1)await page.keyboard.press('Escape')
    else await step(1400)
    assert.equal((await state()).overlay,'archive')
    assert.ok(await page.locator('#kling').evaluate(v=>v.hidden&&v.paused&&!v.hasAttribute('src')))
    assert.equal(await save(),saved)
    console.log('PASS',wish.title,'movie, cover, original narration, fallback frames at',times,'s, subtitles, mute, skip/end, save')
  }
  assert.deepEqual(await page.evaluate(()=>window.speaking),[])
  assert.deepEqual(issues,[])
} catch (e) {
  await shot('failure')
  console.log(await page.evaluate(()=>{
    const v=document.querySelector('#kling')
    return [v.currentSrc.slice(0,32),v.hidden,v.readyState,v.currentTime,v.error?.message]
  }),issues)
  throw e
} finally {
  await browser.close()
}
