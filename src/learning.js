// ============================================================================
// 🧠 인형놀이 속 자연 학습 & 꾸미기 모달 3종
// 1) 🎨 매직 색칠 이젤 (완성 그림이 내 방 벽 액자에 실시간 걸림!)
// 2) 📝 무지개 글자·숫자 칠판 (ㄱㄴㄷ·123·ABC 따라쓰기 -> 선물 펑!)
// 3) ✨ 캐릭터 꾸미기 (머리·색·옷·악세서리·표정 무한 커스텀!)
// ============================================================================

import { COLOR_PALETTE, TRACE_GLYPHS, SECRET_RECIPES } from "./data.js";
import { renderHumanSvg } from "./rooms_svg.js";

const COLORING_TEMPLATES = [
  {
    id: "octo",
    label: "🐙",
    ko: "문어 친구",
    vi: "Bạch tuộc",
    svg: `<svg viewBox="0 0 300 220" class="color-svg">
      <rect class="paintable" data-part="sky" x="6" y="6" width="288" height="208" rx="18" fill="#e0f2fe" stroke="#2b2d42" stroke-width="5"/>
      <ellipse class="paintable" data-part="head" cx="150" cy="96" rx="58" ry="52" fill="#ffffff" stroke="#2b2d42" stroke-width="5"/>
      <path class="paintable" data-part="arm1" d="M100,132 Q62,150 68,182 Q88,186 112,148 Z" fill="#ffffff" stroke="#2b2d42" stroke-width="5"/>
      <path class="paintable" data-part="arm2" d="M200,132 Q238,150 232,182 Q212,186 188,148 Z" fill="#ffffff" stroke="#2b2d42" stroke-width="5"/>
      <path class="paintable" data-part="arm3" d="M126,144 Q112,188 134,196 Q150,188 148,148 Z" fill="#ffffff" stroke="#2b2d42" stroke-width="5"/>
      <path class="paintable" data-part="arm4" d="M174,144 Q188,188 166,196 Q150,188 152,148 Z" fill="#ffffff" stroke="#2b2d42" stroke-width="5"/>
      <circle cx="130" cy="92" r="8" fill="#2b2d42"/><circle cx="170" cy="92" r="8" fill="#2b2d42"/>
      <path d="M138,112 Q150,124 162,112" fill="none" stroke="#2b2d42" stroke-width="5" stroke-linecap="round"/>
      <circle class="paintable" data-part="star" cx="55" cy="52" r="20" fill="#ffffff" stroke="#2b2d42" stroke-width="4"/>
      <circle class="paintable" data-part="bub" cx="246" cy="58" r="18" fill="#ffffff" stroke="#2b2d42" stroke-width="4"/>
    </svg>`,
  },
  {
    id: "donut",
    label: "🍩",
    ko: "도넛 파티",
    vi: "Bánh donut",
    svg: `<svg viewBox="0 0 300 220" class="color-svg">
      <rect class="paintable" data-part="bg" x="6" y="6" width="288" height="208" rx="18" fill="#fff1f2" stroke="#2b2d42" stroke-width="5"/>
      <circle class="paintable" data-part="dough" cx="150" cy="112" r="78" fill="#ffffff" stroke="#2b2d42" stroke-width="5"/>
      <path class="paintable" data-part="icing" d="M74,112 A76,76 0 1,1 226,112 Q210,130 192,116 Q172,134 150,118 Q128,134 108,116 Q90,130 74,112 Z" fill="#ffffff" stroke="#2b2d42" stroke-width="5"/>
      <circle class="paintable" data-part="hole" cx="150" cy="112" r="24" fill="#fff1f2" stroke="#2b2d42" stroke-width="5"/>
      <rect class="paintable" data-part="sp1" x="112" y="62" width="22" height="10" rx="5" transform="rotate(-22 123 67)" fill="#ffffff" stroke="#2b2d42" stroke-width="3"/>
      <rect class="paintable" data-part="sp2" x="168" y="66" width="22" height="10" rx="5" transform="rotate(24 179 71)" fill="#ffffff" stroke="#2b2d42" stroke-width="3"/>
      <circle class="paintable" data-part="cherry" cx="150" cy="44" r="15" fill="#ffffff" stroke="#2b2d42" stroke-width="4"/>
    </svg>`,
  },
  {
    id: "rainbow",
    label: "🌈",
    ko: "무지개 집",
    vi: "Ngôi nhà cầu vồng",
    svg: `<svg viewBox="0 0 300 220" class="color-svg">
      <rect class="paintable" data-part="sky" x="6" y="6" width="288" height="208" rx="18" fill="#e0f2fe" stroke="#2b2d42" stroke-width="5"/>
      <path class="paintable" data-part="arc1" d="M35,175 A115,115 0 0,1 265,175 L235,175 A85,85 0 0,0 65,175 Z" fill="#ffffff" stroke="#2b2d42" stroke-width="4"/>
      <path class="paintable" data-part="arc2" d="M65,175 A85,85 0 0,1 235,175 L205,175 A55,55 0 0,0 95,175 Z" fill="#ffffff" stroke="#2b2d42" stroke-width="4"/>
      <path class="paintable" data-part="arc3" d="M95,175 A55,55 0 0,1 205,175 L178,175 A28,28 0 0,0 122,175 Z" fill="#ffffff" stroke="#2b2d42" stroke-width="4"/>
      <circle class="paintable" data-part="sun" cx="248" cy="48" r="22" fill="#ffffff" stroke="#2b2d42" stroke-width="4"/>
      <rect class="paintable" data-part="grass" x="6" y="175" width="288" height="39" rx="10" fill="#ffffff" stroke="#2b2d42" stroke-width="4"/>
    </svg>`,
  },
];

