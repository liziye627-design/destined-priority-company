// Full Quest, Mission, Rank & Arcade High-Score Progression Engine for 《命中注定有限公司 · 晚风镇》.
// Tracks the main story, multi-step town and shop quests, and replayable shift challenges,
// persists XP / Wind Stamps / Mini-game High Scores to localStorage, and emits live completion notifications.

import { ensureClueStore, ensureEndingStore, evaluateWishOutcome, getWishIntel, SHOP_DETAIL_INTEL } from './intel.js'

const STORAGE_KEY = 'river.quests.v1'

export const EMPLOYEE_RANKS = [
  { level: 1, title: '见习实习生', minXp: 0, badge: '🌱', perk: '刚领到红蓝小帽与愿望阁钥匙' },
  { level: 2, title: '晚风邮差', minXp: 120, badge: '📮', perk: '熟稔江岸四店与渡口钟声' },
  { level: 3, title: '心意翻译官', minXp: 280, badge: '💌', perk: '能从日常小事里听出「我爱你」' },
  { level: 4, title: '首席造景师', minXp: 480, badge: '🏮', perk: '雨灯彩虹与暗房倒影皆信手拈来' },
  { level: 5, title: '晚风镇名誉镇长', minXp: 720, badge: '👑', perk: '全镇六位街坊的头号心腹拍档' },
]

export const ARCADE_GAMES = [
  {
    id: 'sharedUmbrella',
    title: '两把伞 · 同撑一伞',
    shop: 'quay',
    place: '晚风细雨 · 江岸',
    icon: '☔',
    tag: '雨中撮合 · 两幕互动',
    desc: '一开始陈屿和林夏各自撑着两把伞——先借晚风吹翻左边那把蓝伞，再迎风偏伞护住两个人，让他们肩并肩躲在同一把油纸伞下面！',
    controls: '空格吹风 · 鼠标/A·D 移伞 · ←/→ 偏伞',
  },
  {
    id: 'noodleCook',
    title: '深夜红烧面掌勺',
    shop: 'noodles',
    place: '晚风面馆',
    icon: '🍜',
    tag: '胡闹出餐 · 单/双人',
    desc: '按许知和夜归食客的订单选汤底、加荷包蛋葱花，趁沸锅指针落入金色弹牙区出锅连击！',
    controls: '点击 / 1-6 选料，空格出锅',
  },
  {
    id: 'bouquetCraft',
    title: '白山茶花束工坊',
    shop: 'florist',
    place: '花信铺',
    icon: '💐',
    tag: '配花剪茎 · 记忆手速',
    desc: '照着客人的心愿花语逐层挑对白山茶、尤加利叶与丝带，并在虚线处精准剪齐花茎！',
    controls: '点击 / 1-6 配花，空格剪茎',
  },
  {
    id: 'photoSnap',
    title: '江岸快门抓拍',
    shop: 'post',
    place: '拾光照相馆',
    icon: '📷',
    tag: '动态追焦 · 3格胶片',
    desc: '在暮色江岸移动 35mm 取景框追焦陈屿、林夏与晚风渡船，趁黄金微笑瞬间按下快门！',
    controls: '鼠标 / WASD 移框，点击 / 空格快门',
  },
  {
    id: 'tailorStitch',
    title: '缝纫机嗒嗒走线',
    shop: 'tailor',
    place: '祝岚裁缝铺',
    icon: '🧵',
    tag: '节奏落针 · 山茶布花',
    desc: '跟着缝纫机嗒嗒节奏沿五瓣山茶布花轮廓精准落针，连击越高针脚越匀称漂亮！',
    controls: '点击 / 空格 / E / 回车落针',
  },
  {
    id: 'paperPlane',
    title: '晚风纸飞机穿环',
    shop: 'quay',
    place: '江岸渡口',
    icon: '✈️',
    tag: '滑翔穿环 · 单/双人',
    desc: '驾驭纸飞机乘江面上升晚风，穿越发光花灯环、收集心愿星光、躲开突袭江面阵风！',
    controls: '按住鼠标 / W / 空格爬升，E 顺风加速',
  },
  {
    id: 'darkroom',
    title: '暗房拉回倒影',
    shop: 'room',
    place: '愿望阁 · 暗房',
    icon: '🎞️',
    tag: '双人同屏 · 底片对齐',
    desc: '红帽向右拉动底片裁切框、蓝帽调亮第 47 页速写透光板，把渡船窗玻璃里的倒影重新拼完整！',
    controls: '红帽 A/D · 蓝帽 ←/→ · 鼠标拖动',
  },
]

