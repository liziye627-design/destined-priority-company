import { available, headings, hosts, missing, places, suggested, total, twoDigits } from './ledger.js'
import { invitation, reply, printIndex, breakfast, staffPrint, answerLine } from './letters.js'
import { art, plate, proof, outtake, camellia, exposure, beacon, embroidery, supperArt } from './art.js'
import { stitchOrder, traces } from './work.js'

export const button = (key, label, cls = '', off = false) =>
  `<button type="button" class="ys-b ${cls}" data-step="${key}" ${off ? 'disabled' : ''}>${label}</button>`
const go = (key, name, off) => button(key, name + '　›', 'ys-go', off)
const choices = (a, x, b, y) => button(a, '<kbd>1</kbd>' + x, 'ys-pick') + button(b, '<kbd>2</kbd>' + y, 'ys-pick')
const mini = (text) => `<div class="ys-by">${text}</div>`
const lead = [
  '入职日',
  '毕业前夕',
  '花店打烊前',
  '最后一班船',
  '第七个周六',
  '裁缝铺的门框',
  '收班以后',
  '第 0520 号',
  '开门前十分钟',
]
const guest = [
  [0, 1],
  [2, 3],
  [4, 5],
]
const list = [1, 2, 3, 4, 5, 6, 7, 8]
function scene(i, book) {
  const j = book.jobs
  if (i === 0) return outtake(j[0])
  if (i === 4 && j[4]) return proof(j[4])
  if (i === 8 && j[8]) return `<img class="ys-shot" src="${j[8].photo}" alt="预览两位实习生的合照">`
  const people =
    i > 3 && i < 7
      ? guest[i - 4].map((n) => art(n)).join('')
      : i >= 7
        ? art('red') + art('blue') + art('riceball')
        : ''
  return `<div class="ys-still ys-cover${i}">${art(plate[i])}${people}</div>`
}
const labels = ['工牌', '初信', '初信', '初信', '回访', '回访', '回访', '搭档', '合照']
const from = (book, i) =>
  missing(book, i)
    .map((k) => twoDigits(k))
    .join('、')
const three = (book) =>
  [book.jobs[4] ? '脚架' : '', book.jobs[5] ? '布环' : '', book.jobs[6] ? '票夹' : ''].filter(Boolean)
