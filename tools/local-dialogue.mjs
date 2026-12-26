import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { residents, roomLabel } from '../src/town.js'
import { castPersona } from '../src/dialogue.js'

const VALID_MOODS = new Set(['idle', 'happy', 'shy', 'shock', 'warm', 'ask'])
const VALID_ROOMS = new Set(['quay', 'noodles', 'florist', 'post', 'tailor'])
const MOOD_TO_EXPR = { idle: 'idle', happy: 'happy', shy: 'shy', shock: 'shock', warm: 'happy', ask: 'idle' }
const BAD_OUTPUT = /[<>{}]|作为AI|语言模型|无法回答|我是一个|^抱歉|OpenAI|ChatGPT|Apple Intelligence/i

function cleanText(raw, maxLen = 68) {
  return String(raw || '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^\s*(?:LINE|台词|对白|回复|陈屿|林夏|阿棠|祝岚|周野|许知)\s*[:：]\s*/i, '')
    .replace(/^["“「『（(]+|["”」』）)]+$/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen)
}

function validChineseLine(text, maxLen = 76) {
  return (
    typeof text === 'string' &&
    text.length >= 4 &&
    text.length <= maxLen &&
    /[\u4e00-\u9fff]/.test(text) &&
    !BAD_OUTPUT.test(text)
  )
}

function parseStructuredReply(raw, fallbackLine = '') {
  const lines = String(raw || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•\d.)、\s]+/, '').replace(/\*\*/g, '').trim())
    .filter(Boolean)
  let mood = 'idle'
  let bondDelta = 0
  let line = ''
  let suggestions = []
  for (const l of lines) {
    const mMood = /^MOOD\s*[:：]\s*([a-z]+)/i.exec(l)
    if (mMood) {
      const m = mMood[1].toLowerCase()
      if (VALID_MOODS.has(m)) mood = m
      continue
    }
    const mBond = /^BOND\s*[:：]\s*([01])/i.exec(l)
    if (mBond) {
      bondDelta = Number(mBond[1]) === 1 ? 1 : 0
      continue
    }
    const mLine = /^LINE\s*[:：]\s*(.+)$/i.exec(l)
    if (mLine) {
      line = cleanText(mLine[1], 68)
      continue
    }
    const mNext = /^NEXT\s*[:：]\s*(.+)$/i.exec(l)
    if (mNext) {
      suggestions = mNext[1]
        .split(/[|｜/／]+/)
        .map((s) => cleanText(s, 22))
        .filter((s) => validChineseLine(s, 24))
        .slice(0, 2)
      continue
    }
  }
  // Graceful fallback if the model answered directly without field headers
  if (!line && lines.length) {
    const candidate = lines.find((l) => !/^(MOOD|BOND|NEXT)\s*[:：]/i.test(l) && /[\u4e00-\u9fff]/.test(l))
    const plain = cleanText(candidate || '', 68)
    if (validChineseLine(plain, 68)) line = plain
  }
  if (!validChineseLine(line, 68) || line === fallbackLine) return null
  return {
    line,
    mood,
    expr: MOOD_TO_EXPR[mood] || 'idle',
    bondDelta,
    suggestions,
  }
}

