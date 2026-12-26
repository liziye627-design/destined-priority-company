import {W,H,PI,tau,space,ease,path,glow,gradient,oval,sin,cos,motes} from './paint.js'

// Two players pull opposite cords from below the camera. The jewels in the
// ratchets turn half a revolution in opposite directions before the bolt drops.
function pull(g,x,y,side,t,progress) {
  const tension=ease(0,.24,progress)
  const shift=progress*159
  const col=side<0?'#c62c3a':'#285eb3'
  const r=side>0?-.13:.13
  space(g,x+side*173,y+192,r)
  const bend=-132*side*(1-tension)
  const spline='M0 -32 Q'+bend+' 136 0 383'
  g.shadowColor='#220f27c7'
  g.shadowOffsetY=12
  g.shadowBlur=9
  path(g,spline,null,'#3c2033',23)
  g.shadowColor='transparent'
  path(g,spline,null,col,18)
  g.setLineDash([6,7])
  g.lineDashOffset=-shift
  path(g,spline,null,side<0?'#fcad72aa':'#9ae7f5c4',13)
  g.setLineDash([])
  path(g,spline,null,'#fff6dd89',3)
  g.restore()
}
function gear(g,img,x,y,a,side,t) {
  // All the axle centres and radii are measured on the drawing.
  const r=322
  space(g,x,y)
  g.save()
  const disc=new Path2D()
  disc.arc(0,0,r,0,tau)
  g.clip(disc)
  g.rotate(a)
  g.drawImage(img,-x,-y,1672,941)
  g.restore()
  // Light from the window is fixed in world space.
  const beam=g.createLinearGradient(-220,-300,160,242)
  const k=ease(.05,1.64,t)
  beam.addColorStop(0,'#ffcb6900')
  beam.addColorStop(.8*k,'#fff8cb11')
  beam.addColorStop(.081+.8*k,'#fff7c448')
  beam.addColorStop(.18+.8*k,'#fff7c400')
  oval(g,0,0,r,r,beam)
  for (let i=0;i<8;i++) {
    const rad=a+i*PI/4
    const u=cos(rad),v=sin(rad)
    const light=Math.max(0,-v*.75-u*.37)**8
    glow(g,u*267,v*267,50,'#ffdfa2',light)
  }
  const flash=ease(1.25,1.46,t)
  glow(g,0,0,175,side<0?'#ff7266':'#5cadff',.15+flash*.46)
  g.restore()
}

export function ratchet(g,t,img) {
  const move=ease(0,1.77,t)
  space(g,W/2,H/2,0,1.111-.108*move)
  g.translate(-W/2,-H/2)
  g.scale(W/1672,H/941)
  g.drawImage(img,0,0,1672,941)
  for(const side of [-1,1]){
    const p=side<0?ease(.13,1.26,t):ease(.29,1.405,t)
    const angle=(PI*p+.017*sin(p*tau*21))*side
    const x=side<0?433:1233
    pull(g,x,387,side,t,p)
    gear(g,img,x,387,angle,side,t)
  }
  // Let the latch travel down its brass housing and settle on the star.
  const down=ease(1.34,1.49,t)
  const h=360+55*down+2*sin(60*t)*sin(down*PI)
  path(g,'M802 361H875V439H802Z',gradient(g,802,0,877,0,'#5b2e25','#f7c575','#a35323','#5b3024'))
  g.drawImage(img,764,364,146,61,764,h,146,61)
  glow(g,837,396,187,'#ffdc88',.15+.76*down)
  g.restore()
  glow(g,166,41,632,'#ffb36d',.16)
  motes(g,t,54)
  glow(g,642,328,1018,'#ffdfa6',ease(1.57,1.88,t)*.78)
}
