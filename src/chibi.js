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

function glasses(color, thickness = 2) {
  return `
    <circle cx="37" cy="53" r="10.5" fill="rgba(255,255,255,0.18)" stroke="${color}" stroke-width="${thickness}"/>
    <circle cx="63" cy="53" r="10.5" fill="rgba(255,255,255,0.18)" stroke="${color}" stroke-width="${thickness}"/>
    <path d="M47.5 53 Q50 51 52.5 53" fill="none" stroke="${color}" stroke-width="${thickness}"/>`
}

const specs = [
  // 0: 陈屿 - messy fluffy dark hair, denim collar hint
  (expr) => `
    <path d="M18 52 C14 26 30 13 50 13 C70 13 86 26 82 52 C82 62 76 68 72 68 L28 68 C24 68 18 62 18 52 Z" fill="#2b2730" stroke="${INK}" stroke-width="3"/>
    <path d="M45 13 Q49 4 56 11 Q62 6 63 14" fill="#2b2730" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <circle cx="22" cy="55" r="5.5" fill="#fde3cb" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="78" cy="55" r="5.5" fill="#fde3cb" stroke="${INK}" stroke-width="2.6"/>
    <path d="M24 44 C24 28 36 22 50 22 C64 22 76 28 76 44 C76 65 65 77 50 77 C35 77 24 65 24 44 Z" fill="#fde3cb" stroke="${INK}" stroke-width="2.8"/>
    <path d="M23 45 C25 27 37 19 50 19 C64 19 75 27 77 45 L72 39 L67 47 L60 36 L52 46 L46 35 L37 47 L31 38 Z" fill="#2b2730" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    ${eyes(expr)}
    <path d="M35 76 L45 84 L55 84 L65 76" fill="#3a5a80" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`,

  // 1: 林夏 - chestnut high ponytail + coral ribbon
  (expr) => `
    <path d="M68 20 C84 12 94 26 88 46 C84 55 77 56 72 48 Z" fill="#6b4534" stroke="${INK}" stroke-width="2.8"/>
    <path d="M64 18 L79 12 L75 25 L85 31 L69 27 Z" fill="#e57f73" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
    <path d="M20 50 C18 24 33 15 50 15 C67 15 80 25 79 50 C78 65 72 72 68 72 L32 72 C26 72 21 64 20 50 Z" fill="#6b4534" stroke="${INK}" stroke-width="2.8"/>
    <path d="M25 46 C25 28 36 23 50 23 C64 23 75 28 75 46 C75 66 64 77 50 77 C36 77 25 66 25 46 Z" fill="#fee6d2" stroke="${INK}" stroke-width="2.8"/>
    <path d="M23 47 C24 27 36 18 50 18 C64 18 76 27 77 47 L71 39 L65 46 L56 35 L49 45 L41 35 L33 46 L28 39 Z" fill="#6b4534" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    ${eyes(expr)}
    <path d="M36 77 Q50 84 64 77" fill="#f5e6cc" stroke="${INK}" stroke-width="2.4"/>`,

  // 2: 阿棠 - fluffy bob + white camellia flower tucked in hair
  (expr) => `
    <path d="M16 56 C14 28 30 15 50 15 C70 15 86 28 84 56 C84 71 76 76 68 74 L32 74 C24 76 16 71 16 56 Z" fill="#6d4732" stroke="${INK}" stroke-width="2.8"/>
    <path d="M26 48 C26 30 37 24 50 24 C63 24 74 30 74 48 C74 66 63 77 50 77 C37 77 26 66 26 48 Z" fill="#fee5cf" stroke="${INK}" stroke-width="2.8"/>
    <path d="M23 46 C26 26 38 19 50 19 C63 19 74 26 77 46 L68 38 L61 45 L51 35 L43 45 L34 38 Z" fill="#6d4732" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    ${eyes(expr === 'idle' ? 'happy' : expr)}
    <g transform="translate(74,29)">
      <circle cx="0" cy="-7" r="5.5" fill="#fffdf6" stroke="${INK}" stroke-width="1.9"/>
      <circle cx="6.5" cy="-2" r="5.5" fill="#fffdf6" stroke="${INK}" stroke-width="1.9"/>
      <circle cx="4" cy="5.5" r="5.5" fill="#fffdf6" stroke="${INK}" stroke-width="1.9"/>
      <circle cx="-4" cy="5.5" r="5.5" fill="#fffdf6" stroke="${INK}" stroke-width="1.9"/>
      <circle cx="-6.5" cy="-2" r="5.5" fill="#fffdf6" stroke="${INK}" stroke-width="1.9"/>
      <circle cx="0" cy="0" r="3.6" fill="#f3b843" stroke="${INK}" stroke-width="1.6"/>
    </g>`,

  // 3: 祝岚 - neat low bun with silver wisps + gold round glasses
  (expr) => `
    <circle cx="76" cy="58" r="12" fill="#3f3a44" stroke="${INK}" stroke-width="2.8"/>
    <path d="M21 48 C21 24 35 16 50 16 C65 16 79 24 79 48 C79 62 72 70 66 71 L34 71 C28 70 21 62 21 48 Z" fill="#3f3a44" stroke="${INK}" stroke-width="2.8"/>
    <path d="M26 48 C26 30 37 24 50 24 C63 24 74 30 74 48 C74 66 63 77 50 77 C37 77 26 66 26 48 Z" fill="#fae0c8" stroke="${INK}" stroke-width="2.8"/>
    <path d="M24 44 C26 25 38 19 50 21 C62 19 74 25 76 44 C69 32 58 29 50 27 C42 29 31 32 24 44 Z" fill="#3f3a44" stroke="${INK}" stroke-width="2.5"/>
    <path d="M35 23 Q44 26 47 32 M64 24 Q57 27 54 32" fill="none" stroke="#d5d3dc" stroke-width="2.2" stroke-linecap="round"/>
    ${eyes(expr, '#e9998a')}
    ${glasses('#b5893e', 2.1)}
    <path d="M37 76 L50 83 L63 76" fill="#6f5578" stroke="${INK}" stroke-width="2.3"/>`,

  // 4: 周野 - navy ferry cap + warm tanned skin + orange neckerchief
  (expr) => `
    <path d="M24 46 C24 28 36 23 50 23 C64 23 76 28 76 46 C76 66 64 77 50 77 C36 77 24 66 24 46 Z" fill="#ecc098" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="22" cy="54" r="5" fill="#ecc098" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="78" cy="54" r="5" fill="#ecc098" stroke="${INK}" stroke-width="2.5"/>
    <path d="M22 39 C22 25 35 20 50 20 C65 20 78 25 78 39 Z" fill="#24222b" stroke="${INK}" stroke-width="2.4"/>
    <path d="M18 33 C20 14 34 9 50 9 C66 9 80 14 82 33 Z" fill="#2c496e" stroke="${INK}" stroke-width="2.8"/>
    <path d="M16 33 Q50 26 84 33 Q50 40 16 33 Z" fill="#1d324d" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="50" cy="21" r="3.6" fill="#f0c15a" stroke="${INK}" stroke-width="1.6"/>
    ${eyes(expr, '#e28868')}
    <path d="M37 76 L50 86 L63 76 Z" fill="#e67e30" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`,

  // 5: 许知 - straight dark bob + round black glasses + burgundy scarf
  (expr) => `
    <path d="M17 58 C16 26 31 15 50 15 C69 15 84 26 83 58 C83 74 76 80 68 78 L32 78 C24 80 17 74 17 58 Z" fill="#23232c" stroke="${INK}" stroke-width="2.8"/>
    <path d="M26 48 C26 30 37 24 50 24 C63 24 74 30 74 48 C74 65 63 75 50 75 C37 75 26 65 26 48 Z" fill="#fde5d1" stroke="${INK}" stroke-width="2.8"/>
    <path d="M24 44 C26 24 37 19 50 19 C63 19 74 24 76 44 L70 40 L63 42 L55 39 L47 42 L38 39 L30 42 Z" fill="#23232c" stroke="${INK}" stroke-width="2.4"/>
    ${eyes(expr)}
    ${glasses('#2b2528', 2.2)}
    <rect x="27" y="70" width="46" height="15" rx="7" fill="#8b2f35" stroke="${INK}" stroke-width="2.5"/>
    <path d="M35 71 L35 84 M50 71 L50 84 M65 71 L65 84" stroke="#681f25" stroke-width="1.8"/>`,
]

export function chibiSticker(id, expr = 'idle') {
  const draw = specs[id] || specs[0]
  return `<svg class="chibi-svg" viewBox="0 0 100 94" aria-hidden="true">
    <defs>
      <filter id="cb-${id}" x="-20%" y="-20%" width="140%" height="140%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="4.2" result="dil"/>
        <feFlood flood-color="#fcf9f1" result="white"/>
        <feComposite in="white" in2="dil" operator="in" result="outline"/>
        <feDropShadow dx="1.5" dy="2.2" stdDeviation="1.4" flood-color="#1a1216" flood-opacity="0.35"/>
        <feMerge><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <g filter="url(#cb-${id})">${draw(expr)}</g>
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
