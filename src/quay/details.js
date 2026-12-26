import {PI,sin,cos,TAU} from '../craft.js'
import {luminous} from './model.js'
import {chinaSign,panes,patina,poster} from './surfaces.js'
import {plant,trailing,blooms} from './flora.js'

export const brass=0xc68946, iron=0x423c39
const milk=0xffeac0, cord=0x282832
export const lit=luminous(0xfff4cb)
export function AC(p,x,y,z) {
 const a=p.part('Condenser',x,y,z)
 for(const u of [-.31,.31]){
  a.box(iron,u,-.32,.17,.038,.046,.46)
  a.rod(iron,[u,-.3,.36],[u,-.54,0],.017)
 }
 a.bevel(0xddd3b9,0,0,.18,.96,.57,.34,.04)
 a.cyl(0x2f3d46,-.154,0,.35,.236,.023,.235,18,PI/2)
 for(let j=0;j<4;j++)a.oval(0x66675c,-.154+.11*cos(PI/2*j),.11*sin(PI/2*j),.365,.118,.063,.013,0,0,.41+j*PI/2)
 a.cyl(0xbab394,-.154,0,.38,.058,.017,.058,8,PI/2)
 for(let j=0;j<3;j++)a.ring(0x726757,-.154,0,.384,.093+.062*j,.011)
 for(let j=0;j<4;j++)a.box(0x857f6f,-.154,0,.39,.46,.012,.011,0,0,j*PI/4)
 for(let j=0;j<5;j++)a.box(0x9f9788,.29,-.15+j*.035,.353,.21,.012,.008)
 a.box(0xb95132,.29,.157,.354,.19,.065,.009)
 a.wire(0xa19781,[[.44,-.04,.13],[.61,-.18,.12],[.61,-.53,.107],[.39,-.62,.01]],.024)
 a.shade(0,-.1,0,.92,.64,.26)
}
export function curtains(p,x,y,z,w,h,tint,side=1){
 p.patch(patina('cloth',tint),24,7,(u,v)=>{
  const f=1-.36*sin(PI*v)
  return [x+side*(f*u-.48)*w,y+h*(v-.5)+.017*sin(u*6*PI)*(1-v),z+.047*sin(9*PI*u)+.013*cos(4*u+v*PI)]
 })
 p.box(brass,x-.2*w*side,y-.05,z+.026,w*.69,.066,.078)
}
export function windowFrame(p,x,y,z,w,h,warm,variant=0,wood=0x533c2a,garden=false){
 const a=p.part('Sash_'+(warm?'lit':'cool'),x,y,z)
 a.box(iron,0,0,-.068,w+.09,h+.088,.126)
 a.rect(panes(warm,variant%3),0,0,.001,w,h)
 for(const side of [-1,1]){
  a.box(wood,side*w*.495,0,.039,.078,h+.084,.1)
  a.box(wood,0,side*h*.497,.045,w+.08,.069,.11)
 }
 for(let j=1;j<4;j++)a.box(wood,-w*.5+w*j/4,0,.05,j===2?.063:.038,h,.092)
 a.box(wood,0,.235*h,.055,w,.053,.092)
 a.box(0xc3bba4,0,-h*.5-.08,.078,w+.32,.123,.32)
 a.shade(0,-h*.5-.15,0,w*.88,.35,.28,.86)
 if(variant!==2)curtains(a,variant%2?w*.422:-w*.422,0,.012,.29,h*.94,warm?0xd78b4b:0x779da1,variant%2?-1:1)
 if(warm)a.halo(0,0,.2,w*1.28,0xffb639,.22)
 if(warm)a.light(.03,-.15,.38,2.74,.98,0xffaf4c)
 if(garden){
  a.box(0x433e32,0,-h*.5-.08,.28,w+.42,.079,.32)
  for(let i=0;i<2;i++)a.rod(iron,[(i-.5)*w*.8,-h*.5-.09,.38],[(i-.5)*w*.8,-h*.5-.43,0],.029)
  a.box(iron,0,-h*.5+.102,.464,w+.42,.031,.033)
  const k=Math.round(w/.315)+1
  for(let j=0;j<k;j++){
   const u=(j-(k-1)*.5)*(w+.08)/(k-1)
   a.box(iron,u,-h*.5+.006,.467,.019,.186,.023)
   plant(a,u,-h*.5-.022,.27,.72+a.world.rand()*.28,blooms[(j*2+variant)%7])
  }
  trailing(a,variant%2?-.39*w:.42*w,-h*.5,.49,.61)
 }
}
// Strips sewn over curved frames. The valance hangs vertically and each
// scallop has a small piping strip along its edge.
export function awning(p,x,y,z,w,d,red,cream=0xf8db9d,rows=15){
 const a=p.part('Canvas_awning',x,y,z)
 for(let j=0;j<rows;j++){
  const u0=(j/rows-.5)*w,sw=w/rows
  const paint=patina('cloth',j%2?red:cream)
  const sag=u=>sin(PI*u)*.034
  a.patch(paint,4,6,(u,v)=>[u0+u*sw,-.038*(1-v)-.196*(1-v)**2+sag(u),d*(1-v)])
  a.patch(paint,6,2,(u,v)=>[u0+u*sw,-.232-(1-v)*(.09+.049*sin(PI*u))+sag(u)*v,d+.004+.024*sin(u*PI)])
  a.rod(0x764635,[u0,0,0],[u0,-.234,d],.009,.009,4)
 }
 for(const side of [-1,1]){
  const u=side*(w*.5-.078)
  a.rod(iron,[u,-.72,0],[u,-.233,d],.022)
  a.rod(iron,[u,0,0],[u,-.233,d],.017)
 }
 a.box(iron,0,-.232,d-.024,w+.08,.034,.046)
 a.box(0x7d5a39,0,0,0,w+.12,.088,.107)
 a.shade(0,-.24,.04,w*.84,.57,.93,.57)
}
export function hanging(p,x,y,z,w,h,tint,phase=0){
 const a=p.part('Washing',x,y,z)
 a.patch(patina('cloth',tint),18,9,(u,v)=>{
  const curve=.074*sin(u*7*PI+phase+.5*v)+.041*sin(u*PI*3)+.126*(1-v)**2
  return [(u-.5)*w*(1.09-.11*v)+.06*(1-v)**2,-(1-v)*h+.027*sin(u*5*PI)-.04*sin(u*PI),curve]
 })
 for(const i of [-1,1])a.box(0xc18b4e,i*w*.4,0,.027,.037,.115,.055,.08,0,i*.09)
 return a.g
}
export function bulb(p,x,y,z,drop=.45,shade=0x497875,s=.27) {
 p.rod(cord,[x,y,z],[x,y-drop,z],.015)
 y-=drop
 p.cyl(iron,x,y,z,.057,.16,.063,10)
 p.cyl(shade,x,y-.13,z,.083,.159,s,18)
 p.ring(0xd8af76,x,y-.209,z,s,.017,PI/2)
 p.cyl(lit,x,y-.211,z,s*.95,.008,s*.95,16)
 p.oval(lit,x,y-.214,z,.097,.135,.097)
 p.halo(x,y-.31,z,1.94,0xffa640,.46)
 p.light(x,y-.38,z,4.7,1.96,0xffbc70)
}
export function lantern(p,x,y,z,r=.235){
 p.rod(iron,[x,y+.66,z],[x,y+.31,z],.016)
 p.oval(luminous(0xff602d,.79),x,y,z,r,r*1.46,r,0,0,0,14)
 for(let i=-4;i<=4;i++)p.ring(0xb44721,x,y+i*r*.275,z,r*Math.sqrt(1-(i*.19)**2),.009,PI/2,0,0,14)
 for(const d of [-1,1])p.cyl(iron,x,y+d*r*1.36,z,r*.55,r*.34,r*.55,10)
 p.cyl(0xb43725,x,y-r*1.93,z,.022,.19,.064,7)
 p.halo(x,y,z+.049,1.69,0xff6125,.42)
 p.light(x,y,z,r*10,1.36,0xff702d)
}


