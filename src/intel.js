// Optional high-reward "心意信息素" (Heart Intel) & Multi-Ending Craft Engine.
// Players can always complete Wish Attic orders directly for a genuine ending;
// exploring 3D Wind Town shops, inspecting props (like "许知那瓶别冰"), or chatting
// with residents captures Heart Intel clues that unlock Hidden Perfect Endings,
// Comedic Mishap Easter Eggs, and exclusive Duo Memory CGs!

import { castPersona } from './dialogue.js'

const CLUE_STORAGE_KEY = 'river.clues.v1'
const ENDING_STORAGE_KEY = 'river.endings.v1'

// 3D shop keepsakes that yield discoverable 心意信息素 directly upon inspection.
export const SHOP_DETAIL_INTEL = {
  tripod: {
    npcId: 0,
    clueId: 'c0_glass',
    wish: 0,
    short: '双人椅与快门线',
    craftNote: '拾光照相馆取景框里并排摆着两把椅子——试试在阁楼配「小雨 + 花灯 + 合照」定格雨后彩虹合影！',
  },
  phone: {
    npcId: 2,
    clueId: 'c2_bottle',
    wish: 1,
    short: '别写价钱的白山茶',
    craftNote: '花信铺电话里藏着阿棠的心愿——阳台「小象浇花」让花香入画，再点亮「花灯」或「合照」最动人！',
  },
  height: {
    npcId: 3,
    clueId: 'c3_pocket',
    wish: 1,
    short: '门框身高与围裙兜',
    craftNote: '祝岚在门框下记满女儿长高的刻痕——用「花香 + 花灯」照亮裁缝铺，她就会提前收摊煮酒酿！',
  },
  fridge: {
    npcId: 5,
    clueId: 'c5_notice',
    wish: 2,
    short: '许知那瓶别冰',
    craftNote: '面馆冰柜字条提醒别让她再吹冷风——点亮「花灯」复刻渡口暖黄灯，再配「合照」或「花香」最暖心！',
  },
}

