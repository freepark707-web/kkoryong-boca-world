// ============================================================================
// 🐉✨ 꼬룡이 보카 월드 V3.2 — 🇰🇷 한국어 / 🇻🇳 Tiếng Việt 완전 분리 + 정확 1:1 발음
// ============================================================================

import {
  LANG_UI,
  NUMBERS_BILINGUAL,
  CHARACTERS,
  SECRET_RECIPES,
  FURNITURE_CATALOG,
  GIFT_CATALOG,
  ROOM_ITEMS_TEMPLATE,
  BAKERY_ORDERS,
  VET_PATIENTS,
} from "./data.js";
import { BocaAudio } from "./audio.js";
import { renderHumanSvg, renderFurnitureSvg, renderRoomBackdrop } from "./rooms_svg.js";
import { openEaselModal, openChalkboardModal, openCustomizerModal, openRecipeBookModal } from "./learning.js";
import { openFaceDollStudio } from "./face_doll.js";
import { KkoryongARStudio } from "./ar_camera.js";

const SAVE_KEY = "kkoryong_boca_world_v2";
const audio = new BocaAudio();

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function createInitialState() {
  const chars = {};
  for (const c of CHARACTERS) {
    chars[c.id] = {
      room: c.defaultRoom,
      x: c.defaultX,
      y: c.defaultY,
      hat: null,
      held: null,
      posture: "stand",
      mood: c.style ? c.style.mood : "happy",
      style: c.style ? deepClone(c.style) : null,
    };
  }
  return {
    view: "map",
    currentRoom: "house",
    lang: "ko", // 엄격하게 "ko" 또는 "vi"만 사용! (혼합 모드 완전 폐지)
    houseNight: false,
    fridgeOpen: false,
    showerOn: false,
    tvChannel: 1,
    plantStage: 0,
    wallArtSvg: "",
    unlockedGifts: [],
    foundRecipes: [],
    potIngredients: [],
    customDolls: [],
    placedFurniture: [
      { uid: "init_sofa", fid: "f_sofa", x: 18, y: 63 },
      { uid: "init_lights", fid: "f_lights", x: 48, y: 15 },
    ],
    furnDrawerOpen: false,
    orderIdx: 0,
    orderServed: 0,
    vetIdx: 0,
    trayOpen: true,
    chars,
    items: deepClone(ROOM_ITEMS_TEMPLATE),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const base = createInitialState();
    const merged = {
      ...base,
      ...parsed,
      lang: parsed.lang === "vi" ? "vi" : "ko", // 구버전 "both" 자동 정리!
      chars: { ...base.chars, ...(parsed.chars || {}) },
      items: { ...base.items, ...(parsed.items || {}) },
      customDolls: Array.isArray(parsed.customDolls) ? parsed.customDolls : [],
      placedFurniture: Array.isArray(parsed.placedFurniture) ? parsed.placedFurniture : base.placedFurniture,
      foundRecipes: Array.isArray(parsed.foundRecipes) ? parsed.foundRecipes : [],
      potIngredients: [],
    };
    // Ensure older saved items gain exact wordId from latest template
    for (const rKey of Object.keys(ROOM_ITEMS_TEMPLATE)) {
      const tplMap = new Map(ROOM_ITEMS_TEMPLATE[rKey].map((x) => [x.id, x]));
      if (Array.isArray(merged.items[rKey])) {
        merged.items[rKey] = merged.items[rKey].map((it) => {
          const t = tplMap.get(it.id);
          return t ? { ...t, x: it.x, y: it.y } : it;
        });
      }
    }
    return merged;
  } catch (_) {
    return createInitialState();
  }
}

let state = loadState();
audio.langMode = state.lang;

function saveState() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {}
}

function getAllCharacters() {
  return [...CHARACTERS, ...state.customDolls];
}

function ui() {
  return state.lang === "vi" ? LANG_UI.vi : LANG_UI.ko;
}

function pickLabel(obj) {
  if (!obj) return "";
  return state.lang === "vi" ? (obj.vi || obj.nameVi || obj.ko || "") : (obj.ko || obj.nameKo || obj.vi || "");
}

// DOM Refs
const elMapView = document.getElementById("world-map-view");
const elRoomView = document.getElementById("room-view");
const elRoomScroll = document.getElementById("room-scroll");
const elRoomStage = document.getElementById("room-stage");
const elRoomTitle = document.getElementById("room-title-pill");
const elZoneNav = document.getElementById("zone-nav");
const elTrayBar = document.getElementById("char-tray");
const elTrayList = document.getElementById("tray-list");
const elTrayToggle = document.getElementById("btn-tray-toggle");
const elFurnDrawer = document.getElementById("furn-drawer");
const elFurnGrid = document.getElementById("furn-grid");
const elModalHost = document.getElementById("modal-host");
const elArHost = document.getElementById("ar-host");
const elToast = document.getElementById("boca-toast");
const elBgmBtn = document.getElementById("btn-bgm");
const elMapBgmBtn = document.getElementById("btn-map-bgm");
const elMuteBtn = document.getElementById("btn-mute");
const elGiftCount = document.getElementById("gift-count-badge");

let toastTimer = null;
function showToast(msg, wordId = null) {
  elToast.textContent = msg;
  elToast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elToast.classList.add("hidden"), 2300);
  if (wordId) audio.playWord(wordId);
}

