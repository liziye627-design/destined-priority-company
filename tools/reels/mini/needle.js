import {W,H,PI,tau,cos,sin,ease,mix,random,space,gradient,glow,rect,path,oval,shaft,bolt,metal,motes,sheet} from './paint.js'

// Overhead 3/4 macro. The spindle and disc share a plane, the pickup hinge
// is fixed at the upper right. The needle meets the groove at frame 23.
function makeRecord() {
  const g=sheet(2048,2048), r=random(212)
  g.translate(1024,1024)
  const black='#121426'
  oval(g,0,0,1000,1000,black,'#443542',6)
  for(let i=0;i<230;i++) {
    const a=335+i*2.81
    oval(g,0,0,a,a,null,i%47===1?'#6d6576':i%17===0?'#42455b':r()<.5?'#31314a':'#212339',r()*1.6+.6)
  }
  for(let i=0;i<880;i++) {
    const p=r()*tau,a=324+r()*665
    g.globalAlpha=.09+.6*r()
    oval(g,a*cos(p),a*sin(p),.2+r()*.86,.2+.85*r(),'#e5d4c2')
  }
  g.globalAlpha=1
  oval(g,0,0,304,304,'#853936','#b68357',9)
  oval(g,0,0,292,292,'#ad4f37','#301f31',3)
  for (const rad of [280,272,249,112,102,43])oval(g,0,0,rad,rad,null,'#efbf7e',rad===272?4:2)
  for(let i=0;i<48;i++){
    space(g,0,0,tau*i/48)
    path(g,'M-3 254L0 265L4 254Z','#f9da91')
    g.restore()
  }
  // Two small swallows in flight, pressed into the old record label.
  for(let i=0;i<2;i++){
    space(g,0,0,PI*i)
    path(g,'M-152 -163Q-80 -211 -7 -179Q11 -173 22 -184Q44 -218 104 -208Q90 -198 64 -191Q51 -164 37 -160L66 -145L30 -148Q14 -131 -6 -145L-67 -133L-37 -154L-73 -166Q-111 -174 -152 -163Z','#f6d08a')
    g.restore()
  }
  return g.canvas
}
let platter
export function needle(g,t,desk,bridge) {
  platter ??=makeRecord()
  g.drawImage(desk,0,0,W,H)
  rect(g,0,0,W,H,'#531e2d51')
  const p=ease(-.3,2.72,t)
  space(g,673-123*p,358-14*p,-.077+.034*p,1.048+.18*p)
  g.translate(-610,-320)
  // Lacquered base and worn brass border.
  rect(g,-250,-90,1850,965,'#352033')
  g.drawImage(desk,-220,-83,1830,944)
  rect(g,-220,-83,1830,945,'#681f2b85')
  for(const d of [3,10,17]) {
    rect(g,-205,d,1530,d===10?5:2,'#ffbe6f')
    rect(g,1244-d,d,2,690,'#d68756')
  }
  bolt(g,1177,56,14,1.6)
  const angle=.36+tau*(t*.72+.28*t*t)/(1+.19*t)
  space(g,320,406,0,1,.502)
  oval(g,0,74,824,824,'#200e1ebf')
  oval(g,0,52,810,810,metal(g,680,190),'#2d1927',6)
  oval(g,0,9,805,805,'#050d28','#e5a76e',4)
  oval(g,0,0,798,798,'#1c1f36','#eec39c',7)
  space(g,0,0,angle)
  g.drawImage(platter,-792,-792,1584,1584)
  g.restore()
  const ring=new Path2D()
  ring.arc(0,0,791,0,tau)
  g.save()
  g.clip(ring)
  g.globalCompositeOperation='screen'
  g.globalAlpha=.27
  g.drawImage(bridge,-960,-940,2000,1850)
  g.globalAlpha=.74
  const shine=g.createConicGradient(.038*sin(angle),0,0)
  for(const [k,c] of [[0,'#00000c'],[.047,'#985242'],[.068,'#ffd69f'],[.078,'#c49476'],[.15,'#38253c'],[.21,'#0b0927'],[.37,'#2e4767'],[.42,'#36263c'],[.49,'#161428'],[.51,'#5778a4'],[.55,'#191933'],[.58,'#13051b'],[.82,'#372038'],[.89,'#ba7768'],[.909,'#ffcd85'],[.94,'#8a525e'],[1,'#00000c']])shine.addColorStop(k,c)
  rect(g,-800,-800,1600,1600,shine)
  g.restore()
  g.restore()
  oval(g,322,411,32,16,'#29101c98')
  shaft(g,319,410,76,-1.57,1)
  bolt(g,319,335,14,1.2)
  const stop=ease(.25,.96,t)
  const x=810-21*p-28*stop, y=517-93*(1-stop)+3*sin(t*8.3)*stop
  // Shadow sharpens as the head drops.
  space(g,x+34,533,-.048,1,.24)
  const shade=g.createRadialGradient(0,0,2,0,0,143)
  shade.addColorStop(0,'#1009218d')
  shade.addColorStop(.46,'#1311276c')
  shade.addColorStop(1,'#17082700')
  oval(g,0,0,147,148,shade)
  g.restore()
  oval(g,x+8,534,26,3,'#1b0e1a72')
  const armX=1410,armY=-54
  const dir=Math.atan2(armY-y+188,armX-x-38)
  const dist=Math.hypot(armY-y+188,armX-x-38)
  shaft(g,x+38,y-188,dist/2.23,dir,2.23)
  for(const k of [.38,.44,.75])shaft(g,x+38+(armX-x-38)*k,y-188+(armY-y+188)*k,17,dir,2.7)
  space(g,x,y,-.19+.05*stop)
  // Needle, its clamp and concentric diaphragm, seen in slight perspective.
  path(g,'M-5 18L2 -68L18 -68L-1 18Z',gradient(g,-6,0,13,0,'#fff2c7','#61617b','#261e34'),'#342036',2)
  path(g,'M-10 -104L34 -102L22 -37L-4 -37Z',metal(g,-100,72),'#452336',3)
  bolt(g,6,-65,10,.87)
  for(let i=19;i>0;i--)oval(g,35+i*1.66,-192-i*.28,108,123,metal(g,-322,244),i%6===1?'#6e4231':null,3)
  for(const [n,f] of [[123,metal(g,-324,245)],[111,'#643c36'],[106,metal(g,-275,188)],[94,'#34243b'],[85,gradient(g,0,-270,0,-110,'#412b3c','#7e5546','#ffbc6d','#643b36')],[69,'#4c3742'],[60,'#d99a57'],[54,'#593844'],[45,'#292439']])oval(g,35,-192,n*.88,n,f,'#341e2f',2.3)
  for(let i=0;i<8;i++)bolt(g,35+87*cos(i*tau/8),-192+99*sin(i*tau/8),5.4,i*.51)
  shaft(g,35,-192,129,1.78,1.096)
  bolt(g,35,-192,18,.3)
  g.restore()
  glow(g,x+116,y-277,96,'#ffd077',.68)
  if(t>.7)glow(g,x-3,y+12,51,'#ffc282',.84*Math.exp(-Math.abs(t-.97)*8))
  g.restore()
  glow(g,1078,69,490,'#ffe497',.52)
  glow(g,110,609,453,'#687bdb',.25)
  motes(g,t,86)
  const flash=ease(2.29,2.55,t)
  if(flash)glow(g,685,465,1150,'#ffde9b',flash)
}
