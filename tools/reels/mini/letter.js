import {W,H,PI,tau,space,clip,path,gradient,glow,rect,oval,sin,cos,ease,random,metal} from './paint.js'
import {blink} from './letter-acting.js'
import {glints} from './album.js'
const ink='#323045'
export function write(g,s,x,y,size=43,color=ink,seed=5) {
  g.fillStyle=color
  g.font='600 '+size+'px "Kaiti SC","STKaiti","Songti SC",serif'
  const a=random(163+seed)
  for(const ch of Array.from(s)){
    space(g,x,y+size*(a()-.5)*.088,.092*(a()-.5))
    g.fillText(ch,0,0)
    g.restore()
    x+=size*.993
  }
}
function nib(g,t,x,y) {
  const lift=ease(1.65,2.33,t)
  const wiggle=ease(.1,.64,t)-ease(1.63,1.75,t)
  const offsetX=29*ease(.66,1.56,t)+wiggle*(2*sin(t*39)+2*cos(18*t))
  const offsetY=14*wiggle*sin(t*20)+3*sin(t*38)*wiggle
  const u=x+offsetX+275*lift+69*ease(.5,0,t)
  const v=y+offsetY-147*lift-86*ease(.44,0,t)
  space(g,u+6,v+6+77*lift,-.47)
  path(g,'M0 0 L85 -14 L690 -45 L698 43 L85 12Z',gradient(g,0,0,512,0,'#36243944','#33263d03'))
  g.restore()
  space(g,u,v,-.74+.068*wiggle*cos(11*t)-.23*lift)
  const silver=gradient(g,0,-17,0,16,'#442b36','#ffeac0','#ffffff','#dfca9f','#835a49','#301c31')
  path(g,'M0 0L68 -19L103 -14L103 15L71 19Z',silver,ink,2)
  path(g,'M0 0L49 -1',null,ink,1.8)
  oval(g,49,-1,3.8,3.8,ink)
  path(g,'M57 -3L67 -9L80 -2L71 7L56 1Z',null,'#724033',1.6)
  path(g,'M82 -19L161 -34L888 -40L888 41L161 33L82 20Z',gradient(g,0,-39,0,40,'#251629','#5b5a76','#9f9ba1','#524c62','#241f34','#161025','#462c39'),ink,2)
  for(const i of [93,138,154,174])rect(g,i,-(i<115?25:33),i===138?11:5,i<115?50:66,metal(g,-31,65))
  glow(g,147,-24,31,'#ffcd8b',.68)
  g.restore()
}
function light(g,t) {
  g.save()
  g.globalCompositeOperation='multiply'
  const x=sin(t*1.3)*22
  const dusk=gradient(g,0,580,620,0,'#7273ad63','#f0946a09','#fff2de00')
  rect(g,-80,-42,1430,850,dusk)
  path(g,'M'+(x-600)+' -79l305 0l1024 905h-298Z','#70508a17')
  path(g,'M'+(x+897)+' -79h134l1104 880h-237Z','#5742781c')
  g.restore()
  glow(g,1067,5,556,'#ffca7e',.31)
}
const love='M-1 0L943 3L939 457L905 497L2 499Z'
function form(g,desk,t,opening,lines) {
  g.save()
  g.shadowBlur=22
  g.shadowColor='#331d29a1'
  g.shadowOffsetX=-11
  g.shadowOffsetY=22
  path(g,love,'#ffe9be')
  g.restore()
  clip(g,love)
  rect(g,0,0,948,508,gradient(g,0,30,0,490,'#ffe6b9','#fff5da','#fff3d5','#e8c59f'))
  g.save()
  g.globalAlpha=.087
  g.drawImage(desk,0,0,935,511)
  g.restore()
  for(let i=0;i<38;i++){
    oval(g,12,7+i*13.4,2.6,2.6,'#b3815f77')
    oval(g,930,7+i*13.4,2.6,2.6,'#b3815f77')
  }
  for(let i=0;i<2;i++){
    const k=32+i*5
    g.lineWidth=i+1
    g.strokeStyle='#b16955a4'
    g.strokeRect(k,26+i*5,942-2*k,444-10*i)
  }
  rect(g,36,100,870,3,'#ab5948')
  rect(g,37,106,869,1.5,'#ab5948')
  for(let i=0;i<5;i++)rect(g,91,185+62*i,758,.95,'#aa8172af')
  for(const [x,y] of [[68,55],[893,55],[893,445],[68,445]]) {
    space(g,x,y,0,1)
    path(g,'M-11 0L0 -8L11 0L0 8Z','#b8685420','#b86854',1.6)
    g.restore()
  }
  g.font='600 27px "Songti SC",serif'
  g.fillStyle='#973731'
  g.fillText('拾 光 照 相 馆',92,77)
  g.fillText('取　相　单',397,77)
  g.font='24px Georgia'
  g.fillText('Nº   0752',734,78)
  write(g,'能帮我',102,172,48)
  write(g,'拍一张照片吗？',269,172,48)
  if(t>.61){
    const y=ease(.61,1.58,t)
    g.save()
    g.beginPath()
    g.rect(241,108,37*y,55)
    g.clip()
    write(g,'们',240,149,36,'#435175')
    g.restore()
  }
  const pointer=ease(.61,1.6,t)
  if(pointer>.36)path(g,'M247 169L257 159L266 169',null,'#405273',2.1*pointer)
  if(!opening){
    const notes=[[4.24,lines[1],102,235],[6.57,'你们见着他，帮我问问，',102,298],[7.51,'他还想不想拍。',102,360],[8.74,'就我们俩。',428,360]]
    for(const [start,line,x,y] of notes){
      const f=ease(start,start+.43,t)
      if(!f)continue
      g.save()
      g.globalAlpha=f
      write(g,line,x,y+5*(1-f),44,ink,y)
      g.restore()
    }
    const u=ease(9.05,9.6,t)
    g.save()
    g.globalAlpha=u
    write(g,'林夏',686,420,51,'#3f3c57',67)
    path(g,'M429 370 Q489 363 603 369 Q567 371 456 374','#995040af')
    g.restore()
  }
  g.restore()
  path(g,'M905 497L901 453L939 457Z','#ffe7b9','#ae734b',.7)
  if(opening)nib(g,t,241,138)
}
function deadline(g,t) {
  const f=ease(9.48,10.02,t)
  space(g,496+12*f,486+12*f,.069,1.07)
  g.shadowBlur=10
  g.shadowColor='#36182a80'
  g.shadowOffsetY=7
  rect(g,0,0,203,144,'#ffe3ac')
  g.shadowBlur=0
  g.shadowColor='transparent'
  rect(g,0,0,203,13,'#98423c')
  g.fillStyle='#834138'
  g.font='bold 23px "Songti SC"'
  g.fillText('长途客票',64,51)
  g.font='bold 42px Georgia'
  g.fillText('07:30',49,104)
  for(let i=0;i<15;i++)oval(g,11+i*13,130,2.7,2.7,'#9753479a')
  g.restore()
}
const writingHand='M1009 621Q1009 598 1027 605L1071 694L1091 708L1107 731Q1135 728 1132 759L1116 797L1131 846L1107 822L1083 824Q1063 849 1014 833Q986 827 995 798L990 777L996 737Q999 717 1017 709L1027 700L1052 700Z'
function writing(g,p,t) {
  // Changing the gaze is a motivated cut on the words 「就我们俩」.
  const look=t>=8.73
  const still=look?p['attic-pause']:p.attic
  const k=look?ease(8.73,10.82,t):ease(4.08,8.7,t)
  const z=look?1.139+.035*k:1.008+.061*k
  space(g,989,334,0,z)
  g.translate(-989,-334)
  g.scale(W/1672,H/941)
  g.drawImage(look?still:p['attic-clean'],0,0,1672,941)
  const progress=ease(4.12,8.48,t)
  g.save()
  g.translate(1002,850)
  g.transform(1,.009,-.18,.72,0,0)
  g.beginPath()
  g.rect(0,-17,141*progress,22)
  g.clip()
  write(g,'能帮我们拍一张照片吗？',0,0,12,'#493132df')
  g.restore()
  if(!look) {
    const v=ease(4.14,4.48,t)-ease(8.49,8.74,t)
    const phase=sin(t*15.7)*.5+.5
    const dx=v*(5*sin(t*27)+12*(phase-.5)),dy=v*(-5*sin(t*20)+2)
    space(g,1129+dx,844+dy,.032*cos(8*t))
    g.translate(-1129,-844)
    g.save()
    g.shadowBlur=8
    g.shadowOffsetY=4
    g.shadowColor='#4b1e3575'
    path(g,writingHand,'#9f6151')
    g.restore()
    clip(g,writingHand)
    g.drawImage(still,0,0,1672,941)
    g.restore();g.restore()
    const a=ease(5.51,5.58,t)-ease(5.61,5.73,t)+ease(7.68,7.74,t)-ease(7.78,7.87,t)
    blink(g,1274,373,65,31,-.24,a,['#e9a87f','#ecb398'],true)
    blink(g,1194,400,42,23,.33,a,['#df966d','#efab84'])
  } else {
    const a=ease(10.06,10.13,t)-ease(10.17,10.27,t)
    blink(g,1284,290,66,33,.09,a,['#eca782','#f5b991'],true)
    blink(g,1200,303,30,29,.23,a,['#e19974','#efac85'])
  }
  glints(g,t,1030,450,108,69)
  glow(g,1033,296,484,'#ffca77',.13+.048*sin(t*1.73))
  g.restore()
}
export function receipt(g,t,p,lines) {
  const move=ease(-.17,2.59,t)
  if(t<4.125){
    space(g,0,0,-.06)
    g.drawImage(p.desk,-174,-138,1840,1017)
    space(g,12+11*move,107+35*move,-.013,1.72+.32*move)
    form(g,p.desk,t,true,lines)
    g.restore()
    g.restore()
    glow(g,512,290,541,'#ffce82',.55*ease(2.05,2.38,t))
  }else{
    const slide=ease(4.04,4.46,t), push=ease(4.25,10.75,t)
    writing(g,p,t)
    deadline(g,t)
    space(g,24-189*(1-slide)+4*push,129-9*slide,-.035+.012*slide,.799)
    g.globalAlpha=slide
    form(g,p.desk,t,false,lines)
    g.restore()
    light(g,t)
  }
}
