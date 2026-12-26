import { sheet,space,path,oval,glow,rect,clip,gradient,ease,sin,cos,random,grain } from './paint.js'
// All geometry is registered in the hand cel's local coordinates. The
// receiver rests his palm left of the tracing and separates two fingers.
const letter='M-43 -63L1101 -73L1106 1237Q924 1225 606 1235L-36 1248Z'
const rightEdge='M628 1091C646 944 804 905 841 794Q860 727 917 646C940 597 902 569 865 603C789 663 757 727 709 730Q670 730 668 685C657 604 657 546 665 483Q676 365 698 244C716 156 652 137 633 221Q597 361 568 534C564 553 541 555 540 532Q539 386 547 193C549 78 471 92 471 168L466 292Q465 439 455 538C452 560 437 562 433 540C428 470 425 293 414 230Q403 170 369 185Q343 196 348 267L365 513Q374 561 356 579'
const pinky='M356 579C334 544 324 452 317 392C313 334 298 318 277 325Q255 333 257 373Q264 448 275 503C291 598 295 711 318 848Q325 912 368 986Q393 1024 394 1091'
function trace(d) {
  const p=document.createElementNS('http://www.w3.org/2000/svg','path')
  p.setAttribute('d',d)
  const len=p.getTotalLength(),r=random(209)
  const pts=Array.from({length:Math.ceil(len/2.15)+1},(_,i)=>{
    const pt=p.getPointAtLength(i*2.15)
    return [pt.x+r()*.89,pt.y+r()*.89]
  })
  return (g,t=1)=>{
    const last=Math.floor(t*(pts.length-1))
    g.save()
    for(let i=0;i<=2;i++){
      const s=new Path2D()
      for(let n=0;n<=last;n++){
        const [x,y]=pts[n]
        s.lineTo(x+i*.83+.51*sin(n*.093),y+i*.87+.44*cos(n*.3))
      }
      g.strokeStyle=['#483c38ab','#493b3a65','#3a323a5a'][i]
      g.lineWidth=[2.95,2.35,1.39][i]
      g.stroke(s)
    }
    g.restore()
    return pts[last]
  }
}
function post(g,noise,drawing){
  g.save()
  g.shadowColor='#28142a85'
  g.shadowBlur=14
  g.shadowOffsetX=-7
  g.shadowOffsetY=8
  path(g,letter,gradient(g,30,-100,600,989,'#e2c19c','#fff3d9','#f9e6cb','#faf0d9','#f9e1c5'),'#7a4534',1.6)
  g.restore()
  clip(g,letter)
  g.save()
  g.globalAlpha=.185
  g.globalCompositeOperation='soft-light'
  g.fillStyle=g.createPattern(noise,'repeat')
  g.fillRect(-62,-88,1190,1356)
  g.restore()
  // The coloured edging belongs to the back. Only a little ink shows through.
  for(const y of drawing ? [] : [-61,1217]){
    for(let i=-1;i<19;i++){
      space(g,i*67,y)
      path(g,'M0 0L43 0L27 22L-16 22Z',i%2?'#bb514136':'#42507138')
      g.restore()
    }
  }
  for(const [i,y] of (drawing?[]:[377,794]).entries()){
    space(g,530,y,-.009)
    rect(g,-611,-12,1250,28,gradient(g,0,-12,0,16,'#af765100','#ad6f4631','#fff9e9ad','#fff6df00'))
    rect(g,-611,-1.5,1250,2,'#aa775633')
    if(i===0)rect(g,-611,4,1250,408,gradient(g,0,0,0,408,'#ffe7d004','#bb92691b'))
    g.restore()
  }
  g.restore()
}
function pencil(g,x,y,lift,a){
  space(g,x+lift*610,y-lift*45,-.925+.054*sin(a*4)-.06*lift)
  space(g,-9,13+lift*98,.19)
  path(g,'M0 0L92 -20H761V22H88Z','#61463324')
  g.restore()
  path(g,'M0 0L116 -24H861V24H116Z','#f4ca88','#603419',1.7)
  path(g,'M0 0L31 -7Q38 1 31 7Z','#352632')
  path(g,'M27 4L109 1L120 24L29 6Z','#b7673c6b')
  path(g,'M105 -24H940V24H108Q90 18 104 6Q94 -6 105 -14Q100 -19 105 -24Z',
    gradient(g,0,-24,0,24,'#d28a3f','#f5b956','#efa742','#c6732b','#95502e'),'#743823',1.85)
  rect(g,106,-17,720,3,'#fff4b299')
  rect(g,103,5,720,1.6,'#723421ab')
  g.restore()
}
const fingers=[
  [271,635,'M50 629L20 0H300L289 404L323 601L321 620Z'],
  [390,600,'M317 631L323 601L289 404L301 0H437L446 542L452 618Z'],
  [509,579,'M447 596L438 0H589L584 541L590 600Z'],
  [651,597,'M581 621L584 541L590 0H912L842 568L726 636Z'],
]
function articulate(pose,hand,n) {
  const arrive=ease(168,189,n)
  const rest=ease(201,222,n)
  const part=ease(307,322,n)
  const settle=ease(324,332,n)
  const angles=[.138*(1-rest)-.13*part+.011*settle,.039*(1-rest)+.028*part,.015*(1-rest),-.063*(1-arrive)]
  pose.clearRect(0,0,1089,1444)
  clip(pose,'M0 598H333L342 576L432 571L457 554H587L600 574H745V1038H1089V1540H0Z M731 730Q951 497 1088 493V1128H726Z')
  pose.drawImage(hand,0,0)
  pose.restore()
  for(const [i,[x,y,mask]] of fingers.entries()){
    space(pose,x,y,angles[i])
    pose.translate(-x,-y)
    clip(pose,mask)
    pose.drawImage(hand,0,0)
    pose.restore()
    pose.restore()
  }
  return pose.canvas
}
function compare(g,p,pose,n) {
  const slide=ease(169,189,n)
  const steer=ease(192,211,n)
  const stop=ease(210,221,n)
  const height=1-ease(174,217,n)
  const x=(1-slide)*160+110*(1-steer)-3*sin(steer*Math.PI)
  const y=(1-slide)*843+(1-stop)*29
  const armAngle=.061*(1-steer)-.055*(1-slide)
  space(g,510+x,1100+y,armAngle,1+.048*height)
  g.translate(-510,-1100)
  const hand=articulate(pose,p.hand,n)
  g.save()
  g.shadowColor='#6d3c2f80'
  g.shadowOffsetX=-6-24*height
  g.shadowOffsetY=7+16*height
  g.shadowBlur=5+20*height
  g.drawImage(hand,0,0)
  g.restore()
  g.restore()
}
function dapples(g,n) {
  g.save()
  g.globalCompositeOperation='multiply'
  const t=n/24
  const i=568+32*sin(3*t)
  space(g,i,0,.42)
  rect(g,-669,-670,1102,2912,gradient(g,-375,0,346,0,'#847e9500','#90769219','#68577121','#77687800'))
  g.restore()
  // A curtain of leaf shadows drifts along the top of the letter.
  const r=random(367)
  for(let j=0;j<20;j++){
    const x=482+470*r()+12*sin(t*2.4+j), y=-21+220*r()+16*cos(t*2.8+j)
    space(g,x,y,r()*2+.2*sin(t*1.7+j),.9+r()*.75,.41+r()*.39)
    const penumbra=g.createRadialGradient(0,0,6,0,0,54)
    penumbra.addColorStop(0,'#62465d1d')
    penumbra.addColorStop(.55,'#6f526614')
    penumbra.addColorStop(1,'#87758200')
    rect(g,-54,-54,108,108,penumbra)
    g.restore()
  }
  g.restore()
}
export function pageCamera(p){
  const noise=grain(666), right=trace(rightEdge),last=trace(pinky),pose=sheet(1089,1444)
  return (g,n)=>{
    const drawing=n<108,close=n>=304
    // At the shop, keep the postmark on the underside. The traces and
    // the table are stationary while his wrist moves across them.
    const swing=ease(168,254,n)
    const reveal=ease(305,359,n)
    const phase=.823*ease(59,95,n)
    const scale=drawing?3.28:close?2.77+.22*reveal:1.04+.127*swing
    const centerX=drawing?672:close?718-19*reveal:835-29*swing
    const centerY=drawing?351+71*phase:close?363-27*reveal:469-7*swing
    space(g,836,471,0,scale)
    g.translate(-centerX,-centerY)
    g.drawImage(p.table,0,0)
    space(g,509,71,-.011,.629)
    post(g,noise,drawing)
    right(g)
    const tip=last(g,drawing ? phase : 1)
    if(drawing) {
      pencil(g,tip[0],tip[1],ease(93,101,n),n/24)
    } else compare(g,p,pose,n)
    g.restore()
    dapples(g,n)
    glow(g,660+74*sin(n/15),70,483,'#ffdc9b',.185)
    if(close)glow(g,686,270,232,'#ffde9d',.078*reveal)
    g.restore()
  }
}
