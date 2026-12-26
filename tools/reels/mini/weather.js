import {W,H,PI,space,cos,sin,random,oval,path,gradient} from './paint.js'

export function rain(g,t,width,height,count,glass=false) {
  const rand=random(145)
  g.save()
  g.globalCompositeOperation='screen'
  for(let i=0;i<count;i++){
    const z=.23+.77*rand(), r=rand()
    const speed=glass?34*r**2+3:491+370*z
    const v=(rand()*(height+60)+t*speed+(glass?7*sin(i+t):0))%(height+60)-32
    const u=(rand()*width-v*(glass?.033:.162)+width)%width
    const h=glass?8+41*r:7+32*z
    g.globalAlpha=(glass?.36:.32)*z*(.86+.14*cos(4*t+i))
    const light=gradient(g,u,v-h,u,v,'#ebf3ff00','#fff9f8')
    path(g,'M'+u+' '+v+'l'+((glass?.033:.162)*h)+' '+(-h),null,light,z*1.5)
    if(glass){
      oval(g,u,v,2.6*z,4.8*z,'#d2c8fa69','#feead7',.72)
      oval(g,u+.54*z,v+1.72*z,1.3*z,1.54*z,'#fff5d7')
    }
  }
  g.restore()
}

export function cameraMove(g,x,y,zoom,img) {
  // Film coordinates. Clamp the gate even during a rack into a narrow insert.
  space(g,W/2,H/2,0,zoom*W/1672,zoom*H/941)
  const h=941/zoom/2, w=1672/zoom/2
  g.translate(-Math.min(1672-w,Math.max(w,x)),-Math.min(941-h,Math.max(h,y)))
  g.drawImage(img,0,0,1672,941)
}

export function tea(g,t,x,y){
  g.save()
  g.filter='blur(3px)'
  g.globalCompositeOperation='screen'
  for(let i=0;i<7;i++){
    const f=(i*.32+.43*t)%1
    const u=x+11*sin(f*8+i*.74)+f*12*cos(t+i*.31)
    const v=y-f*140
    const phase=sin(PI*f)
    g.globalAlpha=.15*phase
    oval(g,u,v,3+10*f,9+17*f,'#ffe3cb')
  }
  g.restore()
}
