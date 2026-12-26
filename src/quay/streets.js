import { PI,TAU,sin,cos } from '../craft.js'
import { luminous } from './model.js'
import { paving,asphalt,chinaSign,patina } from './surfaces.js'
import { streetLamp,poles,bicycle,omnibus } from './traffic.js'
import { plant,planeTree,blooms } from './flora.js'
import { iron,brass,lit } from './details.js'

function promenade(root){
 const a=root.part('Quay_stones')
 const r=a.world.rand,curb=0xc9bda2
 const half=11.842,front=5.74
 a.box(0x666263,0,-.672,.71,half*2,1.304,10.06)
 for(const d of [-1,1])a.box(0x666263,d*(half+3.16)*.5,-.672,-6.811,half-3.16,1.304,4.982)
 // Footpaths are continuous across all playable areas, including the two
 // narrow approaches to the landing. Kerb stones are laid individually.
 for(let j=0;j<2;j++)for(let i=0;i<3;i++){
  a.rect(paving(),(i-1)*2*half/3,-.012,front-2.515-j*5.03,2*half/3,5.03,-PI/2,0,0,28,23)
 }
 for(const d of [-1,1])a.rect(paving(),d*(half+3.16)*.5,-.012,-6.811,half-3.16,4.982,-PI/2,0,0,28,24)
 for(let j=0;j<32;j++)a.box(curb,(j-15.5)*.711,-.071,front,.703,.148,.221)
 for(const d of [-1,1]){
  for(let j=0;j<20;j++)a.box(curb,d*half,-.083,front-j*.72,.199,.153,.719)
  // Cast iron storm grates and a narrow brass threshold.
  for(const x of [3.872,9.675]){
   a.box(0x282e34,d*x,.001,5.31,1.151,.013,.431)
   for(let j=-6;j<=6;j++)a.box(0x777579,d*x+j*.083,.009,5.31,.041,.009,.409)
  }
  for(const z of [-.816,3.661]){
   a.cyl(0x555251,8.716*d,-.006,z,.414,.014,.414,18)
   a.ring(0x83786a,8.716*d,.002,z,.342,.009,PI/2)
   for(let k=-2;k<=2;k++)a.box(0x867a65,8.716*d+k*.078,.001,z,.026,.017,.444,-.003,.257)
  }
 }
 // The road curves around both ends of the block. Sidewalk has a low raised
 // apron with a weathered white line and the remains of a zebra crossing.
 const road=root.part('Coast_road')
 road.box(0x393334,0,-.688,5.629,54,1.017,19.898)
 for(let j=0;j<4;j++)road.rect(asphalt(),(j-1.5)*13.5,-.174,5.629,13.5,19.898,-PI/2,0,0,32,46)
 for(let i=-6;i<=6;i++)road.box(0xe3d4b8,i*2.64,-.172,9.151,1.462,.013,.114)
 for(let i=-3;i<=3;i++){
  const x=i*.865
  road.box(0xf2e2bd,x,-.166,7.661,.458,.01,2.811,.001,.015)
  for(let k=0;k<8;k++)road.box(0x625c56,x+r()*.39-.204,-.156,6.282+r()*2.692,.054*r(),.01,.124*r(),0,r()*.49)
 }
 for(const d of [-1,1]){
  road.box(0xf2d5a7,d*7.71,-.168,6.108,8.986,.011,.081)
  for(let i=-3;i<=1;i++)road.box(0xffddad,d*14.92,-.161,i*2.83, .082,.017,1.548)
 }
 // Graded contact and scattered plane-tree leaves in the lamplight.
 for(let i=0;i<112;i++){
  const x=r()*23-11.5,z=r()*7.51-1.781
  if(Math.abs(x)<7.5&&r()<.56)continue
  a.blade([0xd4a253,0x946b3b,0x77934e,0xd58042][i%4],x,.007,z,.051+r()*.074,.113+r()*.094,1.143,r()*TAU)
 }
}
function landing(root){
 const a=root.part('Ferry_landing')
 // The local deck meets the stone walk at the same height.
 const wood=patina('wood',0x99613b)
 const z0=-4.49
 for(let k=0;k<14;k++){
  const z=z0-k*.328
  a.box(wood,0,-.064,z,2.844,.124,.316)
  for(const d of [-1,1])a.cyl(iron,d*1.149,0,z,.019,.012,.019,6)
 }
 for(const d of [-1,1]){
  a.box(0x443a32,1.069*d,-.211,-6.628,.237,.214,4.734)
  for(let j=0;j<4;j++){
   const z=z0-j*1.384
   a.cyl(0x584335,1.373*d,-.067,z,.101,1.977,.147,10)
   a.cyl(0xb89764,1.373*d,.913,z,.122,.066,.126,10)
   for(let k=0;k<3;k++)a.ring(0xc0935d,1.373*d,.61+k*.048,z,.104,.022,PI/2,0,0,12)
   if(j<3)a.wire(0xb17d48,[[1.37*d,.691,z],[1.367*d,.421,z-.693],[1.371*d,.694,z-1.381]],.031)
  }
  const pole=1.438*d
  for(let j=0;j<4;j++){
   const x=pole+d*j*.648
   a.cyl(0x454f49,x,.445,-4.076,.041,.883,.051,8)
   a.oval(0xb3925c,x,.916,-4.076,.062)
   if(j<3)a.wire(0x454f49,[[x,.855,-4.076],[x+d*.327,.489,-4.075],[x+d*.65,.853,-4.076]],.022)
  }
  a.box(0x505a50,d*2.418,.838,-4.076,1.962,.049,.072)
  if(d===1){
   a.ring(0xd44d2d,2.615,.628,-3.961,.344,.095)
   for(let i=0;i<4;i++)a.box(0xffddaa,2.615+cos(PI/2*i)*.341,.628+sin(PI/2*i)*.341,-3.963,.189,.113,.195,0,0,i*PI/2)
  }
 }
 const b=a.part('Landing_bell',-.047,0,-6.207)
 for(const d of [-1,1]){
  b.box(wood,d*.695,1.309,0,.154,2.618,.184)
  b.box(0x553524,d*.695,.173,0,.267,.336,.265)
  b.rod(iron,[d*.694,2.071,0],[d*.356,2.439,0],.043)
 }
 b.box(wood,0,2.492,.041,1.911,.219,.357)
 b.box(0x51433a,0,2.723,0,1.968,.095,.87,.18)
 b.box(0x394b4c,0,2.779,-.145,2.044,.052,.893,.18)
 b.box(0x58311f,0,2.422,.326,1.256,.358,.256)
 b.rect(chinaSign('渡口',3.18,'#f9df92','#464231'),0,2.419,.469,1.181,.301)
 const bell=b.part('Bronze_bell',0,2.284,0)
 bell.ring(brass,0,-.069,0,.084,.026)
 bell.lathe(0xe6aa46,0,-.171,0,[[.008,0],[.167,0],[.203,-.134],[.228,-.39],[.259,-.468],[.336,-.52],[.332,-.56],[.277,-.56],[.201,-.475],[.167,-.136],[0,-.091]],18)
 for(const [y,r] of [[-.306,.202],[-.567,.243],[-.707,.336]])bell.ring(0x995327,0,y,0,r,.014,PI/2)
 bell.rod(iron,[0,-.423,0],[0,-.835,0],.027)
 bell.oval(brass,0,-.808,0,.081)
 bell.cyl(0xc44626,0,-1.016,0,.018,.283,.078,8)
 bell.motion((s,t)=>{
  const age=s.t-s.pierBellAt
  bell.roll.z=s.pierBellAt>0&&age<3?sin(age*9)*.565*Math.exp(-age*1.34):.031*sin(t*1.167)
 })
 b.light(0,2.22,.702,3.543,2.584,0xffbf56)
 b.halo(0,2.162,.146,2.019,0xffbf4d,.413)
}

