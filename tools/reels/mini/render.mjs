// A local camera for the animated shorts. Decode only the selected shots.
import { build } from 'esbuild'
import { openBrowser } from '../../quay/browser.mjs'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { registry } from '../../../src/reels/story.js'
import { wishFilms } from './wishes.js'
const [key, work, stops] = process.argv.slice(2)
const wish=Object.hasOwn(wishFilms,key)?wishFilms[key]:null
if (!work || (!wish && !['A05','P09a','A03','A13','B26a'].includes(key))) throw Error('render.mjs <scene> <workdir> [frame,frame,...]')
const station = key === 'A13'
const letter = key === 'B26a'
const ff = (...params) => execFileSync(process.env.FFMPEG || 'ffmpeg',['-loglevel','error','-y',...params.map(String)])
const base='media/reels/'
const shots='dist/剧场制片/可灵源片/官方无角标导出/'
const a = shots+'A01-take1.mp4', b = shots+'A01-take2.mp4'
const cache=resolve(work,'inputs')
const out = resolve(work,key)
for(const dir of [cache,out]) mkdirSync(dir,{recursive:true})
const digest=(file)=>createHash('sha256').update(readFileSync(file)).digest('hex')
const {tasks} = JSON.parse(readFileSync(base+'delivery_manifest.json'))
const live = key==='A03'||key==='A05'
for (const [index,file] of (live ? [a,b] : []).entries()) {
  if (digest(file)!==tasks[index].cleanSha256) throw Error('请核对无角标导出版本 '+file)
}
const plates = station || letter || wish ? {} : {
  ...(key==='A05'?{bridge:[b,469]}:{}), desk:['media/intro/desk.webp',0],
}
function url(file, format='jpeg') {
  return 'data:image/'+format+';base64,'+readFileSync(file).toString('base64')
}
const stills={}
const arts = {
  A03:['attic','attic-pause','attic-clean','mitten','riceball-doze'],
  P09a:['mitten','riceball','reels','night'],
  A05:['riverside','riverside-smile','sketch','sketch-clean','seasons'],
}
for(const name of wish?.art||arts[key]||[]) stills[name]=url(base+'anime/'+name+'.png','png')
if (letter) {
  for (const name of ['call','read','hand','table','lowered','desk'])
    stills[name] = url(base+'letter/'+name+'.png','png')
}
if (station) {
  for (const name of ['wallet','listen','ask','answer','pocket','print','relief','coach','platform'])
    stills[name] = url(base+'station/'+name+'.png','png')
}
for(const [name,[file,n]] of Object.entries(plates)){
  if(file.endsWith('.webp')){stills[name]=url(file,'webp');continue}
  const target=cache+'/'+name+'.png'
  if(!existsSync(target)) ff('-i',file,'-vf','select=eq(n\\,'+n+')','-frames:v',1,target)
  stills[name]=url(target,'png')
}
const cuts={
  A05:[[60,116,a,38],[116,144,b,88],[333,360,b,422]],
  P09a:[], A03:[[57,99,b,126]], A13:[], B26a:[],
}
const count=(wish||JSON.parse(readFileSync('tools/reels/mini/'+key+'.json'))).duration*24
const targets=stops ? stops.split(',').map(Number) : Array.from({length:count},(_,i)=>i)
if (targets.some((n)=>!Number.isInteger(n)||n<0||n>=count)) throw Error('Invalid preview frame')
const inserts={}
for(const [from,end,source,offset] of cuts[key]||[]) {
  if (!targets.some(n=>n>=from && n<end)) continue
  const fmt=cache+'/'+key+'-'+from+'-%04d.jpg'
  ff('-i',source,'-vf','trim=start_frame='+offset+':end_frame='+(offset+end-from)+',setpts=PTS-STARTPTS,scale=min(1280\\,iw):-2',
    '-q:v',1,'-start_number',from,fmt)
  for(let n=from;n<end;n++) inserts[n]=fmt.replace('%04d',String(n).padStart(4,'0'))
}
const script=await build({entryPoints:['tools/reels/mini/'+key+'.js'],write:false,bundle:true,format:'iife',globalName:'stage'})
const browser=await openBrowser()
try{
  const page=await browser.newPage()
  await page.context().setOffline(true)
  await page.addScriptTag({content: script.outputFiles[0].text})
  await page.evaluate(async ({stills,lines})=>{
    window.loadStill=async src=>{
      const img=new Image()
      img.src=src
      await img.decode()
      return img
    }
    const plates={}
    for(const [key,src] of Object.entries(stills))plates[key]=await window.loadStill(src)
    window.take=stage.camera(plates,lines)
  },{stills,lines:wish?.cues||registry.get(key).lines})
  for(const n of targets) {
    const data=await page.evaluate(async ({n,src})=>{
      const img=src ? await window.loadStill(src):null
      return window.take(n,img).toDataURL('image/jpeg',.986).split(',')[1]
    },{n,src:inserts[n] ? url(inserts[n]):''})
    writeFileSync(out+'/'+String(n).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
  }
}finally{await browser.close()}
console.log(key,targets.length,'frames',out)
