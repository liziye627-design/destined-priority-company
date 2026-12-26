import { isRaining, umbrellaColors, umbrellaOwners } from './rain.js'
// Unified Character Agent Client + Intelligent Offline Character Engine.
// When `npm run dev` runs on macOS with Apple Foundation Models (`data-dialogue="local"`),
// talks to the warm persistent Swift daemon at `/resident` for real structured AI replies,
// live two-character duo banter, ambient town thoughts, and personalized letter postscripts.
// When opened offline (standalone dist/index.html) or when local AI is busy/unavailable,
// seamlessly provides an expressive, clue-aware, context-reactive offline Character Agent
// so EVERY player gets the full interactive paper-note & duo-banter experience!

import { residents, favors, roomLabel } from './town.js'
import { actions } from './story.js'
import { castPersona, bondInfo } from './dialogue.js'
import { ensureClueStore, unlockIntelClue } from './intel.js'

const MOOD_TO_EXPR = { idle: 'idle', happy: 'happy', shy: 'shy', shock: 'shock', warm: 'happy', ask: 'idle' }
const sessionHistory = new Map() // npcId -> [{ q, a }]

export function isLocalAiAvailable() {
  return typeof document !== 'undefined' && document.body?.dataset?.dialogue === 'local'
}

export { ensureClueStore }

export function getUnlockedClues(world, npcId = null) {
  const unlocked = new Set(ensureClueStore(world))
  if (npcId == null) {
    return castPersona.flatMap((p, i) =>
      p.clues.map((c) => ({ ...c, npcId: i, unlocked: unlocked.has(c.id) })),
    )
  }
  return (castPersona[npcId]?.clues || []).map((c) => ({ ...c, npcId, unlocked: unlocked.has(c.id) }))
}

export function unlockClue(s, npcId, clueId) {
  return unlockIntelClue(s, npcId, clueId)
}

export function matchClueByText(s, npcId, text) {
  const store = ensureClueStore(s.world)
  const clues = castPersona[npcId]?.clues || []
  const hay = String(text || '')
  for (const c of clues) {
    if (store.includes(c.id)) continue
    if (c.keywords.some((kw) => hay.includes(kw))) return c
  }
  // Trust threshold auto-unlock if player is chatting warmly
  const trust = s.world.people[npcId]?.trust || 0
  for (const c of clues) {
    if (!store.includes(c.id) && trust >= c.minTrust) return c
  }
  return null
}

function rainTalk(s, n) {
  const m = s.rainMeet
  if (m?.taken == null || n.i > 1 || n.room || !isRaining(s)) return null
  const chen = n.i === 0
  if (m.sharedAt == null) {
    const lost = m.taken === n.i
    const line = lost
      ? (chen ? '蓝伞呢？镜头要进水了。' : '呀，我的杏黄伞！画本得藏好。')
      : (chen ? '林夏，来我这儿，蓝伞够大！' : '陈屿，快来我的杏黄伞下！')
    return { line, mood: lost ? 'shock' : 'warm' }
  }
  const line = m.taken === 0
    ? (chen ? '她的杏黄伞，把光也染暖了。' : '他在我伞下，忘了按快门。')
    : (chen ? '蓝伞再偏一点，就能遮住她的画本。' : '他把蓝伞全偏给我，右肩都湿了。')
  return { line, mood: 'shy' }
}

function buildWorldContext(s, n, lastChoice = '') {
  const ambient = (s.effects || []).filter((k) => k !== 'rain').map((k) => actions[k]?.short).filter(Boolean).join('、')
  const partner = s.world?.people?.[n.friend]
  const parts = [
    '你此刻在' + roomLabel(n.room) + '。',
    partner ? partner.name + '此刻在' + roomLabel(partner.room) + '。' : '',
    s.remaining === 0 ? '末班船已经开走。' : s.remaining != null && s.remaining <= 25 ? '末班船快开啦。' : '轮渡还在江上。',
  ]
  if (ambient) parts.push('阁楼窗外飘来了' + ambient + '。')
  if (s.linked) parts.push('江面挂起了一道彩虹。')
  if (s.servedAt > 0) parts.push('晚风面馆刚端出一碗热面。')
  if (s.petalsAt > 0) parts.push('花信铺飘起一阵山茶花雨。')
  if (s.sewnAt > 0) parts.push('裁缝铺刚缝好一朵新布花。')
  if (s.world?.done?.includes(n.i)) parts.push('你托实习生办的顺路心意已经送到。')
  if (isRaining(s)) parts.push('江边正下着雨。')
  const m = s.rainMeet
  if (m?.taken != null && n.i < 2) {
    const remaining = 1 - m.taken
    parts.push(umbrellaOwners[m.taken] + '的伞不见了，' + umbrellaOwners[remaining] + '还撑着' +
      umbrellaColors[remaining] + (m.sharedAt == null ? '，两人还没靠拢。' : '，两人已在同一把伞下。'))
  }
  if (lastChoice) parts.push(lastChoice)
  return parts.filter(Boolean).join('')
}