function corner(root,d){
 const a=root.part('Corner_garden',d*10.981,0,1.898)
 const wood=patina('wood',0x824233)
 a.box(0x4b3f39,0,.264,0,1.331,.505,5.857)
 for(const i of [-1,1])for(let k=0;k<4;k++)a.box(wood,i*.652,.084+k*.134,0,.066,.114,5.893)
 for(const u of [-1,1])a.box(0x684d3a,0,.252,u*2.93,1.367,.541,.057)
 for(let i=0;i<11;i++){
  if(i===5||i===6)continue
  for(const u of [-1,1])plant(a,u*.295,.509,(i-5)*.513,.775+.346*a.world.rand(),i%3?blooms[i%7]:0,i%3?0:1)
 }
 planeTree(a,.19*d,.342,1.382,-d)
 a.shade(0,.012,0,1.651,.481,5.145,.853)
}
export function street(root){
 const p=root.part('Riverfront')
 promenade(p);landing(p)
 poles(p)
 for(const d of [-1,1])corner(p,d)
 streetLamp(p,3.51,-2.693,3.302,PI,1.142)
 streetLamp(p,-2.302,-3.921,3.194,-.051,.934)
 streetLamp(p,-10.433,-1.827,3.09,-.61,1.04)
 streetLamp(p,10.36,-1.411,3.214,PI+.55)
 streetLamp(p,9.681,5.389,3.471,PI+.381,1.08)
 streetLamp(p,-9.68,5.389,3.289,-.342)
 bicycle(p,3.469,-3.099,-.82,.991)
 const bus=omnibus(p,-12.995,7.824,-.02)
 omnibus(p,15.29,-.046,1.647)
 return bus
}
