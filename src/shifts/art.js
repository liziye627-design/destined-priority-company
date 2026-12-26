import { breakfastImage } from '../reels/prints.js'
import { left, right } from '../reels/saturday.js'
import { stitchOrder, traces } from './work.js'
import { canvas } from '../craft.js'

export const art = (key, cls = '', alt = '') =>
  `<img draggable="false" class="${cls}" data-art="${key}" alt="${alt}">`
export const plate = ['attic', 'pair0', 'pair1', 'pair2', 'noodles', 'tailor', 'quay', 'gallery', 'attic']
function source(k) {
  const a = window.riverArt
  return a.intro.staff[k] || a.intro[k] || a.cg[k] || a.stickers[k] || a.reels.plates[k] || a.reels[k]
}
export function loadArt(el) {
  for (const img of el.querySelectorAll('[data-art]:not([src])')) {
    const src = source(img.dataset.art)
    if (typeof src === 'string') img.src = src
    else img.hidden = true
  }
}

// The glass negative uses the same background, people and pose as the
// viewfinder. Develop only after a real delivery. The live save need only
// remember 'glass' and can re-expose it after a reload.
export function glassNegative() {
  const images = ['sky', '0', '1'].map((k) => {
    const image = new Image()
    image.src = source(k)
    return image
  })
  return () => {
    if (!images.every((im) => im.complete && im.naturalWidth)) return null
    const c = canvas(704, 396)
    const [bg, chen, lin] = images
    c.filter = 'blur(3px) brightness(.84)'
    c.drawImage(bg, -14, -8, 732, 412)
    c.filter = 'none'
    for (const person of [chen, lin]) {
      const h = 392,
        w = (h * person.naturalWidth) / person.naturalHeight
      c.drawImage(person, person === chen ? 354 - w : 350, person === chen ? 16 : 0, w, h)
    }
    const light = c.createLinearGradient(0, 0, 636, 396)
    for (const [n, t] of [
      [0, 0.05],
      [0.36, 0.1],
      [0.37, 0.29],
      [0.405, 0.29],
      [0.415, 0.09],
      [0.45, 0.09],
      [0.46, 0.25],
      [0.47, 0.08],
      [1, 0.13],
    ])
      light.addColorStop(n, 'rgba(221,245,246,' + t + ')')
    c.fillStyle = light
    c.fillRect(0, 0, 704, 396)
    return c.canvas.toDataURL('image/jpeg', 0.86)
  }
}
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const plateSVG = (body, label) => `<svg viewBox="0 0 400 205" class="ys-paper-art" aria-label="${label}" role="img">
<defs><linearGradient id="ys-ivory" x2=".4" y2="1"><stop stop-color="#fffdf3"/><stop offset="1" stop-color="#e4c79f"/></linearGradient>
<linearGradient id="ys-sea" x2="0" y2="1"><stop stop-color="#21394d"/><stop offset="1" stop-color="#42757b"/></linearGradient>
<linearGradient id="ys-glass" x2="1" y2="1"><stop stop-color="#38616b"/><stop offset="1" stop-color="#8bbaa9"/></linearGradient>
<radialGradient id="ys-bulb"><stop stop-color="#fff7af" stop-opacity=".99"/><stop offset="1" stop-color="#ffd26d" stop-opacity="0"/></radialGradient>
</defs>${body}</svg>`

// The same two paper prints can be revisited in the register after the finale.
export function outtake(job) {
  return `<div class="ys-miss ${job || ''}">${art('attic')}${art('red')}${art('blue')}
    <svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
    <path d="${job === 'thread' ? 'M-5 125 Q75 95 180 145 T415 109' : 'M-5 172 C84 78 120 201 260 150 Q362 115 422 134'}" stroke="#bb3a30" fill="none" stroke-width="3.4"/></svg>
    ${art('riceball')}${job === 'sleeve' ? '<span class="ys-cuff"><b></b></span>' : ''}<i></i><i></i></div>`
}
export function proof(w) {
  return `<div class="ys-proof${w.gap && w.proof !== false ? ' ys-gap' : ''}"><div>
  ${breakfastImage(0, w.left)}${breakfastImage(1, w.right)}</div>
  <small>${left[w.left]}${w.gap && w.proof !== false ? '　／　白边　／　' : '　×　'}${right[w.right]}</small></div>`
}
export function exposure(w) {
  return `<div class="ys-window ys-frame-${w.right}">${art('sky')}
    <div>${art('0')}${art('1')}</div><i></i><b></b><b></b>
    <small>${['毕业大合影', '玻璃上的两个人', '林夏的单人照'][w.right]}</small></div>`
}

