import { readFileSync } from 'node:fs'
import { collectSpeech, wishSpeech } from './catalog.mjs'
import { voiceMetadata } from './media.mjs'
import { cuts as small } from '../../src/cuts.js'
import { wishes } from '../../src/story.js'

const read = (name) => JSON.parse(readFileSync(new URL('../../media/reels/' + name, import.meta.url)))
const cast = read('actors.json'), style = read('series_bible.json')
const samples = read('voices/original/index.json').samples
const actor = (speaker) => speaker === '面馆老板' ? '老板' : speaker
const special = {
  'A03-2': '低着头澄清，前半句还带点急。停一下，发觉自己说漏了心事，「我自己」轻一点，别拖长。',
  'A03-3': '先把请求交代清楚，再试探着等回答。最后四个字像回过头小声补给柜台里的人听。',
  'A03-5': '从半掩的门缝里补一句，眼睛看着橘猫，忍住笑，声音不要飘远。',
  'A06h': '刚想挽留，话已经脱口而出。后半句靠近才放轻，别用力煽情。',
  'A07': '隔着暗房门，先用玩笑遮掩，再停下来听。话说完留一点气息，不替门外的人回答。',
  'A12': '电话还通着，被风打断再接下去。舍不得挂电话，轻轻说完。录制时保留清晰干声。',
  'B26a': '隔着信纸回忆手指碰到的那一瞬。声音贴近，不拉长句尾。',
}
function acting(line) {
  const role = actor(line.speaker)
  const identity = style.characters.find(c => c.name === role)?.voice ||
    cast[role]?.direction || '温暖的中性叙述声，像读给身边的朋友听。'
  const cue = line.cues[0]
  const how = special[cue] || special[cue.split('-')[0]] ||
    (cue.startsWith('心愿-') ? '独自拆开信，轻声说给一个人听。' :
      /[？?]$/.test(line.text) ? '看着对方，真的在等回答。收尾自然，别每个字都上扬。' :
      /……/.test(line.text) ? '犹豫时只留一口气的空隙，随后说下去。' :
      /！$/.test(line.text) ? '随动作带出一点急切，音量克制，别喊破音。' :
      '按口语短句呼吸，像对眼前熟人说话，句末放松，避免播音腔。')
  return [identity.replace(/。$/, '') + '。', how].join('')
}

