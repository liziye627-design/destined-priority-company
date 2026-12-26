import { registry, script, titles } from './story.js'
import { places } from './scene.js'

export const prints = {
  none: '无毕业照',
  posed: '正面合照',
  gaze: '第四拍对望',
  cat: '饭团的尾巴',
  glass: '玻璃里的倒影',
  hand: '连小指一起洗出',
  cut: '拍到小指，首印裁掉',
}
const flags = {
  flowerPaper: '收下花铺余纸',
  missed: '按空过一格',
  coin: '在手帐折过角',
  rainLine: '水线和手指同框',
  hasPrevious: '有两张以上底片',
  hasGift: '已交过街坊的委托',
  rain: '当晚有雨',
  late: '清晨交付',
  handle: '手推车加了把手',
  fish: '保留了雾里的鱼尾',
  bowl: '在雾里画完半只碗',
  box: '决定用饭盒打包',
  apron: '用围裙接过瓶子',
  cloth: '收到白布边',
  ticket: '收到票夹',
  joined: '两人都到了窗前',
  paperLamp: '拓片做成灯片',
  photo: '交过合照',
  lent: '借出的车还没还',
  lastFlower: '留了一枚烟花',
  yarn: '滚过线团',
  tea: '替老板收过桌',
  reprint: '已经重印',
  clip: '借了长尾夹',
  stable: '桌子已垫稳',
  corner: '问过想坐哪儿',
  recorded: '陈屿自己按下红键',
  asked: '问过谁还坐这桌',
  clipUsed: '长尾夹垫过桌脚',
  heldMeal: '托桌到对方吃完',
  display: '两位作者同意展示活动页',
  assist: '店主代拍',
}
const describe = {
  frames: { 2: '已经拍过两格', 3: '已拍满三格' },
  badge: { sleeve: '入职照留了袖子', shoe: '入职照留了鞋', tip: '入职照留了帽尖', thread: '入职照只有红线' },
  old: Object.fromEntries(Object.entries(prints).map(([k, v]) => [k, '旧相袋 · ' + v])),
  negative: { ...prints, hand: '底片上确实有手' },
  print: prints,
  first: ['红帽先寄', '蓝帽先寄'],
  soda: { red: '汽水在红帽格', blue: '汽水在蓝帽格', none: '冰格空着' },
  mirror: { river: '铜镜照江面', cat: '铜镜照饭团', face: '铜镜照窗边的人' },
  visitor: { photo: '陈屿来帮忙', cloth: '母女来帮忙', ticket: '渡口搭档来帮忙' },
  heat: { early: '先吃了', same: '一起吃', late: '等凉了才吃' },
  noise: { ferry: '录下船笛', fan: '录下风扇', counter: '录下柜台' },
  stool: { seen: '拉开过纸幕', heard: '只听到咔哒声' },
  keepsake: { book: '装好小书', breakfast: '一起过早', tape: '录好磁带' },
  sleeve: { meal: '筷套写托桌', chairs: '筷套画椅子', none: '没有暂存的筷套' },
  self: { later: '照片留到下次开门', now: '把帽尖照夹在工牌上' },
  pending: { B18: '约好吃早餐', B19: '约好录声音', B20: '约好装订小书' },
}
const picked = {}
const negativeFlags = {
  flowerPaper: '没收下花铺余纸',
  box: '没有用饭盒打包',
  joined: '两个人没有一起到窗前',
  paperLamp: '没有把拓片做成灯片',
  asked: '没问过谁还坐这桌',
  coin: '手帐还没折角',
}
for (const row of script)
  for (const action of row.choices)
    for (const [key, value] of Object.entries(action.set || {}))
      if (!picked[key + value]) picked[key + value] = action.label
export function condition(test) {
  return Object.entries(test || {})
    .map(([k, arg]) => {
      const values = [arg].flat()
      const descriptions = values
        .map((val) => {
          if (k === 'sent') return '已寄出 ' + val + '「' + registry.get(val).title + '」'
          if (k === 'late') return val ? '赶不上当晚交付' : '当晚交付'
          if (k === 'reprint' && !val) return '还未重印'
          if (k === 'recorded' && !val) return '没录人声'
          if (k === 'display' && !val) return '私页不展示'
          if (k === 'stable' && !val) return '桌子未垫稳'
          if (val === false && negativeFlags[k]) return negativeFlags[k]
          if (typeof val === 'boolean') return (val ? '' : '未满足「') + (flags[k] || k) + (val ? '' : '」')
          return describe[k]?.[val] || picked[k + val] || String(val)
        })
        .join(' 或 ')
      return values.length > 1 && Object.keys(test).length > 1 ? '（' + descriptions + '）' : descriptions
    })
    .join(' 且 ')
}
export const heading = (row) =>
  (row.chapter === 1 ? '第一章' : '第二章') +
  ' · ' +
  titles[row.id[0]] +
  ' / 第 ' +
  row.page +
  ' 页 · ' +
  places[row.place]
export const ownerName = (owner) => ['红帽', '蓝帽'][owner] || ''
export function pathOf(route) {
  const menu = {
    A01: '第一章',
    B01: '第二章',
    F01: '白山茶',
    M01: '渡口的灯',
    P01: '第 0520 号',
    S01: '给自己',
    T01: '沿江散步',
    B23: '打烊饭',
    R01: '次日回礼',
  }
  return [
    menu[route.entry] +
      ' ' +
      route.entry +
      (route.mode.late ? '（清晨交片）' : route.mode.rain ? '（有雨）' : ''),
    ...route.path.map((step) => step.action),
  ].join(' → ')
}
export function optionGuard(row, i) {
  if (!row.duet) return condition(row.choices[i].test)
  return i < 6 ? '两边都已夹好，自己拍摄' : '两边都已夹好'
}
export const incoming = Object.fromEntries(script.map((x) => [x.id, []]))
for (const row of script)
  for (const [i, a] of row.choices.entries()) {
    if (incoming[a.to])
      incoming[a.to].push({ from: row.id, label: a.label, owner: a.owner, guard: optionGuard(row, i) })
  }