function petals(n, color, r = 1) {
  return range(
    n,
    (i) => `<g transform="rotate(${(360 * i) / n}) scale(${r})">
    <path d="M0 2Q-29 -18 -22 -41Q-18 -55 0 -50Q19 -54 23 -34Q25 -15 0 2Z" fill="${color}" stroke="#bd9667" stroke-width="1"/>
    <path d="M0 -6Q-2 -22 0 -42M4 -18L12 -32" fill="none" stroke="#d5ad7e" opacity=".55"/></g>`,
  )
}
export function camellia(w) {
  return plateSVG(
    `
  <g transform="rotate(${18 - w.left * 6} 174 177)">
    <path d="M182 194Q155 145 133 72" stroke="#385541" stroke-width="6" fill="none"/>
    <path d="M164 148Q86 168 45 105Q115 94 164 148M161 141Q144 82 213 57Q230 101 161 141" fill="#45725b" stroke="#39523d" stroke-width="1.5"/>
    <path d="M54 111L163 148L208 66" fill="none" stroke="#a3b06b" stroke-width="1.7"/>
    <g transform="translate(117 75) scale(${0.74 + w.left * 0.12})">${petals(6, 'url(#ys-ivory)')}
      <g transform="rotate(40)">${petals(5, '#fffbeb', 0.61)}</g>
      ${range(9, (i) => `<circle transform="rotate(${i * 40})" cy="-7" r="3.2" fill="#db9c43"/>`)}
    </g>
  </g>
  <path d="M156 139C170 106 188 158 158 154C157 137 214 151 239 106" stroke="#a94732" fill="none" stroke-width="2"/>
  <g transform="rotate(-9 279 103)">
    <path d="M213 106L242 73H365V141H242Z" fill="#fffbec" stroke="#a07952" stroke-width="1.7"/>
    <circle cx="234" cy="106" r="6" fill="#795d48" stroke="#e0b476" stroke-width="3"/>
    <path d="M254 124H353" stroke="#b87860" stroke-dasharray="2 2"/>
    <text x="302" y="114" font-size="${w.right === 2 ? 19 : 25}" text-anchor="middle" fill="#993d2a">${['¥ 5.00', '　', '祝岚女士收'][w.right]}</text>
  </g>
  ${range(3, (i) => `<path transform="translate(${251 + 28 * i} 38)" d="M0 -9Q17 9 0 11Q-15 9 0 -9" stroke="#476f74" fill="${i < w.left ? '#629eaa' : 'none'}" stroke-width="1.5"/>`)}`,
    '白山茶和可翻面的花签',
  )
}
export function beacon(w) {
  const x = [56, 95, 139, 178, 223][w.left],
    y = [64, 94, 120, 148, 185][w.left]
  return plateSVG(
    `
  <rect height="205" width="400" fill="url(#ys-sea)"/>
  ${range(33, (i) => `<path d="M${(i * 43) % 392} ${85 + ((i * 17) % 117)}h${(i % 6) * 4 + 5}" stroke="#deeee2" opacity=".45" stroke-linecap="round"/>`)}
  <circle cx="304" cy="41" r="19" fill="#ffeaba"/>
  <circle cx="294" cy="34" r="18" fill="#2d4c5b"/>
  <path d="M0 143H176V122H400V205H0" fill="#634438"/>
  ${range(8, (i) => `<path d="M${i * 52 - 18} ${i < 4 ? 143 : 122}l-9 62" stroke="#46342b" stroke-width="2"/>`)}
  <path d="M0 139H166L181 157L201 132V118H402" fill="none" stroke="#b38756" stroke-width="8"/>
  <path d="M167 139L182 156L201 133" fill="none" stroke="#ffc988" stroke-width="2" stroke-dasharray="4 4"/>
  <path d="M48 139V36H78" stroke="#8d6650" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M75 42L${x - 22} ${y + 24}L${x + 30} ${y - 15}Z" fill="#f8cb67" opacity=".3"/>
  <g transform="translate(78 46) rotate(${-w.left * 11 + 9})"><rect x="-5" y="-15" width="10" height="11" fill="#bd8244"/><circle r="11" fill="#ffdd82"/><path d="M-21 2Q0 -39 21 2Z" fill="#be553c" stroke="#693f27"/></g>
  <circle cx="${x}" cy="${y}" r="53" fill="url(#ys-bulb)"/>
  <g transform="translate(${363 - 50 * w.right} 115)">
   <g transform="rotate(-12)"><rect x="0" y="7" rx="5" width="11" height="23" fill="#abd6e7"/><rect x="-15" y="-9" rx="5" width="11" height="23" fill="#abd6e7"/></g>
   <circle cy="-27" r="11" fill="#3f84a5" stroke="#fff6d7" stroke-width="2"/><text y="-22" text-anchor="middle" fill="white" font-size="14">2</text>
  </g>`,
    '灯头、缺角与蓝帽的脚印',
  )
}
function stitch(i, done, target) {
  return `<g transform="rotate(${72 * i})">
    <path d="M0 -4C-57 -34 -30 -67 0 -60C32 -67 53 -34 0 -4Z" fill="${done ? '#fffae8' : target ? '#f9cc61' : 'none'}"
     stroke="${done ? '#deb590' : '#f7edc6'}" stroke-width="1.4" stroke-dasharray="${done ? '0' : '3 3'}"/>
    ${done ? range(5, (n) => `<path d="M0 -7Q ${(n - 2) * 14} -36 ${(n - 2) * 7} -55" fill="none" stroke="#dfc3a0" stroke-width=".85"/>`) : ''}
    ${target ? '<circle cy="-45" r="5" fill="#b04e34" stroke="#fffbde" stroke-width="2"/>' : ''}
    </g>`
}
export function embroidery(w) {
  const complete = w.petals.length === stitchOrder.length
  return plateSVG(
    `
    <circle cx="153" cy="110" r="91" fill="#593725" opacity=".25"/>
    <g transform="translate(149 105) rotate(${-72 * w.left})">
      <circle r="87" fill="#537667" stroke="#955531" stroke-width="9"/>
      <circle r="88" stroke="#efb875" stroke-width="6" fill="none"/>
      <circle r="78" stroke="#a9c19b" stroke-width="1.5" stroke-dasharray="3 4" fill="none"/>
      <g transform="scale(${w.pattern === 'odd' ? '.83 1.04' : '1'})">
      ${range(5, (i) => stitch(i, w.petals.includes(i), stitchOrder[w.petals.length] === i))}</g>
      <circle r="11" fill="#ca8436" stroke="#f7d47b" stroke-width="3"/>
    </g>
    ${
      complete
        ? ''
        : `<path d="M87 0 Q95 18 149 17L149 58" stroke="#983422" stroke-width="2.5" fill="none"/>
    <path d="M137 6H161L149 57Z" fill="#ece0b9" stroke="#8d5a33" stroke-width="1.5"/>
    <circle cx="149" cy="60" r="10" stroke="#ffce7c" stroke-width="2" fill="none"/>`
    }
    ${w.knot ? '<path d="M149 60q20 30 20 0q0 -19 -34 -6t-6 14t42 -10" stroke-width="4" stroke="#ff7456" fill="none"/>' : ''}
    <g transform="translate(323 103) rotate(16)">
      <rect x="-42" y="-77" width="84" height="151" rx="39" fill="#aa784f"/>
      <rect x="-42" y="-81" width="84" height="151" rx="39" fill="#fffbec" stroke="#9e6f4a" stroke-width="1.8"/>
      <rect x="-26" y="-11" width="52" height="69" rx="25" fill="#d3b392"/>
      <path d="M-31 12L31 1M-31 -1L31 12" stroke="white" stroke-width="4" fill="none"/>
      <g transform="translate(0 -38)">${w.side || complete ? petals(5, 'url(#ys-ivory)', 0.53) + '<circle r="5" fill="#ecb754"/>' : '<circle r="24" fill="none" stroke="#ca8767" stroke-dasharray="4 3" stroke-width="1.7"/>'}</g>
      ${w.pattern === 'twin' && complete ? '<path d="M0 -38 q-36 -24 -16 1t16 -1q30 22 17 -1t-17 1" fill="#c04637"/>' : ''}
    </g>`,
    '转动绣框，让金色花瓣对准顶端的针',
  )
}
function supperBox(w) {
  return `<g stroke="#744633" stroke-width="1.7">
    <path d="M65 66L39 146L65 174H332L359 146L333 66Z" fill="#c8945f"/>
    <path d="M65 66L39 146H359L333 66Z" fill="#eed1a1"/>
    ${[0, 1]
      .map(
        (i) => `<g transform="translate(${131 + 132 * i} 91)">
      <path d="M-56 0L-47 29C-25 51 26 51 47 29L56 0Z" fill="#f7ebcb"/>
      <ellipse rx="56" ry="27" fill="${w.left > i ? (i ? '#e6a64b' : '#f6d584') : '#fff7e2'}"/>
      ${
        w.left <= i
          ? ''
          : i
            ? range(
                6,
                (n) =>
                  `<ellipse cx="${((n * 31) % 70) - 37}" cy="${((n * 36) % 29) - 12}" rx="6" ry="3" fill="#81a453" stroke="none"/>`,
              )
            : range(
                7,
                (n) =>
                  `<path d="M-38 ${-9 + 3 * n}q18 -8 37 0 t39 0" stroke="#bc7738" fill="none" stroke-width="1"/>`,
              )
      }
    </g>`,
      )
      .join('')}
    ${w.right ? '<path d="M64 68H334L359 146H39Z" fill="#fff2c9"/><path d="M158 68L145 146H252L239 68Z" fill="#df7556" stroke="none"/>' : ''}
    ${w.right > 1 ? '<path d="M119 131L160 40H237L278 131" fill="none" stroke="#8f5841" stroke-width="8"/>' : ''}
  </g>`
}
export function supperArt(w, sit) {
  const points = traces[w.trace] || []
  // Lift the pen between the 7 and the first zero. The other zero is
  // already on the shop's opening-hours slip.
  const trace = (n) =>
    points
      .slice(0, n)
      .map(([x, y], i) => {
        if (!i || (w.trace === 'time' && i === 3)) return 'M' + x + ' ' + y
        if (w.trace === 'time' && i >= 4) {
          const [px, py] = points[i - 1]
          return 'Q' + (i % 2 ? px : x) + ' ' + (i % 2 ? y : py) + ' ' + x + ' ' + y
        }
        return 'L' + x + ' ' + y
      })
      .join(' ')
  return plateSVG(
    `
    ${
      sit
        ? `<rect width="400" height="205" fill="url(#ys-sea)"/>
    ${range(26, (i) => `<circle cx="${(i * 31) % 400}" cy="${18 + ((i * 53) % 164)}" r="${(i % 5) + 2}" fill="#ffcc7f" opacity=".48"/>`)}
    <path d="M0 23H400M0 182H400M30 0V205M365 0V205" stroke="#875234" stroke-width="9"/>
    <rect width="400" height="205" fill="#d9f2ef" opacity="${w.left * 0.19 + w.right * 0.06}"/>
    ${range(w.left * 6, (n) => `<path d="M${40 + n * 29} 181q-22 -39 5 -68t-9 -67" stroke="white" stroke-width="18" stroke-linecap="round" fill="none" opacity=".08"/>`)}`
        : supperBox(w)
    }
    ${!sit && w.trace ? '<rect x="50" y="33" width="300" height="135" rx="7" fill="#fff8e2" stroke="#b67f4c" stroke-width="2"/><path d="M60 47H340M60 154H340" stroke="#d68959" stroke-dasharray="7 5" stroke-width="2"/>' : ''}
    ${
      points.length
        ? `<path d="${trace(points.length)}" fill="none" stroke="${sit ? '#edf5d9' : '#d5b08c'}" stroke-width="2.2" stroke-dasharray="4 5"/>
     <path d="${trace(w.drawn)}" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="${sit ? '#fff9cd' : '#395e70'}" stroke-width="6"/>
     ${points
       .map(([x, y], i) =>
         i === w.drawn
           ? `<g transform="translate(${x} ${y})"><circle r="12" fill="#e98147" stroke="white" stroke-width="2"/>
       <text text-anchor="middle" y="5" fill="white" font-size="14">${i + 1}</text><circle class="ys-dot" r="21" fill="transparent" data-step="point${i}"/></g>`
           : '',
       )
       .join('')}
     ${w.drawn === points.length && w.trace === 'bowl' ? '<path d="M92 83Q200 58 308 83Q200 106 92 83M219 90L289 27M231 90L301 27" stroke="#fff9cd" stroke-width="5" stroke-linecap="round" fill="none"/>' : ''}
     ${w.drawn === points.length && w.trace === 'fish' ? '<circle cx="130" cy="90" r="7" fill="#ffebae"/>' : ''}
     ${w.trace === 'time' ? '<g fill="#395e70"><circle cx="178" cy="87" r="4"/><circle cx="178" cy="110" r="4"/><path d="M291 128Q315 128 315 100Q315 64 291 64Q267 64 267 100Q267 128 291 128Z" stroke-width="6" stroke="#395e70" fill="none"/></g>' : ''}`
        : ''
    }
  `,
    '两个人留下的晚饭记号',
  )
}
