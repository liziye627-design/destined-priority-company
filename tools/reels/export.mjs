import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { script, registry, entries, titles } from '../../src/reels/story.js'
import { places, voices } from '../../src/reels/scene.js'
import { combinations } from '../../src/reels/saturday.js'
import { condition, pathOf, ownerName, optionGuard, incoming } from '../../src/reels/conditions.js'
import { traceRoutes } from './routes.mjs'
import { collectSpeech } from './catalog.mjs'
import { voiceMetadata } from './media.mjs'
import { exportAudio } from './audio-plan.mjs'
import { plans } from './shot-list.mjs'
import { bible, promptFor } from './prompt.mjs'
import { continuationSheet } from './mini/continuity.mjs'
import { effectOf } from '../../src/reels/staging.js'
import { gameRules } from '../../src/reels/main-rules.js'

const chapters = ['', '等一下，先别松手', '对面有人吗？']
const documentTitles = ['', '互动剧本与玩法第四稿', '互动剧本第五稿·第二章']
const readAsset = (name) => JSON.parse(readFileSync(new URL('../../media/reels/' + name, import.meta.url)))
const printTarget = (id) => (id === 'shelf' ? '目录' : id + ' ' + registry.get(id).title)
const who = (a) => (a.owner === undefined ? '' : ownerName(a.owner) + ' · ')
const only = (text) => (text ? '〔' + text + '〕' : '')
const arriving = (row) => {
  if (row.deliver === 'photo') return '实交的印样放进旧相袋，第二章按这一张开场。'
  if (row.deliver)
    return ['flower', 'shoes'].includes(row.deliver)
      ? '收到白布边，次日可回访母女。'
      : '收到票夹，次日可回访渡口搭档。'
  if (row.duet) return '一人选照片，一人选画，两边都夹好才能洗试样。'
  if (row.proof) return '这还是试样。换画不寄出，选定寄法才收到回信。'
  if (row.delivered)
    return (
      '已寄出 ' +
      row.delivered +
      '，下个周六可赴约 ' +
      printTarget(combinations.find((x) => x.id === row.delivered).next) +
      '。'
    )
  if (row.keepsake)
    return (
      '赴约完成。再开门时可见' + { book: '小书', tape: '磁带', breakfast: '十点的约定' }[row.keepsake] + '。'
    )
  return (
    {
      B01: '重开本章，重排本轮早餐和周六约定，沿用旧相袋。',
      A05: '本次新委托从空胶卷开始。',
      A07r: '轮到上一格底片，曝光次数不变。',
      B21: '进入电话后，未赴的周六约定收束。',
    }[row.id] || ''
  )
}

