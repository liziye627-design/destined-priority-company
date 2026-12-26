// The two edits share the same camera axis, facial cels and drawing action.
// Coordinates in the two close-ups are in the artist's original 1672 by 941 gate.
import {W,H,PI,space,rect,path,glow,oval,gradient,cos,sin,exp,clamp,ease,mix,motes,random} from './paint.js'

function dolly(g,x,y,z) {
  space(g,W*.5,H*.5,0,z)
  g.translate(-x,-y)
}

// Light breaks up into finer marks as it recedes towards the far bank.
export function glints(g,t,x,y,w,h,seed=75,colour='#ffe7b2') {
  const a=random(seed)
  g.save()
  g.globalCompositeOperation='screen'
  for(let j=0;j<87;j++) {
    const d=a(), r=.2+.8*d
    const f=t*(2.7+4*a())+j
    const u=x+w*(a()-.5)*(.5+.5*r)*(a()+.3)+5*r*sin(f*.51)
    const v=y+h*d+1.1*sin(f)
    g.globalAlpha=(.32+.67*a())*(.52+.47*cos(f))**3
    oval(g,u,v,(1.6+8*a())*r,.52+r*1.4,colour)
    if(j%6===0)glow(g,u,v,14*r,colour,.8)
  }
  g.restore()
}

export function riverside(g,p,t,shutter) {
  const time=t-shutter
  const reaction=ease(.06,.54,time)-ease(.72,1.42,time)
  const push=ease(-.24,2.34,t)
  const click=Math.max(0,time)
  const bounce=sin(31*click)*exp(-click*10)
  dolly(g,641+12*push,357-4*push+1.82*bounce,1.018+.041*push)
  g.scale(W/1672,H/941)
  g.drawImage(p.riverside,0,0,1672,941)
  // A separate set of drawings for fluttering ribbons, lashes and the laugh.
  const happy=p['riverside-smile']
  function act(x,y,w,h,alpha) {
    if(alpha<=0)return
    g.save()
    if(alpha<.5) { g.restore();return }
    g.drawImage(happy,x,y,w,h,x,y,w,h)
    g.restore()
  }
  const lids=ease(.064,.14,time)-ease(.70,.81,time)
  act(1124,224,156,92,lids)
  act(1182,312,67,56,ease(.12,.23,time)-ease(.65,.76,time))
  act(1425,33,240,325,ease(.11,.23,time)-ease(.91,1.03,time))
  glow(g,1237,296,78,'#ff9774',.21*reaction)
  glow(g,630,315,120,'#ffc78e',.19+.11*cos(t*2.5))
  glints(g,t,822,378,181,233)
  // Reflection off the front element, followed by the click on the same frame.
  glow(g,631,341,183,'#fff2c5',.9*exp(-Math.abs(time)*19))
  glow(g,709,351,1295,'#ffe9c5',.43*exp(-Math.abs(time)*17))
  g.restore()
  motes(g,t+3,32)
}

export function air(g,t,mode,density=26,seed=111) {
  const a=random(seed)
  const snow=mode==='snow', autumn=mode==='leaf'
  const spring=['#fff0eb','#ffcfdb','#f7a8c1','#fff5f3']
  const gold=['#ffcd57','#ffa530','#ffd889','#ffea85']
  for (let j=0;j<density;j++){
    const d=a(), phase=a()*2*PI, f=t*(.85+a()*1.64)+phase
    const x=(1540*a()+t*(15+39*d)+sin(f)*(22+d*37))%1540-125
    const y=(920*a()+(34+84*d)*t+9*cos(f*.7))%920-110
    const size=1.5+d*d*(snow?3.2:10)
    const tint=(autumn?gold:spring)[Math.floor(a()*4)]
    space(g,x,y,f*.8,size*(.17+.83*Math.abs(sin(f*.8))),size)
    g.globalAlpha=.29+.67*d
    if (d>.94)g.filter='blur(3px)'
    if(snow) {
      oval(g,0,0,.86,1,'#f6fbff')
      if(j%6===0)glow(g,0,0,3,'#e6edff',.7)
    } else if(autumn){
      path(g,'M0 1Q-.4 .2 -1 -.39Q-1.12 -.83 -.38 -1L-.1 -.58L.15 -.91Q.77 -.95 .94 -.6Q.46 -.19 0 1Z',tint)
      path(g,'M-.14 -.34Q.01 .79 .13 1.49',null,'#ffdd98',.12)
    } else {
      path(g,'M0 1Q-.84 .34 -.51 -.69L-.1 -.48L.1 -.96Q.88 -.37 0 1Z',tint)
    }
    g.restore()
  }
}

export function season(g,p,i,t,duration) {
  const a=p.seasons, w=a.width/2, h=a.height/2
  const f=clamp(t/duration)
  const dir=(i===2||i===1)?-1:1
  dolly(g,640+dir*(f-.5)*35,360-8*f,1.041+.044*(i%2?1-f:f))
  g.drawImage(a,i%2*w+4,(i>>1)*h+4,w-8,h-8,0,0,W,H)
  if(i===0)air(g,t+.7,'blossom',39,7)
  if(i===1){
    glints(g,t,335,351,109,238)
    glow(g,314,226,339,'#ffe7ba',.33+.11*sin(t*2))
    motes(g,t,57)
  }
  if(i===2)air(g,t,'leaf',28,42)
  if(i===3)air(g,t+1,'snow',132,14)
  g.restore()
  glow(g,550,310,1458,'#fff1d9',.29*exp(-t*17))
}

