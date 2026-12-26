import { T, PI,TAU,sin,cos,clamp } from '../craft.js'
import { luminous,mapped } from './model.js'
import { chinaSign,patina,texture,poster } from './surfaces.js'
import { brass,iron,lit,curtains } from './details.js'
import { radio,fan,clock,table,stool,shelving,drawers,oak,timber,umber } from './rooms.js'
import { flower,plant } from './flora.js'
const colours=[0xe46b5c,0x457b81,0xe6b158,0x782c3b,0x91ac83,0xf0caa2,0x826183,0x46699b]
const coal=0x293135,gold=0xdeab59
function pattern(id){
 const tex=texture('Textile_'+id%4,256,256,(c,w,h)=>{
  c.fillStyle='#f6eae2';c.fillRect(0,0,w,h)
  c.fillStyle='#65433732'
  for(let i=0;i<256;i+=4){c.fillRect(i,0,1,256);c.fillRect(0,i,256,1)}
  if(id%4===1){
   c.fillStyle='#4a211d65'
   for(let i=0;i<256;i+=42){c.fillRect(i,0,21,256);c.fillRect(0,i,256,21)}
  }else if(id%4===2){
   c.fillStyle='#672f2f77'
   for(let i=0;i<256;i+=26)c.fillRect(i,0,8,256)
  }else if(id%4===0){
   for(let i=0;i<8;i++)for(let j=0;j<9;j++){
    c.fillStyle='#fffef8'
    const x=i*32+8+(j%2)*16,y=14+j*29
    c.beginPath();c.arc(x,y,6,0,TAU);c.fill()
    c.fillStyle='#7649408d'
    for(let k=0;k<5;k++){c.beginPath();c.arc(x+6*cos(k*TAU/5),y+6*sin(k*TAU/5),4,0,TAU);c.fill()}
   }
  }
 })
 return mapped(tex,colours[id%8])
}
function spool(p,x,y,z,s,id){
 p.cyl(colours[id%8],x,y+.118*s,z,.083*s,.188*s,.081*s,10)
 for(const k of [0,1])p.cyl(0xe8b975,x,y+(.019+.199*k)*s,z,s*.103,.03*s,s*.105,10)
 p.cyl(0x61331e,x,y+.224*s,z,.034*s,.023*s,.034*s,8)
}
function mannequin(p,x,z,yaw,id){
 const a=p.part('Dress_form',x,0,z,yaw)
 a.cyl(umber,0,.056,0,.276,.111,.321,14)
 a.cyl(brass,0,.704,0,.043,1.36,.045,9)
 a.shade(0,.009,0,.659,.243,.597)
 const cloth=pattern(id)
 // A dress is lofted around a narrower waist and a soft, asymmetric,
 // scalloped hem. The sleeve caps and sash remain separate sewn pieces.
 const contour=[[.456,.356,.253],[.657,.343,.239],[.886,.295,.203],[1.167,.227,.179],[1.271,.2,.141],[1.471,.257,.171],[1.59,.304,.184],[1.684,.296,.125],[1.726,.127,.094]]
 a.patch(cloth,36,8,(u,v)=>{
  const t=u*TAU,[h,w,d]=contour[Math.round(v*8)]
  const pleat=1+.084*sin(8*t+.244)*(1-v)**2
  return [w*pleat*cos(t),h+.045*sin(6*t)*(1-v)**2,d*pleat*sin(t)]
 })
 a.oval(0xc39865,0,1.741,0,.109,.14,.091)
 a.cyl(gold,0,1.886,0,.118,.047,.107,12)
 a.oval(0xab7446,0,1.947,0,.069,.069,.069)
 a.oval(0xe9b56e,0,1.246,0,.221,.071,.164)
 for(const d of [-1,1]){
  a.oval(cloth,d*.341,1.541,0,.121,.178,.154,0,0,d*.433)
  a.blade(0xffdbb6,d*.044,1.706,.103,.116,.213,2.446,0,d*.495)
 }
 for(let j=0;j<4;j++)a.oval(gold,0,1.372+.076*j,.182,.017)
 flower(a,.211,1.554,.173,.074,0xf8c669)
}
function heightChart(p){
 const a=p.part('Fitting_room',4.253,0,-3.391)
 const velvet=patina('cloth',0x793947)
 a.box(umber,0,1.958,-.532,1.992,3.908,.546)
 a.box(velvet,0,1.824,-.239,1.793,3.641,.076)
 for(const i of [-1,1])curtains(a,i*.498,1.856,-.172,.951,3.625,0xb04b4e,-i)
 a.box(0xbb8156,0,3.732,-.047,2.156,.22,.218)
 a.box(timber,.992,1.871,-.023,.196,3.631,.251)
 const post=p.part('Growth_marks',3.579,0,-3.197)
 post.box(patina('wood-upright',0xd99755),0,1.831,0,.497,3.662,.33)
 const tex=texture('Childhood marks',176,728,(c,w,h)=>{
  c.fillStyle='#f6d997';c.fillRect(0,0,w,h)
  c.strokeStyle='#713e29';c.lineWidth=2
  for(let i=0;i<=50;i++){
   const y=684-i*12.7
   c.fillStyle='#845840';c.fillRect(0,y,i%5?21:41,2)
   if(i%5===0){c.font='bold 19px Georgia';c.fillText(''+(80+i*2),w-32,y+5)}
  }
  for(const [i,year] of ['94','96','98','00'].entries()){
   const y=476-107*i
   c.save();c.translate(38,y);c.rotate(-.109+.032*i)
   c.fillStyle=i===3?'#b93122':'#634431';c.fillRect(0,0,96,5)
   c.font='bold 24px serif';c.fillText(year+' 年',4,-9);c.restore()
  }
 })
 post.rect(mapped(tex,0xffffff,.48),0,1.647,.169,.416,1.808)
 post.rect(chinaSign('阿棠',2.63,'#fff4c8','#a93d25'),0,2.749,.171,.459,.177)
 a.rect(chinaSign('试衣间',3.6,'#f3e4bf','#7a3d34'),.08,3.777,.085,1.197,.331)
 a.light(-1.408,2.361,.635,2.782,1.258,0xffcd75)
}
function sewing(p,x,z){
 const a=p.part('Treadle_machine',x,0,z,-.099)
 const dark=0x354042
 for(const d of [-1,1]){
  const u=d*.791
  a.box(dark,u,.077,0,.105,.103,.951)
  for(const t of [-1,1]){
   a.rod(dark,[u,.075,t*.382],[u,.996,t*.198],.047)
   a.rod(dark,[u,.217,t*.323],[u,.763,-t*.273],.025)
  }
  a.ring(iron,u,.581,0,.237,.034,0,PI/2)
 }
 a.rod(iron,[-.81,.391,0],[.81,.391,0],.046)
 const pedal=a.part('Treadle',0,.252,.147)
 for(let j=-4;j<=4;j++)pedal.box(iron,j*.089,0,0,.046,.04,.376)
 for(const d of [-1,1])pedal.box(iron,0,0,d*.177,.872,.049,.051)
 const wheel=(name,cx,y,r)=>{
  const b=a.part(name,cx,y,0)
  b.ring(coal,0,0,0,r,.036,0,PI/2,0,22)
  b.ring(gold,.021,0,0,r*.892,.011,0,PI/2)
  for(let j=0;j<6;j++)b.rod(brass,[0,0,0],[0,r*cos(j*PI/3),r*sin(j*PI/3)],.016)
  b.cyl(iron,0,0,0,.061,.186,.073,12,0,0,PI/2)
  return b
 }
 const treadle=wheel('Flywheel',.846,.537,.344)
 a.rod(coal,[.51,1.729,0],[.846,1.729,0],.064)
 const hand=wheel('Handwheel',.846,1.729,.21)
 for(const d of [-1,1])a.rod(0x573b2c,[.846,.54,d*.347],[.846,1.735,d*.207],.014)
 a.bevel(patina('wood',0xb4784a),0,1.056,0,2.329,.148,1.183,.041)
 a.bevel(coal,0,1.161,0,1.444,.074,.619,.027)
 a.box(brass,0,1.165,.313,1.359,.027,.013)
 a.lathe(coal,.467,1.186,0,[[.001,0],[.21,.007],[.223,.045],[.217,.103],[.177,.162],[.153,.402],[.145,.596],[.069,.644],[0,.655]],17)
 a.bevel(coal,.066,1.718,0,1.247,.284,.329,.115)
 a.bevel(coal,-.467,1.635,0,.249,.38,.302,.089)
 a.box(gold,.063,1.781,.166,.987,.022,.017)
 a.rect(chinaSign('双雁',3.761,'#292923','#ffd675'),.023,1.685,.169,.479,.136)
 a.ring(brass,.452,1.384,.164,.072,.019)
 a.rod(brass,[.291,1.842,0],[.291,2.189,0],.017)
 spool(a,.291,1.871,0,1.067,0)
 a.wire(0xe6c59c,[[.291,2.036,.085],[-.463,1.892,.129],[-.469,1.451,.097]],.006)
 const needle=a.part('Needle',-.462,1.374,.087)
 needle.cyl(0xe9d9b2,0,0,0,.019,.297,.018,7)
 needle.box(iron,0,-.122,.041,.085,.026,.13)
 const cloth=a.part('Fabric',-.467,1.21,0)
 cloth.patch(pattern(0),16,18,(u,v)=>{
  const t=Math.max(0,v*2-1)
  return [(u-.5)*(.707+.041*t),.016-.526*t+.016*t*sin(u*5*PI),v<.5?v*1.68-.204:.636+.035*sin(5*PI*u)*t+.069*t]
 })
 const corsage=a.part('Corsage',-.445,1.252,.393)
 flower(corsage,0,0,0,.19,0xffffff,.345,8)
 corsage.roll.x=-.71
 a.setup(()=>{
  const mesh=corsage.g.children[0]
  mesh.material=mesh.material.clone()
  a.motion(s=>mesh.material.color.setHex([0xe33832,0x57a5ee,0xffc538][s.fabric||0]))
 })
 a.motion(s=>{
  const t=clamp((s.t-s.sewnAt)/1.449,0,1)
  treadle.roll.x=t*TAU*2
  hand.roll.x=t*TAU*4
  needle.pos.y=1.374+.066*sin(t*TAU*9)
  pedal.roll.x=.241*sin(t*TAU*5)
  corsage.g.visible=s.sewnAt>0
  corsage.g.scale.setScalar(Math.max(.022,t))
  corsage.roll.z=t*TAU
 })
 a.shade(0,0,0,1.743,.791,1.046,.821)
 a.light(-.594,2.27,.265,3.115,1.438,0xffcd73)
}