const glass=[0x398775,0xce6329,0xb84535,0xd4992b,0x405444]
export function bottle(p,x,y,z,s,index=0,inside=false){
 const c=inside?luminous(glass[index%5],.64):glass[index%5]
 p.cyl(c,x,y+.104*s,z,.053*s,.19*s,.05*s,8)
 p.cyl(c,x,y+.219*s,z,.021*s,.056*s,.053*s,8)
 p.cyl(c,x,y+.268*s,z,.022*s,.077*s,.022*s,8)
 p.cyl(index%2?0xffcc42:0xce3321,x,y+.312*s,z,.029*s,.021*s,.029*s,8)
 p.cyl(inside?lit:milk,x,y+.106*s,z,s*.055,s*.08,s*.055,8)
 p.box(0xe0542e,x,y+.115*s,z+.055*s,.06*s,.038*s,.002)
}
// Pagoda crown, top-lit display, coin return and metal ventilation grille.
export function cooling(p,x,y,z,yaw,s=1,machine=false){
 const a=p.part(machine?'Lemonade_dispenser':'Cold_cabinet',x,y,z,yaw,s)
 const jade=machine?0x5f9864:0x88c7b9
 a.bevel(jade,0,1.06,0,1.06,2.104,.83,.076)
 a.box(0x294442,0,.07,0,.95,.12,.77)
 a.bevel(0xf0e5ce,0,1.18,.417,.963,1.72,.044,.019)
 a.box(luminous(0x8fc6b9),0,1.181,.441,.84,1.62,.031)
 a.rect(chinaSign('冰镇汽水',4.1,'#d8fff0','#216b61'),0,1.91,.464,.88,.22)
 for(let i=0;i<3;i++){
  const h=.74+i*.353
  a.box(0x588485,0,h-.025,.52,.87,.07,.17)
  a.box(lit,0,h+.007,.593,.86,.023,.018)
  for(let j=0;j<6;j++){
   const u=(j-2.5)*.134
   bottle(a,u,h,.528,.94,(i+Math.floor(j/2))%5,true)
   if(machine)a.box(0xffda87,u,h-.03,.611,.059,.025,.015)
  }
 }
 for(const i of [-1,1])a.box(0xe5e1c7,i*.449,1.242,.52,.052,1.07,.183)
 a.box(luminous(0xeaffed),0,1.774,.522,.896,.06,.183)
 a.box(jade,0,.35,.468,.99,.613,.084)
 if(machine){
  a.box(iron,.205,.468,.511,.294,.251,.04)
  a.box(0xabb8af,.205,.513,.543,.156,.078,.023)
  a.box(0x482c21,.205,.52,.559,.096,.012,.01)
  a.cyl(luminous(0xf84024),.19,.416,.548,.037,.052,.037,9,PI/2)
  a.box(0x273b39,-.213,.376,.512,.401,.19,.017)
 }else{
  a.box(0xb49b6d,.39,1.21,.635,.044,.62,.051)
  for(let i=0;i<7;i++)a.box(0x426764,0,.221+i*.042,.519,.78,.023,.029)
 }
 a.rect(poster('soda'),.531,1.21,.01,.56,.76,0,PI/2)
 a.light(0,1.35,1.14,2.92,1.67,0x96ffee)
 a.shade(0,.01,0,.98,.33,.9,.88)
 return a
}
export function placard(p,x,y,z,which='menu',s=1,ry=0){
 const a=p.part('Pavement_board',x,y,z,ry,s)
 for(const d of [-1,1]){
  for(const u of [-1,1])a.box(0xb47442,u*.31,.51,d*.14,.064,1.06,.059,-.28*d)
  a.box(brass,d*.31,.32,0,.035,.043,.41)
 }
 a.box(iron,0,.57,.136,.64,.79,.077,-.28)
 a.rect(poster(which),0,.579,.18,.54,.688,-.28)
 a.shade(0,0,0,.79,.31,.58)
}
