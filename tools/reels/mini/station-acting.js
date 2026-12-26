import { space, path, oval, clip, gradient, glow, rect, ease, sin, cos, PI, tau } from './paint.js'

// Production cels are registered on a 1672 x 941 field. The hand, cuff
// and print have their own pivot. Only the paper goes into the wallet.
const arm = 'M601 505 Q608 521 634 534 C598 518 568 544 578 582 Q557 585 552 621 Q550 635 559 650 Q522 679 559 724 Q582 754 586 802 Q590 834 653 888 L676 940 Q614 986 620 1006 L646 1103 Q646 1116 653 1116 L676 1536 H1024 V1413 Q975 1206 921 1066 Q915 1031 893 1005 L900 995 L871 892 L865 879 L834 874 Q805 798 841 731 Q881 611 860 585 L797 493 Q794 484 711 448 L711 477 Q679 436 662 438 C632 444 628 481 639 505 Z'
const outline = 'M134 134L714 134L710 505L136 506Z'
const slot = 'M0 -1300H1672V448H1263C1244 469 410 467 389 447H0Z'
export function stamp(g,x,y,z=1,angle=0) {
  space(g,x,y,angle,z)
  g.globalAlpha*=.63
  const ink='#ad655a'
  for(let i=0;i<5;i++){
    space(g,0,0,tau*i/5)
    oval(g,0,-10,6,9,ink)
    g.restore()
  }
  oval(g,0,0,5,5,'#ffedcd')
  g.font='bold 19px "Songti SC",serif'
  g.fillStyle=ink
  g.fillText('拾 光 照 相 馆',30,6)
  g.restore()
}
function card(g,p,x,y,z,r,hand=true,drop=0){
  space(g,x,y,r,z)
  g.translate(-425,-320)
  if(drop===0) {
    g.save()
    g.clip(new Path2D(outline))
    g.drawImage(p.print,155,150,435,340,131,130,590,381)
    g.restore()
    path(g,outline,null,'#623833ac',2)
    if(r>2)stamp(g,523,315,1.13,PI)
    else stamp(g,320,320,1.13)
    rect(g,157,149,533,2,'#fffdec66')
  }
  if(hand) {
    g.translate(drop*87,drop*390)
    const handMask=new Path2D(arm)
    g.save()
    g.clip(handMask)
    g.drawImage(p.print,0,0)
    g.restore()
    // Ring of shade under the thumb on the paper.
    if(drop<.02) {
      path(g,'M639 504Q626 479 647 450Q625 458 620 504Z','#79463837')
      path(g,'M639 505C628 481 632 444 662 438Q679 436 709 476',null,'#9f503b',2.5)
    }
  }
  g.restore()
}
export function wallet(g,p,n) {
  const u=ease(0,27,n), v=ease(24,43,n), drop=ease(41,53,n)
  const x=866-79*(1-u)+16*v, y=-301+530*u+351*v
  const angle=PI-.113+.137*u-.036*v
  const jig=2.9*sin(n*.078)+6*sin(v*PI)
  space(g,836,472+jig,.0015*cos(n*.1),1.048+.015*v)
  g.translate(-836,-471)
  g.drawImage(p.wallet,0,0)
  // Cast shadow and the thin contact edge meet before the print drops.
  g.save()
  g.globalAlpha=.17+.05*v
  g.filter='blur(13px)'
  space(g,x-45,y+70,angle,1.19)
  rect(g,-291,-180,575,365,'#3c172b')
  g.restore()
  g.restore()
  clip(g,slot)
  card(g,p,x,y,1.19,angle,drop===0)
  if(drop>0)card(g,p,x,y,1.19,angle,true,drop)
  rect(g,403,392,859,74,gradient(g,0,389,0,463,'#63333500','#60233306','#41191c9d'))
  g.restore()
  glow(g,1282,195,552,'#ffe3aa',.12+.13*u)
  g.restore()
}

