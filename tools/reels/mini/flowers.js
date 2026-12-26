import {W,H,PI,tau,random,space,glow,rect,path,oval,gradient,cos,sin,exp,clamp,ease} from './paint.js'

const colors = [
  ['#ff6d2c','#ff933c','#ffbf63','#ffdc67','#fff8c6'],
  ['#fa3967','#ff4686','#ff7193','#ffb2bc','#fff0e9']
]
const r=random(520)
const pieces=Array.from({length:183},(_,j)=>{
  const a=(j%36 +.28*r())*tau/36
  const z=j<108?(.54-(j/36|0)*.48):r()*2-1
  const speed=(j<108?175+90*r():114+222*r())*Math.sqrt(1-z*z)
  return {a,z,vx:cos(a)*speed,vy:sin(a)*speed,vz:z*240,
    delay:.073*r(),phi:r()*tau,k:4+r()*4,c:r(),heavy:j<108,
    size:j<108?11+7*r():2+9*r(),last:1.65+1.55*r()}
})
function flight(q,t) {
  // Initial impulse, linear drag across the sparks, then gravity.
  const flight=(1-exp(-1.01*t))/1.01
  const flutter=q.phi+q.k*t
  const z=q.vz*flight+sin(flutter)*t*5
  const d=790/(790-z)
  const x=(q.vx*flight+t*t*8+sin(flutter)*6*t)*d
  const y=(q.vy*flight+(t-flight)*96+cos(flutter)*3*t)*d
  return [x,y,d]
}
function petal(g,q,t,colors) {
  const age=t-q.delay
  if(age<0||age>=q.last)return
  const [x,y,z]=flight(q,age)
  const fold=sin(q.phi+age*q.k*.8)
  const size=q.size*z*(.68+.32*ease(0,.24,age))
  space(g,x,y,q.a+PI*.5+age*age*fold*.57,size*(.48+.45*fold),size)
  g.globalAlpha*=ease(q.last,q.last-.82,age)
  const light=clamp(.74+fold*.22-age*.17)
  const k=Math.floor(light*4)
  // A hot core with a softer rim. The spent sparks tumble like falling blossoms.
  const a=ease(1.2,.13,age)
  g.globalCompositeOperation='screen'
  g.scale(.57,.62)
  oval(g,0,0,.33+.17*a,.42+.36*a,colors[k])
  oval(g,0,0,.19,.45,colors[4])
  if(q.heavy)glow(g,0,0,3.1,colors[1],.50+.44*a)
  if(q.heavy && q.c>.73)
    path(g,'M-.1 -.11Q0 -.87 .05 -1.57Q.07 -.14 .56 -.02Q.11 .09 -.05 1.4Q-.09 .25 -.54 -.02Z',colors[4])
  g.restore()
}
function launch(g,x,y,t,col) {
  const e=ease(-.9,0,t)
  if(!e)return
  const p=Math.sqrt(e)
  const a=x-67*(1-p),b=y+(376-y)*(1-p)
  const span=Math.min(117,400-b)
  rect(g,a-.98,b,1.9,span,gradient(g,a,b,a,b+span,col[3],col[1]+'00'))
  for(let j=1;j<41;j++) {
    const q=pieces[j]
    const f=(q.phi*4.03+t*1.9+3)%1
    oval(g,a+sin(q.a+6*t)*11*f-14*f,b+f*span,1+(1-f)*1.3,1.8,col[2]+'bb')
  }
  glow(g,a,b,42,col[1])
  oval(g,a,b,3.5,5.5,col[4])
}
export function burst(g,x,y,size,t,number) {
  const colorset=colors[number]
  if(t<0)return launch(g,x,y,t,colorset)
  if(t>3.2)return
  const flash=exp(-t*6)
  glow(g,x,y,410*size,colorset[1],flash*.81+.19*ease(2,0,t))
  space(g,x,y,number*.083,size)
  // The ballistic trails are reflected in the river and the kitten’s eye.
  g.save()
  g.globalCompositeOperation='lighter'
  for(let i=0;i<pieces.length;i++) {
    const q=pieces[i]
    if(t<q.delay || t>q.last)continue
    const s=t-q.delay
    const [u,v,d]=flight(q,s)
    const [a,b]=flight(q,Math.max(0,s-.47))
    const [m,n]=flight(q,Math.max(0,s-.23))
    const shiver=sin(t*17+q.phi)*.24+.76
    g.globalAlpha=.78*ease(1.67,.22,s)*shiver
    const tone=gradient(g,a,b,u,v,colorset[1]+'00',colorset[1]+'bc')
    path(g,'M'+a+' '+b+' Q'+m+' '+n+' '+u+' '+v,null,tone,1.47*d)
    if(i%2===0)glow(g,u,v,14*d,colorset[1],.66)
    if(i%3===0){
      g.globalAlpha=shiver*.75*ease(q.last,.01,t)
      oval(g,u-4*d,v-4*d,1.7,1.7,colorset[4])
    }
  }
  g.restore()
  for(const q of pieces)petal(g,q,t,colorset)
  // The later charge fills the heart of the bloom.
  if(t>.23) {
    space(g,0,0,.65,.46)
    for(const q of pieces.slice(0,65))petal(g,q,t-.23,colorset)
    g.restore()
  }
  glow(g,0,0,125,colorset[2],flash*1.5+.65*ease(1.34,.12,t))
  g.restore()
  // Narrow water ripples under the corresponding firework.
  g.save()
  g.globalCompositeOperation='screen'
  for(let j=0;j<146;j++) {
    const q=pieces[j]
    const u=(q.phi/tau+1+t*.075)%1
    const h=385+288*u
    const xx=x+(q.c-.5)*(62+u*111)+8*sin(q.phi+t*2.3)
    g.globalAlpha=.75*ease(2.6,.2,t)*(.58+.4*sin(j*t*.054+j))
    oval(g,xx,h,3+u*15,.57+u*1.51,colorset[1+(j%3)])
  }
  g.restore()
}
export function water(g,backdrop,t) {
  g.drawImage(backdrop,0,0,W,H)
  // Sky stays put. The water only catches small horizontal moving highlights.
  rect(g,0,0,W,H,gradient(g,0,0,0,H,'#050f4938','#32246112','#5d477611','#10194439','#020f395d'))
  g.save()
  g.globalCompositeOperation='screen'
  for (let j=0;j<183;j++){
    const q=pieces[j]
    const u=q.c
    const x=(q.phi/tau)*W+sin(t+q.a*10)*9,y=382+u*280
    g.globalAlpha=.14*(.5+.49*cos(t*2.4+q.phi*26))
    oval(g,x,y,3+u*12,.32+u,'#e6dbfa')
  }
  g.restore()
  for(let i=0;i<74;i++){
    const x=i*17.6
    const f=.59+.21*sin(t*1.03+i*2)
    oval(g,x,301+sin(i*.22)*2,1.12,1.02,'#ffe8a4')
    if(i%3===1)glow(g,x,301,8,'#ffae58',f)
  }
}