function offlineSoloReply(s, n, question = '') {
  const p = castPersona[n.i]
  const q = String(question || '').trim()
  const matchedClue = q ? matchClueByText(s, n.i, q) : null

  // Check if player mentions workshop effects, partner, or warm encouragement
  const partner = residents[n.friend]
  const warmWords = /加油|辛苦|陪你|别怕|勇敢|好看|喜欢|支持|摸鱼|慢慢|放心|一定|帮你|开心|夸/
  const teaseWords = /偷拍|嘴硬|脸红|告白|表白|暗恋|秘密|偷偷|心动|黑历史|芝麻/

  const weather = rainTalk(s, n)
  if (weather && (!q || /伞呢|伞去哪|谁的伞|谁在撑|淋湿/.test(q))) {
    return { ...weather, expr: MOOD_TO_EXPR[weather.mood], bondDelta: 0, suggestions: p.quickPrompts.slice(0, 2) }
  }

  if (!q) {
    const ambient = s.effects || []
    if (s.linked) {
      return {
        line: [
          '快看江面上那道彩虹！雨刚停灯一亮，连镜头都跟着暖起来了。',
          '彩虹映在桥影上啦——我得赶紧记在速写本边角！',
          '雨后挂彩虹啦！山茶花瓣上的水珠都在发光呢！',
          '彩虹配江风，难怪今儿连针脚都比平时顺手。',
          '哟，江面挂彩虹了！这班船的乘客今晚可赚大了。',
          '彩虹倒映在水面上的样子……好像真的值得停下来多看两分钟。',
        ][n.i],
        mood: 'warm',
        expr: 'happy',
        bondDelta: 0,
        suggestions: p.quickPrompts.slice(0, 2),
      }
    }
    if ((s.zone === 'town' ? isRaining(s) : ambient.includes('rain')) && s.id === n.wish) {
      return {
        line: [
          '窗外飘起小雨了……我特意多带了那把油纸伞。',
          '这场雨下得刚刚好，落在我画纸边上一点也没晕开。',
          '雨一下，店门口的白山茶香得连街对面都能闻见！',
          '雨点清清凉凉的，刚好替满街的花浇了水。',
          '小雨配渡船汽笛，今晚江风听着特别温柔。',
          '听着雨声，心里那根绷紧的弦好像突然松了半格。',
        ][n.i],
        mood: 'happy',
        expr: 'happy',
        bondDelta: 0,
        suggestions: p.quickPrompts.slice(0, 2),
      }
    }
    const note = n.mem.at(-1)
    return {
      line: note && note !== n.line ? note : p.catchphrase + ' ' + (n.completed ? '上回那封信我一直收在最贴身的地方。' : ''),
      mood: n.trust >= 3 ? 'warm' : 'idle',
      expr: n.trust >= 3 ? 'happy' : 'idle',
      bondDelta: 0,
      suggestions: p.quickPrompts.slice(0, 2),
    }
  }

  // Player sent a free-form paper note!
  if (matchedClue) {
    const responsesByClue = {
      c0_lens: '咳……你眼神怎么这么尖！这镜头我确实擦了三遍了，可一想到待会儿要见林夏，手指还是发凉。',
      c0_glass: '咦？！连去年夏天渡船窗玻璃的事你都猜到了？当时我真以为把合影拍糊了，才狠心裁掉右边……',
      c0_train: '别、别大声说出来！下周六九点四十二的票我确实偷偷查过了……你说，她会愿意等我出站吗？',
      c1_page47: '呀！你怎么知道第47页的？！正面只是两张空椅子，背面……背面要等某个笨蛋自己开口才准翻！',
      c1_clips: '居然被你发现了……那两只小木夹本来打算一边夹一张合照，一人带走江城，一人留在这里。',
      c1_shoulder: '嘘——小声点！去年在船上拍第二张的时候我才没睡着呢，偷偷挪了三次才刚好靠进他的倒影里。',
      c2_bottle: '哈哈被你抓个正着！那枝最圆的白山茶藏在最里头玻璃瓶里，谁买我都不卖，只给妈妈留着！',
      c2_petal: '对呀！妈妈嘴上老说随便，可旧线盒里压干的山茶花瓣不会骗人，她心里一定悄悄藏着春天。',
      c2_thimble: '呜哇，三岁拿顶针种芝麻的黑历史怎么传遍晚风镇啦！人家当时以为银顶针最亮，花能长得最快嘛！',
      c3_pocket: '瞧你心细的，连内衬那朵小布花都看出来啦。阿棠天天握花剪，兜底不缝厚一点很快就会磨破。',
      c3_scent: '呵呵，那点花香早就飘到我裁缝桌了。只是看她藏得那样认真，我就装不知道，等她亲手递过来。',
      c3_wine: '桂花酒酿我都温在锅里了，等她收了摊，你们小红帽小蓝帽也一块来端两碗暖暖手！',
      c4_gate: '哈哈，这都被你们打听出来啦！表叔每次看我举手势，就知道那位抱咖啡的姑娘还在坡上小跑呢。',
      c4_lamp: '咳……就是顺手换了个暖黄灯泡嘛。江雾大的时候，亮一点的灯比较像有人在岸边等你。',
      c4_ticket: '这张不印日期的船票我攒了大半个月——想告诉她，就算错过末班船，江面也永远给她留着位子。',
      c5_draft7: '被戳中痛处啦……替别人写「我爱你」文思泉涌，轮到对自己说句「今晚歇歇吧」，倒像卡了文。',
      c5_notice: '……其实我每次拐过街角，第一眼看见的就是渡口那盏最亮的暖黄灯。谢谢他一直没关掉。',
      c5_blankline: '「今晚不赶稿，吃碗热面看江风」——你俩批的这张摸鱼证明，我决定原封不动写进今晚那行空白里！',
    }
    return {
      line: responsesByClue[matchedClue.id] || matchedClue.text,
      mood: teaseWords.test(q) ? 'shy' : 'shock',
      expr: teaseWords.test(q) ? 'shy' : 'shock',
      bondDelta: 1,
      unlockedClue: matchedClue,
      suggestions: p.quickPrompts.filter((s) => s !== q).slice(0, 2),
    }
  }

  if (q.includes(partner.name)) {
    return {
      line: [
        `提到${partner.name}啊……她一低头画画，连江风吹乱碎发都顾不上理，我哪移得开镜头。`,
        `${partner.name}那家伙呀，嘴上总说在测光，其实镜头永远偏着我这边十五度。`,
        `妈妈嘴上总催我别乱挑花，其实我把${partner.name}最喜欢的那种白山茶藏得严严实实！`,
        `${partner.name}风风火火的，有你们在街上照应她，我这颗心放下一大半。`,
        `只要${partner.name}今晚别再百米冲刺赶船，能慢悠悠吹会儿江风，我就觉得值了。`,
        `${partner.name}总是笑得像晴天渡口，跟他待一会儿，连加完夜班的困意都散了一半。`,
      ][n.i],
      mood: 'shy',
      expr: 'shy',
      bondDelta: 1,
      suggestions: p.quickPrompts.slice(0, 2),
    }
  }

  if (/攻略|怎么|造景|秘籍|建议|雨|风|灯|花|拍照|饭团/.test(q)) {
    return {
      line: p.workshopTip.replace(/^造景秘籍：/, ''),
      mood: 'happy',
      expr: 'happy',
      bondDelta: 1,
      suggestions: p.quickPrompts.slice(0, 2),
    }
  }

  if (warmWords.test(q)) {
    return {
      line: [
        '听你这么说，我紧绷一晚上的肩膀好像真的松下来了……谢谢你们，实习生。',
        '你们俩真会安慰人呀，害我都想立刻把速写本翻出来多画一张笑脸了。',
        '嘿嘿，有小红帽小蓝帽替我撑腰，今晚给妈妈送花一定顺顺利利！',
        '好孩子，嘴真甜。忙完这一单，一定要记得给自己歇一口气。',
        '哈哈够意思！有你们这股热乎劲儿，今晚的晚风镇肯定到处都是好消息。',
        '谢谢你……这大概是今晚听过最暖和的一句话，比手里的热咖啡还管用。',
      ][n.i],
      mood: 'warm',
      expr: 'happy',
      bondDelta: 1,
      suggestions: p.quickPrompts.slice(0, 2),
    }
  }

  if (teaseWords.test(q)) {
    return {
      line: [
        '喂喂、实习生别乱起哄！我只是……只是觉得今晚的构图特别难得而已！',
        '哼，小实习生鬼主意真多！这种心事哪能随随便便被你套走呀。',
        '哎呀别逗我啦，再说下去我耳边这朵白山茶都要跟着脸红了！',
        '哈哈，你们这群小机灵鬼，连我这个老裁缝都敢打趣。',
        '咳咳，我这可是检票员的职业素养！才不是特意偏向谁呢！',
        '被你看穿啦？行吧，那这段悄悄话你可不许登到晚风镇头版哦。',
      ][n.i],
      mood: 'shy',
      expr: 'shy',
      bondDelta: 1,
      suggestions: p.quickPrompts.slice(0, 2),
    }
  }

  // Rich default character-voiced response
  const defaults = [
    `${p.catchphrase} 你问的这件事我记心里了，等今晚拍完这最后一格，我再慢慢讲给你听。`,
    `${p.catchphrase} 真巧，我刚在速写本角落也写下差不多的念头，看来我们挺有默契的。`,
    `${p.catchphrase} 对了，如果你路过阳台，记得多帮小象浇几次花，花香飘过来超好闻！`,
    `${p.catchphrase} 晚风镇的事啊，急不得，像缝衣裳一样一针一线慢慢来最稳当。`,
    `${p.catchphrase} 听着江面波浪声聊两句真痛快，有什么顺路差事随时喊我！`,
    `${p.catchphrase} 跟你聊这几句比喝两杯美式还提神——今晚我决定对自己好一点。`,
  ]
  return {
    line: defaults[n.i],
    mood: 'happy',
    expr: 'happy',
    bondDelta: 0,
    suggestions: p.quickPrompts.slice(0, 2),
  }
}

