import { PI,sin,cos,TAU } from '../craft.js'
import { luminous } from './model.js'
import { brass,iron,lit } from './details.js'
import { chinaSign } from './surfaces.js'

export function streetLamp(root,x,z,h,direction,scale=1){
 const a=root.part('Swan_neck',x,0,z,direction,scale)
 const pole=0x5f6054
 a.lathe(pole,0,0,0,[[0,0],[.139,0],[.139,.086],[.101,.123],[.087,.535],[.059,.612],[.047,h],[0,h]],12)
 a.wire(pole,[[0,h-.03,0],[.012,h+.188,0],[.084,h+.416,0],[.307,h+.589,0],[.641,h+.679,0],[.974,h+.693,0]],.048)
 a.rod(pole,[0,h+.199,0],[.62,h+.653,0],.022)
 a.oval(0x394448,.92,h+.705,0,.339,.104,.178,0,0,.053)
 a.oval(lit,.944,h+.624,0,.265,.092,.132,0,0,.054)
 a.halo(.963,h+.593,.147,3.555,0xff952e,.668)
 a.halo(.963,h+.591,.198,1.108,0xffc955,.689)
 a.light(.921,h+.492,0,6.71,2.56,0xffad49)
 a.light(.921,.84,.22,4.013,1.028,0xffb95d)
 a.box(iron,0,.965,0,.173,.334,.157)
 a.box(0xa59e84,.012,.973,.089,.131,.209,.026)
 a.shade(0,.001,0,.487,.19,.434,.813)
}
export function poles(root){
 const lead=0x282737
 const positions=[[-13.651,-3.197,7.512],[-2.788,-5.537,6.648],[3.654,-5.518,5.773],[13.24,-3.51,6.69]]
 const a=root.part('Landlines')
 for(const [x,z,h] of positions){
  a.cyl(0x857e71,x,h*.5,z,.081,h,.138,10)
  a.box(0x544c42,x,h-.223,z,.166,.143,1.34)
  for(let j=0;j<3;j++){
   a.cyl(0x475461,x,h-.12,z+(j-1)*.51,.07,.244,.073,6)
   a.cyl(0x394653,x,h-.052,z+(j-1)*.51,.104,.056,.104,7)
  }
  for(let j=0;j<4;j++)a.cyl(0x4e493c,x,h-.432-j*.612,z,.107,.079,.112,8)
  a.bevel(0x55564d,x,h-1.633,z+.247,.462,.802,.337,.05)
  a.wire(lead,[[x,h-.204,z],[x-.323,h-1.121,z+.215],[x,h-1.433,z+.249]],.018)
 }
 for(let i=0;i<positions.length-1;i++){
  const [u,z,y]=positions[i],[v,t,w]=positions[i+1]
  for(let j=0;j<3;j++){
   const d=(j-1)*.51
   a.wire(lead,[[u,y,z+d],[(u+v)/2,(y+w)/2-(.563+.182*j),(z+t)/2+d],[v,w,t+d]],.015-j*.001)
  }
 }
}

export function bicycle(root,x,z,ry=0,s=.99) {
 const p=root.part('Flying_pigeon',x,0,z,ry,s)
 p.roll.x=.086
 const steel=0x394e51
 for(const u of [-.634,.634]){
  p.ring(0x29272c,u,.389,0,.336,.043,0,0,0,26)
  p.ring(0xc0bdaa,u,.389,0,.294,.019,0,0,0,24)
  for(let j=0;j<10;j++){
   const a=j*PI/10
   p.rod(0x979894,[u+.288*cos(a),.389+.288*sin(a),0],[u-.288*cos(a),.389-.288*sin(a),0],.006,.006,4)
  }
  p.cyl(0x948675,u,.389,0,.044,.158,.044,8,PI/2)
 }
 const bar=(a,b,t=.027)=>p.rod(steel,[...a,.036],[...b,.036],t)
 bar([-.634,.389],[-.179,.91])
 bar([-.634,.389],[0,.339])
 bar([-.203,.953],[0,.339],.038)
 bar([0,.339],[.489,.831],.037)
 bar([-.167,.827],[.476,.822],.038)
 bar([.634,.389],[.395,1.128])
 bar([-.634,.389],[-.794,.798],.014)
 p.box(iron,-.601,.789,0,.617,.035,.261)
 p.oval(0x5a3627,-.17,.999,0,.193,.054,.115)
 p.wire(0x9d9888,[[.548,1.116,-.244],[.385,1.15,-.157],[.397,1.123,.152],[.522,1.118,.244]],.019)
 p.ring(iron,0,.339,.096,.104,.019)
 bar([-.063,.478],[.074,.201],.02)
 p.box(iron,.072,.207,.109,.081,.032,.229)
 p.box(0xa5744f,.699,.878,0,.336,.029,.344)
 for(let j=0;j<4;j++){
  p.box(0xc19168,.699,.912+j*.055,0,.374,.026,.337)
  for(const t of [-1,1])p.box(0x82552e,.699+t*.111,1,.169,.02,.231,.025)
 }
 p.shade(0,0,0,1.53,.203,.62,.7)
}

