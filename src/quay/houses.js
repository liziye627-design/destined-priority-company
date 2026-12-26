import { PI,TAU,cos,sin } from '../craft.js'
import { luminous } from './model.js'
import { chinaSign, panes, patina, poster } from './surfaces.js'
import { plant,blooms,trailing } from './flora.js'
import { AC,awning,bottle,brass,bulb,cooling,hanging,iron,lantern,lit,placard,windowFrame } from './details.js'

const wallTint=[0xdbd1b9,0xc48f79]
const shopStyles=[
 {id:'Noodles',name:'晚风面馆',trim:0x774120,stripe:0xb84129,ink:'#963726',paper:'#ffe4ac',side:1},
 {id:'Flowers',name:'花信铺',trim:0x436b59,stripe:0x448570,ink:'#31604c',paper:'#fff4d4',side:-1},
 {id:'Photo',name:'拾光照相馆',trim:0x594436,stripe:0x365d7c,ink:'#39374d',paper:'#ffdda4',side:1},
 {id:'Tailor',name:'祝岚裁缝铺',trim:0x914839,stripe:0xc66b54,ink:'#8a443e',paper:'#fbe2bf',side:-1}
]
function cabinet(p,index,x,w){
 const a=p.part('Window_display',x,0,-.31)
 const frame=shopStyles[index].trim
 a.box(frame,0,.47,0,w,.83,.5)
 a.box(0xd68c49,0,.898,.024,w+.048,.087,.585)
 a.box(patina('wood',0xb5733b),0,.475,.265,w-.13,.596,.036)
 a.box(0xc08048,0,.17,.269,w-.047,.055,.043)
 for(const y of [1.4,1.86,2.27]){
  a.box(frame,0,y,-.035,w,.058,.376)
  a.box(0xc28e4c,0,y,.163,w,.024,.038)
 }
 for(const d of [-1,1])a.box(frame,d*w*.5,1.395,0,.083,2.56,.17)
 const r=p.world.rand
 switch(index){
 case 0:
  for(let i=0;i<3;i++){
   for(let j=0;j<Math.floor(w/.212);j++){
    const u=j*.212-w*.5+.109,h=.94+i*.46
    if(i===0&&j<3){
     for(let k=0;k<=j+1;k++){
      a.cyl(0xdba958,u,h+.067+k*.086,.014,.117,.1,.117,10)
      a.cyl(0xab5a32,u,h+.11+k*.086,.014,.121,.024,.122,10)
     }
    }else if(i===2){
     a.cyl([0xe0c684,0x963d21,0x8f992f,0xb27d34][j%4],u,h+.134,.01,.09,.269,.09,10)
     a.cyl(0xe6ab52,u,h+.282,.01,.099,.039,.099,8)
     a.box(0xfff2bb,u,h+.152,.103,.128,.087,.008)
    }else bottle(a,u,h,.04,1.1,j%4)
   }
  }
  break
 case 1:
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)plant(a,(j-1.5)*w*.235,.944+i*.464,.08,.48+r()*.135,blooms[(i*4+j)%7])
  break
 case 2:
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const u=(j-1)*.305*w,h=.949+i*.469
   if(i===0&&j===1){
    a.bevel(0x302926,u,h+.12,.086,.325,.222,.136,.029)
    a.box(0xdbcfc1,u,h+.21,.103,.339,.06,.167)
    a.cyl(iron,u,h+.103,.177,.09,.138,.094,14,PI/2)
    a.ring(0xe9bb80,u,h+.103,.247,.071,.009)
    a.cyl(0x416477,u,h+.103,.249,.051,.01,.051,12,PI/2)
   }else{
    a.box(0x533422,u,h+.19,.1,.29,.38,.062,-.09)
    a.rect(poster((i+j)%2?'river':'soda'),u,h+.194,.135,.247,.34,-.09)
   }
  }
  break
 case 3:
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
   a.cyl([0xc37159,0x6e9391,0xf6c796,0x7c6b90,0xbebb71][(j+2*i)%5],(j-2)*w*.178,1.12+i*.46,0,.106,.36,.108,8,0,0,.13)
  }
 }
 a.light(0,1.48,.37,2.52,1.45,0xffca76)
}
function storefront(p,x,w,index){
 const {name,trim,stripe,ink,paper,side,id}=shopStyles[index]
 const a=p.part(id+'_storefront',x,0,0)
 const door=side*(w*.5-.71)
 const shelf=-side*.59
 const paneWidth=w-1.35
 const wood=patina('wood-upright',trim)
 // Dark walls close the back of the shop alcove, leaving a true reveal in
 // front. The front step sits below the glazed frame and the carved door.
 a.box(0x544235,0,1.61,-1.59,w,3.2,.155)
 a.box(0xa17752,0,.04,-.315,w+.08,.123,1.28)
 a.box(0xf8c989,0,.114,-.123,w-.12,.054,.581)
 a.rect(panes(true,index%3),0,1.558,-1.47,w-.06,2.88)
 for(const d of [-1,1]){
  a.box(wood,d*(w*.5-.028),1.521,-.716,.127,3.052,1.614)
  a.box(trim,d*(w*.5-.068),1.46,.073,.071,2.76,.102)
 }
 a.box(wood,0,2.639,-.013,w,.112,.152)
 a.box(wood,0,2.362,-.011,w,.086,.152)
 a.box(wood,door,1.218,-.041,1.162,2.36,.185)
 a.box(trim,door,1.193,.041,1.041,2.081,.107)
 for(const u of [-.46,.46])a.box(0x64391d,door+u,1.19,.103,.064,2.05,.073)
 a.rect(panes(true,2),door,1.774,.101,.879,.842)
 for(const u of [-.144,.144])a.box(trim,door+u,1.788,.121,.029,.911,.05)
 for(const y of [.216,.681,1.273,2.18])a.box(trim,door,y,.124,.928,.078,.064)
 for(let i=-2;i<=2;i++)a.box(0xb77a46,door+i*.16,.962,.105,.018,.479,.021)
 a.box(0x653826,door-.304*side,1.067,.17,.079,.261,.039)
 a.oval(brass,door-side*.3,1.082,.214,.057)
 a.rect(chinaSign('营业中',2.47,'#ad392b','#ffefd2'),door,1.565,.155,.48,.192,0,0,-.089)
 for(let j=0;j<6;j++)a.box(trim,(j-2.5)*(w/6),2.495,-.031,.041,.26,.129)
 cabinet(a,index,shelf,paneWidth)
 a.box(0x5f3a25,0,2.84,.044,w-.04,.516,.211)
 a.rect(chinaSign(name,(w-.122)/.475,paper,ink),0,2.84,.156,w-.122,.475)
 awning(a,0,3.684,.048,w+.018,.803,stripe)
 // A downlight behind the awning and light spilling over the kerb.
 bulb(a,door,2.908,.389,.253,trim,.16)
 a.light(door,1.73,.97,4.98,1.626,0xffb656)
 a.light(shelf,1.38,.72,4.22,1.65,0xffbc65)
 a.shade(0,.052,.045,w*.9,.41,.795)
 if(index===0){
  lantern(a,-w*.41,2.336,.511,.201)
  placard(a,-w*.363,0,.588,'menu',.94,.21)
  for(let i=0;i<3;i++)plant(a,-.71+.381*i,.138,.428,.9+i*.08,blooms[i])
 }else if(index===1){
  a.box(0x644a39,.29,.229,.452,1.2,.43,.454)
  for(let i=0;i<4;i++){
   a.box(0xbc7747,.29,.099+i*.103,.685,1.21,.07,.035)
   plant(a,-.174+i*.303,.463,.429,.89,blooms[3+i])
  }
  plant(a,-1.093,.132,.379,1.24,0,1)
 }else if(index===2){
  placard(a,-.879,0,.524,'river',1.02,.058)
  plant(a,-1.399,0,.483,1.3,0,1)
  a.box(0xb25037,.048,.437,.404,.69,.619,.391)
  a.rect(chinaSign('彩色冲印',3.01,'#fff0ac','#ac3025'),.048,.469,.61,.627,.229)
 }else{
  lantern(a,w*.42,2.324,.52,.197)
  plant(a,1.1,0,.446,1.42,0xff9557)
  plant(a,.475,0,.417,1,0xf67176)
 }
}