export async function askResidentAgent(s, n, { question = '', lastChoice = '', initialLine = '', signal } = {}) {
  const hist = sessionHistory.get(n.i) || []
  const now = buildWorldContext(s, n, lastChoice)
  const recent = n.mem.slice(-3).join(' ') || '初次见面。'
  const q = String(question || '').trim()

  let result = null
  let isAi = false

  if (isLocalAiAvailable()) {
    try {
      const res = await fetch('/resident', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'solo',
          i: n.i,
          intent: n.intent,
          trust: n.trust || 0,
          recent: recent.slice(-160),
          now: now.slice(-160),
          line: String(initialLine || n.line).slice(0, 140),
          question: q.slice(0, 72),
          history: hist.slice(-4),
        }),
        signal,
      })
      if (res.ok) {
        const data = await res.json()
        if (data?.line) {
          isAi = true
          result = {
            line: data.line,
            mood: data.mood || 'idle',
            expr: data.expr || MOOD_TO_EXPR[data.mood] || 'idle',
            bondDelta: Number(data.bondDelta) === 1 ? 1 : 0,
            suggestions:
              Array.isArray(data.suggestions) && data.suggestions.length
                ? data.suggestions
                : castPersona[n.i].quickPrompts.slice(0, 2),
          }
        }
      }
    } catch (err) {
      if (err?.name === 'AbortError') throw err
    }
  }

  if (!result) {
    result = offlineSoloReply(s, n, q)
  }

  // Unlock secret clue if player's question OR AI's reply touches a clue keyword!
  let unlockedClue = result.unlockedClue || null
  if (!unlockedClue && q) {
    const candidate = matchClueByText(s, n.i, q + ' ' + result.line)
    if (candidate && candidate.keywords.some((kw) => (q + ' ' + result.line).includes(kw))) {
      unlockedClue = candidate
    }
  }
  if (unlockedClue) {
    unlockedClue = unlockClue(s, n.i, unlockedClue.id)
  }

  // Apply bond delta & remember conversation turn!
  if (q) {
    hist.push({ q, a: result.line })
    if (hist.length > 6) hist.shift()
    sessionHistory.set(n.i, hist)
    if (result.bondDelta > 0) {
      n.trust = Math.min(9, (n.trust || 0) + result.bondDelta)
      const memo = `实习生递来纸条聊起「${q.slice(0, 14)}」，心里暖了不少。`
      if (n.mem.at(-1) !== memo) {
        n.mem.push(memo)
        if (n.mem.length > 5) n.mem.shift()
      }
    }
  }

  return {
    ...result,
    unlockedClue,
    isAi,
    engineLabel: isAi
      ? q
        ? '本机 AI Agent · 实时互动'
        : '本机 AI Agent · 心声补全'
      : q
        ? '镇民对话引擎 · 纸条回应'
        : '镇民手记 · ' + bondInfo(n.trust).label,
  }
}

