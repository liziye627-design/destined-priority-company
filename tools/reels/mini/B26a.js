import { W,H,space,sheet,grain,finish,motes } from './paint.js'
import {kiosk,restaurant} from './letter-acting.js'
import {pageCamera} from './letter-paper.js'

export function camera(plates){
  const g=sheet(),noise=grain(726),desk=pageCamera(plates)
  g.imageSmoothingQuality='high'
  return n=>{
    const t=n/24
    space(g,0,0,0,W/1672,H/941)
    g.lineCap='round'
    g.lineJoin='round'
    if(n<57)kiosk(g,plates,n)
    else if(n>=108&&n<168||n>=256&&n<304)restaurant(g,plates,n)
    else desk(g,n)
    g.restore()
    motes(g,t,25)
    finish(g,noise,t,.047)
    return g.canvas
  }
}
