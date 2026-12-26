// Illustrations for the handover letter. No particular customer has been picked yet.
export const capsule = `<svg viewBox="0 0 88 88" aria-hidden="true">
  <defs>
    <radialGradient id="shell-light" cx=".32" cy=".17" r=".82">
      <stop stop-color="#fff9e9"/><stop offset=".56" stop-color="#fff0cd"/><stop offset="1" stop-color="#d59e60"/>
    </radialGradient>
    <linearGradient id="shell-red" x2=".24" y2="1">
      <stop stop-color="#fa9d66"/><stop offset=".5" stop-color="#d85541"/><stop offset="1" stop-color="#9c3a28"/>
    </linearGradient>
  </defs>
  <g fill="url(#shell-light)" stroke="#82482e" stroke-width="1.7">
    <circle cx="44" cy="44" r="39"/>
    <path fill="url(#shell-red)" d="M5 44a39 39 0 0 1 78 0Q44 63 5 44Z"/>
    <path d="M5 43Q44 60 83 43" fill="none" stroke="#ffe3a0" stroke-width="3"/>
    <circle cx="44" cy="47" r="15" fill="#e9aa44"/>
    <circle cx="44" cy="47" r="12.3" fill="#fff4d3"/>
    <path d="M44 44C38 35 29 46 44 54C59 46 50 35 44 44Z" fill="#bd402f" stroke="none"/>
  </g>
  <path d="M18 31Q24 18 38 16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".68"/>
</svg>`

export const dispenser = `<svg viewBox="0 0 116 110" aria-hidden="true">
  <g stroke="#663f2b" stroke-width="2.3" stroke-linejoin="round">
    <ellipse cx="57" cy="96" rx="39" ry="7" stroke="none" fill="#d8b58f" opacity=".45"/>
    <path d="M31 53H85L90 94Q56 103 26 94Z" fill="#11756f"/>
    <circle cx="58" cy="40" r="33" fill="#d8eeea"/>
    ${[[40,36],[61,32],[78,38],[38,51],[55,46],[73,53],[55,60]].map(([x,y],i) =>
      `<g transform="translate(${x} ${y}) rotate(${i*57})"><circle r="10" fill="#f9edd1"/><path d="M-10 0A10 10 0 0 1 10 0Z" fill="${['#168886','#eb6c55','#f6bb62'][i%3]}"/></g>`).join('')}
    <path d="M26 60Q59 67 90 60V65Q59 72 26 65ZM26 89Q58 95 90 89V95Q58 101 26 95Z" fill="#eab05b"/>
    <circle cx="58" cy="75" r="10" fill="#ffcc71"/>
    <rect x="48" y="72" width="20" height="6" rx="3" fill="#d84f3c" transform="rotate(15 58 75)"/>
    <path d="M48 96a10 10 0 1 1 20 0Z" fill="#50333b" stroke="#f9c26a"/>
    <path d="M25 21C26 2 89 2 90 21L90 25Q58 31 25 25Z" fill="#d6543f"/>
    <path d="M47 17H69V29H47Z M47 17L58 25L69 17" fill="#fff5d7" stroke-width="1.6"/>
    <path d="M32 40L35 32" stroke-width="4.5" stroke="white" stroke-linecap="round"/>
  </g></svg>`
export const gramophone = `<svg viewBox="0 0 126 110" aria-hidden="true">
  <g stroke="#71462b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="62" cy="95" rx="51" ry="8" stroke="none" fill="#d8b58f" opacity=".45"/>
    <path d="M30 69C4 25 40 50 46 27" fill="none" stroke-width="9"/>
    <path d="M30 69C4 25 40 50 46 27" fill="none" stroke="#e8a541" stroke-width="5"/>
    <path d="M32 35L54 8L77 43L35 43Z" fill="#dd8d33"/>
    <g transform="rotate(28 61 25)">
      <ellipse cx="61" cy="25" rx="24" ry="18.5" fill="#ffdf89"/>
      <ellipse cx="61" cy="25" rx="20" ry="15" fill="#efa54a" stroke-width="1.3"/>
      <ellipse cx="53" cy="29" rx="10" ry="10" fill="#98452b" stroke-width="1.3"/>
    </g>
    <path d="M20 67H97V93H20Z" fill="#a7563d"/>
    <rect x="16" y="63" width="85" height="8" rx="2" fill="#efb25b"/>
    <rect x="18" y="89" width="82" height="6" rx="2" fill="#e8aa55"/>
    <ellipse cx="64" cy="62" rx="28" ry="6" fill="#274a50"/>
    <ellipse cx="64" cy="62" rx="8" ry="2.5" fill="#e4694a" stroke="none"/>
    <path d="M87 60L92 49H74L68 56M97 82H109V70H116" fill="none" stroke-width="4"/>
    <rect x="31" y="77" width="53" height="6" rx="3" fill="#ffdf8b"/>
    <path d="M92 16L100 10M96 25H107M91 33L100 38" stroke="#d88a47" stroke-width="3.2"/>
  </g></svg>`