function offlineDuoBanter(s, pairId, topic) {
  const idA = pairId * 2
  const idB = pairId * 2 + 1
  const t = String(topic || '').trim()

  const scripts = {
    0: [
      {
        match: /倒影|玻璃|渡船|去年/,
        clueId: 'c0_glass',
        beats: [
          { who: 0, mood: 'shock', expr: 'shock', partnerMood: 'happy', text: '等一下！你怎么连去年渡船窗玻璃那卷底片都知道？我当时真以为拍废了才裁掉的！' },
          { who: 1, mood: 'happy', expr: 'happy', partnerMood: 'shy', text: '噗，总算肯招了！那回我根本没睡着，挪了三次才把头刚好靠在你的倒影上呢。' },
        ],
      },
      {
        match: /相册|画册|谁先|心动|喜欢|告白/,
        clueId: 'c1_page47',
        beats: [
          { who: 1, mood: 'shy', expr: 'shy', partnerMood: 'shock', text: '咳，要说谁先藏心事，某人可是拍了四百多张全是同一个人，连胶卷老板都认识我了！' },
          { who: 0, mood: 'shy', expr: 'shy', partnerMood: 'happy', text: '那、那你速写本第47页背面画的是谁？实习生刚才都替我眨眼暗示了！' },
        ],
      },
      {
        match: /高铁|周六|接站|明天|未来/,
        clueId: 'c0_train',
        beats: [
          { who: 0, mood: 'warm', expr: 'happy', partnerMood: 'shy', text: '下周六上午九点四十二的班次我已经查好了——这次不是顺路，是专门去见你。' },
          { who: 1, mood: 'happy', expr: 'happy', partnerMood: 'warm', text: '那我八点五十就在出站口蹲着画第一稿！迟到一分钟，就罚你帮我背一整天画夹！' },
        ],
      },
    ],
    1: [
      {
        match: /线盒|花瓣|山茶|藏/,
        clueId: 'c2_petal',
        beats: [
          { who: 2, mood: 'happy', expr: 'happy', partnerMood: 'shy', text: '妈！实习生作证，你旧线盒里压着白山茶花瓣，以后再也不许说「随便什么花都行」啦！' },
          { who: 3, mood: 'shy', expr: 'shy', partnerMood: 'happy', text: '你这丫头，连我的针线盒都翻！……行行行，以后每年春天只收你挑的白山茶，成吧？' },
        ],
      },
      {
        match: /顶针|芝麻|三岁|黑历史/,
        clueId: 'c2_thimble',
        beats: [
          { who: 3, mood: 'happy', expr: 'happy', partnerMood: 'shock', text: '哈哈，三岁那年她捧着我的银顶针，天天拿小勺给三粒芝麻浇水，生怕它渴着呢！' },
          { who: 2, mood: 'shock', expr: 'shock', partnerMood: 'happy', text: '妈——！都说好不跟实习生提这事了！不过……那张旧合影挂在店门口其实还挺可爱的。' },
        ],
      },
      {
        match: /酒酿|收摊|休息|今晚/,
        clueId: 'c3_wine',
        beats: [
          { who: 2, mood: 'warm', expr: 'happy', partnerMood: 'happy', text: '二比一投票通过！我和两位实习生一致决定：祝大师今晚提前一小时收摊喝桂花酒酿！' },
          { who: 3, mood: 'warm', expr: 'happy', partnerMood: 'warm', text: '好好好，听你们年轻人的。多煮两碗，连阁楼里那只胖橘猫也分点小鱼干！' },
        ],
      },
    ],
    2: [
      {
        match: /暖黄|留灯|灯|渡口/,
        clueId: 'c4_lamp',
        beats: [
          { who: 5, mood: 'shy', expr: 'shy', partnerMood: 'shock', text: '周检票员，实习生都把你供出来了——渡口最边上那盏特别亮的暖黄灯，是不是专门换的？' },
          { who: 4, mood: 'shy', expr: 'shy', partnerMood: 'happy', text: '哎、哎呀！江风大雾气重，我换个亮一点的钨丝灯泡，顺便照照某位爱抱冷咖啡的编辑不行吗！' },
        ],
      },
      {
        match: /船票|返程|日期|末班/,
        clueId: 'c4_ticket',
        beats: [
          { who: 4, mood: 'warm', expr: 'happy', partnerMood: 'shy', text: '那张不印日期的返程票就替你揣着呢——哪天稿子写累了，随时过来坐一班不赶时间的船。' },
          { who: 5, mood: 'happy', expr: 'happy', partnerMood: 'warm', text: '那我可真当真了。以后谁再半夜催我改第八稿，我就亮出这张无限期船票跑路！' },
        ],
      },
      {
        match: /结局|空白|摸鱼|面/,
        clueId: 'c5_blankline',
        beats: [
          { who: 5, mood: 'warm', expr: 'happy', partnerMood: 'happy', text: '今晚空着的那一行，我打算写：「热面冒着白汽，末班船刚走，岸边刚好有人陪我吹风。」' },
          { who: 4, mood: 'happy', expr: 'happy', partnerMood: 'warm', text: '绝了大编辑！这句比你前七稿加起来都浪漫——走，趁面还热乎，我请你加个荷包蛋！' },
        ],
      },
    ],
  }

  const found = (scripts[pairId] || []).find((entry) => entry.match.test(t))
  if (found) {
    return {
      beats: found.beats,
      clueId: found.clueId,
      bondDelta: 1,
      memory: `实习生抛了「${t.slice(0, 14)}」的话头，${residents[idA].name}和${residents[idB].name}越聊越投机。`,
    }
  }

  // Dynamic fallback for arbitrary custom player topic
  const aName = residents[idA].name
  const bName = residents[idB].name
  return {
    beats: [
      {
        who: idA,
        mood: 'ask',
        expr: 'idle',
        partnerMood: 'happy',
        text: `听见实习生提「${t.slice(0, 14)}」了吗，${bName}？你刚才其实也正好在想这件事吧？`,
      },
      {
        who: idB,
        mood: 'happy',
        expr: 'happy',
        partnerMood: 'warm',
        text: `哪有呀，分明是你先忍不住笑出声的！不过既然两位实习生起头了，今晚就顺着这个聊吧。`,
      },
    ],
    bondDelta: 1,
    memory: `两位实习生在江边抛出「${t.slice(0, 14)}」，让${aName}和${bName}现场笑作一团。`,
  }
}

