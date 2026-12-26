// Build replayable examples from real choices. We retain a new path if it
// reveals a new condition value, a new line or a new option at this node.
// This intentionally avoids enumerating permutations of unrelated errands.
import {
  script,
  registry,
  initial,
  startStory,
  chooseAction,
  actionsOf,
  linesOf,
  progress,
  entries,
} from '../../src/reels/story.js'
export function traceRoutes() {
  const scenes = new Map(),
    spoken = new Map(),
    actions = new Map()
  const wanted = new Set(
    script.flatMap((s) => [...s.lines, ...s.choices].flatMap((x) => Object.keys(x.test || {}))),
  )
  wanted.add('print')
  const known = new Set()
  const queue = []
  function offer(state, seed) {
    if (state.at === 'shelf') return
    const node = registry.get(state.at)
    let useful = !scenes.has(node.id)
    const retain = (map, key) => {
      const canonical = /^A(?!14|15)|^B04a?$|^R02$/.test(node.id) ? 'A01' : null
      if (!map.has(key) || (seed.entry === canonical && map.get(key).entry !== canonical)) {
        map.set(key, { ...seed, path: state.history })
        useful = true
      }
    }
    retain(scenes, node.id)
    const rows = linesOf(state),
      options = actionsOf(state)
    if (!rows.length || !options.length) throw new Error('断页 ' + state.at)
    for (const line of rows) retain(spoken, line)
    if (node.id[0] === 'B') {
      const { sent, keepsake, display, coin, asked } = state.facts
      const proof = [node.id, sent, keepsake, display, coin, asked].join('/')
      if (!known.has(proof)) {
        known.add(proof)
        useful = true
      }
    }
    if (node.id === 'A07' || node.id === 'A07r') {
      const pair = [node.id, ...state.facts.roll.slice(0, 2).map((x) => x.negative)].join('-')
      if (!known.has(pair)) {
        known.add(pair)
        useful = true
      }
    }
    for (const [key, val] of Object.entries(state.facts)) {
      if (!wanted.has(key)) continue
      const extra =
        (node.id === 'A07' ? '/' + state.facts.rain : '') +
        (seed.entry === 'A01' && /^(A|B0|R01)/.test(node.id) ? '/graduation' : '')
      const id = node.id + '/' + key + '/' + val + extra
      if (!known.has(id)) {
        known.add(id)
        useful = true
      }
    }
    for (const [i, option] of options.entries()) {
      if (node.duet && state.facts.assist && i < 6) continue
      retain(actions, option)
    }
    if (useful) queue.push([progress(state, true), seed])
  }
  for (const entry of entries) {
    for (const mode of ['A01', 'F01', 'M01'].includes(entry) ? [{}, { late: true }, { rain: true }] : [{}]) {
      const state = startStory(initial(), entry, mode)
      offer(state, { entry, mode })
    }
  }
  for (let i = 0; i < queue.length; i++) {
    const [state, seed] = queue[i]
    for (const [idx, option] of actionsOf(state).entries()) {
      const next = chooseAction(state, idx, option.owner)
      if (next !== state) offer(next, seed)
    }
  }
  const failures = []
  for (const s of script) {
    if (!scenes.has(s.id)) failures.push(s.id)
    for (const row of s.lines)
      if (!spoken.has(row)) failures.push(s.id + ' ' + row.text + ' ' + JSON.stringify(row.test))
    for (const a of s.choices)
      if (!actions.has(a)) failures.push(s.id + ' ' + a.label + ' ' + JSON.stringify(a.test))
  }
  return { scenes, spoken, actions, failures, explored: queue.length }
}
