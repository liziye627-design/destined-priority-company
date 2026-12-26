import { W,H,space,sheet,grain,finish,motes } from './paint.js'
import {wallet,passenger,boy} from './station-acting.js'
import {departure} from './station-lane.js'

export function camera(plates){
  const g=sheet(),noise=grain(9017)
  g.imageSmoothingQuality='high'
  return (n)=>{
    const t=n/24
    space(g,0,0,0,W/1672,H/941)
    g.lineCap='round'
    g.lineJoin='round'
    if(n<54)wallet(g,plates,n)
    else if(n<108)passenger(g,plates,n)
    else if(n<180)boy(g,plates,n)
    else if(n<226)passenger(g,plates,n)
    else departure(g,plates,n)
    g.restore()
    motes(g,t,32)
    finish(g,noise,t,.041)
    return g.canvas
  }
}
