import { canShare, isRaining, rainPlan } from './rain.js'
import {
  address,
  placeByKey,
  shops,
  streetInside,
  streetClamp,
  streetPath,
  shopInside,
  shopRooms,
  isPaintedDistrict,
} from './district.js'

export { shops, streetInside }

export const ROOM_NAMES = {
  quay: '江岸渡口',
  noodles: '晚风面馆',
  florist: '花信铺',
  post: '拾光照相馆',
  tailor: '祝岚裁缝铺',
}
export function roomLabel(room) {
  return ROOM_NAMES[room || 'quay'] || '江岸渡口'
}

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
// Persona-driven multi-room life schedules for both the expansive 3D Ghibli town
// and the compact legacy painted plate build.
const paintedSchedules = [
  // 0 陈屿
  [
    { room: 'post', pos: [-1.08, -0.35], intent: '在暗房擦镜头核对底片', face: 0.26 },
    { room: null, pos: [4.75, 0.52], intent: '在江岸测桥灯光线', face: -0.22 },
    { room: 'post', pos: [-0.88, -0.05], intent: '在照相馆等林夏看双人椅', face: 0.72 },
  ],
  // 1 林夏
  [
    { room: null, pos: [2.48, -0.42], intent: '在江岸栏杆边速写大桥', face: -0.25 },
    { room: 'florist', pos: [-0.85, 0.32], intent: '去花信铺挑压花书签', face: 0.28 },
    { room: 'post', pos: [0.98, 0.18], intent: '去照相馆偷偷看那两把椅子', face: -0.72 },
  ],
  // 2 阿棠
  [
    { room: 'florist', pos: [1.12, -0.35], intent: '照看最里头的白山茶', face: -0.24 },
    { room: null, pos: [-4.95, 1.56], intent: '抱花束在江口迎晚风', face: 0.18 },
    { room: 'tailor', pos: [0.85, 0.25], intent: '溜进裁缝铺催妈妈早收摊', face: -0.72 },
  ],
  // 3 祝岚
  [
    { room: 'tailor', pos: [-0.95, -0.45], intent: '给阿棠加固围裙兜', face: 0.26 },
    { room: 'post', pos: [0.98, 0.25], intent: '去照相馆问三岁旧合影', face: -0.26 },
    { room: 'tailor', pos: [-0.95, -0.25], intent: '在裁缝铺等阿棠来喝酒酿', face: 0.72 },
  ],
  // 4 周野
  [
    { room: null, pos: [-0.28, -1.12], intent: '在渡口检票守暖黄灯', face: 0.08 },
    { room: 'noodles', pos: [1.15, 0.35], intent: '溜进面馆看许知吃热面', face: -0.34 },
    { room: null, pos: [-0.95, 1.28], intent: '给晚归的许知留十秒闸门', face: 0.72 },
  ],
  // 5 许知
  [
    { room: 'noodles', pos: [0.68, -0.32], intent: '在面馆等热面改第七稿', face: -0.26 },
    { room: 'florist', pos: [-0.85, 0.32], intent: '去花信铺订小雏菊', face: 0.25 },
    { room: null, pos: [0.95, 1.38], intent: '端热咖啡沿江陪周野吹风', face: -0.72 },
  ],
]

