// Thumbnail drawings share one table line. A proof is made of the two
// exact selected images. The white margin belongs to the paper, not a pose.
import { left, right } from './saturday.js'
const hair = '#263c4f'
const skin = '#ffe1bf'
const blue = '#284955'
const paper = '#fff7df'

function head(girl, pose) {
  const down = pose === 2
  const ink = girl ? '#486577' : '#392f34'
  const face = girl ? paper : skin
  const locks = girl ? '#66818a' : hair
  return `<g transform="${down ? (girl ? 'rotate(12 58 44)' : 'rotate(25 56 46)') : 'translate(0 -1)'}" stroke="${ink}">
    ${
      girl
        ? `<path fill="${locks}" d="M38 26Q26 4 12 19Q19 16 14 33Q6 55 -2 48Q5 58 16 52Q22 47 25 34Q27 26 38 26Z"/>
    <path d="M31 19Q16 3 13 10L25 21Q7 20 3 33L28 24L17 41Q25 39 32 25Z" fill="#c25b44" stroke="#983f34" stroke-width=".8"/>`
        : ''
    }
    <path fill="${face}" d="M34 32Q29 11 56 10Q76 8 80 25L81 34L84 37L81 39Q82 51 68 53Q61 55 54 56L54 64L39 58L42 46Q34 43 34 32Z"/>
    <path fill="${locks}" d="${
      girl
        ? 'M72 16Q58 30 40 34Q36 45 47 52Q36 52 30 43Q21 27 32 15Q44 2 66 8Q83 10 84 29L81 34Q79 23 72 16Z'
        : 'M40 48Q29 42 27 34L22 37Q23 31 26 28L19 30Q21 23 28 20L22 18Q28 11 42 11L39 7Q49 5 54 8L60 2L62 8Q78 5 86 19L81 20L86 27L75 24L76 29L66 21Q65 28 52 33L54 25L42 37L44 43Z'
    }"/>
    <path d="M32 22Q39 13 48 15M49 13Q58 10 65 13" stroke="${girl ? '#adc5c0' : '#607388'}" fill="none" stroke-width="1.9"/>
    <path fill="${face}" d="M45 35Q39 30 38 36Q38 44 46 44"/>
    <path d="M54 30Q59 27 64 29M73 29L77 30" stroke-width="1.5"/>
    ${
      down && !girl
        ? '<path d="M55 35Q59 39 64 35M72 35Q75 38 78 35" stroke-width="2"/>'
        : `<g stroke-width=".8" fill="${ink}"><ellipse cx="61" cy="35" rx="2.15" ry="3.55"/><ellipse cx="76" cy="34.8" rx="1.55" ry="3.05"/></g>
        <g fill="white" stroke="none"><circle cx="62" cy="34" r="1"/><circle cx="76.5" cy="33.8" r=".75"/></g>`
    }
    <path d="M63 44Q68 ${down && !girl ? 51 : 47} 72 43" stroke-width="1.6"/>
    <path d="M51 40l-1 2m4-2-1 2m4-2-1 2" stroke="#db8c76" stroke-width="1.5"/>
    ${girl ? '<path d="M47 27Q55 42 48 49M64 15Q67 26 72 29" fill="none"/>' : ''}
  </g>`
}
function gesture(girl, pose) {
  const face = girl ? paper : skin
  const coat = girl ? '#e6e9d9' : '#34526a'
  if (pose === 1)
    return `<g transform="rotate(12 110 63)">
    <path d="M100 78V47L105 35V18H114V35L119 47V78Q110 81 100 78Z" fill="${girl ? '#ccdedb' : '#9dc9b4'}"/>
    <path d="M102 45H117V76H102Z" fill="${girl ? '#97b1ad' : '#f09336'}" stroke="none"/>
    <path d="M105 40L108 34V23M105 51V46" stroke="white" stroke-width="1.9"/>
    <path d="M105 18H114" stroke="#b74832" stroke-width="4"/>
    <path d="M100 54H119V69H100Z" fill="${girl ? paper : '#faf4d6'}" stroke="none"/>
    <circle cx="111" cy="61" r="5" fill="${girl ? '#819ea5' : '#da5a38'}" stroke="none"/>
    <path d="M86 78L91 60L96 52Q101 49 100 54L99 56Q109 54 106 60Q109 62 105 64Q108 67 103 68L102 71L95 78" fill="${face}"/>
    <path d="M98 60H105M97 64H105M96 68H102" stroke-width=".8"/>
    <path d="M31 72Q31 92 46 94L97 83L87 68L52 76L50 71" fill="${coat}"/>
    <path d="M81 72L88 83" stroke="#94aaa8"/>
    <path d="M125 21l7 -5m-6 11h7m-13 -11 2 -6" stroke="#bd7a41" stroke-width="2"/>
  </g>`
  if (girl && pose === 2)
    return `<path d="M32 68Q40 82 77 79L91 86Q48 97 28 84" fill="${coat}"/>
    <path d="M87 78L84 62Q92 42 82 39Q80 36 79 43Q78 48 70 50Q65 46 65 51Q70 61 74 61L72 81" fill="${face}"/>
    <path d="M68 67L87 64L93 83Q91 94 70 90Z" fill="${coat}"/>
    <path d="M71 72L87 69M72 75L88 72"/>`
  if (pose === 2)
    return `<path d="M67 77Q81 78 85 84L92 88L104 89Q106 94 96 94L73 92" fill="${face}"/>
    <path d="M24 67Q22 94 38 95H77L81 80L48 77" fill="${coat}"/>
    <path d="M110 80Q112 75 109 72T111 64M118 79Q121 74 118 71T120 64" stroke="#fff9da" stroke-width="2.3"/>`
  if (girl)
    return `<path d="M76 76L95 77L105 70Q109 68 108 73L105 78Q111 80 124 75L144 65Q148 64 148 67L142 72Q149 69 148 74L142 80Q134 87 118 89L80 90Z" fill="${face}"/>
    <path d="M119 81L142 72M124 84Q132 83 142 78" stroke-width=".9"/>
    <path d="M26 67Q29 92 46 92H88L91 75L46 74" fill="${coat}"/>
    <path d="M81 75L78 91M84 75L81 91"/>`
  return `<ellipse cx="120" cy="88" rx="33" ry="5" stroke="none" fill="#965f4270"/>
    <path d="M90 78Q93 89 117 89H133L150 84V78Z" fill="#b0ccc6"/>
    <ellipse cx="122" cy="78" rx="33" ry="5.7" fill="#fffbee"/>
    ${[108, 124, 140].map((x) => `<path d="M${x - 6} 78q-4 -8 2 -12l-1 -4 6 2 6 -2 -2 6q6 11 -1 11z" fill="#ffdc89" stroke-width="1.1"/>`).join('')}
    <path d="M65 75Q76 71 82 75L99 82Q102 85 98 86L91 85Q95 91 88 91L67 88" fill="${face}"/>
    <path d="M25 67Q24 90 44 91H71L73 73H50" fill="${coat}"/>`
}
export function breakfastImage(side, pose) {
  const girl = side === 1
  const ink = girl ? '#466679' : '#283a47'
  return `<svg viewBox="0 0 150 100" data-print="${side}-${pose}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <g transform="${girl ? 'translate(150 0) scale(-1 1)' : 'translate(0)'}" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M0 0H150V100H0Z" fill="${girl ? '#fff9e9' : '#e8ddbb'}" stroke="none"/>
    ${
      girl
        ? '<path d="M4 19H150M0 40H150M0 61H150M0 82H150M12 0V100" stroke="#8dabae" opacity=".22"/>'
        : '<path d="M0 0H150V36L87 45L0 30Z" stroke="none" fill="#c7ddd2"/><path d="M15 -2V64M92 -2V40M-2 42L154 33" stroke="#a3af95" stroke-width="4"/><path d="M0 50L150 34L150 54L0 66Z" stroke="none" fill="#fff0b6"/>'
    }
    <path d="M12 80Q20 48 39 48L64 56L84 76L42 84Z" fill="${girl ? '#e2ecdf' : '#2f485e'}"/>
    <path d="M37 51L48 79H70L61 57L56 54L49 61Z" fill="${paper}"/>
    <path d="M35 47L27 60L39 64L34 67L52 82L43 50Z" fill="${girl ? '#e5e8d5' : '#41607a'}"/>
    ${head(girl, pose)}
    <path d="M0 73H150V103H0Z" fill="${girl ? '#f8f0d9' : '#dc9f62'}"/>
    <path d="M0 95H150M14 91H41M103 92H136" stroke="${girl ? '#92aaab' : '#9e653b'}" stroke-width="1"/>
    ${gesture(girl, pose)}
    </g></svg>`
}
export function proofFor(id, [a, b]) {
  const gap = id === 'B17'
  return `<figure class="rf-sample${gap ? ' rf-gap' : ''}" aria-label="合印试样">
    <div>${breakfastImage(0, a)}${breakfastImage(1, b)}</div>
    <figcaption>${left[a]}${gap ? '　／　白边　／　' : '　×　'}${right[b]}</figcaption>
  </figure>`
}