export function audioPlan(book) {
  const locations = new Map()
  for (const r of book.scenes)
    for (const x of r.lines) locations.set(x.cue, { cue: x.cue, scene: r.id, title: r.title,
      trigger: r.trigger, guard: x.guard || '', clip: x.clip, time: x.time, exact: x.exact })
  const lookup = (cue, l) => {
    if (locations.has(cue)) return locations.get(cue)
    const [,id,n] = cue.split('-')
    if (cue.startsWith('短片-') && small[id]) {
      const item = small[id]
      const target = book.scenes.find(r=>r.id === id)
      return { cue, scene:id, title:item.title, trigger: target?.trigger || item.time,
        context: '主游戏短场 · ' + item.time }
    }
    if (!cue.startsWith('心愿-') || !wishes[id-1]) throw Error('找不到触发位置 '+cue)
    const w = wishes[id-1]
    return { cue, title:w.title, time:l.time, trigger: n === '来信' ?
      '愿望阁里靠近或拾起「'+w.name+'」' : '星光扭蛋放映玩家相册，第'+n+'张' }
  }
  const script = collectSpeech(), extras = wishSpeech()
  const tasks = [...script,...extras].map(l => {
    const voice = voiceMetadata(l.id)
    const role = actor(l.speaker)
    const uses = l.cues.map(c=>lookup(c,l))
    const lengths = uses.filter(u=>u.time).map(u=>u.time[1]-u.time[0])
    const limit = lengths.length ? Number(Math.min(...lengths).toFixed(3)) : null
    const link = samples[role] ? '原声对听/'+samples[role].file : undefined
    return { id:l.id, speaker:l.speaker, actor:role, text:l.text,
      category:l.cues[0].startsWith('心愿-')?'主游戏来信与相册':'互动剧场与短场',
      uses, limit, reference:link, direction:acting(l),
      status:voice ? '已录' : '待可灵配音', voice:voice ?? null,
      prompt: voice ? undefined : ['普通话，单人干声。',acting(l),
        limit ? '整句含收尾控制在 '+limit+' 秒以内，不抢拍。' : '',
        '只说引号里的话，不读角色名或提示。无配乐、无环境音、无其他人声。', '「'+l.text+'」'].join('') }
  })
  if (new Set(tasks.map(t=>t.id)).size !== tasks.length) throw Error('录音编号重复')
  const pending=tasks.filter(t=>!t.voice)
  const actors = [...new Set(tasks.map(t=>t.actor))].map(name=>({
    name, count:pending.filter(t=>t.actor===name).length,
    reference:samples[name]?.file, boundVoiceId:null }))
  return {
    tool:'text_to_audio', status:'未提交', actors,
    instructions:'角色标识只用于同角归组，未绑定可灵音色。先通过账号能力检查，再核对每句可用时长与声线。旧回忆沿用原声。完成的录音经对听确认后才能上线。',
    scriptSlots:script.length, envelopeSlots:extras.length, recorded:tasks.length-pending.length,
    originals:new Set(tasks.filter(t=>t.voice).map(t=>t.voice.sha256)).size,
    pending:pending.length, tasks,
  }
}
export function exportAudio(book, csv, save) {
  const plan=audioPlan(book)
  save('可灵录音清单.json',JSON.stringify(plan,null,2))
  csv('待可灵配音.csv',[
    ['编号','范围','角色','同一音色','原文','使用位置','触发条件','条件分支','分镜','起止秒','最长秒数','对听样本','表演提示','纯音频提示词'],
    ...plan.tasks.filter(t=>!t.voice).map(t=>[t.id,t.category,t.speaker,t.actor,t.text,
      t.uses.map(u=>u.cue+' '+u.title).join(' / '),
      [...new Set(t.uses.map(u=>u.trigger))].join(' / '),
      t.uses.map(u=>u.guard).filter(Boolean).join(' / '),
      t.uses.map(u=>u.clip).filter(Boolean).join(' / '),
      t.uses.filter(u=>u.time).map(u=>u.time.join('–')).join(' / '),
      t.limit,t.reference,t.direction,t.prompt])
  ])
  const effects = read('foley/index.json')
  csv('可灵音效剪辑表.csv',[
    ['位置','对象','声音来源','原片或样本','用途与补录方向'],
    ...book.screenings.program.map(p=>[p.id,p.name,p.id==='A01'?'可灵原片同期声':'可灵原片采样剪辑',
      p.id==='A01'?'两次江边原片':'江边两次原片与已定的15秒版',
      ({A01:'保留定版',A03:'笔尖、取相单、两枚硬币',A05:'唱针轻落、翻页、铅笔',
        A13:'相纸、隔窗轻敲、客车开出',B26a:'信封、描图、听筒',P09a:'棘轮、纸烟花、猫爪轻拍'})[p.id]]),
    ...book.wishScreenings.program.map(p=>[p.key,p.name,'可灵原片同期声',p.key+'.mp4','保留心愿旁白，未重新绑定音色']),
    ...Object.entries(effects).map(([key,v])=>[key,v.title,'可灵原片采样剪辑','江边两次原片',
      (v.kind==='control'?'交互反馈 · ':'剧情线索 · ')+v.duration+' 秒'])
  ])
  save('声音制作说明.md',[
    '# 晚风镇的声音','',
    '## 已能听见','',
    '江边版以《差一点》15 秒版为准，六句对白、停顿和换气都取自可灵原片。五场小剧场只从这两次原片里剪声音，回忆复用定版原句。纸张、车站、烟花等声音由相近的衣料、江风、金属和脚步声剪接，仍可按《可灵音效剪辑表.csv》补录独立音效。三封心愿保留各自可灵原片的旁白，林夏的旁白与江边是不同录制，尚无统一音色编号。','',
    '## 逐句录音','',
    '《可灵录音清单.json》有 '+plan.scriptSlots+' 个剧场及短场编号和 '+plan.envelopeSlots+' 个来信与相册编号。'+plan.recorded+' 个已匹配，来自 '+plan.originals+' 段不同录音。另有 '+plan.pending+' 条待录，列在《待可灵配音.csv》。完整心愿片的旁白不计入逐句库。没有可听录音的台词随字幕计时，不朗读动作、手写字或玩家存档。','',
    '## 补录顺序','',
    '先录 A03 林夏的取相单。听过「我想跟你拍一张」，紧接着听「我不要他们贴出去」。语气应当接得上，像是她在解释，最后才承认自己想留一张。再录 A06h 和 A07，沿用陈屿与林夏各自确认过的声线。老板和面馆老板共用一位演员。','',
    '可灵纯音频入口尚未对当前账号开放。此清单没有提交任务。只有账号实际提供 text_to_audio 后再核对参数、时长与费用。先确认声线，每句只保留一条通过听审的干声。没有时长上限的台词随声音走，分镜有上限的条目逐句核对出入点。字幕保留原文，不靠加速挤进镜头。','',
    '试排表中的「待可灵配音」时段可听见环境和动作声，尚未有人声。A01 已录六句。其余位置及点击试听以清单为准。所有声音随游戏或制片页离线播放。'
  ].join('\n'))
}
