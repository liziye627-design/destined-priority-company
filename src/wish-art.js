// Keep the gramophone, the preview on the back wall, the unlocked album and
// video-free playback in one art set. Decode strips only when actually used.
const library = globalThis.window?.riverArt
const art = library?.wishArt
const cache = new Map()
function image(src) {
  if (!src) return
  if (!cache.has(src)) {
    const img = new Image()
    img.src = src
    cache.set(src, img)
  }
  return cache.get(src)
}
const ready = img => !!img?.naturalWidth && img.complete
const decoded = src => {
  const img = image(src)
  return ready(img) ? img : null
}
const cover = id => art?.films[id]?.cover || library?.cg?.['pair' + id] || library?.cover
// Small posters are inexpensive. Leave the full contact sheets on demand.
if (typeof Image !== 'undefined') art?.films?.forEach(film => image(film.cover))
export function warmWish(id) {
  image(art?.films[id]?.strip)
}
export function wishFrame(c, t, id) {
  const { width, height } = c.canvas
  const strip = decoded(art?.films[id]?.strip)
  // Each plate is the corresponding half-second of the same final edit.
  if (strip) {
    const w = strip.naturalWidth / 4, h = w * 9 / 16
    const count = Math.round(strip.naturalHeight / h) * 4
    const i = Math.max(0, Math.min(Math.floor(t * 2), count - 1))
    c.drawImage(strip, (i % 4) * w, Math.floor(i / 4) * h, w, h, 0, 0, width, height)
    return
  }
  const still = decoded(cover(id)) || decoded(library?.cover)
  if (still) c.drawImage(still, 0, 0, width, height)
  else {
    const sky = c.createLinearGradient(0, 0, 0, height)
    sky.addColorStop(0, '#233564')
    sky.addColorStop(.56, '#bd8b97')
    sky.addColorStop(1, '#484b79')
    c.fillStyle = sky
    c.fillRect(0, 0, width, height)
  }
}
export function printPortrait(c, kind) {
  const scene = image(art?.still || library?.cg?.pair0)
  const cat = kind === 'cat' ? image(art?.kitten) : null
  function draw() {
    if (!ready(scene)) return
    const { width, height } = c.canvas
    c.drawImage(scene, 0, 0, width, height)
    if (ready(cat)) c.drawImage(cat, width * .71, height * .57, width * .255, width * .255)
    if (kind === 'glass') {
      c.fillStyle = '#20466938'
      c.fillRect(0, 0, 1120, 630)
      c.fillStyle = '#fffaed3b'
      c.fill(new Path2D('M223 0H305L81 630H0Z M355 0H384L162 630H128Z M960 0H1024L800 630H736Z'))
      c.fillStyle = '#58382f'
      for (const x of [100, 1010]) c.fillRect(x, 0, 22, 630)
      c.fillRect(0, 40, 1120, 16)
    }
  }
  for (const piece of [scene, cat])
    if (piece && !ready(piece)) piece.addEventListener('load', draw, { once: true })
  draw()
}

export function stageImage(id, ending, active) {
  if (!art) return
  if (active) return decoded(art.river)
  const src = id === 0 && ending ? art.still : id === 2 && ending ? library.cg?.pair2 : cover(id)
  return decoded(src)
}
export function stageActor(c, id, x, bottom, scale, t, pose) {
  const portrait = decoded(library?.stickers?.[id])
  const strength = Math.abs(scale)
  const direction = Math.sign(scale)
  const y = Math.round(bottom + 58 + 2.8 * Math.sin(2.35 * t + id))
  if (portrait) {
    const h = Math.round(371 * strength), w = h * portrait.naturalWidth / portrait.naturalHeight
    c.save()
    c.translate(x, y)
    c.scale(direction * (id % 2 ? -1 : 1), 1)
    c.drawImage(portrait, -w / 2, -h, w, h)
    c.restore()
  }
  if (pose === 'shade') return { x: x + direction * 68, y: y - 194 * strength }
}