// Per-wish multi-ending metadata, craft hints, and branch copy.
export const WISH_OUTCOMES = [
  {
    wish: 0,
    name: '油纸伞',
    pair: '陈屿 × 林夏',
    cg: 'pair0',
    perfectHint: '搭配「小雨 + 花灯 + 合照」（或小雨 + 合照 + 同心双印/亲手送达）',
    mishapHint: '只吹「纸飞机大风」不配小雨与合照，看看速写本会飞去哪儿？',
    townTease: '去 3D 拾光照相馆看看取景框，或和陈屿、林夏聊聊第 47 页，捕获「心意信息素」即可在阁楼定制隐藏结局！',
    perfect: {
      title: '隐藏完美结局 · 第 47 页的雨后彩虹合影',
      stamp: '心意共振',
      letter:
        '雨停灯亮的那一秒，彩虹刚好落进渡船的窗玻璃里。我终于鼓起勇气翻开速写本第 47 页背面——那上面画的是四年前第一次低头装胶卷的他。他红着耳尖把最后一格胶片对准了我们两个，说下周六九点四十二的高铁票，他早就查好了。',
    },
    mishap: {
      title: '搞笑乌龙彩蛋 · 速写本在风里起飞了！',
      stamp: '乌龙助攻',
      letter:
        '今晚江风大得离谱，我刚掏出速写本就被一阵妖风吹飞三米！陈屿为了替我抢画册，连相机带人差点一头栽进草丛。结果画册啪地摔在地上，刚好摊开我藏了四年的第 47 页背面……两个人在风里笑得直不起腰，连明天要分别的难过都忘光啦。',
    },
    sincere: {
      title: '真诚回信 · 五分钟的晚风',
      stamp: '心意送达',
    },
  },
  {
    wish: 1,
    name: '白山茶',
    pair: '阿棠 × 祝岚',
    cg: 'pair1',
    perfectHint: '阳台连点 3 次「小象浇花（花香）」再搭配「花灯」或「合照」',
    mishapHint: '放「纸飞机大风」配小雨（不配花香），看看阿棠藏的花怎么露馅？',
    townTease: '去 3D 花信铺接电话、或在祝岚裁缝铺比比门框身高，捕获「心意信息素」就能解锁隐藏完美结局！',
    perfect: {
      title: '隐藏完美结局 · 衣领上的白山茶与热酒酿',
      stamp: '心意共振',
      letter:
        '花香伴着暖灯飘进裁缝铺时，妈妈破天荒提前一小时拉下了卷帘门。她把那枝不标价的白山茶郑重别在衣领上，转头端出两碗早温在锅里的桂花酒酿——我这才发现，她悄悄在我围裙兜底缝了朵一模一样的小布花。原来我们都在替对方留着春天。',
    },
    mishap: {
      title: '搞笑乌龙彩蛋 · 藏花行动当场露馅！',
      stamp: '乌龙助攻',
      letter:
        '本来想神不知鬼不觉给妈妈一个惊喜，结果一阵大风卷着雨点，把玻璃瓶里那枝白山茶的香气直接吹进了裁缝铺！妈妈连信都没拆，就笑着把我三岁拿银顶针种三粒芝麻的黑历史又念叨了一遍——不过她笑得眼角全是光，热酒酿还给我多舀了两勺圆子。',
    },
    sincere: {
      title: '真诚回信 · 第一枝山茶',
      stamp: '心意送达',
    },
  },
  {
    wish: 2,
    name: '月亮',
    pair: '周野 × 许知',
    cg: 'pair2',
    perfectHint: '点亮「花灯」复刻渡口暖黄灯，再搭配「合照」或「花香」（或特意错过末班船慢走）',
    mishapHint: '试试「纸飞机大风 + 小雨」且不点花灯，看看全船乘客怎么帮她请假？',
    townTease: '去 3D 晚风面馆看看冰柜上的字条「许知那瓶别冰」，捕获「心意信息素」即可在阁楼触发隐藏结局！',
    perfect: {
      title: '隐藏完美结局 · 不赶末班船的暖黄灯火',
      stamp: '心意共振',
      letter:
        '拐过街角时，渡口最边上那盏暖黄灯亮得像专门替我留的坐标。我没有再百米冲刺，反而慢悠悠接过周野递来那瓶没冰过的橘子汽水，靠在栏杆边拍下江面的月亮。今晚空着的那一行，我终于写下了自己的结局：「不改第八稿了，去面馆加个荷包蛋，陪江风慢慢走。」',
    },
    mishap: {
      title: '搞笑乌龙彩蛋 · 全船乘客联合批了摸鱼假',
      stamp: '乌龙助攻',
      letter:
        '江风配小雨把我的第七稿吹得满码头飞舞！周野急得吹响铜哨，愣是让表叔把末班轮渡多摁在岸边三十秒，全船乘客一起帮我把稿纸一张张捡回来。大家看着湿答答的“大结局”，一致鼓掌通过了一张批条：今晚强制停稿，罚这位编辑立刻去面馆喝碗热汤！',
    },
    sincere: {
      title: '真诚回信 · 江面的回声',
      stamp: '心意送达',
    },
  },
]

export function loadSavedClues() {
  try {
    if (typeof localStorage === 'undefined') return []
    const raw = JSON.parse(localStorage.getItem(CLUE_STORAGE_KEY))
    return Array.isArray(raw) ? raw.filter((x) => typeof x === 'string').slice(0, 24) : []
  } catch {
    return []
  }
}

export function saveCluesToStorage(list) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(CLUE_STORAGE_KEY, JSON.stringify(list))
  } catch {}
}

export function ensureClueStore(world) {
  if (!Array.isArray(world.clues)) {
    world.clues = loadSavedClues()
  }
  return world.clues
}

export function unlockIntelClue(s, npcId, clueId) {
  const store = ensureClueStore(s.world)
  const clue = castPersona[npcId]?.clues?.find((c) => c.id === clueId)
  if (!clue || store.includes(clue.id)) return null
  store.push(clue.id)
  saveCluesToStorage(store)
  const npc = s.world.people?.[npcId]
  if (npc) {
    npc.trust = Math.min(9, (npc.trust || 0) + 1)
    if (npc.mem.at(-1) !== clue.text) {
      npc.mem.push(clue.text)
      if (npc.mem.length > 5) npc.mem.shift()
    }
  }
  return { ...clue, npcId, wish: Math.floor(npcId / 2) }
}

export function getWishIntel(world, wishId) {
  if (wishId < 0 || wishId > 2) return []
  const unlocked = new Set(ensureClueStore(world))
  const result = []
  for (const npcId of [wishId * 2, wishId * 2 + 1]) {
    for (const c of castPersona[npcId]?.clues || []) {
      if (unlocked.has(c.id)) result.push({ ...c, npcId, wish: wishId })
    }
  }
  return result
}

