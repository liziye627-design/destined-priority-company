import { conversation, directions, favors } from './town.js'
import { actions } from './story.js'
const art = window.riverArt
const button = (k, v) => '<button data-option="' + k + '">' + v + '<span> ›</span></button>'
const $ = (id) => document.getElementById(id)
const opening = [
  '在江城，轮渡每天都要过江。\n有些话，却在岸边等了好多年。',
  '一把偏向你的伞，一盏没关的灯。\n我们把这些小事，译成一句「我爱你」。',
  '今晚，你们是新来的实习生。\n请在末班轮渡离岸前，送出第一封信。',
]
export function prologue(el, exit, sound) {
  el.innerHTML =
    '<section id="intro"><div class="mist"></div><article><div class="dateline"><em>晚风镇</em><i></i>汉口江岸　·　雨</div><h1>命中注定<span>有限公司</span></h1><div class="tagline">爱 意 翻 译 处　　/　　实 习 生 来 信</div><p id="type"></p><footer><button id="introNext"></button><small id="pages"></small></footer></article><button id="cut">跳过序章　↗</button></section>'
  $('intro').style.backgroundImage = 'url("' + art.cover + '")'
  let index = 0,
    count = 0,
    ms = 0
  const draw = () => {
    const str = opening[index]
    $('type').textContent = str.slice(0, count)
    $('introNext').textContent =
      count < str.length ? '读完这页　 ›' : index === 2 ? '推门营业　 ›' : '翻到下一页　 ›'
    $('pages').textContent = opening.map((_, i) => (index === i ? '◆' : '◇')).join('　')
  }
  const full = () => {
    count = opening[index].length
    draw()
  }
  const next = () => {
    sound('paper')
    if (count < opening[index].length) return full()
    if (index === 2) return exit()
    count = ms = 0
    index++
    draw()
  }
  $('introNext').onclick = next
  $('cut').onclick = exit
  $('type').onclick = next
  draw()
  return {
    next,
    tick(dt) {
      ms -= dt
      if (ms <= 0 && count < opening[index].length) {
        const ch = opening[index][count++]
        ms = '。\n，'.includes(ch) ? 0.248 : 0.086
        if (ch !== '\n') sound('type')
        draw()
      }
    },
  }
}
export function journalPage(el, s, on) {
  const w = s.world
  el.innerHTML =
    '<section class="notebook"><button class="close" data-close>×</button><div class="eyebrow">晚风镇　／　值班见闻　·　今晚已办 ' +
    w.done.length +
    ' 件</div><h1>江岸上的六个人</h1><div class="faces">' +
    w.people
      .map(
        (n) =>
          '<button data-id="' +
          n.i +
          '"><img alt="' +
          n.name +
          '"><b>' +
          n.name +
          '</b><small>' +
          n.intent +
          '</small><span>' +
          (w.done.includes(n.i) ? '✓ 已送达' : favors[n.i].title) +
          '</span></button>',
      )
      .join('') +
    '</div><p id="news"></p><footer><span id="diaryGoal"></span><button data-visit></button></footer></section>'
  const inspect = (n) => {
    $('news').textContent = n.name + '　·　' + n.job + '　／　' + (n.mem.at(-1) || n.line)
  }
  el.querySelectorAll('[data-id]').forEach((b, i) => {
    b.querySelector('img').src = art.faces[i]
    b.onclick = () => inspect(w.people[i])
  })
  $('news').textContent = w.news
  $('diaryGoal').textContent = directions(s)
  const visit = el.querySelector('[data-visit]')
  visit.textContent = s.zone === 'town' ? '回到街上　 ›' : '从圆窗去晚风镇　 ›'
  visit.onclick = () => {
    on('close')
    if (s.zone === 'room') on('visit')
  }
  el.querySelector('[data-close]').onclick = () => on('close')
}
export function dialoguePage(el, s, { n, p }, on, reply, lastChoice = '') {
  const talk = conversation(s, n, p)
  const initial = reply || talk.line
  el.innerHTML =
    '<section id="dialog"><div class="portrait"><img alt="' +
    n.name +
    '"><i>晚风镇　／　0' +
    (n.i + 1) +
    '</i></div><article><div class="eyebrow">' +
    n.job +
    '　·　' +
    n.intent +
    '</div><h1>' +
    n.name +
    '<small>　' +
    talk.topic +
    '</small></h1><div class="exchange"><p id="says"></p><p id="echo"></p></div><div class="options">' +
    talk.choices.map(([k, lab]) => button(k, lab)).join('') +
    '</div><footer><div><span id="engine">镇民手记</span><button id="askLocal" hidden>　写句话 ›</button></div><button data-close>先去忙了　↗</button></footer></article><button class="close" data-close aria-label="结束谈话">×</button></section>'
  el.querySelector('img').src = art.faces[n.i]
  $('says').textContent = initial
  el.querySelectorAll('[data-option]').forEach((b) => (b.onclick = () => on('choice', b.dataset.option)))
  el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => on('close')))
  const recent = n.mem.slice(-2).join(' ') || '初次见面。'
  const echo = $('echo'),
    engine = $('engine')
  const ambient = s.effects.map((k) => actions[k].short).join('、')
  const ctx = {
    i: n.i,
    intent: n.intent,
    recent: recent.slice(-140),
    now:
      (s.remaining === 0 ? '末班船已经开走。' : '轮渡还在江上。') +
      (ambient ? '窗外有' + ambient + '。' : '') +
      (lastChoice || '实习生走近了。'),
    line: initial,
  }
  const fallback = () => {
    engine.textContent = '镇民手记 · ' + (n.mem.length ? '记得这件事' : '初次碰面')
    const note = n.mem.at(-1)
    echo.textContent = note && !initial.includes(note) ? '「' + note + '」' : ''
  }
  if (!document.body.dataset.dialogue) {
    fallback()
    return
  }

  let abort
  const ask = $('askLocal')
  ask.hidden = false
  const options = el.querySelector('.options')
  const form = document.createElement('form')
  form.innerHTML =
    '<label for="question">说一句心里话　·　只在这台电脑上处理</label><input id="question" maxlength="60" placeholder="例如，你为什么总是站在镜头后面？" autocomplete="off" required><button id="sendLocal">给' +
    n.name +
    '捎句话　 ›</button>'
  form.id = 'chatForm'
  form.hidden = true
  options.after(form)
  ask.onclick = () => {
    form.hidden = !form.hidden
    options.hidden = !form.hidden
    ask.textContent = form.hidden ? '　写句话 ›' : '　回到选项 ›'
    if (!form.hidden) $('question').focus()
  }
  function inputFallback(q) {
    const field = $('question')
    if (field && !field.value) field.value = q
  }
  async function request(question = '') {
    abort?.abort()
    const controller = new AbortController()
    abort = controller
    const timer = setTimeout(() => controller.abort(), 11500)
    engine.textContent = '本机 AI 正在接话…'
    if (question) {
      $('says').textContent = '你　「' + question + '」'
      echo.textContent = ''
    }
    try {
      const res = await fetch('/resident', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...ctx, question }),
        signal: controller.signal,
      })
      if (!res.ok) throw Error('unavailable')
      const { line } = await res.json()
      if (!line) throw Error('empty')
      if (!echo.isConnected || controller !== abort) return
      echo.textContent = line
      engine.textContent = '本机 AI · 即兴对白'
      ctx.recent = (ctx.recent + ' ' + ctx.line).slice(-128)
      ctx.line = line
    } catch {
      if (controller !== abort || !echo.isConnected) return
      if (question) {
        engine.textContent = '本次未生成 · 可继续选项'
        echo.textContent = ''
        inputFallback(question)
      } else fallback()
    } finally {
      clearTimeout(timer)
    }
  }
  form.onsubmit = (ev) => {
    ev.preventDefault()
    const input = $('question'),
      q = input.value.trim()
    if (!q) return
    input.value = ''
    request(q)
  }
  request()
  return () => abort?.abort()
}
