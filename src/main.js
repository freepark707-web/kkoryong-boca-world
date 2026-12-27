// ============================================================================
// 🐉✨ 꼬룡이 보카 월드 (Kkoryong Boca World) — 메인 인터랙티브 인형놀이 엔진
// - 토카 보카식 자유 드래그·먹기·입기·잠자기·물놀이·변기·냉장고·선물함
// - 자연 유아학습: 한·베 원어민 발음 · 베이커리 숫자 주문 · 아쿠아리움 치료 · 이젤 색칠 액자 · 무지개 칠판
// ============================================================================

import {
  LANG_UI,
  NUMBERS_BILINGUAL,
  CHARACTERS,
  GIFT_CATALOG,
  ROOM_ITEMS_TEMPLATE,
  BAKERY_ORDERS,
  VET_PATIENTS,
} from "./data.js";
import { BocaAudio } from "./audio.js";
import { renderHumanSvg, renderRoomBackdrop } from "./rooms_svg.js";
import { openEaselModal, openChalkboardModal, openCustomizerModal } from "./learning.js";

const SAVE_KEY = "kkoryong_boca_world_v1";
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
      posture: "stand", // stand | sleep | bath | sit
      mood: c.style ? c.style.mood : "happy",
      style: c.style ? deepClone(c.style) : null,
    };
  }
  return {
    view: "map", // "map" | "room"
    currentRoom: "aquarium",
    lang: "both", // "both" | "ko" | "vi"
    houseNight: false,
    fridgeOpen: false,
    wallArtSvg: "",
    unlockedGifts: [],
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
    return {
      ...base,
      ...parsed,
      chars: { ...base.chars, ...(parsed.chars || {}) },
      items: { ...base.items, ...(parsed.items || {}) },
    };
  } catch (_) {
    return createInitialState();
  }
}

let state = loadState();
audio.langMode = state.lang;

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function ui() {
  return LANG_UI[state.lang] || LANG_UI.both;
}

// DOM Refs
const elMapView = document.getElementById("world-map-view");
const elRoomView = document.getElementById("room-view");
const elRoomStage = document.getElementById("room-stage");
const elRoomTitle = document.getElementById("room-title-pill");
const elTrayBar = document.getElementById("char-tray");
const elTrayList = document.getElementById("tray-list");
const elTrayToggle = document.getElementById("btn-tray-toggle");
const elModalHost = document.getElementById("modal-host");
const elToast = document.getElementById("boca-toast");
const elLangBtn = document.getElementById("btn-lang");
const elMapLangBtn = document.getElementById("btn-map-lang");
const elBgmBtn = document.getElementById("btn-bgm");
const elMapBgmBtn = document.getElementById("btn-map-bgm");
const elMuteBtn = document.getElementById("btn-mute");
const elGiftCount = document.getElementById("gift-count-badge");

let toastTimer = null;
function showToast(msg, speakKo = null, speakVi = null) {
  elToast.textContent = msg;
  elToast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elToast.classList.add("hidden"), 2300);
  if (speakKo || speakVi) audio.speak(speakKo, speakVi);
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

// 🎁 무료 깜짝 선물 열기 (월드맵 + 학습 보상 공통!)
function unlockNextGift(dropIntoRoom = true) {
  const next = GIFT_CATALOG.find((g) => !state.unlockedGifts.includes(g.id));
  const picked = next || GIFT_CATALOG[Math.floor(Math.random() * GIFT_CATALOG.length)];
  if (next) state.unlockedGifts.push(next.id);

  if (dropIntoRoom) {
    const r = state.currentRoom;
    state.items[r] = state.items[r] || [];
    state.items[r].push({
      id: `${picked.id}_${Date.now()}`,
      emoji: picked.emoji,
      kind: picked.kind,
      ko: picked.ko,
      vi: picked.vi,
      x: 44 + Math.random() * 14,
      y: 52 + Math.random() * 12,
    });
  }
  saveState();
  audio.fanfare();
  updateGiftBadges();
  if (state.view === "room") {
    renderRoomActors();
    spawnBurst(50, 50, "🎁", 8);
    spawnBurst(50, 48, picked.emoji, 5);
  }
  showToast(`🎁 ${picked.emoji} ${picked.ko} · ${picked.vi}!`, picked.ko, picked.vi);
}

