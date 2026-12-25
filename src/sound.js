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
export function sound(name) {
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
