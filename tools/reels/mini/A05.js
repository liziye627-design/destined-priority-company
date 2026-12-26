import {needle} from './needle.js'
import {riverside,season,sketch,caption} from './album.js'
import {W,H,sheet,grain,finish,glow,ease} from './paint.js'

export function camera(plates,lines) {
  const g=sheet(),noise=grain(56)
  const words=lines[1].text.split(/(?<=？)|(?<=，)/)
  // Preserve the shutter, four page turns and pencil strokes in the original mix.
  const cuts=[178,203,219,237,255]
  return (n,img)=>{
    const t=n/24
    g.save()
    g.lineJoin=g.lineCap='round'
    if(n<60) needle(g,t,plates.desk,plates.bridge)
    else if(n<144 || n>=333){
      g.drawImage(img,0,0,W,H)
      if(n<69)glow(g,685,475,1300,'#ffdb98',.65*ease(69,59,n))
      if(n>=333)glow(g,783,302,240,'#ffe5b9',.43*ease(345,332,n))
    } else {
      if(n<cuts[0]) riverside(g,plates,t-6,.20)
      else if(n<cuts[4]){
        const i=cuts.findLastIndex(x=>x<=n)
        season(g,plates,i,(n-cuts[i])/24,(cuts[i+1]-cuts[i])/24)
      } else sketch(g,plates,t-10.625)
      const u=n<204?0:n<267?1:2
      caption(g,n,words[u],[155,204,267][u],[204,267,333][u])
    }
    g.restore()
    finish(g,noise,t,n<60?.085:.032)
    return g.canvas
  }
}
