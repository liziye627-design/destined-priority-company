import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { collectSpeech, wishSpeech } from './catalog.mjs'
import { traceRoutes } from './routes.mjs'
import { plans } from './shot-list.mjs'
import { pathOf } from '../../src/reels/conditions.js'
import { script } from '../../src/reels/story.js'
const dir = 'media/reels/'
function read(name, fallback) {
  return existsSync(dir + name) ? JSON.parse(readFileSync(dir + name)) : fallback
}
const allowed = new Map([...collectSpeech(), ...wishSpeech()].map((line) => [line.id, line]))
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
// Only authenticated opening excerpts and reviewed Kling audio takes can
// enter an offline build, a rehearsal or the local voice endpoint.
const master = read('voices/original/index.json')
const identity = (speaker, text) => speaker + '\n' + text.replace(/^……(?=还没走的都来！再拍一张大的！$)/, '')
const selected = new Map()
if (master?.source !== 'kling-native') throw Error('缺少可灵开场原声')
if (master) {
  if (digest(readFileSync(dir + master.film)) !== master.sha256) throw Error('开场已变，请重新核对原声')
  for (const item of master.lines) {
    const data = readFileSync(dir + 'voices/original/' + item.file)
    if (digest(data) !== item.sha256) throw Error('原声不匹配 ' + item.cue)
    const authored = [...allowed.values()].find((line) => line.cues.includes(item.cue))
    if (authored?.speaker !== item.speaker || authored.text !== item.text)
      throw Error('台本与原声不符 ' + item.cue)
    selected.set(identity(item.speaker, item.text), { duration: item.duration, source: master.source, data })
  }
}
const lines = new Map()
for (const { id, speaker, text } of allowed.values()) {
  const original = selected.get(identity(speaker, text))
  if (original) lines.set(id, { id, speaker, text, ...original })
}
// A new line is silent until an actual, reviewed text_to_audio recording
// matches its speaker, words and timing. No dynamic speech or URL inputs.
const locks = new Map()
for (const entry of read('kling/approved.json', [])) {
  const { id, speaker, text, duration, actor, voiceKey, sha256, tool, approved } = entry
  const rule = allowed.get(id)
  const name = speaker === '面馆老板' ? '老板' : speaker
  if (!rule || lines.has(id) || rule.speaker !== speaker || rule.text !== text ||
      actor !== name || !voiceKey || tool !== 'text_to_audio' || approved !== true ||
      !Number.isFinite(duration) || duration <= 0 || (locks.has(actor) && locks.get(actor) !== voiceKey))
    throw Error('请核对可灵音色或录音 ' + id)
  locks.set(actor, voiceKey)
  const data = readFileSync(dir + 'kling/lines/' + id + '.mp3')
  if (digest(data) !== sha256) throw Error('可灵录音已变 ' + id)
  lines.set(id, { id, speaker, text, duration, source: 'kling-audio', data })
}
export function voiceMetadata(id) {
  const item = lines.get(id)
  if (!item) return
  const { duration, source, data } = item
  return { id, duration, source, sha256: digest(data) }
}
export function voiceResponse(req, res) {
  const id = /^\/reels\/voice\/([0-9a-f]{16})\.mp3$/.exec(req.url)?.[1]
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end()
  const item = lines.get(id)
  if (!item) return res.writeHead(404).end()
  res.writeHead(200, {
    'Content-Type': 'audio/mpeg',
    'Content-Length': item.data.length,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'private, max-age=0, must-revalidate',
  })
  res.end(req.method === 'HEAD' ? undefined : item.data)
}
let routes, details, traced
export const tracedRoutes = () => (traced ??= traceRoutes())
export function reelAssets(offline, webp, lanes) {
  if (!routes) {
    const result = tracedRoutes()
    if (result.failures.length) throw Error('有场次或台词无法到达 ' + result.failures.join('、'))
    routes = Object.fromEntries([...result.scenes].map(([id, route]) => [id, pathOf(route)]))
    details = {}
    for (const r of script) {
      r.lines.forEach((l, i) => {
        if (l.test) details[r.id + '-' + i] = pathOf(result.spoken.get(l))
      })
      r.choices.forEach((a, i) => {
        if (a.test) details[r.id + '-' + i + 'a'] = pathOf(result.actions.get(a))
      })
    }
  }
  const films = {}
  const shorts = read('encore.json', {})
  const { A01, A01short } = read('selected.json')
  for (const [key, item] of Object.entries({ A01, A01short, ...shorts })) {
    if (item.audioSource !== (key === 'A01' || key === 'A01short' ? 'kling-native' : 'kling-edit') || !item.sha256)
      throw Error('非可灵音轨 ' + key)
    const file = dir + item.file
    if (!existsSync(file)) continue
    const bytes = readFileSync(file)
    const { posterFile, ...info } = item
    if (item.sha256 && digest(bytes) !== item.sha256) throw Error('小剧场校验不符 ' + key)
    const poster = posterFile ? webp('reels/' + posterFile.replace(/\.webp$/, '')) : undefined
    films[key] = { ...info, poster, src: 'data:video/mp4;base64,' + bytes.toString('base64') }
  }
  const planned = {}
  for (const cut of plans) (planned[cut.scene] ??= []).push(cut.id)
  const stills = films.A01
    ? Array.from({ length: films.A01.count }, (_, i) => webp('reels/frames/A01-' + (i + 1)))
    : []
  const sounds = {}
  for (const [key, meta] of Object.entries(read('foley/index.json', {}))) {
    const path = dir + 'foley/' + key + '.mp3'
    const bytes = readFileSync(path)
    if (meta.source !== 'kling-edit' || digest(bytes) !== meta.sha256) throw Error('音效未核对 ' + key)
    sounds[key] = { ...meta, src: 'data:audio/mpeg;base64,' + bytes.toString('base64') }
  }
  return {
    routes,
    details,
    cast: Object.keys(master?.samples ?? {}),
    films,
    planned,
    stills,
    sounds,
    sky: webp('reels/sky'),
    plates:
      lanes ||
      Object.fromEntries(
        ['quay', 'post', 'noodles', 'florist', 'tailor'].map((key) => [key, webp('lanes/' + key)]),
      ),
    lines: [...lines.values()].map(({ id, speaker, text, duration, source, data }) => ({
      id,
      speaker,
      text,
      duration,
      source,
      src: offline ? 'data:audio/mpeg;base64,' + data.toString('base64') : '/reels/voice/' + id + '.mp3',
    })),
  }
}
