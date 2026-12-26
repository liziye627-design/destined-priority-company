const lookups = new WeakMap()
export function cueFor(library, speaker, text) {
  if (!speaker || !library?.lines) return
  if (!lookups.has(library))
    lookups.set(library, new Map(library.lines.map((x) => [x.speaker + '\n' + x.text, x])))
  return lookups.get(library).get(speaker + '\n' + text)
}

// Both automatic playback and the index use only reviewed Kling takes.
export function performanceCue(library, speaker, text) {
  const item = cueFor(library, speaker, text)
  if (item?.source === 'kling-native' || item?.source === 'kling-audio') return item
}

// A single clock owns the sound and the picture. Elapsed wall time is only
// used for silent action beats, short reaction holds and failed playback.
export function transport(onEnd, onFrame = () => {}, onFailure = () => {}, onBlocked = () => {}) {
  let active = null,
    paused = false,
    hidden = false,
    muted = false,
    blocked = false
  function stop() {
    const old = active
    active = null
    if (!old?.media) return
    const media = old.media
    media.onended = media.onerror = media.onplaying = media.onseeked = null
    media.pause()
    media.removeAttribute('src')
    media.load()
  }
  function fail(track) {
    if (track !== active || !track.media) return
    const movie = track.movie
    const position = track.clock
    const old = track.media
    track.media = null
    old.onended = old.onerror = old.onplaying = old.onseeked = null
    old.pause()
    old.removeAttribute('src')
    old.load()
    track.clock = 0
    track.length = track.fallback
    onFailure(movie, position)
  }
  function sync() {
    const track = active
    if (!track?.media || track.finished) return
    if (hidden || paused) {
      track.media.pause()
      return
    }
    if (track.media.paused) {
      try {
        const media = track.media
        media.play()?.catch((error) => {
          if (error?.name !== 'AbortError' && track === active && track.media === media && !hidden && !paused)
            fail(track)
        })
      } catch {
        fail(track)
      }
    }
  }
  // A seek still changes the visible frame while paused. Refresh the cue
  // and the handoff position without advancing the scene or restarting audio.
  function videoFrame(track) {
    if (track !== active || !track?.movie || !track.media) return
    const media = track.media
    if (media.seeking || !Number.isFinite(media.currentTime)) return
    track.clock = media.currentTime
    track.idle = 0
    if (!media.ended && track.clock < track.length) track.finished = false
    onFrame(track.clock, track.length, true)
  }
  function load({ source, video, duration, readTime, tail = 0.4 }) {
    stop()
    const media = source && (video || !blocked) ? video || new Audio() : null
    const track = (active = {
      media,
      movie: !!video,
      clock: 0,
      idle: 0,
      finished: false,
      tail: source ? tail : 0,
      length: source ? duration : readTime,
      fallback: readTime,
    })
    if (!media) return
    media.onended = () => {
      if (track !== active || track.media !== media) return
      track.finished = true
      track.length = track.clock = Number.isFinite(media.duration)
        ? media.duration
        : Math.max(track.clock, track.length)
    }
    media.onerror = () => fail(track)
    if (video) media.onseeked = () => videoFrame(track)
    media.preload = 'auto'
    media.muted = muted || blocked
    media.src = source
    sync()
  }
  function tick(dt) {
    const a = active
    if (!a || hidden || paused) return
    if (a.media && !a.finished) {
      const now = a.media.currentTime
      a.idle = now > a.clock + 0.00001 ? 0 : a.idle + dt
      // Some audio devices stall the browser's media clock with the entire
      // file decoded. Keep the picture and captions moving. Only touch this
      // player's elements. Leave the user's system and game settings alone.
      if (a.idle > 2 && a.media.readyState >= 2 && !a.media.muted && !a.media.seeking) {
        blocked = true
        a.idle = 0
        a.media.pause()
        a.media.muted = true
        sync()
        onBlocked()
        return
      }
      if (a.idle > 4) {
        fail(a)
        return
      }
      a.clock = now
      if (Number.isFinite(a.media.duration) && a.media.duration > 0) a.length = a.media.duration
    } else a.clock += dt
    onFrame(a.clock, a.length, a.movie)
    if (active === a && (!a.media || a.finished) && a.clock >= a.length + a.tail) {
      stop()
      onEnd()
    }
  }
  return {
    load,
    tick,
    stop,
    pause(value) {
      paused = value
      sync()
      if (value) videoFrame(active)
    },
    suspend(value) {
      hidden = value
      sync()
    },
    mute(value) {
      muted = value
      if (!value) blocked = false
      if (active?.media) active.media.muted = value
    },
    status() {
      const a = active
      return {
        paused,
        hidden,
        muted,
        blocked,
        playing: !!a?.media && !a.media.paused,
        t: a?.clock || 0,
        length: a?.length || 0,
        movie: !!a?.movie,
        voiced: !!a?.media,
      }
    },
  }
}
export function speakCue(transport, library, who, text) {
  const cue = performanceCue(library, who, text)
  const silentTime = Math.max(1.8, 1.03 + text.length * 0.15)
  transport.load({
    source: cue?.src,
    duration: cue?.duration,
    readTime: silentTime,
    tail: Math.max(0.38, Math.min(0.72, text.length * 0.035)),
  })
  return cue
}