function status(book, i) {
  return book.jobs[i]
    ? '已寄'
    : i === 6 && book.answer
      ? '去面馆'
      : available(book, i)
        ? i <= 3
          ? '可接'
          : '来信'
        : '待信'
}
export function frame(i, html, opts = {}) {
  return `${art(opts.back || 'desk', 'ys-desk')}
    <header class="ys-top"><div>${button('book', '<kbd>N</kbd> 八班排班簿', 'ys-back')}
      <span>晚风镇　/　${i ? '第 ' + twoDigits(i) + ' 班' : '入职日'}　·　${opts.place || places[i]}</span></div>
      ${button('exit', '收起 <kbd>Esc</kbd>', 'ys-back')}</header>
    ${html}`
}
function actionLabel(i, row, target, book) {
  if (row) return i === 8 ? '翻看下班照' : '读回信'
  if (target === i && i > 0 && i < 4) return '接着上班'
  const label = invitation(book, i)[2]
  return i > 0 && i < 4 ? '去扭一颗' + label : label
}
export function ledgerPage(book, i, target, note) {
  const row = book.jobs[i]
  const locked = !row && !available(book, i)
  const [title, body] = locked
    ? [
        '还缺第 ' + from(book, i) + ' 班的回信。',
        i === 7
          ? '有两张订单塞进了同一个信封。三家街坊说，还有东西得还给你们。'
          : i === 8
            ? '相机的最后一格，给一直在帮别人拍照的人。'
            : '送完对应的心愿，就能去镇上见他们。前三封由你们决定先后。',
      ]
    : row
      ? reply(book, i)
      : invitation(book, i)
  const count = total(book)
  const tab = (
    n,
  ) => `<button data-step="tab${n}" class="ys-row${i === n ? ' ys-active' : ''}${book.jobs[n] ? ' ys-stamped' : ''}${!book.jobs[n] && !available(book, n) ? ' ys-pale' : ''}" aria-pressed="${i === n}">
    <em>${twoDigits(n)}</em><small>${labels[n]}</small><b>${headings[n]}</b>
    <span>${target === n ? '当班' : status(book, n)}</span></button>`
  const next = suggested(book)
  return (
    art('desk', 'ys-desk') +
    `
    <div class="ys-ledger">
      <div class="ys-index"><div class="ys-toc">
        <div>${mini('晚风镇　 /　 八班排班簿')}<h1>有空再拍</h1></div>
        <div class="ys-count"><strong>${count}</strong> / 8<small>当班记录</small></div></div>
        <div class="ys-rows">${list.map(tab).join('')}</div>
        <div class="ys-shelf">${button('tab0', '工牌照 · 序', 'ys-link')}<span>${three(book).length ? '收好　' + three(book).join(' · ') : '回信会带来新的委托'}</span></div>
      </div>
      <div class="ys-leaf">
        <div class="ys-name">${mini(lead[i] + '　/　' + hosts[i])}${button('exit', '收起　×', 'ys-link')}</div>
        <figure class="ys-print${locked ? ' ys-waiting' : ''}">${scene(i, book)}
          <figcaption>${i === 4 && row ? breakfast[printIndex(row)][2] : headings[i]}</figcaption>
        </figure>
        <div class="ys-copy"><h2>${title}</h2><p>${body}</p></div>
        <footer>${
          locked
            ? go('tab' + missing(book, i)[0], '去看第 ' + twoDigits(missing(book, i)[0]) + ' 班')
            : (row && i !== next && available(book, next)
                ? button('tab' + next, '下一封　' + twoDigits(next))
                : '') + go(row ? 'read' : 'start', actionLabel(i, row, target, book))
        }</footer>
      </div>
    </div>
    <div class="ys-foot" role="status">${note || '↑ ↓ 翻班次　　回车 打开　　N 收起　　·　　三份初信可以任意选，每寄一封都能先去回访。'}</div>`
  )
}
function displaySheet(i, { image, title, body, aside = '', ops, place, bg }) {
  return frame(
    i,
    `<div class="ys-post">
    <figure class="ys-print">${image}<figcaption>${lead[i]}　·　${headings[i]}</figcaption></figure>
    <article>${mini(hosts[i])}<h1>${title}</h1><p>${body}</p><div class="ys-aside">${aside}</div>
      <footer>${ops}</footer></article>
  </div>`,
    { place, back: bg },
  )
}
export function firstPage() {
  return displaySheet(0, {
    image: outtake(),
    title: '请交一张合照',
    body: '蓝帽踩上矮凳，红帽把人和凳子往取景框里挪。快门绳突然一轻。',
    aside: '「饭团！嘴里叼的什么？」',
    ops: choices('sleeve', '扶住凳子', 'thread', '去追饭团') + button('skip', '跳过', 'ys-link'),
  })
}
export function pierPage(book) {
  const early = book.jobs[3].detail === 'early'
  return displaySheet(6, {
    image: scene(6, book),
    title: '咔哒。',
    body:
      (early ? '灯架稳了。' : book.jobs[3].detail === 'late' ? '最后一个客人也上岸了。' : '') +
      '周野把票夹一合。许知又问了一遍。「我说的是你。下了班，想做什么？」',
    aside: '那只挎包还搁在凳子上。',
    ops: go('listen', '等周野说完'),
    bg: 'quay',
  })
}
export function answeredPage(book) {
  return displaySheet(6, {
    image: scene(6, book),
    title: book.answer === 'sit' ? '还有十分钟' : '今天想自己走走',
    body: answerLine(book),
    aside: '这句话已经记下了。回到镇上也不用重新问。',
    ops: go('supper', '去面馆' + (book.answer === 'sit' ? '坐坐' : '打包')),
    bg: 'quay',
  })
}
export function resultPage(book, i, phone) {
  const [title, body, aside] = reply(book, i)
  const next = i === 0 ? 1 : i <= 3 && available(book, i + 3) ? i + 3 : suggested(book)
  const full = total(book) === 8
  const pic =
    i === 8 ? '<div class="ys-compare">' + scene(i, book) + outtake(book.jobs[0]) + '</div>' : scene(i, book)
  let ops = i === 4 && !phone ? button('call', '留碗面等电话') : i === 8 ? button('save', '保存合照') : ''
  if (i === 8) ops += button('turn', book.jobs[8].hung ? '饭团的第一单' : '翻到背面')
  if (full) ops += go('off', '下班')
  else
    ops += go(
      'tab' + next,
      next === 1 && i === 0 ? '有人按门铃了' : '去看 ' + twoDigits(next) + ' · ' + headings[next],
    )
  return displaySheet(i, { image: pic, title, body, aside, ops, place: i === 6 ? '晚风面馆' : null })
}
// One optional last gesture. Turning a print over never changes the decision
// about the wall, the JPEG, or the eight stamps in the book.
export function morningPage(book, turned) {
  const { hung, photo } = book.jobs[8]
  const done = turned.every(Boolean)
  const caption = hung ? ['明早七点，', '请替我们开门。'] : ['周六七点，', '老地方吃早饭。']
  const half = (side) => {
    const front = hung ? art('riceball') : `<img src="${photo}" alt="下班照">`
    const line = side
      ? 'M0 105 C72 105 46 58 94 66 C145 78 119 132 166 126 L225 93'
      : 'M12 111 C46 134 103 126 91 95 C82 70 45 116 80 126 C143 144 176 105 240 105'
    return `<div class="ys-half ${turned[side] ? 'ys-turned' : ''}">
      ${
        turned[side]
          ? `<strong>${caption[side]}</strong><svg viewBox="0 0 240 156" aria-hidden="true">
       <path stroke="#bf3429" stroke-width="3" d="${line}" fill="none"/></svg>`
          : front
      }
      <small>${side ? '蓝帽' : '红帽'}　/　${turned[side] ? '背面' : hung ? '申请人' : '下班照'}</small></div>`
  }
  const line = done
    ? hung
      ? '饭团在「代班人」那栏踩了一脚。第二天七点，两顶帽子第一次一起挂在了面馆的衣钩上。'
      : '「拍一张吗？」陈屿把相机举起来。对面两个人都没抬头。「等一下，面要坨了。」'
    : hung
      ? '两张请假条粘在一块，饭团坐在上面，露出一红一蓝两个纸角。'
      : '收好照片的时候，红帽看见自己的那张背面露出一截线头。蓝帽手里的那张也有。'
  return frame(
    8,
    `<div class="ys-keepsake ys-morning">
    <div class="ys-halves ${done ? 'ys-paired' : ''}">${half(0)}${half(1)}
      ${
        done && hung
          ? `<svg viewBox="0 0 100 100" class="ys-paw" aria-label="饭团的爪印" role="img">
        <circle cx="50" cy="50" r="46" stroke="currentColor" stroke-width="3" fill="none"/>
        <ellipse cx="24" cy="42" rx="6" ry="10"/><ellipse cx="39" cy="29" rx="7" ry="11"/>
        <ellipse cx="61" cy="29" rx="7" ry="11"/><ellipse cx="76" cy="42" rx="6" ry="10"/>
        <path d="M32 58Q50 25 68 58Q83 82 58 75Q50 71 42 75Q17 82 32 58"/></svg>`
          : ''
      }</div>
    <article>${mini('尾声　/　' + (hung ? '饭团的第一单' : '相纸背面'))}
      <h1>${done ? '对面有人。' : hung ? '谁来开门？' : '把两张放一起'}</h1><p role="status">${line}</p>
      ${
        done
          ? '<div class="ys-aside">那天的早餐照上，只有两碗面。<br>这回他们都知道，对面坐着谁。</div>'
          : [0, 1]
              .map((n) =>
                button(
                  'flip' + n,
                  (n ? '<kbd>↵</kbd> 蓝帽' : '<kbd>E</kbd> 红帽') + '　' + (turned[n] ? '翻好了' : '翻过来'),
                  n ? 'ys-blue' : 'ys-red',
                  turned[n],
                ),
              )
              .join('')
      }
      <footer>${button('read', '回看合照', 'ys-link')}${go('off', '下班')}</footer>
    </article></div>`,
    { place: '收工以后', back: done ? 'noodles' : 'desk' },
  )
}
export function keepsakePage(book, img, consent, err) {
  const both = consent.every(Boolean)
  const line = both ? '两顶帽子都点头了。挂在打字机旁边吗？' : '只有两位都点头才能挂起。拍得不满意也可以再来一张。'
  return frame(
    8,
    `<div class="ys-keepsake">
    <div class="ys-large"><figure class="ys-print"><img src="${img}" alt="刚拍好的下班照"><figcaption>两顶帽子都在了　·　晚风镇</figcaption></figure>
    <aside>${outtake(book.jobs[0])}<small>入职日 · ${staffPrint(book.jobs[0])}</small></aside></div>
    <article>${mini('愿望阁　/　最后一格')}<h1>这一张，留哪儿？</h1><p role="status">${err || line}</p>
      ${button('consent0', '<kbd>E</kbd> 红帽　' + (consent[0] ? '✓ 已同意 · 撤回' : '同意挂起'), 'ys-red')}
      ${button('consent1', '<kbd>↵</kbd> 蓝帽　' + (consent[1] ? '✓ 已同意 · 撤回' : '同意挂起'), 'ys-blue')}
      <footer>${button('keep', '<kbd>1</kbd> 各留一张')}${go('hang', '<kbd>2</kbd> 挂在阁楼', !both)}</footer>
      <footer>${button('again', '重拍　⌫', 'ys-link')}${button('save', '下载这张', 'ys-link')}</footer>
    </article>
  </div>`,
  )
}