// 🎨 1) 매직 색칠 이젤 모달
export function openEaselModal({ container, audio, uiText, onHangArt }) {
  let tplIdx = 0;
  let picked = COLOR_PALETTE[0];
  let strokesCount = 0;

  const render = () => {
    const tpl = COLORING_TEMPLATES[tplIdx];
    container.innerHTML = `
      <div class="modal-card modal-wide">
        <div class="modal-head">
          <h2>🎨 ${uiText.easelTitle}</h2>
          <div class="tpl-tabs">
            ${COLORING_TEMPLATES.map((t, i) => `<button type="button" class="tpl-btn ${i === tplIdx ? "active" : ""}" data-tpl="${i}">${t.label}</button>`).join("")}
          </div>
          <button type="button" class="modal-x" data-close="1">✕</button>
        </div>
        <div class="easel-stage" id="easel-svg-wrap">${tpl.svg}</div>
        <div class="palette-row">
          ${COLOR_PALETTE.map((c, i) => `
            <button type="button" class="swatch ${c.hex === picked.hex ? "active" : ""}" data-cidx="${i}" style="background:${c.hex}" title="${c.ko} · ${c.vi}"></button>
          `).join("")}
        </div>
        <div class="modal-foot">
          <button type="button" class="boca-btn green" id="btn-hang-art">🖼️ ${uiText.hangWall}</button>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-tpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tplIdx = Number(btn.dataset.tpl);
        audio.click();
        const t = COLORING_TEMPLATES[tplIdx];
        audio.speak(t.ko, t.vi);
        render();
      });
    });

    container.querySelectorAll("[data-cidx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        picked = COLOR_PALETTE[Number(btn.dataset.cidx)];
        audio.pop();
        audio.speak(picked.ko, picked.vi);
        container.querySelectorAll(".swatch").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    container.querySelectorAll(".paintable").forEach((el) => {
      el.style.cursor = "pointer";
      el.addEventListener("pointerdown", () => {
        el.setAttribute("fill", picked.hex);
        strokesCount += 1;
        audio.equip();
        audio.speak(picked.ko, picked.vi);
      });
    });

    container.querySelector("[data-close]").addEventListener("click", () => {
      audio.click();
      container.classList.add("hidden");
    });

    container.querySelector("#btn-hang-art").addEventListener("click", () => {
      const svgMarkup = container.querySelector("#easel-svg-wrap").innerHTML;
      audio.fanfare();
      onHangArt(svgMarkup, strokesCount >= 2);
      container.classList.add("hidden");
    });
  };

  container.classList.remove("hidden");
  render();
  const first = COLORING_TEMPLATES[0];
  audio.speak(first.ko, first.vi);
}

// 📝 2) 무지개 글자·숫자 칠판 모달
export function openChalkboardModal({ container, audio, uiText, onCompleteGlyph }) {
  let gIdx = 0;

  const render = () => {
    const g = TRACE_GLYPHS[gIdx];
    container.innerHTML = `
      <div class="modal-card modal-wide">
        <div class="modal-head">
          <h2>📝 ${uiText.boardTitle}</h2>
          <button type="button" class="modal-x" data-close="1">✕</button>
        </div>
        <div class="glyph-strip">
          ${TRACE_GLYPHS.map((it, i) => `<button type="button" class="glyph-pill ${i === gIdx ? "active" : ""}" data-gidx="${i}">${it.ch}</button>`).join("")}
        </div>
        <div class="board-canvas-wrap">
          <div class="board-guide-char">${g.ch}</div>
          <canvas id="trace-canvas" width="520" height="280"></canvas>
        </div>
        <div class="board-word-label">🔊 ${g.ko} · ${g.vi}</div>
        <div class="modal-foot">
          <button type="button" class="boca-btn amber" id="btn-clear-trace">🧹 ${uiText.clear}</button>
          <button type="button" class="boca-btn green" id="btn-done-trace">🎁 ${uiText.doneTrace}</button>
        </div>
      </div>
    `;

    const canvas = container.querySelector("#trace-canvas");
    const ctx = canvas.getContext("2d");
    let drawing = false;
    let hue = 0;
    let inkDist = 0;
    let lastPt = null;

    const getPt = (ev) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((ev.clientX - r.left) / r.width) * canvas.width,
        y: ((ev.clientY - r.top) / r.height) * canvas.height,
      };
    };

    canvas.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      canvas.setPointerCapture(ev.pointerId);
      drawing = true;
      lastPt = getPt(ev);
      audio.pop();
    });
    canvas.addEventListener("pointermove", (ev) => {
      if (!drawing || !lastPt) return;
      ev.preventDefault();
      const pt = getPt(ev);
      ctx.strokeStyle = `hsl(${hue % 360}, 95%, 65%)`;
      ctx.lineWidth = 22;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(lastPt.x, lastPt.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      inkDist += Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y);
      hue += 6;
      lastPt = pt;
    });
    const endDraw = () => { drawing = false; lastPt = null; };
    canvas.addEventListener("pointerup", endDraw);
    canvas.addEventListener("pointercancel", endDraw);

    container.querySelectorAll("[data-gidx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        gIdx = Number(btn.dataset.gidx);
        audio.click();
        const ng = TRACE_GLYPHS[gIdx];
        audio.speak(ng.ko, ng.vi);
        render();
      });
    });

    container.querySelector("#btn-clear-trace").addEventListener("click", () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      inkDist = 0;
      audio.click();
    });

    container.querySelector("#btn-done-trace").addEventListener("click", () => {
      audio.fanfare();
      audio.speak(g.ko, g.vi);
      onCompleteGlyph(inkDist > 30);
      container.classList.add("hidden");
    });

    container.querySelector("[data-close]").addEventListener("click", () => {
      audio.click();
      container.classList.add("hidden");
    });
  };

  container.classList.remove("hidden");
  render();
  audio.speak(TRACE_GLYPHS[0].ko, TRACE_GLYPHS[0].vi);
}

// ✨ 3) 토카식 캐릭터 꾸미기 모달 (머리·옷·악세서리·표정 커스텀!)
export function openCustomizerModal({ container, humanChars, audio, uiText, onUpdateStyle }) {
  let selId = humanChars[0].id;
  const hairStyles = [
    { id: "pigtails", label: "👧 양갈래" },
    { id: "long",     label: "🧜‍♀️ 긴머리" },
    { id: "spiky",    label: "🧒 뾰족머리" },
    { id: "bun",      label: "👵 동글번" },
  ];
  const outfits = [
    { id: "dress",    label: "👗 원피스" },
    { id: "mermaid",  label: "🧜‍♀️ 인어꼬리" },
    { id: "overalls", label: "👖 멜빵바지" },
    { id: "vet",      label: "🥼 의사복" },
  ];
  const accs = [
    { id: "none",     label: "없음" },
    { id: "ribbon",   label: "🎀 리본" },
    { id: "headband", label: "👑 머리띠" },
    { id: "glasses",  label: "👓 안경" },
    { id: "shades",   label: "🕶️ 선글라스" },
  ];
  const hairColors = ["#6d4c41", "#f59e0b", "#1e293b", "#ec4899", "#8b5cf6", "#f1f5f9"];
  const outfitColors = ["#f472b6", "#38bdf8", "#4ade80", "#facc15", "#a855f7", "#fb7185"];

  const render = () => {
    const ch = humanChars.find((c) => c.id === selId) || humanChars[0];
    const st = ch.style;
    container.innerHTML = `
      <div class="modal-card modal-wide">
        <div class="modal-head">
          <h2>✨ ${uiText.customTitle}</h2>
          <div class="tpl-tabs">
            ${humanChars.map((c) => `<button type="button" class="tpl-btn ${c.id === selId ? "active" : ""}" data-cid="${c.id}">${c.nameKo}</button>`).join("")}
          </div>
          <button type="button" class="modal-x" data-close="1">✕</button>
        </div>
        <div class="custom-grid">
          <div class="custom-preview">${renderHumanSvg(st)}</div>
          <div class="custom-controls">
            <div class="ctrl-row">${hairStyles.map((h) => `<button type="button" class="mini-pill ${st.hairStyle === h.id ? "active" : ""}" data-hair="${h.id}">${h.label}</button>`).join("")}</div>
            <div class="ctrl-row">${hairColors.map((c) => `<button type="button" class="dot-btn ${st.hairColor === c ? "active" : ""}" data-hcol="${c}" style="background:${c}"></button>`).join("")}</div>
            <div class="ctrl-row">${outfits.map((o) => `<button type="button" class="mini-pill ${st.outfit === o.id ? "active" : ""}" data-out="${o.id}">${o.label}</button>`).join("")}</div>
            <div class="ctrl-row">${outfitColors.map((c) => `<button type="button" class="dot-btn ${st.outfitColor === c ? "active" : ""}" data-ocol="${c}" style="background:${c}"></button>`).join("")}</div>
            <div class="ctrl-row">${accs.map((a) => `<button type="button" class="mini-pill ${st.acc === a.id ? "active" : ""}" data-acc="${a.id}">${a.label}</button>`).join("")}</div>
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="boca-btn green" data-close="1">✅ 완성!</button>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-cid]").forEach((b) => b.addEventListener("click", () => { selId = b.dataset.cid; audio.click(); render(); }));
    container.querySelectorAll("[data-hair]").forEach((b) => b.addEventListener("click", () => { st.hairStyle = b.dataset.hair; audio.equip(); onUpdateStyle(ch.id, st); render(); }));
    container.querySelectorAll("[data-hcol]").forEach((b) => b.addEventListener("click", () => { st.hairColor = b.dataset.hcol; audio.pop(); onUpdateStyle(ch.id, st); render(); }));
    container.querySelectorAll("[data-out]").forEach((b) => b.addEventListener("click", () => { st.outfit = b.dataset.out; audio.equip(); onUpdateStyle(ch.id, st); render(); }));
    container.querySelectorAll("[data-ocol]").forEach((b) => b.addEventListener("click", () => { st.outfitColor = b.dataset.ocol; audio.pop(); onUpdateStyle(ch.id, st); render(); }));
    container.querySelectorAll("[data-acc]").forEach((b) => b.addEventListener("click", () => { st.acc = b.dataset.acc; audio.equip(); onUpdateStyle(ch.id, st); render(); }));
    container.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => { audio.click(); container.classList.add("hidden"); }));
  };

  container.classList.remove("hidden");
  render();
}

