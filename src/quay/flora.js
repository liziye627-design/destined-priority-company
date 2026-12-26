import { PI, TAU, sin, cos } from '../craft.js'
import { luminous } from './model.js'

const leaves=[0x71864a,0x346449,0x377754,0x4f8343,0x94a657,0x395846]
const pots=[0xa7573a,0x648d8a,0xd7895b,0xe7dbc2,0xa45135,0x6b9db9,0xba7247]
export const blooms=[0xf35652,0xff9565,0xffb3c3,0xffcf49,0xef4574,0xfff0df,0xb488d9]
const pick=(r,a)=>a[Math.floor(r()*a.length)]
export function ceramic(p,x,y,z,s=1,color=0xb56141){
 p.cyl(color,x,y+s*.13,z,s*.157,s*.255,s*.103,10)
 p.cyl(color,x,y+s*.242,z,s*.17,s*.053,s*.166,10)
 p.cyl(0x3a281d,x,y+s*.266,z,s*.147,.012,s*.145,10)
 p.shade(x,y,z,.33*s,.12*s,.32*s,.8)
}

export function flower(p,x,y,z,radius,c,phase=0,counts=6){
 const r=p.world.rand, a=phase+sin(x*31)*.38
 // Creased petals turn slightly up towards the light.
 const tint=luminous(c,.38)
 for(let j=0;j<counts;j++){
  const phi=a+TAU*j/counts
  const s=radius*(.88+r()*.2)
  p.blade(tint,x,y,z,s*(counts>7?.49:.85),s,-.04+r()*.18,sin(phi)*.38,phi)
 }
 p.oval(luminous(counts>7?0x6f3f19:0xffc341,.43),x,y+radius*.06,z+radius*.27,radius*.4,radius*.39,radius*.28,0,0,0,5)
}
export function bouquet(p,x,y,z,s=1,color=0xf85761,n=5,sunflower=false) {
 const r=p.world.rand
 for(let i=0;i<n;i++){
  const a=i*2.399,d=s*(.065+.13*Math.sqrt(i/n))
  const u=x+cos(a)*d,v=z+sin(a)*d,h=y+s*(.44-.17*i/n+r()*.14)
  p.rod(0x44632e,[x,y,z],[u,h,v],.008*s,.006*s,4)
  p.blade(pick(r,leaves),(u+x)*.5,(h+y)*.5,(v+z)*.5,s*.116,s*.24,.6,a+1)
  flower(p,u,h,v,(sunflower?.116:.067+r()*.034)*s,color,a,sunflower?10:5)
 }
}
export function plant(p,x,y,z,s=1,flowerColor=0,style=0,pot) {
 const r=p.world.rand
 ceramic(p,x,y,z,s,pot||pick(r,pots))
 y+=.256*s
 for(let i=0;i<12;i++){
  const a=i*2.399+r()*.16,j=i/12
  const h=(.31+r()*.23)*(style===1?1.64:1)
  p.blade(pick(r,leaves),x+.06*s*cos(a),y,z-.06*s*sin(a),s*(style===1?.16:.095),s*h*(1-j*.35),j*1.14-.38,a,0)
 }
 if(flowerColor)bouquet(p,x,y,z,s,flowerColor,4)
}
export function trailing(p,x,y,z,h=.85,n=3) {
 const r=p.world.rand
 for(let j=0;j<n;j++){
  const x0=x+(j-(n-1)*.5)*.082,f=h*(.6+r()*.55)
  const pts=[]
  for(let i=0;i<10;i++){
   const u=i/9
   const q=x0+.05*sin(u*6+j), t=y-f*u, b=z+.08*cos(3.5*u+j)
   pts.push([q,t,b])
   p.blade(pick(r,leaves),q,t,b,.085+r()*.03,.16-u*.07,2.41,i*2.39,.4)
  }
  p.wire(0x5f6b31,pts,.008,9,4)
 }
}
// Broad-leaf plane trees. Large curled leaves have individual silhouettes even
// as the camera moves under the canopy. No flat foliage cards.
export function planeTree(root,x,z,s,side){
 const p=root.part('Platanus',x,0,z,0,s), r=p.world.rand
 const bark=0x534433
 const limb=(a,b,d,e)=>p.rod(bark,a,b,d,e,8)
 const fork=[.2*side,3.82,.09]
 limb([0,0,0],[-.05*side,1.93,0],.32,.23)
 limb([-.05*side,1.9,0],fork,.23,.19)
 for(let k=0;k<8;k++){
  const a=k*TAU/8
  limb([0,.56,0],[cos(a)*.52,0,sin(a)*.53],.14,.044)
 }
 for(let i=0;i<9;i++){
  const a=i*2.399
  const x1=side*.66+cos(a)*(1.62+r()*.58)
  const z1=sin(a)*1.84
  const b=[x1*.63,4.1+r()*1.23,z1*.52]
  limb(fork,b,.13,.092)
  for(let j=0;j<4;j++){
   const x2=x1+cos(j*1.56)*.998,y=5.36+r()*1.533,z2=z1+sin(j*1.56)*1.04
   limb(b,[x2,y,z2],.064,.012)
   // smaller branches form shaggy silhouettes around the canopy
   const darks=[0x173f35,0x225435,0x256542,0x29684c,0x428143,0x1d583d]
   for(let k=0;k<12;k++){
    const t=k*2.399,d=.18+r()*.892
    const x3=x2+cos(t)*d,z3=z2+sin(t)*d,h=y+r()*.784-.28
    limb([x2,y,z2],[x3,h,z3],.017,.006)
    for(let q=0;q<8;q++){
     const ra=r()*TAU,dy=r()*.25-.105
     p.blade(pick(r,darks),x3+.056*cos(ra),h+dy,z3+.056*sin(ra),.18+r()*.188,.236+r()*.314,r()*2.05,ra,r()*.75-.36)
    }
   }
  }
 }
 p.shade(0,0,0,2,.6,1.72,.83)
}
