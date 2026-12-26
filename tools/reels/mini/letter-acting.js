import {space, path, oval, glow, rect, clip, ease, sin, cos, gradient, random} from './paint.js'

// The phone and the folded letter are separate props on registered cels.
const arm='M641 782L605 771C566 759 495 768 454 759Q434 754 418 761L360 765L299 780Q271 780 293 794L248 806Q227 808 251 825Q238 832 257 843L383 826L304 856Q277 859 295 875Q309 879 342 868L402 855Q426 852 470 861Q543 869 571 851L592 858Q584 893 608 897L675 913L695 963H1085L1080 822Q1042 836 986 839Q965 844 901 825Q863 817 838 797Q808 771 778 774Q757 776 738 781L670 764Q657 762 641 782Z'
function bow(g,t) {
  const shade = gradient(g,1234,31,1550,175,'#7b2731','#ac3936','#db6551','#ff9472')
  const u=sin(t*3.7),v=sin(t*4.15-.7)
  const a=169+23*u,b=260+25*v,c=345+31*u
  path(g,'M1225 18C1258 26 1326 138 1459 '+a+'Q1550 '+(a+7)+' 1633 '+(b-13)+'Q1560 '+(a+28)+' 1474 '+(a+21)+'Q1306 '+(a+15)+' 1225 18Z',shade,'#802e2c',1.7)
  path(g,'M1242 28C1298 154 1481 '+(a+58)+' 1586 '+c+'L1541 '+(c-19)+'L1528 '+(c+7)+'C1469 '+(b-33)+' 1308 218 1242 28Z',shade,'#8f332e',1.8)
  path(g,'M1252 43C1312 126 1388 291 1416 '+(406+14*v)+'L1382 '+(380+14*v)+'L1369 '+(397+13*v)+'Q1309 156 1252 43Z',gradient(g,1250,140,1431,395,'#7f292a','#c54e42','#f08a68'),'#6d2524',1.7)
  path(g,'M1256 27Q1353 86 1346 146Q1300 137 1256 27Z',shade,'#6b2728',2)
  path(g,'M1285 48Q1345 87 1345 143',null,'#ffb384',4)
  path(g,'M1455 '+a+'Q1550 '+(a+7)+' 1633 '+(b-13),null,'#ffd8a4',3)
  path(g,'M1215 -4Q1235 7 1233 39Q1254 59 1272 47L1248 -9Z','#b24c41','#6e3432',2)
}
export function blink(g,x,y,w,h,tilt,k,skin,reverse=false){
  if(k<=0)return
  space(g,x,y,tilt,reverse?-w/100:w/100,h/44)
  const low=12+9*k
  const start=-10+14*k,end=-8+13*k
  const d='M-51 '+start+' Q-8 '+(-28+63*k)+' 50 '+end
  const flesh=gradient(g,0,-12,0,35,skin[0],skin[1])
  // Only cover the newly closed part of the upper lid, leaving the
  // authored iris and the catchlight in place until the eyelid reaches it.
  path(g,d+'L49 -21Q7 -25 -63 -21Z',flesh)
  if(k>.88)path(g,'M-56 -11Q-50 19 18 31L47 15L51 -12Z',flesh)
  else path(g,'M-48 '+(start+3)+' Q-8 '+(low*1.58)+' 47 '+end,null,'#9553445e',1.9)
  path(g,d,null,'#45241c',k>.87?4:5.9)
  path(g,'M-42 '+start+'L-62 '+(start-6)+'Q-47 '+(start+8)+' -29 '+(start-2+9*k),'#42241c')
  g.restore()
}

