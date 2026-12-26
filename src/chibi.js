// Hand-drawn comic Q-version chibi head stickers & mood doodles for the journal dialogue UI.
// Every resident has 4 live expressions: idle | happy | shy | shock.

const INK = '#241918'

function eyes(expr, skinBlush = '#f59e8d') {
  if (expr === 'happy') {
    return `
      <path d="M31 54 Q37 47 43 54" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M57 54 Q63 47 69 54" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <ellipse cx="29" cy="61" rx="6" ry="3.2" fill="${skinBlush}" opacity="0.65"/>
      <ellipse cx="71" cy="61" rx="6" ry="3.2" fill="${skinBlush}" opacity="0.65"/>
      <path d="M44 63 Q50 70 56 63" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
  }
  if (expr === 'shy') {
    return `
      <ellipse cx="37" cy="53" rx="3.4" ry="4.4" fill="${INK}"/>
      <circle cx="38.2" cy="51.5" r="1.2" fill="#fff"/>
      <ellipse cx="63" cy="53" rx="3.4" ry="4.4" fill="${INK}"/>
      <circle cx="64.2" cy="51.5" r="1.2" fill="#fff"/>
      <path d="M31 45 L41 47 M69 45 L59 47" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="29" cy="60" rx="7.2" ry="4" fill="#f27a72" opacity="0.72"/>
      <ellipse cx="71" cy="60" rx="7.2" ry="4" fill="#f27a72" opacity="0.72"/>
      <path d="M25 61 L28 58 M29 62 L32 59 M68 61 L71 58 M72 62 L75 59" stroke="#d9534f" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M46 65 Q50 62 54 65" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>`
  }
  if (expr === 'shock') {
    return `
      <circle cx="37" cy="53" r="5.2" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="37" cy="53" r="2.1" fill="${INK}"/>
      <circle cx="63" cy="53" r="5.2" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="63" cy="53" r="2.1" fill="${INK}"/>
      <path d="M32 43 Q37 39 42 43 M58 43 Q63 39 68 43" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="50" cy="66" rx="4.2" ry="5" fill="#e58c7e" stroke="${INK}" stroke-width="2.3"/>`
  }
  return `
    <ellipse cx="37" cy="53" rx="3.6" ry="4.6" fill="${INK}"/>
    <circle cx="38.3" cy="51.2" r="1.3" fill="#fff"/>
    <ellipse cx="63" cy="53" rx="3.6" ry="4.6" fill="${INK}"/>
    <circle cx="64.3" cy="51.2" r="1.3" fill="#fff"/>
    <ellipse cx="29" cy="60" rx="5.5" ry="2.8" fill="${skinBlush}" opacity="0.52"/>
    <ellipse cx="71" cy="60" rx="5.5" ry="2.8" fill="${skinBlush}" opacity="0.52"/>
    <path d="M45 64 Q50 68 55 64" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
}

function face(id, expr) {
  const skin = ['#ffd7b4', '#ffe0c6', '#ffcfaa', '#f5c5a2', '#e8a16d', '#ffdec7'][id]
  const freckles = [2, 4].includes(id)
    ? `<path d="M27 59h.2m4 1h.2m3-2h.2M66 58h.2m3 2h.2m4-1h.2" stroke="#aa5134" stroke-width="1.9"/>` : ''
  const ears = ![2, 5].includes(id)
    ? `<g fill="${id === 0 ? '#f29778' : skin}"><circle cx="22" cy="54" r="6"/><circle cx="78" cy="54" r="6"/></g>` : ''
  const happy = expr === 'happy' || (expr === 'idle' && id === 2)
  const smile = expr === 'happy' && [2, 4].includes(id)
    ? `<path d="M42 62Q50 65 58 62C57 74 43 74 42 62Z" fill="#9c3a42" stroke-width="2.1"/>
       <path d="M46 69Q50 66 54 69" stroke="#ff998b" stroke-width="2"/>` : ''
  return `${ears}
    <path d="M21 47C21 29 34 20 50 20S79 29 79 47Q79 76 50 77Q21 76 21 47Z" fill="${skin}"/>
    <g stroke="none">${eyes(happy ? 'happy' : expr, id === 4 ? '#d8553b' : '#f37c67')}${freckles}</g>${smile}`
}

function glasses(low) {
  const [cy, ry] = low ? [57, 5.7] : [53, 10.5]
  return `<g fill="#fff6e51f" stroke="${low ? '#985820' : '#2b2028'}" stroke-width="${low ? 2 : 3.2}">
    <ellipse cx="36.5" cy="${cy}" rx="10.5" ry="${ry}"/>
    <ellipse cx="63.5" cy="${cy}" rx="10.5" ry="${ry}"/>
    <path d="M47 ${cy}q3-3 6 0M19 ${cy-6}l7 6M74 ${cy}l7-6" fill="none"/>
  </g>`
}

// Preserve the full-size dolls' distinctions at the size of a dialogue tag.
// Hair, clothing and props frame the four expressions and never cover the mouth.
const specs = [
  (expr) => `
    <path fill="#446892" d="M28 80Q28 68 50 67T72 80L52 86H45Z"/>
    <path fill="#fff0cf" d="M40 72L48 85H53L60 72"/>
    <path d="M36 74L40 83M64 74L60 83" stroke="#af4231" stroke-width="5"/>
    <path fill="#342b3b" d="M19 58L10 43L16 44Q10 34 21 29L16 28Q27 13 43 17Q37 10 31 11Q40 6 48 14Q58 2 68 11Q60 9 55 16Q75 15 84 33L80 33L90 44L81 43L79 62"/>
    ${face(0, expr)}
    <path fill="#342b3b" d="M18 46Q12 19 42 17Q63 10 78 31L81 49L72 38L70 44L62 30Q60 41 48 46L51 34Q42 45 28 48L33 38L22 53Z"/>
    <path fill="none" d="M23 33Q28 25 40 23M45 24L50 22M64 23L70 28" stroke="#746176" stroke-width="3.2"/>
    <path d="M31 47L41 45M60 44L66 44" stroke-width="2"/>`,

  (expr) => `
    <path fill="#7e4130" d="M45 20C29 1 8 17 12 40Q15 58 6 62Q11 66 19 61L15 69Q29 67 31 43Z"/>
    <path fill="#fff0ce" d="M31 80Q33 67 50 68T69 80L50 85Z"/>
    <path stroke="#c8563f" stroke-width="3" d="M34 77L50 82L66 77" fill="none"/>
    <path fill="#80412c" d="M21 63C11 48 17 13 50 14Q91 15 78 65Z"/>
    ${face(1, expr)}
    <path fill="#924c31" d="M23 66Q13 51 20 35Q25 13 53 15Q87 16 79 58L83 64Q74 63 73 46L70 36L62 41L60 32Q58 40 52 44L47 32Q43 41 36 43L37 34Q33 42 26 43Q21 51 23 66"/>
    <path fill="#ef4a35" d="M29 19Q12 7 10 19L13 30Q19 33 30 25Q38 32 47 25L47 11Q39 8 29 19Z"/>
    <path d="M23 24Q15 31 7 35L10 40Q18 39 26 25" fill="#ff6749"/>
    <circle cx="29" cy="22" r="5" fill="#ff7552" stroke-width="2.2"/>
    <path d="M26 30L34 36" stroke="#ff8562" stroke-width="3.6"/>`,

  (expr) => `
    <path d="M31 80Q33 68 52 65L68 81L47 86Z" fill="#438261"/>
    <path d="M38 73L42 82M62 73L58 82" stroke="#f9c25c" stroke-width="3.8"/>
    <path d="M12 52C8 29 26 14 50 14Q85 11 87 52Q85 63 93 63Q91 76 78 73Q71 81 61 74H38Q26 81 23 74Q10 76 7 65Q15 66 12 52Z" fill="#ac542e"/>
    ${face(2, expr)}
    <path fill="#ab522d" d="M20 58Q13 40 26 29Q55-1 78 29Q85 40 79 64L74 47L71 36L65 41L57 31Q55 41 47 43L48 34Q43 41 34 41L36 34L25 43Z"/>
    <path fill="none" stroke="#e5894b" stroke-width="3.6" d="M44 24Q58 16 70 29M18 53Q21 61 15 67M82 54Q80 64 86 65"/>
    <path d="M24 37Q7 34 11 18Q22 17 24 37Q21 21 34 12Q38 30 24 37" fill="#558657"/>
    <path fill="#fffbea" d="M16 29Q17 20 25 23Q32 20 35 29Q43 33 35 40Q34 48 25 45Q17 48 15 41Q6 34 16 29Z" stroke-width="2"/>
    <path d="M18 33Q21 26 29 31Q35 38 24 40" fill="none" stroke="#e4bd89" stroke-width="2"/>
    <circle cx="24" cy="35" r="4.3" fill="#ffbd47" stroke-width="1.5"/>`,

  (expr) => `
    <path d="M30 80Q39 67 65 68L71 81L53 86Z" fill="#874c70"/>
    <path d="M38 75L54 83L61 77" stroke="#f4b793" fill="none" stroke-width="2.3"/>
    <circle cx="22" cy="59" r="14" fill="#4e394d"/>
    <path d="M9 42L34 56" stroke="#653a27" stroke-width="4"/>
    <path d="M11 42V53" stroke="#f9c451" stroke-width="2"/>
    <circle cx="11" cy="54" r="3.8" fill="#fff2d0" stroke-width="2"/>
    <path d="M19 54Q10 17 45 13Q79 10 83 43L79 56Z" fill="#50394c"/>
    ${face(3, expr)}
    <path fill="#50394c" d="M21 50Q11 22 43 14Q70 8 80 36L78 50Q69 39 52 27Q37 42 21 50Z"/>
    <path d="M22 42Q37 35 46 23M57 22L77 39" fill="none" stroke="#d6bfc0" stroke-width="4"/>
    <path d="M20 36L31 27M65 20L76 30" fill="none" stroke="#ab909d" stroke-width="2.5"/>
    <circle cx="21" cy="63" r="3.2" fill="#fff8d9" stroke-width="2"/>
    <circle cx="79" cy="63" r="3.2" fill="#fff8d9" stroke-width="2"/>
    ${glasses(true)}`,

  (expr) => `
    <path d="M28 80Q33 70 45 68L73 78L55 85Z" fill="#345883"/>
    <path d="M30 73L43 79L36 87L50 82L63 85L57 77L69 72Z" fill="#ff8c29"/>
    ${face(4, expr)}
    <path d="M19 49Q15 21 50 21T81 49L72 38L66 42L60 36L34 42L29 38Z" fill="#30232c"/>
    <path d="M30 46L41 44M59 45L69 43" stroke-width="3.5"/>
    <g transform="rotate(-5 50 32)">
      <path d="M19 36L12 25C10 7 85 3 88 22L82 35Z" fill="#284775"/>
      <path d="M18 32Q49 26 82 32V36Q64 46 22 39Z" fill="#182a48"/>
      <path d="M19 34Q50 29 81 34" stroke="#ffdea1" stroke-width="3.5" fill="none"/>
      <g stroke="#ffc955" fill="none" stroke-width="2.6">
        <circle cx="50" cy="16" r="2.4"/><path d="M50 19V28M46 21H54M43 24Q50 33 57 24"/>
      </g>
    </g>`,

  (expr) => `
    <path d="M24 81Q13 80 15 55L17 38Q18 14 45 13Q78 8 83 38L85 70Q87 82 73 81Z" fill="#302b45"/>
    ${face(5, expr)}
    <path d="M20 65C9 30 25 13 46 14Q84 9 81 62L75 70L73 41L65 41L59 33L60 41L47 41L43 32L42 41H27L26 65Z" fill="#29253f"/>
    <path d="M32 25L29 32M43 22L42 29M53 22L54 28M70 26L72 32" stroke="#595471" stroke-width="3.3"/>
    ${glasses(false)}
    <path d="M28 24A10 10 0 1 0 36 37Q22 39 28 24Z" fill="#ffcc5f" stroke-width="1.8"/>
    <path d="M35 25L36 29L39 30L36 31L35 34L34 31L31 30L34 29Z" fill="#ffde89" stroke="none"/>
    <path d="M29 71Q50 78 71 71Q81 82 69 85Q49 89 28 84Q20 79 29 71Z" fill="#922b40"/>
    <path d="M36 75L37 84M49 77V86M63 75L62 84M28 78Q53 84 73 77" stroke="#e3a269" stroke-width="1.8" fill="none"/>`,
]

export function chibiSticker(id, expr = 'idle') {
  const draw = specs[id] || specs[0]
  const filter = 'cb-' + id + '-' + expr
  return `<svg xmlns="http://www.w3.org/2000/svg" class="chibi-svg" viewBox="0 0 100 94" aria-hidden="true">
    <defs>
      <filter id="${filter}" x="-20%" y="-20%" width="140%" height="140%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="2.8" result="thick"/>
        <feGaussianBlur in="thick" stdDeviation="1.2" result="soft"/>
        <feComponentTransfer in="soft" result="dil"><feFuncA type="linear" slope="6" intercept="-0.45"/></feComponentTransfer>
        <feFlood flood-color="#fcf9f1" result="white"/>
        <feComposite in="white" in2="dil" operator="in" result="outline"/>
        <feDropShadow in="outline" dx="1" dy="1" stdDeviation="1" flood-color="#1a1216" flood-opacity="0.26" result="edge"/>
        <feMerge><feMergeNode in="edge"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <g filter="url(#${filter})" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${draw(expr)}</g>
  </svg>`
}

export function moodDoodle(mood) {
  if (!mood || mood === 'idle') return ''
  const map = {
    happy: `<svg viewBox="0 0 72 64" aria-hidden="true">
      <g stroke="#fffdf7" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" fill="#fffdf7">
        <path d="M22 46 V18 L48 12 V38"/><circle cx="17" cy="47" r="6"/><circle cx="43" cy="39" r="6"/>
        <path d="M55 24 Q62 20 65 26"/>
      </g>
      <g stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" fill="#2c2020">
        <path d="M22 46 V18 L48 12 V38" fill="none"/><circle cx="17" cy="47" r="5.5"/><circle cx="43" cy="39" r="5.5"/>
        <path d="M55 24 Q61 20 65 26" fill="none" stroke-width="2.6"/>
      </g></svg>`,
    ask: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="24" fill="#fffdf7" stroke="${INK}" stroke-width="3.2"/>
      <path d="M24 25 C24 18 39 17 39 25 C39 30 32 31 32 37" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
      <circle cx="32" cy="45" r="2.7" fill="${INK}"/>
    </svg>`,
    shock: `<svg viewBox="0 0 76 70" aria-hidden="true">
      <g stroke="#fffdf7" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M16 52 L24 38 L15 26 L26 14"/><path d="M40 44 L44 16"/><circle cx="39" cy="54" r="3"/>
        <path d="M56 42 L64 18"/>
      </g>
      <g stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M16 52 L24 38 L15 26 L26 14" stroke="#476696"/>
        <path d="M40 44 L44 16" stroke="#b83227"/><circle cx="39" cy="54" r="2.6" fill="#b83227" stroke="#b83227"/>
        <path d="M56 42 L64 18" stroke="#b83227"/>
      </g></svg>`,
    shy: `<svg viewBox="0 0 76 64" aria-hidden="true">
      <g stroke="#fffdf7" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="#fffdf7">
        <path d="M36 46 C22 36 16 25 23 18 C28 13 34 17 36 22 C38 17 44 13 49 18 C56 25 50 36 36 46 Z"/>
        <path d="M58 18 L63 13 M59 27 L66 25"/>
      </g>
      <path d="M36 46 C22 36 16 25 23 18 C28 13 34 17 36 22 C38 17 44 13 49 18 C56 25 50 36 36 46 Z" fill="#e86f68" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M58 18 L63 13 M59 27 L66 25" stroke="#d9534f" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`,
    warm: `<svg viewBox="0 0 72 64" aria-hidden="true">
      <g stroke="#fffdf7" stroke-width="8" stroke-linejoin="round" fill="#fffdf7">
        <path d="M28 12 Q30 28 46 30 Q30 32 28 48 Q26 32 10 30 Q26 28 28 12 Z"/>
        <path d="M54 34 Q55 43 64 44 Q55 45 54 54 Q53 45 44 44 Q53 43 54 34 Z"/>
      </g>
      <path d="M28 12 Q30 28 46 30 Q30 32 28 48 Q26 32 10 30 Q26 28 28 12 Z" fill="#f3c053" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M54 34 Q55 43 64 44 Q55 45 54 54 Q53 45 44 44 Q53 43 54 34 Z" fill="#f7da84" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`,
  }
  return map[mood] || ''
}
