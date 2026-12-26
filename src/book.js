import { wishes, actions } from './story.js'
import { detailLabels, detailFromLetter } from './shifts/ledger.js'
import { handNotes } from './shifts/letters.js'
import { colleagues, duoCgMeta } from './dialogue.js'
import { residentSpread } from './residents/album.js'
import { localLetterPostscript, askLetterPostscript } from './agent.js'
import { WISH_OUTCOMES, getWishIntel } from './intel.js'
import {
  LOVE_TRANSLATIONS,
  PRESET_0520_LINES,
  POSTCARD_THEMES,
  craftedLoveLines,
  escapeHtml,
  loadLove0520,
  saveLove0520,
  renderLovePostcard,
} from './love.js'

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
  const events = r.effects.map((k) => {
    if (r.id === 0 && k === 'rain') {
      if (r.rainHolder === 1) return '他那把蓝伞突然不见了。我把杏黄伞往相机那边挪了挪，才发现镜头里一直是我。'
      if (r.rainHolder === 0) return '我的杏黄伞不见了。他举着蓝伞跑来，右肩淋得湿透，还问我的画纸有没有湿。'
    }
    return w.replies[k]
  }).join('')
  const outcome = r.outcome || 'sincere'
  const meta = r.id < 3 ? WISH_OUTCOMES[r.id] : null
  const replyText =
    !r.late && (outcome === 'perfect' || outcome === 'mishap') && (r.outcomeLetter || meta?.[outcome]?.letter)
      ? r.outcomeLetter || meta[outcome].letter
      : r.late
        ? [
            r.effects.includes('photo')
              ? '车开的时候，我把照片贴在了玻璃上。他也举起了他的那张。隔着两张照片，我总算敢冲他挥手了。'
              : '进站的时候才拆开信。第一张车窗外的速写，我已经寄给他了。',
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
  if (r.method === 'ferry') badges.push('晚风号船邮')
  if (outcome === 'perfect') badges.push('★ 信息素共振')
  if (outcome === 'mishap') badges.push('⚡ 乌龙神助攻')
  if (r.negativeAligned) badges.push('拉回倒影')
  if (r.camelliaWax) badges.push('山茶香蜡')
  if (r.clockHushed) badges.push('慢走批条')
  if (r.shopAssist) badges.push('现场神助攻')
  if (r.duoSeal) badges.push('双人同心印')
  if (r.hotPasses) badges.push('越岛热传')
  if (r.doubleSwaps) badges.push('凌空双换')
  if (r.highFives) badges.push('默契击掌')
  if (r.effects.includes('flower')) badges.push('花香入画')
  if (r.linked) badges.push('雨后虹光')
  if (r.rescued) badges.push('饭团爪印')
  const ps = r.ps || localLetterPostscript(r)
  const slipEsc = String(r.playerNote || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
  const playerSlipBlock = slipEsc
    ? '<div class="player-slip-card"><span>✎ 你塞进信封的亲笔小纸条</span><b>「' + slipEsc + '」</b></div>'
    : ''
  const outcomeBanner =
    outcome === 'perfect'
      ? '<div class="outcome-banner outcome-perfect">★ ' + (r.outcomeTitle || meta?.perfect?.title || '隐藏完美结局') + '</div>'
      : outcome === 'mishap'
        ? '<div class="outcome-banner outcome-mishap">⚡ ' + (r.outcomeTitle || meta?.mishap?.title || '搞笑乌龙彩蛋') + '</div>'
        : ''
  const cgKey = outcome === 'perfect' ? r.cg || meta?.cg : ''
  const cgSrc = cgKey ? window.riverArt?.cg?.[cgKey] : ''
  const cgInfo = cgKey ? duoCgMeta[r.id] : null
  const cgBlock =
    cgSrc && cgInfo
      ? '<figure class="letter-cg" data-cg-open="' +
        r.id +
        '"><img src="' +
        cgSrc +
        '" alt="' +
        cgInfo.title +
        '"><figcaption><b>★ 专属双人记忆 CG 已解锁 · ' +
        cgInfo.title +
        '</b><span>点相纸查看大图</span></figcaption></figure>'
      : ''
  const teaseBlock =
    outcome === 'sincere' && meta
      ? '<div class="letter-tease">✦ 探索提示：' + meta.townTease + '</div>'
      : ''
  const sealWords =
    outcome === 'perfect'
      ? '心意共振'
      : outcome === 'mishap'
        ? '乌龙助攻'
        : r.duoSeal
          ? '同心双印'
          : r.late
            ? '清晨收信'
            : r.method === 'hand'
              ? '亲手送达'
              : r.method === 'ferry' ? '晚风船邮' : '心意送达'
  const loveLines = craftedLoveLines(r)
  const lovePack = LOVE_TRANSLATIONS[r.id] || LOVE_TRANSLATIONS[3]
  const translationCard =
    '<div class="love-translation-card">' +
    '<div class="love-orig"><small>原文存档</small><strong>「我爱你。」</strong><span>' +
    escapeHtml(lovePack.pair) +
    '</span></div>' +
    '<div class="love-rendered"><small>你们是这样翻译这句话的</small><ul>' +
    loveLines
      .map((l) => '<li><em>' + escapeHtml(l.badge) + '</em><span>' + escapeHtml(l.text) + '</span></li>')
      .join('') +
    '</ul></div></div>'
  const shot = r.rainPortrait && r.id === 0 && (r.rainHolder === 0 || r.rainHolder === 1)
    ? '<figure class="rain-print"><img class="letter-shot" alt="陈屿和林夏在江边共伞">' +
      '<figcaption><small>拾光照相馆　·　2000.07</small><b>' +
      (r.rainHolder === 1 ? '杏黄伞下' : '蓝伞下') + '</b><span>' +
      (r.rainHolder === 1 ? '桥在那边，你怎么一直拍我？' : '那你……能再靠近一点吗？') +
      '</span></figcaption></figure>'
    : '<img class="letter-shot" alt="这一回营业留下的合照">'
  const saved0520 = r.id === 3 ? loadLove0520() : null
  const themeBarHtml =
    '<div class="postcard-themes" role="group" aria-label="选择明信片纸张">' +
    POSTCARD_THEMES.map(
      (t, ti) =>
        '<button type="button" class="pc-theme-pill' +
        (ti === 0 ? ' active' : '') +
        '" data-pc-theme="' +
        t.key +
        '"><i style="background:' +
        t.swatch +
        '"></i><span>' +
        t.name +
        '</span></button>',
    ).join('') +
    '</div>'
  const selfComposer =
    r.id === 3
      ? '<div class="love-0520-box">' +
        '<div class="love-0520-head"><span>♥ 第 0520 号 · 留给屏幕前的你们</span><small>红帽 × 蓝帽共同盖印，可切换三种纸张下载高清明信片</small></div>' +
        '<div class="love-0520-presets">' +
        PRESET_0520_LINES.map(
          (line) =>
            '<button type="button" class="love-preset" data-preset="' +
            escapeHtml(line) +
            '">' +
            escapeHtml(line) +
            '</button>',
        ).join('') +
        '</div>' +
        '<div class="love-0520-inputs">' +
        '<input type="text" class="love-input-to" maxlength="14" placeholder="写给（如：搭档 / 自己）" value="' +
        escapeHtml(saved0520?.to || '屏幕前的你') +
        '">' +
        '<input type="text" class="love-input-from" maxlength="14" placeholder="落款（如：红帽 & 蓝帽）" value="' +
        escapeHtml(saved0520?.from || '红帽 & 蓝帽') +
        '">' +
        '</div>' +
        '<input type="text" class="love-input-line" maxlength="42" placeholder="把你的「我爱你」译成一句话…" value="' +
        escapeHtml(saved0520?.line || PRESET_0520_LINES[0]) +
        '">' +
        themeBarHtml +
        '<div class="love-0520-actions">' +
        '<button type="button" class="cta" data-stamp-0520>♥ 共同盖下「0520 · 我爱你」火漆印</button>' +
        '<button type="button" class="cta alt" data-preview-postcard="0520">✉ 预览精装明信片</button>' +
        '<button type="button" class="cta alt" data-export-postcard="0520">⬇ 保存第 0520 号明信片 PNG</button>' +
        '</div>' +
        '<div class="love-0520-status" id="love0520Status">' +
        (saved0520?.stampedAt ? '✦ 已盖印珍藏（' + escapeHtml(saved0520.stampedAt) + '）' : '') +
        '</div></div>'
      : ''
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
    seal(sealWords) +
    '<h1>' +
    (r.id === 3 ? '收件人，' + who : '来自' + who + '的信') +
    '</h1>' +
    outcomeBanner +
    (cgBlock || (includeShot && r.photo ? shot : '<div class="rule"></div>')) +
    translationCard +
    '<p class="hand">' +
    events + (handNotes[detailFromLetter(r)] || '') +
    '</p><p class="hand">' +
    (r.id === 3 ? w.meaning : '') +
    replyText +
    '</p>' +
    playerSlipBlock +
    selfComposer +
    (ps ? '<div class="letter-ps" id="letterPs">' + ps + '</div>' : '') +
    (badges.length
      ? '<div class="chips">' + badges.map((b) => '<span>✦ ' + b + '</span>').join('') + '</div>'
      : '') +
    teaseBlock +
    '<div class="eyebrow">' +
    (r.effects.map((k) => actions[k]?.short || '').join('　·　') || '一封写给自己的信') +
    (r.helped ? '　·　顺路帮忙 ' + Number(r.helped) + ' 次' : '') +
    (r.passes ? '　／　传递 ' + r.passes + ' 次' : '') +
    '</div>'
  )
}
export function mountBook(el, mode, { s, idx, failedSave, winter = false, shiftLabel }, on) {
  const w = wishes[s.id]
  let html = '',
    cls = 'letter',
    photo = null,
    activeRecord = null
  if (mode === 'cast' && idx) {
    cls = ''
    html = residentSpread(idx, btn, close)
  } else if (mode === 'cast') {
    cls = ''
    html =
      close +
      '<button type="button" class="to-folio" data-do="cast1">江岸人物志　›</button>' +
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
      btn('hold', '捧起扭蛋') +
      btn('smile', '笑一笑') +
      btn('right', '转身 ↷') +
      btn('close', s.zone === 'ferry' ? '回到船上' : s.shop ? '回到店里' : s.zone === 'town' ? '回到江边' : '回到阁楼', false) +
      '</div>'
  } else if (mode === 'note') {
    const meta = s.id < 3 ? WISH_OUTCOMES[s.id] : null
    const intel = meta ? getWishIntel(s.world, s.id) : []
    const intelCard = meta
      ? intel.length
        ? '<div class="intel-card unlocked"><div class="intel-head">✦ 已捕获心意信息素（' +
          intel.length +
          ' 条）</div><div class="intel-tags">' +
          intel.map((c) => '<span>✦ ' + c.title + '</span>').join('') +
          '</div><p><b>★ 完美定制配方：</b>' +
          meta.perfectHint +
          '</p><p><b>⚡ 趣味乌龙尝试：</b>' +
          meta.mishapHint +
          '</p></div>'
        : '<div class="intel-card"><div class="intel-head">✦ 可选高回报玩法 · 心意信息素</div><p>无需强制了解角色，直接造景就能寄出真诚回信；若去晚风镇的 3D 小店逛逛（' +
          meta.townTease +
          '），还能解锁隐藏完美结局与专属双人 CG！</p></div>'
      : ''
    const lovePack = LOVE_TRANSLATIONS[s.id] || LOVE_TRANSLATIONS[0]
    html =
      '<div class="eyebrow">爱意译笺　·　No. ' +
      pad(s.id + 1) +
      '　·　' +
      escapeHtml(lovePack.pair) +
      '</div>' +
      seal('待译爱意') +
      '<h1>' +
      w.title +
      '</h1>' +
      '<div class="love-note-hero">' +
      '<div class="love-note-orig"><small>事务所的译题</small><strong>「我爱你。」</strong></div>' +
      '<div class="love-note-arrow">译成 ›</div>' +
      '<div class="love-note-meaning"><small>本单想说出口的意思</small><p class="meaning">' +
      w.meaning +
      '</p><div class="love-note-blank">' + (s.id === 0
        ? '陈屿把相机交给了你们。「我数到三，她就会跑过来看。你们等她笑了再拍啊。」'
        : '小雨、纸飞机、花灯、合照，或一捧花香。你想往信里装哪一样？') + '</div></div>' +
      '</div>' +
      '<p>把信纸和热蜡送到下方封信台，两人并肩盖印还能压出金色「我爱你 · 同心双印」！</p>' +
      intelCard +
      '<div class="bottom-row">' +
      (s.id < 3 && s.zone === 'room' ? btn('workShift', '双人 · '+detailLabels[s.id]+'　N') : '') +
      btn('continue', '去工坊翻译这句「我爱你」　›', false) +
      '</div>'
  } else if (mode === 'letter') {
    const r = s.last
    activeRecord = r
    html =
      reply(r, true) +
      (failedSave ? '<p>本地保存空间不足，这封信暂时只在本次游玩中保留。</p>' : '') +
      '<div class="bottom-row">' +
      (r.id < 3 && (r.id !== 0 || winter) ? '<button class="cta alt" data-confess="' + r.id + '">✦ 3D 告白</button>' : '') +
      (r.id < 3 ? '<button class="cta alt" data-preview-postcard="letter">✉ 下载明信片</button>' : '') +
      btn('reels', '看这一晚　B') +
      (shiftLabel ? btn('nextShift', shiftLabel+'　N', false) : '') +
      btn('continue', '收好回信，回愿望阁　›', !!shiftLabel) +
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
          (r.id < 3 && (r.id !== 0 || winter) ? '<button class="cta alt" data-confess="' + r.id + '">✦ 3D 现场告白</button>' : '') +
          (r.id < 3 ? '<button class="cta alt" data-preview-postcard="letter">✉ 精装明信片</button>' : '') +
          '<button class="cta alt" data-do="love0520">♥ 第 0520 号给搭档</button>' +
          btn('close', '合上回信簿', false) +
          '</div>'
        : '<div class="eyebrow">回信长廊</div><h1>等一封回信</h1><p>每送出一份心意，这里就会多一张阁楼的照片和一封「我爱你」翻译明信片。送达三种心愿后，扭蛋机里会多出一颗星光扭蛋。</p><div class="bottom-row">' +
          '<button class="cta alt" data-do="love0520">♥ 先写一封第 0520 号给搭档/自己</button>' +
          btn('close', '去听心愿', false) +
          '</div>')
  } else if (mode === 'love0520') {
    const saved = loadLove0520()
    const coverShot = s.letters.find((r) => r.photo)?.photo || window.riverArt?.cover || ''
    const themeBar =
      '<div class="postcard-themes" role="group" aria-label="选择明信片纸张">' +
      POSTCARD_THEMES.map(
        (t, ti) =>
          '<button type="button" class="pc-theme-pill' +
          (ti === 0 ? ' active' : '') +
          '" data-pc-theme="' +
          t.key +
          '"><i style="background:' +
          t.swatch +
          '"></i><span>' +
          t.name +
          '</span></button>',
      ).join('') +
      '</div>'
    html =
      close +
      '<div class="eyebrow">第 0520 号　·　精装明信片工坊</div>' +
      seal('同心爱意') +
      '<h1>「我爱你」，留给你自己</h1>' +
      '<figure class="love-live-preview" data-preview-postcard="0520" title="点击查看大图"><img id="loveLiveCardImg" alt="实时明信片预览"><figcaption>✦ 实时印制预览 · 点明信片查看大图</figcaption></figure>' +
      '<div class="love-0520-box">' +
      themeBar +
      '<div class="love-0520-presets">' +
      PRESET_0520_LINES.map(
        (line) =>
          '<button type="button" class="love-preset" data-preset="' +
          escapeHtml(line) +
          '">' +
          escapeHtml(line) +
          '</button>',
      ).join('') +
      '</div>' +
      '<div class="love-0520-inputs">' +
      '<input type="text" class="love-input-to" maxlength="14" placeholder="写给（如：搭档 / 自己）" value="' +
      escapeHtml(saved?.to || '屏幕前的你') +
      '">' +
      '<input type="text" class="love-input-from" maxlength="14" placeholder="落款（如：红帽 & 蓝帽）" value="' +
      escapeHtml(saved?.from || '红帽 & 蓝帽') +
      '">' +
      '</div>' +
      '<input type="text" class="love-input-line" maxlength="42" placeholder="把你的「我爱你」译成一句话…" value="' +
      escapeHtml(saved?.line || PRESET_0520_LINES[0]) +
      '">' +
      '<div class="love-0520-actions">' +
      '<button type="button" class="cta" data-stamp-0520>♥ 共同盖下「0520 · 我爱你」火漆印</button>' +
      '<button type="button" class="cta alt" data-export-postcard="0520">⬇ 保存高清明信片 PNG</button>' +
      '</div>' +
      '<div class="love-0520-status" id="love0520Status">' +
      (saved?.stampedAt ? '✦ 已盖印珍藏（' + escapeHtml(saved.stampedAt) + '）' : '') +
      '</div></div>' +
      '<div class="bottom-row">' +
      btn('album', '回到回信簿') +
      btn('close', '返回晚风镇', false) +
      '</div>'
    activeRecord = { id: 3, no: 520, photo: coverShot, effects: [], duoSeal: true, stars: 3 }
  } else {
    cls += ' help'
    html =
      close +
      '<div class="eyebrow">命中注定有限公司　·　值班手册</div><h1>两个人，一间愿望阁</h1><div class="rule"></div>' +
      '<dl><dt>同屏双人</dt><dd>红帽 WASD 走动，E 互动，Q 抛接，左 Shift 冲刺；蓝帽方向键、回车、英文句号，右 Shift 或 / 冲刺。冲刺碰上搭档触发「默契击掌」加速！</dd>' +
      '<dt>巧手协作</dt><dd>跨岛远抛热蜡可回温 +3 秒，双手同时互换触发「凌空双换」令轮渡多等 5 秒；两人并肩在封信台盖印可得「同心双印」。</dd>' +
      '<dt>阳台彩蛋</dt><dd>左下「小象浇花」连点 3 次可让花香入画、延长轮渡 10 秒并安抚滚烫蜡炉；右下「猫咪摇铃」可远程唤饭团叼回飞走的信纸、按快门或稳住热蜡。</dd>' +
      '<dt>接单上班</dt><dd>在左上角扭一颗心愿，选「接单上班」走到留声机，或「先拿着」交给搭档。放入后有 105 秒赶船。左边调针，右边转摇柄，可单人依次完成。</dd>' +
      '<dt>江岸借伞</dt><dd>Y 下雨或放晴。点陈屿或林夏的伞拿走，空格归还。U 切换搭档抢伞，红帽按 X，蓝帽按英文逗号。Esc 回街上。</dd>' +
      '<dt>小镇轮渡</dt><dd>走出圆窗去晚风镇。到江岸按 G 登船，找周野领委托，办好再去盖章。船上可投信，岸上计时暂停，按 G 下船。右拖转镜头，V 看风景。</dd>' +
      '<dt>任务指路</dt><dd>N 看八班主线，造景时做双人委托。K 看任务和小游戏。「值班单」查心愿、差事和船票。选定后按 H 前往下一处。</dd>' +
      '<dt>值班小记</dt><dd>B 双章剧场，J 居民手帐，C 角色册（上下翻页，左右转身），L 回信簿，M 声音，F 全屏，空格跳过放映。最近 12 封回信保存在当前浏览器。</dd></dl>' +
      '<div class="bottom-row">' +
      btn('archive', '剧情回看　T') +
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
  const shotImg = el.querySelector('img.letter-shot')
  if (shotImg && activeRecord?.detail === 'glass') {
    shotImg.style.objectPosition = 'center 19%'
    shotImg.alt = '毕业那天，玻璃里的陈屿和林夏'
  }
  if (shotImg && typeof photo === 'string' && photo.startsWith('data:image/jpeg;base64,')) shotImg.src = photo
  const cgFig = el.querySelector('[data-cg-open]')
  if (cgFig) {
    cgFig.onclick = () => {
      const pid = Number(cgFig.dataset.cgOpen)
      const info = duoCgMeta[pid]
      const src = info && window.riverArt?.cg?.[info.key]
      if (!src) return
      const box = document.createElement('div')
      box.className = 'cg-modal-backdrop'
      box.innerHTML =
        '<figure class="cg-modal-card"><button class="close" type="button" aria-label="关闭相纸">×</button><img src="' +
        src +
        '" alt="' +
        info.title +
        '"><p><span>' +
        info.caption +
        '</span><b>' +
        info.title +
        '</b></p></figure>'
      box.onclick = (ev) => {
        if (ev.target === box || ev.target.closest('.close')) box.remove()
      }
      el.appendChild(box)
    }
  }
  el.querySelectorAll('[data-do]').forEach((b) => (b.onclick = () => on(b.dataset.do)))
  el.querySelectorAll('[data-confess]').forEach((b) => (b.onclick = () => on('confess:' + b.dataset.confess)))

  // Preset quick-picks & custom wax-stamp persistence for "No. 0520"
  // Preset quick-picks, 3-theme live preview & collector Postcard Studio for letters + No. 0520
  let pcTheme = 'cotton'
  const lineInput = el.querySelector('.love-input-line')
  const toInput = el.querySelector('.love-input-to')
  const fromInput = el.querySelector('.love-input-from')
  const status0520 = el.querySelector('#love0520Status')
  const liveCardImg = el.querySelector('#loveLiveCardImg')

  function postcardSpec(kind, themeKey = pcTheme) {
    if (kind === '0520') {
      const saved = saveLove0520({
        to: toInput?.value,
        from: fromInput?.value,
        line: lineInput?.value,
      })
      const coverPhoto =
        activeRecord?.photo || s.letters.find((r) => r.photo)?.photo || window.riverArt?.cover || ''
      return {
        filename: '晚风镇-第0520号爱意明信片-' + themeKey + '.png',
        opts: {
          id: 3,
          no: 520,
          title: '第 0520 号 · 留给屏幕前的你们',
          to: saved.to,
          from: saved.from,
          translations: [{ badge: '0520', text: saved.line }],
          replyText: '你已经替很多人说过「我爱你」了。今晚轮渡靠岸，饭团也睡着了，把最后一点温柔留给身旁的彼此吧。',
          ps: '附：红帽与蓝帽在晚风镇江岸，共同压下这枚第 0520 号火漆印。',
          photoSrc: coverPhoto,
          sealText: '我爱你',
          duoSeal: true,
          rescued: true,
          stars: 3,
          theme: themeKey,
        },
      }
    }
    const wRec = wishes[activeRecord?.id ?? 0] || wishes[0]
    const meta = (activeRecord?.id ?? 0) < 3 ? WISH_OUTCOMES[activeRecord.id] : null
    const cgKey = activeRecord?.outcome === 'perfect' ? activeRecord.cg || meta?.cg : ''
    const pic = (cgKey && window.riverArt?.cg?.[cgKey]) || activeRecord?.photo || window.riverArt?.cover || ''
    const replyBody =
      activeRecord?.outcomeLetter ||
      (activeRecord?.late
        ? [
            '进站的时候才拆开信。第一张车窗外的速写，我已经寄给他了。',
            '清早，妈妈把迟来的花插在窗前，推开我的房门说，醒醒，陪妈妈看花吧。',
            '我在晨光里拆开信。昨晚那一页空着也没关系，今天，我想从一顿热早饭写起。',
          ][activeRecord.id]
        : activeRecord?.method === 'hand'
          ? [
              '你递给我的信还带着掌心的温度。我跑回码头，把速写本翻给他看。这一次，我让他把自己也画进来。',
              '妈妈捧着你送来的信走到花铺，第一次挑了枝花给自己。她说，今晚我们早点收摊吧。',
              '你把信交给我时，我第一次看着末班船慢慢开走。沿江走回家的路，原来这么漂亮。',
            ][activeRecord.id]
          : wRec.answer) ||
      wRec.answer
    return {
      filename: '晚风镇-回信第' + pad(activeRecord?.no || 1) + '号-' + wRec.title + '-' + themeKey + '.png',
      opts: {
        id: activeRecord?.id ?? 0,
        no: activeRecord?.no || 1,
        title: wRec.title,
        to: wRec.signed,
        from: wRec.from + ' · 经由愿望阁',
        translations: craftedLoveLines(activeRecord || { id: 0, effects: [] }),
        replyText: replyBody,
        ps: activeRecord?.ps || localLetterPostscript(activeRecord || { id: 0, effects: [] }),
        photoSrc: pic,
        sealText: '我爱你',
        duoSeal: !!activeRecord?.duoSeal,
        rescued: !!activeRecord?.rescued,
        stars: activeRecord?.stars || 3,
        theme: themeKey,
      },
    }
  }

  let liveTicket = 0
  async function refreshLiveCard() {
    if (!liveCardImg) return
    const ticket = ++liveTicket
    const { opts } = postcardSpec('0520', pcTheme)
    const url = await renderLovePostcard(opts)
    if (ticket === liveTicket && liveCardImg.isConnected) liveCardImg.src = url
  }
  if (liveCardImg) refreshLiveCard()

  el.querySelectorAll('[data-pc-theme]').forEach((tb) => {
    tb.onclick = () => {
      pcTheme = tb.dataset.pcTheme || 'cotton'
      el.querySelectorAll('[data-pc-theme]').forEach((x) => x.classList.toggle('active', x === tb))
      refreshLiveCard()
    }
  })
  el.querySelectorAll('[data-preset]').forEach((pb) => {
    pb.onclick = () => {
      if (lineInput) lineInput.value = pb.dataset.preset || ''
      el.querySelectorAll('[data-preset]').forEach((x) => x.classList.toggle('picked', x === pb))
      refreshLiveCard()
    }
  })
  let inputTimer = null
  for (const inp of [toInput, fromInput, lineInput].filter(Boolean)) {
    inp.addEventListener('input', () => {
      clearTimeout(inputTimer)
      inputTimer = setTimeout(refreshLiveCard, 180)
    })
  }
  const stamp0520 = el.querySelector('[data-stamp-0520]')
  if (stamp0520) {
    stamp0520.onclick = () => {
      const saved = saveLove0520({
        to: toInput?.value,
        from: fromInput?.value,
        line: lineInput?.value,
      })
      if (status0520) {
        status0520.textContent = '♥ 「0520 · 我爱你」火漆印已盖妥！写给 ' + saved.to + '（' + saved.stampedAt + '）'
        status0520.classList.add('stamped')
      }
      refreshLiveCard()
      on('stamp0520')
    }
  }

  // Collector's Full-Bleed Postcard Studio Lightbox (live 3-theme switch + crisp 1800×1125 PNG download!)
  async function openPostcardStudio(kind) {
    let studioTheme = pcTheme
    const box = document.createElement('div')
    box.className = 'postcard-studio-backdrop'
    box.innerHTML =
      '<div class="postcard-studio-shell">' +
      '<header class="postcard-studio-head">' +
      '<div><small>晚风镇 · 爱意翻译事务所</small><b>精装纪念明信片工坊（1800 × 1125）</b></div>' +
      '<div class="postcard-themes">' +
      POSTCARD_THEMES.map(
        (t) =>
          '<button type="button" class="pc-theme-pill' +
          (t.key === studioTheme ? ' active' : '') +
          '" data-studio-theme="' +
          t.key +
          '"><i style="background:' +
          t.swatch +
          '"></i><span>' +
          t.name +
          '</span></button>',
      ).join('') +
      '</div>' +
      '<button type="button" class="close" aria-label="合上预览">×</button>' +
      '</header>' +
      '<div class="postcard-studio-frame"><img alt="晚风镇精装纪念明信片"></div>' +
      '<footer class="postcard-studio-foot">' +
      '<span class="pc-studio-meta">含打孔插画邮票 · 江岸渡口波浪邮戳 · 手账包角与 3D 丝带火漆印</span>' +
      '<button type="button" class="cta" data-studio-download>⬇ 下载高清明信片 PNG</button>' +
      '</footer></div>'
    const imgEl = box.querySelector('img')
    const dlBtn = box.querySelector('[data-studio-download]')
    let currentUrl = '',
      currentFile = '晚风镇-明信片.png'
    async function paintStudio() {
      const { opts, filename } = postcardSpec(kind, studioTheme)
      currentFile = filename
      currentUrl = await renderLovePostcard(opts)
      if (imgEl.isConnected) imgEl.src = currentUrl
    }
    box.querySelectorAll('[data-studio-theme]').forEach((b) => {
      b.onclick = () => {
        studioTheme = b.dataset.studioTheme || 'cotton'
        pcTheme = studioTheme
        box.querySelectorAll('[data-studio-theme]').forEach((x) => x.classList.toggle('active', x === b))
        el.querySelectorAll('[data-pc-theme]').forEach((x) => x.classList.toggle('active', x.dataset.pcTheme === studioTheme))
        paintStudio()
        refreshLiveCard()
      }
    })
    dlBtn.onclick = () => {
      if (!currentUrl) return
      const a = document.createElement('a')
      a.href = currentUrl
      a.download = currentFile
      a.click()
      dlBtn.textContent = '✓ 已保存到本地 PNG'
      setTimeout(() => (dlBtn.textContent = '⬇ 下载高清明信片 PNG'), 1800)
    }
    box.onclick = (ev) => {
      if (ev.target === box || ev.target.closest('.close')) box.remove()
    }
    el.appendChild(box)
    await paintStudio()
  }

  el.querySelectorAll('[data-preview-postcard]').forEach((pb) => {
    pb.onclick = () => openPostcardStudio(pb.dataset.previewPostcard || 'letter')
  })
  el.querySelectorAll('[data-export-postcard]').forEach((eb) => {
    eb.onclick = async () => {
      const kind = eb.dataset.exportPostcard
      const origLabel = eb.textContent
      eb.disabled = true
      eb.textContent = '正在印制高清明信片…'
      try {
        const { opts, filename } = postcardSpec(kind, pcTheme)
        const dataUrl = await renderLovePostcard(opts)
        if (dataUrl) {
          const a = document.createElement('a')
          a.href = dataUrl
          a.download = filename
          a.click()
          eb.textContent = '✓ 已保存明信片 PNG'
        }
      } finally {
        setTimeout(() => {
          eb.disabled = false
          eb.textContent = origLabel
        }, 1600)
      }
    }
  })
  if (mode === 'cast' && idx) {
    const poses = [...el.querySelectorAll('.castbar button')].filter(b =>
      ['idle', 'walk', 'hold', 'smile', 'shy', 'shock'].includes(b.dataset.do))
    const mark = active => poses.forEach(b => b.setAttribute('aria-pressed', String(b === active)))
    poses.forEach(b => b.addEventListener('click', () => mark(b)))
    mark(poses[0])
  }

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
