import {PI,TAU,T,sin,cos,clamp} from '../craft.js'
import { luminous,mapped } from './model.js'
import { texture,chinaSign,poster,patina } from './surfaces.js'
import { counter,drawers,clock,radio,fan,table,stool,shelving,oak,umber,timber } from './rooms.js'
import { cooling,bottle,brass,iron,lantern,lit } from './details.js'
import { plant } from './flora.js'

const ivory=0xfff7da,blue=0x2b5f91,steel=0xa6aaa3
function steam(p,x,y,z,s=1) {
 p.setup(()=>{
  const cloud=texture('Steam',96,96,c=>{
   const g=c.createRadialGradient(48,48,0,48,48,48)
   g.addColorStop(0,'#fffff8');g.addColorStop(.39,'#ffefda96');g.addColorStop(1,'#ffeed100')
   c.fillStyle=g;c.fillRect(0,0,96,96)
  })
  const steam=Array.from({length:12},()=>{
   const w=new T.Sprite(new T.SpriteMaterial({map:cloud,transparent:true,depthWrite:false,toneMapped:false,opacity:.16}))
   w.name='Steam'
   p.g.add(w)
   return w
  })
  p.motion((state,t)=>steam.forEach((sprite,i)=>{
   const u=(i*.139+t*.54)%1
   const a=i*2.37+u*4.73
   sprite.position.set(x+s*(sin(a)*.077+u*u*.198),y+u*s*1.011,z+cos(a)*.107*s)
   sprite.scale.set((.209+.351*u)*s,(.32+.397*u)*s,1)
   sprite.material.opacity=(1-u)*.283
  }))
 })
}
function bowl(p,x,y,z,s=1,full=false){
 const a=p.part(full?'Scallion_noodles':'Porcelain_bowl',x,y,z,0,s)
 a.lathe(ivory,0,0,0,[[0,0],[.117,0],[.117,.039],[.187,.068],[.24,.141],[.287,.23],[.29,.27],[.268,.277],[.231,.159],[.158,.091],[.074,.068],[0,.068]],22)
 for(const [y,r] of [[.251,.289],[.229,.286],[.058,.163]])a.ring(blue,0,y,0,r,.008,PI/2)
 for(let j=0;j<14;j++){
  const q=j*TAU/14
  a.oval(blue,.234*sin(q),.141,.234*cos(q),.023,.037,.009,-.437,q,.61,5)
 }
 if(full){
  a.cyl(0xab5c29,0,.231,0,.257,.019,.249,20)
  for(let j=0;j<7;j++){
   const pts=[]
   for(let k=0;k<=8;k++){
    const q=k*TAU/8+j*.3,d=.053+j*.017+sin(q*3+j)*.045
    pts.push([d*cos(q),.25+.013*sin(q+j),d*sin(q)])
   }
   a.wire(0xffdc7a,pts,.014,13,5,true)
  }
  a.oval(ivory,.071,.269,-.094,.119,.024,.086)
  a.oval(0xf0a527,.076,.289,-.091,.057,.031,.059)
  for(let j=0;j<11;j++)a.box(0x57903e,.174*sin(j),.279,.174*cos(j),.045,.015,.029,0,j)
  for(const d of [-1,1])a.rod(0x793b20,[-.114+d*.033,.254,.016],[.308+d*.061,.637,-.17],.009,.014)
  steam(a,0,.287,0)
 }
 a.shade(0,0,0,.406,.136,.402,.612)
 return a
}
function chopsticks(p,x,y,z,s){
 const a=p.part('Bamboo_caddy',x,y,z,0,s)
 a.cyl(0xb5502c,0,.142,0,.117,.288,.107,11)
 a.cyl(0x642d22,0,.289,0,.099,.009,.099,11)
 for(let i=0;i<15;i++){
  const t=i*2.398,r=i%3?.097:.048
  a.rod(i%2?0xd1a061:0xb1753c,[r*cos(t)*.719,.279,r*sin(t)*.719],[r*cos(t)*1.284,.46+.087*sin(i),r*sin(t)*1.284],.011,.015,5)
 }
}
function steamer(p,x,y,z,layers=3,s=1){
 const a=p.part('Bamboo_steamers',x,y,z,0,s)
 for(let j=0;j<layers;j++){
  a.cyl(0xd69746,0,.106+j*.214,0,.361,.199,.36,20)
  for(let k=0;k<2;k++)a.ring(0x98582d,0,.041+.123*k+j*.214,0,.357,.015,PI/2)
  a.box(0xab7238,.064*j,.104+j*.214,.363,.108,.123,.019,0,.144*j)
 }
 const top=layers*.214
 a.cyl(0xe0a557,0,top+.042,0,.294,.101,.374,20)
 a.cyl(0xc89146,0,top+.112,0,.301,.053,.301,20)
 a.ring(0x874721,0,top+.137,0,.062,.021)
 a.shade(0,0,0,.596,.225,.542,.86)
}
function urn(a,x,y,z,tint){
 a.lathe(tint,x,y,z,[[.01,0],[.125,0],[.168,.071],[.176,.221],[.119,.29],[.118,.311],[0,.317]],12)
 a.cyl(0xbf6c32,x,y+.329,z,.12,.044,.133,11)
 a.oval(0x724328,x,y+.353,z,.044,.045,.044)
 a.box(0xfae5a7,x,y+.167,z+.176,.094,.095,.011,0,0,PI/4)
}
function pot(p,x,y,z){
 const a=p.part('Stock_pot',x,y,z)
 a.cyl(iron,0,.062,0,.462,.121,.484,18)
 a.cyl(luminous(0xef8622,.73),0,.151,0,.359,.053,.37,16)
 a.cyl(steel,0,.41,0,.425,.491,.365,24)
 a.cyl(0x6c5b43,0,.661,0,.406,.018,.414,24)
 a.cyl(0xe8a448,0,.681,0,.386,.012,.392,24)
 for(const d of [-1,1])a.ring(iron,d*.449,.547,0,.113,.037,PI/2)
 a.ring(0xd5c8a6,0,.661,0,.421,.031,PI/2)
 a.ring(0x8a8876,0,.227,0,.379,.022,PI/2)
 a.rod(iron,[.184,.657,0],[.474,1.176,-.111],.023)
 a.rod(0x894825,[.37,.972,-.072],[.551,1.297,-.145],.044)
 steam(a,.021,.702,.019,1.413)
 a.shade(0,0,0,.741,.231,.741)
}