export function defaultQuestProgress() {
  return {
    xp: 0,
    stamps: 0,
    claimed: [],
    completed: [],
    pinned: null,
    arcade: {}, // { [gameId]: { bestScore, bestGrade, plays } }
    stats: {
      visitedTown: false,
      visitedShops: [],
      inspectedDetails: [],
      slipsWritten: 0,
      pierBellRung: false,
      sheltered: false,
      paperPlaneRings: 0,
    },
  }
}

export function loadQuestProgress() {
  try {
    if (typeof localStorage === 'undefined') return defaultQuestProgress()
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!raw || typeof raw !== 'object') return defaultQuestProgress()
    const base = defaultQuestProgress()
    return {
      xp: Math.max(0, Number(raw.xp) || 0),
      stamps: Math.max(0, Number(raw.stamps) || 0),
      claimed: Array.isArray(raw.claimed) ? raw.claimed.filter((x) => typeof x === 'string') : [],
      completed: Array.isArray(raw.completed) ? raw.completed.filter((x) => typeof x === 'string') : [],
      pinned: typeof raw.pinned === 'string' ? raw.pinned : null,
      arcade: raw.arcade && typeof raw.arcade === 'object' ? { ...raw.arcade } : {},
      stats: {
        ...base.stats,
        ...(raw.stats && typeof raw.stats === 'object' ? raw.stats : {}),
        visitedShops: Array.isArray(raw.stats?.visitedShops) ? [...new Set(raw.stats.visitedShops)] : [],
        inspectedDetails: Array.isArray(raw.stats?.inspectedDetails) ? [...new Set(raw.stats.inspectedDetails)] : [],
      },
    }
  } catch {
    return defaultQuestProgress()
  }
}

export function saveQuestProgress(q) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(q))
  } catch {}
}

export function ensureQuestStore(world) {
  if (!world.quests || typeof world.quests !== 'object') {
    world.quests = loadQuestProgress()
  }
  return world.quests
}

export function getRankInfo(xp = 0) {
  let cur = EMPLOYEE_RANKS[0]
  let next = EMPLOYEE_RANKS[1] || null
  for (let i = 0; i < EMPLOYEE_RANKS.length; i++) {
    if (xp >= EMPLOYEE_RANKS[i].minXp) {
      cur = EMPLOYEE_RANKS[i]
      next = EMPLOYEE_RANKS[i + 1] || null
    }
  }
  const pct = next
    ? Math.max(0, Math.min(100, Math.round(((xp - cur.minXp) / (next.minXp - cur.minXp)) * 100)))
    : 100
  return { ...cur, xp, next, pct }
}

// First delivery of each local errand or boat duty counts once across shifts.
// Derive eligibility from the journal even when it was written before an interrupted save.
export function creditDuties(s) {
  const w = s.world
  const q = ensureQuestStore(w)
  const paid = new Set(Array.isArray(q.stats.duties) ? q.stats.duties : [])
  let xp = 0, stamps = 0
  const earn = (id, bonus) => {
    if (paid.has(id)) return
    paid.add(id)
    xp += bonus
    stamps++
  }
  for (const i of w.history || []) earn('favor/' + i, 15)
  for (const id of w.voyage?.stamps || []) earn('ferry/' + id, 30)
  if (stamps) {
    q.xp += xp
    q.stamps += stamps
    q.stats.duties = [...paid]
    saveQuestProgress(q)
  }
  return { xp, stamps }
}

const GRADE_RANK = { S: 3, A: 2, B: 1, C: 0 }

