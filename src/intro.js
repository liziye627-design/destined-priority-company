// A handover letter for the two interns. Individual wishes start at the gramophone.
import { moodDoodle } from './chibi.js'
import { capsule, dispenser, gramophone, riverside } from './induction-art.js'
import { townShot } from './filmstrip.js'
import { company, companyEnglish, heading, scenes, acts } from './intro-script.js'

const art = window.riverArt
// Delicate graphite-pencil margin doodles on the upper defocused stationery pad.
const MARGIN_ANIME_DOODLES = `<svg class="anime-margin-doodles" viewBox="0 0 380 96" aria-hidden="true">
  <g fill="none" stroke="#535d6e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.62">
    <path d="M22 68 C18 52 24 38 35 40 L40 28 L46 39 L58 39 L63 28 L68 40 C78 42 80 56 75 68" fill="#fdf8ec" fill-opacity="0.65"/>
    <circle cx="41" cy="53" r="2.1" fill="#535d6e"/>
    <circle cx="59" cy="53" r="2.1" fill="#535d6e"/>
    <path d="M46 58 Q50 62 54 58"/>
    <ellipse cx="33" cy="58" rx="3.8" ry="2" fill="#e58c84" stroke="none" opacity="0.55"/>
    <ellipse cx="67" cy="58" rx="3.8" ry="2" fill="#e58c84" stroke="none" opacity="0.55"/>
    <path d="M108 58 Q144 26 196 42" stroke-dasharray="4 5"/>
    <path d="M196 42 L222 30 L205 52 L205 44 Z" fill="#fffdf8" fill-opacity="0.8"/>
    <path d="M262 32 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 z" fill="#f0c869" fill-opacity="0.62"/>
    <circle cx="318" cy="37" r="5" fill="#fffdf8" fill-opacity="0.7"/>
    <circle cx="328" cy="44" r="5" fill="#fffdf8" fill-opacity="0.7"/>
    <circle cx="324" cy="56" r="5" fill="#fffdf8" fill-opacity="0.7"/>
    <circle cx="312" cy="56" r="5" fill="#fffdf8" fill-opacity="0.7"/>
    <circle cx="308" cy="44" r="5" fill="#fffdf8" fill-opacity="0.7"/>
    <circle cx="318" cy="48" r="3.4" fill="#e9b956"/>
  </g>
</svg>`

const ANIME_WEATHER_BOX = `<svg class="anime-weather" viewBox="0 0 138 44" aria-hidden="true">
  <g fill="none" stroke="#53687e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.78">
    <rect x="4" y="4" width="130" height="36" rx="4" fill="#f6fafc" fill-opacity="0.62"/>
    <line x1="47" y1="4" x2="47" y2="40"/>
    <line x1="91" y1="4" x2="91" y2="40"/>
    <circle cx="25" cy="22" r="13" stroke="#d45c52" stroke-width="2" stroke-dasharray="3 2"/>
    <circle cx="25" cy="22" r="5.2" fill="#f5c962" stroke="#53687e"/>
    <path d="M25 11 v2.5 M25 30.5 v2.5 M14 22 h2.5 M33.5 22 h2.5"/>
    <path d="M58 28 h20 a5 5 0 0 0 0 -10 a7 7 0 0 0 -12 -2 a5 5 0 0 0 -8 12 z" fill="#d3e6f2"/>
    <path d="M101 23 a11 10 0 0 1 22 0 z" fill="#ebb2a3"/>
    <path d="M112 23 v9 a3 3 0 0 1 -5 1"/>
  </g>
</svg>`

// Graphite-ink inline doodles breathing onto Act 0 stationery lines.
const BREEZE_DOODLE = `<svg class="inline-doodle breeze-doodle" viewBox="0 0 72 44" aria-hidden="true">
  <g fill="none" stroke="#4f6d86" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" opacity="0.86">
    <path d="M8 18 C22 14 34 22 46 16 C52 13 50 7 44 9"/>
    <path d="M14 29 C28 26 42 34 56 26 C62 23 60 17 54 19"/>
    <path d="M58 8 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 z" fill="#f5c962" stroke="#c77b3d" stroke-width="1.3"/>
  </g>
</svg>`

