// Exercise the exported game with the network offline and no microphone.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { openBrowser } from '../quay/browser.mjs'
const root = resolve(process.argv[2] ?? 'dist')
const browser = await openBrowser()
const page = await browser.newPage({viewport:{width:1210,height:720}})
const faults = []
page.setDefaultTimeout(9000)
page.on('pageerror',e => faults.push(e.message))
page.on('request',r => { if (/^https?:/.test(r.url())) faults.push(r.url().slice(0,90)) })
await page.context().setOffline(true)
await page.addInitScript(() => {
  const loaded=new WeakSet()
  const audit=window.audioCheck={bad:[],hits:[],keys:[]}
  if (window.speechSynthesis) speechSynthesis.speak=()=>audit.bad.push('system speech')
  const proto=AudioContext.prototype
  const decode=proto.decodeAudioData
  proto.decodeAudioData=async function(bytes,...rest){
    const data='data:audio/mpeg;base64,'+btoa(Array.from(new Uint8Array(bytes),n=>String.fromCharCode(n)).join(''))
    const key=Object.entries(window.riverArt.reels.sounds).find(([,c])=>
      c.kind==='control' && c.source==='kling-edit' && c.src===data)?.[0]
    if (!key) audit.bad.push('unknown audio')
    const buffer=await decode.call(this,bytes,...rest)
    const channel=buffer.getChannelData(0)
    if (!channel.some(x=>Math.abs(x)>.001)) audit.bad.push('silent '+key)
    audit.keys.push(key)
    loaded.add(buffer)
    return buffer
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
    if (!loaded.has(this.buffer)) audit.bad.push('unmatched source')
    audit.hits.push(this.buffer?.duration)
    return start.apply(this,args)
  }
})
const press=k=>page.keyboard.press(k)
const snapshot=()=>page.evaluate(()=>window.audioCheck)
async function walk(k) {
  await page.keyboard.down(k)
  await page.evaluate(()=>window.advanceTime(560))
  await page.keyboard.up(k)
  await page.waitForTimeout(160)
}
try {
  await page.goto(pathToFileURL(root+'/index.html').href+'?manual')
  await press('Escape')
  await page.evaluate(()=>window.advanceTime(10))
  await page.waitForFunction(()=>window.audioCheck.keys.length===11)
  assert.equal(new Set((await snapshot()).keys).size,11)
  const before=(await snapshot()).hits.length
  await walk('d')
  const first=(await snapshot()).hits.length
  assert.ok(first>before)
  await press('m')
  await walk('a')
  assert.equal((await snapshot()).hits.length,first)
  await press('m')
  await walk('ArrowRight')
  const live=await snapshot()
  assert.ok(live.hits.length>first)
  assert.deepEqual(live.bad,[])
  assert.deepEqual(faults,[])
  console.log('PASS 11 non-silent decoded Kling control clips, walking on both seats, mute/unmute, offline')
} catch(e) {
  console.error(await snapshot(),faults)
  throw e
} finally { await browser.close() }