function spawnBurst(xPct, yPct, emoji = "✨", count = 6) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement("div");
    p.className = "fx-burst";
    p.textContent = emoji;
    const dx = (Math.random() - 0.5) * 110;
    const dy = -35 - Math.random() * 85;
    p.style.left = `${xPct}%`;
    p.style.top = `${yPct}%`;
    p.style.setProperty("--dx", `${dx}px`);
    p.style.setProperty("--dy", `${dy}px`);
    elRoomStage.appendChild(p);
    setTimeout(() => p.remove(), 950);
  }
}

function getVisibleCenterXPct() {
  if (state.currentRoom !== "house") return 50;
  const sw = elRoomStage.offsetWidth || 2400;
  const cx = elRoomScroll.scrollLeft + elRoomScroll.clientWidth / 2;
  return Math.max(8, Math.min(92, (cx / sw) * 100));
}

function unlockNextGift(dropIntoRoom = true) {
  const next = GIFT_CATALOG.find((g) => !state.unlockedGifts.includes(g.id));
  const picked = next || GIFT_CATALOG[Math.floor(Math.random() * GIFT_CATALOG.length)];
  if (next) state.unlockedGifts.push(next.id);

  if (dropIntoRoom) {
    const r = state.currentRoom;
    const cx = getVisibleCenterXPct();
    state.items[r] = state.items[r] || [];
    state.items[r].push({
      id: `${picked.id}_${Date.now()}`,
      wordId: picked.wordId,
      emoji: picked.emoji,
      kind: picked.kind,
      ing: picked.ing || null,
      ko: picked.ko,
      vi: picked.vi,
      x: cx + (Math.random() - 0.5) * 8,
      y: 54 + Math.random() * 10,
    });
  }
  saveState();
  audio.fanfare();
  updateGiftBadges();
  if (state.view === "room") {
    renderRoomActors();
    const cx = getVisibleCenterXPct();
    spawnBurst(cx, 50, "🎁", 8);
    spawnBurst(cx, 48, picked.emoji, 5);
  }
  showToast(`🎁 ${picked.emoji} ${pickLabel(picked)}!`, picked.wordId);
}

function updateGiftBadges() {
  if (elGiftCount) elGiftCount.textContent = `${state.unlockedGifts.length}/${GIFT_CATALOG.length}`;
}

function syncLangUI() {
  const t = ui();
  audio.langMode = state.lang;
  document.documentElement.lang = state.lang;

  // Highlight active 🇰🇷 한국어 / 🇻🇳 Tiếng Việt button cleanly
  document.querySelectorAll("[data-set-lang]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.setLang === state.lang);
  });

  document.getElementById("map-play-label").textContent = t.play;
  document.getElementById("map-ar-label").textContent = t.arPlay;
  document.getElementById("map-facedoll-label").textContent = t.faceDoll;
  document.getElementById("map-gift-label").textContent = t.gift;
  document.getElementById("map-sub-label").textContent = t.sub;
  document.getElementById("btn-furn-toggle").textContent = t.furnBtn;
  document.getElementById("furn-drawer-title").textContent = t.furnTitle;
  document.getElementById("btn-room-ar").textContent = t.arBtn;

  document.querySelectorAll("[data-zone-scroll]").forEach((btn) => {
    const zIdx = Number(btn.dataset.zoneScroll);
    if (t.zones[zIdx]) btn.textContent = t.zones[zIdx];
  });
  document.querySelectorAll("[data-room-label]").forEach((el) => {
    const rid = el.dataset.roomLabel;
    el.textContent = t.rooms[rid] || rid;
  });
  if (state.view === "room") {
    elRoomTitle.textContent = t.rooms[state.currentRoom] || state.currentRoom;
    renderRoomFull();
    if (state.furnDrawerOpen) renderFurnCatalog();
  }
}

function setLanguage(lang) {
  if (lang !== "ko" && lang !== "vi") return;
  if (state.lang === lang) return;
  state.lang = lang;
  audio.click();
  saveState();
  syncLangUI();
}

const arStudio = new KkoryongARStudio(
  elArHost,
  audio,
  () => unlockNextGift(false),
  () => {
    if (state.view === "room") renderRoomFull();
    else showWorldMap();
  }
);

function openARStudio() {
  audio.fanfare();
  audio.setRoomBgm("ar");
  arStudio.open(state.lang, ui());
}

function openFaceDollCreator() {
  audio.pop();
  openFaceDollStudio({
    container: elModalHost,
    audio,
    lang: state.lang,
    uiText: ui(),
    existingCount: state.customDolls.length,
    onCreateDoll: ({ nameKo, nameVi, style }) => {
      const id = `face_${Date.now()}`;
      const newDoll = {
        id,
        kind: "human",
        isFaceDoll: true,
        nameKo,
        nameVi,
        greetKo: `안녕! 나는 ${nameKo}야!`,
        greetVi: `Xin chào! Mình là ${nameVi}!`,
        defaultRoom: state.currentRoom || "house",
        defaultX: getVisibleCenterXPct(),
        defaultY: 71,
        style,
      };
      if (state.customDolls.length >= 4) {
        const old = state.customDolls.shift();
        if (old) delete state.chars[old.id];
      }
      state.customDolls.push(newDoll);
      state.chars[id] = {
        room: state.view === "room" ? state.currentRoom : "house",
        x: state.view === "room" ? getVisibleCenterXPct() : 16,
        y: 71,
        hat: null,
        held: null,
        posture: "stand",
        mood: "happy",
        style: deepClone(style),
      };
      saveState();
      if (state.view !== "room") enterRoom("house");
      else { renderRoomActors(); renderCharacterTray(); }
      showToast(`📸✨ ${nameKo} ${ui().faceArrived}`, "unlock");
    },
  });
}

