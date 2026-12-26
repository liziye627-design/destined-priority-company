import { PI,TAU,sin,cos,clamp } from '../craft.js'
import { luminous } from './model.js'
import { chinaSign,patina,printPaper } from './surfaces.js'
import { clock,drawers,radio,counter,shelving,stool,oak,umber,timber } from './rooms.js'
import { brass,iron,lit,curtains,bulb } from './details.js'
import { plant } from './flora.js'

const black=0x2d2527,white=0xf9dbab,crimson=0x8d2633
function portrait(root,x,y,z,w,k,yaw=0,rz=0){
 const a=root.part('Oak_frame_'+k,x,y,z,yaw)
 a.roll.z=rz
 a.box(patina('wood',k%2?umber:0xb16c33),0,0,0,w,w*.76,.091)
 a.box(brass,0,0,.047,w*.929,w*.693,.029)
 a.rect(printPaper(k,k%3!==0),0,0,.067,w*.899,w*.656)
 a.shade(0,-.136,-.126,w*.8,w*.638,.41,.738)
 return a
}
function lens(a,x,y,z,s=1){
 const m=a.part('Lens',x,y,z,0,s)
 for(let i=0;i<6;i++){
  const r=[.203,.217,.197,.219,.186,.192][i]
  m.cyl(i%2?black:brass,0,0,i*.051,r,.056,r,19,PI/2)
 }
 m.cyl(0x1d3543,0,0,.293,.157,.024,.156,22,PI/2)
 m.ring(0x1c212a,0,0,.315,.144,.031)
 m.ring(0x627280,0,0,.314,.083,.011)
 m.oval(luminous(0xc7f4e4,.9),-.049,.066,.322,.031,.015,.012,0,0,.562)
}
function rangefinder(p,x,y,z,s,yaw){
 const a=p.part('Rangefinder',x,y,z,yaw,s)
 a.bevel(black,0,.201,0,.681,.366,.276,.039)
 a.bevel(0xd0bea4,0,.377,0,.709,.104,.304,.022)
 a.box(0xbba187,0,.052,0,.683,.051,.286)
 a.box(0x3a585f,.172,.387,.157,.142,.076,.031)
 a.cyl(brass,-.231,.466,0,.054,.078,.053,11)
 a.cyl(iron,.217,.448,0,.078,.06,.078,12)
 lens(a,-.031,.215,.17,.89)
 a.shade(0,.009,0,.638,.167,.364)
}
function studioCamera(root,x,z){
 const a=root.part('Studio_camera',x,0,z,-.521)
 const wood=patina('wood-upright',0x9b5e36)
 for(let j=0;j<3;j++){
  const t=TAU*j/3+PI
  const dx=sin(t),dz=cos(t)
  a.rod(wood,[dx*.574,0,dz*.574],[dx*.162,1.409,dz*.162],.046,.086,6)
  a.rod(brass,[dx*.536,.132,dz*.536],[dx*.46,.396,dz*.46],.05,.056,6)
  a.rod(umber,[dx*.45,.478,dz*.45],[0,.751,0],.021)
  a.shade(dx*.574,0,dz*.574,.174,.147,.169)
 }
 a.cyl(iron,0,1.388,0,.34,.109,.34,16)
 a.cyl(brass,0,1.459,0,.205,.064,.206,16)
 a.box(timber,0,1.537,.053,.914,.113,1.026)
 for(const d of [-1,1]){
  a.box(wood,0,1.921,d*.361,.852,.747,.108)
  a.box(0xbd7d47,0,1.922,d*.419,.741,.636,.039)
  a.box(brass,d*.361,1.911,.443,.043,.672,.055)
  for(const h of [-1,1])a.oval(brass,d*.337,1.919+h*.275,.469,.031)
 }
 for(let i=0;i<10;i++){
  const w=i%2?.692:.783
  a.box(i%2?black:0x493438,0,1.925,-.286+i*.063,w,w-.042,.065)
 }
 lens(a,0,1.942,.462,1.163)
 a.box(iron,.261,2.343,.242,.187,.129,.203)
 a.rect(0x799699,.261,2.348,.348,.147,.074)
 a.wire(black,[[-.344,1.941,.454],[-.712,1.605,.247],[-.752,.976,.138],[-.581,.795,.324],[-.434,1.112,.543]],.014)
 a.cyl(0x52443a,-.43,1.106,.559,.068,.19,.077,9,.547)
 a.shade(0,0,0,.914,.369,.935,.467)
 const shutter=a.part('Flash',0,2.008,.823)
 shutter.oval(lit,0,0,0,.151,.158,.039)
 shutter.halo(0,0,.079,4.464,0xfff5cc,1)
 a.motion(s=>{
  const t=Math.min(s.t-s.detailAt,s.t-s.printAt)
  shutter.g.visible=t>=0&&t<.271
  shutter.g.scale.setScalar(clamp(1-t*3.567,.012,1))
 })
}
function dryLine(p,x,y,z,w,phase){
 const a=p.part('Drying_line',x,y,z)
 const h=(u)=>-.379*sin(u*PI)
 a.wire(0x3b2c22,Array.from({length:9},(_,i)=>[(i/8-.5)*w,h(i/8),0]),.016)
 for(const d of [-1,1])a.rod(brass,[d*w*.5,0,0],[d*w*.5,0,-.54],.024)
 for(let i=0;i<6;i++){
  const u=(i+.5)/6
  const photo=a.part('Drying_'+i,(u-.5)*w,h(u),.011)
  photo.roll.z=.077*cos(i+phase)
  photo.rect(printPaper(phase+i,i%3!==1),0,-.254,0,.691,.496)
  photo.box(oak,-.002,.001,.015,.047,.174,.046)
  photo.motion((s,t)=>photo.roll.x=.039+.107*cos(t*1.379+i))
 }
}
function studioBackdrop(p){
 const a=p.part('Portrait_corner',4.332,0,-3.471)
 a.box(patina('cloth',0x605851),0,2.324,-.436,3.039,4.243,.077)
 a.cyl(0x835e38,0,4.423,-.225,.089,3.488,.091,13,0,0,PI/2)
 for(const d of [-1,1]){
  curtains(a,d*1.222,2.316,-.259,.942,4.215,crimson,-d)
  stool(a,d*.416,.135,0xa56e45,true,-d*.24)
 }
 portrait(a,0,2.974,-.287,1.343,3)
 a.rect(chinaSign('证件照 · 合影',4.68,'#f5e5be','#833f37'),0,1.927,-.235,1.516,.318)
}