function veranda(p,w,d,right,wall){
 const a=p.part('Rooftop_garden',0,6.65,0)
 const half=w*.5
 a.box(0x91887a,0,0,-d*.5,w+.48,.236,d+.32)
 a.box(0x44463e,0,.124,-d*.5,w+.32,.055,d+.29)
 // A covered roof terrace, laundry sink, tin pots and a tiny stairwell.
 const kiosk=right?1.382:-1.339
 a.box(wall,kiosk,1.065,-d+.97,2.29,1.93,1.921)
 a.box(0x70553a,kiosk-.409,.964,1.034-d,.863,1.69,.065)
 a.box(0x3f565e,kiosk-.41,1.258,1.075-d,.618,.57,.038)
 a.box(0x726652,kiosk-.41,1.26,1.093-d,.036,.57,.025)
 a.oval(brass,kiosk-.113,.919,1.099-d,.046)
 a.box(0x756559,kiosk,2.083,-d+.98,2.61,.146,2.233)
 for(const side of [-1,1]){
  const x=(half-.072)*side
  a.box(iron,x,.998,-d*.5,.046,.052,d)
  a.box(iron,x,.333,-d*.5,.038,.039,d)
  for(let j=0;j<19;j++)a.box(iron,x,.581,-d*j/18,.024,.83,.031)
 }
 for(const z of [.022,-d+.039]){
  a.box(0x3c3e3f,0,1.012,z,w+.117,.051,.05)
  a.box(iron,0,.321,z,w+.1,.048,.05)
  for(let j=0;j<32;j++)a.box(iron,(j/31-.5)*w,.587,z,.028,.86,.029)
 }
 const span=w*(right?.606:.85),cx=(w-span)*.24*(right?-1:1)
 const roofZ=-1.481
 for(const side of [-1,1])for(const k of [-1,1]){
  const x=cx+side*(span/2-.204),z=roofZ+k*1.25
  a.box(iron,x,1.26-.049*k,z,.075,2.316-.158*k,.071)
  a.rod(iron,[x,1.833,z],[x-.623*side,2.236,z],.025)
 }
 const roof=right?0x814f42:0x526066
 a.box(roof,cx,2.424,roofZ,span+.323,.09,3.322,.084)
 a.box(0x3f4447,cx,2.245,.191,span+.33,.102,.105)
 for(let j=0;j<=span/.17;j++)a.box(roof,cx-span/2+.17*j,2.48,roofZ,.038,.034,3.319,.084)
 a.box(0x6c6053,cx,.611,-.981,2.633,.096,.837)
 for(let i of [-1,1])a.box(0x523d2c,cx+i*1.152,.357,-.963,.104,.576,.543)
 for(let j=0;j<11;j++){
  const x=(j/10-.5)*(w-.841)
  if(j===4||j===5)continue
  plant(a,x,.16,-.321,1.018+.464*a.world.rand(),j%3?blooms[(j+2)%7]:0,j%3===0?1:0)
 }
 const tx=(right?1:-1)*(half-.695),tz=-d+.776
 a.cyl(0x829398,tx,.873,tz,.49,1.381,.49,15)
 for(let j=0;j<5;j++)a.ring(0xb0bbad,tx,.301+j*.302,tz,.485,.026,PI/2)
 a.cyl(0xc3c0ae,tx,1.601,tz,.18,.129,.524,15)
 a.cyl(iron,tx,1.684,tz,.168,.046,.168,12)
 // Period Yagi TV aerial with twin dipole arms.
 const mastX=right?-.834:1.642
 a.cyl(iron,mastX,2.061,-2.464,.029,3.863,.047,8)
 a.rod(iron,[mastX-1.07,3.842,-2.263],[mastX+1.07,3.997,-2.665],.022)
 for(let j=0;j<7;j++){
  const u=j/6-.5,t=.89-.083*j,v=mastX+u*2.117,h=3.936+u*.155
  a.rod(iron,[v-t*.23,h-.167*t,-2.464-u*.402-t],[v+t*.23,h+.167*t,-2.464-u*.402+t],.016)
 }
 a.wire(iron,[[mastX,3.905,-2.41],[mastX+.34,3.432,-2.46],[mastX,2.13,-2.468],[cx,1.788,1.047-d]])
 if(!right)bulb(a,-.76,2.326,-1.247,.433,0x526f6a,.277)
}
function sideWall(p,x,y,z,angle,length,tint,back=false){
 const a=p.part(back?'Rear':'Gable',x,y,z,angle)
 const wall=patina('wall',tint)
 a.box(wall,0,3.259,-.114,length,6.518,.219)
 a.box(0x75756b,0,.29,.012,length,.58,.079)
 a.box(0x9a8c76,0,3.379,.026,length,.123,.091)
 for(let j=0;j<2;j++){
  const u=(j-.5)*length*.472
  windowFrame(a,u,5.202,.052,length*.336,1.402,j===0,j,0x534535,!back&&j===1)
  if(!j||back)windowFrame(a,u,2.044,.051,length*.323,1.494,j===1,2)
 }
 if(!back){
  AC(a,length*.237,2.298,.031)
  a.rect(poster('soda'),length*.253,1.032,.026,.611,.83,0,0,.056)
  a.wire(0x6f6856,[[-length*.49,3.249,.063],[-.855,3.067,.119],[.818,3.153,.138],[length*.496,3.559,.124]])
 }
}
export function building(root,right){
 const baseX=right?7.608:-6.698,w=right?6.664:7.418,d=4.172
 const h=w*.5,paint=wallTint[+right],face=-2.834
 const p=root.part(right?'East_block':'West_block',baseX,0,face)
 const wall=patina('wall',paint)
 const pilaster=patina('stucco',0xb9ac94)
 // An open ground floor with timber shop frames and a tiled plinth.
 p.box(0x7c766d,0,-.133,-d/2,w+.1,.324,d+.047)
 p.box(wall,0,4.976,-d*.5,w-.039,3.154,d-.02)
 p.box(0x6b5d50,0,3.476,-d*.5,w+.24,.144,d+.244)
 p.box(pilaster,0,3.582,-d*.5,w+.168,.086,d+.19)
 for(const s of [-1,1]){
  const u=s*(h-.14)
  p.box(pilaster,u,1.824,.021,.294,3.695,.263)
  p.box(0x7b756b,u,.351,.051,.351,.702,.331)
  p.box(pilaster,u,3.106,.042,.408,.233,.379)
  sideWall(p,s*h,0,-d/2,PI/2*s,d,paint)
 }
 sideWall(p,0,0,-d,PI,w,paint,true)
 const sw=(w-.651)*.5
 storefront(p,-sw*.5-.039,sw,right?2:0)
 storefront(p,sw*.5+.039,sw,right?3:1)
 const wood=right?0x4b4840:0x5a4330
 const xw=right?.539:-.49
 const windowW=right?2.856:3.232
 windowFrame(p,xw,5.229,.022,windowW,1.522,true,right?1:0,wood,!right)
 // Zinc weather hoods and steel angle irons cast a strong horizontal line.
 p.box(0x514c41,xw,6.185,.217,windowW+.51,.068,.659,.235)
 for(let j=0;j<=18;j++)p.box(0x5f5b4a,xw+(j/18-.5)*(windowW+.51),6.235,.213,.026,.029,.652,.235)
 for(const s of [-1,1])p.rod(iron,[xw+s*windowW*.51,6.115,.448],[xw+s*windowW*.51,5.844,.019],.016)
 const x2=right?-h+1.271:h-.96
 windowFrame(p,x2,5.111,.018,1.183,1.47,!right,2,wood,false)
 const x3=right?h-.524:-h+.78
 AC(p,x3,5.414,.009)
 if(!right)AC(p,x2,4.108,.024)
 p.rect(chinaSign(right?'沿江路 17':'沿江路 15',3.45,'#264d65','#ffefd0'),x3,4.121,.016,.759,.22)
 const laundry=[]
 if(!right){
 const line=p.part('Clothesline',xw+.231,4.491,.391)
 line.wire(0x42372d,[[-1.521,0,-.31],[-.676,-.105,.105],[.691,-.109,.115],[1.531,0,-.289]],.01)
 for(let j=0;j<3;j++)laundry.push(hanging(line,(j-1)*.689,-.106,.101-.069*(j-1)**2,.553,[.652,.78,.619][j],(right?[0xe6ac72,0xf6e5be,0x6baac3]:[0x528aa7,0x91c5c2,0xd492a7])[j],j))
 }
 const pipe=(right?1:-1)*(h-.233)
 p.cyl(0x807966,pipe,3.531,.246,.056,6.139,.059,9)
 for(let j=0;j<5;j++)p.cyl(iron,pipe,.764+j*1.358,.246,.079,.072,.079,9)
 p.wire(0x807966,[[pipe,.49,.246],[pipe,.229,.281],[pipe,.123,.511]],.054)
 for(let j=0;j<3;j++)p.wire(0x393337,[[-h,3.81+j*.088,.237],[-.886,3.618+j*.083,.195],[.921,3.622+j*.066,.227],[h,3.896+j*.072,.267]],.012)
 trailing(p,right?h-.402:-h+.349,6.713,.157,1.028,4)
 if(right)studioRoof(p,w,d,wall)
 else veranda(p,w,d,right,wall)
 if(!right)cooling(p,h-.591,.021,.736,.202,.928,true)
 p.shade(0,.034,.077,w,.89,1.48)
 return {group:p.g,laundry}
}

