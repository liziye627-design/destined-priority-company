import {W,H,ease,exp,cos,sin,space,rect,path,glow,oval,gradient,grain,sheet,motes,finish} from './paint.js'
import {ratchet} from './ratchet.js'
import {water,burst} from './flowers.js'
import {cat,print} from './riceball.js'

function windowRim(g,t,desk) {
  const rim=new Path2D()
  rim.rect(-200,-200,1680,1180)
  rim.ellipse(645,340,677,540,0,0,Math.PI*2,true)
  g.save()
  g.clip(rim,'evenodd')
  g.drawImage(desk,-200,-200,1680,1180)
  rect(g,-200,-200,1680,1180,'#25182dda')
  g.restore()
  for(const [w,s] of [[64,'#201328'],[57,'#533046'],[49,'#f5b163'],[45,'#7e3945'],[35,'#3d2136'],[23,'#a4533a'],[20,'#29172b']])
    oval(g,645,340,704,567,null,s,w)
  // The only diagonal is on our side of the window.
  for(const x of [93,389,979]){
    space(g,x,396,.41)
    rect(g,-118,-630,94,1230,gradient(g,-118,0,-24,0,'#ffcecf00','#ffe8e710','#ffd5f10c'))
    rect(g,-17,-630,4,1230,'#ffdeb118')
    g.restore()
  }
  rect(g,0,662,W,70,gradient(g,0,662,0,722,'#ffd588','#994339','#512642','#241735'))
  rect(g,0,688,W,9,'#68393a')
}
export function camera(plates) {
  const g=sheet(),noise=grain(41)
  return (n)=>{
    g.save()
    const t=n/24
    g.lineCap='round'
    g.lineJoin='round'
    if(n<44) ratchet(g,t,plates.reels)
    else {
      const close=t>=7.22 && t<9.46
      const push=ease(1.84,7.23,t)
      const d=close ? 1.88+.17*ease(7.23,9.46,t) : 1.089-.087*push
      space(g,640,360,0,d)
      g.translate(close?-778:-640,close?-350:-360)
      water(g,plates.night,t)
      const repeat=t>9.4
      const a=repeat?9.5:2.74,b=repeat?10.37:4.5
      const flash=exp(-Math.abs(t-a)*2.8)+exp(-Math.abs(t-b)*2.8)
      burst(g,353,190,1.07,t-a,0)
      burst(g,673,171,.86,t-b,1)
      windowRim(g,t,plates.desk)
      print(g,748,342,t-6.42,.9)
      print(g,748,342,t-9.11,.9)
      if(t>8.92&&t<9.11)glow(g,748,342,88,'#ffde8e',.6)
      cat(g,t,flash,plates)
      motes(g,t,37)
      g.restore()
      g.save()
      if(t<2.11)glow(g,640,322,1250,'#ffcfad',.62*ease(2.11,1.78,t))
      if(t>9.12 && t<9.75)glow(g,close?633:748,343,913,'#ffdd94',.53*exp(-Math.abs(t-9.46)*9))
    }
    g.restore()
    finish(g,noise,t,.043)
    return g.canvas
  }
}