export function loadSavedEndings() {
  try {
    if (typeof localStorage === 'undefined') return { 0: [], 1: [], 2: [] }
    const raw = JSON.parse(localStorage.getItem(ENDING_STORAGE_KEY))
    if (raw && typeof raw === 'object') {
      return {
        0: Array.isArray(raw[0]) ? raw[0].filter((x) => typeof x === 'string') : [],
        1: Array.isArray(raw[1]) ? raw[1].filter((x) => typeof x === 'string') : [],
        2: Array.isArray(raw[2]) ? raw[2].filter((x) => typeof x === 'string') : [],
      }
    }
  } catch {}
  return { 0: [], 1: [], 2: [] }
}

export function ensureEndingStore(world) {
  if (!world.endings || typeof world.endings !== 'object') {
    world.endings = loadSavedEndings()
  }
  for (const id of [0, 1, 2]) {
    if (!Array.isArray(world.endings[id])) world.endings[id] = []
  }
  return world.endings
}

export function recordEndingUnlocked(world, wishId, kind) {
  if (wishId < 0 || wishId > 2 || !['sincere', 'mishap', 'perfect'].includes(kind)) return false
  const store = ensureEndingStore(world)
  if (store[wishId].includes(kind)) return false
  store[wishId].push(kind)
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(ENDING_STORAGE_KEY, JSON.stringify(store))
  } catch {}
  return true
}

export function endingCollectionSummary(world) {
  const store = ensureEndingStore(world)
  let count = 0
  const rows = WISH_OUTCOMES.map((meta) => {
    const unlocked = store[meta.wish] || []
    count += unlocked.length
    return {
      wish: meta.wish,
      name: meta.name,
      pair: meta.pair,
      sincere: unlocked.includes('sincere'),
      mishap: unlocked.includes('mishap'),
      perfect: unlocked.includes('perfect'),
    }
  })
  return { count, total: 9, rows }
}

export function hasShopAssistForWish(world, wishId) {
  const a = world?.assists || {}
  if (wishId === 0) return !!a.post
  if (wishId === 1) return !!(a.florist || a.tailor)
  if (wishId === 2) return !!a.noodles
  return false
}

// Live preview while arranging effects in the Wish Attic, OR final resolution on delivery!
export function evaluateWishOutcome(s, { final = false } = {}) {
  const id = s.id
  if (id == null || id < 0 || id > 2) {
    return {
      kind: 'sincere',
      title: '给自己的回信',
      stamp: '心意送达',
      letter: '',
      cg: '',
      intelCount: 0,
      shopAssist: false,
    }
  }
  const meta = WISH_OUTCOMES[id]
  const intel = getWishIntel(s.world, id)
  const intelCount = intel.length
  const shopAssist = hasShopAssistForWish(s.world, id)
  const fx = new Set(s.effects || [])
  const has = (k) => fx.has(k)
  const late = final ? s.remaining === 0 : s.remaining === 0
  const method = final ? s.method : ''

  let kind = 'sincere'
  if (id === 0) {
    if (
      (intelCount >= 1 || shopAssist || s.negativeAligned) &&
      ((has('rain') && has('photo') && (has('lamp') || s.duoSeal || method === 'hand' || s.negativeAligned || shopAssist)) ||
        (s.negativeAligned && (has('rain') || has('lamp'))))
    ) {
      kind = 'perfect'
    } else if (has('wind') && !has('rain') && !has('photo') && !s.negativeAligned) {
      kind = 'mishap'
    }
  } else if (id === 1) {
    if (
      (intelCount >= 1 || shopAssist || s.camelliaWax) &&
      has('flower') &&
      (has('lamp') || has('photo') || s.camelliaWax || shopAssist)
    ) {
      kind = 'perfect'
    } else if (has('wind') && !has('flower') && !s.camelliaWax && (has('rain') || s.rescued)) {
      kind = 'mishap'
    }
  } else if (id === 2) {
    if (
      (intelCount >= 1 || shopAssist || s.clockHushed) &&
      has('lamp') &&
      (has('photo') || has('flower') || late || s.clockHushed || shopAssist)
    ) {
      kind = 'perfect'
    } else if (has('wind') && has('rain') && !has('lamp') && !s.clockHushed) {
      kind = 'mishap'
    }
  }

  const branch = meta[kind]
  return {
    kind,
    title: branch.title,
    stamp: branch.stamp,
    letter: branch.letter || '',
    cg: kind === 'perfect' ? meta.cg : '',
    intelCount,
    shopAssist,
    intelNames: intel.map((c) => c.title),
  }
}