function handset(name, key, caption, colour, turn, locked) {
  const k = colour === 'red' ? 'r' : 'b'
  return `<div class="ys-hand ys-${colour}"><b>${name}</b>
    ${turn ? button(k + '-', turn[0], 'ys-turn', locked) : ''}
    ${key ? button(k + '!', '<kbd>' + key + '</kbd>' + caption, 'ys-press', locked) : '<span>' + caption + '</span>'}
    ${turn ? button(k + '+', turn[1], 'ys-turn', locked) : ''}</div>`
}
const red = (caption, turn, locked, key = 'E') => handset('红帽', key, caption, 'red', turn, locked)
const blue = (caption, turn, locked, key = '↵') => handset('蓝帽', key, caption, 'blue', turn, locked)
function desk(book, w) {
  const id = w.id,
    j = book.jobs,
    [a, b] = w.locks,
    ok = a && b
  const aKeys = ['A', 'D'],
    bKeys = ['←', '→']
  switch (id) {
    case 1:
      return [
        exposure(w),
        !a ? '林夏说「别贴」，陈屿转身就去招呼全班来拍。' : '林夏　「别贴到班上。我想一人留一张。」',
        !a
          ? '红帽先问林夏。蓝帽用左右键挪镜头。'
          : !b
            ? '找到窗玻璃里的两个人，再问陈屿。'
            : '陈屿　「这回，别把我从窗户上裁掉了。」',
        red(a ? '再问一次' : '听她说完') + blue(b ? '松开取景' : '问陈屿', bKeys),
        go('finish', '拍两张', !ok),
      ]
    case 2:
      return [
        camellia(w),
        '阿棠　「上回那朵她卖了五块。你说，这次能不能把价钱藏起来？」',
        !a
          ? '红帽浇三滴水，等花梗抬起来。'
          : !b
            ? '蓝帽翻到背面，写上收件人的名字。'
            : '留下半张花纸，或用妈妈以前缝的旧布袋装好。',
        red(a ? '已扶稳' : '浇水 ' + w.left + '/3', null, a) +
          blue(['翻过价签', '写上名字', '祝岚女士收'][w.right], null, b),
        ok ? choices('paper', '折半张花纸', 'cloth', '用旧布袋') : '',
      ]
    case 3:
      return [
        beacon(w),
        '周野　「她说不用等。我得叫最后一拨人也看清，台阶这儿缺了一角。」',
        !ok
          ? '红帽 A / D 调灯，E 拧紧。蓝帽 ← 走到缺角，再按回车检查。'
          : '灯照稳了。两种办法都能把人安全送上岸。想想，周野今天什么时候能下班？',
        red(a ? '松灯架' : '拧紧灯架', aKeys) + blue(b ? '再检查' : '检查脚下', bKeys),
        ok ? choices('early', '固定灯架，交班', 'late', '陪最后一拨人走') : '',
      ]
    case 4:
      return [
        proof(w),
        w.proof
          ? '陈屿　「能让我先看看吗？她坐那边是什么样子，我还没见过。」'
          : '林夏　「面我认识。你呢？」信里多了三张她坐在桌边的画。',
        w.proof
          ? '这张寄出去就定下来了。想换姿势，先把试样拆开。'
          : (j[2]?.detail === 'paper'
              ? '半张花纸，折痕正好当桌沿。'
              : j[2]?.detail === 'cloth'
                ? '旧布袋里还有两个木夹。'
                : '') + '红帽拍陈屿，蓝帽选画。各挑一张夹好。',
        w.proof ? '' : red(a ? '松夹' : '夹照片', aKeys) + blue(b ? '松夹' : '夹画', bKeys),
        w.proof
          ? button('change', '拆开重选') + go('finish', '寄出试样')
          : ok
            ? choices('join', '拼起桌沿', 'gap', '留一道白边')
            : '',
      ]
    case 5: {
      const full = w.petals.length === stitchOrder.length
      const extra =
        j[2]?.detail === 'cloth'
          ? '阿棠从旧布袋拆了两片白布。'
          : j[2]?.detail === 'paper'
            ? '半张花纸垫在绣框下面。'
            : ''
      const row =
        w.pattern === 'odd'
          ? red('转绣框', aKeys, false, '') + blue('踩踏板')
          : red('踩踏板') + blue('转绣框', bKeys, false, '')
      return [
        embroidery(w),
        !w.side
          ? '祝岚　「二十一岁那道身高线？头一回穿高跟鞋，过桥丢了左脚那朵花。」'
          : '阿棠　「妈妈，你还想要那双鞋吗？」',
        full
          ? w.side
            ? '祝岚把那双穿旧的帆布鞋摆在了桌上。'
            : '阿棠　「一朵收针了。另一朵，换谁来？」'
          : (!w.side ? extra : '') + '转动绣框，把金色花瓣送到最上方的针尖，再踩一针。',
        full ? '' : row,
        (full ? (w.side ? go('finish', '别在鞋上') : choices('odd', '换手做一朵', 'twin', '照原样再缝')) : '') +
          button('undo', '退一针', 'ys-link', !w.knot && !w.petals.length && !w.side),
      ]
    }
    case 6: {
      const sit = book.answer === 'sit',
        done = w.drawn === traces[w.trace]?.length
      return [
        supperArt(w, sit),
        answerLine(book),
        !ok
          ? sit
            ? '红帽倒两勺热汤。蓝帽擦出一扇小窗，等玻璃起雾。'
            : '红帽把汤面分装。蓝帽合上盒盖，折好纸提手。'
          : !w.trace
            ? sit
              ? '雾气正好，留点什么？'
              : '纸提手上还有一块空地方。'
            : done
              ? sit
                ? '玻璃那边传来轻轻一声响。'
                : '包扎好了，汤在另一边。'
              : '按序点亮圆点，或让蓝帽按回车，连成一笔。',
        w.trace
          ? ''
          : red((sit ? ['倒汤', '再添一勺', '已倒好'] : ['装面', '汤装另一边', '分好了'])[w.left], null, a) +
            blue((sit ? ['擦玻璃', '呵一口气', '起雾了'] : ['合盖', '折提手', '折好了'])[w.right], null, b),
        !ok
          ? ''
          : w.trace
            ? button('change', '擦掉重画') + go('finish', sit ? '请他坐下' : '递给周野', !done)
            : sit
              ? choices('bowl', '画一只碗', 'fish', '画一尾鱼')
              : choices('map', '画回家路', 'time', '写开门时间'),
      ]
    }
  }
}

