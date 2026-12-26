import {W,H,PI,tau,space,path,gradient,glow,rect,oval,sin,cos,ease,random,metal,sheet,grain,finish,motes} from './paint.js'
import {receipt,write} from './letter.js'
import {paw} from './riceball.js'

function coin(g,t,x,y,size,turn) {
  const w=ease(0,.23,t)-ease(.67,1.15,t)
  const z=.69+.19*sin(13*t)*w
  const c='#563128'
  oval(g,x-3,y+13,size+3,size*.72,'#66294262')
  space(g,x,y,.014+turn*.13*w,size/54,size*z/54)
  for(let i=9;i>0;i-=2)oval(g,0,i,54,54,metal(g,-52,120),c,1.38)
  space(g,0,0,t*1.6)
  const brass=gradient(g,-24,-48,12,55,'#77402d','#f6a04d','#ffe2a0','#c8763f')
  oval(g,0,0,54,54,brass,c,2)
  for(const d of [49,44,41])oval(g,0,0,d,d,null,'#9a5230',1)
  for(let j=0;j<30;j++){
    space(g,0,0,tau*j/30)
    rect(g,-1.4,44,2.4,4.8,'#875735')
    g.restore()
  }
  g.font='bold 64px Georgia'
  g.fillStyle='#904028'
  g.fillText('1',-16,19)
  g.fillStyle='#ffe1a0'
  g.fillText('1',-17,17)
  g.restore()
  g.restore()
  glow(g,x+31,y-18,63,'#ffdf89',.22+.2*sin(21*t))
}
function money(g,t,p,lines) {
  g.drawImage(p.desk,-110,-32,1488,890)
  const slide=ease(10.63,11.21,t)
  space(g,57-108*(1-slide),54,-.052)
  g.shadowBlur=21
  g.shadowColor='#42213388'
  g.shadowOffsetY=17
  rect(g,0,0,819,279,gradient(g,0,0,49,279,'#fff6df','#f8d8b3'))
  g.shadowColor='transparent'
  rect(g,34,0,2,279,'#c27862')
  for(let j=0;j<3;j++)rect(g,76,93+68*j,696,1,'#ac7765')
  const [one,two,three] = lines[4].split(/(?<=啊。)|(?<=了。)/)
  write(g,one,79,83,50)
  g.save()
  g.globalAlpha=ease(11.39,11.7,t)
  write(g,two,79,151,50)
  g.globalAlpha=ease(12.2,12.61,t)
  write(g,three,346,218,53,'#743e38')
  g.restore()
  g.restore()
  space(g,176,545,-.26)
  g.shadowColor='#3418318c'
  g.shadowBlur=24
  g.shadowOffsetY=14
  path(g,'M-325 -99L220 -102L425 -65L446 82L235 172L-321 178Z',gradient(g,-102,-100,213,103,'#ebbf81','#d2985a','#ad6237'),'#6d412c',3)
  g.restore()
  for(let j=0;j<2;j++){
    const s=t-(13.08+.4*j), u=ease(-.035,1.097,s)
    const x=887+87*j-600*u
    const y=435+19*j+108*u-46*Math.max(0,sin(u*PI))*(1-j)
    coin(g,Math.max(0,s),x,y,46,j?1:-1)
  }
  space(g,176,545,-.26)
  path(g,'M-315 -105L233 -105L246 165L-321 179Z',gradient(g,0,-115,65,163,'#fff0b9','#f3d6a2','#d5a565'),'#835031',2)
  path(g,'M-201 -91 L210 -91 L217 143L-200 149',null,'#aa5e3d',2.2)
  path(g,'M-200 -85L202 -85L209 134L-200 142',null,'#aa5e3d',1.1)
  g.font='600 45px "Songti SC",serif'
  g.fillStyle='#98543e'
  g.fillText('取 相 袋',-83,17)
  rect(g,-100,45,195,2,'#ae6d4d')
  g.restore()
  const up=ease(12.62,13.3,t)
  const xx=926+203*up, yy=442-104*up+3*cos(t*3)
  g.save()
  g.filter='blur(12px)'
  oval(g,xx-24,yy+41+51*up,139+43*up,77,'#4d242c70')
  g.restore()
  paw(g,p.mitten,xx,yy,3.705-.16*up+.013*sin(5*t),214,1-up)
  const sleep=p['riceball-doze']
  const look=ease(12.82,13.64,t)
  space(g,1122-33*look,105+28*look+3*cos(t*2),-.09-.11*look)
  g.shadowColor='#31162c57'
  g.shadowOffsetY=13
  g.shadowBlur=21
  g.drawImage(sleep,-210,-240,466,466*sleep.height/sleep.width)
  g.restore()

  glow(g,1195,61,435,'#ffe3a7',.42)
  glow(g,620,614,234,'#ffb16e',.18)
}
export function camera(plates,lines) {
  const g=sheet(),noise=grain(47),words=lines.map(l=>l.text)
  return (n,img)=>{
    const t=n/24
    g.save()
    g.lineJoin='round'
    g.lineCap='round'
    if(n<57)receipt(g,t,plates,words)
    else if(n<99){
      g.drawImage(img,0,0,W,H)
      glow(g,545,290,743,'#ffdc9e',.4*ease(63,56,n))
    } else if(n<258) receipt(g,t,plates,words)
    else money(g,t,plates,words)
    if(n<57||n>=99)motes(g,t,45)
    g.restore()
    finish(g,noise,t,.075)
    return g.canvas
  }
}