const LETTER_CLOUD_DOODLE = `<svg class="inline-doodle cloud-doodle" viewBox="0 0 116 54" aria-hidden="true">
  <g fill="none" stroke="#4d5566" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.88">
    <path d="M26 32 C15 32 14 19 25 17 C27 7 42 5 51 11 C60 6 75 11 74 20 C84 21 84 33 72 34 Z" fill="#fffdf8" fill-opacity="0.9"/>
    <rect x="38" y="15" width="22" height="14" rx="2" fill="#fbf0e6"/>
    <path d="M38 16 L49 23 L60 16"/>
    <circle cx="49" cy="23" r="2.4" fill="#d95d4c" stroke="none"/>
    <circle cx="24" cy="41" r="3" fill="#fffdf8"/>
    <circle cx="15" cy="47" r="2" fill="#fffdf8"/>
  </g>
</svg>`

// Delicate graphite sketchbook ferry strip on Act 0.
const CHIBI_FERRY_STRIP = `<svg class="chibi-ferry-strip" viewBox="0 0 600 104" aria-hidden="true">
  <g fill="none" stroke="#49505e" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" opacity="0.86">
    <g transform="translate(52 18)">
      <ellipse cx="22" cy="14" rx="18" ry="8" fill="#df6e62" fill-opacity="0.82"/>
      <circle cx="22" cy="25" r="13" fill="#fff5ea"/>
      <circle cx="17" cy="24" r="1.6" fill="#49505e" stroke="none"/>
      <circle cx="27" cy="24" r="1.6" fill="#49505e" stroke="none"/>
      <path d="M19 29 q3 3 6 0"/>
      <path d="M12 39 C12 35 32 35 32 39 L35 58 L9 58 Z" fill="#e6897b" fill-opacity="0.82"/>
      <path d="M31 44 L47 34"/>
      <rect x="44" y="22" width="18" height="12" rx="2" fill="#fffdf7" transform="rotate(-14 44 22)"/>
      <path d="M44 23 l9 6 l9 -6" transform="rotate(-14 44 22)"/>
    </g>
    <path d="M128 80 Q158 70 188 80 T248 80 T308 80 T368 80 T428 80" stroke="#6aa6c8" stroke-width="2.2"/>
    <path d="M154 90 Q184 82 214 90 T274 90 T334 90 T394 90" stroke="#96c3dc" stroke-width="1.7"/>
    <g transform="translate(232 34)">
      <path d="M6 34 L84 34 L74 46 L16 46 Z" fill="#fffcf5"/>
      <path d="M12 39 L78 39" stroke="#d96356" stroke-width="2.6"/>
      <rect x="20" y="18" width="46" height="16" rx="3" fill="#cde5f0"/>
      <rect x="27" y="22" width="10" height="8" rx="1.5" fill="#fff5cc"/>
      <rect x="43" y="22" width="10" height="8" rx="1.5" fill="#fff5cc"/>
      <rect x="34" y="7" width="12" height="11" rx="2" fill="#82b48d"/>
      <path d="M42 2 C42 -4 49 -4 50 0 C51 -4 58 -4 58 2 C58 7 50 11 50 11 C50 11 42 7 42 2 Z" fill="#f2b3a2" stroke="#cc5e50" stroke-width="1.5" transform="translate(8 -2) scale(0.75)"/>
    </g>
    <path d="M120 34 Q216 4 328 24" stroke="#d86153" stroke-width="1.7" stroke-dasharray="6 5" opacity="0.72"/>
    <path d="M332 25 L354 18 L340 34 L340 27 Z" fill="#fffdf6" stroke="#d86153"/>
    <g transform="translate(454 18)">
      <ellipse cx="22" cy="14" rx="18" ry="8" fill="#5e9ec2" fill-opacity="0.86"/>
      <circle cx="22" cy="25" r="13" fill="#fff5ea"/>
      <circle cx="17" cy="24" r="1.6" fill="#49505e" stroke="none"/>
      <circle cx="27" cy="24" r="1.6" fill="#49505e" stroke="none"/>
      <path d="M19 29 q3 3 6 0"/>
      <path d="M12 39 C12 35 32 35 32 39 L35 58 L9 58 Z" fill="#77b2d1" fill-opacity="0.84"/>
      <path d="M44 58 C42 46 47 40 53 42 L55 36 L58 41 L64 41 L66 36 L69 42 C75 44 76 52 72 58 Z" fill="#ebb06d"/>
      <circle cx="55" cy="49" r="1.4" fill="#49505e" stroke="none"/>
      <circle cx="64" cy="49" r="1.4" fill="#49505e" stroke="none"/>
    </g>
  </g>
</svg>`