export async function askDuoBanterAgent(s, pairId, { topic, signal } = {}) {
  const cleanTopic = String(topic || '').trim().slice(0, 60)
  if (!cleanTopic) return null
  const idA = pairId * 2
  const idB = pairId * 2 + 1
  const npcA = s.world.people[idA]
  const npcB = s.world.people[idB]
  const now = buildWorldContext(s, npcA, '')

  let result = null
  let isAi = false

  if (isLocalAiAvailable()) {
    try {
      const res = await fetch('/resident', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'duo',
          pair: pairId,
          topic: cleanTopic,
          now: now.slice(-150),
          recentA: npcA.mem.slice(-2).join(' ').slice(-110),
          recentB: npcB.mem.slice(-2).join(' ').slice(-110),
        }),
        signal,
      })
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data?.beats) && data.beats.length >= 2) {
          isAi = true
          result = data
        }
      }
    } catch (err) {
      if (err?.name === 'AbortError') throw err
    }
  }

  if (!result) result = offlineDuoBanter(s, pairId, cleanTopic)

  // Unlock matching clue on either partner if topic or lines hit a secret!
  let unlockedClue = null
  const joined = cleanTopic + ' ' + result.beats.map((b) => b.text).join(' ')
  if (result.clueId) {
    const owner = castPersona[idA].clues.some((c) => c.id === result.clueId) ? idA : idB
    unlockedClue = unlockClue(s, owner, result.clueId)
  } else {
    for (const cid of [idA, idB]) {
      const cand = matchClueByText(s, cid, joined)
      if (cand && cand.keywords.some((kw) => joined.includes(kw))) {
        unlockedClue = unlockClue(s, cid, cand.id)
        if (unlockedClue) break
      }
    }
  }

  if (result.bondDelta > 0) {
    npcA.trust = Math.min(9, (npcA.trust || 0) + 1)
    npcB.trust = Math.min(9, (npcB.trust || 0) + 1)
  }

  return {
    beats: result.beats,
    memory: result.memory,
    bondDelta: result.bondDelta || 0,
    unlockedClue,
    isAi,
    engineLabel: isAi ? '本机 AI 双人即兴剧场' : '双人现场拌嘴',
  }
}