function pantry(p){
 const a=p.part('Cook_line',-3.457,0,-3.634)
 drawers(a,0,0,0,4.359,1.099,.753,6,2,0x815333)
 const rack=shelving(a,-1.13,1.137,-.156,2.046,2.856,.557,2,5,0x824329)
 for(let j=0;j<5;j++)for(let k=0;k<2;k++){
  const x=k-.501,y=.034+j*.572
  if(j===0||j===3){
   for(let i=0;i<5;i++)bottle(rack,x+(i-2)*.173,y,.136,1.452,i%4)
  }else if(k&&j<3){
   for(let i=0;i<4;i++)bowl(rack,x,y+.095*i,.05,.864)
  }else if(!k&&j===4)steamer(rack,x,y,0,3,.785)
  else for(let i=0;i<3;i++)urn(rack,x+(i-1)*.313,y,.047,[0x88412b,0xbc6335,0x58493c][i])
 }
 // Hand-painted price board, enamel wall tiles, wok and ladles.
 a.box(0x3f3326,1.077,2.977,-.291,1.573,2.118,.123)
 a.rect(poster('menu'),1.077,2.977,-.213,1.443,1.972)
 for(let i=0;i<5;i++){
  const u=.213+i*.426
  a.box(0xc4ded3,u,1.537,-.244,.409,.66,.113)
  a.box(0x909e8a,u,1.548,-.183,.017,.664,.019)
 }
 a.cyl(iron,.209,2.087,-.019,.321,.067,.299,22,PI/2)
 a.rod(iron,[.21,2.301,-.024],[.196,2.821,-.071],.043)
 for(let i=0;i<3;i++)urn(a,.916+.354*i,1.128,.063,[0xb45431,0xb39554,0x774730][i])
 a.box(iron,-.072,4.253,-.045,4.217,.152,.416)
 a.box(lit,-.121,4.161,-.011,4.038,.062,.127)
 a.light(0,3.959,.554,4.267,1.698,0xffda86)
}
function menuSlats(p,x,y,z){
 const a=p.part('Handwritten_menu',x,y,z,PI/2)
 a.box(0x653526,0,0,0,2.12,1.694,.099)
 const dishes=['红烧面','阳春面','葱油面','排骨面','荷包蛋']
 for(const [i,text] of dishes.entries()){
  const u=(2-i)*.398
  a.box(0xdea260,u,.01,.06,.354,1.568,.047)
  const label=texture('Menu '+text,84,360,(c,w,h)=>{
   c.fillStyle='#fed298';c.fillRect(0,0,w,h)
   c.font='bold 47px "Songti SC",serif';c.textAlign='center';c.fillStyle='#633823'
   for(const [j,l] of Array.from(text).entries())c.fillText(l,42,75+j*78)
   c.fillStyle='#af3326';c.font='bold 29px serif';c.fillText(['3.00','2.00','2.00','3.50','0.50'][i],42,324)
  })
  a.rect(mapped(label,0xffffff,.38),u,.01,.089,.327,1.497)
  a.oval(brass,u,.718,.093,.019)
 }
}
export function noodles(p){
 pantry(p)
 clock(p,.061,3.678,-4.018,1.23)
 menuSlats(p,-5.978,2.896,-1.72)
 const shopName=p.part('Lintel',-.457,4.435,-3.741)
 shopName.box(umber,0,0,0,2.448,.511,.135)
 shopName.rect(chinaSign('晚风面馆',4.5,'#8d2921','#ffe4a7'),0,0,.082,2.322,.467)
 const a=counter(p,-2.172,-2.622,6.791,0x88492b,0xb96936,'stone')
 a.rect(chinaSign('热面 · 汽水',5.57,'#7c3026','#ffda84'),.476,.56,.667,1.864,.333)
 pot(a,.9,1.157,-.061)
 steamer(a,-.223,1.162,-.074,3)
 steamer(a,-.933,1.162,.089,2,.862)
 for(let i=0;i<3;i++)bowl(a,1.863,1.151+.108*i,-.206,.915)
 chopsticks(a,2.49,1.157,-.196,1.123)
 for(let k=0;k<4;k++)bottle(a,2.169+.229*k,1.157,.256,1.276,k)
 a.box(patina('wood',oak),-1.841,1.204,-.068,1.007,.114,.704)
 for(let j=0;j<3;j++)a.oval(0xf1c891,-1.863+.205*j,1.339,-.061,.121,.078,.111)
 fan(a,-2.826,1.152,-.124,.421,1.039)
 lantern(p,-4.93,3.783,-1.841,.302)
 lantern(p,4.903,3.783,-1.71,.304)
 const freezer=cooling(p,4.839,0,-1.399,-.379,1.267)
 freezer.rect(chinaSign('雪柜 · 自取',4.14,'#e5f6eb','#216753'),0,.576,.545,.824,.198)
 p.rect(poster('soda'),6.003,2.92,-1.325,1.302,1.778,0,-PI/2)
 const seat=table(p,2.927,-2.875,2.286,1.319,.967)
 stool(p,1.659,-2.349,0xb04232,false)
 stool(p,4.033,-2.274,0x607775,false)
 bottle(seat,.852,.97,-.284,1.215)
 chopsticks(seat,.887,.969,.048,.855)
 const served=bowl(seat,-.311,.979,.11,1.197,true)
 served.motion(s=>{
  const t=clamp((s.t-s.servedAt)/.49,0,1)
  served.g.visible=s.servedAt>0
  served.pos.y=.977+sin(PI*t)*.238
  served.g.scale.setScalar(1.197*(.01+.99*t))
 })
 for(const d of [-1,1]){
  const tableTop=table(p,d*5.206,1.166,1.642,1.262,.941,d*.082)
  stool(p,d*5.126,2.19,0x9c4329,true,PI+d*.1)
  stool(p,d*4.139,.917,d>0?0x974633:0x38756d)
  bowl(tableTop,-.231,.941,.081,.812,d<0)
  chopsticks(tableTop,.482,.942,-.373,.967)
  bottle(tableTop,.236,.947,-.394,1.113,1)
  urn(tableTop,.532,.942,.021,0x934323)
 }
 radio(p,5.114,1.119,-3.51,-.246,.983)
 drawers(p,5.077,0,-3.506,1.595,1.09,.791,2,3)
 plant(p,-5.317,0,3.126,1.642,0,1)
 p.halo(-1.246,1.918,-2.133,1.88,0xffb029,.39)
}