export function workPage(book, w) {
  const i = w.id
  const [image, line, hint, hands, actions] = desk(book, w)
  const counter =
    i === 5
      ? '第 ' + (w.side + 1) + ' 朵　·　' + w.petals.length + ' / 5 针'
      : i === 4
        ? w.proof
          ? '合印试样'
          : '两张桌子'
        : i === 6
          ? book.answer === 'sit'
            ? '窗台'
            : '打包台'
          : '工坊 · 造景'
  return frame(
    i,
    `<div class="ys-work">
    <section class="ys-tray"><div class="ys-tray-top">${mini(counter)}
    <span>${i === 4 && !w.proof ? w.locks.map((yes, n) => (n ? '画' : '照片') + (yes ? ' ✓' : ' ○')).join('　') : ''}</span></div>
    <div class="ys-stage">${image}</div><div class="ys-pads">${hands}</div></section>
    <article>${mini(lead[i])}<h1>${headings[i]}</h1><p>${line}</p>
    <div class="ys-aside${w.note ? ' ys-error' : ''}" role="status">${w.note || hint}</div><footer>${actions}</footer>
    </article></div>
    <div class="ys-foot">${i < 4 ? '造景时暂停船钟。做完回到工坊，备好纸和蜡，盖印后再送达。' : '可以依次操作两顶帽子 · 点按钮或使用对应按键'}</div>`,
    { back: i === 6 ? 'noodles' : i === 1 ? 'sky' : plate[i], place: i === 6 ? '晚风面馆' : null },
  )
}