// Live Ambient Town Thought Bubbles above residents both outdoors and inside 3D shops!
export function localAmbientThought(s, n) {
  const w = s.world
  const weather = rainTalk(s, n)
  if (weather) return weather
  if (n.reaction && w.elapsed < n.reactionUntil) {
    return { line: n.reaction.slice(0, 24), mood: 'happy' }
  }
  if (n.aiGoal?.thought && w.elapsed < n.aiGoal.until) {
    return { line: n.aiGoal.thought.slice(0, 22), mood: 'warm' }
  }
  const partner = w.people[n.friend]
  const sameRoom = (n.room || null) === (partner.room || null)
  const nearPartner = sameRoom && Math.hypot(n.x - partner.x, n.z - partner.z) < 2.6
  const carryingGift = w.favor && w.favor.to === n.i && s.players.some((p) => p.held === 7)
  if (carryingGift) {
    return { line: '咦，实习生手里拿的是给我的吗？', mood: 'happy' }
  }
  if (s.sealed && [1, 3, 5][s.id] === n.i) {
    return { line: '好像闻到火漆信封的香味了…', mood: 'warm' }
  }
  if (s.linked) {
    return {
      line: [
        '彩虹落在桥上了，快抓拍！',
        '彩虹的颜色刚好配速写本！',
        '彩虹下的白山茶好亮呀✿',
        '这虹光真吉利。',
        '江面挂虹啦，船上都在拍！',
        '彩虹倒影真好看，歇一分钟吧。',
      ][n.i],
      mood: 'warm',
    }
  }
  if (nearPartner) {
    return {
      line: [
        '林夏就在旁边，先稳住快门…',
        '笨蛋摄影师又在装测光啦♪',
        '趁妈妈没注意悄悄递花！',
        '这丫头鬼点子全写在脸上。',
        '她今天没跑着赶船，太好了！',
        '他在旁边，今晚的风都慢了。',
      ][n.i],
      mood: 'shy',
    }
  }
  // Room-grounded ambient thoughts so indoor residents talk about their real 3D surroundings!
  const indoorLines = {
    noodles: {
      5: s.servedAt > 0 ? '窗边这碗热面冒着白汽，真香！' : '靠窗等一碗热面，顺便歇歇眼…',
      4: '偷偷看看许知今天有没有好好吃面',
    },
    florist: {
      2: '最里头玻璃瓶的白山茶开满啦✿',
      1: '挑枚压花书签夹进画册背面♪',
      5: '给周野订的小雏菊挑最精神的一朵',
      3: '帮阿棠把花篮丝带再系紧些',
    },
    post: {
      0: '暗房红灯亮着，把最后一格留给今天',
      1: '这两把木椅挨得这么近，真笨拙呀♪',
      3: '三岁那张顶针合影洗出来真可爱',
    },
    tailor: {
      3: '围裙兜底缝厚些，阿棠才不磨手',
      2: '门框上又长高一截，该我量妈妈啦',
    },
  }
  if (n.room && indoorLines[n.room]?.[n.i]) {
    return { line: indoorLines[n.room][n.i], mood: 'idle' }
  }
  const pool = [
    ['这最后一格胶片留给谁好呢…', '再擦一遍镜头应该够亮了吧', '桥灯一亮，江风都变温柔了'],
    ['第47页留白要不要再添两笔？', '行李箱好像装不下晚风镇的风', '小红帽小蓝帽跑得好欢实呀♪'],
    ['最里头那枝白山茶开满啦✿', '什么时候妈妈才能早点收摊呢', '花香飘过去妈妈肯定会笑！'],
    ['给阿棠围裙兜再加两道线脚', '今晚煮一锅热桂花酒酿吧', '外头风凉，实习生别着凉了'],
    ['离岸汽笛还能帮她多等十秒！', '把最边上那盏暖黄灯再擦亮些', '汉阳江滩的回声听着真爽快'],
    ['第七稿告白到底怎么收尾呀…', '这杯咖啡再不喝就要凉掉咯', '今晚真的可以允许自己摸鱼吗'],
  ][n.i]
  const idx = Math.floor((w.elapsed / 9 + n.i * 1.7) % pool.length)
  return { line: pool[idx], mood: 'idle' }
}

// Autonomous persona-driven room & intent decision (AI Agent + offline persona fallback)
export function offlineResidentDecision(s, n) {
  const w = s.world
  const partner = w.people[n.friend]
  const weather = rainTalk(s, n)
  if (weather) return { room: null, intent: n.intent, thought: weather.line, isAi: false }
  if (n.i === 5 && s.servedAt > 0 && n.room !== 'noodles') {
    return { room: 'noodles', intent: '闻到面香回面馆', thought: '靠窗那碗热面好像盛好了！', isAi: false }
  }
  if (n.i === 4 && partner.room === 'noodles' && (s.remaining == null || s.remaining > 28)) {
    return { room: 'noodles', intent: '去面馆看许知吃面', thought: '顺路去面馆瞧瞧她吃上热面没', isAi: false }
  }
  if (n.i === 0 && isRaining(s)) {
    return { room: null, intent: '撑伞到江岸找林夏', thought: '下雨了，得赶紧把油纸伞送过去', isAi: false }
  }
  if (n.i === 1 && partner.room === 'post') {
    return { room: 'post', intent: '去照相馆看双人椅', thought: '趁他不注意去照相馆瞄一眼♪', isAi: false }
  }
  if (n.i === 2 && s.sewnAt > 0) {
    return { room: 'tailor', intent: '回裁缝铺看新布花', thought: '听见妈妈缝纫机响，去看看✿', isAi: false }
  }
  if (n.i === 3 && s.petalsAt > 0) {
    return { room: 'florist', intent: '去花信铺闻山茶香', thought: '山茶香气飘过来了，去瞧瞧阿棠', isAi: false }
  }
  const personaRooms = [
    [
      { room: 'post', intent: '回暗房核对底片', thought: '暗房红灯底下最适合静静想她' },
      { room: null, intent: '去江岸测桥灯光线', thought: '江面桥灯刚亮，去试一格曝光' },
    ],
    [
      { room: null, intent: '在江岸速写大桥', thought: '趁晚风正好，再补两笔桥影' },
      { room: 'florist', intent: '去花信铺挑压花', thought: '想挑枚好看的花瓣夹进画册' },
      { room: 'post', intent: '去照相馆看木椅', thought: '去看看那两把椅子有没有挪近' },
    ],
    [
      { room: 'florist', intent: '守着店里白山茶', thought: '这枝白山茶绝不卖给别人✿' },
      { room: 'tailor', intent: '去裁缝铺催妈妈歇息', thought: '拉妈妈早点收摊喝热酒酿！' },
    ],
    [
      { room: 'tailor', intent: '回裁缝铺缝围裙兜', thought: '针脚再走密些才结实' },
      { room: 'post', intent: '去照相馆看旧合影', thought: '去问问阿棠三岁那张合影洗好没' },
    ],
    [
      { room: null, intent: '回渡口守暖黄灯', thought: '江雾起来了，得把渡口灯擦亮' },
      { room: 'noodles', intent: '溜进面馆看热面', thought: '顺路帮她看看面馆还有没有热汤' },
    ],
    [
      { room: 'noodles', intent: '回面馆靠窗吃热面', thought: '今晚先吃热面，稿子放一边吧' },
      { room: 'florist', intent: '去花信铺看小雏菊', thought: '想给渡口留一朵亮堂的小雏菊' },
      { room: null, intent: '去江岸吹吹晚风', thought: '出去走走，顺便看那盏暖黄灯' },
    ],
  ][n.i]
  const pick = personaRooms.find((c) => c.room !== (n.room || null)) || personaRooms[0]
  return { ...pick, isAi: false }
}