function showWorldMap() {
  state.view = "map";
  state.furnDrawerOpen = false;
  elFurnDrawer.classList.add("hidden");
  saveState();
  elRoomView.classList.add("hidden");
  elMapView.classList.remove("hidden");
  syncLangUI();
  updateGiftBadges();
  audio.setRoomBgm("map");
}

function enterRoom(roomId) {
  if (roomId === "ar") { openARStudio(); return; }
  state.view = "room";
  state.currentRoom = roomId;
  state.furnDrawerOpen = false;
  elFurnDrawer.classList.add("hidden");
  saveState();
  elMapView.classList.add("hidden");
  elRoomView.classList.remove("hidden");
  elRoomTitle.textContent = ui().rooms[roomId] || roomId;
  renderRoomFull();
  audio.door();
  audio.setRoomBgm(roomId);
}

function renderFurnCatalog() {
  elFurnGrid.innerHTML = "";
  for (const f of FURNITURE_CATALOG) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "furn-card";
    btn.innerHTML = `<div class="furn-svg-mini">${renderFurnitureSvg(f.id)}</div><span>${pickLabel(f)}</span>`;
    btn.addEventListener("click", () => {
      if (state.currentRoom !== "house") enterRoom("house");
      const cx = getVisibleCenterXPct();
      state.placedFurniture.push({
        uid: `pf_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        fid: f.id,
        x: cx,
        y: f.id === "f_lights" ? 16 : 64,
      });
      audio.equip();
      saveState();
      renderRoomActors();
      spawnBurst(cx, 60, "✨", 6);
      showToast(`🛋️ ${pickLabel(f)}!`, f.wordId);
    });
    elFurnGrid.appendChild(btn);
  }
}

function renderRoomFull() {
  const isWide = state.currentRoom === "house";
  elRoomStage.classList.toggle("wide-apt", isWide);
  elZoneNav.classList.toggle("hidden", !isWide);
  document.getElementById("btn-furn-toggle").classList.toggle("hidden", !isWide);

  elRoomStage.innerHTML = renderRoomBackdrop(state.currentRoom, state, ui());
  bindFurnitureActions();
  renderRoomMiniStations();
  renderRoomActors();
  renderCharacterTray();
}

function renderRoomMiniStations() {
  if (state.currentRoom === "bakery") {
    const ord = BAKERY_ORDERS[state.orderIdx % BAKERY_ORDERS.length];
    const bubble = elRoomStage.querySelector("#bakery-order-bubble");
    if (bubble) {
      bubble.innerHTML = `
        <div class="order-icons">${ord.emoji.repeat(ord.count)}</div>
        <div class="order-count">${state.orderServed} / ${ord.count}</div>
      `;
    }
    const trayEl = elRoomStage.querySelector("#bakery-tray-items");
    if (trayEl) trayEl.textContent = ord.emoji.repeat(state.orderServed);
  }

  if (state.currentRoom === "aquarium") {
    const pat = VET_PATIENTS[state.vetIdx % VET_PATIENTS.length];
    const stage = elRoomStage.querySelector("#vet-patient-stage");
    if (stage) {
      stage.innerHTML = `
        <div class="vet-need-bubble" data-action="say-vet">${pat.needEmoji}</div>
        <div class="vet-animal">${pat.emoji}</div>
      `;
      const nb = stage.querySelector("[data-action='say-vet']");
      if (nb) {
        nb.addEventListener("click", () => {
          audio.pop();
          showToast(`${pat.emoji} ${pat.needEmoji} ${state.lang === "vi" ? pat.askVi : pat.askKo}`, pat.wordId);
        });
      }
    }
  }
}

function bindFurnitureActions() {
  const t = ui();
  elRoomStage.querySelectorAll("[data-action]").forEach((el) => {
    el.addEventListener("click", () => {
      const act = el.dataset.action;
      if (act === "fridge") {
        state.fridgeOpen = !state.fridgeOpen;
        audio.pop();
        if (state.fridgeOpen) {
          const treats = [
            { wordId: "strawberry", emoji: "🍓", ing: "strawberry", ko: "딸기", vi: "Quả dâu tây" },
            { wordId: "choco",      emoji: "🍫", ing: "choco",      ko: "초콜릿", vi: "Sô-cô-la" },
            { wordId: "cheese",     emoji: "🧀", ing: "cheese",     ko: "치즈", vi: "Phô mai" },
            { wordId: "milk",       emoji: "🥛", ing: "milk",       ko: "우유", vi: "Sữa tươi" },
            { wordId: "watermelon", emoji: "🍉", ing: "watermelon", ko: "수박", vi: "Quả dưa hấu" },
          ];
          const pick = treats[Math.floor(Math.random() * treats.length)];
          state.items.house.push({
            id: `fr_${Date.now()}`, wordId: pick.wordId, emoji: pick.emoji,
            kind: "food", ing: pick.ing, ko: pick.ko, vi: pick.vi,
            x: 38 + Math.random() * 6, y: 56 + Math.random() * 8,
          });
          showToast(`❄️ ${pick.emoji} ${pickLabel(pick)}!`, pick.wordId);
        } else {
          showToast(`❄️ ${state.lang === "vi" ? "Tủ lạnh" : "냉장고"}`, "fridge");
        }
        saveState();
        renderRoomFull();
      } else if (act === "lamp") {
        state.houseNight = !state.houseNight;
        audio.click();
        saveState();
        renderRoomFull();
        showToast(state.houseNight ? t.nightMsg : t.dayMsg, "lamp");
      } else if (act === "tv") {
        state.tvChannel = ((state.tvChannel || 0) + 1) % 4;
        audio.ding();
        saveState();
        renderRoomFull();
        showToast(t.tvCh[state.tvChannel], "tv");
      } else if (act === "shower") {
        state.showerOn = !state.showerOn;
        if (state.showerOn) {
          audio.splash();
          spawnBurst(91, 44, "🫧", 10);
          showToast(t.showerMsg, "shower");
        } else {
          audio.click();
        }
        saveState();
        renderRoomFull();
      } else if (act === "tap-plant") {
        audio.pop();
        showToast(t.plantHint, "plant");
      } else if (act === "toilet") {
        audio.flush();
        spawnBurst(97, 68, "🫧", 9);
        if (Math.random() < 0.45) {
          spawnBurst(97, 62, "🐤", 3);
          showToast(t.toiletDuckMsg, "toilet");
        } else {
          showToast(t.toiletMsg, "toilet");
        }
      } else if (act === "open-recipes") {
        audio.pop();
        openRecipeBookModal({ container: elModalHost, foundIds: state.foundRecipes, audio, lang: state.lang, uiText: ui() });
      } else if (act === "open-easel") {
        audio.pop();
        openEaselModal({
          container: elModalHost,
          audio,
          lang: state.lang,
          uiText: ui(),
          onHangArt: (svgMarkup, earnGift) => {
            state.wallArtSvg = svgMarkup;
            saveState();
            renderRoomFull();
            spawnBurst(10, 22, "✨", 8);
            if (earnGift) unlockNextGift(true);
            else showToast(ui().wallHung, "praise");
          },
        });
      } else if (act === "open-board") {
        audio.pop();
        openChalkboardModal({
          container: elModalHost,
          audio,
          lang: state.lang,
          uiText: ui(),
          onCompleteGlyph: (didDraw) => {
            if (didDraw) unlockNextGift(true);
            else showToast(ui().doneTrace, "praise");
          },
        });
      } else if (act === "open-customizer") {
        openCustomStudio();
      } else if (act === "say-seal") {
        audio.splash(); spawnBurst(25, 34, "💖", 5); showToast(`🦭 ${state.lang === "vi" ? "Con hải cẩu" : "물개"}`, "seal");
      } else if (act === "say-fish") {
        audio.splash(); spawnBurst(18, 25, "🫧", 6); showToast(`🐠 ${state.lang === "vi" ? "Con cá" : "물고기"}`, "fish");
      } else if (act === "say-whale") {
        audio.splash(); spawnBurst(14, 18, "💧", 6); showToast(`🐳 ${state.lang === "vi" ? "Con cá voi" : "고래"}`, "whale");
      } else if (act === "register") {
        audio.ding(); spawnBurst(86, 48, "🪙", 7); showToast(t.regMsg, "register");
      } else if (act === "dryer") {
        audio.dryer(); spawnBurst(74, 48, "✨", 8); showToast(t.dryerMsg, "dryer");
      } else if (act === "repeat-order") {
        const ord = BAKERY_ORDERS[state.orderIdx % BAKERY_ORDERS.length];
        audio.pop();
        showToast(`${ord.emoji.repeat(ord.count)} ${pickLabel(ord)}`, ord.foodType);
      } else if (act === "blender") {
        audio.splash(); spawnBurst(78, 45, "🥤", 6); showToast(`🥤 ${state.lang === "vi" ? "Máy xay sinh tố" : "믹서기"}`, "blender");
      }
    });
  });
}

function openCustomStudio() {
  audio.pop();
  const humans = getAllCharacters().filter((c) => c.kind === "human").map((c) => ({
    ...c,
    style: state.chars[c.id].style,
  }));
  openCustomizerModal({
    container: elModalHost,
    humanChars: humans,
    audio,
    lang: state.lang,
    uiText: ui(),
    onUpdateStyle: (cid, newStyle) => {
      state.chars[cid].style = deepClone(newStyle);
      saveState();
      renderRoomActors();
      renderCharacterTray();
    },
  });
}

function renderRoomActors() {
  elRoomStage.querySelectorAll(".actor, .placed-furn").forEach((el) => el.remove());

  if (state.currentRoom === "house") {
    for (const pf of state.placedFurniture) {
      const def = FURNITURE_CATALOG.find((x) => x.id === pf.fid);
      if (!def) continue;
      const el = document.createElement("div");
      el.className = `placed-furn ${def.kind === "bed" || def.kind === "seat" ? "drop-zone" : ""}`;
      if (def.kind === "bed") el.dataset.zone = "bed";
      if (def.kind === "seat") el.dataset.zone = "chair";
      el.dataset.furnUid = pf.uid;
      el.style.left = `${pf.x}%`;
      el.style.top = `${pf.y}%`;
      el.style.width = `${def.w}px`;
      el.innerHTML = `${renderFurnitureSvg(def.id)}<button type="button" class="furn-del" title="✕">✕</button>`;

      el.querySelector(".furn-del").addEventListener("pointerdown", (ev) => {
        ev.stopPropagation();
        state.placedFurniture = state.placedFurniture.filter((x) => x.uid !== pf.uid);
        audio.drop();
        saveState();
        renderRoomActors();
      });

      attachDraggable(el, "furn", pf.uid);
      elRoomStage.appendChild(el);
    }
  }

  for (const c of getAllCharacters()) {
    const cs = state.chars[c.id];
    if (!cs || cs.room !== state.currentRoom) continue;

    const el = document.createElement("div");
    el.className = `actor actor-char posture-${cs.posture || "stand"}`;
    el.dataset.actorType = "char";
    el.dataset.actorId = c.id;
    el.style.left = `${cs.x}%`;
    el.style.top = `${cs.y}%`;

    const visual = c.kind === "dragon"
      ? `<img src="${c.asset}" alt="${c.nameKo}" class="dragon-img" draggable="false" />`
      : renderHumanSvg(cs.style, cs.posture === "sleep" ? "sleepy" : cs.mood);

    const hatHtml = cs.hat ? `<button type="button" class="worn-hat">${cs.hat}</button>` : "";
    const heldHtml = cs.held ? `<button type="button" class="held-prop">${cs.held}</button>` : "";
    const zzzHtml = cs.posture === "sleep" ? `<div class="posture-fx">💤</div>` : "";
    const bathHtml = cs.posture === "bath" ? `<div class="posture-fx">🫧</div>` : "";

    el.innerHTML = `${hatHtml}${heldHtml}${zzzHtml}${bathHtml}<div class="char-body">${visual}</div>`;

    const hatBtn = el.querySelector(".worn-hat");
    if (hatBtn) {
      hatBtn.addEventListener("pointerdown", (ev) => {
        ev.stopPropagation();
        cs.hat = null;
        audio.pop();
        saveState();
        renderRoomActors();
        renderCharacterTray();
      });
    }
    const heldBtn = el.querySelector(".held-prop");
    if (heldBtn) {
      heldBtn.addEventListener("pointerdown", (ev) => {
        ev.stopPropagation();
        cs.held = null;
        audio.drop();
        saveState();
        renderRoomActors();
      });
    }

    attachDraggable(el, "char", c.id);
    elRoomStage.appendChild(el);
  }

  for (const it of (state.items[state.currentRoom] || [])) {
    const el = document.createElement("div");
    el.className = `actor actor-item kind-${it.kind}`;
    el.dataset.actorType = "item";
    el.dataset.actorId = it.id;
    el.style.left = `${it.x}%`;
    el.style.top = `${it.y}%`;
    el.innerHTML = `<span class="item-emoji">${it.emoji}</span>`;
    attachDraggable(el, "item", it.id);
    elRoomStage.appendChild(el);
  }
}

function renderCharacterTray() {
  elTrayBar.classList.toggle("collapsed", !state.trayOpen);
  elTrayToggle.textContent = state.trayOpen ? "▼" : "▲ 👧";
  elTrayList.innerHTML = "";

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "tray-card tray-add-face";
  addBtn.innerHTML = `<div class="tray-thumb" style="font-size:30px">📸</div><span class="tray-name">${ui().trayAddFace}</span>`;
  addBtn.addEventListener("click", openFaceDollCreator);
  elTrayList.appendChild(addBtn);

  for (const c of getAllCharacters()) {
    const cs = state.chars[c.id];
    if (!cs) continue;
    const inThisRoom = cs.room === state.currentRoom;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tray-card ${inThisRoom ? "in-room" : ""}`;
    const thumb = c.kind === "dragon"
      ? `<img src="${c.asset}" alt="${c.nameKo}" draggable="false" />`
      : renderHumanSvg(cs.style);
    btn.innerHTML = `
      ${cs.hat ? `<span class="tray-hat">${cs.hat}</span>` : ""}
      <div class="tray-thumb">${thumb}</div>
      <span class="tray-name">${pickLabel(c)}</span>
    `;
    btn.addEventListener("click", () => {
      if (cs.room === state.currentRoom) {
        cs.room = "tray";
        cs.posture = "stand";
        audio.drop();
      } else {
        cs.room = state.currentRoom;
        cs.posture = "stand";
        cs.x = getVisibleCenterXPct() + (Math.random() - 0.5) * 10;
        cs.y = 70;
        audio.pop();
        if (c.wordId) audio.playWord(c.wordId);
        else audio.speak(c.greetKo, c.greetVi);
      }
      saveState();
      renderRoomActors();
      renderCharacterTray();
    });
    elTrayList.appendChild(btn);
  }
}

function attachDraggable(el, type, id) {
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let origLeftPct = 0;
  let origTopPct = 0;

  el.addEventListener("pointerdown", (ev) => {
    if (ev.target.closest(".worn-hat, .held-prop, .furn-del")) return;
    ev.preventDefault();
    el.setPointerCapture(ev.pointerId);
    dragging = true;
    moved = false;
    startX = ev.clientX;
    startY = ev.clientY;
    origLeftPct = parseFloat(el.style.left) || 50;
    origTopPct = parseFloat(el.style.top) || 60;
    el.classList.add("dragging");
    audio.pop();

    if (type === "item") {
      const it = (state.items[state.currentRoom] || []).find((x) => x.id === id);
      if (it) showToast(`${it.emoji} ${pickLabel(it)}`, it.wordId || null);
    }
  });

  el.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    ev.preventDefault();
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    if (Math.hypot(dx, dy) > 6) moved = true;
    const rect = elRoomStage.getBoundingClientRect();
    const nx = Math.max(2, Math.min(98, origLeftPct + (dx / rect.width) * 100));
    const ny = Math.max(12, Math.min(90, origTopPct + (dy / rect.height) * 100));
    el.style.left = `${nx}%`;
    el.style.top = `${ny}%`;
  });

  const finishDrag = (ev) => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove("dragging");

    const xPct = parseFloat(el.style.left) || origLeftPct;
    const yPct = parseFloat(el.style.top) || origTopPct;

    if (!moved) {
      if (type === "char") {
        const c = getAllCharacters().find((x) => x.id === id);
        const cs = state.chars[id];
        const moods = ["happy", "love", "surprised", "sleepy"];
        cs.mood = moods[(moods.indexOf(cs.mood) + 1) % moods.length];
        saveState();
        renderRoomActors();
        spawnBurst(xPct, yPct - 10, "💖", 4);
        if (c) {
          const greet = state.lang === "vi" ? c.greetVi : c.greetKo;
          showToast(`${pickLabel(c)}: ${greet}`, c.wordId || null);
        }
      } else if (type === "furn") {
        const pf = state.placedFurniture.find((x) => x.uid === id);
        const def = pf && FURNITURE_CATALOG.find((x) => x.id === pf.fid);
        if (def && def.kind === "music") {
          audio.fanfare();
          spawnBurst(xPct, yPct - 8, "🎵", 7);
          showToast(ui().pianoMsg, "piano");
        } else if (def) {
          showToast(`🛋️ ${pickLabel(def)}`, def.wordId);
        }
      }
      return;
    }

    if (type === "furn") {
      const pf = state.placedFurniture.find((x) => x.uid === id);
      if (pf) { pf.x = xPct; pf.y = yPct; saveState(); }
      audio.drop();
      return;
    }

    if (type === "char") handleCharDrop(id, xPct, yPct, ev.clientX, ev.clientY);
    else handleItemDrop(id, xPct, yPct, ev.clientX, ev.clientY);
  };

  el.addEventListener("pointerup", finishDrag);
  el.addEventListener("pointercancel", finishDrag);
}

