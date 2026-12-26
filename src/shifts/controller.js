import {
  readCalendar,
  available,
  total,
  suggested,
  conclude,
  deliver,
  takeAnswer,
  headings,
  detailLabels,
} from './ledger.js'
import { loadArt, glassNegative } from './art.js'
import {
  ledgerPage,
  firstPage,
  resultPage,
  workPage,
  pierPage,
  answeredPage,
  keepsakePage,
  morningPage,
} from './pages.js'
import { stepWork, keyAction, workbench } from './work.js'
import { road, roadblock } from './road.js'
import { rooftop } from './loft.js'
import { hangPrint, keepGifts } from './hanging.js'

const labels = ['拍工牌照', '油纸伞', '白山茶', '月亮', '面馆来信', '裁缝铺来信', '渡口来信', '搭档的信', '下班照']
const details = {
  glass: '倒影留住了',
  paper: '花纸折好了',
  cloth: '旧布袋系好了',
  early: '灯架卡稳了',
  late: '灯一直亮着',
}
const key = 'shifts.v1'
export function shiftBook({
  game,
  surface,
  root,
  overlay,
  read,
  write,
  modal,
  checkpoint,
  screenings,
  sound,
  flash,
  selected,
}) {
  const s = game.state
  const book = readCalendar(read(key, null), s)
  const gifts = keepGifts(root, book)
  const route = road(game, (i) => modal('shifts', { i, arrival: true }))
  const active = () => (s.id !== null && s.id < 3 ? s.id + 1 : null)
  const showDetail = () => s.zone === 'room' && s.phase === 'arrange' && !s.sealed && active()
  let mode = null,
    i = 0,
    host = null,
    w = null,
    message = '',
    saving = true,
    loft = null,
    photo = '',
    consent = [false, false]
  let dragging = null,
    rack = null,
    develop = null
  let turned = [false, false]
  const pin = document.getElementById('shiftPin')
  const local = () => {
    if (s.zone !== 'town' || route.trip || roadblock(s)) return
    if (s.shop === 'noodles' && available(book, 4)) return 4
    if (s.shop === 'tailor' && available(book, 5)) return 5
    if (available(book, 6) && (book.answer ? s.shop === 'noodles' : !s.shop)) return 6
  }
  pin.onclick = () => modal('shifts')
  function pinText() {
    if (s.detail === 'glass') develop ??= glassNegative()
    const here = route.trip
    const n = local() || suggested(book)
    const busy =
      s.phase !== 'pick' || s.pass || s.players.some((p) => p.held !== null) || s.zone === 'ferry' || s.world.favor
    pin.hidden = !!busy
    if (busy) return
    const text = here
      ? '前往' + here.name
      : !n
        ? '拍工牌照'
        : total(book) === 8
          ? '有空常来'
          : n === 6 && book.answer
            ? '回面馆'
            : labels[n]
    const line = '<kbd>N</kbd> 八班排班簿 <small>' + total(book) + ' / 8</small> · ' + text
    if (pin.dataset.line !== line) {
      pin.dataset.line = line
      pin.innerHTML = line
      pin.classList.toggle('ys-here', !!here)
    }
  }
  function reflect() {
    gifts()
    // A breakfast print is enough to start the phone scene, but it is never
    // counted as a photo in a graduation letter.
    screenings.breakfast = !!book.jobs[4]
    if (book.jobs[8]?.hung) {
      rack ??= hangPrint(root, book.jobs[8].photo)
    }
  }
  reflect()
  function save() {
    reflect()
    saving = write(key, book) !== false
  }
  function receive(row) {
    if (deliver(book, row)) save()
    if (row.detail === 'glass') return develop?.()
  }
  function render(next = mode) {
    mode = next
    if (!host) return
    const hadFocus = host.contains(document.activeElement) && document.activeElement.matches(':focus-visible')
    const target = hadFocus ? document.activeElement.dataset.step : null
    let contents = ''
    switch (mode) {
      case 'book':
        contents = ledgerPage(book, i, active(), message)
        break
      case 'intro':
        contents = firstPage()
        break
      case 'morning':
        contents = morningPage(book, turned)
        break
      case 'receipt':
        contents = resultPage(book, i, screenings.seen.has('B22'))
        break
      case 'pier':
        contents = pierPage(book)
        break
      case 'answer':
        contents = answeredPage(book)
        break
      case 'work':
        contents = workPage(book, w)
        break
      case 'loft':
        contents = loft.ui()
        break
      case 'proof':
        contents = keepsakePage(book, photo, consent, message)
        break
    }
    host.dataset.mode = mode
    host.dataset.shift = i
    host.innerHTML = contents
    if (!saving)
      host.insertAdjacentHTML(
        'beforeend',
        '<div class="ys-limit" role="status">浏览器没有存下这次进度。请先保存照片，关闭页面可能会丢失记录。</div>',
      )
    loadArt(host)
    if (target) host.querySelector('[data-step="' + target + '"]:not(:disabled)')?.focus({ preventScroll: true })
    if (mode === 'loft') loft.draw(host)
  }
  function work() {
    if (i === 1) develop ??= glassNegative()
    w = workbench(i)
    render('work')
  }
  function receipt(value) {
    if (!conclude(book, i, value)) return
    save()
    sound(i === 0 ? 'snap' : 'stamp')
    if (!i) flash()
    render('receipt')
  }
  function preview(src) {
    consent = [false, false]
    photo = src
    message = ''
    render('proof')
  }
  function goBook(n, notice = '') {
    if (mode === 'loft') loft.pause()
    message = notice
    i = n
    render('book')
  }
  function start() {
    if (!available(book, i)) return
    if (!i) return render('intro')
    if (active() === i) return showDetail() ? work() : modal(null)
    const reason = roadblock(s)
    if (reason) return goBook(i, reason)
    if (!book.jobs[0]) {
      conclude(book, 0, 'thread')
      save()
    }
    modal(null)
    route.start(i, book.answer, selected())
  }
  function open(opts = {}) {
    route.cancel()
    message = ''
    overlay.className = 'ys-open'
    host = document.createElement('section')
    host.className = 'ys-board'
    host.setAttribute('aria-label', '有空再拍 · 八班排班簿')
    overlay.replaceChildren(host)
    i = opts.i ?? (showDetail() || active() || local() || suggested(book))
    host.onclick = (event) => {
      const target = event.target.closest('[data-step]')
      if (target && !target.disabled) {
        target.blur?.()
        command(target.dataset.step)
      } else if (mode === 'loft') loft.point(event, host)
    }
    const trace = (event) => {
      if (!w?.trace || mode !== 'work') return
      const p = document.elementFromPoint(event.clientX, event.clientY)
      if (host.contains(p) && p.classList.contains('ys-dot')) command(p.dataset.step)
    }
    host.onpointerdown = (event) => {
      if (event.target.closest('.ys-dot')) {
        dragging = event.pointerId
        host.setPointerCapture(dragging)
        trace(event)
      }
    }
    host.onpointermove = (e) => {
      if (dragging === e.pointerId) trace(e)
    }
    host.onpointerup = host.onpointercancel = () => {
      dragging = null
    }
    if (opts.arrival) {
      s.ttl = 0
      if (i === 6 && !book.answer) return render('pier')
      if (i <= 6) return work()
      loft ??= rooftop({ surface, book, sound, flash, render: () => render('loft'), receipt, preview })
      loft.begin(i)
      return render('loft')
    }
    if (opts.morning && book.jobs[8]) return morning()
    if (opts.receipt) return render('receipt')
    if (showDetail() && !opts.list) return work()
    if (!i && !book.jobs[0] && !opts.list) return render('intro')
    render('book')
  }
  function morning() {
    i = 8
    turned = [false, false]
    render('morning')
  }
  function close() {
    if (mode === 'loft') loft.pause()
    host?.remove()
    host = null
    mode = null
    w = null
    dragging = null
    photo = ''
  }
  function command(cmd) {
    if (!host || !cmd) return
    if (cmd === 'exit' || cmd === 'off') return modal(null)
    if (cmd === 'book') return goBook(i)
    if (/^tab[0-8]$/.test(cmd)) return goBook(+cmd.slice(3))
    if (cmd === 'save') {
      const a = document.createElement('a')
      a.download = '晚风镇·有空再拍.jpg'
      a.href = mode === 'proof' ? photo : book.jobs[8]?.photo
      a.click()
      return
    }
    switch (mode) {
      case 'book':
        if (cmd === 'start') return start()
        if (cmd === 'read' && book.jobs[i]) render('receipt')
        return
      case 'intro':
        if (cmd === 'skip') {
          conclude(book, 0, 'thread')
          save()
          return goBook(suggested(book))
        }
        if (cmd === 'sleeve' || cmd === 'thread') receipt(cmd)
        return
      case 'receipt':
        if (cmd === 'turn' && i === 8) return morning()
        if (cmd === 'call' && s.phase === 'pick' && s.shop === 'noodles' && !s.world.favor) {
          modal(null)
          game.walkTo(
            s.players[selected()],
            game.list().find((a) => a.key === 'broth'),
          )
        } else if (cmd === 'call') {
          modal(null)
          game.say('空闲时去晚风面馆，点灶台「留一碗热面」。', 5)
        }
        return
      case 'morning':
        if (cmd === 'read') return render('receipt')
        if (cmd === 'flip0' || cmd === 'flip1') {
          turned[+cmd.at(-1)] = true
          sound(turned.every(Boolean) ? 'stamp' : 'paper')
          render()
        }
        return
      case 'pier':
        if (cmd === 'listen') {
          takeAnswer(book)
          sound('latch')
          save()
          render('answer')
        }
        return
      case 'answer':
        if (cmd === 'supper') start()
        return
      case 'loft':
        return loft.action(cmd)
      case 'proof':
        if (cmd === 'again') {
          loft.retake()
          photo = ''
          return render('loft')
        }
        if (cmd === 'consent0' || cmd === 'consent1') {
          consent[+cmd.at(-1)] = !consent[+cmd.at(-1)]
          sound('latch')
          return render()
        }
        if (cmd === 'keep' || cmd === 'hang') receipt({ photo, consent, hung: cmd === 'hang' })
        return
      case 'work': {
        const value = stepWork(w, cmd, book.answer)
        if (value) {
          if (i >= 4) return receipt(value)
          if (game.finishDetail(value)) {
            checkpoint(true)
            modal(null)
            game.say(details[value] + '。备齐纸和蜡，盖印后寄出去。', 4)
          }
          return
        }
        sound(w.note ? 'paper' : cmd.endsWith('!') ? 'latch' : 'step')
        render()
      }
    }
  }
  function press(code) {
    if (code === 'Escape') return modal(null)
    if (code === 'KeyN') return mode === 'book' ? modal(null) : goBook(i)
    if (mode === 'loft') return loft.key(code)
    if (mode === 'morning') {
      if (code === 'KeyE') return command('flip0')
      if (code === 'Enter') return command('flip1')
    }
    if (mode === 'book') {
      if (['ArrowUp', 'ArrowLeft', 'KeyW', 'KeyA'].includes(code)) return goBook((i + 8) % 9)
      if (['ArrowDown', 'ArrowRight', 'KeyS', 'KeyD'].includes(code)) return goBook((i + 1) % 9)
      if (/^Digit[0-8]$/.test(code)) return goBook(+code.at(-1))
    }
    if (/^Digit[12]$/.test(code)) {
      const el = host.querySelectorAll('.ys-pick')[Number(code.at(-1)) - 1]
      if (el) return command(el.dataset.step)
    }
    if (mode === 'proof') {
      if (code === 'KeyE') return command('consent0')
      if (code === 'Enter') return command('consent1')
      if (code === 'Digit1') return command('keep')
      if (code === 'Digit2' && consent.every(Boolean)) return command('hang')
      if (code === 'Backspace') return command('again')
      return
    }
    if (mode === 'intro' && code === 'Space') return command('skip')
    if (mode === 'work' && code !== 'Space') return command(keyAction(w, code))
    if (['Enter', 'Space', 'KeyE'].includes(code)) {
      const btn = host.querySelector('.ys-go:not(:disabled)')
      if (btn) command(btn.dataset.step)
    }
  }
  return {
    open,
    close,
    press,
    receive,
    pinText,
    route,
    showPrint() {
      if (rack) rack.visible = s.phase === 'pick' && s.zone === 'room'
    },
    get count() {
      return total(book)
    },
    get lastPage() {
      return book.jobs[8] ? (book.jobs[8].hung ? '饭团的第一单' : '相纸背面') : ''
    },
    get local() {
      const n = local()
      return n ? { id: n, title: headings[n] } : null
    },
    visit() {
      const n = local()
      if (n) route.start(n, book.answer, selected())
    },
    release: (code) => loft?.release(code),
    pause: () => loft?.pause(),
    tick: (dt) => {
      if (mode === 'loft') loft.tick(dt)
    },
    draw: () => {
      if (mode === 'loft') loft.draw(host)
    },
    get live() {
      return mode === 'loft'
    },
    get job() {
      return showDetail() ? detailLabels[s.id] : ''
    },
    get next() {
      return s.last?.id < 3 && available(book, s.last.id + 4) ? s.last.id + 4 : suggested(book)
    },
    get nextLabel() {
      return ['排班簿', '油纸伞', '白山茶', '月亮', '回访面馆', '回访裁缝铺', '回访渡口', '搭档来信', '下班照'][
        this.next
      ]
    },
    snapshot: () => ({
      mode,
      index: mode ? i : null,
      total: total(book),
      saved: saving,
      detail: s.detail,
      done: book.jobs.map((v, k) => (v ? k : null)).filter((n) => n !== null),
      answer: book.answer,
      available: headings.map((_, n) => (available(book, n) ? n : null)).filter((n) => n !== null),
      route: route.trip?.name,
      work: mode === 'work' ? w : null,
      loft: mode === 'loft' ? loft.snapshot() : null,
      consent: mode === 'proof' ? consent : null,
      hung: book.jobs[8]?.hung ?? null,
    }),
  }
}