export function tailor(p){
 const rack=shelving(p,-4.189,.706,-3.693,3.243,3.474,.798,3,4)
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
  const u=(i-1)*1.074,y=.043+j*.868
  if((j*2+i)%3===1){
   for(let k=0;k<3;k++){
    const x=u+(k-1)*.301
    rack.cyl(pattern(j*2+k),x,y+.356,.097,.131,.687,.138,12,0,0,k*.046)
    rack.cyl(0xb18555,x,y+.709,.097,.079,.041,.074,11)
   }
  }else if(j===3&&i===1)radio(rack,u,y+.002,.014,-.183,1.037)
  else for(let k=0;k<4;k++)rack.bevel(pattern(k+i*3+2*j),u+.038*cos(j+k),y+.087+k*.166,.061,.851+.047*sin(i+k),.164,.616,.052,0,.119*cos(i+j+k))
 }
 drawers(p,-4.164,0,-3.71,3.387,.651,.719,4,2)
 const desk=table(p,-2.117,-2.623,3.163,1.17,1.106,0,oak)
 for(let j=0;j<5;j++)spool(desk,.376+j*.213,1.109,-.119,1.018,j+2)
 for(let j=0;j<4;j++)desk.bevel(pattern(j+2),-.357,1.188+j*.146,.144,.849,.158,.646,.056,0,j*.074)
 fan(desk,-1.143,1.11,-.078,.287,.877)
 desk.box(0xebc181,.86,1.131,.317,1.181,.035,.138)
 for(let j=0;j<19;j++)desk.box(umber,.356+j*.057,1.152,.291,.008,.008,j%5?.052:.083)
 for(let i=-1;i<=1;i+=2){
  desk.ring(iron,.014+i*.053,1.136,-.211,.047,.013,PI/2)
  desk.rod(iron,[i*.047,1.144,-.17],[-i*.067,1.153,.107],.017,.009)
 }
 clock(p,2.548,3.686,-4.01,1.046)
 heightChart(p)
 sewing(p,.899,-2.629)
 stool(p,2.533,-2.191,0x42776b)
 p.box(umber,-.169,4.519,-3.771,3.003,.544,.127)
 p.rect(chinaSign('祝岚裁缝铺',5.315,'#e5b878','#603124'),-.169,4.517,-3.693,2.879,.486)
 for(const d of [-1,1]){
  const rack=p.part('Fabric_stand',d*5.397,0,.413,-d*PI/2)
  drawers(rack,0,0,0,3.562,.557,.767,4,2)
  for(let j=0;j<8;j++){
   const u=(j-3.5)*.426
   const h=.887+.289*sin(j*1.69)
   rack.cyl(pattern(j+(d<0?2:0)),u,.576+h*.5,-.047,.188,h,.188,12,-.098,0,.044*sin(j))
   rack.cyl(oak,u,.566+h,-.094,.105,.116,.11,11,-.092)
  }
  rack.rod(brass,[-1.782,3.241,-.157],[1.782,3.241,-.157],.028)
  for(let i=0;i<5;i++){
   const u=(i-2)*.648
   rack.patch(pattern(i+3),13,5,(a,b)=>[u+(a-.5)*.626,3.262-(1-b)*(1.116+.066*sin(a*PI*3)),.066*cos(a*TAU*2.713)-.167])
   rack.box(0xcdb98e,u,3.262,-.152,.056,.154,.122)
  }
  mannequin(p,d*4.173,1.304,-d*.328,d>0?0:1)
  mannequin(p,d*4.664,-.906,-d*.418,d>0?4:5)
  plant(p,d*5.302,0,2.956,1.795,0,1)
 }
}