// Swaying botanical camellia branch resting over the lower-right stationery edge with soft shadow!
const CAMELLIA_SPRIG = `<svg class="camellia-sprig" viewBox="0 0 210 240" aria-hidden="true">
  <g stroke="#3c4c40" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M24 224 C66 178 102 122 142 54" fill="none" stroke="#5c8264" stroke-width="3.4"/>
    <path d="M58 182 C26 160 22 128 52 116 C76 130 80 158 58 182 Z" fill="#7ea984" fill-opacity="0.9"/>
    <path d="M96 142 C130 148 160 132 162 104 C134 96 108 112 96 142 Z" fill="#6b9672" fill-opacity="0.92"/>
    <path d="M118 88 C92 64 96 34 124 28 C144 44 138 70 118 88 Z" fill="#8bb791" fill-opacity="0.9"/>
    <g transform="translate(136 82)">
      <circle cx="0" cy="-19" r="16" fill="#fffaf4"/>
      <circle cx="18" cy="-6" r="16" fill="#fff4eb"/>
      <circle cx="11" cy="15" r="16" fill="#fffaf4"/>
      <circle cx="-11" cy="15" r="16" fill="#fff4eb"/>
      <circle cx="-18" cy="-6" r="16" fill="#fffaf4"/>
      <circle cx="0" cy="0" r="10.5" fill="#f3ca64"/>
      <circle cx="-3" cy="-2" r="1.8" fill="#c97d36" stroke="none"/>
      <circle cx="3" cy="2" r="1.8" fill="#c97d36" stroke="none"/>
      <circle cx="2" cy="-4" r="1.6" fill="#c97d36" stroke="none"/>
    </g>
  </g>
</svg>`

// Vintage coral postmark stamp softly glowing through the translucent glassine envelope!
const POSTMARK_STAMP = `<svg class="postmark-stamp" viewBox="0 0 160 160" aria-hidden="true">
  <g fill="none" stroke="#c95248" stroke-linecap="round">
    <circle cx="80" cy="80" r="70" stroke-width="4" opacity="0.72"/>
    <circle cx="80" cy="80" r="56" stroke-width="1.9" stroke-dasharray="5 4" opacity="0.64"/>
  </g>
  <text x="80" y="76" text-anchor="middle" fill="#c95248" opacity="0.82" font-family="'HanziPen SC','Kaiti SC',serif" font-size="22" font-weight="800" letter-spacing="3">晚风渡口</text>
  <line x1="34" y1="86" x2="126" y2="86" stroke="#c95248" stroke-width="1.8" opacity="0.72"/>
  <text x="80" y="106" text-anchor="middle" fill="#c95248" opacity="0.78" font-family="'PingFang SC',sans-serif" font-size="11" font-weight="800" letter-spacing="2">末班船 21:30</text>
  <text x="80" y="38" text-anchor="middle" fill="#c95248" opacity="0.72" font-family="'PingFang SC',sans-serif" font-size="10" font-weight="700" letter-spacing="2">LOVE POST</text>
</svg>`

// Swaying translucent window-mullion & foliage shadow overlay (multiply layer over desk & paper!).
const DAPPLED_GOBO = `<svg class="dappled-gobo" viewBox="0 0 1440 810" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <filter id="goboBlur" x="-15%" y="-15%" width="130%" height="130%">
      <feGaussianBlur stdDeviation="16"/>
    </filter>
  </defs>
  <g filter="url(#goboBlur)" fill="#3b2615">
    <!-- Diagonal window mullion shadow bars -->
    <polygon points="-80,0 140,0 740,810 520,810" opacity="0.16"/>
    <polygon points="360,-40 420,-40 1020,810 960,810" opacity="0.14"/>
    <polygon points="840,-40 990,-40 1520,760 1370,760" opacity="0.18"/>
    <!-- Swaying branch & camellia leaf silhouettes -->
    <g class="gobo-leaves" opacity="0.22">
      <ellipse cx="220" cy="140" rx="58" ry="22" transform="rotate(-24 220 140)"/>
      <ellipse cx="305" cy="185" rx="48" ry="19" transform="rotate(14 305 185)"/>
      <ellipse cx="180" cy="240" rx="52" ry="18" transform="rotate(-38 180 240)"/>
      <ellipse cx="1180" cy="150" rx="64" ry="22" transform="rotate(26 1180 150)"/>
      <ellipse cx="1260" cy="235" rx="54" ry="20" transform="rotate(-18 1260 235)"/>
      <ellipse cx="1110" cy="260" rx="46" ry="17" transform="rotate(34 1110 260)"/>
      <ellipse cx="260" cy="640" rx="66" ry="24" transform="rotate(22 260 640)"/>
      <ellipse cx="1220" cy="610" rx="70" ry="24" transform="rotate(-28 1220 610)"/>
    </g>
  </g>
</svg>`