export { gameRules }
export function createBook(routes = traceRoutes()) {
  if (routes.failures.length) throw Error('剧场有断路 ' + routes.failures.join('、'))
  const takes = readAsset('delivery_manifest.json')
  const video = readAsset('selected.json')
  const mini = readAsset('encore.json')
  const screenings = readAsset('screenings.json')
  const features = { A01: video.A01short, ...mini }
  const performance = (id) => {
    const item = features[id]
    return item && (id === 'A01' ? '可灵原声' : item.mode) + ' ' + item.duration + ' 秒'
  }
  const foley = readAsset('foley/index.json')
  const sounds = new Map(collectSpeech().flatMap((x) => {
    const item = voiceMetadata(x.id) ?? { id: x.id }
    return x.cues.map((c) => [c, item])
  }))
  const cuts = plans.map((p) => ({
    ...p,
    prompt: promptFor(p),
    source: p.cast.map((i) => bible.characters[i].portrait),
    performers: p.cast.map((i) => bible.characters[i].name),
    status: performance(p.id) || '分镜待拍',
    trigger: registry.get(p.scene).trigger,
    ref: registry.get(p.scene).chapter + '·' + registry.get(p.scene).page,
  }))
  const scenes = script.map((r) => {
    const shots = cuts.filter((x) => x.scene === r.id)
    const arrive = arriving(r)
    const options = r.choices.map((a, i) => ({
      ...a,
      guard: optionGuard(r, i),
      seat: ownerName(a.owner),
      destination: printTarget(a.to),
      route: pathOf(routes.actions.get(a)),
    }))
    const access = [
      ...(entries.includes(r.id) ? ['从目录进入'] : []),
      ...incoming[r.id].map((x) => x.from + ' · ' + who(x) + x.label + only(x.guard)),
    ]
    const lines = r.lines.map((x, i) => {
      const n = i + 1,
        cue = r.id + '-' + n
      const clip = shots.find((p) => p.span[0] <= n && n <= p.span[1])
      // A recollection on a silent action is not a reading of the written line.
      const exact = features[r.id]?.cues.find((c) => c[4] === i && c[2] === x.speaker && c[3] === x.text)
      const slot = clip?.lines.find((t) => t[2] === x.speaker && t[3] === x.text)
      const voice = sounds.get(cue)
      const type = voices.includes(x.speaker) ? '对白' : x.speaker ? '画面文字' : '动作'
      const sound = effectOf(r, x)
      return {
        ...x,
        n,
        cue,
        type,
        guard: condition(x.test),
        voiceId: voice?.id,
        audio: voice?.source ? voice.id : undefined,
        voiceSource: voice ? ({ 'kling-native': '可灵原声', 'kling-audio': '可灵配音' }[voice.source] || '待可灵配音') : undefined,
        voiceSha256: voice?.sha256,
        duration: voice?.duration,
        foley: sound ? { key: sound, ...foley[sound] } : undefined,
        clip: clip?.id,
        time: exact ? exact.slice(0, 2) : slot?.slice(0, 2),
        exact: !!exact,
        route: x.test ? pathOf(routes.spoken.get(x)) : undefined,
      }
    })
    return {
      ...r,
      lines,
      options,
      choices: undefined,
      access,
      arrive,
      address: places[r.place],
      chapterTitle: chapters[r.chapter],
      part: titles[r.id[0]],
      source: documentTitles[r.chapter],
      route: pathOf(routes.scenes.get(r.id)),
      shots: shots.map((c) => c.id),
      mode: performance(r.id) || (shots.length ? '逐句演出 · 已拆分镜' : '逐句演出'),
      screening: screenings.program.find((p) => p.id === r.id),
    }
  })
  const lines = scenes.flatMap((r) => r.lines)
  const summary = {
    scenes: scenes.length,
    beats: lines.length,
    choices: scenes.reduce((a, r) => a + r.options.length, 0),
    dialogue: lines.filter((x) => x.type === '对白').length,
    uniqueDialogue: new Set(lines.filter((x) => x.voiceId).map((x) => x.voiceId)).size,
    voiceSlots: collectSpeech().length,
    voices: new Set([...sounds.values()].filter(x => x?.sha256).map((x) => x.id)).size,
    recordedDialogue: lines.filter(x=>x.audio).length,
    clips: cuts.length,
    seconds: cuts.reduce((a, p) => a + p.seconds, 0),
  }
  return {
    name: bible.project,
    chapters,
    summary,
    gameRules,
    screenings,
    wishScreenings: readAsset('wishes/manifest.json'),
    mini,
    combinations,
    scenes,
    cuts,
    takes,
    edit: readAsset('edit.json'),
    shortEdit: readAsset('edit-15.json'),
  }
}

