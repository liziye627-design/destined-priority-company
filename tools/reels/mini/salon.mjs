import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { wishes } from '../../../src/story.js'
import { cuts, openingCut } from '../../../src/cuts.js'

const context = {
  A01: [
    '从剧场第一章进入，或在主游戏第一次把油纸伞放上留声机。',
    '林夏、陈屿和女同学沿用《差一点》15 秒版的可灵原声，快门声接到阁楼。',
  ],
  A03: [
    '跟着快门声上楼，拍完入职照，再选「替她开门」。',
    '林夏在江边说的那句话又响了一次。阁楼里的三句心里话，写在取相单上。',
  ],
  A05: [
    '接下林夏的委托，把油纸伞放上留声机。片尾可以把唱针退回去，再听一次。',
    '江边两句是当时的原声。四季照片里只有林夏，翻开她的本子，才能看见陈屿。',
  ],
  A13: [
    '替两人洗好照片，选「清晨到车站」。主游戏要带着合照在清晨交片。赶上当晚的船，会看到《十二分钟》。',
    '用可灵的衣料声和风声剪出相纸滑动、车窗轻响与发车的远近。镜头一直留在相纸背面，照片正面保留你们选的构图。',
  ],
  B26a: [
    '第二章等到十点零一分，听过电话里的响声。选「下回问她刚才那声响」，再选「等她寄来描图，再比大小」。',
    '陈屿把手往左挪。耳边响起林夏在江边说过的「陈屿，往左一点。嗯，别动。」',
  ],
  P09a: [
    '在第 0520 号委托里，两人都选今晚寄件，再选「左右各拉半圈，两朵一起开」。只寄一封信不会触发。',
    '这一场没人说话。两声棘轮响，烟花开了，饭团在玻璃上又拍了一下。',
  ],
}

const image = (stem) => 'data:image/webp;base64,' + readFileSync('media/reels/' + stem + '.webp', 'base64')
const data = value => JSON.stringify(value).replaceAll('<', '\\u003c')

function gramophone(dir) {
  const path = 'media/reels/wishes/manifest.json'
  if (!existsSync(path)) return null
  const sheet = JSON.parse(readFileSync(path))
  const source = join(dir, '成片', sheet.film)
  if (!existsSync(source)) return null
  const film = readFileSync(source)
  if (createHash('sha256').update(film).digest('hex') !== sheet.sha256)
    throw Error('心愿合辑与放映表不符，请先重建三封心愿')
  const moments = {
    mirror: '同一场落日，陈屿把林夏拍进四季，林夏把他画在每一页。',
    flower: '小时候，妈妈把花别在阿棠头上。多年以后，书里还夹着另一朵。',
    moon: '末班轮渡靠岸之前，许知在玻璃上认出了那个需要休息的人。',
  }
  const rows = sheet.program.map(({key, name, at, duration}, i) => {
    const wish = wishes[i]
    if (wish.title !== name || wish.seconds !== duration || !moments[key]) throw Error('请核对心愿 ' + name)
    const label = wish.name
    const prologue = cuts[openingCut({id:i})].title
    return {
      id: key, name, at, duration, label, cover: image('wishes/' + key + '-cover'),
      when: '在愿望阁选「' + label + '」。把扭蛋放进留声机，调准唱针、摇满发条后自动放映。',
      sound: moments[key] + '沿用' + wish.from + '的原版旁白。',
      route: [
        '在扭蛋机取出「' + label + '」',
        '任一人把扭蛋送到留声机',
        '初次放入，先看《' + prologue + '》，可跳过',
        '左侧调唱针，指针进入金色区时松手',
        '右侧摇满发条，两人可以换位',
        '看完《' + name + '》，以后按 T 回看',
      ],
    }
  })
  return { rows, film, duration: sheet.duration }
}

export function buildSalon(dir = 'dist/剧场制片') {
  // The master reel contains the burned-in captions. Normal game builds
  // only need the uncaptioned game files and may omit the private exports.
  const sheet = JSON.parse(readFileSync('media/reels/screenings.json'))
  const source = join(dir, '成片', sheet.film)
  if (!existsSync(source)) return false
  const film = readFileSync(source)
  if (createHash('sha256').update(film).digest('hex') !== sheet.sha256)
    throw Error('连映片与放映表不符，请先重建合辑')
  const root = 'media/reels/voices/original/'
  const original = JSON.parse(readFileSync(root + 'index.json'))
  if (sheet.program[0].audioSha256 !== original.audioSha256) throw Error('开场原声已变')
  const cast = Object.entries(original.samples).map(([name, item]) => {
    const audio = readFileSync(root + item.file)
    if (createHash('sha256').update(audio).digest('hex') !== item.sha256) throw Error('请核对原声 ' + name)
    return { name, src: 'data:audio/mpeg;base64,' + audio.toString('base64') }
  })
  const book = JSON.parse(readFileSync(join(dir,'双章剧本.json')))
  if (book.screenings.sha256 !== sheet.sha256) throw Error('请先重新导出剧本和放映表')
  const rows = sheet.program.map(({ id, name, at, duration }) => {
    const [when, sound] = context[id]
    const route = book.scenes.find(x=>x.id===id)?.route
    if (!route) throw Error('缺少剧场路径 ' + id)
    return { id, name, at, duration, when, sound, route: route.split(' → '), cover: image('frames/' + id + '-cover') }
  })
  const extra = gramophone(dir)
  const html = readFileSync('src/reels/salon.html', 'utf8')
    .replace('<!--HERO-->', () => image('sky'))
    .replace('/*CAST*/[]', () => data(cast))
    .replace('/*INDEX*/[]', () => data(rows))
    .replace('/*WISHES*/[]', () => data(extra?.rows ?? []))
    .replace('<!--WISH-REEL-->', () => extra ? 'data:video/mp4;base64,' + extra.film.toString('base64') : '')
    .replace('<!--MOVIE-->', () => 'data:video/mp4;base64,' + film.toString('base64'))
  mkdirSync(dir, { recursive: true })
  const destination = join(dir, '晚风镇·沿江小剧场.html')
  writeFileSync(destination, html)
  console.log(destination, rows.length + (extra?.rows.length ?? 0), '场', sheet.duration + (extra?.duration ?? 0), '秒')
  return true
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url && !buildSalon())
  throw Error('请先合成连映片')