const townSchedules = [
  // 0 陈屿：摄影师，常驻拾光照相馆，出门去江岸广场与照相馆门口测光，约林夏回照相馆
  [
    { room: 'post', pos: [-1.08, -0.35], intent: '在暗房擦镜头核对底片', face: 0.26 },
    { room: null, pos: [8.4, -2.6], intent: '在江岸广场拍桥灯与晚风', face: -0.22 },
    { room: 'post', pos: [-0.88, -0.05], intent: '在照相馆等林夏看双人椅', face: 0.72 },
  ],
  // 1 林夏：插画生，在江岸广场速写大桥与灯火，去花信铺挑压花书签，再溜进照相馆找陈屿
  [
    { room: null, pos: [2.8, 1.2], intent: '在江岸广场速写大桥与灯火', face: -0.25 },
    { room: 'florist', pos: [-0.85, 0.32], intent: '去花信铺挑压花书签', face: 0.28 },
    { room: 'post', pos: [0.98, 0.18], intent: '去照相馆偷偷看那两把椅子', face: -0.72 },
  ],
  // 2 阿棠：花店学徒，守着花信铺的白山茶，抱花束在花店门前迎晚风，溜进裁缝铺催妈妈早收摊
  [
    { room: 'florist', pos: [1.12, -0.35], intent: '照看最里头的白山茶', face: -0.24 },
    { room: null, pos: [-9.2, -2.2], intent: '抱花束在花信铺前迎晚风', face: 0.18 },
    { room: 'tailor', pos: [0.85, 0.25], intent: '溜进裁缝铺催妈妈早收摊', face: -0.72 },
  ],
  // 3 祝岚：裁缝，守在裁缝铺加固阿棠的围裙兜，去照相馆问旧合影，在店里等阿棠串门
  [
    { room: 'tailor', pos: [-0.95, -0.45], intent: '给阿棠加固围裙兜', face: 0.26 },
    { room: 'post', pos: [0.98, 0.25], intent: '去照相馆问三岁旧合影', face: -0.26 },
    { room: 'tailor', pos: [-0.95, -0.25], intent: '在裁缝铺等阿棠来喝酒酿', face: 0.72 },
  ],
  // 4 周野：轮渡检票员，在渡口长桥前守候末班船，溜进面馆看许知吃热面，在广场等她慢慢走
  [
    { room: null, pos: [-1.4, -2.6], intent: '在渡口长桥守候暖黄灯', face: 0.08 },
    { room: 'noodles', pos: [1.15, 0.35], intent: '溜进面馆看许知吃热面', face: -0.34 },
    { room: null, pos: [-1.1, 2.1], intent: '在江岸广场等许知慢慢走', face: 0.72 },
  ],
  // 5 许知：夜班编辑，靠窗在晚风面馆等热面改稿，去花信铺订小雏菊，再沿广场陪周野吹风
  [
    { room: 'noodles', pos: [0.68, -0.32], intent: '在面馆等热面改第七稿', face: -0.26 },
    { room: 'florist', pos: [-0.85, 0.32], intent: '去花信铺订小雏菊', face: 0.25 },
    { room: null, pos: [0.9, 2.2], intent: '端热咖啡沿广场陪周野吹风', face: -0.72 },
  ],
]

const activeSchedules = () => (isPaintedDistrict() ? paintedSchedules : townSchedules)

// Safe floor coordinates inside any room when AI Agent or events send resident `i` there.
const ROOM_SPOTS = {
  quay: [
    [4.75, 0.52],
    [2.48, -0.42],
    [-4.95, 1.56],
    [7.45, 1.85],
    [-0.28, -1.12],
    [0.95, 1.38],
  ],
  townQuay: [
    [8.4, -2.6],
    [2.8, 1.2],
    [-9.2, -2.2],
    [15.6, -2.1],
    [-1.4, -2.6],
    [0.9, 2.2],
  ],
  noodles: [
    [0.85, 0.25],
    [1.15, -0.15],
    [0.95, 0.35],
    [0.55, 0.28],
    [1.15, 0.35],
    [0.68, -0.32],
  ],
  florist: [
    [-0.85, 0.32],
    [-0.85, 0.32],
    [1.12, -0.35],
    [-0.78, 0.28],
    [1.05, 0.28],
    [-0.85, 0.32],
  ],
  post: [
    [-1.08, -0.35],
    [0.98, 0.18],
    [0.95, 0.32],
    [0.98, 0.25],
    [-0.95, 0.28],
    [0.88, 0.32],
  ],
  tailor: [
    [-0.75, 0.28],
    [0.82, 0.35],
    [0.85, 0.25],
    [-0.95, -0.45],
    [-0.68, 0.32],
    [0.82, 0.32],
  ],
}

export function roomTarget(room, i) {
  const key = room || (isPaintedDistrict() ? 'quay' : 'townQuay')
  return (ROOM_SPOTS[key] || ROOM_SPOTS.quay)[i] || [0, 0]
}

