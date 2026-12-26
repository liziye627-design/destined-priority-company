import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { build } from 'esbuild'

const path = 'dist/剧场制片'
const read = (file) => readFileSync(file, 'utf8')
const parse = (file) => JSON.parse(read(file))
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
const data = (mime, bytes) => 'data:' + mime + ';base64,' + bytes.toString('base64')
const match = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const media = 'media/reels/'
const reader = 'src/reels/'
const backdrop = {
  boat: 'lanes/quay',
  post: 'lanes/post',
  dark: 'lanes/post',
  station: 'intro/desk',
  attic: 'intro/attic',
  winter: 'lanes/noodles',
  breakfast: 'lanes/noodles',
  florist: 'lanes/florist',
  window: 'intro/attic',
  tailor: 'lanes/tailor',
  supper: 'lanes/noodles',
  pier: 'lanes/quay',
  kiosk: 'intro/desk',
  phone: 'lanes/noodles',
}

// Build an independent offline production reader, never loaded by a player
// in the main game. Only include assets when the dry recordings, script,
// timing guides and conformed edit match one another.
export async function buildStudio() {
  const guide = join(path, '试排音轨')
  const { cuts, edit, scenes } = parse(join(path, '双章剧本.json'))
  const book = parse(join(guide, '时码.json'))
  const { A01: film, A01short: brief } = parse(media + 'selected.json')
  const quick = parse(media + 'edit-15.json')
  if (film.audioSource !== 'kling-native' || brief.audioSource !== 'kling-native') throw Error('开场须使用可灵原声')
  if (!match(quick.cues.map((c) => c.slice(2)), film.cues.map((c) => c.slice(2))) ||
      quick.segments.at(-1).until !== quick.fps * 15) throw Error('开场短剪时间轴与长版对白不符')
  const filmBytes = readFileSync(media + film.file)
  const briefBytes = readFileSync(media + brief.file)
  if (digest(filmBytes) !== film.sha256 || digest(briefBytes) !== brief.sha256) throw Error('可灵原片已变')
  const refs = parse(media + 'series_bible.json')
  const metadata = parse(join(path, '可灵录音清单.json')).tasks
  const foley = parse(media + 'foley/index.json')
  const shorts = parse(media + 'encore.json')
  const bg = {}
  const picture = (name) => {
    if (!bg[name]) bg[name] = data('image/webp', readFileSync('media/' + name + '.webp'))
    return name
  }
  const sheets = []
  for (const p of cuts) {
    const g = book.find((q) => q.id === p.id)
    const movie = p.id === 'A01'
    const voices = movie ? film.cues.map((c) => c.slice(0, 4)) : p.lines
    const takes = voices.map(([, , speaker, phrase]) => {
      const r = metadata.find((c) => c.speaker === speaker && c.text === phrase)
      if (!r) throw Error('台词已变 ' + p.id)
      return r.voice
    })
    const tracks = takes.map(t=>t?.source ?? null)
    const hashes = takes.map(t=>t?.sha256 ?? null)
    const native = movie ? film.sha256 : !voices.length ? shorts[p.id]?.sha256 ?? null : null
    if (!g || g.provider !== 'kling' || g.seconds !== p.seconds || !match(g.cues, voices) ||
        !match(g.tracks, tracks) || !match(g.cueHashes, hashes) || g.source !== native ||
        g.effects.some(([,key,hash]) => foley[key]?.sha256 !== hash || foley[key]?.source !== 'kling-edit'))
      throw Error('请重导可灵试排音轨 ' + p.id)
    const file = readFileSync(join(guide, g.file))
    if (digest(file) !== g.sha256) throw Error('试排音轨不匹配 ' + p.id)
    const sc = scenes.find((s) => s.id === p.scene)
    const shots = movie ? edit.segments.map((x) => [x.at / edit.fps, x.until / edit.fps, x.action]) : p.shots
    const spoken = sc.lines.filter((l) => l.clip === p.id && l.type === '对白')
    const conditional = p.id === 'B21-a' ? sc.lines.filter((l) => l.guard) : []
    const short = movie ? {
      second: 15,
      shots: quick.segments.map((x) => [x.at / quick.fps, x.until / quick.fps, x.action]),
      lines: quick.cues.map(([a, b, who, text, i]) => [a, b, who, text, i + 1]),
      src: data('video/mp4', briefBytes),
    } : undefined
    sheets.push({
      id: p.id,
      title: sc.title,
      second: p.seconds,
      ref: p.ref,
      span: p.span,
      status: p.status,
      trigger: p.trigger,
      cut: p.cut,
      axis: p.axis,
      path: sc.route,
      prompt: p.prompt,
      movie,
      short,
      sources: spoken.map((line) => line.voiceSource),
      shots,
      cast: p.cast.map((i) => [refs.characters[i].name, picture('portraits/' + i)]),
      place: sc.address,
      bg: movie ? picture('reels/frames/A01-1') : picture(backdrop[p.place] || 'intro/desk'),
      src: movie ? data('video/mp4', filmBytes) : data('audio/mpeg', file),
      lines: voices.map((x, i) => [...x, spoken[i].n]),
      conditional: conditional.map((x) => [x.guard, x.text]),
    })
  }
  const js = await build({
    entryPoints: [reader + 'studio.js'],
    format: 'iife',
    minify: true,
    bundle: true,
    write: false,
    legalComments: 'none',
    target: 'es2021',
  })
  const value = JSON.stringify({ sheets, bg }).replaceAll('<', '\\u003c')
  const html = read(reader + 'studio.html')
    .replace('<!--STYLE-->', () => '<style>' + read(reader + 'studio.css') + '</style>')
    .replace(
      '<!--PLAYER-->',
      () =>
        '<script>window.rehearsal=' +
        value +
        ';' +
        js.outputFiles[0].text.replaceAll('</script', '<\\/script') +
        '</script>',
    )
  writeFileSync(join(path, '分镜与配音试排.html'), html)
  console.log('分镜与配音试排', sheets.length, '段', (Buffer.byteLength(html) / 1048576).toFixed(2), 'MB')
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await buildStudio()