function updateGiftBadges() {
  const txt = `${state.unlockedGifts.length}/${GIFT_CATALOG.length}`;
  if (elGiftCount) elGiftCount.textContent = txt;
}

function syncLangUI() {
  const t = ui();
  audio.langMode = state.lang;
  if (elLangBtn) elLangBtn.textContent = t.badge;
  if (elMapLangBtn) elMapLangBtn.textContent = t.badge;
  document.getElementById("map-play-label").textContent = t.play;
  document.getElementById("map-gift-label").textContent = t.gift;
  document.getElementById("map-sub-label").textContent = t.sub;
  document.querySelectorAll("[data-room-label]").forEach((el) => {
    const rid = el.dataset.roomLabel;
    el.textContent = t.rooms[rid] || rid;
  });
  if (state.view === "room") {
    elRoomTitle.textContent = t.rooms[state.currentRoom] || state.currentRoom;
  }
}

// ============================================================================
// 🌍 월드맵 <-> 방 전환
// ============================================================================
function showWorldMap() {
  state.view = "map";
  saveState();
  elRoomView.classList.add("hidden");
  elMapView.classList.remove("hidden");
  syncLangUI();
  updateGiftBadges();
}

function enterRoom(roomId) {
  state.view = "room";
  state.currentRoom = roomId;
  saveState();
  elMapView.classList.add("hidden");
  elRoomView.classList.remove("hidden");
  syncLangUI();
  renderRoomFull();
  const t = ui();
  const koName = LANG_UI.ko.rooms[roomId];
  const viName = LANG_UI.vi.rooms[roomId];
  audio.equip();
  audio.speak(koName, viName);
}

// ============================================================================
// 🏠 룸 렌더링 (배경 가구 + 학습 스테이션 + 드래그 액터 + 하단 서랍)
// ============================================================================
function renderRoomFull() {
  elRoomStage.innerHTML = renderRoomBackdrop(state.currentRoom, state);
  bindFurnitureActions();
  renderRoomMiniStations();
  renderRoomActors();
  renderCharacterTray();
}

function renderRoomMiniStations() {
  // 1) 🍩 Bakery Counting Order Bubble & Tray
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
    if (trayEl) {
      trayEl.textContent = ord.emoji.repeat(state.orderServed);
    }
  }

  // 2) 🐬 Aquarium Vet Exam Bed Patient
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
          showToast(`${pat.emoji} ${pat.needEmoji} ${pat.askKo}`, pat.askKo, pat.askVi);
        });
      }
    }
  }
}

