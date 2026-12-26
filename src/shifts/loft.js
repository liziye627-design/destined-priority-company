import { landing, stations, move, steer, change, freeStage, operate, launch } from './landing.js'
import { loftWorld } from './world.js'
import { button } from './pages.js'
import { clipNames, loopNames, breakfast, printIndex } from './letters.js'

const caps = ['红帽', '蓝帽']
const topBar = (i) => `<header class="ys-top"><div>${button('book', '<kbd>N</kbd> 排班簿', 'ys-back')}
<span>${i === 7 ? '07　/　第 0520 号 · 给搭档的纸烟花' : '08　/　这回我来 · 愿望阁的早晨'}</span></div>
${button('exit', '离开 <kbd>Esc</kbd>', 'ys-back')}</header>`
const turnNames = ['朝左', '朝窗', '朝下']
export function rooftop({ surface, book, sound, flash, render, receipt, preview }) {
  const world = loftWorld(surface, book)
  const held = new Set()
  const j = book.jobs
  let l,
    prev = '',
    nextFoot = 0
  function begin(id) {
    held.clear()
    nextFoot = 0
    l = landing(id)
    prev = ''
  }
  function retake() {
    change(l, 'pose')
    l.ready = [true, true]
    l.message = '可以换个表情。两个人都喜欢了，再拉一次快门。'
  }
  function advance() {
    held.clear()
    if (l.stage === 'first') return change(l, 'choice')
    if (l.stage === 'last') return receipt(l.method)
    if (l.stage === 'count') {
      const photo = world.shoot(l)
      if (!photo) {
        retake()
        l.message = '这一张没洗出来。站好再拍一次吧。'
        return
      }
      flash()
      sound('snap')
      preview(photo)
    }
  }
  function update() {
    // Don't replace a focused button or re-decode the album on every frame.
    const sig = [
      l.stage,
      ...l.ready,
      ...l.mirror,
      l.method,
      l.message,
      l.wind,
      l.solo,
      ...l.smile,
      l.stage === 'count' ? Math.ceil(3 - l.age) : 0,
    ].join('/')
    if (sig !== prev) {
      prev = sig
      render()
    }
  }
  function action(op) {
    if (op === 'skip' && ['first', 'last', 'count'].includes(l.stage)) {
      advance()
      if (l.stage !== 'last' && l.stage !== 'count') update()
      return
    }
    if (op === 'string' || op === 'mirror') {
      if (l.stage !== 'choice') return
      l.method = op
      change(l, op)
      sound('paper')
      held.clear()
    } else if (op === 'launch') {
      if (!launch(l)) return
      held.clear()
      sound(l.i === 8 ? 'ratchet' : 'reveal')
    } else if (op === 'stop' && l.stage === 'count') {
      retake()
      l.message = '停住了。想笑就笑，想睁着眼睛也行。'
    } else if (/^hat[01]$/.test(op)) l.solo = +op[3]
    else if (/^go[01]$/.test(op) && freeStage(l.stage)) {
      const id = +op[2]
      l.solo = id
      operate(l, id)
      sound(l.stage === 'wind' && !id ? 'ratchet' : 'latch')
    }
    update()
  }
  function key(code) {
    if (l.stage === 'choice') {
      if (code === 'Digit1' || code === 'KeyA') action('string')
      if (code === 'Digit2' || code === 'ArrowRight') action('mirror')
      return
    }
    if (code === 'Space') return action(freeStage(l.stage) && l.stage !== 'count' ? 'launch' : 'skip')
    if (code === 'Backspace' && l.stage === 'count') return action('stop')
    if (code === 'Digit1' || code === 'Digit2') return action('hat' + (+code.at(-1) - 1))
    if (code === 'Enter' || code === 'KeyE') return action(code === 'Enter' ? 'go1' : 'go0')
    if (/^Key[WASD]$|^Arrow/.test(code)) held.add(code)
  }
  function point(event, host) {
    if (event.target.closest('header,article,footer,.ys-prompt') || !freeStage(l.stage)) return
    const rect = host.getBoundingClientRect()
    const q = world.mouse((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height)
    if (q) steer(l, l.solo, q)
  }
  function tick(dt) {
    const last = l.stage
    move(l, dt, held)
    if (l.stage !== last) {
      if (l.stage === 'first') sound('reveal')
      if (last !== 'count') held.clear()
    }
    if (l.players.some((p) => p.walk > 0.16) && l.t >= nextFoot) {
      sound('step')
      nextFoot = l.t + 0.24
    }
    if (
      (l.stage === 'first' && l.age >= 4.85) ||
      (l.stage === 'last' && l.age >= 5.15) ||
      (l.stage === 'count' && l.age >= 3)
    ) {
      advance()
      if (l.stage === 'count' || l.stage === 'last') return
    }
    update()
  }
  function ui() {
    const header = topBar(l.i)
    const skip = button('skip', '跳过　空格', 'ys-back')
    if (l.stage === 'first')
      return `<div class="ys-split"><b>红帽 · 摇柄后面</b><b>蓝帽 · 楼上圆窗</b></div>
      <div class="ys-beat">「开了！你看见了吗？」<span>「嗯……信封上的爱心是红的。」</span>${skip}</div>`
    if (l.stage === 'last')
      return `<div class="ys-beat">${l.method === 'string' ? '「松手试试？」　「没松。你那头还要转吗？」' : '「楼底下也开了一朵！」　「饭团，那个抓不住！」'}${skip}</div>`
    if (l.stage === 'choice')
      return (
        header +
        `<article class="ys-dilemma"><div class="ys-by">纸烟花　/　还剩最后一朵</div>
      <h1>摇的人看不见。</h1><p>「这朵本来就是放给你看的。」两个人同时开口，又一起低头去看那两张订单。</p>
      <div class="ys-aside">抽屉里有祝岚缝的${loopNames[j[5]]}，一只${clipNames[j[6]]}的票夹。窗边还有一对旧铜镜。</div>
      <footer>${button('string', '<kbd>1</kbd> 把绳牵到楼上', 'ys-pick')}${button('mirror', '<kbd>2</kbd> 把光送到楼下', 'ys-pick')}</footer></article>`
      )
    if (l.stage === 'count')
      return `<div class="ys-countdown"><b>${Math.max(1, Math.ceil(3 - l.age))}</b>
      <div>${button('stop', '等等　⌫', 'ys-back')}${button('skip', '现在拍　空格', 'ys-back')}</div></div>`
    const both = l.ready.every(Boolean)
    let hint = '',
      cue = '',
      finish = ''
    switch (l.stage) {
      case 'wind':
        cue = '一张写着「给一起值班的人」。另一张也是。'
        hint = '红帽转三圈，蓝帽去楼上。点各自的工位就能走过去。'
        break
      case 'string':
        cue = '票夹咬住摇柄。两头的白布环刚好够到圆窗。'
        hint = '走中间的楼梯，一人牵一头。先到的那只手可以等。'
        if (both) finish = '一起拉绳'
        break
      case 'mirror':
        cue = '把光送下楼。铜镜朝窗，窗镜朝左。'
        hint = '每按一次转一格。两边都对准，再放最后一朵。'
        if (both) finish = '点亮最后一朵'
        break
      case 'rig':
        cue = '「这回我来。」林夏把那张《' + breakfast[printIndex(j[4])][0] + '》对折，垫稳了陈屿的脚架。'
        hint = '阿棠帮祝岚把线拉长。许知扶着拨杆，周野递来票夹。'
        break
      case 'pose':
        cue = '快门绳够长了，两个布环都能拉到相机前。'
        hint = both
          ? '再按 E 或回车能换自己的表情。倒数时走开就会停。'
          : '从楼梯上去，各站进自己的圈。谁也不用留在相机后面。'
        if (both) finish = '拉快门 · 3 秒'
        break
    }
    const sites = stations(l.stage)
    const flags = l.players
      .map((_, i) => {
        const label =
          l.stage === 'mirror'
            ? (i ? '窗镜' : '铜镜') + ' · ' + turnNames[l.mirror[i]]
            : l.stage === 'wind' && !i
              ? '摇柄 ' + l.wind + '/3'
              : l.stage === 'pose' && l.ready[i]
                ? l.smile[i]
                  ? '笑一笑'
                  : '睁开眼'
                : sites[i].title
        return `<button class="ys-marker ys-person ys-side${i}${l.solo === i ? ' ys-focus' : ''}" data-step="hat${i}" data-hat="${i}" aria-label="选${caps[i]}">${i + 1}</button>
      <button class="ys-marker ys-site ys-side${i}" data-step="go${i}" data-spot="${i}"><kbd>${i ? '↵' : 'E'}</kbd> ${l.ready[i] ? '✓ ' : ''}${label}</button>`
      })
      .join('')
    return (
      header +
      flags +
      `<footer class="ys-rails">
    ${button('hat0', '1 红帽 <kbd>WASD</kbd>', 'ys-back')}
    <div class="ys-prompt"><div>${cue}<small>${l.message || hint}</small></div>
      ${finish ? button('launch', finish + ' <kbd>空格</kbd>', 'ys-go') : ''}</div>
    ${button('hat1', '2 蓝帽 <kbd>↑ ← ↓ →</kbd>', 'ys-back')}</footer>`
    )
  }
  return {
    begin,
    ui,
    action,
    point,
    key,
    tick,
    retake,
    draw: (host) => world.draw(l, host),
    pause: () => held.clear(),
    release: (code) => held.delete(code),
    snapshot: () => ({ ...l, sites: stations(l.stage) }),
  }
}
