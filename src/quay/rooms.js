import { T,PI,sin,cos,TAU } from '../craft.js'
import { luminous,mapped } from './model.js'
import { paving,texture,chinaSign,patina,poster } from './surfaces.js'
import { bulb,curtains,brass,iron,lit } from './details.js'
import { plant,trailing } from './flora.js'

export const timber=0x794527,umber=0x4b3026,oak=0xb17447
const wallX=6.27,wallZ=-4.16
export function clock(root,x,y,z,s=1){
 const p=root.part('Pendulum_clock',x,y,z,0,s)
 const face=texture('Clock dial',256,256,(c,w,h)=>{
  c.fillStyle='#fae5b4';c.fillRect(0,0,w,h)
  c.fillStyle='#493730';c.font='700 27px Georgia';c.textAlign='center';c.textBaseline='middle'
  c.translate(128,128)
  for(let j=1;j<=60;j++){
   const a=TAU*j/60
   if(j%5===0)c.fillText(''+j/5,sin(a)*91,-cos(a)*91)
   c.save();c.rotate(a);c.fillRect(-1.5,111,j%5?2:4,j%5?6:11);c.restore()
  }
 })
 p.cyl(umber,0,0,0,.392,.154,.382,28,PI/2)
 p.ring(brass,0,0,.076,.36,.022,0,0,0,28)
 p.add(mapped(face,0xffffff,.43),new T.CircleGeometry(.34,32).translate(0,0,.084))
 p.rod(0x4a241d,[0,0,.102],[-.118,-.115,.102],.021)
 p.rod(0x4a241d,[0,0,.105],[.044,-.248,.105],.013)
 const second=p.part('Second_hand',0,0,.115)
 second.box(0xd03927,0,.089,0,.012,.352,.016)
 p.oval(brass,0,0,.13,.036)
 p.motion((s,t)=>second.roll.z=-Math.floor(t)*TAU/60)
 p.shade(0,-.067,-.12,.667,.661,.275)
}
export function fan(root,x,y,z,yaw=0,s=1){
 const a=root.part('Sea_breeze_fan',x,y,z,yaw,s)
 const jade=0x6eaca1
 a.oval(jade,0,.063,0,.332,.091,.264)
 a.oval(0xeed5a0,0,.099,.123,.253,.043,.114)
 for(let j=-1;j<=1;j++)a.box(j===1?0xc44737:0x863726,.092*j,.152,.12,.056,.027,.075)
 a.cyl(jade,0,.413,-.041,.065,.649,.114,9)
 a.cyl(jade,0,.741,-.044,.137,.317,.113,12,PI/2)
 const rot=a.part('Fan_blades',0,.746,.111)
 for(let i=0;i<3;i++){
  const f=i*TAU/3
  rot.oval(0x66a0a4,.171*cos(f),.171*sin(f),0,.18,.102,.032,.456,0,f+.18)
 }
 for(const [r,b] of [[.381,.138],[.351,.204],[.223,.232],[.124,.235]])a.ring(0x927657,0,.741,b,r,.012,0,0,0,24)
 for(let j=0;j<15;j++){
  const t=j*TAU/15
  a.wire(0xb68767,[[.084*cos(t),.741+.084*sin(t),.232],[.326*cos(t),.741+.326*sin(t),.207],[.384*cos(t),.741+.384*sin(t),.129],[.314*cos(t),.741+.314*sin(t),.054]],.008,5,4)
 }
 a.cyl(jade,0,.741,.223,.111,.068,.121,14,PI/2)
 a.cyl(brass,0,.741,.257,.065,.008,.066,14,PI/2)
 a.motion((s,t)=>rot.roll.z=-t*(s.effects?.includes('wind')?12.66:3.7))
 a.shade(0,0,0,.565,.17,.452)
}
export function radio(p,x,y,z,ry=0,s=1){
 const a=p.part('Transistor_radio',x,y,z,ry,s)
 a.bevel(patina('wood',0x9d5a34),0,.288,0,.957,.553,.42,.047)
 a.box(0xddb06b,0,.278,.214,.849,.446,.047)
 a.box(0x342921,-.162,.274,.243,.435,.356,.028)
 for(let i=0;i<9;i++)a.box(0xa28a63,-.349+i*.047,.279,.264,.016,.354,.022)
 for(const u of [.134,.316]){
  a.cyl(umber,u,.187,.264,.064,.08,.063,14,PI/2)
  a.ring(brass,u,.187,.305,.05,.012)
 }
 a.box(luminous(0xc7db98,.7),.227,.379,.247,.306,.125,.029)
 for(let i=0;i<11;i++)a.box(umber,.099+i*.025,.4,.266,.006,.021+.023*(i%2),.018)
 a.box(0xc43322,.176,.363,.268,.012,.086,.009)
 a.wire(iron,[[-.28,.532,0],[-.244,.664,0],[.216,.664,0],[.281,.538,0]],.017)
 a.rod(0x999582,[.312,.516,-.12],[.797,1.134,-.12],.012)
 a.shade(0,0,0,.739,.178,.413)
}
export function shelving(root,x,y,z,w,h,depth,cols,rows,tint=0x90603d,yaw=0){
 const a=root.part('Display_shelves',x,y,z,yaw)
 const wood=patina('wood',tint)
 a.box(patina('wood-upright',0x583824),0,h*.5,-depth*.47,w,h,.071)
 for(let j=0;j<=cols;j++)a.box(wood,(j/cols-.5)*w,h*.5,0,.067,h,depth)
 for(let j=0;j<=rows;j++){
  a.box(wood,0,j*h/rows,0,w+.127,.068,depth+.071)
  a.box(0xba8553,0,j*h/rows,depth*.5+.029,w+.124,.047,.039)
 }
 a.box(0xaa7349,0,h+.064,0,w+.186,.096,depth+.145)
 a.shade(0,.01,0,w*.86,.382,depth*1.64,.862)
 return a
}
export function drawers(p,x,y,z,w,h,d,cols,rows,tint=timber){
 const a=p.part('Chest_of_drawers',x,y,z)
 a.box(0x462920,0,h*.511,0,w,h*.939,d)
 const wood=patina('wood',tint)
 const dw=(w-.09)/cols,dh=(h-.133)/rows
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const u=dw*(i-(cols-1)/2),v=.083+dh*(j+.5)
  a.box(wood,u,v,d*.5,dw-.019,dh-.021,.103)
  if(dh>.488){
   a.box(0x583528,u,v,d*.5+.06,dw-.112,dh-.121,.029)
   a.box(wood,u,v,d*.5+.081,dw-.153,dh-.154,.026)
  }
  a.box(0x704126,u,v,d*.5+.094,.149,.076,.024)
  a.oval(brass,u,v,d*.5+.132,.062,.037,.043)
 }
 a.box(wood,0,h-.021,0,w+.093,.084,d+.199)
 a.shade(0,0,0,w*.93,.234,d)
 return a
}
export function table(root,x,z,w,d,h,yaw=0,color=oak){
 const p=root.part('Work_table',x,0,z,yaw)
 const wood=patina('wood',color)
 p.bevel(wood,0,h-.059,0,w,.118,d,.029)
 for(const i of [-1,1])for(const j of [-1,1]){
  const x=i*(w*.5-.148),z=j*(d*.5-.137)
  p.box(0x7c472b,x,h/2-.048,z,.112,h-.096,.109)
  p.shade(x,0,z,.239,.22,.229,.886)
 }
 p.box(0x783f27,0,h-.18,0,w-.172,.143,d-.187)
 p.shade(0,0,0,w*.871,1.13,d,.656)
 return p
}
export function stool(root,x,z,c=0x9a4432,back=false,ry=0){
 const a=root.part(back?'Chair':'Footstool',x,0,z,ry)
 for(const i of [-1,1])for(const j of [-1,1]){
  const t=j<0&&back?1.124:.492
  a.rod(0x6f4229,[i*.214,.002,j*.203],[i*.159,t,j*.164],.039,.034)
 }
 if(back){
  a.bevel(patina('wood',oak),0,.478,0,.571,.104,.578,.045)
  a.bevel(patina('wood',c),0,1.032,-.174,.556,.249,.081,.026)
 }else{
  a.cyl(umber,0,.489,0,.297,.077,.302,16)
  a.cyl(c,0,.548,0,.291,.063,.304,16)
  a.ring(0x906939,0,.177,0,.273,.027,PI/2)
 }
 a.shade(0,0,0,.586,.399,.537,.724)
}
export function counter(root,x,z,w,primary,accent,style='wood'){
 const p=root.part('Service_counter',x,0,z)
 const wood=patina('wood',primary),upright=patina('wood-upright',accent)
 p.box(wood,0,.518,0,w,.983,1.088)
 p.box(umber,0,.099,0,w+.047,.169,1.161)
 const num=Math.ceil(w/.392)
 for(let i=0;i<num;i++){
  const u=(i/num-.5)*w+.5*w/num
  p.box(upright,u,.552,.571,w/num-.018,.798,.086)
 }
 for(let i=0;i<=4;i++)p.box(wood,(i/4-.5)*(w-.107),.547,.596,.119,.862,.108)
 p.box(wood,0,.943,0,w+.074,.125,1.299)
 p.box(0xdda563,0,.974,.637,w+.119,.043,.059)
 p.bevel(style==='wood'?wood:patina('stucco',0xf9ddb5),0,1.078,0,w+.243,.146,1.393,.029)
 p.shade(0,.023,0,w*.846,.438,1.414,.83)
 return p
}


