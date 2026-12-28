// ============================================================================
// 🎨 토카 보카 V2 커스텀 일러스트 SVG 렌더러
// - 📸 실제 아기 얼굴 사진 인형 (`facePhoto` 원형 클리핑 + 전신 의상 실시간 갈아입기!)
// - 🏠 3칸 광폭 꿈의 아파트 (2400x680: 거실·그림방 | 마법 주방·요리냄비 | 침실·드레스옷장·샤워욕실)
// - 🛋️ 가구 꾸미기 12종 커스텀 SVG 일러스트 (이모지 덩어리 탈출!)
// ============================================================================

const INK = "#2b2d42";

let _clipSeq = 0;

export function renderHumanSvg(style = {}, moodOverride = null) {
  const s = {
    skin: style.skin || "#ffd8be",
    hairStyle: style.hairStyle || "pigtails",
    hairColor: style.hairColor || "#6d4c41",
    outfit: style.outfit || "dress",
    outfitColor: style.outfitColor || "#f472b6",
    acc: style.acc || "none",
    mood: moodOverride || style.mood || "happy",
    facePhoto: style.facePhoto || null,
  };

  let hairBack = "";
  if (s.hairStyle === "pigtails") {
    hairBack = `<circle cx="17" cy="48" r="14" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5"/><circle cx="83" cy="48" r="14" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5"/>`;
  } else if (s.hairStyle === "long") {
    hairBack = `<path d="M18,45 Q12,78 24,95 L76,95 Q88,78 82,45 Z" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5"/>`;
  } else if (s.hairStyle === "bun") {
    hairBack = `<path d="M35,19 Q50,2 65,19 Q60,30 40,30 Z" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5"/>`;
  }

  let hairFront = "";
  if (!s.facePhoto) {
    if (s.hairStyle === "spiky") {
      hairFront = `<path d="M22,42 Q26,18 42,20 L48,12 L55,20 L65,14 L70,24 Q80,26 78,42 Q66,30 50,31 Q34,30 22,42 Z" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
    } else if (s.hairStyle === "bun") {
      hairFront = `<path d="M22,44 Q24,20 50,20 Q76,20 78,44 Q64,33 50,33 Q36,33 22,44 Z" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5"/>`;
    } else {
      hairFront = `<path d="M21,46 Q22,19 50,19 Q78,19 79,46 Q65,33 50,34 Q35,33 21,46 Z" fill="${s.hairColor}" stroke="${INK}" stroke-width="3.5"/>`;
    }
  }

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
    body = `
      <path d="M35,82 L65,82 L76,128 Q50,135 24,128 Z" fill="${s.outfitColor}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="50" cy="96" r="5" fill="#fef08a" stroke="${INK}" stroke-width="2"/>
      <rect x="37" y="129" width="10" height="16" rx="5" fill="${s.skin}" stroke="${INK}" stroke-width="3"/>
      <rect x="53" y="129" width="10" height="16" rx="5" fill="${s.skin}" stroke="${INK}" stroke-width="3"/>
    `;
  }

  let headMarkup = "";
  if (s.facePhoto) {
    _clipSeq += 1;
    const cid = `fclip_${_clipSeq}`;
    headMarkup = `
      <defs><clipPath id="${cid}"><circle cx="50" cy="51" r="29"/></clipPath></defs>
      <circle cx="50" cy="51" r="31" fill="#fef08a" stroke="${INK}" stroke-width="4"/>
      <image href="${s.facePhoto}" x="21" y="22" width="58" height="58" preserveAspectRatio="xMidYMid slice" clip-path="url(#${cid})"/>
      <circle cx="50" cy="51" r="29" fill="none" stroke="${INK}" stroke-width="3.6"/>
    `;
  } else {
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
    headMarkup = `
      <circle cx="50" cy="52" r="29" fill="${s.skin}" stroke="${INK}" stroke-width="3.8"/>
      <ellipse cx="30" cy="61" rx="5.5" ry="3.4" fill="#fb7185" opacity="0.45"/>
      <ellipse cx="70" cy="61" rx="5.5" ry="3.4" fill="#fb7185" opacity="0.45"/>
      ${eyes}${mouth}
    `;
  }

  let acc = "";
  if (s.acc === "ribbon") {
    acc = `<g transform="translate(26,23) rotate(-18)"><ellipse cx="-7" cy="0" rx="8" ry="6" fill="#fb7185" stroke="${INK}" stroke-width="2.8"/><ellipse cx="7" cy="0" rx="8" ry="6" fill="#fb7185" stroke="${INK}" stroke-width="2.8"/><circle cx="0" cy="0" r="4" fill="#fde047" stroke="${INK}" stroke-width="2.5"/></g>`;
  } else if (s.acc === "headband") {
    acc = `<path d="M24,35 Q50,14 76,35" fill="none" stroke="#f9a8d4" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="23" r="6" fill="#fde047" stroke="${INK}" stroke-width="2.5"/>`;
  } else if (s.acc === "glasses" && !s.facePhoto) {
    acc = `<circle cx="38" cy="54" r="9.5" fill="rgba(255,255,255,0.28)" stroke="${INK}" stroke-width="3"/><circle cx="62" cy="54" r="9.5" fill="rgba(255,255,255,0.28)" stroke="${INK}" stroke-width="3"/><line x1="47.5" y1="54" x2="52.5" y2="54" stroke="${INK}" stroke-width="3"/>`;
  } else if (s.acc === "shades" && !s.facePhoto) {
    acc = `<rect x="27" y="47" width="21" height="13" rx="6" fill="#1e293b" stroke="#fff" stroke-width="2.5"/><rect x="52" y="47" width="21" height="13" rx="6" fill="#1e293b" stroke="#fff" stroke-width="2.5"/><line x1="48" y1="53" x2="52" y2="53" stroke="#fff" stroke-width="2.5"/>`;
  }

  return `
    <svg viewBox="0 0 100 158" class="human-svg" aria-hidden="true">
      ${hairBack}
      <path d="M33,88 Q18,100 22,114" fill="none" stroke="${s.skin}" stroke-width="11" stroke-linecap="round"/>
      <path d="M33,88 Q18,100 22,114" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M67,88 Q82,100 78,114" fill="none" stroke="${s.skin}" stroke-width="11" stroke-linecap="round"/>
      <path d="M67,88 Q82,100 78,114" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      ${body}
      ${headMarkup}
      ${hairFront}
      ${acc}
    </svg>
  `;
}