// The exact graphite attacks in the retained audio. Successive strokes follow
// the curved leather strap. Each return lifts the tip off the page.
const pencilTimes=[.035,.275,.625,.845,1.175,1.515,1.645,1.995,2.345,2.525,2.785]
function strokeAt(i,f){
  const a=(i+f*.86)/pencilTimes.length
  const theta=a*1.52
  const hatch=i%2 ? -5+9*f : 4-9*f
  return [942-95*(1-cos(theta))+hatch, 623+139*sin(theta)+4*f]
}
const arm='M944 666 L982 653 L1015 633 L1043 622 Q1033 618 1041 606 Q1064 588 1088 553 Q1111 528 1137 495 Q1142 487 1157 490 L1217 507 Q1237 514 1266 516 Q1296 517 1304 541 L1391 514 Q1402 510 1403 536 L1316 564 Q1345 643 1372 699 Q1399 696 1413 704 L1502 786 L1498 968 L1302 967 L1244 857 Q1240 841 1266 799 Q1209 781 1162 715 L1137 689 Q1121 719 1100 721 Q1092 720 1094 696 Q1062 712 1071 677 Q1038 693 1043 667 L1051 647 L981 661Z'

function pencil(g,p,t) {
  let here=strokeAt(0,0)
  let lift=0
  const i=Math.max(0,pencilTimes.findLastIndex(a=>a<=t))
  for(let j=0;j<=i;j++){
    const a=pencilTimes[j], length=(pencilTimes[j+1]??3.075)-a
    const elapsed=clamp((t-a)/length)
    const k=ease(0,.66,elapsed)
    const from=strokeAt(j,0), to=strokeAt(j,k)
    if(k>0) {
      path(g,'M'+from+' L'+to,null,'#43354aab',1.69)
      path(g,'M'+[from[0]-2,from[1]]+' L'+[to[0]-2,to[1]],null,'#633c3e63',1.14)
    }
    if(j===i) {
      const next=strokeAt(j+1,0)
      const move=ease(.66,1,elapsed)
      lift=sin(PI*move)
      here=to.map((v,k)=>mix(v,next[k],move))
    }
  }
  const stop=ease(2.98,3.36,t)
  const x=here[0]+stop*86, y=here[1]-lift*6-stop*57
  const angle=.035*sin(t*8.9)-.045*lift-.12*stop
  space(g,x,y,angle)
  g.translate(-944,-666)
  // Moving hand and pencil share a single shadow with variable softness.
  g.save()
  g.translate(2+5*lift,24+12*lift+34*stop)
  g.filter='blur('+(10+24*stop)+'px)'
  path(g,arm,'#451f3963')
  g.restore()
  g.save()
  // Knit continues off frame under the shoulder even at the low end of the stroke.
  path(g,'M1342 785L1430 740L1619 942L1374 987Z',gradient(g,1370,803,1483,743,'#b68778','#e5baa1','#f8d1ab'))
  g.clip(new Path2D(arm))
  g.drawImage(p.sketch,0,0,1672,941)
  g.restore()
  g.restore()
}

export function sketch(g,p,t){
  const sweep=ease(0,3.24,t)
  dolly(g,654-19*sweep,389-35*sweep,1.13-.094*sweep)
  g.scale(W/1672,H/941)
  g.drawImage(p['sketch-clean'],0,0,1672,941)
  glints(g,t,167,220,101,314,983)
  pencil(g,p,t)
  // Occlude the moving sleeve behind the soft foreground shoulder.
  g.save()
  g.clip(new Path2D('M1334 945 Q1384 687 1672 660 L1680 950Z'))
  g.drawImage(p['sketch-clean'],0,0,1672,941)
  g.restore()
  glow(g,1014,467,117,'#ffc383',.16+.15*sin(t*2))
  g.restore()
  motes(g,t,25)
}

// A silent thought, set in handwriting above the safe lower edge.
export function caption(g,n,text,start,end) {
  const a=ease(start-1,start+3,n)*ease(end,end-3,n)
  if(a<=0)return
  g.save()
  g.globalAlpha=a
  rect(g,0,492,W,228,gradient(g,0,492,0,H,'#100f2600','#1611294b','#100e25a8'))
  g.font='600 44px "Kaiti SC","STKaiti","Songti SC",serif'
  g.letterSpacing='1.8px'
  g.textAlign='center'
  const y=644+(1-a)*6
  g.strokeStyle='#221930d0'
  g.lineWidth=3.5
  g.shadowColor='#150e2d'
  g.shadowBlur=7
  g.shadowOffsetY=3
  g.strokeText(text,641,y)
  g.shadowColor='transparent'
  g.fillStyle='#fff9ed'
  g.fillText(text,641,y)
  g.restore()
}
