import { wishes, actions } from './story.js'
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
  const reply = r.late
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
  return (
    '<div class="eyebrow">回信第 ' +
    pad(r.no) +
    ' 号　·　' +
    w.name +
    '</div>' +
    seal(r.late ? '清晨收信' : r.method === 'hand' ? '亲手送达' : '心意送达') +
    '<h1>' +
    (r.id === 3 ? '收件人，' + who : '来自' + who + '的信') +
    '</h1>' +
    (includeShot && r.photo ? '<img alt="这一回营业留下的合照">' : '<div class="rule"></div>') +
    '<p class="hand">' +
    events +
    '</p><p class="hand">' +
    (r.id === 3 ? w.meaning : '') +
    reply +
    '</p>' +
    '<div class="eyebrow">' +
    (r.effects.map((k) => actions[k]?.short || '').join('　·　') || '一封写给自己的信') +
    (r.rescued ? '　·　饭团的爪印' : '') +
    (r.linked ? '　·　雨后虹光' : '') +
    (r.helped ? '　·　顺路帮忙 ' + Number(r.helped) + ' 次' : '') +
    (r.passes ? '　／　传递 ' + r.passes + ' 次' : '') +
    '</div>'
  )
}
export function mountBook(el, mode, { s, idx, failedSave }, on) {
  const w = wishes[s.id]
  let html = '',
    cls = 'letter',
    photo = null
  if (mode === 'cast') {
    cls = ''
    html =
      close +
      '<div class="casttitle"><div class="eyebrow">命中注定有限公司　·　员工手册</div><h1>愿望阁的三位同事</h1></div>' +
      ['红帽', '蓝帽', '饭团']
        .map(
          (n, i) =>
            '<div class="castnote" style="left:' +
            [20.3, 50, 80.2][i] +
            '%"><b>' +
            n +
            '</b>' +
            ['双辫与山茶花　·　心愿收件员', '斜挎信封包　·　心声放映员', '虎斑尾巴　·　正式员工'][i] +
            '</div>',
        )
        .join('') +
      '<div class="castbar">' +
      btn('left', '↶ 转身') +
      btn('idle', '站立') +
      btn('walk', '小跑') +
      btn('hold', '捧起木牌') +
      btn('smile', '笑一笑') +
      btn('right', '转身 ↷') +
      btn('close', '回到阁楼', false) +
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
      '</p><p>选小雨、纸飞机、花灯或合照入画。把信纸和热蜡送到下方封信台，盖好印，寄出或亲手交给对方。</p>' +
      '<div class="bottom-row">' +
      btn('continue', '去工坊试试　›', false) +
      '</div>'
  } else if (mode === 'letter') {
    const r = s.last
    html =
      reply(r, true) +
      (failedSave ? '<p>本地保存空间不足，这封信暂时只在本次游玩中保留。</p>' : '') +
      '<div class="bottom-row">' +
      btn('continue', '收好回信，回愿望阁　›', false) +
      '</div>'
    photo = r.photo
  } else if (mode === 'album') {
    const r = s.letters[idx]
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
      '<dl><dt>同屏双人</dt><dd>红帽用 WASD 走动，E 互动，Q 抛接。蓝帽用方向键、回车和英文句号。木牌、热蜡、信纸和礼物都能抛接交换。</dd>' +
      '<dt>一个人玩</dt><dd>用任一角色即可。也可以点木牌和机关自动走过去，点地板走动，点头顶数字切换角色。看到指针时，在金色区域内再点一下。</dd>' +
      '<dt>听见心愿</dt><dd>木牌插进留声机，左边调唱针，右边转满摇柄。插牌后有 105 秒赶船，阅读、看戏和交谈时暂停，错过则改为清晨收信。</dd>' +
      '<dt>心意入画</dt><dd>选一种或叠加几种风景。相机上弦后跑进光圈或找饭团。右边取纸，左边点火煮蜡，3 秒后取蜡，9 秒内送到下方封信台。放好两样后再点一次盖印。</dd>' +
      '<dt>江岸出勤</dt><dd>在留声机寄信，或点圆窗去晚风镇亲手送。和居民聊天、接差事、去店铺取件。赶船期间每办完一件顺路的小事，多 15 秒。</dd>' +
      '<dt>值班小记</dt><dd>J 看居民，C 看角色，L 读回信，M 切换声音，F 全屏，空格跳过放映。最近 12 封回信保存在当前浏览器。</dd></dl>' +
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
}