// ============================================================================
// 🛋️ 가구 꾸미기 12종 커스텀 일러스트 SVG! (토카 보카 홈 디자이너 스타일!)
// ============================================================================
export function renderFurnitureSvg(fid) {
  switch (fid) {
    case "f_sofa":
      return `<svg viewBox="0 0 150 90"><rect x="14" y="24" width="122" height="44" rx="22" fill="#f9a8d4" stroke="${INK}" stroke-width="4.5"/><rect x="6" y="42" width="26" height="36" rx="13" fill="#f472b6" stroke="${INK}" stroke-width="4.5"/><rect x="118" y="42" width="26" height="36" rx="13" fill="#f472b6" stroke="${INK}" stroke-width="4.5"/><rect x="26" y="50" width="98" height="28" rx="12" fill="#fbcfe8" stroke="${INK}" stroke-width="4"/><circle cx="52" cy="40" r="10" fill="#fef08a" stroke="${INK}" stroke-width="3"/><circle cx="98" cy="40" r="10" fill="#bae6fd" stroke="${INK}" stroke-width="3"/></svg>`;
    case "f_bunk":
      return `<svg viewBox="0 0 165 120"><rect x="10" y="10" width="12" height="104" rx="5" fill="#fb923c" stroke="${INK}" stroke-width="4"/><rect x="143" y="10" width="12" height="104" rx="5" fill="#fb923c" stroke="${INK}" stroke-width="4"/><rect x="18" y="28" width="129" height="22" rx="8" fill="#f472b6" stroke="${INK}" stroke-width="4"/><rect x="18" y="76" width="129" height="24" rx="8" fill="#38bdf8" stroke="${INK}" stroke-width="4"/><rect x="26" y="16" width="32" height="14" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="26" y="64" width="32" height="14" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/><line x1="115" y1="30" x2="115" y2="110" stroke="${INK}" stroke-width="4"/><line x1="132" y1="30" x2="132" y2="110" stroke="${INK}" stroke-width="4"/><line x1="115" y1="54" x2="132" y2="54" stroke="${INK}" stroke-width="4"/><line x1="115" y1="74" x2="132" y2="74" stroke="${INK}" stroke-width="4"/></svg>`;
    case "f_crib":
      return `<svg viewBox="0 0 118 94"><rect x="10" y="24" width="98" height="54" rx="14" fill="#fef08a" stroke="${INK}" stroke-width="4"/><rect x="18" y="34" width="82" height="34" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/><line x1="38" y1="34" x2="38" y2="68" stroke="${INK}" stroke-width="3.5"/><line x1="59" y1="34" x2="59" y2="68" stroke="${INK}" stroke-width="3.5"/><line x1="80" y1="34" x2="80" y2="68" stroke="${INK}" stroke-width="3.5"/><path d="M18,84 Q59,96 100,84" fill="none" stroke="#f472b6" stroke-width="6" stroke-linecap="round"/><circle cx="59" cy="14" r="8" fill="#f472b6" stroke="${INK}" stroke-width="3"/></svg>`;
    case "f_cattree":
      return `<svg viewBox="0 0 110 132"><rect x="14" y="112" width="82" height="14" rx="7" fill="#d97706" stroke="${INK}" stroke-width="4"/><rect x="46" y="40" width="18" height="74" fill="#fde68a" stroke="${INK}" stroke-width="4"/><rect x="20" y="22" width="70" height="44" rx="14" fill="#f472b6" stroke="${INK}" stroke-width="4"/><circle cx="55" cy="46" r="14" fill="${INK}"/><polygon points="28,22 36,8 46,22" fill="#f472b6" stroke="${INK}" stroke-width="3.5"/><polygon points="64,22 74,8 82,22" fill="#f472b6" stroke="${INK}" stroke-width="3.5"/></svg>`;
    case "f_table":
      return `<svg viewBox="0 0 145 86"><rect x="12" y="26" width="121" height="18" rx="9" fill="#fbcfe8" stroke="${INK}" stroke-width="4"/><rect x="24" y="44" width="14" height="36" rx="5" fill="#fb7185" stroke="${INK}" stroke-width="4"/><rect x="107" y="44" width="14" height="36" rx="5" fill="#fb7185" stroke="${INK}" stroke-width="4"/><text x="72" y="24" text-anchor="middle" font-size="26">🎂</text></svg>`;
    case "f_plant":
      return `<svg viewBox="0 0 84 102"><path d="M22,64 L62,64 L56,96 L28,96 Z" fill="#fb923c" stroke="${INK}" stroke-width="4"/><ellipse cx="42" cy="44" rx="22" ry="18" fill="#22c55e" stroke="${INK}" stroke-width="4"/><ellipse cx="24" cy="52" rx="14" ry="10" fill="#4ade80" stroke="${INK}" stroke-width="3.5"/><ellipse cx="60" cy="52" rx="14" ry="10" fill="#4ade80" stroke="${INK}" stroke-width="3.5"/><circle cx="42" cy="24" r="9" fill="#f472b6" stroke="${INK}" stroke-width="3"/></svg>`;
    case "f_lights":
      return `<svg viewBox="0 0 160 58"><path d="M8,16 Q80,46 152,16" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="30" cy="26" r="10" fill="#fde047" stroke="${INK}" stroke-width="3"/><circle cx="62" cy="34" r="10" fill="#f472b6" stroke="${INK}" stroke-width="3"/><circle cx="98" cy="34" r="10" fill="#38bdf8" stroke="${INK}" stroke-width="3"/><circle cx="130" cy="26" r="10" fill="#4ade80" stroke="${INK}" stroke-width="3"/></svg>`;
    case "f_rug":
      return `<svg viewBox="0 0 165 68"><ellipse cx="82" cy="34" rx="76" ry="28" fill="#fb7185" stroke="${INK}" stroke-width="4"/><ellipse cx="82" cy="34" rx="56" ry="20" fill="#facc15" stroke="#fff" stroke-width="3"/><ellipse cx="82" cy="34" rx="34" ry="12" fill="#38bdf8" stroke="#fff" stroke-width="3"/></svg>`;
    case "f_fishbowl":
      return `<svg viewBox="0 0 100 92"><circle cx="50" cy="48" r="36" fill="#7dd3fc" stroke="${INK}" stroke-width="4.5"/><rect x="30" y="78" width="40" height="10" rx="5" fill="#fb923c" stroke="${INK}" stroke-width="3.5"/><text x="50" y="57" text-anchor="middle" font-size="30">🐠</text></svg>`;
    case "f_plush":
      return `<svg viewBox="0 0 92 105"><circle cx="24" cy="24" r="12" fill="#d97706" stroke="${INK}" stroke-width="3.5"/><circle cx="68" cy="24" r="12" fill="#d97706" stroke="${INK}" stroke-width="3.5"/><circle cx="46" cy="42" r="24" fill="#f59e0b" stroke="${INK}" stroke-width="4"/><ellipse cx="46" cy="78" rx="22" ry="20" fill="#f59e0b" stroke="${INK}" stroke-width="4"/><ellipse cx="46" cy="48" rx="10" ry="7" fill="#fef3c7"/><circle cx="38" cy="38" r="3.5" fill="${INK}"/><circle cx="54" cy="38" r="3.5" fill="${INK}"/></svg>`;
    case "f_piano":
      return `<svg viewBox="0 0 135 98"><rect x="12" y="16" width="111" height="58" rx="14" fill="#f472b6" stroke="${INK}" stroke-width="4.5"/><rect x="22" y="42" width="91" height="24" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="3"/><rect x="34" y="42" width="9" height="14" fill="${INK}"/><rect x="52" y="42" width="9" height="14" fill="${INK}"/><rect x="76" y="42" width="9" height="14" fill="${INK}"/><rect x="94" y="42" width="9" height="14" fill="${INK}"/><rect x="22" y="74" width="12" height="18" rx="4" fill="${INK}"/><rect x="101" y="74" width="12" height="18" rx="4" fill="${INK}"/></svg>`;
    default:
      return `<svg viewBox="0 0 110 96"><path d="M14,76 Q55,96 96,76" fill="none" stroke="#fb923c" stroke-width="7" stroke-linecap="round"/><ellipse cx="55" cy="54" rx="28" ry="18" fill="#fef08a" stroke="${INK}" stroke-width="4"/><circle cx="32" cy="34" r="14" fill="#fef08a" stroke="${INK}" stroke-width="4"/><circle cx="28" cy="32" r="3" fill="${INK}"/></svg>`;
  }
}