export async function askResidentDecision(s, n, { allowAi = true, signal } = {}) {
  const partner = s.world.people[n.friend]
  if (allowAi && isLocalAiAvailable()) {
    const events = [
      isRaining(s) ? '江边正下小雨' : '',
      s.linked ? '江面挂起彩虹' : '',
      s.servedAt > 0 ? '晚风面馆刚煮好热面' : '',
      s.petalsAt > 0 ? '花信铺刚飘起山茶花雨' : '',
      s.sewnAt > 0 ? '裁缝铺刚缝好一朵新布花' : '',
      s.remaining != null && s.remaining <= 25 ? '末班轮渡快离岸了' : '',
    ]
      .filter(Boolean)
      .join('；')
    try {
      const res = await fetch('/resident', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'decide',
          i: n.i,
          room: n.room || 'quay',
          partnerRoom: partner?.room || 'quay',
          events: events || '晚风轻吹，四家小店亮着暖灯。',
          recent: n.mem.slice(-2).join(' ').slice(-110),
        }),
        signal,
      })
      if (res.ok) {
        const data = await res.json()
        if (data?.intent) {
          return {
            room: data.room ?? null,
            intent: data.intent,
            thought: data.thought || '',
            isAi: true,
          }
        }
      }
    } catch (err) {
      if (err?.name === 'AbortError') throw err
    }
  }
  return offlineResidentDecision(s, n)
}

export function applyResidentDecision(s, n, decision, duration = 22) {
  if (!n || !decision?.intent) return false
  const w = s.world
  n.aiGoal = {
    room: decision.room ?? null,
    intent: decision.intent,
    thought: decision.thought || '',
    until: w.elapsed + duration,
    isAi: !!decision.isAi,
  }
  w.replan = true
  return true
}

export async function askAmbientThought(s, n, { allowAi = false, signal } = {}) {
  if (allowAi && isLocalAiAvailable()) {
    try {
      const res = await fetch('/resident', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'thought',
          i: n.i,
          intent: n.intent,
          now: buildWorldContext(s, n, '').slice(-110),
        }),
        signal,
      })
      if (res.ok) {
        const data = await res.json()
        if (data?.line) return { line: data.line, mood: data.mood || 'idle', isAi: true }
      }
    } catch {}
  }
  return { ...localAmbientThought(s, n), isAi: false }
}