const cuff = 'M696 793Q701 767 700 747Q697 722 727 697L731 648Q731 635 754 624L754 613L843 629L843 671Q846 726 873 790Z'
const point = 'M751 656L754 616Q737 621 729 613Q719 616 716 602Q693 594 689 576L700 541L646 584Q625 594 617 588Q614 584 629 571L719 488Q738 477 759 497Q781 502 787 516Q811 527 821 548L827 608L827 628Q809 665 751 658Z'
function raised(g,img,n) {
  const u=ease(59,77,n)
  if(!u)return
  const compression=ease(76,81,n)-ease(81,90,n)+.7*(ease(90,95,n)-ease(95,103,n))
  const roll=.30*(1-u) + .043*sin(PI*u) - .017*compression
  clip(g,'M428 212H880V789H427Z')
  space(g,786+109*(1-u),654+345*(1-u),roll)
  g.translate(-786,-654)
  // Sleeve follows the elbow. The wrist gives a second, smaller indication.
  clip(g,cuff)
  g.drawImage(img,0,0)
  g.restore()
  space(g,789,623,.49*(1-u)-.178*compression+.016*cos(n*.21))
  g.translate(-789,-623)
  clip(g,point)
  g.drawImage(img,0,0)
  g.restore()
  g.restore()
  g.restore()
  g.restore()
}
function lid(g,x,y,w,h,r,closed,look,man,side=1) {
  if(closed<=0 && look<=0) return
  space(g,x,y,r,side*w/68,h/36)
  // Draw new intermediate lids and irises in the eye socket. These are
  // not scaled copies of the open eye. The lower lid is nearly stationary.
  const brush=man ? '#f1bf9f' : '#f2bfa0'
  const lidColor=man?'#4b261e':'#4a231b'
  const lo=closed*15
  const upper=-17+closed*41
  const d='M-32 '+(1+lo*.5)+' Q-8 '+(upper*1.6)+' 34 '+(1+lo*.42)
  path(g,'M-41 -23Q-2 -37 43 -18L39 21Q6 28 -36 20Z',
       gradient(g,0,-27,0,24,brush,man?'#f6c4a3':'#f6c5a6',brush))
  if(closed<.93){
    const p=d+' Q4 34 -32 '+(1+lo*.5)+'Z'
    clip(g,p)
    rect(g,-36,-22,78,47,'#f5e4d9')
    const xx=(man?4:-7)*side,yy=2+look*11
    oval(g,xx,yy,14.4,17,gradient(g,0,-12,0,19,'#311f1b','#674634','#bd8140'),'#38251d',1.8)
    oval(g,xx,yy,6.9,9.8,'#301814')
    oval(g,xx-5,yy-5,2.9,3.6,'#fff9ef')
    g.restore()
    path(g,'M-27 6 Q-6 22 23 8',null,'#ab6253',1.1)
  }
  path(g,d,null,lidColor,closed>.8?4.5:5.4)
  path(g,'M-31 '+(lo*.5)+' L-39 '+(-5+lo*.48)+' L-23 '+(upper*.42+3),lidColor)
  g.restore()
}

function shadow(g,t,offset,opacity=.14) {
  g.save()
  g.globalAlpha=opacity
  g.globalCompositeOperation='multiply'
  const x=offset+87*sin(.6*t)
  for(const [w,s] of [[248,0],[10,272],[49,795]]) {
    const i=x+s
    path(g,'M'+i+' 0h'+w+'l-218 950h-'+w+'Z','#6d718d')
  }
  g.restore()
}