export function studio(p){
 const front=counter(p,-.183,-2.698,5.382,0x563734,0x93573d)
 front.rect(chinaSign('快照 · 彩扩',5.1,'#fae0a2','#9a3124'),0,.544,.664,2.183,.42)
 rangefinder(front,-1.643,1.155,.014,1.249,.156)
 for(let i=0;i<4;i++){
  front.cyl(i%2?0xeac343:0x4c806d,-2.424+i*.15,1.284,.316,.073,.256,.073,10)
  front.cyl(black,-2.424+i*.15,1.423,.317,.081,.035,.081,10)
 }
 // Two trays and one print rising out of the developer. The full-size
 // exposure displayed by the game comes from its captured street frame.
 for(const i of [-1,1]){
  const x=.297+i*.578
  front.box(0xc8c0a9,x,1.192,.127,1.099,.083,.849)
  front.box(i>0?0x724735:0x48615e,x,1.242,.127,1.047,.026,.802)
  for(const d of [-1,1]){
   front.box(white,x+d*.544,1.252,.127,.037,.078,.836)
   front.box(white,x,1.252,.127+d*.406,1.097,.078,.038)
  }
 }
 const contact=front.part('Developed_print',.861,1.264,.151)
 contact.rect(printPaper(0,false),0,0,0,.927,.674,-PI/2)
 contact.motion(s=>{
  const t=clamp((s.t-s.printAt)/1.586,0,1)
  contact.g.visible=s.printAt>0
  contact.pos.y=1.297+.322*t
  contact.roll.x=.617*t
 })
 front.rect(printPaper(2),-.232,1.266,.103,.863,.624,-PI/2,.071)
 front.cyl(black,2.014,1.211,0,.342,.117,.37,18)
 front.box(iron,2.011,1.723,-.204,.056,1.111,.066)
 front.box(black,2.018,2.142,.025,.09,.087,.546)
 front.cyl(0x584939,2.012,1.943,.224,.152,.38,.18,12)
 front.cyl(luminous(0xf04928,.79),2.012,1.729,.223,.133,.107,.133,14)
 front.light(1.86,1.644,.139,2.54,1.876,0xff3f19)
 front.halo(1.876,1.719,.253,1.877,0xfa4119,.591)
 const rack=shelving(p,.955,1.398,-3.809,2.846,1.897,.596,3,3)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const u=(i-1)*.959,v=j*.632+.034
  if((i+j)%2)rangefinder(rack,u,v,-.067,.971,.143)
  else for(let k=0;k<5;k++){
   const h=.238+rack.world.rand()*.246
   rack.box([0x663d3d,0xa0653a,0xd79431,0x2f5e58][(j+k)%4],u+(k-2)*.154,v+h*.5,0,.132,h,.355)
   rack.box(white,u+(k-2)*.154,v+.107,.186,.077,.124,.016)
  }
 }
 drawers(p,.963,0,-3.792,2.965,1.405,.57,3,3)
 dryLine(p,.287,4.361,-3.282,5.47,1)
 clock(p,-5.713,3.581,-4.011,.978)
 studioBackdrop(p)
 studioCamera(p,4.467,-1.099)
 const chest=drawers(p,-4.57,0,-3.013,2.368,.966,1.451,3,2)
 portrait(chest,.357,.976+.401,.04,1.074,4,-.126,.069)
 radio(chest,-.674,.989,.061,.369,.914)
 for(const d of [-1,1]){
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)portrait(p,d*5.941,2.28+1.277*j,-2.391+i*1.976,1.456,(i+3*j+(d>0?1:0))%8,-d*PI/2)
  const chest=drawers(p,d*5.131,0,1.373,1.452,.913,1.219,2,2)
  plant(chest,.303*d,.955,-.161,1.323,0,1)
  portrait(chest,-.239*d,1.314,.204,.841,d>0?5:3,-.42*d)
  plant(p,d*5.175,0,2.806,2.086,0,1)
 }
 bulb(p,3.249,5.189,-3.51,1.14,0x6b473b,.228)
 stool(p,-4.74,-.627,0x9e4536,true,.516)
 stool(p,-4.041,-1.423,0xc99052,true,.317)
 p.box(0x582a24,-3.656,4.529,-3.801,3.163,.56,.135)
 p.rect(chinaSign('拾光照相馆',5.16,'#752420','#ffdfa8'),-3.653,4.529,-3.727,3.056,.495)
}

