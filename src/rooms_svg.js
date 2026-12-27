// ============================================================================
// 🎨 토카 보카 스타일 두꺼운 아웃라인 파스텔 SVG 일러스트 렌더러
// - 커스텀 아기/인어/할아버지 인형 (머리·옷·악세서리·표정 실시간 변경!)
// - 4개 테마 룸 배경 + 상호작용 가구 (집 · 아쿠아리움 병원 · 베이커리 · 뷰티살롱)
// ============================================================================

const INK = "#2b2d42";

export function renderHumanSvg(style = {}, moodOverride = null) {
  const s = {
    skin: style.skin || "#ffd8be",
    hairStyle: style.hairStyle || "pigtails",
    hairColor: style.hairColor || "#6d4c41",
    outfit: style.outfit || "dress",
    outfitColor: style.outfitColor || "#f472b6",
    acc: style.acc || "none",
    mood: moodOverride || style.mood || "happy",
  };

  // Hair back layer
  let hairBack = "";
  if (s.hairStyle === "pigtails") {
    hairBack = `
      <circle cx="17" cy="48" r="14" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="83" cy="48" r="14" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5"/>
    `;
  } else if (s.hairStyle === "long") {
    hairBack = `<path d="M18,45 Q12,78 24,95 L76,95 Q88,78 82,45 Z" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5"/>`;
  } else if (s.hairStyle === "bun") {
    hairBack = `<path d="M35,19 Q50,2 65,19 Q60,30 40,30 Z" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5"/>`;
  }

  // Hair front layer
  let hairFront = "";
  if (s.hairStyle === "spiky") {
    hairFront = `<path d="M22,42 Q26,18 42,20 L48,12 L55,20 L65,14 L70,24 Q80,26 78,42 Q66,30 50,31 Q34,30 22,42 Z" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
  } else if (s.hairStyle === "bun") {
    hairFront = `<path d="M22,44 Q24,20 50,20 Q76,20 78,44 Q64,33 50,33 Q36,33 22,44 Z" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5"/>`;
  } else {
    hairFront = `<path d="M21,46 Q22,19 50,19 Q78,19 79,46 Q65,33 50,34 Q35,33 21,46 Z" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5"/>`;
  }

  // Outfit body
  let body = "";
  if (s.outfit === "mermaid") {
    body = `
      <path d="M34,82 L66,82 L70,115 Q58,134 50,136 Q42,134 30,115 Z" fill="${s.outfitColor}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M50,134 Q32,144 28,154 Q44,151 50,142 Q56,151 72,154 Q68,144 50,134 Z" fill="#facc15" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <ellipse cx="42" cy="91" rx="7" ry="5" fill="#fde047" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="58" cy="91" rx="7" ry="5" fill="#fde047" stroke="${INK}" stroke-width="2.5"/>
    `;
  } else if (s.outfit === "overalls") {
    body = `
      <rect x="33" y="82" width="34" height="44" rx="10" fill="#ffffff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M33,96 L67,96 L67,124 Q67,130 60,130 L53,130 L53,115 L47,115 L47,130 L40,130 Q33,130 33,124 Z" fill="${s.outfitColor}" stroke="${INK}" stroke-width="3.5"/>
      <line x1="40" y1="82" x2="40" y2="97" stroke="${s.outfitColor}" stroke-width="5"/>
      <line x1="60" y1="82" x2="60" y2="97" stroke="${s.outfitColor}" stroke-width="5"/>
      <rect x="35" y="129" width="12" height="16" rx="6" fill="${INK}"/>
      <rect x="53" y="129" width="12" height="16" rx="6" fill="${INK}"/>
    `;
  } else if (s.outfit === "vet") {
    body = `
      <path d="M31,82 L69,82 L73,130 L27,130 Z" fill="#f8fafc" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M44,82 L50,98 L56,82" fill="${s.outfitColor}" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="50" cy="108" r="4" fill="#38bdf8"/>
      <rect x="36" y="130" width="11" height="15" rx="5" fill="${INK}"/>
      <rect x="53" y="130" width="11" height="15" rx="5" fill="${INK}"/>
    `;
  } else {
    // Cute flared dress
    body = `
      <path d="M35,82 L65,82 L76,128 Q50,135 24,128 Z" fill="${s.outfitColor}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="50" cy="96" r="5" fill="#fef08a" stroke="${INK}" stroke-width="2"/>
      <rect x="37" y="129" width="10" height="16" rx="5" fill="${s.skin}" stroke="${INK}" stroke-width="3"/>
      <rect x="53" y="129" width="10" height="16" rx="5" fill="${s.skin}" stroke="${INK}" stroke-width="3"/>
    `;
  }

  // Face expression
  let eyes = `<circle cx="38" cy="54" r="4.2" fill="${INK}"/><circle cx="62" cy="54" r="4.2" fill="${INK}"/><circle cx="39.5" cy="52.5" r="1.4" fill="#fff"/><circle cx="63.5" cy="52.5" r="1.4" fill="#fff"/>`;
  let mouth = `<path d="M44,64 Q50,70 56,64" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
  if (s.mood === "sleepy") {
    eyes = `<path d="M33,55 Q38,59 43,55" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M57,55 Q62,59 67,55" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
    mouth = `<circle cx="50" cy="65" r="3.5" fill="#fb7185" stroke="${INK}" stroke-width="2.2"/>`;
  } else if (s.mood === "yum" || s.mood === "love") {
    eyes = `<path d="M33,55 Q38,49 43,55" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M57,55 Q62,49 67,55" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
    mouth = `<path d="M42,62 Q50,74 58,62 Z" fill="#fb7185" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`;
  } else if (s.mood === "surprised") {
    mouth = `<ellipse cx="50" cy="66" rx="5.5" ry="6.5" fill="#fb7185" stroke="${INK}" stroke-width="2.8"/>`;
  }

  // Built-in accessory
  let acc = "";
  if (s.acc === "ribbon") {
    acc = `<g transform="translate(24,25) rotate(-18)"><ellipse cx="-7" cy="0" rx="8" ry="6" fill="#fb7185" stroke="${INK}" stroke-width="2.8"/><ellipse cx="7" cy="0" rx="8" ry="6" fill="#fb7185" stroke="${INK}" stroke-width="2.8"/><circle cx="0" cy="0" r="4" fill="#fde047" stroke="${INK}" stroke-width="2.5"/></g>`;
  } else if (s.acc === "headband") {
    acc = `<path d="M24,36 Q50,15 76,36" fill="none" stroke="#f9a8d4" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="24" r="6" fill="#fde047" stroke="${INK}" stroke-width="2.5"/>`;
  } else if (s.acc === "glasses") {
    acc = `<circle cx="38" cy="54" r="9.5" fill="rgba(255,255,255,0.28)" stroke="${INK}" stroke-width="3"/><circle cx="62" cy="54" r="9.5" fill="rgba(255,255,255,0.28)" stroke="${INK}" stroke-width="3"/><line x1="47.5" y1="54" x2="52.5" y2="54" stroke="${INK}" stroke-width="3"/>`;
  } else if (s.acc === "shades") {
    acc = `<rect x="27" y="47" width="21" height="13" rx="6" fill="#1e293b" stroke="#fff" stroke-width="2.5"/><rect x="52" y="47" width="21" height="13" rx="6" fill="#1e293b" stroke="#fff" stroke-width="2.5"/><line x1="48" y1="53" x2="52" y2="53" stroke="#fff" stroke-width="2.5"/>`;
  }

  return `
    <svg viewBox="0 0 100 158" class="human-svg" aria-hidden="true">
      ${hairBack}
      <!-- Arms -->
      <path d="M33,88 Q18,100 22,114" fill="none" stroke="${s.skin}" stroke-width="11" stroke-linecap="round"/>
      <path d="M33,88 Q18,100 22,114" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M67,88 Q82,100 78,114" fill="none" stroke="${s.skin}" stroke-width="11" stroke-linecap="round"/>
      <path d="M67,88 Q82,100 78,114" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      ${body}
      <!-- Head -->
      <circle cx="50" cy="52" r="29" fill="${s.skin}" stroke="${INK}" stroke-width="3.8"/>
      <!-- Rosy cheeks -->
      <ellipse cx="30" cy="61" rx="5.5" ry="3.4" fill="#fb7185" opacity="0.45"/>
      <ellipse cx="70" cy="61" rx="5.5" ry="3.4" fill="#fb7185" opacity="0.45"/>
      ${eyes}
      ${mouth}
      ${hairFront}
      ${acc}
    </svg>
  `;
}

// ============================================================================
// 🏠 4대 룸 배경 & 인터랙티브 핫스팟 HTML 생성기
// ============================================================================
export function renderRoomBackdrop(roomId, state) {
  if (roomId === "house") {
    const night = !!state.houseNight;
    const fridgeOpen = !!state.fridgeOpen;
    const wallArt = state.wallArtSvg
      ? `<div class="wall-art-svg">${state.wallArtSvg}</div>`
      : `<div class="wall-art-empty">🎨✨</div>`;

    return `
      <div class="room-bg room-house ${night ? "is-night" : ""}">
        <svg viewBox="0 0 1200 680" preserveAspectRatio="none" class="bg-svg">
          <!-- Cozy pastel wall + wooden wainscoting + floor -->
          <rect width="1200" height="430" fill="${night ? "#312e81" : "#fef3c7"}"/>
          <rect y="365" width="1200" height="65" fill="${night ? "#4338ca" : "#fde68a"}" stroke="${INK}" stroke-width="4"/>
          <rect y="430" width="1200" height="250" fill="${night ? "#475569" : "#f5d0a9"}" stroke="${INK}" stroke-width="4"/>
          <!-- Wood floor planks -->
          <line x1="0" y1="495" x2="1200" y2="495" stroke="${INK}" stroke-width="2" opacity="0.18"/>
          <line x1="0" y1="560" x2="1200" y2="560" stroke="${INK}" stroke-width="2" opacity="0.18"/>
          <line x1="0" y1="625" x2="1200" y2="625" stroke="${INK}" stroke-width="2" opacity="0.18"/>
          <!-- Window showing Day Sky or Night Moon & Stars -->
          <rect x="465" y="62" width="210" height="165" rx="22" fill="${night ? "#0f172a" : "#7dd3fc"}" stroke="#fff" stroke-width="10"/>
          <rect x="465" y="62" width="210" height="165" rx="22" fill="none" stroke="${INK}" stroke-width="5"/>
          ${night
            ? `<circle cx="520" cy="112" r="24" fill="#fde047"/><circle cx="530" cy="107" r="20" fill="#0f172a"/><circle cx="595" cy="105" r="5" fill="#fff"/><circle cx="630" cy="145" r="4" fill="#fde047"/><circle cx="555" cy="175" r="4" fill="#fff"/>`
            : `<circle cx="620" cy="108" r="24" fill="#fde047"/><ellipse cx="525" cy="140" rx="34" ry="18" fill="#fff"/><ellipse cx="550" cy="134" rx="24" ry="15" fill="#fff"/>`
          }
          <line x1="570" y1="62" x2="570" y2="227" stroke="${INK}" stroke-width="4"/>
          <line x1="465" y1="145" x2="675" y2="145" stroke="${INK}" stroke-width="4"/>
          <!-- Kitchen counter under fridge -->
          <rect x="215" y="340" width="205" height="105" rx="14" fill="#fb7185" stroke="${INK}" stroke-width="5"/>
          <rect x="210" y="330" width="215" height="22" rx="8" fill="#fff" stroke="${INK}" stroke-width="4"/>
          <!-- Rug -->
          <ellipse cx="640" cy="545" rx="235" ry="62" fill="#f9a8d4" stroke="${INK}" stroke-width="4" opacity="0.85"/>
          <ellipse cx="640" cy="545" rx="195" ry="44" fill="#fbcfe8" stroke="#fff" stroke-width="3"/>
        </svg>

        <!-- Interactive Fridge -->
        <button type="button" class="furniture fn-fridge ${fridgeOpen ? "open" : ""}" data-action="fridge" title="냉장고">
          <div class="fridge-body">
            <div class="fridge-top">❄️</div>
            <div class="fridge-handle"></div>
            <div class="fridge-shelf">${fridgeOpen ? "🍩🍓🥛🍰" : "🧊"}</div>
          </div>
        </button>

        <!-- Interactive Light Switch / Lamp -->
        <button type="button" class="furniture fn-lamp" data-action="lamp" title="전등">
          <span class="lamp-bulb">${night ? "🌙" : "💡"}</span>
        </button>

        <!-- Wall Art Frame (Shows her LIVE Magic Easel Painting!) -->
        <button type="button" class="furniture fn-wallframe" data-action="open-easel" title="내 그림 액자">
          ${wallArt}
        </button>

        <!-- 🎨 Interactive Magic Coloring Easel -->
        <button type="button" class="furniture fn-easel" data-action="open-easel" title="색칠놀이 이젤">
          <div class="easel-board">🎨<small>색칠</small></div>
        </button>

        <!-- 📝 Interactive Rainbow Chalkboard -->
        <button type="button" class="furniture fn-board" data-action="open-board" title="글자 칠판">
          <div class="board-face">ㄱㄴㄷ<br>123</div>
        </button>

        <!-- Drop Zone: Cozy Bed (drop character -> Sleep Zzz!) -->
        <div class="furniture fn-bed drop-zone" data-zone="bed">
          <div class="bed-pillow"></div>
          <div class="bed-blanket">⭐ 🌙 ⭐</div>
        </div>

        <!-- Drop Zone: Bubble Bathtub (drop character -> Bubbles!) -->
        <div class="furniture fn-tub drop-zone" data-zone="tub">
          <div class="tub-water">🫧 🫧 🫧</div>
          <div class="tub-rim">🛁</div>
        </div>

        <!-- Interactive Toilet (Tap -> Hilarious Flush!) -->
        <button type="button" class="furniture fn-toilet" data-action="toilet" title="변기">
          🚽
        </button>
      </div>
    `;
  }

  if (roomId === "aquarium") {
    return `
      <div class="room-bg room-aquarium">
        <svg viewBox="0 0 1200 680" preserveAspectRatio="none" class="bg-svg">
          <!-- Aqua Vet Hospital walls & checkered mint floor (Screenshot 2 inspired!) -->
          <rect width="1200" height="410" fill="#67e8f9"/>
          <rect y="410" width="1200" height="270" fill="#a5f3fc" stroke="${INK}" stroke-width="4"/>
          <!-- Checkered tiles -->
          <g fill="#22d3ee" opacity="0.35">
            <rect x="0" y="410" width="150" height="90"/><rect x="300" y="410" width="150" height="90"/><rect x="600" y="410" width="150" height="90"/><rect x="900" y="410" width="150" height="90"/>
            <rect x="150" y="500" width="150" height="90"/><rect x="450" y="500" width="150" height="90"/><rect x="750" y="500" width="150" height="90"/><rect x="1050" y="500" width="150" height="90"/>
          </g>
          <!-- Giant Glass Aquarium Tank Window (Left) -->
          <rect x="36" y="46" width="380" height="310" rx="26" fill="#0284c7" stroke="#1e3a8a" stroke-width="10"/>
          <rect x="52" y="62" width="348" height="278" rx="18" fill="#38bdf8"/>
          <path d="M52,270 Q150,245 250,275 T400,265 L400,340 L52,340 Z" fill="#0ea5e9"/>
          <!-- Underwater plants & bubbles -->
          <path d="M90,340 Q80,295 96,260" fill="none" stroke="#10b981" stroke-width="12" stroke-linecap="round"/>
          <path d="M350,340 Q365,295 348,255" fill="none" stroke="#10b981" stroke-width="12" stroke-linecap="round"/>
          <circle cx="130" cy="140" r="10" fill="#e0f2fe" opacity="0.7"/>
          <circle cx="310" cy="120" r="14" fill="#e0f2fe" opacity="0.7"/>
          <circle cx="240" cy="100" r="8" fill="#e0f2fe" opacity="0.7"/>
          <!-- Medical Supply Shelves (Center-Right) -->
          <rect x="480" y="68" width="420" height="220" rx="18" fill="#0369a1" stroke="${INK}" stroke-width="5"/>
          <rect x="498" y="138" width="384" height="14" rx="6" fill="#7dd3fc" stroke="${INK}" stroke-width="3"/>
          <rect x="498" y="218" width="384" height="14" rx="6" fill="#7dd3fc" stroke="${INK}" stroke-width="3"/>
          <!-- X-ray fish screens on top shelf -->
          <rect x="515" y="82" width="105" height="50" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="3"/>
          <text x="567" y="116" text-anchor="middle" font-size="28">🐟</text>
          <rect x="635" y="82" width="105" height="50" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="3"/>
          <text x="687" y="116" text-anchor="middle" font-size="28">🐬</text>
          <!-- First Aid Kit -->
          <rect x="765" y="86" width="95" height="46" rx="10" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
          <rect x="807" y="95" width="11" height="28" fill="#ef4444"/>
          <rect x="798" y="104" width="29" height="11" fill="#ef4444"/>
        </svg>

        <!-- Interactive Swimming Seal in Aquarium Tank -->
        <button type="button" class="furniture fn-tank-seal" data-action="say-seal">🦭</button>
        <button type="button" class="furniture fn-tank-fish" data-action="say-fish">🐠</button>
        <button type="button" class="furniture fn-tank-whale" data-action="say-whale">🐳</button>

        <!-- Drop Zone: Vet Exam Bed (Patient sits here waiting for care!) -->
        <div class="furniture fn-vetbed drop-zone" data-zone="vetbed">
          <div class="vet-patient-stage" id="vet-patient-stage"></div>
          <div class="vetbed-mat">🏥</div>
        </div>

        <!-- Drop Zone: Octopus Splash Pool (Screenshot 2 right pool!) -->
        <div class="furniture fn-pool drop-zone" data-zone="pool">
          <div class="pool-water">🌊 🫧 🌊</div>
        </div>
      </div>
    `;
  }

  if (roomId === "bakery") {
    return `
      <div class="room-bg room-bakery">
        <svg viewBox="0 0 1200 680" preserveAspectRatio="none" class="bg-svg">
          <!-- Warm Pink-Cream Bakery Wall & Floor -->
          <rect width="1200" height="420" fill="#ffe4e6"/>
          <!-- Awning stripes at top -->
          <g>
            ${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 100}" y="0" width="100" height="64" fill="${i % 2 === 0 ? "#fb7185" : "#fff1f2"}" stroke="${INK}" stroke-width="3"/>`).join("")}
          </g>
          <rect y="420" width="1200" height="260" fill="#fef08a" stroke="${INK}" stroke-width="4"/>
          <!-- Big Donut Display Case -->
          <rect x="85" y="245" width="620" height="190" rx="22" fill="#fff" stroke="${INK}" stroke-width="5"/>
          <rect x="102" y="262" width="586" height="130" rx="14" fill="#e0f2fe" stroke="${INK}" stroke-width="4"/>
          <line x1="102" y1="330" x2="688" y2="330" stroke="${INK}" stroke-width="4"/>
          <rect x="85" y="395" width="620" height="45" rx="12" fill="#f472b6" stroke="${INK}" stroke-width="5"/>
          <!-- Right Cafe Counter -->
          <rect x="755" y="295" width="380" height="145" rx="20" fill="#fb923c" stroke="${INK}" stroke-width="5"/>
          <rect x="745" y="282" width="400" height="26" rx="10" fill="#fffbeb" stroke="${INK}" stroke-width="4"/>
          <!-- Bakery Sign -->
          <rect x="235" y="88" width="340" height="82" rx="24" fill="#fffbeb" stroke="#fb7185" stroke-width="6"/>
          <text x="405" y="142" text-anchor="middle" font-size="34" font-weight="900" fill="#e11d48">🍩 DONUT CAFE</text>
        </svg>

        <!-- Counting Learning Order Bubble & Serving Tray! -->
        <div class="furniture fn-order-bubble" id="bakery-order-bubble" data-action="repeat-order"></div>
        <div class="furniture fn-tray drop-zone" data-zone="tray">
          <div class="tray-items" id="bakery-tray-items"></div>
          <div class="tray-label">🍽️</div>
        </div>

        <!-- Interactive Fruit Blender (Drop fruit -> Smoothie!) -->
        <div class="furniture fn-blender drop-zone" data-zone="blender" data-action="blender">
          <div class="blender-jar">🥤</div>
        </div>

        <!-- Interactive Cash Register (Tap -> Cha-ching!) -->
        <button type="button" class="furniture fn-register" data-action="register" title="계산대">
          🏧<small>딩동!</small>
        </button>
      </div>
    `;
  }

  // Salon & Dress-Up Boutique
  return `
    <div class="room-bg room-salon">
      <svg viewBox="0 0 1200 680" preserveAspectRatio="none" class="bg-svg">
        <rect width="1200" height="425" fill="#f3e8ff"/>
        <rect y="425" width="1200" height="255" fill="#fbcfe8" stroke="${INK}" stroke-width="4"/>
        <!-- Sparkle wallpaper dots -->
        <g fill="#d8b4fe" opacity="0.55">
          <circle cx="120" cy="110" r="12"/><circle cx="320" cy="140" r="9"/><circle cx="940" cy="110" r="14"/><circle cx="1090" cy="175" r="10"/>
        </g>
        <!-- Left Hat & Costume Shelf -->
        <rect x="75" y="215" width="380" height="215" rx="20" fill="#fff" stroke="${INK}" stroke-width="5"/>
        <rect x="92" y="310" width="346" height="14" rx="6" fill="#f472b6" stroke="${INK}" stroke-width="3"/>
        <rect x="92" y="395" width="346" height="14" rx="6" fill="#f472b6" stroke="${INK}" stroke-width="3"/>
        <!-- Big Glowing Hollywood Vanity Mirror -->
        <rect x="520" y="75" width="320" height="250" rx="28" fill="#fef08a" stroke="${INK}" stroke-width="6"/>
        <rect x="546" y="100" width="268" height="200" rx="18" fill="#e0f2fe" stroke="${INK}" stroke-width="4"/>
        <line x1="578" y1="120" x2="625" y2="175" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.65"/>
        <!-- Vanity Desk -->
        <rect x="495" y="325" width="370" height="105" rx="18" fill="#f472b6" stroke="${INK}" stroke-width="5"/>
      </svg>

      <!-- Salon Swivel Chair (Drop character -> Glam sparkle!) -->
      <div class="furniture fn-chair drop-zone" data-zone="chair">💺</div>

      <!-- Interactive Hair Dryer -->
      <button type="button" class="furniture fn-dryer" data-action="dryer" title="드라이기">
        💨<small>슝~</small>
      </button>

      <!-- 🎨 Character Customizer Booth Button -->
      <button type="button" class="furniture fn-customizer" data-action="open-customizer" title="캐릭터 꾸미기">
        ✨👗<br><small>꾸미기</small>
      </button>
    </div>
  `;
}