export function kiosk(g,p,n){
  const t=n/24, v=ease(4,26,n), bend=ease(15,29,n)
  const zoom=1.031+.055*ease(0,56,n)
  space(g,825+15*t,478-8*t,.002,zoom)
  g.translate(-825,-477)
  g.drawImage(p.desk,0,0)
  bow(g,t)
  // The shoulder stays off the right edge of the shot as her forearm
  // crosses the counter, settling on the paper at frame 25.
  space(g,826+240*(1-v),863+130*(1-v)+1.7*sin(4*t),.106*(1-v)+.01*(1-bend))
  g.translate(-826,-863)
  g.save()
  g.shadowColor='#60372c75'
  g.shadowOffsetY=8+14*(1-bend)
  g.shadowOffsetX=-5
  g.shadowBlur=9+11*(1-bend)
  path(g,arm,'#ebba91')
  g.restore()
  clip(g,arm)
  g.drawImage(p.call,0,0)
  g.restore()
  g.restore()
  blink(g,946,303,64,42,-.22,ease(9,11,n)-ease(12,15,n),['#e5a984','#efb598'],true)
  // A patch of light moves across the newspaper as leaves blow outside.
  space(g,105+sin(2.6*t)*13,0,.16)
  rect(g,0,-90,472,1200,gradient(g,0,0,472,0,'#fffbc000','#ffefb320','#fffbc000'))
  g.restore()
  glow(g,1363,41,470,'#ffc477',.14+.042*sin(t*2.8))
  glow(g,370,840,294,'#ffeaac',.11+.074*v)
  g.restore()
}

const letter='M855 945L983 629L1603 560L1453 948Z'
function shine(g,t){
  const rand=random(8567)
  clip(g,'M1183 376L1672 372V531L1183 516Z')
  g.globalCompositeOperation='screen'
  for(let i=0;i<67;i++){
    const x=1211+482*rand(),y=378+137*rand()
    const r=rand()**2,ph=6*rand()
    g.globalAlpha=Math.pow(.51+.49*sin(t*(3.2+r*4.3)+ph),3)
    oval(g,x+6.3*sin(1.8*t+ph),y,1+9*r,.71+r*1.83,'#ffe7ae')
  }
  g.restore()
}
export function restaurant(g,p,n){
  const near=n>=256, t=n/24, a=near?n-256:n-108
  const nod=near?ease(1,25,a):ease(21,53,a)
  const zoom=near?1.39+.065*ease(0,47,a):1.036+.035*ease(0,59,a)
  space(g,700-13*nod,420+7*nod,0,zoom)
  g.translate(-700,-420)
  g.drawImage(p.lowered,0,0)
  shine(g,t)
  if(!near){
    const fall=ease(38,58,a)
    const flip=ease(2,12,a)-ease(13,32,a)
    space(g,1101+66*fall,871+451*fall-12*flip,.015*sin(4*t)+.17*fall-.018*flip)
    g.translate(-1101,-871)
    clip(g,letter)
    g.drawImage(p.read,0,0)
    g.restore()
    g.restore()
  }
  const close=near?ease(9,12,a)-ease(15,20,a):ease(17,19,a)-ease(20,23,a)
  blink(g,676,274,105,45,.1,close,['#daa07d','#e8ae89'])
  blink(g,845,299,60,41,-.42,close,['#dfa886','#e9b08d'],true)
  // On the reverse angle his expression changes after recognising the voice.
  if(near) {
    const smile=ease(7,28,a)
    g.save()
    g.globalAlpha=smile*.87
    path(g,'M658 453Q712 464 757 458L757 479Q716 490 661 467Z',gradient(g,668,448,763,470,'#e8b38d','#f3c09b'))
    g.restore()
    g.save()
    g.globalAlpha=smile
    path(g,'M664 457C682 463 722 490 755 465',null,'#7e4029',3.8)
    path(g,'M665 457Q674 462 682 464',null,'#572e25',4.3)
    path(g,'M735 474Q746 473 755 465',null,'#753026',3.3)
    path(g,'M697 486Q708 486 730 488Q716 495 697 486','#d98a6c6c')
    g.restore()
    glow(g,759,342,260,'#ffd999',.097*smile)
  }
  glow(g,1482,245,645,'#ffce89',.12+.033*sin(3*t))
  g.restore()
}