export function recordArcadeResult(s, gameId, score, grade = 'B', extras = {}) {
  const q = ensureQuestStore(s.world)
  const prev = q.arcade[gameId] || { bestScore: 0, bestGrade: '', plays: 0 }
  const betterGrade = (GRADE_RANK[grade] ?? -1) > (GRADE_RANK[prev.bestGrade] ?? -1)
  const isNewBest = score > prev.bestScore || betterGrade
  q.arcade[gameId] = {
    bestScore: Math.max(prev.bestScore, Math.round(score)),
    bestGrade: betterGrade ? grade : prev.bestGrade || grade,
    plays: (prev.plays || 0) + 1,
  }
  if (gameId === 'paperPlane' && extras.rings) {
    q.stats.paperPlaneRings = Math.max(q.stats.paperPlaneRings || 0, extras.rings)
  }
  // Small direct XP bonus on every completed mini-game run!
  const runXp = grade === 'S' ? 35 : grade === 'A' ? 22 : grade === 'B' ? 14 : 8
  q.xp += runXp
  if (grade === 'S' && prev.bestGrade !== 'S') q.stamps += 1
  saveQuestProgress(q)
  return { runXp, isNewBest, record: q.arcade[gameId] }
}

export function noteQuestEvent(s, kind, value) {
  const q = ensureQuestStore(s.world)
  let changed = false
  if (kind === 'town' && !q.stats.visitedTown) {
    q.stats.visitedTown = true
    changed = true
  } else if (kind === 'shop' && value && !q.stats.visitedShops.includes(value)) {
    q.stats.visitedShops.push(value)
    q.stats.visitedTown = true
    changed = true
  } else if (kind === 'detail' && value && !q.stats.inspectedDetails.includes(value)) {
    q.stats.inspectedDetails.push(value)
    changed = true
  } else if (kind === 'slip' && value) {
    q.stats.slipsWritten = (q.stats.slipsWritten || 0) + 1
    changed = true
  } else if (kind === 'sheltered' && !q.stats.sheltered) {
    q.stats.sheltered = true
    changed = true
  } else if (kind === 'pierBell' && !q.stats.pierBellRung) {
    q.stats.pierBellRung = true
    changed = true
  }
  if (changed) saveQuestProgress(q)
  return changed
}

function hasGradeAtLeast(q, gameId, minGrade = 'B') {
  const g = q.arcade?.[gameId]?.bestGrade || ''
  return (GRADE_RANK[g] ?? -1) >= (GRADE_RANK[minGrade] ?? 1)
}

function countArcadeGrades(q, minGrade = 'B') {
  return Object.values(q.arcade || {}).filter((r) => (GRADE_RANK[r?.bestGrade] ?? -1) >= (GRADE_RANK[minGrade] ?? 1))
    .length
}

