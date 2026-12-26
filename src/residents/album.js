import { residents } from '../town.js'
import { wishes } from '../story.js'
import { castPersona } from '../dialogue.js'
import { profiles } from './profiles.js'

// The two voices on a spread come from the same character notes as the
// conversations. Nothing here writes to the journal or reveals a hidden clue.
function portrait(i) {
  const { name, job } = residents[i]
  const art = window.riverArt
  const src = art.stickers[i] || art.faces[i]
  return `<figure class="folio-figure ${i % 2 ? 'right' : 'left'}" style="--dye:${profiles[i].color}">
    <img src="${src}" alt="${name}的半身像">
    <figcaption><strong>${name}</strong><small>${job}</small></figcaption>
  </figure>
  <div class="folio-line ${i % 2 ? 'right' : 'left'}" style="--dye:${profiles[i].color}">
    <b>${name}<em> · ${profiles[i].cue}</em></b><span>${castPersona[i].catchphrase}</span>
  </div>`
}

export function residentSpread(page, btn, close) {
  const pair = page - 1, left = pair * 2
  const tabs = ['愿望阁', ...[0, 2, 4].map(i => residents[i].name + ' · ' + residents[i + 1].name)]
    .map((label, k) => `<button type="button" data-do="cast${k}" aria-pressed="${k === page}">${label}</button>`).join('')
  return `<section class="resident-spread" data-spread="${page}" aria-label="江岸人物志">
    ${close}
    <header><b>江岸人物志</b><i>第 ${['一', '二', '三'][pair]} 辑</i></header>
    <nav aria-label="翻阅角色册">${tabs}</nav>
    <h1>${wishes[pair].title}</h1>
    ${portrait(left)}${portrait(left + 1)}
    <div class="castbar">
      ${btn('left', '↶ 转身')}${btn('idle', '站立')}${btn('walk', '小跑')}${btn('hold', '小动作')}
      ${btn('smile', '笑一笑')}${btn('shy', '害羞')}${btn('shock', '吃惊')}${btn('right', '转身 ↷')}
    </div>
  </section>`
}
