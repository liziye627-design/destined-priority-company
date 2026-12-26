import {space,clip,rect,path,glow,gradient,sin,cos,ease,sheet,grain,finish,motes} from './paint.js'
import {cameraMove,rain} from './weather.js'
import {glints,air} from './album.js'
import {blink} from './letter-acting.js'

// The mother's thumb lies over the camellia. Her fingers and the flower
// move together until they catch in the little girl's hair.
const hand='M649 249Q699 264 735 256Q751 252 817 311Q828 324 827 362Q827 446 847 485L900 577Q936 650 980 685Q1034 707 1072 762L1146 962H919L877 865Q867 851 878 810L777 561Q718 488 716 413L684 357L694 403Q661 393 647 350Q609 352 598 309Q561 299 558 271L579 270L562 243Q597 247 603 260L600 216Q630 222 639 242Z'

function pin(g,p,t){
  const approach=ease(.32,2.06,t)
  const relax=ease(2.1,2.66,t)
  const z=1.018+.088*ease(0,3.9,t)
  cameraMove(g,816-75*approach,469-31*approach,z,p['camellia-before'])
  glints(g,t,1561,282,54,123)
  if(t>1.98){
    // Open her eyes on the word 花. Only the girl's face changes exposure.
    clip(g,'M363 424Q486 391 540 305L608 323L682 464L657 601L498 619L391 540Z')
    g.drawImage(p.camellia,0,0,1672,941)
    g.restore()
  }
  const r=1-approach
  space(g,646+161*r+46*sin(approach*3.14),298+658*r-6*(1-relax),.21*r-.036*(1-relax))
  g.translate(-646,-298)
  g.save()
  g.shadowColor='#62344178'
  g.shadowBlur=9
  g.shadowOffsetY=8
  path(g,hand,'#deb594')
  g.restore()
  clip(g,hand)
  g.drawImage(p.camellia,0,0,1672,941)
  g.restore()
  g.restore()
  glow(g,658,254,166,'#ffeac4',.23*approach)
  g.restore()
  motes(g,t,39)
  air(g,t,'blossom',11,99)
}
function shop(g,p,t){
  const step=ease(3.9,5.5,t)
  const laughing=t>=5.55&&t<6.95
  const pose=laughing?p['florist-laugh']:p.florist
  cameraMove(g,791+83*step,456+12*step,1.151-.124*step,pose)
  if(t>=6.95){
    g.drawImage(p['florist-laugh'],477,350,137,67,477,350,137,67)
  }
  const a=ease(4.78,4.85,t)-ease(4.9,4.99,t)+ease(7.1,7.19,t)-ease(7.21,7.3,t)
  blink(g,474,323,65,40,-.55,a,['#e6a582','#efb091'])
  blink(g,576,278,42,36,-.55,a,['#e3a07f','#f2b08a'],true)
  // Rain is only seen through the window, never inside the shop.
  clip(g,'M656 0H1055V382L957 390L931 487L724 430L674 355Z')
  space(g,670,0)
  rain(g,t,371,427,37,true)
  g.restore()
  g.restore()
  glow(g,932,263,236,'#ffbc75',.17+.06*cos(t*2))
  g.restore()
  motes(g,t,34)
}

// Turn one blank leaf over the real pressed flower. The moving free edge
// follows a half revolution and casts a narrower shadow as it approaches rest.
function page(g,p,t){
  const turn=ease(0,1.42,t)
  const progress=ease(.93,4.36,t)
  cameraMove(g,848+246*progress,485-85*progress,1.022+.47*progress,p.book)
  const a=turn*Math.PI, bend=sin(a)
  const x=815+626*cos(a)
  const u=815+675*cos(a)
  if(turn<1) {
    const shape='M817 89Q'+(411+x*.5)+' '+(80-bend*144)+' '+x+' '+(72-bend*77)+' Q'+(u+86*bend)+' 426 '+u+' '+(836+bend*63)+'Q'+(u*.5+400)+' '+(831+202*bend)+' 812 866Z'
    g.save()
    g.shadowColor='#63241488'
    g.shadowOffsetX=32*bend
    g.shadowBlur=5+51*bend
    path(g,shape,gradient(g,811,0,x+6,0,'#b58a75','#e1b092','#ffdec2','#fff1db','#f7cead'),'#c59974',2)
    g.restore()
    if(turn>.54){
      g.save()
      g.globalAlpha=ease(.54,.88,turn)
      clip(g,shape)
      g.drawImage(p.book,0,0,1672,941)
      g.restore()
      g.restore()
    }
    g.save()
    g.globalAlpha=bend
    rect(g,821,97,676,742,gradient(g,823,0,1381,0,'#69384341','#95663e00'))
    g.restore()
  }
  glow(g,1156,350,192,'#fff7bd',.21*turn)
  glow(g,1476,61,570,'#ffb361',.19+.07*sin(t*2.52))
  g.restore()
  motes(g,t,47)
}
export function camera(p) {
  const g=sheet(),texture=grain(306)
  return n=>{
    const t=n/24
    if(n<93)pin(g,p,t)
    else if(n<186)shop(g,p,t)
    else page(g,p,t-7.75)
    finish(g,texture,t,.033)
    return g.canvas
  }
}
