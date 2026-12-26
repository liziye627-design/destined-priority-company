import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
const output='qa-captures/model'
mkdirSync(output,{recursive:true})
const result=await build({entryPoints:['tools/quay/probe.js'],bundle:true,format:'iife',target:['es2021'],write:false})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const width=+(process.env.W||1120),height=width*9/16
 const p=await browser.newPage({viewport:{width,height}})
 p.on('pageerror',e=>console.error(e.stack))
 p.on('console',msg=>{if(!msg.text().includes('ReadPixels'))console.log(msg.text())})
 await p.setContent('<meta charset="utf-8"><style>*{margin:0}canvas{display:block;width:100%;height:100%}</style><canvas></canvas>')
 await p.addScriptTag({content:result.outputFiles[0].text})
 for(const key of process.argv.slice(2)){
  console.log(key,await p.evaluate(key=>window.probe(key),key))
  await p.screenshot({path:output+'/'+key+'.png'})
 }
}finally{await browser.close()}