function hitZoneAt(clientX, clientY) {
  for (const z of elRoomStage.querySelectorAll(".drop-zone")) {
    const r = z.getBoundingClientRect();
    if (clientX >= r.left - 14 && clientX <= r.right + 14 && clientY >= r.top - 14 && clientY <= r.bottom + 14) {
      return z.dataset.zone;
    }
  }
  return null;
}

function hitCharAt(clientX, clientY) {
  for (const cEl of elRoomStage.querySelectorAll(".actor-char")) {
    const r = cEl.getBoundingClientRect();
    if (clientX >= r.left - 12 && clientX <= r.right + 12 && clientY >= r.top - 12 && clientY <= r.bottom + 12) {
      return cEl.dataset.actorId;
    }
  }
  return null;
}

function handleCharDrop(charId, xPct, yPct, clientX, clientY) {
  const cs = state.chars[charId];
  const trayRect = elTrayBar.getBoundingClientRect();
  if (state.trayOpen && clientY >= trayRect.top + 8) {
    cs.room = "tray";
    cs.posture = "stand";
    audio.drop();
    saveState();
    renderRoomActors();
    renderCharacterTray();
    return;
  }

  cs.x = xPct;
  cs.y = yPct;
  const zone = hitZoneAt(clientX, clientY);
  if (zone === "bed") {
    cs.posture = "sleep";
    audio.lullaby();
    spawnBurst(xPct, yPct - 8, "💤", 5);
    showToast(ui().sleepMsg, "bed");
  } else if (zone === "tub" || zone === "pool") {
    cs.posture = "bath";
    audio.splash();
    spawnBurst(xPct, yPct - 8, "🫧", 8);
    showToast(ui().bathMsg, "tub");
  } else if (zone === "chair") {
    cs.posture = "sit";
    audio.equip();
    spawnBurst(xPct, yPct - 10, "✨", 5);
  } else {
    cs.posture = "stand";
    audio.drop();
  }
  saveState();
  renderRoomActors();
  renderCharacterTray();
}

