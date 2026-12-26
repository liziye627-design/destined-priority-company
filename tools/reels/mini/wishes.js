import { wishes } from '../../../src/story.js'

// The same titles, dialogue and trigger clocks as the gramophone and the T archive.
// Frame numbers point at an action, not an establishing flash or transition.
const frames = {
  mirror: { preview: [42,102,161,271,348,426], cover: 106, art: ['sunset','riverside','riverside-smile','seasons','sketch','sketch-clean','measure','measure-base'] },
  flower: { preview: [9,73,116,159,225,262], cover: 73, art: ['camellia','camellia-before','florist','florist-laugh','book'] },
  moon: { preview: [15,76,118,152,207,267], cover: 154, art: ['night','last-ferry','window','window-relief'] },
}
export const wishFilms = Object.fromEntries(Object.entries(frames).map(([key,v],id)=>{
  const { title, from, seconds, scenes }=wishes[id]
  return [key, {id, name:title, duration:seconds,...v,
    cues:scenes.map(([at,text],i)=>[at,Number(((scenes[i+1]?.[0]??seconds)-.08).toFixed(2)),from,text])}]
}))