const csvValue = (value) => {
  const text = String(value ?? '')
  // No cell from the script should be mistaken for an Excel formula.
  return '"' + (/^[=+@\-\t\r]/.test(text) ? "'" : '') + text.replaceAll('"', '""') + '"'
}
export function exportBook(routes, dir = 'dist/剧场制片') {
  mkdirSync(dir, { recursive: true })
  const save = (file, text) => writeFileSync(join(dir, file), text + '\n')
  const csv = (file, rows) => save(file, '\ufeff' + rows.map((r) => r.map(csvValue).join(',')).join('\r\n'))
  const result = createBook(routes)
  const { summary: s, scenes, cuts, takes } = result
  exportAudio(result, csv, save)
  save('双章剧本.json', JSON.stringify(result, null, 2))
  save('可灵任务回执.json', JSON.stringify(takes, null, 2))
  const outputEdit = (filename, { fps, segments }) => csv(filename, [
    [
      '镜头',
      '成片起帧',
      '成片止帧（不含）',
      '起秒',
      '止秒',
      '原片',
      '原片起帧',
      '原片止帧（不含）',
      '画面',
      '帧率',
      '声音',
    ],
    ...segments.map(({ at, until, take, start, end, action }, i) => [
      i + 1,
      at,
      until,
      (at / fps).toFixed(3),
      (until / fps).toFixed(3),
      '官方无角标导出/A01-take' + take + '.mp4',
      start,
      end,
      action,
      fps,
      '默认播放 15 秒可灵原声，可切至 20 秒可灵原声。',
    ]),
  ])
  outputEdit('开场剪辑表.csv', result.edit)
  outputEdit('开场剪辑表·15秒.csv', result.shortEdit)
  csv('小剧场放映表.csv', [
    ['场次', '片名', '连映起秒', '时长（秒）', '画面与声音', '触发条件', '一种走法', '片中对白', '成片文件'],
    ...result.screenings.program.map(({ id, name, at, duration, file }) => {
      const row = scenes.find((s) => s.id === id)
      const short = result.mini[id]
      const lines = short?.cues ?? result.shortEdit.cues
      return [id, name, at, duration, short?.notes || '可灵原声，取自同一版六句对白。', row.trigger, row.route,
        lines.map(([a, b, role, line]) => a + '–' + b + ' 秒　' + role + '　' + line).join('\n') || '无对白', file]
    }),
  ])
  csv('主游戏自动放映.csv', [['时机', '条件', '短场编号', '后续'], ...gameRules])
  csv('心愿放映表.csv', [
    ['心愿', '片名', '连映起秒', '时长（秒）', '首次开场与放映条件', '旁白时码', '选片页定位', '成片文件'],
    ...result.wishScreenings.program.map(({ key, name, at, duration, file, cues }) => {
      const rule = gameRules.find(row => row[2].startsWith('《' + name + '》'))
      if (!rule) throw Error('心愿缺少放映条件 ' + key)
      return [rule[0].replace(/的心愿$/, ''), name, at, duration, rule[1] + rule[3],
        cues.map(([a,b,role,line]) => a + '–' + b + ' 秒　' + role + '　' + line).join('\n'),
        '#' + key, file]
    }),
  ])
  csv('场次触发表.csv', [
    [
      '场次',
      '标题',
      '原稿章节',
      '原稿页',
      '篇目',
      '地点',
      '何时出现',
      '所有入口与前提',
      '从头走通的一种选法',
      '到场变化',
      '选择与去向',
      '演出',
      '分镜',
    ],
    ...scenes.map((r) => [
      r.id,
      r.title,
      r.chapter,
      r.page,
      r.part,
      r.address,
      r.trigger,
      r.access.join('\n'),
      r.route,
      r.arrive,
      r.options.map((a) => who(a) + a.label + only(a.guard) + ' → ' + a.destination).join('\n'),
      r.mode,
      r.shots.join('、'),
    ]),
  ])
  csv('分支逐项表.csv', [
    [
      '当前场次',
      '标题',
      '序号',
      '席位',
      '动作',
      '显示条件',
      '下一场',
      '下一场标题',
      '进入下一场时',
      '走到这个动作的示例路径',
    ],
    ...scenes.flatMap((r) =>
      r.options.map((a, i) => [
        r.id,
        r.title,
        i + 1,
        a.seat || (r.duet ? '两人配合' : '共用'),
        a.label,
        a.guard || '本场读完即可',
        a.to,
        registry.get(a.to)?.title || '目录',
        a.to === 'shelf' ? '保留剧场记录' : arriving(registry.get(a.to)),
        a.route,
      ]),
    ),
  ])
  csv('逐句声画表.csv', [
    [
      '场次',
      '顺序',
      '台本编号',
      '类型',
      '角色或道具',
      '画面与台词',
      '本句附加条件',
      '本句出现路径',
      '剧场台词编号',
      '逐句语音秒数',
      '分镜段',
      '片中起秒',
      '片中止秒',
      '时间依据',
      '物件录音',
      '录音秒数',
      '逐句配音来源',
    ],
    ...scenes.flatMap((r) =>
      r.lines.map((x) => [
        r.id,
        x.n,
        x.cue,
        x.type,
        x.speaker,
        x.text,
        x.guard,
        x.route || r.route,
        x.voiceId,
        x.duration,
        x.clip,
        x.time?.[0],
        x.time?.[1],
        x.time ? (x.exact ? '两版合剪实测' : '分镜预计') : '',
        x.foley?.title,
        x.foley?.duration,
        x.voiceSource,
      ]),
    ),
  ])
  const head = [
    '# 命中注定有限公司 · 双章互动剧本',
    '',
    '第一章《等一下，先别松手》据第四稿，第二章《对面有人吗？》据第五稿。页码指相应原稿。两章交汇处保留原稿编号。',
    '',
    '带姓名的是说话人，便签、打字机、信纸等为画面文字。〔方括号内〕是这一行单独需要的条件。一次游戏只会读到其中一部分。',
    '',
    '## 沿江小剧场',
    '',
    '在[沿江小剧场](晚风镇·沿江小剧场.html)选择「沿江六场」或「三封心愿」。游戏里仍按各场条件播放。按方向键切回逐句演出，原稿台词完整保留。',
    '',
    ...result.screenings.program.map(({ id, name, duration }) =>
      '- [' + id + '　' + name + '](#' + id + ')　' + duration + ' 秒。' +
      (result.mini[id]?.notes || '原声合剪，从江边两人同框起镜。')),
    '',
    '## 留声机里的三封心愿',
    '',
    '第一次放入扭蛋先看这封委托的开场。两位实习生调准唱针、摇满发条后，才会放映对应的心愿。时间从各自的合辑起点算起。',
    '',
    ...result.wishScreenings.program.map(({ key, name, at, duration, cues }) =>
      '- [' + name + '](晚风镇·沿江小剧场.html#' + key + ')　' + at + ' 秒开始，时长 ' + duration + ' 秒。' + cues[0][2] + '的原版旁白。'),
    '',
    '## 主游戏的短场',
    '',
    '| 时机 | 满足条件 | 自动放映 | 后续 |',
    '|---|---|---|---|',
    ...gameRules.map((r) => '| ' + r.join(' | ') + ' |'),
    '',
    '## 两张纸，十种寄法',
    '',
    '| 试样 | 照片与描图纸 | 回信 | 接下来的周六 |',
    '|---|---|---|---|',
    ...combinations.map(
      (c) =>
        '| ' + c.id + ' | ' + c.match + ' | ' + c.id + 'r　' + c.title + ' | ' + printTarget(c.next) + ' |',
    ),
    '',
  ]
  let part = ''
  for (const r of scenes) {
    if (r.part !== part) {
      part = r.part
      head.push('## 第' + (r.chapter === 1 ? '一' : '二') + '章　' + r.chapterTitle + '　/　' + part, '')
    }
    head.push(
      '<a id="' + r.id + '"></a>',
      '',
      '### ' + r.id + '　' + r.title + '　·　' + r.address + '　/　原稿第 ' + r.page + ' 页',
      '',
      '**何时出现**　' + r.trigger + (r.arrive ? ' ' + r.arrive : ''),
      '',
      '**一条走法**　' + r.route,
      '',
    )
    for (const x of r.lines)
      head.push(only(x.guard) + (x.speaker ? '**' + x.speaker + '**　' : '') + x.text, '')
    head.push(
      ...r.options.map(
        (a) =>
          '- ' +
          who(a) +
          a.label +
          only(a.guard) +
          ' → ' +
          (a.to === 'shelf' ? '目录' : '[' + a.destination + '](#' + a.to + ')'),
      ),
      '',
    )
  }
  save('双章完整剧本.md', head.join('\n'))
  const prompts = [
    '# 晚风镇 · 可灵 4.5 分镜与提示词',
    '',
    s.clips +
      ' 段重点分镜，合计 ' +
      s.seconds +
      ' 秒，含互斥版本。表中时长是分镜计划。现有 ' + result.screenings.program.length + ' 场共 ' + result.screenings.duration +
      ' 秒，实际播放和对白时间见《小剧场放映表》。A01 是可灵试拍合剪，' +
      result.screenings.program.slice(1).map(x=>x.id).join('、') + ' 是独立制作的短片。',
    '',
    '人物以项目立绘为准。续拍优先用完整场景起镜，避免左右定妆拼图。字迹与字幕由本地界面或剪辑处理。未列入分镜的条件句、试样、赠礼和玩家动作留给互动演出。',
    '',
    '开场保留第二次实际提交的提示词。默认播放 15 秒可灵原声，递相机留在画外。详见《开场剪辑表·15秒》。试排和正片只用可灵音轨。新对白见《待可灵配音.csv》，表演和对听方法见《原声续拍单》。',
    '',
    '画风观察来自[小红书参考笔记](' +
      bible.reference +
      ')。取冷暖反光、手部小动作和留白，故事与人物以晚风镇原稿为准。',
    '',
    '## 片段清单',
    '',
    '| 片段 | 原稿章·页 | 本场行号 | 时长 | 状态 |',
    '|---|---|---|---|---|',
    ...cuts.map(
      (x) =>
        '| ' +
        x.id +
        ' ' +
        x.title +
        ' | ' +
        x.ref +
        ' | ' +
        x.span.join('–') +
        ' | ' +
        x.seconds +
        ' 秒 | ' +
        x.status +
        ' |',
    ),
    '',
  ]
  for (const p of cuts)
    prompts.push(
      '## ' + p.id + '　' + p.title + '　·　' + p.seconds + ' 秒',
      '',
      '**入点**　' + p.trigger + ' 从 ' + p.scene + ' 第 ' + p.span[0] + ' 行拍到第 ' + p.span[1] + ' 行。',
      '',
      '**出点**　' + p.cut,
      '',
      '**定妆**　' +
        (p.source.map((f, i) => p.performers[i] + ' · ' + f).join('，') || '道具近景，不用角色板。'),
      '',
      '**提示词**',
      '',
      '```text',
      p.prompt,
      '```',
      '',
    )
  save('可灵4.5分镜与提示词.md', prompts.join('\n'))
  save('原声续拍单.md', continuationSheet())
  mkdirSync(join(dir, '原声对听'), { recursive: true })
  for (const { file } of Object.values(readAsset('voices/original/index.json').samples))
    writeFileSync(join(dir, '原声对听', file), readFileSync(join('media/reels/voices/original', file)))
  console.log('剧本导出', JSON.stringify(s))
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) exportBook()