function handleItemDrop(itemId, xPct, yPct, clientX, clientY) {
  const roomList = state.items[state.currentRoom] || [];
  const idx = roomList.findIndex((x) => x.id === itemId);
  if (idx < 0) return;
  const it = roomList[idx];
  const t = ui();

  const targetCharId = hitCharAt(clientX, clientY);
  if (targetCharId) {
    const cs = state.chars[targetCharId];
    if (it.kind === "food") {
      audio.chomp();
      cs.mood = "yum";
      spawnBurst(cs.x, cs.y - 10, "💖", 7);
      showToast(`${it.emoji} ${t.eatYum}`, "react_yummy");
      const orig = (ROOM_ITEMS_TEMPLATE[state.currentRoom] || []).find((x) => x.id === it.id);
      if (orig) { it.x = orig.x; it.y = orig.y; } else { roomList.splice(idx, 1); }
      saveState();
      renderRoomActors();
      return;
    }
    if (it.kind === "outfit" && cs.style) {
      cs.style.outfit = it.outfitId;
      cs.style.outfitColor = it.outfitColor;
      audio.fanfare();
      spawnBurst(cs.x, cs.y - 6, "✨", 10);
      showToast(`${t.dressOn} (${pickLabel(it)})`, it.wordId);
      const orig = (ROOM_ITEMS_TEMPLATE[state.currentRoom] || []).find((x) => x.id === it.id);
      if (orig) { it.x = orig.x; it.y = orig.y; }
      saveState();
      renderRoomActors();
      renderCharacterTray();
      return;
    }
    if (it.kind === "hat") {
      cs.hat = it.emoji;
      audio.equip();
      spawnBurst(cs.x, cs.y - 14, "✨", 7);
      showToast(`${it.emoji} ${t.hatOn}`, it.wordId);
      it.x = xPct; it.y = yPct;
      saveState();
      renderRoomActors();
      renderCharacterTray();
      return;
    }
    if (it.kind === "hold" || it.kind === "tool" || it.kind === "water") {
      cs.held = it.emoji;
      audio.equip();
      spawnBurst(cs.x, cs.y - 8, "💖", 6);
      showToast(`${it.emoji} ${t.holdOn}`, it.wordId);
      it.x = xPct; it.y = yPct;
      saveState();
      renderRoomActors();
      return;
    }
  }

  const zone = hitZoneAt(clientX, clientY);

  if (state.currentRoom === "house" && zone === "pot" && it.kind === "food" && it.ing) {
    state.potIngredients.push({ ing: it.ing, emoji: it.emoji });
    const orig = ROOM_ITEMS_TEMPLATE.house.find((x) => x.id === it.id);
    if (orig) { it.x = orig.x; it.y = orig.y; }

    if (state.potIngredients.length < 2) {
      audio.cook();
      spawnBurst(48, 36, "♨️", 5);
      showToast(`${it.emoji} ${t.potAdd1}`, it.wordId);
      renderRoomFull();
      return;
    }

    const [a, b] = state.potIngredients;
    state.potIngredients = [];
    const match = SECRET_RECIPES.find((r) =>
      (r.pair[0] === a.ing && r.pair[1] === b.ing) || (r.pair[0] === b.ing && r.pair[1] === a.ing)
    );
    const dish = match || { wordId: "stew", emoji: "🍲", ko: "마법 스튜", vi: "Súp phép thuật", id: null };
    const isNewRecipe = !!(match && !state.foundRecipes.includes(match.id));
    if (isNewRecipe) state.foundRecipes.push(match.id);

    state.items.house.push({
      id: `dish_${Date.now()}`, wordId: dish.wordId, emoji: dish.emoji,
      kind: "food", ko: dish.ko, vi: dish.vi,
      x: 49 + (Math.random() - 0.5) * 5, y: 62,
    });
    saveState();
    renderRoomFull();
    audio.cook();
    setTimeout(() => audio.fanfare(), 350);
    spawnBurst(49, 44, dish.emoji, 8);
    spawnBurst(49, 40, "✨", 8);
    showToast(`${dish.emoji} ${t.potSuccess} (${pickLabel(dish)})`, dish.wordId);
    if (isNewRecipe) setTimeout(() => unlockNextGift(true), 700);
    return;
  }

  if (state.currentRoom === "house" && zone === "plant" && it.kind === "water") {
    audio.splash();
    state.plantStage = ((state.plantStage || 0) + 1) % 4;
    const orig = ROOM_ITEMS_TEMPLATE.house.find((x) => x.id === it.id);
    if (orig) { it.x = orig.x; it.y = orig.y; }
    saveState();
    renderRoomFull();
    spawnBurst(4, 42, "💧", 7);
    if (state.plantStage === 3) {
      showToast(t.plantBloom, "flower");
      unlockNextGift(true);
    } else {
      showToast(t.plantGrow, "plant");
    }
    return;
  }

  if (state.currentRoom === "bakery" && zone === "tray") {
    const ord = BAKERY_ORDERS[state.orderIdx % BAKERY_ORDERS.length];
    if (it.foodType === ord.foodType) {
      state.orderServed += 1;
      const num = NUMBERS_BILINGUAL[state.orderServed];
      const orig = ROOM_ITEMS_TEMPLATE.bakery.find((x) => x.id === it.id);
      if (orig) { it.x = orig.x; it.y = orig.y; }
      if (state.orderServed >= ord.count) {
        audio.fanfare();
        spawnBurst(56, 36, "🎉", 10);
        state.orderServed = 0;
        state.orderIdx = (state.orderIdx + 1) % BAKERY_ORDERS.length;
        saveState();
        renderRoomMiniStations();
        renderRoomActors();
        unlockNextGift(true);
        return;
      } else {
        audio.ding();
        spawnBurst(56, 38, ord.emoji, 4);
        if (num) showToast(`🔢 ${state.orderServed} (${pickLabel(num)})`, num.wordId);
        saveState();
        renderRoomMiniStations();
        renderRoomActors();
        return;
      }
    } else {
      audio.pop();
      showToast(`😊 ${ord.emoji} ${pickLabel(ord)}`, ord.foodType);
    }
  }

  if (state.currentRoom === "bakery" && zone === "blender" && it.kind === "food") {
    audio.splash();
    spawnBurst(78, 45, "🥤", 8);
    roomList.push({
      id: `sm_${Date.now()}`, wordId: "smoothie", emoji: "🥤", kind: "food",
      ko: "과일 주스", vi: "Sinh tố trái cây",
      x: 78 + (Math.random() - 0.5) * 8, y: 66,
    });
    showToast(t.juiceMsg, "smoothie");
    saveState();
    renderRoomActors();
    return;
  }

  if (state.currentRoom === "aquarium" && zone === "vetbed") {
    const pat = VET_PATIENTS[state.vetIdx % VET_PATIENTS.length];
    if (it.healKey === pat.needKey) {
      audio.fanfare();
      spawnBurst(30, 52, "💖", 10);
      state.vetIdx = (state.vetIdx + 1) % VET_PATIENTS.length;
      const orig = ROOM_ITEMS_TEMPLATE.aquarium.find((x) => x.id === it.id);
      if (orig) { it.x = orig.x; it.y = orig.y; }
      saveState();
      renderRoomMiniStations();
      renderRoomActors();
      showToast(`💖 ${pat.emoji} ${t.healed}`, "praise");
      setTimeout(() => unlockNextGift(true), 650);
      return;
    } else {
      audio.pop();
      showToast(`${pat.emoji} ${pat.needEmoji} ${state.lang === "vi" ? pat.askVi : pat.askKo}`, pat.wordId);
    }
  }

  if (zone === "pool" || zone === "tub") { audio.splash(); spawnBurst(xPct, yPct, "🫧", 6); }
  else audio.drop();

  it.x = xPct;
  it.y = yPct;
  saveState();
}

