// Silent establishing shots cut from the in-engine tour. The game's clock
// owns the edit. Missing, blocked or slow video never holds a scene open.
export function townShot(video, name, manual) {
  const src = window.riverArt.shots?.[name]
  if (!src) return
  video.muted = true
  video.playsInline = true
  let clock = 0, done = false
  const seek = () => {
    if (!video.duration || done) return
    const time = Math.min(clock, Math.max(0, video.duration - 0.05))
    if (Math.abs(video.currentTime - time) > 0.08) video.currentTime = time
  }
  const play = () => {
    if (done || document.hidden) return
    if (!manual) video.play().catch(() => {})
  }
  video.onloadedmetadata = seek
  if (manual) video.onseeked = seek
  video.onloadeddata = () => video.classList.add('ready')
  video.onerror = () => video.classList.remove('ready')
  video.src = src
  play()
  return {
    tick(time) {
      clock = time
      if (manual && !video.seeking) seek()
    },
    restart() {
      clock = 0
      seek()
      play()
    },
    suspend(hidden) {
      if (hidden) video.pause()
      else play()
    },
    close() {
      done = true
      video.onloadeddata = video.onloadedmetadata = video.onseeked = video.onerror = null
      video.pause()
      video.removeAttribute('src')
      video.load()
    },
  }
}