// 📖 4) 비밀 요리 레시피 도감 모달 (냄비에 재료 2개 합쳐서 8종 요리 발견!)
const ING_EMOJI = {
  bread: "🍞", strawberry: "🍓", milk: "🥛", choco: "🍫",
  cheese: "🧀", egg: "🥚", rice: "🍚", fish: "🐟",
  watermelon: "🍉", donut: "🍩", icecream: "🍦",
};

export function openRecipeBookModal({ container, foundIds, audio }) {
  container.classList.remove("hidden");
  container.innerHTML = `
    <div class="modal-card modal-wide">
      <div class="modal-head">
        <h2>📖 비밀 요리 레시피 (${foundIds.length} / ${SECRET_RECIPES.length}) · Công Thức Bí Mật</h2>
        <button type="button" class="modal-x" id="rb-close">✕</button>
      </div>
      <p style="font-size:13px;font-weight:800;color:#475569;margin-bottom:10px;text-align:center;">
        🍳 주방 냄비에 아래 재료 2개를 넣으면 마법 요리가 뿅! (선물도 터져요 🎁)
      </p>
      <div class="recipe-grid">
        ${SECRET_RECIPES.map((r) => {
          const found = foundIds.includes(r.id);
          return `
            <div class="recipe-card ${found ? "found" : ""}">
              <div class="recipe-pair">${ING_EMOJI[r.pair[0]]} + ${ING_EMOJI[r.pair[1]]} =</div>
              <div class="recipe-out">${found ? r.emoji : "❓"}</div>
              <div class="recipe-name">${found ? `${r.ko}<br><small>${r.vi}</small>` : "비밀 요리!"}</div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
  container.querySelector("#rb-close").addEventListener("click", () => {
    audio.click();
    container.classList.add("hidden");
  });
}
