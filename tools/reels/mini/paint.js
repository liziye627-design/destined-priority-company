// Coordinates are in a 1280 x 720 camera gate. The final exporter downsamples once.
export const W = 1280, H = 720, tau = 2*Math.PI
export const {sin,cos,pow,PI,exp,sqrt} = Math
export const clamp = n => Math.min(1, Math.max(0,n))
export const mix = (a,b,k) => a+(b-a)*k
export function ease(a,b,t) {
  const p=clamp((t-a)/(b-a))
  return p*p*(3-2*p)
}
export function random(seed) {
  return () => ((seed=(Math.imul(1664525,seed)+1013904223)>>>0) / 4294967296)
}
export function sheet(w=W,h=H) {
  const c = document.createElement('canvas')
  c.width=w
  c.height=h
  return c.getContext('2d')
}
export function space(g,x,y,r=0,s=1,h=s) {
  g.save()
  g.translate(x,y)
  if(r)g.rotate(r)
  g.scale(s,h)
}
export function gradient(g,x,y,u,v,...colors) {
  return stops(g.createLinearGradient(x,y,u,v),colors)
}
function stops(b,colors) {
  colors.forEach((c,i)=>Array.isArray(c)?b.addColorStop(...c):b.addColorStop(i/(colors.length-1),c))
  return b
}
export function paint(g,p,f,s,w) {
  if(f) {g.fillStyle=f; g.fill(p)}
  if(s) {g.strokeStyle=s;g.lineWidth=w??1;g.stroke(p)}
}
export function path(g,p,...inks) {paint(g,new Path2D(p),...inks)}
export function oval(g,x,y,a,b,...inks) {
  const p=new Path2D()
  p.ellipse(x,y,a,b,0,0,tau)
  paint(g,p,...inks)
}
export function rect(g,x,y,w,h,f) {
  g.fillStyle=f
  g.fillRect(x,y,w,h)
}
export function glow(g,x,y,r,color,strength=1) {
  space(g, x, y)
  g.globalAlpha*=strength
  g.globalCompositeOperation='screen'
  rect(g,-r,-r,r*2,r*2,stops(g.createRadialGradient(0,0,0,0,0,r),[color,color+'62',color+'14',color+'00']))
  g.restore()
}
export function clip(g,p) {
  g.save()
  g.clip(new Path2D(p))
}
export function grain(seed) {
  const a=sheet(520,360)
  const pixels=a.createImageData(520,360)
  const r=random(seed)
  for(let i=0;i<pixels.data.length;i+=4) {
    const v=255*(.18+.64*r())
    pixels.data.set([v,v,v,255],i)
  }
  a.putImageData(pixels,0,0)
  return a.canvas
}
export function finish(g,texture,t,amount=.06) {
  g.save()
  const v=g.createRadialGradient(650,312,270,650,312,802)
  v.addColorStop(0,'#25193100')
  v.addColorStop(1,'#0e0c2642')
  rect(g,0,0,W,H,v)
  g.globalAlpha=amount
  g.globalCompositeOperation='overlay'
  const m=g.createPattern(texture,'repeat')
  g.translate(-Math.floor((t*55)%112),-Math.floor((t*35)%70))
  rect(g,0,0,W+120,H+80,m)
  g.restore()
}
export function motes(g,t,n=58) {
  const r=random(310)
  g.save()
  g.globalCompositeOperation='screen'
  for(let i=0;i<n;i++) {
    const z=r(), x=(1360*r()+sin(t*.42+i)*12+t*z*8)%1360-35, y=(860+860*r()-t*6*(z+.2))%860-68
    g.globalAlpha=(.32+.25*cos(t*1.9+i))*(1-.5*z)
    const k=1.1+3.8*z**5
    oval(g,x,y,k,k*.79,'#ffe2b6')
    if(z>.88)glow(g,x,y,k*3.5,'#ffcc88',.5)
  }
  g.restore()
}
export function metal(g,y,h) {
  return gradient(g,0,y,0,y+h,'#402638',[.12,'#8b5341'],[.24,'#ffd683'],[.29,'#fffacd'],[.44,'#d49b55'],[.64,'#98633f'],[.8,'#764139'],[.91,'#bf7848'],'#412539')
}
export function shaft(g, x,y,d,r,z=1) {
  space(g,x,y,r,z)
  rect(g,0,-15,d,30,metal(g,-15,30))
  for(const j of [0,d-18]){
    rect(g,j,-18,18,36,metal(g,-18,36))
    for(const i of [1,5,15])rect(g,j+i,-15,1.5,30,'#553427b0')
  }
  g.restore()
}
export function bolt(g,x,y,r,rotation=.42) {
  oval(g,x+1,y+3,r+2,r+2,'#211522ab')
  oval(g,x,y,r,r,metal(g,y-r,2*r),'#44202a',1.6)
  space(g,x,y,rotation)
  rect(g,-.7*r,-.095*r,1.4*r,.19*r,'#492c30')
  g.restore()
}