// Torn deckle bottom-edge SVG mask for Act 1 stationery exposing sunlit wood desk beneath.
const SHEET_TEAR_SVG = `<svg class="sheet-tear-edge" viewBox="0 0 1200 36" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 0 L1200 0 L1200 16 L1164 25 L1128 14 L1086 28 L1044 17 L998 29 L952 15 L908 26 L864 13 L820 27 L776 16 L732 30 L686 15 L642 26 L596 14 L550 28 L504 16 L458 29 L412 15 L368 27 L324 14 L278 28 L234 16 L188 29 L142 15 L96 26 L52 14 L18 24 L0 18 Z" fill="#f9f5eb"/>
</svg>`

export function prologue(el, exit, sound, manual, replay = false) {
  el.innerHTML = `<section id="intro" class="intro-anime at-river" data-act="0" aria-label="命中注定有限公司 · 序章">
    <div class="river-lead">
      <video muted playsinline class="river-shot" aria-label="武汉，晚风镇的江岸"></video>
      <div class="river-sign">
        <strong>${company}</strong>
        <small>${companyEnglish}</small>
        <span>${scenes[0].line}</span>
      </div>
    </div>
    <!-- ACTS 0 & 1: Tactile Sunlit Wood Desk + Continuous Macro Camera Pan + Real Optical Lighting -->
    <div class="anime-desk-viewport">
      <div class="anime-desk-world">
        <!-- AI-painted sunlit honey-oak wood desk with real window-mullion & foliage shadows -->
        <div class="anime-desk-bg">
          <img class="desk-photo" alt="" aria-hidden="true">
        </div>

        <!-- Softly defocused under-sheet stationery pad peeking behind main notebook -->
        <div class="anime-pad-under" aria-hidden="true">
          ${MARGIN_ANIME_DOODLES}
          ${ANIME_WEATHER_BOX}
        </div>

        <!-- Main ruled cotton stationery sheet with realistic directional shadow & deckle torn bottom -->
        <div class="anime-sheet">
          <div class="washi-tape tape-tl" aria-hidden="true"></div>
          <div class="washi-tape tape-tr" aria-hidden="true"></div>
          <div class="sheet-top-meta" aria-hidden="true">
            <span class="meta-tag">${company}　·　<b>${heading}</b></span>
            <span class="meta-no">交班信　/　给新来的<b>两位</b>实习生</span>
          </div>

          <!-- ACT 0 ZONE: Upper notebook graphite handwriting + delicate margin doodles -->
          <div class="act-zone zone-0">
            <div class="anime-line line-0"><span class="ink-line" data-a="0" data-l="0"></span>${BREEZE_DOODLE}</div>
            <div class="anime-line line-1">${LETTER_CLOUD_DOODLE}<span class="ink-line" data-a="0" data-l="1"></span></div>
            <div class="anime-line line-2"><span class="ink-line" data-a="0" data-l="2"></span></div>
            <div class="rolling-wish" aria-hidden="true">${capsule}</div>
            <div class="ferry-strip-wrap">${CHIBI_FERRY_STRIP}</div>
          </div>

          <!-- ACT 1 ZONE: Middle notebook lines + AI watercolor sketchbook 2-panel storyboard -->
          <div class="act-zone zone-1">
            <div class="anime-line mid-0"><span class="ink-line" data-a="1" data-l="0"></span></div>
            <div class="anime-line mid-1"><span class="ink-line" data-a="1" data-l="1"></span></div>
            <div class="anime-line mid-2"><span class="ink-line" data-a="1" data-l="2"></span></div>

            <div class="storyboard-pair">
              <figure class="sketch-card sk-left">
                <div class="sketch-wash"><img class="sketch-img-attic" alt="愿望阁圆窗与橘猫手绘水彩"></div>
                <figcaption>阁楼里　·　接一捧雨水</figcaption>
              </figure>
              <svg class="story-thread" viewBox="0 0 120 90" aria-hidden="true">
                <path class="red-thread" d="M6 62 C44 82 68 12 114 38" fill="none" stroke="#d9584d" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="9 5"/>
              </svg>
              <figure class="sketch-card sk-right">
                <div class="sketch-wash">${riverside}</div>
                <figcaption>江岸上　·　伞往她那边偏了偏</figcaption>
              </figure>
            </div>
          </div>
          ${SHEET_TEAR_SVG}
        </div>

        <!-- Exposed sunlit wood grain below torn sheet: Backlit frosted masking-tape title reveal! -->
        <div class="wood-title-strip" aria-hidden="true">
          <div class="frosted-tape-reveal">
            <span class="reveal-title">命中注定有限公司</span>
            <small class="reveal-sub">${companyEnglish}</small>
          </div>
          <span class="wood-tape-accent"></span>
        </div>

        <!-- Tactile 晚风镇 Props resting with real directional shadows around Act 1 -->
        <div class="film-strip-prop" aria-hidden="true">
          <div class="washi-tape tape-film"></div>
          <div class="film-frame"><img data-staff="red" alt=""><span>01 红帽</span></div>
          <div class="film-frame"><img data-staff="blue" alt=""><span>02 蓝帽</span></div>
        </div>

        <!-- Translucent Frosted Glassine Letter Sleeve with glowing postmark underneath! -->
        <div class="vellum-pocket" aria-hidden="true">
          <div class="vellum-sheen"></div>
          <div class="ticket-stub">
            <small>WANFENG FERRY</small>
            <b>晚风渡口 · 末班船</b>
            <span>江岸码头 ⇄ 愿望阁</span>
          </div>
          ${POSTMARK_STAMP}
        </div>

        <div class="anime-postcard-prop" aria-hidden="true">
          <img class="postcard-img" alt="">
          <span class="postcard-label">晚风镇 · 愿望阁</span>
        </div>

        <!-- Swaying botanical camellia branch casting a real soft offset shadow -->
        <div class="camellia-wrap" aria-hidden="true">
          <div class="camellia-shadow">${CAMELLIA_SPRIG}</div>
          ${CAMELLIA_SPRIG}
        </div>
      </div>

      <!-- Optical Light-and-Shadow Layers (moving dappled window light, golden shafts, motes, DOF vignette) -->
      ${DAPPLED_GOBO}
      <div class="sun-shaft shaft-a" aria-hidden="true"></div>
      <div class="sun-shaft shaft-b" aria-hidden="true"></div>
      <div class="desk-motes" aria-hidden="true">
        <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
      </div>
      <div class="lens-vignette" aria-hidden="true"></div>
      <div class="film-grain" aria-hidden="true"></div>
    </div>

    <!-- ACT 2: Chiaroscuro Twilight Chalkboard Spotlight Gallery + Luminous Die-Cut Anime Cast -->
    <div class="anime-op-splash" aria-hidden="true">
      <div class="op-gallery-bg">
        <img class="gallery-photo" alt="" aria-hidden="true">
      </div>
      <div class="op-spotlight-cone" aria-hidden="true"></div>
      <div class="op-fireflies" aria-hidden="true">
        <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
      </div>
      <div class="op-vignette" aria-hidden="true"></div>

      <!-- The same crew and station order the players will find downstairs. -->
      <div class="op-cast-stage">
        <figure class="op-sticker s-left">
          <div class="op-doodle d-left">${moodDoodle('warm')}</div>
          <img data-staff="red" alt="红帽实习生">
          <figcaption class="op-nametag"><i>红帽</i><small>实习生 01</small></figcaption>
        </figure>
        <figure class="op-sticker s-center">
          <img data-staff="riceball" alt="趴在信上的橘猫饭团">
          <figcaption class="op-nametag"><i>饭团</i><small>值班主管</small></figcaption>
        </figure>
        <figure class="op-sticker s-right">
          <div class="op-doodle d-right">${moodDoodle('happy')}</div>
          <img data-staff="blue" alt="蓝帽实习生">
          <figcaption class="op-nametag"><i>蓝帽</i><small>实习生 02</small></figcaption>
        </figure>
      </div>

      <!-- A pair of illustrated shop-floor reminders. -->
      <aside class="op-mini-card card-left" aria-hidden="true">
        <div class="mini-tape"></div>
        <div class="mini-chibi">${dispenser}</div>
        <div class="mini-copy"><b>先扭一颗心愿</b><span>左上角的扭蛋机</span></div>
      </aside>
      <aside class="op-mini-card card-right" aria-hidden="true">
        <div class="mini-tape"></div>
        <div class="mini-chibi">${gramophone}</div>
        <div class="mini-copy"><b>再放进留声机</b><span>一个调唱针，一个转摇柄</span></div>
      </aside>

      <!-- Warm-Lit Title Lockup glowing in the overhead gallery cone -->
      <header class="op-title-lockup">
        <div class="op-kicker"><span>晚风镇</span> 愿望阁 · 今晚值班</div>
        <h1>命中注定<span>有限公司</span><em class="op-chop">译爱</em></h1>
        <div class="op-ribbon">实习第一天</div>
      </header>

      <div class="op-bottom-card">
        <p class="op-invite"><span class="ink-line" data-a="2" data-l="0"></span></p>
        <div class="op-coop-strip">
          <span class="coop-pill p1"><b>P1 红帽</b> WASD 走动 · E 互动 · Q 抛接</span>
          <span class="coop-vs">×</span>
          <span class="coop-pill p2"><b>P2 蓝帽</b> 方向键 · ↵ 互动 · . 抛接</span>
        </div>
      </div>
    </div>

    <p id="type" class="sr-only" aria-live="polite"></p>

    <!-- Optional 45s Opening Teaser Film Curtain (live play / replayable anytime; stays hidden in ?manual tests) -->
    <div id="teaserCurtain" class="teaser-curtain" hidden>
      <video id="teaserVideo" class="teaser-video" playsinline preload="metadata"></video>
      <div class="teaser-top">
        <span class="teaser-tag">▶ 入职先导片 · 命中注定有限公司</span>
        <div class="teaser-btns">
          <button type="button" id="teaserSound" class="teaser-btn gold" hidden>🔊 开启原声</button>
          <button type="button" id="teaserSkip" class="teaser-btn">进入序章　›</button>
          <button type="button" id="teaserDirect" class="teaser-btn">直接推门营业　↗</button>
        </div>
      </div>
      <div class="teaser-bar"><i></i></div>
    </div>

    <!-- Persistent minimalist anime controls -->
    <div class="intro-tools">
      ${art.teaser ? '<button type="button" id="introTeaser" title="播放入职先导片">▶ 先导片</button>' : ''}
      <button id="introPause" title="暂停或继续 · P" aria-pressed="false">暂停</button>
      <button id="cut">跳过序章　↗</button>
    </div>
    <footer class="intro-dock">
      <div class="intro-pips" role="group" aria-label="开场动画分幕">
        ${acts.map(
          (label, idx) =>
            `<button type="button" class="pip${idx === 0 ? ' on' : ''}" data-pip="${idx}">0${idx + 1} ${label}</button>`,
        ).join('')}
      </div>
      <div class="intro-actions">
        <button type="button" id="introReplay" hidden>重播开场　↺</button>
        <button type="button" id="introNext">写完这页　 ›</button>
      </div>
    </footer>
  </section>`

  const root = el.querySelector('#intro')
  root.querySelector('.river-lead').style.backgroundImage = 'url("' + art.cover + '")'
  const film = root.querySelector('.river-shot')
  const deskImg = root.querySelector('.desk-photo')
  if (art.intro?.desk) deskImg.src = art.intro.desk
  else deskImg.hidden = true
  const galleryImg = root.querySelector('.gallery-photo')
  if (art.intro?.gallery) galleryImg.src = art.intro.gallery
  else galleryImg.hidden = true
  root.querySelector('.sketch-img-attic').src = art.intro?.attic || art.cover
  root.querySelector('.postcard-img').src = art.cover
  for (const img of root.querySelectorAll('[data-staff]')) img.src = art.intro.staff[img.dataset.staff]

  const typeMirror = root.querySelector('#type')
  const nextBtn = root.querySelector('#introNext')
  const replayBtn = root.querySelector('#introReplay')
  const cutBtn = root.querySelector('#cut')
  if (replay) cutBtn.textContent = '返回放映簿　↗'
  const pips = [...root.querySelectorAll('.pip')]
  const pauseBtn = root.querySelector('#introPause')
  const lead = root.querySelector('.river-lead')
  const desk = root.querySelector('.anime-desk-viewport')
  const cast = root.querySelector('.anime-op-splash')
  const ink = acts.map((_, act) => [...root.querySelectorAll(`[data-a="${act}"]`)])
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const shot = townShot(film, 'town', manual)
  const teaserCurtain = root.querySelector('#teaserCurtain')
  const teaserVideo = root.querySelector('#teaserVideo')
  const teaserSoundBtn = root.querySelector('#teaserSound')
  const teaserSkipBtn = root.querySelector('#teaserSkip')
  const teaserDirectBtn = root.querySelector('#teaserDirect')
  const teaserProgress = root.querySelector('.teaser-bar i')
  const introTeaserBtn = root.querySelector('#introTeaser')
  let index = 0, clock = 0, written = -1
  let hidden = document.hidden, paused = false, closed = false, teaserOpen = false

  function closeTeaser(goToPrologue = true) {
    if (!teaserOpen) return
    teaserOpen = false
    teaserVideo.pause()
    teaserCurtain.hidden = true
    if (goToPrologue) turn(0)
  }

  function openTeaser(tryUnmuted = true) {
    if (!art.teaser || closed) return
    teaserOpen = true
    shot?.suspend(true)
    teaserCurtain.hidden = false
    if (!teaserVideo.src) teaserVideo.src = art.teaser
    teaserVideo.currentTime = 0
    teaserVideo.muted = !tryUnmuted
    teaserSoundBtn.hidden = true
    const playAttempt = teaserVideo.play()
    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch(() => {
        if (!teaserOpen || closed) return
        teaserVideo.muted = true
        teaserSoundBtn.hidden = false
        teaserVideo.play().catch(() => closeTeaser(true))
      })
    }
  }

  if (teaserVideo) {
    teaserVideo.addEventListener('timeupdate', () => {
      if (teaserVideo.duration > 0) {
        teaserProgress.style.width = Math.min(100, (teaserVideo.currentTime / teaserVideo.duration) * 100).toFixed(1) + '%'
      }
    })
    teaserVideo.addEventListener('ended', () => closeTeaser(true))
    teaserVideo.addEventListener('error', () => closeTeaser(true))
  }
  if (teaserSoundBtn) {
    teaserSoundBtn.onclick = (e) => {
      e.stopPropagation()
      teaserVideo.muted = false
      teaserSoundBtn.hidden = true
      teaserVideo.play().catch(() => {})
    }
  }
  if (teaserSkipBtn) {
    teaserSkipBtn.onclick = (e) => {
      e.stopPropagation()
      closeTeaser(true)
    }
  }
  if (teaserDirectBtn) {
    teaserDirectBtn.onclick = (e) => {
      e.stopPropagation()
      closeTeaser(false)
      exit()
    }
  }
  if (introTeaserBtn) {
    introTeaserBtn.onclick = (e) => {
      e.stopPropagation()
      openTeaser(true)
    }
  }
  if (teaserCurtain) {
    teaserCurtain.onclick = (e) => {
      if (e.target.closest('button')) return
      if (teaserVideo.muted) {
        teaserVideo.muted = false
        teaserSoundBtn.hidden = true
      } else if (teaserVideo.paused) {
        teaserVideo.play().catch(() => {})
      } else {
        teaserVideo.pause()
      }
    }
  }

  // Turning a leaf changes its handwriting. The camera only moves when
  // leaving the top of the desk for the photos, or the photos for the crew.
  function render() {
    const { id, act, seconds, lines, line, lineStarts, step } = scenes[index]
    if (id === 'title') {
      shot?.tick(clock)
      return
    }
    let count = 0
    for (let l = 0; l < lines.length; l++) {
      const chars = Math.max(0, Math.floor((clock - lineStarts[l]) / step))
      count += reduced ? lines[l].length : Math.min(lines[l].length, chars)
    }
    const done = count === line.length
    const sameAct = scenes[index + 1]?.act === act
    if (act === 2) {
      const label = (replay ? '返回放映簿' : '推门营业')
        + (done ? ' · ' + Math.max(1, Math.ceil(seconds - clock)) + ' 秒' : '　›')
      if (nextBtn.textContent !== label) nextBtn.textContent = label
    }
    if (written === count) return
    const previous = written
    written = count
    let left = count
    for (const [l, text] of lines.entries()) {
      const part = text.slice(0, Math.max(0, left))
      if (ink[act][l].textContent !== part) ink[act][l].textContent = part
      left -= text.length
    }
    if (!paused && !hidden && count % 2 && count === previous + 1) sound(act === 1 ? 'pencil' : 'type')
    if (done) typeMirror.textContent = line
    if (act !== 2) nextBtn.textContent = done ? (sameAct ? '下一页　 ›' : '下一幕　 ›') : '写完这页　 ›'

    if (act === 0) {
      root.classList.toggle('doodle-breeze', count >= lines[0].length)
      root.classList.toggle('doodle-cloud', count >= lines[0].length + 3)
      root.classList.toggle('doodle-ferry', id !== 'atlas' || done)
      const arrives = id === 'company' && count >= lines[0].length + lines[1].length
      if (arrives && !root.classList.contains('wish-arrived') && !paused) sound('reveal')
      root.classList.toggle('wish-arrived', arrives)
    }
    if (act === 1) {
      root.classList.toggle('sketch-draw', id !== 'tickets' || count >= 9)
      const reveal = id === 'destiny' && count > lines[0].length + lines[1].length
      if (reveal && !root.classList.contains('title-focus') && !paused) sound('stamp')
      root.classList.toggle('title-focus', reveal || id === 'letters')
    }
  }

  function turn(n, carry = 0) {
    if (closed) return
    if (n >= scenes.length) return exit()
    index = Math.max(0, n)
    const { id, act, line } = scenes[index]
    const atRiver = id === 'title'
    clock = carry
    written = -1
    root.dataset.act = String(act)
    root.dataset.shot = id
    root.classList.toggle('at-river', atRiver)
    lead.setAttribute('aria-hidden', String(!atRiver))
    desk.setAttribute('aria-hidden', String(atRiver || act === 2))
    cast.setAttribute('aria-hidden', String(act !== 2))
    if (atRiver) {
      for (const row of ink.flat()) row.textContent = ''
      root.classList.remove('doodle-breeze', 'doodle-cloud', 'doodle-ferry', 'wish-arrived', 'sketch-draw', 'title-focus')
      shot?.restart()
    }
    // Leave the last river frame in place while it dissolves into the desk.
    shot?.suspend(!atRiver || paused || hidden)
    typeMirror.textContent = atRiver ? line : ''
    replayBtn.hidden = act !== 2
    nextBtn.classList.toggle('primary-enter', act === 2)
    pips.forEach((p, a) => {
      p.classList.toggle('on', a === act)
      p.setAttribute('aria-pressed', String(a === act))
    })
    if (!paused && !hidden && !atRiver) sound(act === 2 ? 'door' : 'paper')
    render()
  }

  function next() {
    if (teaserOpen) return closeTeaser(true)
    const scene = scenes[index]
    if (index && written < scene.line.length) {
      // A click completes the page but still leaves time to read the whole note.
      clock = scene.completeAt + .01
      render()
    } else turn(index + 1)
  }

  function toggle() {
    if (teaserOpen) {
      if (teaserVideo.paused) teaserVideo.play().catch(() => {})
      else teaserVideo.pause()
      return
    }
    paused = !paused
    root.classList.toggle('paused', paused)
    pauseBtn.textContent = paused ? '继续' : '暂停'
    pauseBtn.setAttribute('aria-pressed', String(paused))
    shot?.suspend(index !== 0 || paused || hidden)
  }

  nextBtn.onclick = next
  cutBtn.onclick = exit
  pauseBtn.onclick = toggle
  replayBtn.onclick = () => turn(0)
  pips.forEach((p, a) => { p.onclick = () => turn(scenes.findIndex(s => s.act === a)) })
  root.onclick = e => { if (!e.target.closest('button, .teaser-curtain')) next() }
  turn(0)
  if (!manual && !replay && art.teaser) openTeaser(true)

  return {
    next, toggle, prev: () => (teaserOpen ? closeTeaser(true) : turn(index - 1)),
    close() {
      closed = true
      teaserOpen = false
      teaserVideo?.pause()
      if (teaserVideo) teaserVideo.removeAttribute('src')
      shot?.close()
    },
    suspend(value) {
      hidden = value
      if (teaserOpen) {
        if (value) teaserVideo?.pause()
        else teaserVideo?.play().catch(() => {})
        return
      }
      shot?.suspend(index !== 0 || paused || hidden)
    },
    tick(dt) {
      if (closed || paused || hidden || teaserOpen) return
      clock += dt
      const end = scenes[index].seconds
      if (clock + 1e-8 >= end) turn(index + 1, Math.max(0, clock - end))
      else render()
    },
  }
}
