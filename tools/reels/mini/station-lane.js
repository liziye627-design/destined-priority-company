import {space,path,oval,clip,glow,rect,gradient,sin,cos,ease,random,PI} from './paint.js'
import {stamp} from './station-acting.js'

// Axle centres and side silhouette, in the full side elevation.
const bus='M144 134Q161 83 279 86H350Q358 79 376 81H449Q462 82 472 86H586Q601 38 636 39H1053Q1092 40 1099 87H1587Q1597 59 1643 61H1750Q1779 60 1784 89H2019Q2128 90 2129 151Q2158 323 2151 452L2154 539L2151 549Q2166 554 2147 608Q2143 619 1991 636L1776 639A103 103 0 0 1 1584 639H540A103 103 0 0 1 348 639L112 633L40 611Q24 570 30 547L36 538V461L43 414L73 307Z'
const silhouette='M264 438L318 406L332 386L348 379L341 359L329 350L319 335L313 317L304 321L312 301L302 297L315 278L323 276L319 265L347 246L370 245L397 249L412 262L421 258L418 267L432 283L425 283L434 297L426 295L425 313L433 320L421 319L415 347L397 371L396 382L418 406L471 437C488 445 492 540 493 600L490 611Q496 657 492 691L497 715L490 739L488 766L484 771L489 801L486 820L493 823L485 856L456 851L449 942H379L372 848L357 942H291L290 824L275 812L269 792L270 767L263 762L260 742L249 720L250 694L241 637L243 609L238 597L246 529Q256 442 264 438Z'
function axle(g,wheel,cx,d){
  space(g,cx,600,-d/107)
  g.beginPath()
  g.arc(0,0,91,0,2*PI)
  g.clip()
  g.drawImage(wheel,-cx,-600)
  g.restore()
  space(g,cx,600)
  oval(g,0,0,60,60,gradient(g,3,-66,0,61,'#fffcdf4c','#fffdeb0d','#26111b65'))
  g.restore()
}

function passing(g,p,d,shift,at) {
  const s=.71
  const x=-602-d
  space(g,x,594,sin(at*10)*.0005,s)
  // Tires stay on the ground. The coach body heaves a few pixels as
  // the springs settle, with drive distance setting the wheel phase.
  g.shadowBlur=32
  g.shadowColor='#25172baa'
  oval(g,1111,0,1116,28,'#291e2c85')
  g.shadowColor='transparent'
  for(const cx of [444,1681])oval(g,cx,0,115,12,'#251e29c8')
  g.translate(0,-704)
  const y=1.86*sin(at*12)+.67*cos(at*17)
  space(g,0,y)
  clip(g,bus)
  g.drawImage(p.coach,0,0)
  clip(g,'M1545 151H1770Q1794 152 1794 175V344Q1793 363 1773 363H1546Q1526 362 1526 338V170Q1526 152 1545 151Z')
  // Lin is now a passenger seen from across the lane. Keep her in
  // physical proportion to the other seats instead of filling the pane.
  space(g,1670,362,0,.159)
  g.translate(-1098,-787)
  clip(g,'M692 791L764 606Q799 505 941 515L1020 491L1028 456Q959 481 954 440L934 377L962 219L929 286L908 256L899 336L870 258Q837 143 1017 65Q1121 -20 1244 62Q1368 -51 1464 96L1514 287Q1637 637 1410 778L1376 791Z')
  g.drawImage(p.relief,0,0)
  g.restore()
  g.restore()
  g.restore()
  rect(g,1489,138,340,230,'#31608225')
  // The reflections slide the opposite direction to the bus.
  g.save()
  g.globalAlpha=.19
  g.globalCompositeOperation='screen'
  for(let i=-1;i<4;i++)
    g.drawImage(p.platform,482,0,1060,307,94+(shift%901)+i*901,142,903,227)
  g.restore()
  for(let i=-2;i<4;i++){
    const a=shift%484+i*484
    path(g,'M'+a+' 0h68l-275 645h-68Z','#1d44732a')
  }
  rect(g,0,0,2172,724,gradient(g,0,0,0,652,'#fdb76625','#293b4917','#18223947'))
  g.restore()
  g.restore()
  for(const cx of [444,1681])axle(g,p.coach,cx,d/s)
  g.restore()
}
function leaves(g,u){
  const r=random(101)
  for(let i=0;i<14;i++){
    const start=.02+r()*1.83
    const t=Math.max(0,u-start)
    const flight=Math.sin(PI*Math.min(1,t/1.08))
    const x=624+r()*1120-190*t+37*flight*sin(9*t+i)
    const y=641+218*r()+.06*x
    const z=.48+.72*r()
    const h=flight*(39+110*r())
    oval(g,x+2,y,16*z,2.5*z,'#442e3f3a')
    space(g,x,y-h,1.4*sin(i+6*t)*flight+.1*i,z,z*(1-flight+flight*cos(13*t+i)))
    path(g,'M-17 0Q-11 -14 17 -5Q6 8 -17 0','#d8a859','#ac6337',.8)
    path(g,'M-21 1Q-7 -2 11 -4',null,'#ffec9f',1)
    g.restore()
  }
}
export function departure(g,p,n){
  const t=(n-226)/24, d=t*(231+t*119)
  g.drawImage(p.platform,0,0)
  const r=random(248)
  for(let i=0;i<49;i++){
    const x=1350+r()*232,y=360+r()*28
    const k=3+sin(t*8+i)*3
    oval(g,x,y,k,1.45,'#fff7cb')
    if(k>5.2)glow(g,x,y,10,'#ffc665',.77)
  }
  // The cast shadow moves with the entire body. The foreground post,
  // roof and the watching boy occlude both the vehicle and its shadow.
  path(g,'M-120 580H'+(910-d)+'l-226 144L-120 695Z','#29224928')
  passing(g,p,d,d*1.3,t)
  clip(g,silhouette)
  g.drawImage(p.platform,0,0)
  g.restore()
  clip(g,'M0 0H672L100 175V881H0Z')
  g.drawImage(p.platform,0,0)
  g.restore()
  leaves(g,t)
  const open=ease(116,528,d)
  glow(g,1450,151,721,'#ffda98',.23)
  glow(g,531,293,368,'#ffb867',open*.18)
  glow(g,437,834,68,'#ffeaa5',.11*open)
  stamp(g,464,842,.064,.22)
}
