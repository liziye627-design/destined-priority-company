// Remaster just the picture. The AAC tracks below are the original recordings.
// A second, captioned render is for people opening the files outside the game.
import { readFileSync, writeFileSync, mkdirSync, renameSync, existsSync, chmodSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { wishFilms } from './wishes.js'

const work=resolve(process.argv[2])
const out='dist/剧场制片/成片'
const dir='media/reels/wishes'
const source='media/reels/anime'
mkdirSync(dir,{recursive:true,mode:0o755})
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const ff=(...args)=>execFileSync(process.env.FFMPEG||'ffmpeg',
  ['-xerror','-nostdin','-v','error','-y',...args.map(String)],{maxBuffer:32*1024*1024})
const audio=f=>ff('-i',f,'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','-').toString().trim().slice(7)
const frames=f=>ff('-i',f,'-map','0:v:0','-fps_mode','passthrough','-f','framemd5','-').toString().trim()
  .split('\n').filter(row=>!row.startsWith('#')).map((row,i)=>{
    const parts=row.split(',')
    assert.equal(Number(parts[2]),i,'时间码不连续')
    return parts.at(-1).trim()
  })
function publish(temp,name){
  const next=name+'.part'
  writeFileSync(next,readFileSync(temp))
  chmodSync(next,0o644)
  renameSync(next,name)
}
const masterAudio={
  mirror:'dfbbc30e79753a60600e5f8dc57c97d7b52ef58f5768f12a13f1d3fcfc615533',
  flower:'a330a5e9d0de1ce2b6679baebafa85fe606db2b1df08d44664e6ae2c7cb8e4f4',
  moon:'62d62461123234a4b525d16cdcd9edd14fc46eb1aaf73888ce0ea4d237991236',
}
function captions(name,cues){
  const ass=[readFileSync(join(out,'差一点·15秒.ass'),'utf8').split('Dialogue:')[0].trimEnd()]
  const srt=[]
  const stamp=(t,srt=false)=>srt?'00:00:'+t.toFixed(3).padStart(6,'0').replace('.',','):'0:00:'+t.toFixed(2).padStart(5,'0')
  cues.forEach(([start,end,role,line],i)=>{
    ass.push('Dialogue: 0,'+stamp(start)+','+stamp(end)+',Topic,'+role+',0,0,0,,{\\fad(45,75)}'+line)
    srt.push(i+1,stamp(start,true)+' --> '+stamp(end,true),role+'　'+line,'')
  })
  writeFileSync(join(out,name+'.srt'),srt.join('\n'))
  return ass.join('\n')+'\n'
}
const timeline=[],streams=['ffconcat version 1.0'],pcm=[],program=[]
const chapters=[';FFMETADATA1','title=晚风镇 · 三封心愿','comment=命中注定有限公司 · ImageGen 原画与原创动画 · 原片普通话旁白']
const filter='scale=848:480:flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setdar=16/9:max=1000'
const sound=f=>ff('-i',f,'-map','0:a:0','-ar',44100,'-ac',2,'-f','f32le','-')
let at=0
for(const [key,film] of Object.entries(wishFilms)){
  const {name,duration,cues,preview,cover}=film
  const total=duration*24
  const base=join(dir,key+'.mp4')
  const stem=name+'·'+duration+'秒·480p.mp4'
  const original=existsSync('media/'+key+'.mp4')?'media/'+key+'.mp4':join(dir,key+'.m4a')
  assert.equal(audio(original),masterAudio[key],'请核对原始旁白 '+key)
  const temp=ext=>join(work,key+ext)
  writeFileSync(temp('.ass'),captions(name,cues))
  const clean=temp('-game.mp4'),final=temp('-standalone.mp4')
  for(const [sub,file] of [[false,clean],[true,final]]){
    ff('-framerate',24,'-i',join(work,key,'%04d.jpg'),'-frames:v',total,
       '-vf',filter+(sub?",ass=filename='"+temp('.ass')+"'":''),'-c:v','libx264','-crf',16,'-preset','fast',
       '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-color_range','tv','-an',temp('-video.mp4'))
    ff('-i',temp('-video.mp4'),'-i',original,'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',
       '-metadata','title='+name,'-metadata','comment=晚风镇 · 可灵原片旁白 · ImageGen 原画与原创动画',file)
    assert.equal(audio(file),masterAudio[key],name+' 旁白已变')
    const pictures=frames(file)
    assert.equal(pictures.length,total)
    if(sub)timeline.push(...pictures)
  }
  ff('-i',clean,'-map','0:a:0','-c','copy','-movflags','+faststart',temp('.m4a'))
  assert.equal(audio(temp('.m4a')),masterAudio[key])
  // Two distinct drawings per second for devices without H.264 decoding.
  const rows=2*duration/4
  ff('-i',clean,'-vf','fps=2,scale=512:288:flags=lanczos,setsar=1,tile=4x'+rows,
     '-frames:v',1,'-quality',86,temp('-frames.webp'))
  ff('-i',clean,'-vf','select=eq(n\\,'+cover+'),scale=640:360:flags=lanczos,setsar=1','-frames:v',1,'-quality',92,temp('-cover.webp'))
  const select=preview.map(i=>'eq(n,'+i+')').join('+')
  ff('-i',final,'-vf',"select='"+select+"',scale=576:324,setsar=1,tile=3x2:padding=4:margin=6:color=0xfff7e7",'-frames:v',1,'-q:v',2,temp('.jpg'))
  publish(final,join(out,stem))
  publish(temp('.jpg'),join(out,name+'·画面预览.jpg'))
  publish(clean,base)
  for(const ext of ['.m4a','-frames.webp','-cover.webp'])publish(temp(ext),join(dir,key+ext))
  streams.push("file '"+key+"-video.mp4'",'duration '+duration)
  const samples=sound(clean).subarray(0,duration*44100*8)
  assert.equal(samples.length,duration*44100*8)
  pcm.push(samples)
  chapters.push('[CHAPTER]','TIMEBASE=1/1000','START='+at*1000,'END='+(at+duration)*1000,'title='+name)
  program.push({key,name,at,duration,file:stem,frames:total,audioSha256:masterAudio[key],
    sha256:digest(base),masterSha256:digest(final),fallbackSha256:digest(temp('-frames.webp')),
    narrationSha256:digest(temp('.m4a')),cues})
  console.log('OK',key,total,'frames, identical audio',audio(final))
  at+=duration
}
for(const key of ['together','riceball-doze','night']){
  ff('-i',join(source,key+'.png'),'-vf','scale='+(key==='riceball-doze'?448:1120)+':-2:flags=lanczos',
    '-frames:v',1,'-quality',93,join(dir,key+'.webp'))
}
const txt=join(work,'wishes.txt'),meta=join(work,'wishes-ffmeta.txt'),mix=join(work,'wishes.f32')
writeFileSync(txt,streams.join('\n')+'\n')
writeFileSync(meta,chapters.join('\n')+'\n')
writeFileSync(mix,Buffer.concat(pcm))
const result=join(work,'wishes.mp4'), film='晚风镇·三封心愿·'+at+'秒·480p.mp4'
ff('-f','concat','-i',txt,'-f','f32le','-ar',44100,'-ac',2,'-i',mix,'-f','ffmetadata','-i',meta,
   '-map','0:v:0','-map','1:a:0','-map_metadata',2,'-map_chapters',2,'-c:v','copy','-c:a','aac','-b:a','320k',
   '-movflags','+faststart',result)
assert.deepEqual(frames(result),timeline)
const actual=sound(result)
assert(actual.length>=at*44100*8)
for(const [i,item] of program.entries()){
  let a=0,b=0,ab=0
  const bytes=item.at*44100*8
  for(let j=0;j<pcm[i].length;j+=4){
    const x=actual.readFloatLE(bytes+j),y=pcm[i].readFloatLE(j)
    a+=x*x
    b+=y*y
    ab+=x*y
  }
  item.compilationCorrelation=Number((ab/Math.sqrt(a*b)).toFixed(6))
  assert(item.compilationCorrelation>.985,'连映声音不匹配 '+item.name)
}
const highlights={mirror:[74,104,350],flower:[72,154,258],moon:[50,138,267]}
const select=program.flatMap(a=>highlights[a.key]
  .map(n=>'eq(n,'+(n+24*a.at)+')')).join('+')
ff('-i',result,'-vf',"select='"+select+"',scale=576:324,setsar=1,tile=3x3:padding=4:margin=6:color=0xfff7e7",
   '-frames:v',1,'-q:v',2,join(out,'晚风镇·三封心愿预览.jpg'))
publish(result,join(out,film))
const info={film,duration:at,frames:timeline.length,rate:24,sha256:digest(result),program}
writeFileSync(join(dir,'manifest.json'),JSON.stringify(info,null,2)+'\n')
console.log(film,timeline.length,'frames match',program.map(x=>x.compilationCorrelation))