// Action labels, the board, the HUD and the next stop must agree on which step is unfinished.
const shopStops = {
  noodles: [['fridge','查看冰柜字条'], ['fridge','给许知留汽水']],
  florist: [['phone','接花铺电话'], ['bouquet','取下花束价签']],
  post: [['tripod','看照相馆取景框'], ['tripod','踩下快门线']],
  tailor: [['height','看门框身高线'], ['sew','把布花放进围裙兜']],
}
function missionAction(s, d, clues) {
  const step = d.steps.findIndex(st => !st.done)
  if (step < 0) return d.action
  const wish = { type:'wish', label:s.id == null ? '接一封心愿' : s.sealed ? '送出这封信' : '继续这封心愿' }
  const games = { type:'arcadeTab', label:'挑一款小游戏' }
  const visit = (place, [key,label]) => ({type:'visit', place, key, label})
  if (d.shop && shopStops[d.shop] && step !== 1) {
    return visit(d.shop, shopStops[d.shop][step === 0 ? 0 : 1])
  }
  switch (d.id) {
    case 'm1': return wish
    case 'm2': return step === 0 ? d.action : step === 1 ? games : wish
    case 'm3': {
      if (step === 0) {
        const shops = ['post','florist','noodles','tailor']
        const next = [shops[s.id ?? 1], ...shops].find(place => place &&
          !clues.includes(SHOP_DETAIL_INTEL[shopStops[place][0][0]].clueId))
        if (next) return visit(next, shopStops[next][0])
      }
      if (step === 1 && s.phase === 'arrange' && !s.sealed) return { type:'slip', label:'给信封夹张纸条' }
      // Suggest one valid recipe for the actual letter. Never lock in a choice,
      // skip the player-operated station or leave a pot burning to get a clue.
      if (s.id == null) return { ...wish, suggest:1, label:'试试白山茶' }
      if (s.phase !== 'arrange' || s.sealed || s.heating || s.waxTime || evaluateWishOutcome(s).kind === 'perfect') return wish
      if (!getWishIntel(s.world,s.id).length) {
        const place = ['post','florist','noodles'][s.id]
        return visit(place,shopStops[place][0])
      }
      const recipe = s.id === 0 ? ['rain','lamp','photo'] : ['flower','lamp']
      const key = recipe.find(effect => !s.effects.includes(effect))
      if (!key || s.countdown) return wish
      if (key === 'flower') return {type:'station',key:'garden',label:'用小象浇花 ' + s.water + '/3'}
      return {type:'station',key,label: {rain:'落一场小雨',lamp:'让灯影重合',photo:'再拍一张合照'}[key]}
    }
    case 'm4': return step === 1 ? games : step === 2 ? {...wish, label:'完成星光扭蛋'} : wish
    case 's_pier':
      if (step === 0) return visit('town',['pier','去长桥敲铜钟'])
      if (step === 2) return {type:'voyage', label:'上晚风号值班'}
      break
    case 'c_mishap':
      if (s.id == null) return {...wish,suggest:0,label:'试试油纸伞'}
      if (s.id !== 0 || s.phase !== 'arrange' || s.sealed || s.effects.includes('wind')) return wish
      break
    case 'c_coop':
      if (s.phase !== 'arrange' || s.sealed || !s.paper || !s.wax || !s.effects.length) return wish
      break
  }
  return d.action
}

