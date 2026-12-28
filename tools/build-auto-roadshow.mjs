// Build a second entry in an existing solo-show export. Never edit the manual page.
import {build} from 'esbuild'
import {readFileSync, writeFileSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
const folder=resolve(process.argv[2]||'dist/晚风镇·现场路演')
const load=file=>readFileSync(file,'utf8')
const manual=load(join(folder,'现场演示.html'))
const src=load(join(folder,'制作源文件/live.js'))
const folderSrc=resolve('src/roadshow')
function cut(s,left,right) {
 const a=s.indexOf(left),b=s.indexOf(right,a+left.length)
 if(a<0||b<0)throw Error('Missing stage source section '+left)
 return s.slice(a,b)
}
const base=cut(manual,'<!doctype html>','<script>window.riverArt=')
const resources=cut(manual,'window.riverArt=','; window.filmCues=')+';window.filmCues='+JSON.stringify(JSON.parse(load('media/reels/wishes/manifest.json')).program)+';'
const logic=cut(src,"import {createGame}","const codes=")
 .replaceAll('现场操作','自动操作').replaceAll('现场拍下','实机拍下')
 .replace("    advance(performance.now());clock()","    advance(performance.now())")
const init=cut(src,"window.addEventListener('resize',resize)","function boot(){")
const boot=cut(src,"function boot(){","$('loading').hidden=true")
const common=logic+init+boot+"$('loading').hidden=true; go(0); initShow(); requestAnimationFrame(frame)\n}\n"+load(join(folderSrc,'drive.js'))
const {outputFiles:[out]}=await build({
 stdin:{contents:common,resolveDir:process.cwd(),sourcefile:'auto-roadshow.js'},
 define:{localStorage:'undefined'},format:'iife',target:'chrome112',alias:{game:resolve('src')},
 bundle:true,minify:true,write:false,
 plugins:[{name:'original-stage-captions',setup(b){
  b.onLoad({filter:/[\\/]src[\\/]paper\.js$/},({path})=>{
   const first="function paperTag(c, x, y, text, bg, fg = '#fffdf4') {"
   const second="if (!playing && !activeWork && aim === null && (effects.length > 0 || sealed)) {"
   let code=load(path)
   if(!code.includes(first)||!code.includes(second))throw Error('Check stage captions')
   return {contents:code.replace(first,first+'return;').replace(second,'if (false) {'),loader:'js'}
  })
 }}]
})
for (const clip of ['intro','tune','gust','letter','flower','stitch','moon','light','talk','town','badge','fireworks','photo']){
 if(!existsSync(join(folder,'片段',clip+'.mp4')))throw Error('Missing '+clip)
}
const html=base.replace(/<title>.*?<\/title>/,'<title>晚风镇 · 自动演示</title>')
 .replace('</style>',()=>load(join(folderSrc,'show.css'))+'</style>')
 .replace('</main>',()=>load(join(folderSrc,'lobby.html'))+'</main>')+
 '<script>'+resources+out.text.replace(/<\/script/gi,'<\\/script')+'</script>\n</body></html>'
writeFileSync(join(folder,'自动演示.html'),html)
console.log('自动演示.html',Buffer.byteLength(html),'bytes')