// East of the landing the older block has a tiled gable, a shared balcony
// and an enamel lightbox over the entrance to the photo studio.
function studioRoof(p,w,d,wall){
 const a=p.part('Tiled_roof',0,6.512,-d*.5)
 const half=w*.5
 a.box(0x8a735e,0,.074,0,w+.533,.197,d+.497)
 for(const side of [-1,1]){
  a.patch(wall,8,4,(u,v)=>[side*half,.109+v*(1.082-Math.abs(u*2-1))*1.117,(u-.5)*d])
  const z=side*(d/4+.128)
  const angle=side*.433
  a.box(0x644038,0,.646,z,w+.684,.133,d*.62,angle)
  a.box(0x483a33,0,.143,side*(d*.5+.254),w+.759,.192,.155)
  for(let j=0;j<11;j++){
   const v=(j+.39)/11
   a.box([0x925041,0xb05a42,0x97543c][j%3],0,1.247-1.08*v,side*v*(d*.5+.317),w+.691,.072,.294,angle)
  }
  for(let j=0;j<34;j++){
   const x=(j/33-.5)*(w+.71)
   a.rod(j%3?0x9e5341:0xaa6241,[x,1.267,0],[x,.197,side*(d*.5+.371)],.05,.052,7)
  }
  for(let j=-4;j<=4;j++){
   const x=j*(w*.116)
   a.box(0x594237,x,-.121,side*(d*.5+.065),.162,.174,.473)
  }
 }
 a.box(0x5b3936,0,1.289,0,w+.98,.201,.22)
 a.rod(0x965137,[-half-.553,1.371,0],[half+.553,1.371,0],.101,.101,10)
 a.box(0xa88a65,2.194,1.019,.905,.582,1.121,.532)
 a.box(0x624233,2.194,1.637,.905,.746,.169,.659)
 a.cyl(0x563836,2.192,1.771,.91,.178,.217,.191,10)
 const b=p.part('Gallery_balcony',.544,3.872,0)
 const s=w-1.59
 b.box(patina('stucco',0xafa184),0,-.06,.473,s,.185,1.02)
 b.box(0x464a49,0,.672,.954,s,.067,.066)
 b.box(0x424d41,0,.177,.954,s,.041,.045)
 for(let i=0;i<=18;i++)b.box(0x364a40,(i/18-.5)*s,.35,.958,.033,.684,.035)
 for(const d of [-1,1]){
  b.box(0x263f38,d*s*.5,.669,.5,.041,.056,.978)
  for(const z of [.16,.4,.675])b.box(0x374d42,d*s*.5,.326,z,.038,.675,.036)
  b.rod(0x494637,[d*s*.445,-.093,.823],[d*s*.445,-.499,0],.038)
 }
 for(let i=0;i<9;i++){
  const u=(i-4)*s*.106
  if(i>=3&&i<=6)continue
  plant(b,u,.033,.577,1.052+.292*b.world.rand(),blooms[(i+1)%7])
 }
 trailing(b,1.67,.713,.987,1.021,5)
 b.shade(0,.035,.53,s,.392,1.034,.874)
 const lightbox=p.part('Photo_marquee',-half+.158,4.596,.655,-.33)
 for(const j of [-1,1])lightbox.box(iron,.223,j*.717,-.246,.104,.074,.691)
 lightbox.bevel(0x3d413e,0,0,0,.882,2.114,.281,.076)
 lightbox.box(luminous(0xb93422,.9),0,0,.146,.795,2.025,.041)
 for(const [j,text] of ['照','相'].entries())lightbox.rect(chinaSign(text,1.104,'#a83423','#fff7ba'),0,.398-.795*j,.178,.762,.736)
 for(let j=0;j<4;j++)for(const i of [-1,1])lightbox.oval(lit,(j-1.5)*.197,i*.899,.176,.028)
 lightbox.halo(0,0,.211,2.064,0xf65832,.613)
 lightbox.light(-.073,.017,0,2.652,1.355,0xff5e3e)
}