// Compute live status of all structured quests from game state + quest store.
export function evaluateQuests(s) {
  const w = s.world
  const q = ensureQuestStore(w)
  const clues = ensureClueStore(w)
  const endings = ensureEndingStore(w)
  const assists = w.assists || {}
  const delivered = s.delivered || []
  const deliveredMain = [0, 1, 2].filter((id) => delivered.includes(id)).length
  const anyPerfect = [0, 1, 2].some((id) => endings[id]?.includes('perfect'))
  const anyMishap = [0, 1, 2].some((id) => endings[id]?.includes('mishap'))
  const assistCount = Object.values(assists).filter(Boolean).length
  const arcadeCleared = countArcadeGrades(q, 'B')
  const arcadeS = countArcadeGrades(q, 'S')
  const sheltered = !!s.sharedUmbrella || q.stats.sheltered === true
  // While a reply is open the final shift is already in letters.
  const coopTotal =
    (s.phase === 'letter' ? 0 : (s.highFives || 0) +
    (s.hotPasses || 0) +
    (s.doubleSwaps || 0) +
    (s.duoSeal ? 1 : 0) +
    (s.rescued ? 1 : 0)) +
    (s.letters || []).reduce(
      (acc, l) => acc + (l.duoSeal ? 1 : 0) + (l.hotPasses || 0) + (l.doubleSwaps || 0) + (l.highFives || 0) + (l.rescued ? 1 : 0),
      0,
    )

  const defs = [
    // ================= MAIN STORY CHAIN =================
    {
      id: 'm1',
      category: 'main',
      title: '初到愿望阁 · 寄出第一封信',
      summary: '扭一颗心愿放进留声机，完成造景并寄出你的第一封心意回信。',
      rewardXp: 80,
      rewardStamps: 2,
      action: { type: 'station', key: 'dispenser', label: '去扭蛋机接单' },
      steps: [
        { label: '扭一颗心愿并放进留声机听心愿', done: s.id !== null || delivered.length > 0 },
        { label: '在阁楼完成造景并封好一封信', done: !!s.sealed || delivered.length > 0 },
        { label: '寄出或亲手送达第一封心意回信', done: delivered.length >= 1 },
      ],
    },
    {
      id: 'm2',
      category: 'main',
      title: '晚风街坊 · 逛小镇玩一局小游戏',
      summary: '走出愿望阁去 3D 晚风镇转转，体验店铺小游戏并再完成一单营业。',
      rewardXp: 100,
      rewardStamps: 3,
      action: { type: 'town', label: '走出 · 晚风镇' },
      steps: [
        { label: '走出愿望阁，漫步 3D 晚风镇', done: q.stats.visitedTown || s.zone === 'town' },
        { label: '在任意 1 款小游戏中拿到 B 级及以上', done: arcadeCleared >= 1 },
        { label: '累计送达 2 种不同心愿', done: deliveredMain >= 2 },
      ],
    },
    {
      id: 'm3',
      category: 'main',
      title: '心意信息素 · 解锁隐藏完美结局',
      summary: '从街坊或小店线索中捕获心意信息素，塞上亲笔小纸条，在阁楼定制隐藏完美结局与双人 CG！',
      rewardXp: 140,
      rewardStamps: 4,
      action: { type: 'arcade', game: 'darkroom', label: '玩暗房拉回倒影' },
      steps: [
        { label: '累计捕获至少 2 条「心意信息素」', done: clues.length >= 2 },
        { label: '封信前塞过至少 1 句亲笔小纸条', done: q.stats.slipsWritten >= 1 || !!s.playerNote || (s.letters || []).some((l) => !!l.playerNote) },
        { label: '达成任意 1 个「★ 隐藏完美结局」', done: anyPerfect },
      ],
    },
    {
      id: 'm4',
      category: 'main',
      title: '晚风镇的回声 · 开启星光扭蛋',
      summary: '帮全镇三对街坊送达心愿、逛遍小店助攻，解锁写着自己名字的星光扭蛋！',
      rewardXp: 200,
      rewardStamps: 6,
      action: { type: 'station', key: 'dispenser', label: '查看星光扭蛋' },
      steps: [
        { label: '送达全部 3 种心愿（油纸伞 / 白山茶 / 月亮）', done: deliveredMain >= 3 },
        { label: '完成至少 2 项店铺现场助攻或 3 款小游戏达标', done: assistCount >= 2 || arcadeCleared >= 3 },
        { label: '扭出并寄出专属「星光扭蛋」', done: delivered.includes(3) },
      ],
    },

    // ================= 6 MULTI-STEP TOWN & SHOP SIDE QUESTS =================
    {
      id: 's_umbrella',
      category: 'side',
      shop: 'quay',
      title: '晚风细雨 · 借走一把伞',
      summary: '在江岸叫一场雨，拿走陈屿或林夏的伞，看看谁会先走向对方。',
      rewardXp: 110,
      rewardStamps: 3,
      action: { type: 'rainMeet', label: '去江岸借伞' },
      steps: [
        { label: '在江岸唤起细雨，或在云雨工坊接一次雨水', done: !!s.townRain || sheltered || (s.effects || []).includes('rain') || hasGradeAtLeast(q, 'sharedUmbrella', 'B') },
        { label: '拿走陈屿或林夏的一把伞', done: s.rainMeet?.taken != null || sheltered || hasGradeAtLeast(q, 'sharedUmbrella', 'B') },
        { label: '等他们走到同一把伞下', done: sheltered },
      ],
    },
    {
      id: 's_noodles',
      category: 'side',
      shop: 'noodles',
      title: '晚风面馆 · 深夜加蛋红烧面',
      summary: '帮晚风面馆掌勺煮一碗热气腾腾的红烧面，再悄悄替夜班编辑许知留一瓶不冰的橘子汽水。',
      rewardXp: 95,
      rewardStamps: 3,
      action: { type: 'arcade', game: 'noodleCook', label: '开玩 · 深夜红烧面掌勺 🍜' },
      steps: [
        { label: '进 3D 晚风面馆查看汽水冰柜字条', done: q.stats.inspectedDetails.includes('fridge') || clues.includes('c5_notice') },
        { label: '游玩《深夜红烧面掌勺》达到 B 级及以上', done: hasGradeAtLeast(q, 'noodleCook', 'B') },
        { label: '悄悄递常温橘子汽水给许知（现场助攻）', done: !!assists.noodles },
      ],
    },
    {
      id: 's_florist',
      category: 'side',
      shop: 'florist',
      title: '花信铺 · 留给妈妈的白山茶',
      summary: '帮阿棠按客人的心愿花语扎出漂亮花束，再悄悄撕掉最里头那枝白山茶的价签！',
      rewardXp: 95,
      rewardStamps: 3,
      action: { type: 'arcade', game: 'bouquetCraft', label: '开玩 · 白山茶花束工坊 💐' },
      steps: [
        { label: '进 3D 花信铺听听柜台老式电话', done: q.stats.inspectedDetails.includes('phone') || clues.includes('c2_bottle') },
        { label: '游玩《白山茶花束工坊》达到 B 级及以上', done: hasGradeAtLeast(q, 'bouquetCraft', 'B') },
        { label: '悄悄撕掉白山茶价签（现场助攻）', done: !!assists.florist },
      ],
    },
    {
      id: 's_post',
      category: 'side',
      shop: 'post',
      title: '拾光照相馆 · 最后一格胶片',
      summary: '拿起复古 35mm 相机在暮色江岸抓拍 3 格心动瞬间，再替害羞的陈屿踩下快门线！',
      rewardXp: 95,
      rewardStamps: 3,
      action: { type: 'arcade', game: 'photoSnap', label: '开玩 · 江岸快门抓拍 📷' },
      steps: [
        { label: '进 3D 拾光照相馆查看三脚架取景框', done: q.stats.inspectedDetails.includes('tripod') || clues.includes('c0_glass') },
        { label: '游玩《江岸快门抓拍》达到 B 级及以上', done: hasGradeAtLeast(q, 'photoSnap', 'B') },
        { label: '踩下快门线偷拍合影或完成暗房底片对齐', done: !!assists.post || !!s.negativeAligned || hasGradeAtLeast(q, 'darkroom', 'B') },
      ],
    },
    {
      id: 's_tailor',
      category: 'side',
      shop: 'tailor',
      title: '祝岚裁缝铺 · 围裙兜里的山茶花',
      summary: '跟着祝岚的缝纫机节奏嗒嗒走线缝出一朵山茶布花，再悄悄塞进阿棠的围裙兜里。',
      rewardXp: 95,
      rewardStamps: 3,
      action: { type: 'arcade', game: 'tailorStitch', label: '开玩 · 缝纫机嗒嗒走线 🧵' },
      steps: [
        { label: '进 3D 祝岚裁缝铺看看门框身高刻痕', done: q.stats.inspectedDetails.includes('height') || clues.includes('c3_pocket') },
        { label: '游玩《缝纫机嗒嗒走线》达到 B 级及以上', done: hasGradeAtLeast(q, 'tailorStitch', 'B') },
        { label: '把刚缝好的布花悄悄夹进阿棠围裙兜', done: !!assists.tailor },
      ],
    },
    {
      id: 's_pier',
      category: 'side',
      shop: 'quay',
      title: '江岸渡口 · 乘晚风的纸飞机',
      summary: '敲响渡口铜钟，放飞纸飞机穿过花灯环。坐上晚风号帮周野值一次班，或留在岸上看一场街坊双人剧场。',
      rewardXp: 95,
      rewardStamps: 3,
      action: { type: 'arcade', game: 'paperPlane', label: '开玩 · 晚风纸飞机穿环 ✈️' },
      steps: [
        { label: '走到渡口长桥，敲响码头铜钟', done: q.stats.pierBellRung || s.pierBellAt > 0 },
        { label: '游玩《晚风纸飞机穿环》达到 B 级及以上', done: hasGradeAtLeast(q, 'paperPlane', 'B') },
        { label: '领到一枚船章，或看一次街坊双人剧场', done: !!w.voyage?.stamps.length || (w.duos || []).length >= 1 },
      ],
    },

    // ================= 3 SHIFT & ARCADE CHALLENGES =================
    {
      id: 'c_arcade_s',
      category: 'challenge',
      title: '晚风游乐王 · 拿下 3 个 S 级评价',
      summary: `从晚风镇的 ${ARCADE_GAMES.length} 款小游戏里任选 3 款，分别拿到 S 级。`,
      rewardXp: 160,
      rewardStamps: 5,
      action: { type: 'arcadeTab', label: '查看小游戏成绩' },
      steps: [
        { label: '在任意 1 款小游戏获得 S 级评价', done: arcadeS >= 1 },
        { label: '在任意 2 款小游戏获得 S 级评价', done: arcadeS >= 2 },
        { label: '在任意 3 款小游戏获得 S 级评价', done: arcadeS >= 3 },
      ],
    },
    {
      id: 'c_mishap',
      category: 'challenge',
      title: '喜剧人实习生 · 解锁搞笑乌龙彩蛋',
      summary: '试试反套路造景（例如第 1 单只吹大风不配雨和拍照），看一场让人笑出声的乌龙现场！',
      rewardXp: 100,
      rewardStamps: 3,
      action: { type: 'station', key: 'wind', label: '去风物作坊试试' },
      steps: [
        { label: '触发任意 1 个「⚡ 搞笑乌龙彩蛋」结局', done: anyMishap },
      ],
    },
    {
      id: 'c_coop',
      category: 'challenge',
      title: '默契拍档 · 巧手协作达人',
      summary: '和搭档配合完成击掌、越岛热传、凌空双换、同心双印或召唤饭团救援。',
      rewardXp: 110,
      rewardStamps: 3,
      action: { type: 'station', key: 'desk', label: '去封信台协作' },
      steps: [
        { label: '累计触发 1 次巧手协作或双人同心印', done: coopTotal >= 1 },
        { label: '累计触发 2 次巧手协作或双人同心印', done: coopTotal >= 2 },
      ],
    },
  ]

  const newlyCompleted = []
  const list = defs.map((d) => {
    // A finished challenge remains payable even when a new shift clears its transient counters.
    if (q.completed.includes(d.id) || q.claimed.includes(d.id)) {
      for (const step of d.steps) step.done = true
    }
    const doneSteps = d.steps.filter((st) => st.done).length
    const isComplete = doneSteps === d.steps.length
    const isClaimed = q.claimed.includes(d.id)
    if (isComplete && !q.completed.includes(d.id)) {
      q.completed.push(d.id)
      newlyCompleted.push(d)
    }
    return {
      ...d,
      action: missionAction(s, d, clues),
      doneSteps,
      totalSteps: d.steps.length,
      isComplete,
      isClaimed,
      canClaim: isComplete && !isClaimed,
    }
  })

  if (newlyCompleted.length) saveQuestProgress(q)

  const claimableCount = list.filter((d) => d.canClaim).length
  const claimedCount = list.filter((d) => d.isClaimed).length
  const rank = getRankInfo(q.xp)

  // Choose the smartest active quest to show on the live HUD tracker
  let active =
    (q.pinned && list.find((d) => d.id === q.pinned && !d.isClaimed)) ||
    (s.zone === 'town' && s.shop && list.find((d) => d.shop === s.shop && !d.isClaimed)) ||
    (s.zone === 'town' && !s.shop && list.find((d) => d.id === 's_pier' && !d.isClaimed)) ||
    list.find((d) => d.canClaim) ||
    list.find((d) => d.category === 'main' && !d.isClaimed) ||
    list.find((d) => !d.isClaimed) ||
    list[0]

  return {
    list,
    active,
    newlyCompleted,
    claimableCount,
    claimedCount,
    totalQuests: list.length,
    rank,
    stamps: q.stamps,
    arcade: q.arcade,
  }
}

export function claimQuestReward(s, questId) {
  const q = ensureQuestStore(s.world)
  const snap = evaluateQuests(s)
  const item = snap.list.find((d) => d.id === questId)
  if (!item || !item.canClaim) return null
  q.claimed.push(questId)
  const prevRank = getRankInfo(q.xp).level
  q.xp += item.rewardXp
  q.stamps += item.rewardStamps
  if (q.pinned === questId) q.pinned = null
  saveQuestProgress(q)
  const newRank = getRankInfo(q.xp)
  return {
    quest: item,
    xpGained: item.rewardXp,
    stampsGained: item.rewardStamps,
    rankedUp: newRank.level > prevRank,
    rank: newRank,
  }
}

export function pinQuest(s, questId) {
  const q = ensureQuestStore(s.world)
  q.pinned = q.pinned === questId ? null : questId
  saveQuestProgress(q)
  return q.pinned
}
