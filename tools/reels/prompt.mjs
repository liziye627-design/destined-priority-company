import { readFileSync } from 'node:fs'
export const bible = JSON.parse(readFileSync(new URL('../../media/reels/series_bible.json', import.meta.url)))
export const opening = JSON.parse(readFileSync(new URL('../../media/reels/A01.json', import.meta.url)))
const actors = JSON.parse(readFileSync(new URL('../../media/reels/actors.json', import.meta.url)))
export function promptFor(cut) {
  const chars = cut.cast.map((index) => bible.characters[index])
  // Preserve the two submitted prompts. New clips keep phone voices separate
  // from the actors in the room, even if the listener is the only face visible.
  const remote =
    cut.id === 'A01'
      ? []
      : [...new Set(cut.lines.map((line) => line[2]))]
          .filter((who) => !chars.some((c) => c.name === who))
          .map((who) => {
            const actor = bible.characters.find((c) => c.name === who)
            return (
              '画外声 · ' +
              who +
              '。' +
              (actor ? actor.voice + '。' : actors[who].direction) +
              (who === '林夏' ? '只听见电话里的她，画面始终留在陈屿这一端。' : '镜头不切到说话人的脸。') +
              '画内的听者保持闭口。'
            )
          })
  const sheet = cut.id === 'A01' && chars.length === 2
  const map = chars.map(
    ({ name, look, voice }, i) =>
      (sheet ? ['左图', '右图'][i] + '是' : '') + name + '，' + look + '。' + voice + '。',
  )
  return [
    !chars.length
      ? ''
      : sheet
        ? 'REFERENCE SHEET. 首帧只作静默角色参考，下一帧硬切至全画幅第一镜，之后不出现分屏、面板或拼图。以下时间从正片算起。'
        : '首帧已经是第一镜的完整场景，横向满幅。人物正在动作中，保持发型、年龄、衣饰和手上物件一致。',
    ...map,
    bible.series_visual_dna,
    cut.id === 'A01' ? '' : bible.continuity.visual,
    bible.locations[cut.place],
    cut.axis,
    cut.id !== 'A01'
      ? '正片从指定地点里的动作起镜。不要把角色参考板、并排肖像或分屏放进镜头。前后镜头里每件道具始终只有原来那一件，保持握持手、方向和位置连续。'
      : '',
    cut.id !== 'A01' && chars.some((c) => c.name === '陈屿' || c.name === '林夏')
      ? '若拍到相机，掌机人朝向机背，镜头朝向被摄者，侧拍交接。若拍到速写本，只出现一支铅笔。'
      : '',
    ...remote,
    cut.id !== 'A01' && cut.lines.length
      ? '只说「」里的中文台词。句首和句尾按标注时码落点，两句之间留给对方反应。'
      : '',
    ...cut.shots.flatMap(([start, end, action]) => [
      start + '–' + end + ' 秒。' + action,
      ...cut.lines
        .filter(([a]) => a >= start && a < end)
        .map(
          ([a, b, who, line]) =>
            '　' +
            a +
            '–' +
            b +
            ' 秒，' +
            who +
            (chars.some((c) => c.name === who) ? '' : '（画外）') +
            '说「' +
            line +
            '」',
        ),
    ]),
    cut.lines.length ? bible.sound : '只录动作和现场环境声。没有对白、解说、配乐、画内文字或字幕。',
  ]
    .filter(Boolean)
    .join('\n')
}