export function makeTown(past = {}, letters = []) {
  const ids = values => favors.filter(f => Array.isArray(values) && values.includes(f.i)).map(f => f.i)
  const done = ids(past?.tasks?.done)
  const favor = favors.find(f => f.i === past?.tasks?.favor && !done.includes(f.i)) || null
  const savedDuos = Array.isArray(past?.duos)
    ? past.duos.filter((d) => typeof d === 'string').slice(0, 12)
    : []
  const savedAssists = past?.assists && typeof past.assists === 'object' ? past.assists : {}
  const savedPeople = Array.isArray(past) ? past : Array.isArray(past?.people) ? past.people : []
  const sched = activeSchedules()
  const world = {
    elapsed: 0,
    beat: 0,
    news: '海风吹过花信铺，白船正慢慢靠岸。',
    since: 0,
    favor,
    done,
    history: [...new Set([...ids(past?.tasks?.history), ...done])],
    parcel: favor && [0, 1].includes(past?.tasks?.parcel) ? past.tasks.parcel : null,
    tracked: typeof past?.tasks?.tracked === 'string' && /^(wish\/[0-3]|favor\/[0-5]|ferry\/(light|tea|photo))$/.test(past.tasks.tracked)
      ? past.tasks.tracked : '',
    duos: savedDuos,
    assists: {
      noodles: !!savedAssists.noodles,
      florist: !!savedAssists.florist,
      post: !!savedAssists.post,
      tailor: !!savedAssists.tailor,
    },
    people: residents.map((r, i) => {
      const slot = sched[i][0],
        [x, z] = slot.pos,
        prev = savedPeople?.[i] || {}
      return {
        ...r,
        key: 'npc' + i,
        title: r.name,
        room: slot.room,
        goalRoom: slot.room,
        prevRoom: slot.room,
        x,
        z,
        ax: x,
        az: z + 0.8,
        r: 1.56,
        plan: 0,
        target: [...slot.pos],
        goalPos: [...slot.pos],
        face: slot.face || 0,
        walk: 0,
        angle: slot.face || 0,
        intent: slot.intent,
        aiGoal: null,
        reaction: '',
        reactionUntil: -10,
        emote: null,
        scurryUntil: -10,
        met: -1,
        meetings: 0,
        askStep: 0,
        stayStep: 0,
        trust: Math.max(0, Math.min(9, Number(prev.trust) || 0)),
        mem: Array.isArray(prev.mem) ? prev.mem.filter((m) => typeof m === 'string').slice(-5) : [],
        completed: letters.filter((l) => l.id === r.wish).length,
      }
    }),
  }
  world.people.forEach(address)
  return world
}
export const journal = (w) => ({
  people: w.people.map(({ trust, mem }) => ({ trust, mem })),
  duos: [...(w.duos || [])],
  assists: { ...(w.assists || {}) },
  tasks: {
    favor: w.favor?.i ?? null, parcel: w.parcel, done: [...w.done], history: [...w.history], tracked: w.tracked,
    voyage: w.voyage && { ...w.voyage, stamps: [...w.voyage.stamps] },
  },
})

// AI & interaction mood directly drives 3D villager physical reactions:
// - shy: blushes & scurries shyly away to the far side of the room/street
// - shock: startled vertical hop & spin
// - happy / warm: cheerful bounce & faces partner/player
export function react3DMood(s, npcId, mood, label = '') {
  const n = s?.world?.people?.[npcId]
  if (!n || !['shy', 'shock', 'happy', 'warm'].includes(mood)) return false
  const defaults = {
    shy: '😳 脸红躲开啦…',
    shock: '⚡ 吓了一跳!',
    happy: '♪ 开心转圈!',
    warm: '♡ 心里暖暖的',
  }
  n.emote = {
    kind: mood,
    at: s.t,
    until: s.t + 5.6,
    label: label || defaults[mood],
  }
  n.pauseUntil = Math.min(n.pauseUntil || 0, s.t)
  const p = s.players?.[0]
  if (mood === 'shy') {
    n.scurryUntil = s.t + 2.6
    if (n.room) {
      const awayX = p && n.x >= p.x ? 2.45 : -2.45
      const awayZ = p && n.z >= p.z ? 0.85 : -0.78
      n.goalRoom = n.room
      n.goalPos = [awayX, awayZ]
      n.target = [awayX, awayZ]
    } else {
      const dx = p ? n.x - p.x : 1
      const dz = p ? n.z - p.z : 0
      const len = Math.hypot(dx, dz) || 1
      const safe = streetClamp(n.x + (dx / len) * 2.4, n.z + (dz / len) * 1.4)
      n.goalRoom = null
      n.goalPos = [safe.x, safe.z]
      n.target = [safe.x, safe.z]
    }
  } else if (mood === 'happy' || mood === 'warm') {
    const partner = s.world.people[n.friend]
    if (partner && (partner.room || null) === (n.room || null)) {
      n.angle = Math.atan2(partner.x - n.x, partner.z - n.z)
      n.face = n.angle
    } else if (p) {
      n.angle = Math.atan2(p.x - n.x, p.z - n.z)
      n.face = n.angle
    }
  }
  return true
}
export function recordDuo(s, pairId, tag, detail) {
  const w = s.world
  const a = w.people[pairId * 2],
    b = w.people[pairId * 2 + 1]
  if (tag && !w.duos.includes(tag)) w.duos.push(tag)
  if (detail) {
    remember(a, detail, 1)
    remember(b, detail, 1)
    w.news = detail
    w.since = w.elapsed
  }
  w.replan = true
}
function remember(n, detail, bond = 0) {
  if (n.mem.at(-1) !== detail) n.mem.push(detail)
  if (n.mem.length > 5) n.mem.shift()
  n.trust = Math.min(9, n.trust + bond)
}
export function observe(s, what, who = s.id) {
  for (const n of s.world.people) if (n.wish === who) remember(n, what)
}

