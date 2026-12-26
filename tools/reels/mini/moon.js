import {space,glow,oval,sin,cos,ease,exp,random,sheet,grain,finish} from './paint.js'
import {cameraMove,rain,tea} from './weather.js'
import {glints} from './album.js'

const hull='M610 603L710 606L711 553L725 547L728 534L741 533L742 545L781 545L805 494L791 490L799 479L805 475L812 459L883 411L899 410L906 396L919 401L921 445L997 487L1211 487L1218 451L1273 453L1266 488L1345 489L1345 527L1361 528L1361 565L1351 569L1365 595L1381 598L1381 616L1390 617L1375 653Q1042 677 643 658Z'
function ferry(g,p,t){
  // Track the ferry, so the far bank moves slower than the hull.
  const x=62-86*t,y=2.7*sin(t*2.32)
  cameraMove(g,911-t*34,453,1.115+.053*t/4,p.night)
  for(const u of [88,291,732,1168,1498])glints(g,t,u,513,79,344,u)
  space(g,1000+x,652+y,.004*cos(2*t))
  g.translate(-1000,-652)
  // Animated cabin lights leave broken gold reflections. Each is attached
  // to the window that casts it, including the gentle roll of the deck.
  const water=random(167)
  g.save()
  g.globalCompositeOperation='screen'
  for(let i=0;i<675;i++){
    const depth=water(), u=748+56*(i%12)+(water()-.5)*(30+depth*85)
    const v=671+241*depth
    g.globalAlpha=(1-depth)*(.42+.33*cos(t*4+13*i))**2
    oval(g,u,v,4+18*water(),1+2*water(),'#ffae60')
  }
  g.restore()
  for(let i=0;i<12;i++)
    glints(g,t,747+i*52,675,77,188+59*sin(i*.86),40+i,'#ffc375')
  g.save()
  g.clip(new Path2D(hull))
  g.drawImage(p['last-ferry'],0,0,1672,941)
  g.restore()
  glow(g,907,405,52,'#ffb165',.43+.54*exp(-9*Math.abs(t%1.5-.5)))
  const r=random(831)
  for(let i=0;i<525;i++){
    const stern=i<352
    const s=(r()+t*(stern?.32:.86))%1
    const u=stern?1371+643*s:639+200*s
    const angle=t*(2+3*r())+i
    const v=stern?653-16*s+sin(angle)*5+(r()-.5)*(25+40*s):657-16*sin(s*3.14)+sin(angle)*3+r()*18
    g.globalAlpha=(1-s)*r()*.74
    oval(g,u,v,1+r()*13,1.5+r()*2,'#efdfe9')
  }
  g.globalAlpha=1
  g.restore()
  rain(g,t,1672,941,435)
  g.restore()
}
function reflection(g,p,t){
  const close=t>=5.5 && t<7.94
  const breathe=ease(7.94,11.83,t)
  const f=ease(4,5.75,t)
  cameraMove(g,close?518:816-31*f+95*breathe,close?345:465-20*f,
    close?1.86+.054*(t-5.51):t<7.94?1.044+.064*f:1.197-.184*breathe,p.window)
  const rest=p['window-relief']
  const lids=t>=6.95&&t<7.12||t>=9.68
  if(lids){
    // Match both sides of the glass on the same exposure.
    for(const [x,y,w,h] of [[490,276,152,96],[963,272,133,98]])
      g.drawImage(rest,x,y,w,h,x,y,w,h)
  }
  if(t>=9.92) {
    g.save()
    g.globalAlpha=ease(9.92,10.05,t)
    g.drawImage(rest,0,0,1672,941)
    g.restore()
  }
  glints(g,t,108,415,83,270)
  glints(g,t,787,397,88,179)
  rain(g,t,891,629,86,true)
  tea(g,t,991,573)
  for(const j of [0,1,2]){
    const f=(j*.41+t*.22)%1
    glow(g,902-f*980,315+f*21,46,'#ffbd87',.45*sin(f*3.14))
  }
  glow(g,1550,52,542,'#ffbb6c',.15+.31*breathe)
  glow(g,1008,321,473,'#ffc67e',.17*ease(9.65,11.72,t))
  g.restore()
}
export function camera(p) {
  const g=sheet(), texture=grain(897)
  return n=>{
    const t=n/24
    if(n<96)ferry(g,p,t)
    else reflection(g,p,t)
    finish(g,texture,t,.036)
    return g.canvas
  }
}
