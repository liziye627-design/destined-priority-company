import { wishes, actions } from './story.js'
import { colleagues } from './dialogue.js'
import { localLetterPostscript, askLetterPostscript } from './agent.js'

const btn = (key, label, alt = true, disabled = false) =>
  '<button class="cta ' +
  (alt ? 'alt' : '') +
  '" data-do="' +
  key +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  label +
  '</button>'
const close = '<button class="close" data-do="close" aria-label="合上">×</button>'
const seal = (words) => '<div class="seal">' + words.slice(0, 2) + '<br>' + words.slice(2) + '</div>'
const pad = (n) => String(n).padStart(3, '0')
function reply(r, includeShot) {
  const w = wishes[r.id],
    who = r.id === 3 ? '你自己' : w.signed
  const events = r.effects.map((k) => w.replies[k]).join('')
  const replyText = r.late
    ? [
        '早上，船靠岸时我才拆开信。他没来得及赶昨晚的船，我也没急着说再见。我寄回了第一张车窗外的速写。',
        '清早，妈妈把迟来的花插在窗前，推开我的房门说，醒醒，陪妈妈看花吧。',
        '我在晨光里拆开信。昨晚那一页空着也没关系，今天，我想从一顿热早饭写起。',
      ][r.id]
    : r.method === 'hand'
      ? [
          '你递给我的信还带着掌心的温度。我跑回码头，把速写本翻给他看。这一次，我让他把自己也画进来。',
          '妈妈捧着你送来的信走到花铺，第一次挑了枝花给自己。她说，今晚我们早点收摊吧。',
          '你把信交给我时，我第一次看着末班船慢慢开走。沿江走回家的路，原来这么漂亮。',
        ][r.id]
      : w.answer
  const stars = Math.max(1, Math.min(3, r.stars || (r.late ? 2 : 3)))
  const badges = []
  if (r.duoSeal) badges.push('双人同心印')
  if (r.hotPasses) badges.push('越岛热传')
  if (r.doubleSwaps) badges.push('凌空双换')
  if (r.highFives) badges.push('默契击掌')
  if (r.effects.includes('flower')) badges.push('花香入画')
  if (r.linked) badges.push('雨后虹光')
  if (r.rescued) badges.push('饭团爪印')
  const ps = r.ps || localLetterPostscript(r)
  return (
    '<div class="eyebrow">回信第 ' +
    pad(r.no) +
    ' 号　·　' +
    w.name +
    '<span class="stars" aria-label="评分 ' +
    stars +
    ' 星">' +
    '★'.repeat(stars) +
    '☆'.repeat(3 - stars) +
    '</span></div>' +
    seal(r.duoSeal ? '同心双印' : r.late ? '清晨收信' : r.method === 'hand' ? '亲手送达' : '心意送达') +
    '<h1>' +
    (r.id === 3 ? '收件人，' + who : '来自' + who + '的信') +
    '</h1>' +
    (includeShot && r.photo ? '<img alt="这一回营业留下的合照">' : '<div class="rule"></div>') +
    '<p class="hand">' +
    events +
    '</p><p class="hand">' +
    (r.id === 3 ? w.meaning : '') +
    replyText +
    '</p>' +
    (ps ? '<div class="letter-ps" id="letterPs">' + ps + '</div>' : '') +
    (badges.length
      ? '<div class="chips">' + badges.map((b) => '<span>✦ ' + b + '</span>').join('') + '</div>'
      : '') +
    '<div class="eyebrow">' +
    (r.effects.map((k) => actions[k]?.short || '').join('　·　') || '一封写给自己的信') +
    (r.helped ? '　·　顺路帮忙 ' + Number(r.helped) + ' 次' : '') +
    (r.passes ? '　／　传递 ' + r.passes + ' 次' : '') +
    '</div>'
  )
}
export function mountBook(el, mode, { s, idx, failedSave }, on) {
  const w = wishes[s.id]
  let html = '',
    cls = 'letter',
    photo = null,
    activeRecord = null
  if (mode === 'cast') {
    cls = ''
    html =
      close +
      '<div class="casttitle"><div class="eyebrow">命中注定有限公司　·　员工手册</div><h1>愿望阁的三位同事</h1></div>' +
      colleagues
        .map(
          (c, i) =>
            '<div class="castnote" data-colleague="' +
            i +
            '" style="left:' +
            [18.8, 50, 81.2][i] +
            '%"><b>' +
            c.name +
            '</b><span class="cast-role">' +
            c.badge +
            ' · ' +
            c.role +
            '</span><span class="cast-bio">' +
            c.bio +
            '</span><button type="button" class="cast-quip-btn" data-quip="' +
            i +
            '">听TA说一句 ♪</button></div>',
        )
        .join('') +
      '<div id="castQuip" hidden></div>' +
      '<div class="castbar">' +
      btn('left', '↶ 转身') +
      btn('idle', '站立') +
      btn('walk', '小跑') +
      btn('hold', '捧起木牌') +
      btn('smile', '笑一笑') +
      btn('right', '转身 ↷') +
      btn('close', s.shop ? '回到店里' : s.zone === 'town' ? '回到江边' : '回到阁楼', false) +
      '</div>'
  } else if (mode === 'note') {
    html =
      '<div class="eyebrow">爱意翻译记录　No. ' +
      pad(s.id + 1) +
      '</div>' +
      seal('爱意译毕') +
      '<h1>' +
      w.title +
      '</h1>' +
      '<div class="rule"></div><p>原文　「我爱你。」</p><p class="meaning">' +
      w.meaning +
      '</p><p>选小雨、纸飞机、花灯、合照或阳台的「小象浇花」入画。把信纸和热蜡送到下方封信台，两人并肩盖印还能盖出金色双印章！</p>' +
      '<div class="bottom-row">' +
      btn('continue', '去工坊试试　›', false) +
      '</div>'
  } else if (mode === 'letter') {
    const r = s.last
    activeRecord = r
    html =
      reply(r, true) +
      (failedSave ? '<p>本地保存空间不足，这封信暂时只在本次游玩中保留。</p>' : '') +
      '<div class="bottom-row">' +
      btn('continue', '收好回信，回愿望阁　›', false) +
      '</div>'
    photo = r.photo
  } else if (mode === 'album') {
    const r = s.letters[idx]
    activeRecord = r
    photo = r?.photo
    html =
      close +
      (r
        ? reply(r, true) +
          '<div class="bottom-row">' +
          btn('prev', '上一封', true, idx === 0) +
          btn('next', '下一封', true, idx === s.letters.length - 1) +
          btn('close', '合上回信簿', false) +
          '</div>'
        : '<div class="eyebrow">回信长廊</div><h1>等一封回信</h1><p>每送出一份心意，这里就会多一张阁楼的照片和一封回信。完成三种不同的心愿后，记得再去看看木牌架。</p><div class="bottom-row">' +
          btn('close', '去听心愿', false) +
          '</div>')
  } else {
    cls += ' help'
    html =
      close +
      '<div class="eyebrow">命中注定有限公司　·　值班手册</div><h1>两个人，一间愿望阁</h1><div class="rule"></div>' +
      '<dl><dt>同屏双人</dt><dd>红帽 WASD 走动，E 互动，Q 抛接，左 Shift 冲刺；蓝帽方向键、回车、英文句号，右 Shift 或 / 冲刺。冲刺碰上搭档触发「默契击掌」加速！</dd>' +
      '<dt>巧手协作</dt><dd>跨岛远抛热蜡可回温 +3 秒，双手同时互换触发「凌空双换」令轮渡多等 5 秒；两人并肩在封信台盖印可得「同心双印」。</dd>' +
      '<dt>阳台彩蛋</dt><dd>左下「小象浇花」连点 3 次可让花香入画、延长轮渡 10 秒并安抚滚烫蜡炉；右下「猫咪摇铃」可远程唤饭团叼回飞走的信纸、按快门或稳住热蜡。</dd>' +
      '<dt>听见心愿</dt><dd>木牌插进留声机，左边调唱针，右边转满摇柄。插牌后 105 秒赶船，阅读与交谈时暂停；也可以点地板/机关单人键鼠游玩。</dd>' +
      '<dt>江岸出勤</dt><dd>点圆窗去江边，点店招一起进店，在柜台取件。找镇民「递小纸条」或开启「双人拌嘴」可挖出隐藏心事线索与造景秘籍！按 V 暂停看风景。</dd>' +
      '<dt>值班小记</dt><dd>J 居民手帐，C 员工手册，L 回信簿，M 声音，F 全屏，空格跳过放映。最近 12 封回信保存在当前浏览器。</dd></dl>' +
      '<div class="bottom-row">' +
      btn('intro', '重看序章') +
      btn('resetCheck', '重接这单') +
      btn('close', '继续营业', false) +
      '</div>'
    if (mode === 'resetCheck')
      html =
        close +
        '<h1>重新接取心愿？</h1><p>这次还没送出的心意会重新开始。回信簿里的照片和信件都会保留。</p><div class="bottom-row">' +
        btn('close', '继续营业') +
        btn('restart', '重新开始', false) +
        '</div>'
  }
  el.innerHTML = cls ? '<section class="' + cls + '">' + html + '</section>' : html
  if (el.querySelector('img') && typeof photo === 'string' && photo.startsWith('data:image/jpeg;base64,'))
    el.querySelector('img').src = photo
  el.querySelectorAll('[data-do]').forEach((b) => (b.onclick = () => on(b.dataset.do)))

  // Interactive Colleague Quips in 员工手册
  if (mode === 'cast') {
    const quipIdx = [0, 0, 0]
    const quipEl = el.querySelector('#castQuip')
    el.querySelectorAll('[data-quip]').forEach((btnEl) => {
      btnEl.onclick = (ev) => {
        ev.stopPropagation()
        const ci = Number(btnEl.dataset.quip)
        const c = colleagues[ci]
        if (!c || !quipEl) return
        const line = c.quips[quipIdx[ci] % c.quips.length]
        quipIdx[ci]++
        quipEl.hidden = false
        quipEl.textContent = c.name + '：' + line
      }
    })
  }

  // Live Local AI Personalized Postscript enrichment for freshly delivered letters!
  if (activeRecord && mode === 'letter' && !activeRecord.ps) {
    const psEl = el.querySelector('#letterPs')
    if (psEl) {
      askLetterPostscript(activeRecord).then(({ text, isAi }) => {
        if (!text || !psEl.isConnected) return
        activeRecord.ps = text
        psEl.innerHTML = text + (isAi ? '<small>✦ 本机 AI 亲笔附言</small>' : '')
      })
    }
  }
}
