// 晚风镇的世界只认游戏事件。模型只能扮演说话者，不能代替玩家接单或改写存档。
export const residents = [
  [
    '陈屿',
    '毕业生 · 胶片摄影',
    '说话有停顿，用镜头和光比喻感情，喜欢林夏',
    '我把最后一格胶片留到了今天。你说，我能不能也站进镜头里？',
    1,
    0,
  ],
  [
    '林夏',
    '插画学生 · 明晨离城',
    '温柔独立，喜欢速写，陈屿不知道你画过他',
    '他拍了我四年。我也画了他四年，只是没给他看过。',
    0,
    0,
  ],
  [
    '阿棠',
    '花店学徒 · 祝岚的女儿',
    '轻快，习惯用花名，想让母亲休息',
    '妈妈知道每个客人喜欢什么花。轮到她自己，怎么就只会说随便呢？',
    3,
    1,
  ],
  [
    '祝岚',
    '裁缝 · 阿棠的母亲',
    '务实温和，会把关心藏在柴米油盐和针脚里',
    '阿棠小时候，把我的顶针当花盆，认真地种了三粒芝麻。',
    2,
    1,
  ],
  [
    '周野',
    '轮渡检票员 · 江边长大',
    '利落开朗，留心晚归的常客，熟悉江面潮汐',
    '有位姑娘总赶末班船。我想总得有一回，让船等一等她。',
    5,
    2,
  ],
  [
    '许知',
    '夜班编辑 · 最后一班船',
    '疲倦而有幽默感，正在学着允许自己休息',
    '稿子里的每个人我都替他们想好了结局。自己的今晚，还空着一行呢。',
    4,
    2,
  ],
].map(([name, job, voice, line, friend, wish], i) => ({ i, name, job, voice, line, friend, wish }))
export const recipients = [1, 3, 5]
export const shops = [
  {
    key: 'florist',
    title: '花信铺',
    x: -5.66,
    z: -2.82,
    ax: -5.54,
    az: -1.58,
    r: 1.8,
    tip: '山茶开了。阿棠想给妈妈留一枝。',
  },
  {
    key: 'pier',
    title: '渡口',
    x: 0,
    z: -2.84,
    ax: 0,
    az: -1.53,
    r: 1.84,
    tip: '末班轮渡一开，来不及送出的信会搭明早的第一班船。',
  },
  {
    key: 'post',
    title: '拾光照相馆',
    x: 5.64,
    z: -2.82,
    ax: 5.6,
    az: -1.44,
    r: 1.84,
    tip: '柜台上留着一卷空白胶片。陈屿还欠自己一张合照。',
  },
  { key: 'home', title: '返回愿望阁', x: 0, z: 4.87, ax: 0, az: 4.63, r: 1.29 },
]
export const favors = [
  [
    '最后一格',
    '空白胶片',
    2,
    1,
    '帮我拿一卷胶片给林夏吧。这次，换她按快门。',
    '两个人都入镜了。我用的，是他一直舍不得用的那格胶片。',
  ],
  [
    '雨停以前',
    '压花书签',
    0,
    0,
    '能把那枚夹着樱花的书签捎给陈屿吗？背面是我第一次画他。',
    '书签上那个低头装胶卷的人是我。原来那年春天她就看见我了。',
  ],
  [
    '从来没送过',
    '白山茶',
    0,
    3,
    '店里最里面的那一枝，请替我送给妈妈。别让她再拿去卖了。',
    '我把花别在了衣领上。这还是女儿第一次送我花。',
  ],
  [
    '小小花盆',
    '旧合影',
    2,
    2,
    '照相馆洗好了女儿三岁那年的照片，能帮我拿给她吗？',
    '天哪，那只小顶针花盆还在！我想把这张挂在店门口。',
  ],
  [
    '船也会等人',
    '返程票',
    1,
    5,
    '有张不印日期的返程票，取了替我捎给许知。让她慢点儿走。',
    '原来偶尔晚一点到，也会有人替我留个位子。',
  ],
  [
    '空白的一行',
    '小雏菊',
    0,
    4,
    '我订了一朵小雏菊送给周野。每次赶船，他都会帮我留灯。',
    '今天船舱里有花了。明天，我想早一点打开那盏灯。',
  ],
].map(([title, item, source, to, ask, end], i) => ({ title, item, source, to, ask, end, i }))
const behavior = [
  ['在调相机', '在河边等光', '去找林夏'],
  ['在画桥', '去看山茶', '去找陈屿'],
  ['在理花束', '送花去江边', '去找妈妈'],
  ['在等冲印', '在看江水', '去找阿棠'],
  ['在检票', '去取晚报', '给许知留灯'],
  ['刚下班', '沿江散步', '去找周野'],
]
const places = [
  [
    [3.85, -1.28],
    [2.69, 1.98],
    [2.53, 0.01],
  ],
  [
    [1.05, 0.3],
    [-2.61, 1.92],
    [4.06, 0.05],
  ],
  [
    [-4.45, -1.16],
    [-1.75, -0.98],
    [-4.6, 0.18],
  ],
  [
    [5.42, 2.84],
    [-5.6, 2.72],
    [-3.03, 0.23],
  ],
  [
    [-0.83, -1.27],
    [5.37, 0.45],
    [-0.89, 2.15],
  ],
  [
    [-2.93, 3.28],
    [3.51, 3.34],
    [0.9, 2.18],
  ],
]
export const streetInside = (x, z) => Math.abs(x) <= 6.77 && z >= -1.85 && z <= 4.99
export function makeTown(past = {}, letters = []) {
  const world = {
    elapsed: 0,
    beat: 0,
    news: '街灯亮了，最后一班船还在江上。',
    since: 0,
    favor: null,
    done: [],
    people: residents.map((r, i) => {
      const [x, z] = places[i][0],
        prev = past?.[i] || {}
      return {
        ...r,
        key: 'npc' + i,
        title: r.name,
        x,
        z,
        ax: x,
        az: z + 0.8,
        r: 1.56,
        plan: 0,
        target: [x, z],
        walk: 0,
        angle: 0,
        intent: behavior[i][0],
        met: -1,
        meetings: 0,
        trust: Math.max(0, Math.min(9, Number(prev.trust) || 0)),
        mem: Array.isArray(prev.mem) ? prev.mem.filter((m) => typeof m === 'string').slice(-5) : [],
        completed: letters.filter((l) => l.id === r.wish).length,
      }
    }),
  }
  return world
}
export const journal = (w) => w.people.map(({ trust, mem }) => ({ trust, mem }))
function remember(n, detail, bond = 0) {
  if (n.mem.at(-1) !== detail) n.mem.push(detail)
  if (n.mem.length > 5) n.mem.shift()
  n.trust = Math.min(9, n.trust + bond)
}
export function observe(s, what, who = s.id) {
  for (const n of s.world.people) if (n.wish === who) remember(n, what)
}
export function walkTown(s, dt) {
  const w = s.world
  w.elapsed += dt
  const beat = Math.floor(w.elapsed / 13)
  const meeting = (n) => s.id === n.wish && s.effects.length > 0
  if (w.beat !== beat || w.replan) {
    w.beat = beat
    w.replan = false
    for (const n of w.people) {
      const f = w.favor
      const routine = (beat + Math.floor(n.i / 2)) % 4
      const involved = !!f && [f.i, f.to].includes(n.i)
      const waiting = s.id === n.wish && s.remaining < 25
      // Daily rhythm, promises, a new event in the workshop and friends compete for attention.
      const score = [
        1 + (routine === 0 ? 4 : 0) + (waiting && n.i === 4 ? 8 : 0),
        1 + (routine === 1 ? 4 : 0) + (n.mem.at(-1)?.includes('雨') && routine === 1 ? 2 : 0),
        (routine >= 2 ? 5 : 0) +
          n.trust * 0.22 +
          (meeting(n) ? 7 : 0) +
          (involved ? 6 : 0) +
          (waiting ? 4 : 0),
      ]
      n.plan = score.indexOf(Math.max(...score))
      n.intent = behavior[n.i][n.plan]
      n.target = places[n.i][n.plan]
    }
  }
  for (const n of w.people) {
    if (
      s.zone === 'town' &&
      s.players.some((p) => p.pending === n || Math.hypot(p.x - n.x, p.z - n.z) < 1.04)
    ) {
      n.walk = 0
      continue
    }
    const dx = n.target[0] - n.x,
      dz = n.target[1] - n.z,
      dist = Math.hypot(dx, dz)
    const amount = Math.min(dist, dt * (0.93 + n.i * 0.033))
    n.walk = dist > 0.02 ? 1 : 0
    if (n.walk) {
      n.x += (amount * dx) / dist
      n.z += (amount * dz) / dist
      n.angle = Math.atan2(dx, dz)
    } else n.angle *= Math.max(0, 1 - dt * 5)
    n.ax = n.x
    n.az = n.z > 2.9 ? n.z - 1.26 : n.z + 1.26
    const b = w.people[n.friend]
    if (
      n.i < b.i &&
      n.plan === 2 &&
      b.plan === 2 &&
      n.met !== beat &&
      Math.hypot(n.x - b.x, n.z - b.z) < 2.14
    ) {
      n.met = b.met = beat
      const story = [
        ['林夏把画册翻到空白的一页，陈屿按下了快门。', '陈屿把相机架在了栏杆上，给两个人留了位置。'],
        ['祝岚替阿棠补好了围裙口袋。', '阿棠悄悄把山茶别在妈妈的衣领上。'],
        ['周野向许知招手，让她慢慢走。', '许知在岸边停了下来，和周野看完一整艘船的灯。'],
      ][n.wish][+(meeting(n) || n.trust >= 2)]
      w.news = story
      w.since = w.elapsed
      for (const a of [n, b]) {
        a.meetings++
        remember(a, story, a.meetings === 1 ? 1 : 0)
      }
    }
  }
}
// Keep the walkable apron in front of the shops free, even when a conversation
// brings a pair and two interns to the same point.
export function clearStreet(s) {
  const w = s.world
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
  for (let iter = 0; iter < 3; iter++)
    for (const n of w.people) {
      if (s.players.some((p) => p.pending === n)) continue
      for (const b of [...w.people, ...s.players]) {
        if (b === n) continue
        const npc = b.key?.startsWith('npc')
        const radius = npc ? 1.06 : 1.24
        const dx = n.x - b.x,
          dz = n.z - b.z
        const d = Math.hypot(dx, dz)
        if (d >= radius) continue
        const amount = (radius - d) * (npc ? 0.5 : 1)
        n.x += amount * (d > 0.001 ? dx / d : 1)
        n.z += amount * (d > 0.001 ? dz / d : 0)
        n.x = clamp(n.x, -6.42, 6.42)
        n.z = clamp(n.z, -1.75, 4.27)
      }
      n.ax = n.x
      n.az = n.z > 2.9 ? n.z - 1.26 : n.z + 1.26
    }
}
export function conversation(s, n, p) {
  const w = s.world,
    active = w.favor,
    req = favors[n.i],
    canGive = p.held === 7 && active?.to === n.i,
    canFinish = p.held === 6 && recipients[s.id] === n.i
  const choices = []
  if (
    s.phase === 'pick' &&
    [0, 2, 5].includes(n.i) &&
    p.held === null &&
    !s.players.some((q) => q.held === n.wish) &&
    !s.pass
  )
    choices.push(['collect', '接下心愿 · 带「' + ['油纸伞', '白山茶', '月亮'][n.wish] + '」回阁楼'])
  if (canFinish) choices.push(['deliver', '把盖好印的信亲手交给' + n.name])
  if (canGive) choices.push(['give', '递上' + active.item + ' · ' + residents[active.i].name + '托我来的'])
  if (!active && !w.done.includes(n.i)) choices.push(['accept', '帮忙 · ' + req.title])
  if (active?.i === n.i) choices.push(['cancel', '把差事交还给' + n.name])
  choices.push(['ask', '最近有什么惦记的事？'], ['stay', '陪你站一会儿'])
  const same = s.id === n.wish
  const line = canFinish
    ? [
        '他有话留给我吗？我本来以为，只能在画里跟他道别。',
        '信是阿棠写的吗？她从小就把心事藏在纸里。',
        '是给我的？真难得，今晚还有人想起我。',
      ][s.id]
    : canGive
      ? '给我的？上面还留着一点雨水。'
      : active?.i === n.i
        ? req.ask
        : n.completed
          ? '上回那封信，我还好好留着。' + (n.mem.at(-1) || n.line)
          : same && s.effects.length && n.mem.length
            ? n.mem.at(-1) + ' ' + n.line
            : n.line
  return { n, choices: choices.slice(0, 4), line, topic: req.title }
}
export function respond(s, n, cmd) {
  const w = s.world,
    f = w.favor
  let line
  if (cmd === 'collect') {
    line = [
      '替我把这块伞牌带回去吧。她明天就走了，我还想再陪她五分钟。',
      '替我带上这块花牌吧。我想让妈妈也收一次花。',
      '替我把这枚月亮交给留声机吧。我想听听自己的声音。',
    ][n.wish]
    remember(n, '我亲手把愿望牌交给了实习生。', 1)
  } else if (cmd === 'accept' && !f && !w.done.includes(n.i)) {
    w.favor = favors[n.i]
    line = w.favor.ask
    remember(n, '实习生答应帮我送' + w.favor.item + '。', 1)
  } else if (cmd === 'give' && f && f.to === n.i) {
    line = f.end
    remember(n, line, 2)
    remember(w.people[f.i], n.name + '已经收到我托人捎去的' + f.item + '。', 1)
    w.done.push(f.i)
    w.favor = null
    if (s.remaining > 0) s.remaining += 15
  } else if (cmd === 'cancel' && f?.i === n.i) {
    w.favor = null
    line = '没关系，我自己送去。路滑，你们也慢一点走。'
    remember(n, '这次我会亲自送。')
  } else if (cmd === 'stay') {
    line = [
      '你站在这儿，我就敢把相机放下了。',
      '那就别动。我给你也画一张。',
      '好呀，你看这朵花，刚才还是合着的。',
      '好。别淋着，往屋檐底下靠靠。',
      '陪我听听汽笛吧。江对面还会回一声。',
      '我好久没有这样，什么也不做了。',
    ][n.i]
    remember(n, '实习生陪我在江边静静站了一会儿。', 1)
  } else line = n.mem.at(-1) || favors[n.i].ask
  w.replan = true
  return line
}
export function directions(s) {
  const w = s.world,
    f = w.favor
  if (s.players.some((p) => p.held === 6))
    return '把信交给' + residents[recipients[s.id]].name + '，或回阁楼寄出'
  if (f)
    return s.players.some((p) => p.held === 7) || s.pass?.a === 7 || s.pass?.b === 7
      ? '把' + f.item + '送给' + residents[f.to].name
      : '去' + shops[f.source].title + '取' + f.item + '，送给' + residents[f.to].name
  if (s.players.some((p) => p.held !== null && p.held < 4)) return '带木牌回阁楼，放入留声机'
  return '点居民聊聊，接一件顺路的小事'
}
