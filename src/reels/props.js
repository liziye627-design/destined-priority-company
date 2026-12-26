// Small, local stage props. Their position is read from the same transport
// as the sound so pause, going back, closing the book and seeking agree.
const svg = (view, body) =>
  '<svg viewBox="' + view + '" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'
const spool = (x) => `<g transform="translate(${x} 72)">
  <circle r="26" fill="#263945"/><circle class="rf-coil" r="23" fill="#614633"/>
  <circle r="14" fill="#e5d5ae" stroke="#182d3b" stroke-width="1"/>
  <circle class="rf-turn" r="9.7" fill="#213443" stroke="#f4eddd" stroke-width="4.5" stroke-dasharray="5.4 4.76"/>
  <circle r="3.5" fill="#fff7dd"/></g>`
const tape = svg(
  '0 0 300 162',
  `
  <rect x="3" y="3" width="294" height="156" rx="10" fill="#224651" stroke="#92a6a0" stroke-width="2"/>
  <rect x="14" y="13" width="272" height="105" rx="6" fill="#fff3d9"/>
  <path d="M14 94h272v8H14z" fill="#db8950"/><path d="M14 103h272v6H14z" fill="#a63e30"/>
  <rect x="59" y="40" width="182" height="63" rx="27" fill="#172c3b"/>
  <rect x="116" y="55" width="68" height="32" rx="4" fill="#829998"/>
  <path d="M118 70h64" stroke="#faf1dc" stroke-width="1" stroke-dasharray="2.5 5"/>
  ${spool(89)}${spool(211)}
  <path d="M44 159l10-31h192l10 31" fill="#183642" stroke="#54747b" stroke-width="1.5"/>
  ${[12, 288].map((x) => [13, 148].map((y) => '<circle r="3" cx="' + x + '" cy="' + y + '" fill="#dfdfce"/>').join('')).join('')}
  <g fill="#b7b59b"><circle cx="82" cy="142" r="5"/><circle cx="218" cy="142" r="5"/><rect x="106" y="135" width="9" height="9" rx="3"/><rect x="185" y="135" width="9" height="9" rx="3"/></g>
`,
)
const wood = svg(
  '0 0 182 102',
  `
  <path d="M4 77H174V92H4z" fill="#72472e"/><path d="M6 74H180V83H6z" rx="4" fill="#bb7f43"/>
  <path d="M108 69l-3-35q-2-7-7 0l-9 35" stroke="#4d3c33" stroke-width="4" fill="#cf9f59"/>
  <path d="M21 66h54v8H21z" fill="#855330"/>
  <g class="rf-beak">
    <path d="M120 54l44-16-2 14-49 13" fill="#274356"/>
    <path d="M60 36L22 50l41-4" fill="#cc8b3d"/>
    <path d="M51 43Q44 24 62 18Q67 4 39 6Q74 2 81 13Q95 16 104 34L138 58Q93 68 69 54Q60 49 51 43" fill="#d78a40" stroke="#6b432f" stroke-width="2"/>
    <path d="M81 32Q110 29 135 55Q100 60 81 41Z" fill="#446879"/><path d="M91 39l21 11" stroke="#99bbc1" stroke-width="3"/>
    <circle cx="65" cy="30" r="5" fill="#263b43"/><circle cx="66" cy="29" r="1.5" fill="white"/>
    <circle cx="99" cy="51" r="4" fill="#f1d792"/>
  </g>
`,
)
export function onTable(id, row, title) {
  if (['fan', 'ferry', 'counter'].includes(id)) {
    const playback = row.id === 'B25'
    return `<div class="rf-prop rf-tape ${playback ? 'rf-listenback' : ''}" data-media="${id}">
    ${tape}<strong>${title}　/　A 面</strong>
    <div><i></i>${playback ? '回放' : '收音'}　<output>00:00</output>　/　00:10</div></div>`
  }
  if (id === 'bird')
    return '<div class="rf-prop rf-wood" data-media="bird">' + wood + '<div><i></i><i></i><i></i></div></div>'
  return ''
}
export function showElapsed(prop, t, progress) {
  if (!prop) return
  if (prop.dataset.media === 'bird') {
    const knocks = [0.35, 1.52, 2.69]
    const amount = Math.max(...knocks.map((p) => Math.exp(-Math.abs(t - p) * 13)))
    prop.querySelector('.rf-beak').setAttribute('transform', 'rotate(' + -12 * amount + ' 99 51)')
    prop.querySelectorAll('i').forEach((dot, i) => dot.classList.toggle('rf-knocked', t >= knocks[i]))
    return
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    prop.querySelectorAll('.rf-turn').forEach((e) => e.setAttribute('transform', 'rotate(' + t * 147 + ')'))
    prop
      .querySelectorAll('.rf-coil')
      .forEach((e, i) => e.setAttribute('r', 16 + 9 * (i ? progress : 1 - progress)))
  }
  const label =
    '00:' +
    Math.min(10, Math.floor(t + 0.012))
      .toString()
      .padStart(2, '0')
  const out = prop.querySelector('output')
  if (out.value !== label) out.value = label
}
