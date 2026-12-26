// Procedural room noises, no network or music files.
let audio, volume, hiss, noise
function build() {
  if (!window.AudioContext) return
  audio = new AudioContext()
  volume = audio.createGain()
  volume.gain.value = 0.48
  volume.connect(audio.destination)
  noise = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate)
  const channel = noise.getChannelData(0)
  for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1
  const src = audio.createBufferSource(),
    filter = audio.createBiquadFilter()
  src.buffer = noise
  src.loop = true
  filter.type = 'lowpass'
  filter.frequency.value = 1620
  hiss = audio.createGain()
  hiss.gain.value = 0.096
  src.connect(filter)
  filter.connect(hiss)
  hiss.connect(volume)
  src.start()
}
export function wake(enabled = true) {
  if (!audio && enabled)
    try {
      build()
    } catch {
      return
    }
  if (!audio) return
  if (audio.state === 'suspended') audio.resume().catch(() => {})
  volume.gain.setTargetAtTime(enabled ? 0.48 : 0, audio.currentTime, 0.045)
}
export function sound(name, data) {
  if (!audio) return
  function hit(freq, duration = 0.16, power = 0.19, detune = 1, wait = 0, kind = 'sine') {
    const src = kind === 'noise' ? audio.createBufferSource() : audio.createOscillator()
    const env = audio.createGain(),
      t = audio.currentTime + wait
    if (kind === 'noise') {
      src.buffer = noise
      const filter = audio.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = freq
      src.connect(filter)
      filter.connect(env)
    } else {
      src.type = kind
      src.frequency.setValueAtTime(freq, t)
      src.frequency.exponentialRampToValueAtTime(freq * detune, t + duration)
      src.connect(env)
    }
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(power, t + 0.012)
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    env.connect(volume)
    src.start(t)
    src.stop(t + duration + 0.05)
  }
  if (name === 'type') {
    hit(2060, 0.041, 0.086, 1, 0, 'noise')
    hit(189, 0.045, 0.052, 0.76, 0.01, 'triangle')
  } else if (name === 'pencil') {
    hit(3350, 0.038, 0.038, 1, 0, 'noise')
    hit(1620, 0.03, 0.024, 1.06, 0.008, 'noise')
  } else if (name === 'door' && data) {
    // Latch and the two sides of a small brass shop bell.
    hit(172, 0.094, 0.17, 0.66, 0, 'triangle')
    hit(1710, 0.64, 0.078, 0.998, 0.07)
    hit(2296, 0.38, 0.042, 0.994, 0.1)
    hit(1693, 0.68, 0.051, 1, 0.22)
  } else if (name === 'telephone') {
    for (let i = 0; i < 5; i++) {
      hit(1132, 0.105, 0.092, 1, i * 0.05)
      hit(1580, 0.08, 0.058, 1, i * 0.05 + 0.025)
    }
    hit(470, 0.113, 0.26, 0.75, 0.31, 'noise')
  } else if (name === 'soda') {
    hit(143, 0.17, 0.16, 0.62, 0, 'triangle')
    hit(1336, 0.43, 0.12, 0.95, 0.14)
    hit(2028, 0.27, 0.06, 1, 0.19)
    hit(4276, 0.58, 0.17, 1, 0.26, 'noise')
  } else if (name === 'serve') {
    hit(824, 0.45, 0.115, 1, 0, 'noise')
    hit(345, 0.18, 0.12, 0.74, 0.24, 'triangle')
    hit(1243, 0.26, 0.054, 1, 0.25)
  } else if (name === 'sew') {
    for (let i = 0; i < 12; i++) {
      const t = i * 0.09 + 0.004 * (i - 5) ** 2
      hit(185, 0.065, 0.12, 0.81, t, 'triangle')
      hit(2910, 0.053, 0.13, 1, t + 0.032, 'noise')
    }
  } else if (name === 'boat' || name === 'door') {
    hit(131, 1.34, 0.18, 0.947, 0, 'triangle')
    hit(184, 0.98, 0.109, 0.95, 0.32, 'sine')
  } else if (name === 'stamp' || name === 'finishFavor') {
    hit(138, 0.22, 0.37, 0.42, 0, 'triangle')
    hit(1350, 0.103, 0.3, 1, 0, 'noise')
  } else if (name === 'pet') {
    hit(429, 0.36, 0.17, 1.7, 0, 'triangle')
    hit(794, 0.34, 0.09, 0.53, 0.17)
  } else if (name === 'throw') hit(841, 0.44, 0.44, 1, 0, 'noise')
  else if (name === 'oops') hit(302, 0.26, 0.26, 0.29, 0, 'triangle')
  else if (name === 'paper' || name === 'stop') hit(2038, 0.39, 0.31, 1, 0, 'noise')
  else if (name === 'play' || name === 'slot' || name === 'snap') {
    hit(4428, 0.15, 0.42, 1, 0, 'noise')
    hit(316, 0.093, 0.42, 0.46, 0.093, 'triangle')
  } else if (['crank', 'step'].includes(name)) hit(168, 0.081, 0.121, 0.71, 0, 'triangle')
  else if (name === 'take' || name === 'catch') {
    hit(628, 0.109, 0.31, 0.67)
    hit(247, 0.203, 0.29, 0.95, 0.038, 'triangle')
  } else if (name === 'finish' || name === 'latch' || name === 'effect') {
    hit(1181, 0.78, 0.112)
    hit(2383, 0.37, 0.047)
    hit(418, 0.162, 0.17)
  } else if (name === 'dash') {
    hit(640, 0.14, 0.17, 1.75, 0, 'noise')
    hit(340, 0.11, 0.12, 1.5, 0, 'triangle')
  } else if (name === 'highfive') {
    hit(1620, 0.075, 0.28, 1, 0, 'noise')
    hit(523.25, 0.24, 0.14, 1, 0.02)
    hit(659.25, 0.26, 0.14, 1, 0.08)
    hit(783.99, 0.34, 0.16, 1, 0.14)
  } else if (name === 'water') {
    const c = data?.count || 0
    hit(1260, 0.13, 0.13, 1.5, 0, 'noise')
    hit(460 + c * 95, 0.16, 0.13, 1.35, 0.02)
    hit(620 + c * 110, 0.2, 0.12, 1.25, 0.09)
  } else if (name === 'bell') {
    const notes = [523.25, 587.33, 659.25, 783.99, 880]
    const f = notes[(data?.note || 0) % notes.length]
    hit(f, 0.56, 0.17, 1, 0)
    hit(f * 2, 0.34, 0.065, 1, 0.01)
  } else if (name === 'pierBell') {
    hit(392, 0.92, 0.2, 0.99, 0)
    hit(784, 0.54, 0.08, 1, 0.02)
    hit(146, 0.95, 0.14, 0.96, 0.28, 'triangle')
  } else if (name === 'duoSeal') {
    hit(138, 0.22, 0.36, 0.42, 0, 'triangle')
    hit(523.25, 0.32, 0.13, 1, 0.05)
    hit(659.25, 0.34, 0.13, 1, 0.12)
    hit(783.99, 0.42, 0.15, 1, 0.19)
    hit(1046.5, 0.52, 0.14, 1, 0.26)
  } else if (name === 'hotpass') {
    hit(659.25, 0.22, 0.14, 1.22, 0)
    hit(987.77, 0.3, 0.15, 1.05, 0.08)
  } else if (name === 'petals') {
    hit(1780, 0.26, 0.12, 1, 0, 'noise')
    hit(880, 0.38, 0.11, 1, 0.04)
    hit(1174.66, 0.44, 0.09, 1, 0.12)
  } else if (name === 'streetSnap') {
    hit(4428, 0.14, 0.38, 1, 0, 'noise')
    hit(316, 0.09, 0.34, 0.46, 0.08, 'triangle')
  } else hit(440, 0.112, 0.162, 0.7)
}

// Only local Mandarin system voices. Printed dialogue always remains available.
let voices = []
const synth = window.speechSynthesis
function refreshVoices() {
  voices = (synth?.getVoices() || []).filter((v) => v.localService && /^zh[-_](CN|Hans)/i.test(v.lang))
}
synth?.addEventListener?.('voiceschanged', refreshVoices)
refreshVoices()
export function hush() {
  synth?.cancel()
}
export function speak(line, style) {
  if (!voices.length || !line || document.hidden) return
  const prefer = [/Eddy|Rocko|Reed/i, /Flo|Sandy|Shelley/i, /Grandma|婷婷|Tingting/i, /Tingting|婷婷|Meijia/i]
  const utterance = new SpeechSynthesisUtterance(line)
  utterance.voice = voices.find((v) => prefer[style].test(v.name)) || voices[0]
  utterance.lang = utterance.voice.lang
  utterance.volume = 0.8
  utterance.rate = [0.92, 1.02, 0.91, 0.95][style]
  utterance.pitch = [0.94, 1.07, 0.99, 1.03][style]
  hush()
  synth.speak(utterance)
}