function bindFurnitureActions() {
  elRoomStage.querySelectorAll("[data-action]").forEach((el) => {
    el.addEventListener("click", () => {
      const act = el.dataset.action;
      if (act === "fridge") {
        state.fridgeOpen = !state.fridgeOpen;
        audio.pop();
        if (state.fridgeOpen) {
          const treats = [
            { emoji: "🍓", ko: "딸기", vi: "Quả dâu tây" },
            { emoji: "🍉", ko: "수박", vi: "Dưa hấu" },
            { emoji: "🍩", ko: "도넛", vi: "Bánh donut" },
            { emoji: "🍦", ko: "아이스크림", vi: "Kem ốc quế" },
          ];
          const pick = treats[Math.floor(Math.random() * treats.length)];
          state.items.house.push({
            id: `fr_${Date.now()}`,
            emoji: pick.emoji,
            kind: "food",
            ko: pick.ko,
            vi: pick.vi,
            x: 17 + Math.random() * 14,
            y: 56 + Math.random() * 12,
          });
          showToast(`❄️ ${pick.emoji} ${pick.ko} · ${pick.vi}`, pick.ko, pick.vi);
        }
        saveState();
        renderRoomFull();
      } else if (act === "lamp") {
        state.houseNight = !state.houseNight;
        audio.click();
        saveState();
        renderRoomFull();
        showToast(state.houseNight ? "🌙 밤이 되었어요! · Ban đêm rồi!" : "☀️ 아침이에요! · Buổi sáng rồi!",
          state.houseNight ? "밤이에요! 잘 자요!" : "아침이에요! 안녕!",
          state.houseNight ? "Ban đêm rồi! Chúc ngủ ngon!" : "Buổi sáng rồi! Xin chào!");
      } else if (act === "toilet") {
        audio.flush();
        spawnBurst(93, 72, "🫧", 9);
        showToast("🚽 쏴아아~ 시원해요! · Xả nước ầm ầm!", "화장실 물 내리기!", "Xả nước nào!");
      } else if (act === "open-easel") {
        audio.pop();
        openEaselModal({
          container: elModalHost,
          audio,
          uiText: ui(),
          onHangArt: (svgMarkup, earnGift) => {
            state.wallArtSvg = svgMarkup;
            saveState();
            renderRoomFull();
            spawnBurst(38, 22, "✨", 8);
            if (earnGift) unlockNextGift(true);
            else showToast("🖼️ 내 방 벽에 걸렸어요! · Đã treo lên tường!");
          },
        });
      } else if (act === "open-board") {
        audio.pop();
        openChalkboardModal({
          container: elModalHost,
          audio,
          uiText: ui(),
          onCompleteGlyph: (didDraw) => {
            if (didDraw) unlockNextGift(true);
            else showToast(ui().doneTrace);
          },
        });
      } else if (act === "open-customizer") {
        audio.pop();
        const humans = CHARACTERS.filter((c) => c.kind === "human").map((c) => ({
          ...c,
          style: state.chars[c.id].style,
        }));
        openCustomizerModal({
          container: elModalHost,
          humanChars: humans,
          audio,
          uiText: ui(),
          onUpdateStyle: (cid, newStyle) => {
            state.chars[cid].style = deepClone(newStyle);
            saveState();
            renderRoomActors();
            renderCharacterTray();
          },
        });
      } else if (act === "say-seal") {
        audio.splash();
        spawnBurst(25, 34, "💖", 5);
        showToast("🦭 물개 · Hải cẩu!", "물개!", "Hải cẩu!");
      } else if (act === "say-fish") {
        audio.splash();
        spawnBurst(18, 25, "🫧", 6);
        showToast("🐠 물고기 · Con cá!", "물고기!", "Con cá!");
      } else if (act === "say-whale") {
        audio.splash();
        spawnBurst(14, 18, "💧", 6);
        showToast("🐳 고래 · Cá voi!", "고래!", "Cá voi!");
      } else if (act === "register") {
        audio.ding();
        spawnBurst(86, 48, "🪙", 7);
        showToast("🏧 띵동! 감사합니다! · Ting ting! Cảm ơn!", "띵동! 감사합니다!", "Cảm ơn quý khách!");
      } else if (act === "dryer") {
        audio.splash();
        spawnBurst(74, 48, "✨", 8);
        showToast("💨 슝슝~ 예쁜 머리! · Sấy tóc thật xinh!", "머리 말리기 슝슝!", "Sấy tóc thật xinh!");
      } else if (act === "repeat-order") {
        const ord = BAKERY_ORDERS[state.orderIdx % BAKERY_ORDERS.length];
        audio.pop();
        showToast(`${ord.emoji.repeat(ord.count)} ${ord.ko}`, ord.ko, ord.vi);
      } else if (act === "blender") {
        audio.splash();
        spawnBurst(78, 45, "🥤", 6);
      }
    });
  });
}

