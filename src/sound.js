import { performanceCue } from './reels/voice.js'

// A single, offline bank of edits of the two Kling recordings. Web Audio
// only decodes and schedules existing clips. Never synthesize a replacement.
let audio, volume, enabled = false, current
const buffers = new Map()
const recent = new Map()
const keys = {
  turn: 'page', ratchet: 'tap', reveal: 'spark', type: 'tap', pencil: 'page',
  door: 'latch', telephone: 'metal', soda: 'spark', serve: 'drop', sew: 'tap',
  boat: 'distant', stamp: 'drop', finishFavor: 'latch', pet: 'spark',
  throw: 'rush', oops: 'step', paper: 'page', stop: 'page', play: 'latch',
  slot: 'latch', snap: 'snap', streetSnap: 'snap', crank: 'tap', step: 'step',
  take: 'latch', catch: 'drop', finish: 'spark', latch: 'latch', effect: 'rush',
  dash: 'rush', highfive: 'latch', water: 'spark', bell: 'metal', pierBell: 'distant',
  duoSeal: 'drop', hotpass: 'spark', petals: 'page', sealWarm: 'breeze',
  breath: 'breeze', confess: 'breeze', duoWarm: 'spark',
}

function build() {
  if (!window.AudioContext) return
  audio = new AudioContext()
  volume = audio.createGain()
  volume.gain.value = .62
  volume.connect(audio.destination)
  for (const [key, item] of Object.entries(window.riverArt?.reels?.sounds || {})) {
    if (item.kind !== 'control' || item.source !== 'kling-edit' || !item.src?.startsWith('data:audio/mpeg;base64,')) continue
    const bytes = Uint8Array.from(atob(item.src.split(',')[1]), c => c.charCodeAt(0))
    buffers.set(key, audio.decodeAudioData(bytes.buffer).catch(() => null))
  }
}

export function wake(value = true) {
  enabled = value
  if (!enabled) hush()
  if (!audio && enabled) {
    try { build() } catch { return }
  }
  if (!audio || !volume) return
  if (enabled && audio.state === 'suspended') audio.resume().catch(() => {})
  volume.gain.setTargetAtTime(enabled ? .62 : 0, audio.currentTime, .018)
}

export function sound(name, data) {
  if (!enabled || !audio || document.hidden || name === 'closeCapsule') return
  const key = name === 'door' && !data ? 'distant' : keys[name] ?? 'tap'
  const buffer = buffers.get(key)
  if (!buffer) return
  const now = audio.currentTime
  if (now - (recent.get(key) ?? -1) < (key === 'tap' ? .035 : .065)) return
  recent.set(key, now)
  const count = name === 'sew' ? 6 : name === 'telephone' ? 4 : 1
  const level = ['type','pencil','step','crank','sew'].includes(name) ? .32 : .85
  const rate = name === 'bell' ? [1,1.12,1.26,1.5,1.68][(data?.note || 0) % 5]
    : name === 'water' ? 1 + .05 * (data?.count || 0) : 1
  buffer.then((decoded) => {
    if (!decoded || !enabled || document.hidden || audio.currentTime - now > .22) return
    const start = audio.currentTime
    for (let i = 0; i < count; i++) {
      const src = audio.createBufferSource()
      const gain = audio.createGain()
      src.buffer = decoded
      src.playbackRate.value = rate
      gain.gain.value = level
      src.connect(gain)
      gain.connect(volume)
      src.onended = () => { src.disconnect(); gain.disconnect() }
      src.start(start + i*.094)
    }
  })
}

export function hush() {
  if (!current) return
  current.pause()
  current.removeAttribute('src')
  current.load()
  current = null
}

export function speak(line, speaker) {
  hush()
  if (!enabled || !line || document.hidden) return
  const clip = performanceCue(window.riverArt?.reels, speaker, line)
  if (!clip?.src) return
  const voice = current = new Audio(clip.src)
  voice.volume = .9
  voice.onended = () => { if (current === voice) current = null }
  voice.play().catch(() => { if (current === voice) hush() })
}
