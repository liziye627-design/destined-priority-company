import test from 'node:test'
import assert from 'node:assert/strict'
import { company, companyEnglish, heading, scenes, duration } from '../src/intro-script.js'

test('序章按原稿排成三幕，分行保留全部字句并留出读信时间', () => {
  const original = `命中注定有限公司
DESTINY CO., LTD.
一家负责维护人类浪漫概率的公司。
世界设定
宇宙诞生之后，人类逐渐掌握了数学、物理学、天文学。
他们能够预测星星的运动。
能够计算物体坠落的速度。
甚至能够知道几百年后的某一天，太阳会在几点升起。
但始终无法准确预测，两个人会在什么时候相爱。
因为这个世界上，还有一家从未被人类发现的公司。
它雇佣了一群普通员工。
这些员工负责调整天气、安排信号灯、调度流浪猫、制造意外、延迟电梯、吹起某个人的裙角、让两张电影票恰好相邻。
他们所制造的一切，都被人类统一称为：
命中注定。
然而，由于公司近年来业务量急剧增加，大量爱意未能及时送达。
你和你的搭档，成为了这家公司的两名实习生。`
  const [title, ...rest] = scenes
  assert.equal([company, companyEnglish, title.line, heading, ...rest.map(s => s.line)].join(''),
    original.replaceAll('\n', ''))
  assert.equal(new Set(scenes.map(s => s.id)).size, scenes.length)
  assert.deepEqual([...new Set(scenes.map(s => s.act))], [0, 1, 2])
  for (const s of rest) {
    assert.equal(s.lines.length, s.act === 2 ? 1 : 3)
    assert.ok(s.seconds - s.completeAt >= 1.5, s.id)
  }
  assert.ok(duration < 60)
})