// Reflections move separately from both the interior and the bus body.
function glass(g,p,t,pass,opacity){
  clip(g,'M51 68Q51 12 116 12H1674V786H110Q50 786 50 715Z')
  g.globalAlpha=.11
  g.globalCompositeOperation='screen'
  g.translate(1672,0)
  g.scale(-1,1)
  g.drawImage(p.answer,0,0,1672,941)
  g.scale(-1,1)
  g.translate(-1672,0)
  g.globalAlpha=opacity
  g.drawImage(p.platform,540,0,1075,421,-130+pass*.24,0,2117,806)
  g.globalAlpha=.95
  rect(g,0,0,1672,780,gradient(g,421,0,242,806,'#abdeff12','#7cbbeb03','#a6c5fa1a'))
  space(g,248+pass+33*sin(1.2*t),0,.143)
  rect(g,0,-300,218,1240,gradient(g,0,0,218,0,'#fff3ca00','#fff1d731','#fffaeb1a','#fffeed00'))
  for(const a of [202,229,531])rect(g,a,-300,2,1240,'#fff1da29')
  g.restore()
  g.restore()
}
export function passenger(g,p,n){
  const t=n/24, leaving=n>=180
  const run=Math.max(0,n-202)
  const shift=run*run*.41
  const y=2*sin(30*t)+1.1*sin(23*t)+6*sin(ease(200,219,n)*PI*2)
  const zoom=leaving ? (1.12+.07*ease(180,192,n)) : 1.035+.042*ease(54,107,n)
  space(g,825-.59*shift,470+y,0,zoom)
  g.translate(-825,-470)
  if(leaving) {
    if(shift>70) {
      // The next pane and its pillar slide into the shot as the bus pulls away.
      g.drawImage(p.coach,1490,128,320,281,1542,-13,1533,1042)
    }
    g.drawImage(p.relief,0,0)
    stamp(g,1019,630,.28,-.161)
  } else {
    g.drawImage(p.listen,0,0)
    const close=ease(55,57,n)-ease(58,61,n)
    lid(g,932,309,45,41,.47,close,0,false,1)
    lid(g,1046,340,74,44,.29,close,0,false,1)
    raised(g,p.ask,Math.floor(n/2)*2)
  }
  glass(g,p,t,leaving?110+shift*2.67:45*t,.095)
  shadow(g,t,leaving?-390+shift*3.9:-270,.084)
  glow(g,1436-shift*.5,163,570,'#ffd69a',.27)
  g.restore()
}

export function boy(g,p,n) {
  const t=n/24
  const reach=ease(136,158,n), flick=(ease(153,157,n)-ease(157,168,n))
  const close=ease(113,115,n)-ease(116,118,n)
  const look=ease(114,124,n)-ease(138,150,n)
  // When she points, his gaze arrives at the pocket before his hand does.
  space(g,735,420-24*look,0,1.053+.14*look)
  g.translate(-735,-420)
  const pocket=n>=116 && n<139
  g.drawImage(pocket?p.pocket:p.answer,0,0)
  if(!pocket){
    lid(g,632,263,67,34,-.29,close,0,true,1)
    lid(g,745,241,45,31,-.25,close,0,true,-1)
  }
  shadow(g,t,-386,.078)
  if(n>=139) {
    const px=890+72*reach+10*flick,py=846-468*reach-16*flick
    const tilt=.64*(1-reach)-.097*reach+.08*flick+.012*sin(4*t)
    // The elbow opens and the wrist reorients on the way up. A trace of
    // overlap at the top keeps the square of paper from stopping abruptly.
    const sz=.31+.16*reach
    const elbow=ease(141,161,n)
    space(g,955,571,.018,1,1)
    const outer=91+53*elbow
    path(g,'M16 5Q65 28 '+outer+' 176L'+(outer+51)+' 413H52L33 165Z',
      gradient(g,58,237,outer+38,228,'#29293e','#222336','#37354a','#4a475c'))
    path(g,'M16 5Q65 28 '+outer+' 176L'+(outer+51)+' 413',
      null,'#372837',2.1)
    path(g,'M17 6Q58 25 '+(outer-1)+' 176L'+(outer+50)+' 412Q'+(outer-12)+' 200 '+(outer-30)+' 118Q50 31 17 6',
      gradient(g,33,12,79,263,'#ffce92','#9d7466','#49405477'))
    path(g,'M17 8Q51 27 42 184L54 389',null,'#211c32bb',2)
    path(g,'M42 121Q66 134 73 238Q71 173 42 121','#3c394b')
    g.restore()
    card(g,p,px,py,sz,tilt)
  }
  glow(g,1114,52,606,'#ffcf83',.19+.16*reach)
  g.save()
  g.globalCompositeOperation='screen'
  rect(g,0,0,1672,942,gradient(g,455,0,492,850,'#87bddf0e','#fffff000','#8dccf21b'))
  g.restore()
  g.restore()
}