function toggleMusic() {
  const on = audio.toggleBgm();
  const txt = on ? "🎵 ON" : "🎵";
  if (elBgmBtn) elBgmBtn.textContent = txt;
  if (elMapBgmBtn) elMapBgmBtn.textContent = txt;
}

document.getElementById("btn-back-map").addEventListener("click", () => { audio.click(); showWorldMap(); });
document.getElementById("btn-reset-room").addEventListener("click", () => {
  state.items[state.currentRoom] = deepClone(ROOM_ITEMS_TEMPLATE[state.currentRoom]);
  state.potIngredients = [];
  audio.equip();
  saveState();
  renderRoomFull();
  showToast(ui().resetOk);
});

document.getElementById("btn-room-gift").addEventListener("click", () => unlockNextGift(true));
document.getElementById("btn-map-gift").addEventListener("click", () => { enterRoom("house"); setTimeout(() => unlockNextGift(true), 250); });
document.getElementById("btn-map-play").addEventListener("click", () => enterRoom("house"));
document.getElementById("btn-map-ar").addEventListener("click", openARStudio);
document.getElementById("btn-map-facedoll").addEventListener("click", openFaceDollCreator);
document.getElementById("btn-room-ar").addEventListener("click", openARStudio);
document.getElementById("btn-room-facedoll").addEventListener("click", openFaceDollCreator);
document.getElementById("btn-room-custom").addEventListener("click", openCustomStudio);