// Double leaf boarding door, paired lamps, split windscreen, concertina trim
// and rubber seals. The wheel pivots are independent of the coachwork.
export function omnibus(root,x,z,yaw=0){
 const a=root.part('Route_7',x,-.142,z,yaw,.993)
 const spruce=0x308779, cream=0xffefca, dark=0x29383c, rubber=0x282628
 a.bevel(spruce,0,.795,0,7.86,1.134,2.206,.173)
 a.bevel(cream,0,1.967,0,7.837,1.536,2.196,.172)
 a.bevel(cream,-.178,2.736,0,7.109,.278,1.995,.138)
 a.bevel(0xa9b2a2,-.46,2.932,0,2.161,.214,1.337,.094)
 for(let i=-5;i<=5;i++)a.box(dark,-.43+i*.156,3.038,0,.081,.013,.949)
 const wheels=[]
 for(const d of [-1,1]){
  a.box(0xeff0ce,0,.882,d*1.106,7.709,.113,.019)
  a.box(0xd65f32,0,1.046,d*1.11,7.755,.068,.025)
  a.box(dark,0,1.932,1.089*d,7.643,1.129,.056)
  a.box(0x426366,0,1.926,1.116*d,7.531,.989,.028)
  for(let j=0;j<9;j++){
   const u=(j-4)*.821
   a.box(0x243437,u,1.915,d*1.142,.059,1.095,.032)
   a.box(luminous(j%3?0xe5b872:0xffdea0,.678),u,2.247,d*1.139,.745,.188,.013)
   a.box(0x324449,u,1.592,d*1.14,.484,.317,.029)
   a.box(0x57747b,u+.181,1.845,d*1.147,.096,.546,.008,0,0,-.257)
  }
  for(const v of [-2.407,2.474]){
   const wheel=a.part('Wheel',v,.436,d*1.086)
   wheel.cyl(rubber,0,0,0,.436,.221,.436,20,PI/2)
   wheel.cyl(0x8e968a,0,0,d*.123,.266,.065,.266,18,PI/2)
   wheel.cyl(0x535949,0,0,d*.165,.146,.072,.146,12,PI/2)
   for(let j=0;j<6;j++)wheel.oval(0xccc1a1,.186*cos(j*PI/3),.186*sin(j*PI/3),d*.163,.022)
   wheels.push(wheel.g)
  }
  a.box(dark,3.905,1.944,d*.495,.087,1.177,.988)
  a.box(0x3d636c,3.952,1.918,d*.497,.018,.917,.912)
  a.rod(dark,[3.969,1.436,.381*d],[3.969,1.929,d*.807],.019)
  a.bevel(0x625b51,3.928,.721,d*.739,.074,.248,.474,.036)
  for(const v of [.634,.867])a.cyl(lit,3.992,.729,d*v,.092,.06,.092,12,0,0,PI/2)
  a.halo(4.04,.74,d*.765,1.887,0xffc368,.632)
  a.light(4.638,.766,d*.791,4.478,2.087,0xffd474)
  a.wire(dark,[[3.512,2.241,1.061*d],[3.94,2.396,1.41*d],[4.123,2.243,1.403*d]],.028)
  a.bevel(dark,4.112,2.1,1.391*d,.095,.339,.194,.028)
  a.rect(chinaSign('晚风公交',4.62,'#f6ecce','#226253'),.142,.71,1.122*d,1.647,.356,0,d===1?0:PI)
  a.box(iron,3.922*d,.418,0,.157,.153,2.124)
 }
 for(const u of [2.996,3.437]){
  a.box(0x314044,u,1.378,1.148,.443,2.115,.055)
  a.box(0x4a6a72,u,1.579,1.186,.356,1.412,.025)
  a.box(0xb4b9a5,u+.207,1.438,1.196,.025,1.948,.021)
 }
 a.rect(chinaSign('7 路  轮渡口',6.62,'#332825','#ffbc55'),3.977,2.446,0,1.771,.271,0,PI/2)
 for(let j=0;j<4;j++)a.box(0x273836,3.937,.955+j*.074,0,.044,.039,.86)
 a.rect(chinaSign('江 A·7246',4.45,'#ffbc48','#472c26'),4.006,.638,0,.681,.153,0,PI/2)
 a.shade(0,.119,0,5.653,.52,1.943,.941)
 return {body:a.g,wheels}
}