function renderRoomActors() {
  // Remove previous actors while preserving room backdrop
  elRoomStage.querySelectorAll(".actor").forEach((el) => el.remove());

  // 1) Characters currently in this room
  for (const c of CHARACTERS) {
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

    const hatHtml = cs.hat
      ? `<button type="button" class="worn-hat" title="벗기">${cs.hat}</button>`
      : "";
    const zzzHtml = cs.posture === "sleep" ? `<div class="posture-fx">💤</div>` : "";
    const bathHtml = cs.posture === "bath" ? `<div class="posture-fx">🫧</div>` : "";

    el.innerHTML = `${hatHtml}${zzzHtml}${bathHtml}<div class="char-body">${visual}</div>`;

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

    attachDraggable(el, "char", c.id);
    elRoomStage.appendChild(el);
  }

  // 2) Items currently in this room
  const roomItems = state.items[state.currentRoom] || [];
  for (const it of roomItems) {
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

// ============================================================================
// 👧 하단 토카 보카 스타일 캐릭터 서랍 (방 <-> 서랍 이동!)
// ============================================================================
function renderCharacterTray() {
  elTrayBar.classList.toggle("collapsed", !state.trayOpen);
  elTrayToggle.textContent = state.trayOpen ? "▼" : "▲ 👧";
  elTrayList.innerHTML = "";

  for (const c of CHARACTERS) {
    const cs = state.chars[c.id];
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
      <span class="tray-name">${state.lang === "vi" ? c.nameVi : c.nameKo}</span>
    `;
    btn.addEventListener("click", () => {
      if (cs.room === state.currentRoom) {
        // Put back in tray
        cs.room = "tray";
        cs.posture = "stand";
        audio.drop();
      } else {
        // Pop right into the room!
        cs.room = state.currentRoom;
        cs.posture = "stand";
        cs.x = 24 + Math.random() * 52;
        cs.y = 66 + Math.random() * 8;
        audio.pop();
        audio.speak(c.greetKo, c.greetVi);
      }
      saveState();
      renderRoomActors();
      renderCharacterTray();
    });
    elTrayList.appendChild(btn);
  }
}

// ============================================================================
// 🖐️ 60fps 터치·마우스 통합 드래그 & 스마트 상호작용 엔진
// ============================================================================
function attachDraggable(el, type, id) {
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let origLeftPct = 0;
  let origTopPct = 0;

  el.addEventListener("pointerdown", (ev) => {
    if (ev.target.closest(".worn-hat")) return;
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
      if (it) showToast(`${it.emoji} ${it.ko} · ${it.vi}`, it.ko, it.vi);
    }
  });

  el.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    ev.preventDefault();
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    if (Math.hypot(dx, dy) > 6) moved = true;
    const rect = elRoomStage.getBoundingClientRect();
    const nx = Math.max(5, Math.min(95, origLeftPct + (dx / rect.width) * 100));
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
      // Tap interaction!
      if (type === "char") {
        const c = CHARACTERS.find((x) => x.id === id);
        const cs = state.chars[id];
        const moods = ["happy", "love", "surprised", "sleepy"];
        cs.mood = moods[(moods.indexOf(cs.mood) + 1) % moods.length];
        saveState();
        renderRoomActors();
        spawnBurst(xPct, yPct - 10, "💖", 4);
        if (c) showToast(`${c.nameKo}: ${c.greetKo}`, c.greetKo, c.greetVi);
      }
      return;
    }

    if (type === "char") {
      handleCharDrop(id, xPct, yPct, ev.clientX, ev.clientY);
    } else {
      handleItemDrop(id, xPct, yPct, ev.clientX, ev.clientY);
    }
  };

  el.addEventListener("pointerup", finishDrag);
  el.addEventListener("pointercancel", finishDrag);
}

function hitZoneAt(clientX, clientY) {
  const zones = elRoomStage.querySelectorAll(".drop-zone");
  for (const z of zones) {
    const r = z.getBoundingClientRect();
    if (clientX >= r.left - 14 && clientX <= r.right + 14 && clientY >= r.top - 14 && clientY <= r.bottom + 14) {
      return z.dataset.zone;
    }
  }
  return null;
}

function hitCharAt(clientX, clientY) {
  const chars = elRoomStage.querySelectorAll(".actor-char");
  for (const cEl of chars) {
    const r = cEl.getBoundingClientRect();
    if (clientX >= r.left - 12 && clientX <= r.right + 12 && clientY >= r.top - 12 && clientY <= r.bottom + 12) {
      return cEl.dataset.actorId;
    }
  }
  return null;
}

function handleCharDrop(charId, xPct, yPct, clientX, clientY) {
  const cs = state.chars[charId];
  // Check if dropped onto bottom Character Tray -> store in tray!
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
    showToast("💤 쿨쿨 잘 자요~ · Ngủ ngon nhé!", "잘 자요!", "Ngủ ngon nhé!");
  } else if (zone === "tub" || zone === "pool") {
    cs.posture = "bath";
    audio.splash();
    spawnBurst(xPct, yPct - 8, "🫧", 8);
    showToast("🫧 첨벙첨벙 신나요! · Tắm mát quá!", "첨벙첨벙 물놀이!", "Tắm mát quá!");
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

  // 1) Dropped onto a Character -> Eat Food / Equip Hat / Cuddle Toy!
  const targetCharId = hitCharAt(clientX, clientY);
  if (targetCharId) {
    const cs = state.chars[targetCharId];
    const meta = CHARACTERS.find((c) => c.id === targetCharId);
    if (it.kind === "food") {
      audio.chomp();
      cs.mood = "yum";
      spawnBurst(cs.x, cs.y - 10, "💖", 7);
      showToast(`😋 냠냠! ${it.emoji} ${it.ko} 맛있어요! · Ngon quá!`, `${it.ko}! 냠냠 맛있어요!`, `${it.vi}! Ngon quá!`);
      // Respawn bakery treats gently so kids never run out
      if (state.currentRoom === "bakery") {
        const orig = ROOM_ITEMS_TEMPLATE.bakery.find((x) => x.id === it.id);
        if (orig) {
          it.x = orig.x;
          it.y = orig.y;
        }
      } else {
        roomList.splice(idx, 1);
      }
      saveState();
      renderRoomActors();
      return;
    }
    if (it.kind === "hat") {
      cs.hat = it.emoji;
      audio.equip();
      spawnBurst(cs.x, cs.y - 14, "✨", 7);
      showToast(`✨ ${meta.nameKo}에게 ${it.emoji} ${it.ko} 착용!`, `${it.ko} 잘 어울려요!`, `${it.vi} xinh quá!`);
      it.x = xPct;
      it.y = yPct;
      saveState();
      renderRoomActors();
      renderCharacterTray();
      return;
    }
    // Toy / pet cuddle
    audio.equip();
    spawnBurst(cs.x, cs.y - 10, "💖", 6);
    showToast(`💖 ${it.emoji} ${it.ko} · ${it.vi}!`, it.ko, it.vi);
  }

  // 2) Dropped onto Bakery Counting Serving Tray (Stealth Number Learning!)
  const zone = hitZoneAt(clientX, clientY);
  if (state.currentRoom === "bakery" && zone === "tray") {
    const ord = BAKERY_ORDERS[state.orderIdx % BAKERY_ORDERS.length];
    if (it.foodType === ord.foodType) {
      state.orderServed += 1;
      const num = NUMBERS_BILINGUAL[state.orderServed];
      // Snap food back to display shelf so kids can keep counting freely!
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
        if (num) showToast(`🔢 ${state.orderServed} (${num.ko} · ${num.vi})`, num.ko, num.vi);
        saveState();
        renderRoomMiniStations();
        renderRoomActors();
        return;
      }
    } else {
      audio.pop();
      showToast(`😊 ${ord.emoji} ${ord.ko}`, ord.ko, ord.vi);
    }
  }

  // 3) Dropped onto Bakery Fruit Blender -> Make Smoothie!
  if (state.currentRoom === "bakery" && zone === "blender" && it.kind === "food") {
    audio.splash();
    spawnBurst(78, 45, "🥤", 8);
    roomList.push({
      id: `sm_${Date.now()}`,
      emoji: "🥤",
      kind: "food",
      ko: "과일 주스",
      vi: "Sinh tố trái cây",
      x: 78 + (Math.random() - 0.5) * 8,
      y: 66,
    });
    showToast("🥤 위잉~ 달콤 과일 주스 완성! · Sinh tố xong rồi!", "과일 주스 완성!", "Sinh tố trái cây xong rồi!");
    saveState();
    renderRoomActors();
    return;
  }

  // 4) Dropped onto Aquarium Vet Exam Bed -> Heal Sea Patient (Stealth Vocabulary!)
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
      showToast(`💖 ${pat.emoji} ${ui().healed}`, `${pat.ko}가 다 나았어요! 고마워요!`, `${pat.vi} khỏe rồi! Cảm ơn bé!`);
      setTimeout(() => unlockNextGift(true), 650);
      return;
    } else {
      audio.pop();
      showToast(`${pat.emoji} ${pat.needEmoji} ${pat.askKo}`, pat.askKo, pat.askVi);
    }
  }

  // 5) Dropped into Pool or Bathtub -> Splash!
  if (zone === "pool" || zone === "tub") {
    audio.splash();
    spawnBurst(xPct, yPct, "🫧", 6);
  } else {
    audio.drop();
  }

  it.x = xPct;
  it.y = yPct;
  saveState();
}

// ============================================================================
// 🎛️ 상단 버튼 & 이벤트 바인딩
// ============================================================================
function cycleLang() {
  const order = ["both", "ko", "vi"];
  state.lang = order[(order.indexOf(state.lang) + 1) % order.length];
  audio.click();
  saveState();
  syncLangUI();
  if (state.view === "room") renderCharacterTray();
}

function toggleMusic() {
  const on = audio.toggleBgm();
  const txt = on ? "🎵 ON" : "🎵";
  if (elBgmBtn) elBgmBtn.textContent = txt;
  if (elMapBgmBtn) elMapBgmBtn.textContent = txt;
}

document.getElementById("btn-back-map").addEventListener("click", () => {
  audio.click();
  showWorldMap();
});

document.getElementById("btn-reset-room").addEventListener("click", () => {
  state.items[state.currentRoom] = deepClone(ROOM_ITEMS_TEMPLATE[state.currentRoom]);
  audio.equip();
  saveState();
  renderRoomFull();
  showToast(ui().resetOk);
});

document.getElementById("btn-room-gift").addEventListener("click", () => unlockNextGift(true));
document.getElementById("btn-map-gift").addEventListener("click", () => {
  enterRoom("house");
  setTimeout(() => unlockNextGift(true), 250);
});

document.getElementById("btn-map-play").addEventListener("click", () => enterRoom("aquarium"));
document.querySelectorAll("[data-enter-room]").forEach((btn) => {
  btn.addEventListener("click", () => enterRoom(btn.dataset.enterRoom));
});

elLangBtn.addEventListener("click", cycleLang);
elMapLangBtn.addEventListener("click", cycleLang);
elBgmBtn.addEventListener("click", toggleMusic);
elMapBgmBtn.addEventListener("click", toggleMusic);

elMuteBtn.addEventListener("click", () => {
  audio.muted = !audio.muted;
  elMuteBtn.textContent = audio.muted ? "🔇" : "🔊";
});

elTrayToggle.addEventListener("click", () => {
  state.trayOpen = !state.trayOpen;
  audio.click();
  saveState();
  renderCharacterTray();
});

document.getElementById("btn-room-custom").addEventListener("click", () => {
  audio.pop();
  const humans = CHARACTERS.filter((c) => c.kind === "human").map((c) => ({
    ...c,
    style: state.chars[c.id].style,
  }));
  openCustomizerModal({
    container: elModalHost,
    humanChars: humans,
    audio,
    uiText: ui(),
    onUpdateStyle: (cid, newStyle) => {
      state.chars[cid].style = deepClone(newStyle);
      saveState();
      renderRoomActors();
      renderCharacterTray();
    },
  });
});

// Quick Room Switcher Pills in Top Bar
document.querySelectorAll("[data-switch-room]").forEach((btn) => {
  btn.addEventListener("click", () => enterRoom(btn.dataset.switchRoom));
});

// Boot!
syncLangUI();
updateGiftBadges();
if (state.view === "room") {
  enterRoom(state.currentRoom);
} else {
  showWorldMap();
}