document.getElementById("btn-furn-toggle").addEventListener("click", () => {
  state.furnDrawerOpen = !state.furnDrawerOpen;
  elFurnDrawer.classList.toggle("hidden", !state.furnDrawerOpen);
  if (state.furnDrawerOpen) renderFurnCatalog();
  audio.click();
});
document.getElementById("btn-furn-close").addEventListener("click", () => {
  state.furnDrawerOpen = false;
  elFurnDrawer.classList.add("hidden");
  audio.click();
});

document.querySelectorAll("[data-zone-scroll]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const idx = Number(btn.dataset.zoneScroll);
    const maxScroll = Math.max(0, elRoomScroll.scrollWidth - elRoomScroll.clientWidth);
    const target = idx === 0 ? 0 : idx === 1 ? maxScroll * 0.5 : maxScroll;
    elRoomScroll.scrollTo({ left: target, behavior: "smooth" });
    audio.click();
  });
});

document.querySelectorAll("[data-set-lang]").forEach((btn) => {
  btn.addEventListener("click", () => setLanguage(btn.dataset.setLang));
});

document.querySelectorAll("[data-enter-room]").forEach((btn) => btn.addEventListener("click", () => enterRoom(btn.dataset.enterRoom)));
document.querySelectorAll("[data-switch-room]").forEach((btn) => btn.addEventListener("click", () => enterRoom(btn.dataset.switchRoom)));

elBgmBtn.addEventListener("click", toggleMusic);
elMapBgmBtn.addEventListener("click", toggleMusic);
elMuteBtn.addEventListener("click", () => {
  audio.setMuted(!audio.muted);
  elMuteBtn.textContent = audio.muted ? "🔇" : "🔊";
});
if (elBgmBtn) elBgmBtn.textContent = "🎵 ON";
if (elMapBgmBtn) elMapBgmBtn.textContent = "🎵 ON";

elTrayToggle.addEventListener("click", () => {
  state.trayOpen = !state.trayOpen;
  audio.click();
  saveState();
  renderCharacterTray();
});

// Boot!
syncLangUI();
updateGiftBadges();
if (state.view === "room") enterRoom(state.currentRoom);
else showWorldMap();
