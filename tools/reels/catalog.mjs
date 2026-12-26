// The endpoint and the offline pack use the same closed set of authored lines.
// Never take text, speaker names, or SSML from URL parameters or the save.
import { createHash } from 'node:crypto'
import { script } from '../../src/reels/story.js'
import { voices } from '../../src/reels/scene.js'
import { cuts } from '../../src/cuts.js'
import { wishes } from '../../src/story.js'
import { pathToFileURL } from 'node:url'

export const voiceKey = (speaker, text) =>
  createHash('sha256').update(speaker + '\n' + text).digest('hex').slice(0, 16)

// Three existing stories have complete, embedded Kling narration. Only
// these envelopes and the player's personal album need separate takes.
export function wishSpeech() {
  return wishes.flatMap(({ from, line, scenes, seconds }, i) => {
    const entry = (text, n, time) => ({ id: voiceKey(from, text), speaker: from, text,
      cues: ['心愿-' + (i + 1) + '-' + n], time })
    return [entry(line, '来信'), ...(i === 3 ? scenes.map(([a, t], j) =>
      entry(t, j+1, [a, scenes[j+1]?.[0] ?? seconds])) : [])]
  })
}

export function collectSpeech() {
  const list = new Map()
  const add = (speaker, text, cue) => {
    if (!voices.includes(speaker)) return
    const id = voiceKey(speaker, text)
    if (!list.has(id)) list.set(id, { id, speaker, text, cues: [] })
    const record = list.get(id)
    if (speaker !== record.speaker || text !== record.text) throw Error('台词编号重复')
    record.cues.push(cue)
  }
  for (const row of script)
    row.lines.forEach(({ speaker, text }, i) => add(speaker, text, row.id + '-' + (i + 1)))
  for (const [id, row] of Object.entries(cuts))
    row.lines.forEach(([speaker, text], i) => add(speaker, text, '短片-' + id + '-' + (i + 1)))
  return [...list.values()]
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  process.stdout.write(JSON.stringify(collectSpeech(), null, 2) + '\n')
