import {ease,sin,cos,space,glow,motes,finish,grain,sheet} from './paint.js'
import {cameraMove} from './weather.js'
import {riverside,season,sketch,glints} from './album.js'
import {blink} from './letter-acting.js'

function light(g,p,t) {
  const u=ease(-.2,3.7,t)
  // Begin on the sun. Follow the line of light back to Chen, who sees her.
  cameraMove(g,1289-437*u,423+29*u,1.89-.843*u,p.sunset)
  glints(g,t,1212,497,189,228,163)
  glints(g,t,1493,499,52,121,246)
  glow(g,1494,284,508,'#ffb46b',.18+.15*cos(t*1.8))
  const k=ease(2.41,2.51,t)-ease(2.55,2.67,t)
  blink(g,577,250,71,33,-.06,k,['#d68b67','#f2b994'])
  blink(g,649,264,21,21,.13,k,['#c47c5b','#eea77e'])
  glow(g,743,849,126,'#ffda99',.14+.15*sin(2.4*t))
  g.restore()
  motes(g,t,41)
}

// Lin holds a pencil vertically to measure the subject. The movement is
// around her shoulder, then the pencil settles before she closes one eye.
const sleeve='M1000 503Q1074 498 1090 560L1065 644L978 763Q946 739 891 743Q781 772 688 723Q600 742 525 670Q434 659 445 605Q382 587 355 560Q344 550 354 525Q335 510 358 484Q340 460 375 444Q343 410 382 403L398 408L399 269L410 220L422 267L422 431Q440 421 474 464Q499 471 507 502L592 510Q626 465 684 499Q718 475 840 497Q866 466 919 490Q964 457 1000 503Z'
function measure(g,p,t) {
  const u=ease(.15,1.17,t)
  const lower=ease(2.65,3.45,t)
  const tilt=1-u+lower
  const adjusting=.023*sin(4.7*t)*sin(u*1.53)
  const bg=p['measure-base']
  cameraMove(g,834+79*u,469-49*u,1.022+.125*u,bg)
  glints(g,t,576,362,155,260,53)
  if(t>1.05&&t<2.8) {
    // Swap the close eye and the curved smile while leaving the pose fixed.
    for(const [x,y,w,h] of [[1132,251,120,103],[1108,393,105,65]]){
      g.drawImage(p.measure,x,y,w,h,x,y,w,h)
    }
    glow(g,1210,354,93,'#ff966c',.21)
  }
  // Only the reaching arm can pass behind the pad. The left hand and book
  // stay in front throughout the shoulder rotation.
  if(t>=0) {
    g.save()
    const area=new Path2D('M0 0H1672V941H0ZM950 941Q950 841 1017 798Q962 763 1011 720Q1020 692 1038 676Q1047 649 1072 676L1089 597L1420 637L1373 941Z')
    g.clip(area,'evenodd')
    space(g,1000,577,-.922*tilt+adjusting)
    g.translate(-1000,-577)
    g.clip(new Path2D(sleeve))
    g.drawImage(p.measure,0,0,1672,941)
    g.restore()
    g.restore()
  }
  // Foreground shoulder at the left side of the reverse angle.
  g.save()
  g.clip(new Path2D('M0 569Q34 654 282 723Q511 777 516 945H0Z'))
  g.drawImage(bg,0,0,1672,941)
  g.restore()
  g.restore()
  motes(g,t,34)
}

export function camera(p) {
  const g=sheet(), noise=grain(336)
  const album=[135,174,210,250,304]
  return n=>{
    const t=n/24
    g.save()
    g.lineCap=g.lineJoin='round'
    if(n<83)light(g,p,t)
    else if(n<album[0])riverside(g,p,(n-83)/24,.69)
    else if(n<album[4]){
      const i=album.findLastIndex(x=>x<=n)
      season(g,p,i,(n-album[i])/24,(album[i+1]-album[i])/24)
    } else if(n<386)measure(g,p,(n-304)/24)
    else sketch(g,p,(n-386)/28)
    g.restore()
    finish(g,noise,t,.034)
    return g.canvas
  }
}