// Personalized Letter Postscript (`手写附言`) reacting strictly to the player's actual playthrough + handwritten slip!
export function localLetterPostscript(r) {
  if (!r) return ''
  if (r.id === 3) {
    return '附言：愿每一个替别人点亮灯火的夜晚，你也能被温柔接住。—— 饭团踩章认证'
  }
  const note = String(r.playerNote || '').trim()
  if (note) {
    if (r.id === 0) {
      if (/夸|镜头|拍照|别擦/.test(note))
        return `附言：看到信封里你们塞的小纸条「${note}」我差点笑出声——陈屿红着耳朵念了两遍，立刻乖乖把镜头放下夸我啦！`
      if (/47|画册|背面|画/.test(note))
        return `附言：谁告诉你们纸条上写「${note}」的？！陈屿刚一翻到背面就呆住了，看来两位实习生真有读心术♪`
      return `附言：你们塞在信封里的那句「${note}」我们都看见啦——他脸红着把纸条夹进了第 47 页旁边，说要留作纪念！`
    }
    if (r.id === 1) {
      if (/价签|钱|贵|撕/.test(note))
        return `附言：妈妈拆信时掉出你们写的「${note}」，一边笑着点我额头一边真把白山茶别在衣领上啦✿`
      if (/酒酿|早点|关门|歇|休息/.test(note))
        return `附言：看见小纸条上的「${note}」，妈妈破天荒拉下了卷帘门，说今晚给小红帽小蓝帽也留两碗热酒酿！`
      return `附言：信封里掉出那句「${note}」，妈妈念完眼角全笑出了花——她说两位实习生比我还贴心呢✿`
    }
    if (r.id === 2) {
      if (/摸鱼|不改|休息|面|荷包蛋|汤/.test(note))
        return `附言：收到你们亲手签发的纸条「${note}」！遵命，第七稿今晚原地停工，我已经坐在面馆多加了个溏心荷包蛋！`
      if (/汽水|冰|常温|橘子/.test(note))
        return `附言：看到纸条里写「${note}」心头一下子暖透了——那瓶不冰的橘子汽水刚刚好，谢谢你们替我留神。`
      return `附言：拆信时掉出你们塞的「${note}」，周野在渡口灯下陪我笑了好半天——这句小纸条我夹进手账首页啦。`
    }
  }
  if (r.outcome === 'perfect') {
    return (
      [
        '附言：怎么连第 47 页和彩虹合影都刚好撞在一起？你们阁楼是不是偷偷藏着读心术呀！',
        '附言：妈妈一直嘀咕说花香来得太巧了——她特意给小红帽小蓝帽各留了一碗热桂花酒酿！',
        '附言：那瓶没冰过的橘子汽水刚刚好。真奇怪，好像有人把我的心事提前悄悄记在了小本子上。',
      ][r.id] || ''
    )
  }
  if (r.outcome === 'mishap') {
    return (
      [
        '附言：虽然差点在江风里表演平地摔，但这一场乌龙把我们四年的僵局一口气吹散啦，谢了！',
        '附言：虽然藏花计划彻底败露，但妈妈笑得比任何时候都开心——下次大风别吹这么猛就好！',
        '附言：全船乘客签名的“强制休假批条”我打算裱在工位上，这大概是史上最棒的一次乌龙！',
      ][r.id] || ''
    )
  }
  const bits = []
  if (r.negativeAligned) bits.push('暗房里拉回来的那格窗玻璃倒影，让我第一次看见他站在我身后的样子')
  if (r.camelliaWax) bits.push('信封上的火漆居然飘着淡淡的白山茶香，妈妈闻了半天舍不得敲开')
  if (r.clockHushed) bits.push('听说你们替我按慢了渡口铜钟，今晚的晚风果然走得比平时温柔三倍')
  if (r.shopAssist) bits.push('而且你们悄悄在镇上小店做的神助攻，我们可都发觉啦')
  if (r.duoSeal) bits.push('信封上那枚金色同心双印，我摸了好久舍不得拆')
  if (r.rescued) bits.push('右下角那枚圆圆的小橘猫爪印，我打算夹进书里当幸运符')
  if (r.linked) bits.push('屋檐下那道雨后彩虹，大概是我们今年见过最像电影的一帧')
  if (r.hotPasses || r.doubleSwaps) bits.push('听说你们在阁楼里把火漆抛得像杂技一样精彩，真厉害呀')
  if (r.method === 'hand') bits.push('谢谢你们顶着晚风亲自跑来渡口递信，信纸都还是温的')
  else if (r.late) bits.push('虽然错过了昨晚那班船，但清晨的江光配这封信反而刚刚好')
  if (!bits.length) {
    return [
      '附言：等下周六见面，我一定请两位实习生喝江边最甜的桂花酸梅汤！',
      '附言：妈妈把你们的帽子夸了一整晚，有空一定要来花信铺喝热酒酿哦。',
      '附言：谢谢命中注定有限公司的「允许慢走批条」，明晚我也早十分钟出门。',
    ][r.id] || ''
  }
  return '附言：' + bits.slice(0, 2).join('；') + '。'
}

export async function askLetterPostscript(r, { signal } = {}) {
  const fallback = localLetterPostscript(r)
  if (!r || r.id === 3 || !isLocalAiAvailable()) return { text: fallback, isAi: false }
  const whoIdx = [1, 2, 5][r.id] ?? 1
  const effectNames = (r.effects || []).map((k) => actions[k]?.short).filter(Boolean).join('、')
  const facts = [
    effectNames ? '阁楼造景：' + effectNames : '简单真挚的一封信',
    r.negativeAligned ? '实习生在暗房对齐底片，拉回了窗玻璃里被裁掉的倒影' : '',
    r.camelliaWax ? '实习生往封蜡锅里抛入白山茶花瓣，火漆满是山茶花香' : '',
    r.clockHushed ? '实习生轻摇铜铃把末班轮渡钟声放慢了，让我不用赶路' : '',
    r.shopAssist ? '实习生还在镇上小店悄悄做了现场神助攻' : '',
    r.duoSeal ? '实习生并肩盖了金色同心双印' : '',
    r.linked ? '小雨与花灯让江面出现彩虹' : '',
    r.rescued ? '橘猫饭团叼回了飞走的信纸并留下小爪印' : '',
    r.method === 'hand' ? '实习生亲自送到江岸手里' : r.late ? '错过末班船，次日清晨收到' : '赶在末班轮渡离岸前寄出',
  ]
    .filter(Boolean)
    .join('；')
  try {
    const res = await fetch('/resident', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'postscript',
        i: whoIdx,
        facts,
        playerNote: r.playerNote || '',
      }),
      signal,
    })
    if (res.ok) {
      const data = await res.json()
      if (data?.line) return { text: '附言：' + data.line, isAi: true }
    }
  } catch {}
  return { text: fallback, isAi: false }
}