// Residents currently inside a shop react directly when players cook noodles,
// blow petals, develop photos, or stitch a cloth flower right beside them!
export function reactInShop(s, shopKey, trigger, actorPos = null) {
  const w = s.world
  const here = w.people.filter((n) => n.room === shopKey)
  if (!here.length) return ''
  const lines = {
    broth: {
      5: '哇，热面出锅了！光闻到红烧汤香，稿子里的愁绪就散一半啦。',
      4: '趁热吃呀大编辑，这碗面我刚看老板多卧了个荷包蛋！',
      default: '好香的红烧面，这烟火气最像晚风镇了。',
    },
    bouquet: {
      2: '满屋都是白山茶香啦！妈妈要是闻见肯定会笑的✿',
      3: '满室山茶香，这丫头总把最好看的花偷偷藏起来。',
      1: '花瓣落在本子上啦，正好夹进第47页当书签♪',
      5: '连小雏菊都跟着抖精神了，谢谢两位实习生！',
      default: '一阵山茶花雨飘过去，店里都亮堂起来了！',
    },
    print: {
      0: '这格江岸街景的曝光真稳！刚进门时的光线全留住了。',
      1: '呀，连渡口那盏灯都洗得这么清晰，真像电影定格！',
      3: '洗得真清楚，阿棠三岁那张合影也是在这儿显的影。',
      default: '相纸慢慢显影的样子，每次看都觉得像魔法一样。',
    },
    sew: {
      3: ['山茶红配围裙兜最衬阿棠。', '湖水蓝针脚真匀称，像今晚的江色。', '鹅黄嫩生生的，缝在裙角一定好看。'][s.fabric],
      2: '妈妈教的针法你们一学就会！我也想给围裙加一朵✿',
      default: '缝纫机嗒嗒一响，整间屋子都暖和起来了。',
    },
  }
  const table = lines[trigger] || {}
  let primary = ''
  for (const n of here) {
    const line = table[n.i] || table.default || ''
    if (!line) continue
    if (actorPos) n.angle = Math.atan2(actorPos.x - n.x, actorPos.z - n.z)
    n.reaction = line
    n.reactionUntil = w.elapsed + 7.5
    n.pauseUntil = Math.max(n.pauseUntil || 0, s.t + 1.8)
    remember(n, line, 0)
    if (!primary) primary = n.name + '：「' + line + '」'
  }
  if (primary) {
    w.news = primary
    w.since = w.elapsed
  }
  return primary
}

