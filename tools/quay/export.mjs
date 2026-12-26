import { openBrowser } from './browser.mjs'
import { build } from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { validateBytes } from 'gltf-validator'
const out='art/quay'
mkdirSync(out,{recursive:true})
mkdirSync('qa-captures/model',{recursive:true})
const browser=await openBrowser()
try{
 const p=await browser.newPage()
 await p.context().setOffline(true)
 p.on('pageerror',e=>console.error(e.stack))
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.error(m.text().slice(0,170))})
 const code=await build({entryPoints:['tools/quay/export-stage.js'],bundle:true,write:false,format:'iife'})
 await p.setContent('<meta charset="utf-8">')
 await p.addScriptTag({content:code.outputFiles[0].text})
 const subset=process.argv.slice(2)
 const all=await p.evaluate(()=>window.files)
 const index=[]
 for(const key of subset.length?subset:all){
  assert.ok(all.includes(key))
  const result=await p.evaluate(k=>window.exportStage(k),key)
  const chunks=[]
  for(let i=0;i<result.bytes;i+=1024*1024){
   chunks.push(Buffer.from(await p.evaluate(i=>window.chunk(i),i),'base64'))
  }
  const buf=Buffer.concat(chunks)
  assert.equal(buf.toString('ascii',0,4),'glTF')
  assert.equal(buf.readUInt32LE(4),2)
  assert.equal(buf.readUInt32LE(8),buf.length)
  assert.ok(result.metres.every(x=>Number.isFinite(x)&&x>0&&x<210))
  assert.ok(result.meshes>0&&result.triangles>200&&result.colour)
  const report=await validateBytes(new Uint8Array(buf),{uri:key+'.glb',maxIssues:50})
  writeFileSync('qa-captures/model/'+key+'-validation.json',JSON.stringify(report,null,2))
  if(report.issues.numErrors||report.issues.numWarnings)console.warn(key,report.issues.messages.slice(0,3))
  assert.equal(report.issues.numErrors,0)
  const meta=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)))
  assert.ok(meta.images?.every(image=>!image.uri&&Number.isInteger(image.bufferView)),key+' embedded textures')
  assert.ok(meta.buffers.every(buffer=>!buffer.uri))
  writeFileSync(out+'/'+key+'.glb',buf)
  const {names,...item}=result
  index.push(item)
  console.log(key,(buf.length/1048576).toFixed(2)+' MiB',result.triangles+' triangles',result.tracks+' tracks',result.metres)
 }
 if(subset.length===0)writeFileSync(out+'/index.json',JSON.stringify(index,null,2)+'\n')
}finally{await browser.close()}

