import {PI,tau,space,path,glow,oval,sin,cos,ease,random} from './paint.js'
export function print(g,x,y,t,k=1){
  if(t<0)return
  space(g,x,y,-.2,k)
  g.globalAlpha=.89*ease(0,.08,t)*(.32+.68*ease(2.05,1.75,t))*ease(2.63,2.44,t)
  glow(g,0,0,133,'#fdd784',.63*ease(2.04,1.78,t))
  const edge='#fff7d171'
  path(g,'M-32 16 C-34 6 -25 2 -18 -6 C-13 -18 -6 -20 0 -19 C12 -20 15 -11 19 -5 C28 1 36 8 31 19Q27 27 12 22Q2 19 -13 24Q-31 28 -32 16Z',edge,'#fff8bf',2)
  for(const [i,j,r] of [[-34,-20,-.56],[-13,-36,-.23],[11,-36,.22],[34,-21,.55]]){
    space(g,i,j,r)
    oval(g,0,0,8.4,12,edge,'#fff8ce',2)
    g.restore()
  }
  const a=random(451)
  for(let i=0;i<46;i++){
    const f=2*PI*a(),w=30+17*a()
    oval(g,cos(f)*w,sin(f)*w-7,1.37,1.2,'#fff8ca88')
  }
  g.restore()
}
export function paw(g,image,x,y,turn,width=103,press=0) {
  // Frame pivot is the centre of the soft toes. In both movies the white
  // sock meets the same pair of stripes further down the foreleg.
  const k=width/533
  space(g,x,y,turn,k*(1+.055*press),k*(1-.041*press))
  g.drawImage(image,-345,-323,724,2172)
  g.restore()
}


export function cat(g,t,intensity,p) {
  const watch=ease(2.34,2.94,t)-ease(3.49,4.29,t)+ease(9.39,10.14,t)-ease(10.47,11.91,t)
  const tap=ease(5.51,6.36,t)-ease(6.51,7.15,t)+ease(8.31,9.04,t)-ease(9.19,9.64,t)
  const press=ease(6.34,6.43,t)-ease(6.53,6.73,t)+ease(9.03,9.11,t)-ease(9.2,9.45,t)
  const jump=ease(2.66,2.96,t)-ease(3.15,3.85,t)+ease(4.44,4.65,t)-ease(4.7,5.41,t)
  const x=1031-21*watch-34*tap, y=417+4*sin(t*2.7)+27*tap-16*jump
  if(tap>.001) {
    const h=1-tap, a=-.527+.13*press-.048*h
    paw(g,p.mitten,748+129*h-19*sin(tap*PI),341+456*h-7*press,a,121,press)
    glow(g,732,337,92,'#ffe5ab',.38*press)
  }
  const r=.025+.096*watch-.105*tap+.012*sin(4.1*t)
  space(g,x,y,r,.417)
  g.translate(-543,-548)
  g.drawImage(p.riceball,0,0,1086,1448)
  // The blue window is reflected across the side away from the fireworks.
  const glow1=Math.min(1,.24+.79*intensity)
  glow(g,292,385,330,'#ffb368',glow1*.46)
  glow(g,392,957,73,'#ffc574',glow1)
  // Small reflected cascades inside the pupil follow the same two charges.
  for (const at of [2.74,4.5,9.5,10.37]){
    const q=t-at
    if(q<0 || q>.93)continue
    g.save()
    g.globalCompositeOperation='screen'
    g.globalAlpha=.95*ease(.93,.23,q)
    const size=36*(1-Math.exp(-5*q))
    for(let i=0;i<17;i++){
      const a=tau*i/17
      const scale=size*(.78+.2*sin(i*9))
      oval(g,362+cos(a)*scale,437+sin(a)*scale+q*q*9,2.33,2.33,'#fff2bf')
    }
    glow(g,358,438,88,'#ffdd85',.72*ease(.65,.05,q))
    g.restore()
  }
  g.restore()
}