function parseDecision(raw) {
  const lines = String(raw || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  let roomKey = ''
  let intent = ''
  let thought = ''
  const mapRoom = (val) => {
    const low = String(val || '').toLowerCase()
    if (VALID_ROOMS.has(low)) return low
    if (/noodle|面馆/.test(low)) return 'noodles'
    if (/florist|花信|花店/.test(low)) return 'florist'
    if (/post|照相|暗房/.test(low)) return 'post'
    if (/tailor|裁缝/.test(low)) return 'tailor'
    if (/quay|江岸|渡口|广场|江边/.test(low)) return 'quay'
    return ''
  }
  for (const l of lines) {
    const mRoom = /^ROOM\s*[:：]\s*(.+)$/i.exec(l)
    if (mRoom) {
      const r = mapRoom(mRoom[1])
      if (r) roomKey = r
      continue
    }
    const mIntent = /^INTENT\s*[:：]\s*(.+)$/i.exec(l)
    if (mIntent) {
      intent = cleanText(mIntent[1], 18)
      continue
    }
    const mThought = /^THOUGHT\s*[:：]\s*(.+)$/i.exec(l)
    if (mThought) {
      thought = cleanText(mThought[1], 26)
      continue
    }
  }
  if (!roomKey) roomKey = mapRoom(raw) || 'quay'
  if (!validChineseLine(intent, 20) && validChineseLine(thought, 20)) intent = thought.slice(0, 14)
  if (!roomKey || !validChineseLine(intent, 20)) return null
  return {
    room: roomKey === 'quay' ? null : roomKey,
    roomKey,
    intent,
    thought: validChineseLine(thought, 26) ? thought : '',
  }
}

function personaBrief(idx, question = '') {
  const r = residents[idx]
  const p = castPersona[idx]
  const askSecret = /倒影|玻璃|渡船|47|木夹|线盒|花瓣|顶针|芝麻|暖黄|船票|返程|七稿|摸鱼/.test(question)
  return [
    `你是${r.name}（${r.job}）。`,
    `性格与语气：${r.voice}。`,
    p ? `日常习惯：${p.habit}。` : '',
    p ? `心愿方向：${p.coreDesire}。` : '',
    askSecret && p ? `若实习生追问细节，可以含蓄回应一点心事，但保持含蓄不把全部秘密一次说死。` : '聊日常、心情、眼前景象或彼此关系即可，不要主动剧透深层秘密。',
  ]
    .filter(Boolean)
    .join('\n')
}

export function startDialogue() {
  if (process.platform !== 'darwin' || process.env.RIVER_AI === 'off') return null
  const dir = mkdtempSync(join(tmpdir(), 'river-dialogue-')),
    bin = join(dir, 'reader')

  const compiled = spawnSync('swiftc', ['-parse-as-library', 'tools/Resident.swift', '-o', bin], {
    timeout: 35000,
  })
  if (
    compiled.status !== 0 ||
    spawnSync(bin, ['--probe'], { timeout: 6000, encoding: 'utf8' }).stdout?.trim() !== 'ready'
  ) {
    rmSync(dir, { force: true, recursive: true })
    return null
  }

  // Persistent warm Swift daemon so Foundation Models stays hot in RAM (~1.4s latency).
  let worker = null
  let workerReady = false
  let buffer = ''
  let seq = 0
  let queue = Promise.resolve()
  const inflight = new Map()

  function failAll(reason) {
    for (const [id, entry] of inflight) {
      clearTimeout(entry.timer)
      entry.reject(new Error(reason))
      inflight.delete(id)
    }
  }

  function ensureWorker() {
    if (worker && !worker.killed && worker.exitCode === null) return worker
    workerReady = false
    buffer = ''
    worker = spawn(bin, ['--daemon'], { stdio: ['pipe', 'pipe', 'ignore'] })
    worker.stdout.setEncoding('utf8').on('data', (chunk) => {
      buffer += chunk
      let nl
      while ((nl = buffer.indexOf('\n')) >= 0) {
        const raw = buffer.slice(0, nl).trim()
        buffer = buffer.slice(nl + 1)
        if (!raw) continue
        try {
          const msg = JSON.parse(raw)
          if (msg.ready) {
            workerReady = true
            continue
          }
          const entry = inflight.get(msg.id)
          if (entry) {
            clearTimeout(entry.timer)
            inflight.delete(msg.id)
            if (msg.ok) entry.resolve(msg.text)
            else entry.reject(new Error(msg.error || 'model error'))
          }
        } catch {}
      }
    })
    worker.on('exit', () => {
      workerReady = false
      worker = null
      failAll('worker exited')
    })
    worker.stdin.on('error', () => {})
    return worker
  }

  // Warm up immediately on server boot!
  ensureWorker()

  function cleanup() {
    failAll('shutdown')
    if (worker) {
      try {
        worker.kill()
      } catch {}
      worker = null
    }
    rmSync(dir, { force: true, recursive: true })
  }
  process.once('exit', cleanup)

  function askDaemon({ instructions, prompt, temperature = 0.52, maxTokens = 160, timeoutMs = 14000 }) {
    const task = () =>
      new Promise((resolve, reject) => {
        const proc = ensureWorker()
        const id = 'r' + ++seq
        const limit = workerReady ? timeoutMs : Math.max(timeoutMs, 24000)
        const timer = setTimeout(() => {
          inflight.delete(id)
          reject(new Error('timeout'))
        }, limit)
        inflight.set(id, { resolve, reject, timer })
        try {
          proc.stdin.write(JSON.stringify({ id, instructions, prompt, temperature, maxTokens }) + '\n')
        } catch (err) {
          clearTimeout(timer)
          inflight.delete(id)
          reject(err)
        }
      })
    // Serialize calls cleanly to the single warm Apple Foundation Models worker to avoid contention.
    const next = queue.then(task, task)
    queue = next.catch(() => {})
    return next
  }

  let activeHttp = 0

  const SOLO_INSTRUCTIONS = [
    '你是武汉江边晚风镇的一位居民，正在和「命中注定有限公司」的两位实习生面对面聊天。',
    '要求：第一人称自然中文口语，有鲜活情绪起伏（害羞、打趣、惊讶或温柔），紧扣实习生刚说的话作答，绝不照抄设定原句或重复上一句的开头。',
    '绝不编造未发生的物品或改动世界设定，绝不跳出角色或提及AI/模型。',
    '严格按以下4行格式回复，不要加引号、序号、代码块或多余解释：',
    'MOOD: <idle|happy|shy|shock|warm|ask>',
    'BOND: <0|1>',
    'LINE: <14到38个汉字的新鲜口语对白>',
    'NEXT: <两条实习生可以顺着追问的简短中文小纸条，用竖线|分隔，每条7到15字>',
  ].join('\n')

  const DUO_INSTRUCTIONS = [
    '你正在扮演武汉江边晚风镇的一位居民，和搭档同框拌嘴，旁边两位实习生刚抛来一个话题。',
    '要求：第一人称鲜活口语，直接对实习生或搭档吐槽、脸红反驳或温柔接茬，绝不照抄人物设定原句，也不要用固定套话开头。',
    '只依据现有故事事实，绝不编造未达成的结局或跳出角色。',
    '严格按以下3行格式回复，不要加引号或多余解释：',
    'MOOD: <idle|happy|shy|shock|warm|ask>',
    'BOND: <0|1>',
    'LINE: <14到36个汉字的鲜活口语对白>',
  ].join('\n')

  const THOUGHT_INSTRUCTIONS = [
    '你是武汉江边晚风镇的居民，请写一句此刻心里闪过的简短心声或嘀咕。',
    '严格按以下2行格式回复，不要加引号或解释：',
    'MOOD: <idle|happy|shy|shock|warm|ask>',
    'LINE: <8到18个汉字的口语心声>',
  ].join('\n')

  const PS_INSTRUCTIONS = [
    '你是武汉江边晚风镇的一位居民，刚收到命中注定有限公司送来的信，要在回信末尾亲手补一句简短的「手写附言」。',
    '只能提及本次实际发生过的画面、协作细节，或直接回应实习生悄悄塞进信封的亲笔小纸条，温暖俏皮走心，不要编造其他物件。',
    '只输出这一句中文附言，16到40个汉字，不加「附言：」前缀和引号。',
  ].join('\n')

  const DECIDE_INSTRUCTIONS = [
    '你是武汉江边晚风镇的一位居民，正根据自己的性格、日常习惯和眼下镇上的动静，自主决定接下来要去哪个地点做什么。',
    '可选地点仅有以下五个英文键：',
    '- quay（江岸渡口：吹江风、看渡船、速写、检票）',
    '- noodles（晚风面馆：吃热面、看汽水冰柜）',
    '- florist（花信铺：照看白山茶、挑花束、接电话）',
    '- post（拾光照相馆：暗房洗底片、看双人椅子与老相机）',
    '- tailor（祝岚裁缝铺：缝衣裳、挑布料、看门框身高刻痕）',
    '严格按以下3行格式输出，不要加引号、序号或解释：',
    'ROOM: <quay|noodles|florist|post|tailor>',
    'INTENT: <6到12个汉字的此刻打算，如「回照相馆擦镜头」>',
    'THOUGHT: <8到18个汉字的第一人称心声>',
  ].join('\n')

  const handler = async (req, res) => {
    const send = (code, payload = { line: '' }) => {
      if (res.writableEnded || res.destroyed) return
      res.writeHead(code, { 'content-type': 'application/json;charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify(payload))
    }
    if (
      req.method !== 'POST' ||
      req.headers.origin !== 'http://' + req.headers.host ||
      !/^127\.0\.0\.1:\d+$/.test(req.headers.host) ||
      req.headers['content-type'] !== 'application/json'
    )
      return send(403)
    if (activeHttp >= 3) return send(429)

    let data = ''
    req.setEncoding('utf8')
    for await (const chunk of req) {
      data += chunk.toString()
      if (data.length > 4800) return send(413)
    }
    let d
    try {
      d = JSON.parse(data)
    } catch {
      return send(400)
    }

    const mode = typeof d?.mode === 'string' ? d.mode : 'solo'
    activeHttp++
    try {
      // ----- MODE 1: SOLO CHARACTER AGENT -----
      if (mode === 'solo') {
        const n = Number.isInteger(d?.i) && residents[d.i]
        if (
          !n ||
          ![d.line, d.now, d.recent, d.intent].every((v) => typeof v === 'string' && v.length <= 180)
        )
          return send(400)
        const question = typeof d.question === 'string' ? d.question.slice(0, 80) : ''
        const history = Array.isArray(d.history)
          ? d.history
              .slice(-4)
              .filter((h) => typeof h?.q === 'string' && typeof h?.a === 'string')
              .map((h) => `实习生：「${h.q.slice(0, 48)}」→ 你：「${h.a.slice(0, 56)}」`)
              .join('\n')
          : ''
        const trust = Math.max(0, Math.min(9, Number(d.trust) || 0))
        const prompt = [
          personaBrief(n.i, question),
          `目前你对实习生的信赖度：${trust}/9（数值越高越愿意吐露真话）。`,
          `此刻你：${d.intent}`,
          `记得的事：${d.recent}`,
          `眼前情景：${d.now}`,
          history ? `刚才的几句闲聊：\n${history}` : '',
          `你上一句刚说：${d.line}`,
          question
            ? `实习生刚递来一张小纸条写着：「${question}」请用新鲜自然的口语直接回答这句话，若对方真诚暖心或切中你的心事，把 BOND 标为 1。`
            : '实习生在认真听你说话。请换一种说法自然补一句眼前的感受或小想法，不要重复上一句，BOND 标为 0。',
        ]
          .filter(Boolean)
          .join('\n')

        const raw = await askDaemon({
          instructions: SOLO_INSTRUCTIONS,
          prompt,
          temperature: question ? 0.68 : 0.62,
          maxTokens: 170,
          timeoutMs: 11500,
        })
        const parsed = parseStructuredReply(raw, d.line)
        if (!parsed) return send(200, { line: '' })
        return send(200, { ...parsed, source: 'local-ai', warm: workerReady })
      }

      // ----- MODE 2: LIVE 2-CHARACTER DUO BANTER AGENT -----
      if (mode === 'duo') {
        const pair = Number.isInteger(d?.pair) && d.pair >= 0 && d.pair <= 2 ? d.pair : -1
        if (pair < 0) return send(400)
        const topic = typeof d.topic === 'string' ? d.topic.trim().slice(0, 64) : ''
        const now = typeof d.now === 'string' ? d.now.slice(0, 160) : '江风吹过晚风镇。'
        if (!topic) return send(400)
        const idA = pair * 2
        const idB = pair * 2 + 1
        const npcA = residents[idA]
        const npcB = residents[idB]
        const recentA = typeof d.recentA === 'string' ? d.recentA.slice(0, 120) : ''
        const recentB = typeof d.recentB === 'string' ? d.recentB.slice(0, 120) : ''

        const askDuoTurn = async (prompt, temperature) => {
          for (let attempt = 0; attempt < 2; attempt++) {
            const raw = await askDaemon({
              instructions: DUO_INSTRUCTIONS,
              prompt,
              temperature: attempt === 0 ? temperature : Math.max(0.45, temperature - 0.16),
              maxTokens: 155,
              timeoutMs: 12000,
            })
            const parsed = parseStructuredReply(raw)
            if (parsed) return parsed
          }
          return null
        }

        const promptA = [
          personaBrief(idA, topic),
          `你的搭档${npcB.name}就站在你对面。`,
          `眼前情景：${now}`,
          recentA ? `你记得：${recentA}` : '',
          `实习生起哄抛来话题：「${topic}」请用自然口语先开口接茬或顺便看向${npcB.name}！`,
        ]
          .filter(Boolean)
          .join('\n')
        const parsedA = await askDuoTurn(promptA, 0.7)
        if (!parsedA) return send(200, { beats: [] })

        const promptB = [
          personaBrief(idB, topic),
          `你的搭档${npcA.name}就站在你对面。`,
          `眼前情景：${now}`,
          recentB ? `你记得：${recentB}` : '',
          `实习生刚才抛来话题：「${topic}」`,
          `${npcA.name}刚刚脱口而出：「${parsedA.line}」`,
          `请立刻接住${npcA.name}的话（可以拆台、脸红反驳或温柔顺着接），把气氛推向高潮！`,
        ]
          .filter(Boolean)
          .join('\n')
        const parsedB = await askDuoTurn(promptB, 0.72)
        if (!parsedB) return send(200, { beats: [] })

        return send(200, {
          beats: [
            {
              who: idA,
              text: parsedA.line,
              mood: parsedA.mood,
              expr: parsedA.expr,
              partnerMood: parsedB.mood === 'shock' ? 'shock' : 'ask',
            },
            {
              who: idB,
              text: parsedB.line,
              mood: parsedB.mood,
              expr: parsedB.expr,
              partnerMood: parsedA.mood === 'shy' ? 'shy' : 'happy',
            },
          ],
          bondDelta: parsedA.bondDelta || parsedB.bondDelta ? 1 : 0,
          memory: `实习生抛了「${topic.slice(0, 14)}」的话头，${npcA.name}和${npcB.name}在江边现场拌起嘴来。`,
          source: 'local-ai',
        })
      }

      // ----- MODE 3: AMBIENT TOWN THOUGHT BUBBLE -----
      if (mode === 'thought') {
        const n = Number.isInteger(d?.i) && residents[d.i]
        if (!n) return send(400)
        const intent = typeof d.intent === 'string' ? d.intent.slice(0, 60) : ''
        const now = typeof d.now === 'string' ? d.now.slice(0, 120) : ''
        const prompt = [
          personaBrief(n.i),
          `此刻你正在：${intent}`,
          now ? `眼前情况：${now}` : '',
          '写一句8到18字的自言自语气泡。',
        ]
          .filter(Boolean)
          .join('\n')
        const raw = await askDaemon({
          instructions: THOUGHT_INSTRUCTIONS,
          prompt,
          temperature: 0.58,
          maxTokens: 70,
          timeoutMs: 11000,
        })
        const parsed = parseStructuredReply(raw)
        if (!parsed) return send(200, { line: '' })
        const concise =
          parsed.line.length <= 26 ? parsed.line : (parsed.line.split(/[。！？；]/)[0] || parsed.line).slice(0, 24)
        if (!validChineseLine(concise, 26)) return send(200, { line: '' })
        return send(200, { line: concise, mood: parsed.mood, source: 'local-ai' })
      }

      // ----- MODE 4: PERSONALIZED LETTER POSTSCRIPT -----
      if (mode === 'postscript') {
        const whoIdx = Number.isInteger(d?.i) && residents[d.i] ? d.i : 1
        const facts = typeof d.facts === 'string' ? d.facts.slice(0, 240) : ''
        const playerNote = typeof d.playerNote === 'string' ? cleanText(d.playerNote, 26) : ''
        if (!facts) return send(400)
        const prompt = [
          personaBrief(whoIdx),
          `本次寄信实际发生的事实：${facts}`,
          playerNote
            ? `实习生封信前还偷偷往信封里塞了一张亲笔小纸条写着：「${playerNote}」。请务必在附言里直接读出并接住这句小纸条（可脸红、打趣或温暖回应）！`
            : '请在回信末尾写一句16到38字的温暖手写附言。',
        ].join('\n')
        const raw = await askDaemon({
          instructions: PS_INSTRUCTIONS,
          prompt,
          temperature: playerNote ? 0.62 : 0.52,
          maxTokens: 100,
          timeoutMs: 10500,
        })
        let line = cleanText(raw, 56)
        const lastEnd = Math.max(line.lastIndexOf('。'), line.lastIndexOf('！'), line.lastIndexOf('？'), line.lastIndexOf('♪'), line.lastIndexOf('✿'))
        if (lastEnd >= 10) line = line.slice(0, lastEnd + 1)
        if (!validChineseLine(line, 56)) return send(200, { line: '' })
        return send(200, { line, source: 'local-ai' })
      }

      // ----- MODE 5: AUTONOMOUS PERSONA ROOM & INTENT DECISION -----
      if (mode === 'decide') {
        const n = Number.isInteger(d?.i) && residents[d.i]
        if (!n) return send(400)
        const curRoom = VALID_ROOMS.has(d.room) ? d.room : 'quay'
        const partner = residents[n.friend]
        const partnerRoom = VALID_ROOMS.has(d.partnerRoom) ? d.partnerRoom : 'quay'
        const events = typeof d.events === 'string' ? d.events.slice(0, 140) : '晚风轻吹，镇上亮起暖灯。'
        const recent = typeof d.recent === 'string' ? d.recent.slice(0, 120) : ''
        const prompt = [
          personaBrief(n.i),
          `你此刻在：${roomLabel(curRoom === 'quay' ? null : curRoom)}（${curRoom}）。`,
          `${partner.name}此刻在：${roomLabel(partnerRoom === 'quay' ? null : partnerRoom)}（${partnerRoom}）。`,
          `镇上眼下的动静：${events}`,
          recent ? `最近记得：${recent}` : '',
          '请按你的人设自然决定接下来是留在原地还是去另一家店/江岸，给出 ROOM、INTENT、THOUGHT。',
        ]
          .filter(Boolean)
          .join('\n')
        const raw = await askDaemon({
          instructions: DECIDE_INSTRUCTIONS,
          prompt,
          temperature: 0.62,
          maxTokens: 105,
          timeoutMs: 12500,
        })
        const parsed = parseDecision(raw)
        if (!parsed) return send(200, { intent: '' })
        return send(200, { ...parsed, source: 'local-ai' })
      }

      return send(400)
    } catch {
      return send(200, mode === 'duo' ? { beats: [] } : { line: '' })
    } finally {
      activeHttp--
    }
  }

  handler.close = cleanup
  return handler
}