export function walkTown(s, dt) {
  const w = s.world
  w.elapsed += dt
  const beat = Math.floor(w.elapsed / 13)
  const meeting = (n) => s.id === n.wish && s.effects.length > 0
  const rainOutside = isRaining(s)
  if (w.beat !== beat || w.replan) {
    w.beat = beat
    w.replan = false
    for (const n of w.people) {
      if (rainPlan(s, n)) continue
      const f = w.favor
      // Keep the opening beat (t < 13s) faithful to each resident's home room unless
      // a workshop effect, favor, or autonomous AI decision actively calls them away.
      const routine = beat === 0 ? 0 : (beat + Math.floor(n.i / 2)) % 4
      const involved = !!f && [f.i, f.to].includes(n.i)
      const waiting = s.id === n.wish && s.remaining != null && s.remaining < 25
      const aiActive = n.aiGoal && w.elapsed < n.aiGoal.until && !involved && !waiting

      if (aiActive) {
        n.plan = 1
        n.goalRoom = n.aiGoal.room ?? null
        n.goalPos = roomTarget(n.goalRoom, n.i)
        n.intent = n.aiGoal.intent || n.intent
        n.face = 0
        continue
      }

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
      const slot = activeSchedules()[n.i][n.plan]
      // Permanent post-delivery Wind Town evolution: couples who have spoken 「我爱你」
      // stay together in their signature spots (Pier, Florist warm lamp, Riverside Plaza)!
      const postLoveTogether =
        n.completed > 0 && !involved && !waiting && (s.phase === 'pick' || routine >= 1)
      if (postLoveTogether) {
        const painted = isPaintedDistrict()
        const spots = painted
          ? [
              [-0.44, -0.92, '并肩在渡口灯下看江水 · 已说出「我爱你」', 0.42],
              [0.44, -0.92, '靠在陈屿肩边画晚风 · 约好下周六见', -0.42],
              [-5.15, 0.35, '挽着妈妈在花信铺前收摊 · 闻白山茶香', 0.38],
              [-4.25, 0.35, '衣领别着女儿送的白山茶 · 笑眼弯弯', -0.38],
              [-0.45, 1.35, '陪许知在江岸慢走 · 渡口长灯常亮', 0.36],
              [0.45, 1.35, '慢悠悠喝常温橘子汽水 · 不赶末班船啦', -0.36],
            ]
          : [
              [-0.46, -15.55, '并肩在渡口长桥看江灯 · 已说出「我爱你」', 0.46],
              [0.46, -15.55, '靠在陈屿肩边画晚风 · 约好下周六见', -0.46],
              [-9.88, -3.25, '挽着妈妈在花信铺前收摊 · 闻白山茶香', 0.42],
              [-8.92, -3.25, '衣领别着女儿送的白山茶 · 笑眼弯弯', -0.42],
              [-0.48, 0.78, '陪许知在江岸慢走 · 渡口长灯常亮', 0.4],
              [0.48, 0.78, '慢悠悠喝常温橘子汽水 · 不赶末班船啦', -0.4],
            ]
        const [gx, gz, intent, face] = spots[n.i]
        n.goalRoom = null
        n.goalPos = [gx, gz]
        n.intent = intent
        n.face = face
      } else if (n.wish === 0 && rainOutside && n.plan === 2 && s.id === 0) {
        n.goalRoom = null
        n.goalPos = isPaintedDistrict() ? (n.i ? [5.45, 0.34] : [3.25, 0.38]) : (n.i ? [6.25, -1.55] : [3.85, -1.55])
        n.intent = '各自撑着一把伞走在雨里'
        n.face = n.i ? -0.85 : 0.85
      } else {
        n.goalRoom = slot.room
        n.goalPos = [...slot.pos]
        n.intent = slot.intent
        n.face = slot.face || 0
      }
    }
  }
  for (const n of w.people) {
    n.prevX = n.x
    n.prevZ = n.z
    n.prevRoom = n.room
    const inPlayerView = s.zone === 'town' && (s.shop || null) === (n.room || null)
    if (
      inPlayerView &&
      (s.t < n.pauseUntil || s.players.some((p) => p.pending === n))
    ) {
      n.walk = 0
      continue
    }

    const desiredRoom = n.goalRoom ?? null
    const transiting = (n.room || null) !== desiredRoom
    if (transiting) {
      if (!n.room) {
        const door = placeByKey[desiredRoom]
        n.target = door ? [door.ax, door.az] : [...n.goalPos]
      } else {
        // Walk toward the shop's open front exit threshold before stepping onto the town avenue.
        n.target = [0, 1.82]
      }
    } else {
      n.target = n.goalPos
    }

    let stepTarget = n.target
    if (!n.room && !isPaintedDistrict()) {
      const wp = streetPath({ x: n.x, z: n.z }, { x: n.target[0], z: n.target[1] })[0]
      if (wp) stepTarget = [wp.x, wp.z]
    }
    const dx = stepTarget[0] - n.x,
      dz = stepTarget[1] - n.z,
      dist = Math.hypot(dx, dz)
    const goalDist = Math.hypot(n.target[0] - n.x, n.target[1] - n.z)
    const scurrying = s.t < (n.scurryUntil || -10) || (s.rainMeet && n.i < 2 && !canShare(s))
    const walkSpeed = (scurrying ? 2.45 : transiting ? 1.55 : isPaintedDistrict() ? 0.96 : 1.32) + n.i * 0.036
    const amount = Math.min(dist, dt * walkSpeed)
    n.walk = goalDist > 0.025 && dist > 0.01 ? 1 : 0
    if (n.walk) {
      const nx = n.x + (amount * dx) / dist
      const nz = n.z + (amount * dz) / dist
      if (n.room || streetInside(nx, nz)) {
        n.x = nx
        n.z = nz
      } else {
        const safe = streetClamp(nx, nz)
        n.x = safe.x
        n.z = safe.z
      }
      n.angle = Math.atan2(dx, dz)
    } else {
      const partner = w.people[n.friend]
      const look =
        partner && (partner.room || null) === (n.room || null) && Math.hypot(partner.x - n.x, partner.z - n.z) < 2.6
          ? Math.atan2(partner.x - n.x, partner.z - n.z)
          : n.face || 0
      const diff = Math.atan2(Math.sin(look - n.angle), Math.cos(look - n.angle))
      n.angle += diff * Math.min(1, dt * 5)
    }

    if (transiting && goalDist < 0.28) {
      if (!n.room) {
        n.room = desiredRoom
        n.x = n.i % 2 ? 0.58 : -0.58
        n.z = 1.68
        n.angle = Math.PI
      } else {
        const prevDoor = placeByKey[n.room]
        n.room = null
        n.x = prevDoor ? prevDoor.ax : 0
        n.z = prevDoor ? prevDoor.az + 0.14 : 0.2
        n.angle = 0
      }
      n.prevX = n.x
      n.prevZ = n.z
      n.prevRoom = n.room
      address(n)
      continue
    }

    address(n)
    const b = w.people[n.friend]
    const sameRoom = (n.room || null) === (b.room || null)
    const bothReady =
      (n.plan === 2 && b.plan === 2) ||
      (n.room === 'noodles' && b.room === 'noodles' && n.wish === 2)
    if (
      n.i < b.i &&
      sameRoom &&
      bothReady &&
      n.met !== beat &&
      Math.hypot(n.x - b.x, n.z - b.z) < 2.25
    ) {
      n.met = b.met = beat
      const room = n.room || 'quay'
      const pairStories = {
        0:
          room === 'post'
            ? [
                '林夏悄悄走进拾光照相馆，把画册翻到空白的一页，陈屿红着耳尖按下了快门。',
                '陈屿把旧相机架在两把木椅前，快门线拉得很长，给两个人都留好了位置。',
              ]
            : [
                '林夏把画册翻到空白的一页，陈屿在江风里按下了快门。',
                '陈屿把油纸伞悄悄偏了三寸，江面的雨灯落进两个人的眼里。',
              ],
        1:
          room === 'tailor'
            ? [
                '祝岚在裁缝铺灯下替阿棠补好围裙口袋，悄悄在内衬缝了朵小布花。',
                '阿棠溜进裁缝铺，把藏了一整晚的白山茶别在了妈妈衣领上。',
              ]
            : [
                '祝岚替阿棠理好花篮系带，催她别忙太晚。',
                '阿棠拉着妈妈在江风里停了一分钟，悄悄把山茶塞进她手里。',
              ],
        2:
          room === 'noodles'
            ? [
                '周野溜进晚风面馆坐到窗边，看着许知把那碗热面吃得冒汗。',
                '许知在面馆热气里笑出声，把那张橘子汽水字条指给周野看。',
              ]
            : [
                '周野在渡口暖黄灯下向许知招手，笑着让她慢慢走。',
                '许知在江岸停了下来，和周野看完一整艘末班船的灯火。',
              ],
      }
      const story = pairStories[n.wish][+(meeting(n) || n.trust >= 2)]
      w.news = story
      w.since = w.elapsed
      for (const a of [n, b]) {
        a.meetings++
        remember(a, story, a.meetings === 1 ? 1 : 0)
      }
    }
  }
}
// Keep the walkable floor clear in each room (both the quay and inside each 3D shop),
// even when a conversation brings a pair and two interns to the same spot.
export function clearStreet(s, dt) {
  const w = s.world
  const playerRoom = s.shop || null
  for (const n of w.people) {
    const transiting = (n.room || null) !== (n.goalRoom ?? null)
    n.crossing = transiting || Math.abs(n.target[0] - n.x) > (n.crossing ? 0.46 : 1.28)
  }
  const crossing = (a) => (a.target ? a.crossing : a.walk > 0.1 || a.route.length > 0)
  for (let iter = 0; iter < 4; iter++) {
    for (const n of w.people) {
      const inPlayerView = (n.room || null) === playerRoom
      if (inPlayerView && (s.t < n.pauseUntil || s.players.some((p) => p.pending === n))) continue
      const roomKey = n.room || null
      const peers = w.people.filter((b) => b !== n && (b.room || null) === roomKey)
      const actors = inPlayerView ? [...peers, ...s.players] : peers
      const painted = isPaintedDistrict()
      const minX = roomKey ? -3.35 : painted ? -9.31 : -22.6
      const maxX = roomKey ? 3.35 : painted ? 9.31 : 22.6
      const minZ = roomKey ? -1.35 : painted ? -1.46 : -20.6
      const maxZ = roomKey ? 1.95 : painted ? 4.31 : 9.8
      for (const b of actors) {
        const npc = b.key?.startsWith('npc')
        const dx = n.x - b.x,
          dz = n.z - b.z
        if (crossing(n) || crossing(b)) {
          const clearance = roomKey ? (npc ? 0.82 : 0.96) : npc ? 0.91 : 1.06
          if (dx * dx + dz * dz >= clearance * clearance) continue
          const step = Math.sqrt(clearance * clearance - dx * dx)
          let dir = Math.abs(dz) > 0.01 ? Math.sign(dz) : n.i > b.i ? 1 : -1
          if (b.z + dir * step < minZ || b.z + dir * step > maxZ) dir *= -1
          const goal = Math.max(minZ, Math.min(maxZ, b.z + dir * step))
          const candZ = n.z + (goal - n.z) * (npc ? 0.5 : 1)
          if (roomKey || streetInside(n.x, candZ)) n.z = candZ
          continue
        }
        const sharingUmbrella = canShare(s) && npc && n.wish === 0 && b.wish === 0
        const radius = sharingUmbrella ? 0.66 : roomKey ? (npc ? 0.95 : 1.12) : npc ? 1.17 : 1.38
        const d = Math.hypot(dx, dz * (roomKey ? 0.55 : 0.26))
        if (d >= radius) continue
        const amount = (radius - d) * (npc ? 0.51 : 1)
        let side = Math.abs(dx) < 0.015 ? (n.i % 2 ? -1 : 1) : Math.sign(dx)
        if (!npc && Math.abs(b.x + side * radius) > maxX) side *= -1
        const x = Math.max(minX, Math.min(n.x + amount * side, maxX))
        const z = Math.max(minZ, Math.min(n.z + (amount * dz * (roomKey ? 0.22 : 0.09)) / Math.max(0.001, d), maxZ))
        if (roomKey || streetInside(x, z)) {
          n.x = x
          n.z = z
        }
      }
    }
  }
  // Smooth step clamping within the same room so sidesteps never snap visibly.
  for (const n of w.people) {
    if ((n.room || null) === (n.prevRoom || null)) {
      const dx = n.x - n.prevX,
        dz = n.z - n.prevZ
      const step = Math.hypot(dx, dz),
        limit = dt * 2.55
      if (step > limit) {
        const cx = n.prevX + (dx / step) * limit
        const cz = n.prevZ + (dz / step) * limit
        if (n.room || streetInside(cx, cz)) {
          n.x = cx
          n.z = cz
        }
      }
      n.walk = step > dt * 0.18 ? Math.min(1, step / dt) : 0
    }
    if (n.room && !shopInside(n.x, n.z)) {
      n.x = Math.max(-3.45, Math.min(3.45, n.x))
      n.z = Math.max(-1.45, Math.min(2.05, n.z))
    } else if (!n.room && !streetInside(n.x, n.z)) {
      const safe = streetClamp(n.x, n.z)
      n.x = safe.x
      n.z = safe.z
    }
    address(n)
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
    choices.push(['collect', '接下扭蛋 · 带「' + ['油纸伞', '白山茶', '月亮'][n.wish] + '」回阁楼'])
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
      '帮我把扭蛋里的小伞带回去吧。她明天就走了，我还想再陪她五分钟。',
      '这颗扭蛋里，是妈妈喜欢的白山茶。我想让妈妈也收一次花。',
      '替我把装着月亮的扭蛋交给留声机吧。我想听听自己的声音。',
    ][n.wish]
    remember(n, '我亲手把心愿扭蛋交给了实习生。', 1)
  } else if (cmd === 'accept' && !f && !w.done.includes(n.i)) {
    w.favor = favors[n.i]
    w.tracked = 'favor/' + n.i
    line = w.favor.ask
    remember(n, '实习生答应帮我送' + w.favor.item + '。', 1)
  } else if (cmd === 'give' && f && f.to === n.i) {
    line = f.end
    remember(n, line, 2)
    remember(w.people[f.i], n.name + '已经收到我托人捎去的' + f.item + '。', 1)
    w.done.push(f.i)
    if (!w.history.includes(f.i)) w.history.push(f.i)
    w.parcel = null
    if (w.tracked === 'favor/' + f.i) w.tracked = ''
    w.favor = null
    if (s.remaining > 0) s.remaining += 15
  } else if (cmd === 'cancel' && f?.i === n.i) {
    w.parcel = null
    if (w.tracked === 'favor/' + f.i) w.tracked = ''
    w.favor = null
    line = '没关系，我自己送去。路滑，你们也慢一点走。'
    remember(n, '这次我会亲自送。')
  } else if (cmd === 'stay') {
    n.stayStep = (n.stayStep || 0) + 1
    line = [
      '你站在这儿，我就敢把相机放下了。',
      '那就别动。我给你也画一张。',
      '好呀，你看这朵花，刚才还是合着的。',
      '好。别淋着，往屋檐底下靠靠。',
      '陪我听听汽笛吧。江对面还会回一声。',
      '我好久没有这样，什么也不做了。',
    ][n.i]
    remember(n, '实习生在' + roomLabel(n.room) + '静静陪我待了一会儿。', 1)
  } else {
    n.askStep = (n.askStep || 0) + 1
    line = n.mem.at(-1) || favors[n.i].ask
  }
  w.replan = true
  return line
}
export function directions(s) {
  const w = s.world,
    f = w.favor
  const hasItem = s.players.some((p) => p.held === 7) || s.pass?.a === 7 || s.pass?.b === 7
  const hasLetter = s.players.some((p) => p.held === 6)
  if (hasLetter) {
    const rec = w.people[recipients[s.id]]
    if ((s.shop || null) === (rec.room || null)) return '把信亲手交给' + rec.name
    return s.shop
      ? '回江边，去' + roomLabel(rec.room) + '把信交给' + rec.name
      : '去' + roomLabel(rec.room) + '把信交给' + rec.name + '，或回阁楼寄出'
  }
  if (f) {
    const to = w.people[f.to]
    if (hasItem) {
      if ((s.shop || null) === (to.room || null)) return '把' + f.item + '亲手交给' + to.name
      return s.shop
        ? '回江边，去' + roomLabel(to.room) + '把' + f.item + '交给' + to.name
        : '去' + roomLabel(to.room) + '把' + f.item + '交给' + to.name
    }
    const srcShop = shops[f.source]
    if (s.shop && shopRooms[s.shop] && srcShop.key === s.shop)
      return '到柜台取' + f.item + '，送给' + to.name + '（在' + roomLabel(to.room) + '）'
    return s.shop
      ? '回江边，去' + srcShop.title + '取' + f.item + '，送给' + to.name
      : '去' + srcShop.title + '取' + f.item + '，送给' + to.name
  }
  if (s.shop) {
    const here = w.people.filter((n) => n.room === s.shop)
    if (here.length) return '和' + here.map((n) => n.name).join('、') + '聊聊，或点星光处互动'
    return '点星光处互动，或从下方回江边'
  }
  if (s.players.some((p) => p.held !== null && p.held < 4)) return '带扭蛋回阁楼，放入留声机'
  return isPaintedDistrict()
    ? '漫步晚风江岸 · 点店招进店找街坊，或在江边聊聊'
    : '漫步晚风镇 · 直接走进店门或长桥，走回愿望阁自动进屋'
}