// Two anonymous paper silhouettes. A red thread connects this frame to the
// rain collector in the attic. The umbrella only tips after the last line.
export const riverside = `<svg class="river-sketch" viewBox="0 0 320 240" role="img" aria-label="细雨里，两个人并肩看江，油纸伞轻轻偏向一侧">
  <defs>
    <linearGradient id="river-blue" x2="0" y2="1">
      <stop stop-color="#697fa2"/><stop offset=".48" stop-color="#f8d6b5"/><stop offset=".51" stop-color="#b1b3ba"/><stop offset="1" stop-color="#557a89"/>
    </linearGradient>
    <linearGradient id="paper-umbrella" x2=".15" y2="1">
      <stop stop-color="#ffbe68"/><stop offset=".72" stop-color="#e65736"/><stop offset="1" stop-color="#aa322b"/>
    </linearGradient>
    <pattern id="river-truss" width="30" height="18" patternUnits="userSpaceOnUse">
      <path d="M0 17L15 2L30 17M0 2H30M0 17H30" fill="none" stroke="#53627b" stroke-width="2"/>
    </pattern>
    <pattern id="river-drops" width="63" height="58" patternUnits="userSpaceOnUse">
      <path d="M11 9l-4 13M27 34l-5 17M55 9l-3 9M43 33l-2 6M8 49l-2 6" stroke="#fffcf4" stroke-linecap="round" stroke-width="1.4" opacity=".56"/>
    </pattern>
  </defs>
  <rect width="320" height="240" fill="url(#river-blue)"/>
  <circle cx="65" cy="67" r="23" fill="#fff1bd"/>
  <path d="M0 73Q35 51 120 101T320 58V125H0Z" fill="#836986" opacity=".28"/>
  <path d="M0 111L32 97L68 108L120 96L245 104L320 89V126H0Z" fill="#606780" opacity=".62"/>
  <rect y="90" width="320" height="18" fill="url(#river-truss)"/>
  <path d="M0 110H320M46 110V129M171 110V126M279 110V125" stroke="#4a5369" stroke-width="5"/>
  <path d="M0 86H320" fill="none" stroke="#fff0c6" stroke-width="4" stroke-dasharray="3 13"/>
  <path d="M53 130h30M42 139h28M66 143H91M19 153H74M57 162H69M22 165H40M235 142H320M35 173H84" stroke="#ffde97" stroke-width="3" opacity=".75"/>
  <path d="M0 182H320V188H0ZM17 180H24V240H17ZM295 180H302V240H295Z" fill="#394c64"/>
  <path d="M0 238H320" stroke="#3e4759" stroke-width="18"/>
  <g class="rain-streaks"><rect y="-58" width="320" height="298" fill="url(#river-drops)"/></g>
  <path fill="#763e3e" d="M86 240L97 174Q103 157 118 156L118 138H137V156Q155 162 163 190L174 240Z"/>
  <path fill="#4a3643" d="M107 112Q129 88 149 116Q160 136 141 151Q130 160 117 147Q118 176 86 182Q101 174 94 148Q93 134 105 130Z"/>
  <path fill="#d7885d" d="M106 153L143 149L148 160L125 172L103 162Z"/>
  <path fill="#273b52" d="M152 240L160 168Q163 156 183 150V136H204V150Q226 155 233 184L243 240Z"/>
  <path fill="#333142" d="M171 119L166 108L175 109Q182 91 201 96L211 94L209 101L220 111L214 113Q219 135 202 145Q187 152 179 140Z"/>
  <path fill="#53787c" d="M173 148L204 143L216 155L191 162L172 155Z"/>
  <g class="tilting-umbrella">
    <path d="M162 49V175" stroke="#633e36" stroke-width="5"/>
    <path d="M54 116Q66 70 162 57Q256 70 270 116Q230 102 211 114Q158 102 112 114Q90 102 54 116Z" fill="url(#paper-umbrella)" stroke="#ae3c2d" stroke-width="2"/>
    <path d="M54 116L162 57L270 116M112 114Q124 75 162 57Q202 75 211 114" stroke="#9c402c" stroke-width="2" fill="none" opacity=".67"/>
    <path d="M85 91Q152 67 238 91" stroke="#ffd693" stroke-width="2" fill="none" opacity=".6"/>
  </g>
</svg>`