const palettes={
 noodles:{walls:0xefd4a7,boards:0x739685,poles:0x754324,curtains:0xc06537,lamp:0x5f8d80,window:3.034,width:3.875},
 florist:{walls:0xf2dbb0,boards:0x77998a,poles:0x477563,curtains:0xffd6a4,lamp:0xd37848,window:-1.122,width:4.273},
 post:{walls:0xc5a784,boards:0x845046,poles:0x432e2a,curtains:0x943a3d,lamp:0x434849,window:-3.65,width:3.041},
 tailor:{walls:0xf2d4b5,boards:0x995953,poles:0x70402d,curtains:0x749598,lamp:0x477d75,window:-.173,width:4.164}
}
function rearWindow(root,key){
 const {window:x,width:w,poles,curtains:color}=palettes[key]
 const p=root.part('Open_river_window',x,2.824,wallZ)
 const frame=patina('wood',poles),h=2.412
 for(const d of [-1,1]){
  p.box(frame,0,h*d*.5,.061,w+.247,.135,.449)
  p.box(frame,w*d*.5,0,.059,.134,h+.118,.462)
 }
 p.box(frame,0,-h/2-.083,.163,w+.433,.097,.628)
 p.box(poles,0,.636,.104,w,.069,.159)
 // Swing out the centre pair of casements into the river breeze.
 const leaf=w/4
 for(const side of [-1,1]){
  const a=p.part('Casement',side*leaf,-.277,.07,-side*1.083)
  p.box(frame,leaf*side,0,.065,.071,h,.157)
  p.box(frame,leaf*side*.52,.881,.058,.051,.522,.128)
  for(const k of [0,1])a.box(poles,-k*side*leaf,0,0,.047,1.733,.074)
  for(const v of [-.862,0,.864])a.box(poles,-side*leaf*.5,v,0,leaf,.052,.071)
  a.box(brass,-side*(leaf-.035),-.147,.078,.034,.169,.048)
  curtains(p,(w*.487-.067)*side,0,.243,.556,h,color,-side)
 }
 p.box(poles,0,.929,.088,.061,.478,.158)
 p.rod(brass,[-w*.54,1.367,.26],[w*.54,1.367,.26],.025)
 for(const k of [-1,1])p.oval(brass,w*.54*k,1.367,.259,.069)
 p.light(0,.102,-.741,5.726,1.957,0x57b4fc)
 p.shade(0,-1.382,0,w,.554,.589,.662)
 plant(p,-w*.337,-1.231,.225,.728,key==='post'?0:0xff7850)
 if(key!=='post')plant(p,-w*.337+.336,-1.234,.246,.608,0xffc23c)
 if(key==='florist')trailing(p,w*.296,1.337,.362,1.217,5)
}
function boards(p,w,board,beam){
 const wood=patina('wood-upright',board)
 const n=Math.ceil(w/.417)
 for(let j=0;j<n;j++){
  const x=((j+.5)/n-.5)*w
  p.box(wood,x,.687,.026,w/n-.011,1.36,.081)
 }
 for(const [y,h,t] of [[.111,.209,beam],[1.392,.103,beam],[1.309,.053,board],[4.88,.127,beam],[5.163,.273,beam]])p.box(t,0,y,.073,w+.018,h,.14)
 for(const side of [-1,1])p.box(beam,(w*.5-.113)*side,2.616,.081,.184,5.262,.198)
 p.shade(0,0,.082,w,.898,.827,.849)
 p.shade(0,4.726,.051,w,.592,.717,.689)
}
export function shell(root,key){
 const {window:x,width:w,walls,boards:tint,poles,lamp}=palettes[key]
 const p=root.part('Cutaway_'+key)
 const plaster=patina('stucco',walls)
 const beam=patina('wood',poles)
 const deep=8.17
 p.box(0x452d28,0,-.217,-.184,wallX*2+.438,.417,deep+.31)
 p.rect(paving(true,key==='post'||key==='tailor'),0,-.003,-.094,wallX*2,deep,-PI/2,0,0,56,38)
 p.box(beam,0,-.219,3.991,wallX*2+.51,.411,.14)
 p.box(0xddad68,0,-.081,4.069,wallX*2+.53,.044,.027)
 const back=p.part('Rear_wall',0,0,wallZ)
 for(const d of [-1,1]){
  const u=x+d*w*.5,end=d*(wallX+.131)
  back.box(plaster,(u+end)/2,2.673,-.113,Math.abs(end-u),5.346,.229)
  const side=p.part('Side_wall',wallX*d,0,-.081,-d*PI/2)
  side.box(plaster,0,2.673,-.116,deep+.02,5.346,.232)
  boards(side,deep,tint,beam)
  for(const v of [-2.051,.346,2.634])side.box(beam,v,2.678,.134,.163,5.327,.193)
  side.box(tint,0,5.336,.002,deep+.133,.099,.393)
  const s=d===1?deep*.5:-deep*.5
  side.box(beam,s,2.661,0,.184,5.327,.454)
 }
 // Four slabs surround the aperture. No image is applied across the window.
 back.box(plaster,x,.807,-.113,w,1.614,.229)
 back.box(plaster,x,4.691,-.113,w,1.308,.229)
 boards(back,2*wallX,tint,beam)
 back.box(tint,0,5.336,-.039,wallX*2+.539,.102,.41)
 rearWindow(p,key)
 // The front is open. Joists and hanging lamps only span the rear half.
 for(const z of [-3.47,-1.111]){
  p.box(beam,0,5.161,z,2*wallX,.217,.306)
  for(let d of [-1,1])p.rod(0x543628,[d*6.117,4.119,z],[d*5.123,5.09,z],.082,.089,6)
 }
 for(let j=-3;j<=3;j++)p.box(beam,j*1.689,5.224,-2.652,.139,.174,3.212)
 for(let i=-1;i<=1;i++)bulb(p,i?i*3.876:key==='florist'?-.471:1.24,5.019,-1.149,i?.963:.769,lamp,i?.323:.402)
 p.light(0,3.34,1.813,8.211,.871,0xffd899)
 p.light(-4.113,3.51,1.57,5.922,1.844,0xffbd72)
 p.light(4.115,3.531,1.496,6.42,1.466,0xffbc68)
 const calendar=p.part('Tear_off_calendar',key==='noodles'?-.06:key==='florist'?1.61:key==='post'?-1.341:2.52,2.418,wallZ+.114)
 calendar.box(0x744c2c,0,0,0,.755,1.046,.064)
 calendar.rect(poster('calendar'),0,0,.039,.711,.971)
 calendar.box(brass,0,.474,.059,.757,.04,.051)
 calendar.shade(0,-.13,-.118,.641,.828,.312)
 return p
}