// ============================================================================
// 🏠 4대 룸 배경 (house = 2400px 3칸 광폭 꿈의 아파트!)
// ============================================================================
export function renderRoomBackdrop(roomId, state, uiText = null) {
  const t = uiText || {
    easelMini: "색칠", potHint: "재료 2개!", recipeBtn: "레시피",
    regMini: "딩동!", dryerMini: "슝~", customMini: "꾸미기",
    tvCh: ["📺 OFF", "꼬룡이 TV!", "바다 여행", "댄스 파티!"],
  };
  if (roomId === "house") {
    const night = !!state.houseNight;
    const fridgeOpen = !!state.fridgeOpen;
    const showerOn = !!state.showerOn;
    const tvCh = state.tvChannel || 0;
    const plantStage = state.plantStage || 0;
    const potItems = state.potIngredients || [];
    const wallArt = state.wallArtSvg
      ? `<div class="wall-art-svg">${state.wallArtSvg}</div>`
      : `<div class="wall-art-empty">🎨✨</div>`;

    const tvScreens = [
      `<div class="tv-off">${t.tvCh[0]}</div>`,
      `<div class="tv-ch1"><img src="assets/kkoryong.png" class="tv-kko" /><span>${t.tvCh[1]}</span></div>`,
      `<div class="tv-ch2">🐳🐠🐙<br><small>${t.tvCh[2]}</small></div>`,
      `<div class="tv-ch3">💃🕺🎵<br><small>${t.tvCh[3]}</small></div>`,
    ];
    const plantFaces = ["🌱", "🌿", "🌸🌺", "🌟🍓🌺"];

    return `
      <div class="room-bg room-house-wide ${night ? "is-night" : ""}">
        <svg viewBox="0 0 2400 680" preserveAspectRatio="none" class="bg-svg">
          <!-- ZONE 1 (0..800): Cozy Pastel Living & Art Studio -->
          <rect x="0" y="0" width="800" height="430" fill="${night ? "#312e81" : "#fef3c7"}"/>
          <rect x="0" y="365" width="800" height="65" fill="${night ? "#4338ca" : "#fde68a"}" stroke="${INK}" stroke-width="4"/>
          <rect x="0" y="430" width="800" height="250" fill="${night ? "#475569" : "#f5d0a9"}" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="420" cy="560" rx="220" ry="60" fill="#f9a8d4" stroke="${INK}" stroke-width="4" opacity="0.85"/>

          <!-- Divider wall 1 -->
          <rect x="794" y="0" width="12" height="680" fill="${INK}"/>

          <!-- ZONE 2 (800..1600): Magic Recipe Kitchen & Dining -->
          <rect x="806" y="0" width="794" height="430" fill="${night ? "#1e293b" : "#ffe4e6"}"/>
          <rect x="806" y="430" width="794" height="250" fill="${night ? "#334155" : "#fef9c3"}" stroke="${INK}" stroke-width="4"/>
          <!-- Long kitchen counter -->
          <rect x="955" y="330" width="585" height="110" rx="18" fill="#fb7185" stroke="${INK}" stroke-width="5"/>
          <rect x="945" y="318" width="605" height="24" rx="9" fill="#ffffff" stroke="${INK}" stroke-width="4"/>

          <!-- Divider wall 2 -->
          <rect x="1594" y="0" width="12" height="680" fill="${INK}"/>

          <!-- ZONE 3 (1600..2400): Bedroom, Dress Closet & Spa Bathroom -->
          <rect x="1606" y="0" width="794" height="430" fill="${night ? "#3b0764" : "#e0f2fe"}"/>
          <rect x="1606" y="430" width="794" height="250" fill="${night ? "#1e293b" : "#bae6fd"}" stroke="${INK}" stroke-width="4"/>
          <!-- Dress Closet cabinet -->
          <rect x="1635" y="215" width="160" height="218" rx="18" fill="#f472b6" stroke="${INK}" stroke-width="5"/>
          <rect x="1650" y="232" width="130" height="184" rx="10" fill="#fdf2f8" stroke="${INK}" stroke-width="3.5"/>
          <line x1="1655" y1="275" x2="1775" y2="275" stroke="${INK}" stroke-width="4"/>
          <line x1="1655" y1="348" x2="1775" y2="348" stroke="${INK}" stroke-width="4"/>

          <!-- Sky Window (Living Room) -->
          <rect x="270" y="68" width="190" height="150" rx="20" fill="${night ? "#0f172a" : "#7dd3fc"}" stroke="#fff" stroke-width="9"/>
          <rect x="270" y="68" width="190" height="150" rx="20" fill="none" stroke="${INK}" stroke-width="5"/>
          ${night
            ? `<circle cx="325" cy="118" r="22" fill="#fde047"/><circle cx="335" cy="113" r="18" fill="#0f172a"/><circle cx="405" cy="110" r="5" fill="#fff"/><circle cx="425" cy="155" r="4" fill="#fde047"/>`
            : `<circle cx="412" cy="110" r="22" fill="#fde047"/><ellipse cx="326" cy="142" rx="30" ry="16" fill="#fff"/><ellipse cx="350" cy="136" rx="22" ry="14" fill="#fff"/>`
          }
          <line x1="365" y1="68" x2="365" y2="218" stroke="${INK}" stroke-width="4"/>
          <line x1="270" y1="143" x2="460" y2="143" stroke="${INK}" stroke-width="4"/>
        </svg>

        <!-- ===== ZONE 1: LIVING & ART STUDIO (0%..33%) ===== -->
        <!-- Magic Flower Pot (Drop watering can 🚿 to grow flowers -> Secret Gift!) -->
        <div class="furniture fn-plant drop-zone" data-zone="plant" data-action="tap-plant">
          <div class="plant-bloom">${plantFaces[Math.min(3, plantStage)]}</div>
          <div class="plant-pot">🪴</div>
        </div>

        <!-- Interactive Wall Art Frame (Live Easel Painting!) -->
        <button type="button" class="furniture fn-w-frame" data-action="open-easel" title="내 그림 액자">${wallArt}</button>

        <!-- Interactive Lamp (Day <-> Night) -->
        <button type="button" class="furniture fn-w-lamp" data-action="lamp">${night ? "🌙" : "💡"}</button>

        <!-- Interactive TV (4 Channels!) -->
        <button type="button" class="furniture fn-w-tv" data-action="tv">${tvScreens[tvCh % tvScreens.length]}</button>

        <!-- Magic Coloring Easel -->
        <button type="button" class="furniture fn-w-easel" data-action="open-easel">
          <div class="easel-board">🎨<small>${t.easelMini}</small></div>
        </button>

        <!-- Rainbow Chalkboard -->
        <button type="button" class="furniture fn-w-board" data-action="open-board">
          <div class="board-face">ㄱㄴㄷ<br>123</div>
        </button>

        <!-- ===== ZONE 2: MAGIC RECIPE KITCHEN (33%..67%) ===== -->
        <!-- Swinging Fridge -->
        <button type="button" class="furniture fn-w-fridge ${fridgeOpen ? "open" : ""}" data-action="fridge">
          <div class="fridge-body">
            <div>❄️</div><div class="fridge-handle"></div><div>${fridgeOpen ? "🍓🍫🥛" : "🧊"}</div>
          </div>
        </button>

        <!-- 🍳 GLOWING SECRET RECIPE COOKING POT (Drop any 2 ingredients -> New Dish!) -->
        <div class="furniture fn-pot drop-zone" data-zone="pot" data-action="open-recipes">
          <div class="pot-slots">${potItems.map((p) => p.emoji).join(" + ") || t.potHint}</div>
          <div class="pot-body">🍳</div>
        </div>

        <!-- 📖 Secret Recipe Book Button -->
        <button type="button" class="furniture fn-recipe-btn" data-action="open-recipes">
          📖<small>${t.recipeBtn} ${(state.foundRecipes || []).length}/8</small>
        </button>

        <!-- ===== ZONE 3: BEDROOM & SPA BATHROOM (67%..100%) ===== -->
        <!-- Princess Bed -->
        <div class="furniture fn-w-bed drop-zone" data-zone="bed">
          <div class="bed-pillow"></div>
          <div class="bed-blanket">⭐ 🌙 ⭐</div>
        </div>

        <!-- 🚿 Interactive Real Water-Stream Shower! -->
        <button type="button" class="furniture fn-w-shower ${showerOn ? "on" : ""}" data-action="shower">
          <div class="shower-head">🚿</div>
          ${showerOn ? `<div class="shower-stream">💧💧💧<br>🫧💧🫧</div>` : ""}
        </button>

        <!-- Bubble Bathtub -->
        <div class="furniture fn-w-tub drop-zone" data-zone="tub">
          <div class="tub-water">🫧 🫧 🫧</div>
          <div class="tub-rim">🛁</div>
        </div>

        <!-- Hilarious Flush Toilet -->
        <button type="button" class="furniture fn-w-toilet" data-action="toilet">🚽</button>
      </div>
    `;
  }

  if (roomId === "aquarium") {
    return `
      <div class="room-bg room-aquarium">
        <svg viewBox="0 0 1200 680" preserveAspectRatio="none" class="bg-svg">
          <rect width="1200" height="410" fill="#67e8f9"/>
          <rect y="410" width="1200" height="270" fill="#a5f3fc" stroke="${INK}" stroke-width="4"/>
          <g fill="#22d3ee" opacity="0.35">
            <rect x="0" y="410" width="150" height="90"/><rect x="300" y="410" width="150" height="90"/><rect x="600" y="410" width="150" height="90"/><rect x="900" y="410" width="150" height="90"/>
            <rect x="150" y="500" width="150" height="90"/><rect x="450" y="500" width="150" height="90"/><rect x="750" y="500" width="150" height="90"/><rect x="1050" y="500" width="150" height="90"/>
          </g>
          <rect x="36" y="46" width="380" height="310" rx="26" fill="#0284c7" stroke="#1e3a8a" stroke-width="10"/>
          <rect x="52" y="62" width="348" height="278" rx="18" fill="#38bdf8"/>
          <path d="M52,270 Q150,245 250,275 T400,265 L400,340 L52,340 Z" fill="#0ea5e9"/>
          <path d="M90,340 Q80,295 96,260" fill="none" stroke="#10b981" stroke-width="12" stroke-linecap="round"/>
          <path d="M350,340 Q365,295 348,255" fill="none" stroke="#10b981" stroke-width="12" stroke-linecap="round"/>
          <circle cx="130" cy="140" r="10" fill="#e0f2fe" opacity="0.7"/>
          <circle cx="310" cy="120" r="14" fill="#e0f2fe" opacity="0.7"/>
          <rect x="480" y="68" width="420" height="220" rx="18" fill="#0369a1" stroke="${INK}" stroke-width="5"/>
          <rect x="498" y="138" width="384" height="14" rx="6" fill="#7dd3fc" stroke="${INK}" stroke-width="3"/>
          <rect x="498" y="218" width="384" height="14" rx="6" fill="#7dd3fc" stroke="${INK}" stroke-width="3"/>
          <rect x="515" y="82" width="105" height="50" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="3"/>
          <text x="567" y="116" text-anchor="middle" font-size="28">🐟</text>
          <rect x="635" y="82" width="105" height="50" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="3"/>
          <text x="687" y="116" text-anchor="middle" font-size="28">🐬</text>
          <rect x="765" y="86" width="95" height="46" rx="10" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
          <rect x="807" y="95" width="11" height="28" fill="#ef4444"/>
          <rect x="798" y="104" width="29" height="11" fill="#ef4444"/>
        </svg>
        <button type="button" class="furniture fn-tank-seal" data-action="say-seal">🦭</button>
        <button type="button" class="furniture fn-tank-fish" data-action="say-fish">🐠</button>
        <button type="button" class="furniture fn-tank-whale" data-action="say-whale">🐳</button>
        <div class="furniture fn-vetbed drop-zone" data-zone="vetbed">
          <div class="vet-patient-stage" id="vet-patient-stage"></div>
          <div class="vetbed-mat">🏥</div>
        </div>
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
          <rect width="1200" height="420" fill="#ffe4e6"/>
          <g>${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 100}" y="0" width="100" height="64" fill="${i % 2 === 0 ? "#fb7185" : "#fff1f2"}" stroke="${INK}" stroke-width="3"/>`).join("")}</g>
          <rect y="420" width="1200" height="260" fill="#fef08a" stroke="${INK}" stroke-width="4"/>
          <rect x="85" y="245" width="620" height="190" rx="22" fill="#fff" stroke="${INK}" stroke-width="5"/>
          <rect x="102" y="262" width="586" height="130" rx="14" fill="#e0f2fe" stroke="${INK}" stroke-width="4"/>
          <line x1="102" y1="330" x2="688" y2="330" stroke="${INK}" stroke-width="4"/>
          <rect x="85" y="395" width="620" height="45" rx="12" fill="#f472b6" stroke="${INK}" stroke-width="5"/>
          <rect x="755" y="295" width="380" height="145" rx="20" fill="#fb923c" stroke="${INK}" stroke-width="5"/>
          <rect x="745" y="282" width="400" height="26" rx="10" fill="#fffbeb" stroke="${INK}" stroke-width="4"/>
          <rect x="235" y="88" width="340" height="82" rx="24" fill="#fffbeb" stroke="#fb7185" stroke-width="6"/>
          <text x="405" y="142" text-anchor="middle" font-size="34" font-weight="900" fill="#e11d48">🍩 DONUT CAFE</text>
        </svg>
        <div class="furniture fn-order-bubble" id="bakery-order-bubble" data-action="repeat-order"></div>
        <div class="furniture fn-tray drop-zone" data-zone="tray">
          <div class="tray-items" id="bakery-tray-items"></div>
          <div class="tray-label">🍽️</div>
        </div>
        <div class="furniture fn-blender drop-zone" data-zone="blender" data-action="blender"><div class="blender-jar">🥤</div></div>
        <button type="button" class="furniture fn-register" data-action="register">🏧<small>${t.regMini}</small></button>
      </div>
    `;
  }

  return `
    <div class="room-bg room-salon">
      <svg viewBox="0 0 1200 680" preserveAspectRatio="none" class="bg-svg">
        <rect width="1200" height="425" fill="#f3e8ff"/>
        <rect y="425" width="1200" height="255" fill="#fbcfe8" stroke="${INK}" stroke-width="4"/>
        <g fill="#d8b4fe" opacity="0.55">
          <circle cx="120" cy="110" r="12"/><circle cx="320" cy="140" r="9"/><circle cx="940" cy="110" r="14"/><circle cx="1090" cy="175" r="10"/>
        </g>
        <rect x="75" y="215" width="380" height="215" rx="20" fill="#fff" stroke="${INK}" stroke-width="5"/>
        <rect x="92" y="310" width="346" height="14" rx="6" fill="#f472b6" stroke="${INK}" stroke-width="3"/>
        <rect x="92" y="395" width="346" height="14" rx="6" fill="#f472b6" stroke="${INK}" stroke-width="3"/>
        <rect x="520" y="75" width="320" height="250" rx="28" fill="#fef08a" stroke="${INK}" stroke-width="6"/>
        <rect x="546" y="100" width="268" height="200" rx="18" fill="#e0f2fe" stroke="${INK}" stroke-width="4"/>
        <line x1="578" y1="120" x2="625" y2="175" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.65"/>
        <rect x="495" y="325" width="370" height="105" rx="18" fill="#f472b6" stroke="${INK}" stroke-width="5"/>
      </svg>
      <div class="furniture fn-chair drop-zone" data-zone="chair">💺</div>
      <button type="button" class="furniture fn-dryer" data-action="dryer">💨<small>${t.dryerMini}</small></button>
      <button type="button" class="furniture fn-customizer" data-action="open-customizer">✨👗<br><small>${t.customMini}</small></button>
    </div>
  `;
}
