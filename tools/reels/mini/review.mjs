// Verify the distributed game movies, subtitles, reference audio and two
// continuous programs. Read the review frames directly from the game cuts.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync, renameSync } from 'node:fs'
import { join } from 'node:path'

const root = process.argv[2] || 'dist/剧场制片/成片'
const library = process.argv[3] || 'media/reels'
const json = name => JSON.parse(readFileSync(join(library,name),'utf8'))
const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex')
const film = json('screenings.json')
const wishes = json('wishes/manifest.json')
const mini = json('encore.json')
const original = json('voices/original/index.json')
const run = (...args) => execFileSync(process.env.FFMPEG || 'ffmpeg',
  ['-v','error','-nostdin','-xerror','-y',...args],{encoding:'utf8', maxBuffer:8*1024*1024})
const audio = file => run('-i',file,'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','-').trim().split('=')[1]
const pictures = file => run('-i',file,'-map','0:v:0','-fps_mode','passthrough','-f','framemd5','-')
  .trim().split('\n').filter(row=>!row.startsWith('#')).map((row,i)=>{
    const cells=row.split(',')
    assert.equal(Number(cells[2]),i,file+' 时间码不连续')
    return cells.at(-1).trim()
  })
const picks = {A01:30,A03:233,A05:168,A13:164,B26a:36,P09a:266,mirror:350,flower:154,moon:267}
const sources=[], filters=[], labels=[], positions=[]
for(const sheet of [film,wishes]){
  const reel=join(root,sheet.film)
  assert.equal(digest(reel),sheet.sha256,sheet.film)
  const sequence=[]
  for(const item of sheet.program){
    const index=labels.length, key=item.id || item.key
    const master=join(root,item.file)
    const game=join(library,item.key?'wishes/'+key+'.mp4':key==='A01'?original.film:mini[key].file)
    assert.equal(digest(master),item.masterSha256,item.name)
    assert.equal(digest(game),item.embeddedSha256 || item.sha256,key)
    assert.equal(audio(master),item.audioSha256,item.name+' 字幕版声音')
    assert.equal(audio(game),item.audioSha256,item.name+' 游戏版声音')
    if(item.key)assert.equal(audio(join(library,'wishes',key+'.m4a')),item.audioSha256,item.name+' 备用声音')
    const frames=pictures(master)
    assert.equal(frames.length,item.frames)
    assert.equal(sequence.length,item.at*sheet.rate)
    sequence.push(...frames)
    const n=picks[key]
    assert.ok(n>=0&&n<frames.length)
    sources.push('-i',game)
    filters.push('['+index+':v]trim=start_frame='+n+':end_frame='+(n+1)+
      ',setpts=PTS-STARTPTS,scale=560:315:flags=lanczos,setsar=1,format=yuv444p[p'+index+']')
    labels.push('[p'+index+']')
    positions.push((index%3)*564+'_'+Math.floor(index/3)*319)
  }
  assert.equal(sequence.length,sheet.frames)
  assert.deepEqual(pictures(reel),sequence,'检查连映片衔接 '+sheet.film)
  console.log('PASS',sheet.film,sheet.frames,'frames and',sheet.program.length,'individual soundtracks')
}
assert.equal(labels.length,9)
const grid=labels.join('')+'xstack=inputs=9:layout='+positions.join('|')+
  ':fill=0xfff5e5,pad=iw+12:ih+12:6:6:color=0xfff5e5[out]'
const target=join(root,'晚风镇·九场画面对照.jpg')
run(...sources,'-filter_complex',[...filters,grid].join(';'),'-map','[out]','-frames:v','1','-q:v','2',target+'.tmp.jpg')
renameSync(target+'.tmp.jpg',target)
console.log(target)
