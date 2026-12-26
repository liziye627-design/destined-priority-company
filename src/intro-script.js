// These are lines on stationery, not separate camera cuts. The top and
// bottom of the same sheet share a desk. Only the last act shows the crew.
export const company = '命中注定有限公司'
export const companyEnglish = 'DESTINY CO., LTD.'
export const heading = '世界设定'
export const acts = [heading, '我们的工作', '今晚值班']

function page(id, act, seconds, lines, start = .32, step = .083, beforeLast = .22) {
  let completeAt = start
  const lineStarts = lines.map((text, i) => {
    if (i) completeAt += i === lines.length - 1 ? beforeLast : .18
    const at = completeAt
    completeAt += text.length * step
    return at
  })
  return { id, act, seconds, lines, step, lineStarts, completeAt, line: lines.join('') }
}

export const scenes = [
  page('title', 0, 3.8, ['一家负责维护人类浪漫概率的公司。'], 0, 0),
  page('atlas', 0, 7, [
    '宇宙诞生之后，人类逐渐掌握了数学、物理学、天文学。',
    '他们能够预测星星的运动。',
    '能够计算物体坠落的速度。',
  ], .56),
  page('question', 0, 6.8, [
    '甚至能够知道几百年后的某一天，太阳会在几点升起。',
    '但始终无法准确预测，',
    '两个人会在什么时候相爱。',
  ], .32, .083, .46),
  page('company', 0, 5.5, [
    '因为这个世界上，',
    '还有一家从未被人类发现的公司。',
    '它雇佣了一群普通员工。',
  ]),
  page('tickets', 1, 7.9, [
    '这些员工负责调整天气、安排信号灯、调度流浪猫、',
    '制造意外、延迟电梯、吹起某个人的裙角、',
    '让两张电影票恰好相邻。',
  ], .8),
  page('destiny', 1, 5.6, [
    '他们所制造的一切，',
    '都被人类统一称为：',
    '命中注定。',
  ], .32, .09, .88),
  page('letters', 1, 5.3, [
    '然而，',
    '由于公司近年来业务量急剧增加，',
    '大量爱意未能及时送达。',
  ]),
  page('hired', 2, 5.8, ['你和你的搭档，成为了这家公司的两名实习生。'], .5, .065),
]

export const duration = scenes.reduce((t, s) => t + s.seconds, 0)
