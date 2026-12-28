// ============================================================================
// 📸 내 얼굴 인형 만들기 스튜디오 (🇰🇷 한국어 / 🇻🇳 Tiếng Việt 100% 분리!)
// ============================================================================

import { renderHumanSvg } from "./rooms_svg.js";

export function openFaceDollStudio({ container, audio, lang, uiText, existingCount, onCreateDoll }) {
  let stream = null;
  let capturedDataUrl = null;
  const defs = uiText.faceDefaultNames;
  const dollName = defs[Math.min(existingCount, defs.length - 1)];
  const co = uiText.customOpts;
  const style = {
    skin: "#ffd8be",
    hairStyle: "pigtails",
    hairColor: "#6d4c41",
    outfit: "dress",
    outfitColor: "#f472b6",
    acc: "ribbon",
    mood: "happy",
  };

  const stopCam = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
  };
  const closeModal = () => {
    stopCam();
    container.classList.add("hidden");
  };

  container.classList.remove("hidden");
  container.innerHTML = `
    <div class="modal-card modal-wide">
      <div class="modal-head">
        <h2>${uiText.faceTitle}</h2>
        <button type="button" class="modal-x" id="fd-close">✕</button>
      </div>
      <div class="fd-grid">
        <div class="fd-cam-col">
          <div class="fd-cam-frame" id="fd-cam-frame">
            <video id="fd-video" autoplay playsinline muted></video>
            <div class="fd-face-guide"></div>
            <img id="fd-snap-img" class="hidden" alt="face" />
          </div>
          <div class="fd-cam-btns">
            <button type="button" class="boca-btn pink" id="fd-snap-btn">${uiText.faceSnap}</button>
            <label class="boca-btn amber" style="cursor:pointer">${uiText.facePick}<input type="file" id="fd-file" accept="image/*" hidden /></label>
          </div>
          <p class="fd-hint">${uiText.faceHint}</p>
        </div>

        <div class="fd-preview-col">
          <div class="fd-doll-preview" id="fd-doll-preview"></div>
          <input type="text" id="fd-name" class="fd-name-input" value="${dollName}" maxlength="14" placeholder="${uiText.facePlaceholder}" />
          <div class="ctrl-row" id="fd-outfits">
            <button type="button" class="mini-pill active" data-out="dress">${co.dress}</button>
            <button type="button" class="mini-pill" data-out="mermaid">${co.mermaid}</button>
            <button type="button" class="mini-pill" data-out="overalls">${co.overalls}</button>
            <button type="button" class="mini-pill" data-out="vet">${co.vet}</button>
          </div>
          <div class="ctrl-row" id="fd-colors">
            ${["#f472b6", "#38bdf8", "#a855f7", "#4ade80", "#facc15", "#fb7185"].map((c, i) =>
              `<button type="button" class="dot-btn ${i === 0 ? "active" : ""}" data-col="${c}" style="background:${c}"></button>`
            ).join("")}
          </div>
          <button type="button" class="boca-btn green" id="fd-save-btn">${uiText.faceSave}</button>
        </div>
      </div>
    </div>
  `;

  const videoEl = container.querySelector("#fd-video");
  const snapImg = container.querySelector("#fd-snap-img");
  const previewBox = container.querySelector("#fd-doll-preview");
  const nameInput = container.querySelector("#fd-name");

  const refreshPreview = () => {
    previewBox.innerHTML = renderHumanSvg({ ...style, facePhoto: capturedDataUrl });
  };
  refreshPreview();

  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 480 }, height: { ideal: 480 } }, audio: false })
      .then((s) => { stream = s; videoEl.srcObject = s; })
      .catch(() => {});
  }

  container.querySelector("#fd-snap-btn").addEventListener("click", () => {
    if (!videoEl.videoWidth) { audio.click(); return; }
    const c = document.createElement("canvas");
    c.width = 200;
    c.height = 200;
    const ctx = c.getContext("2d");
    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    const side = Math.min(vw, vh) * 0.72;
    ctx.translate(200, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(videoEl, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, 200, 200);
    capturedDataUrl = c.toDataURL("image/jpeg", 0.84);
    snapImg.src = capturedDataUrl;
    snapImg.classList.remove("hidden");
    audio.fanfare();
    audio.playWord("react_transform");
    refreshPreview();
  });

  container.querySelector("#fd-file").addEventListener("change", (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = 200;
        c.height = 200;
        const ctx = c.getContext("2d");
        const side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 200, 200);
        capturedDataUrl = c.toDataURL("image/jpeg", 0.84);
        snapImg.src = capturedDataUrl;
        snapImg.classList.remove("hidden");
        audio.equip();
        refreshPreview();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  container.querySelectorAll("#fd-outfits [data-out]").forEach((b) => {
    b.addEventListener("click", () => {
      style.outfit = b.dataset.out;
      container.querySelectorAll("#fd-outfits .mini-pill").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      audio.pop();
      refreshPreview();
    });
  });

  container.querySelectorAll("#fd-colors [data-col]").forEach((b) => {
    b.addEventListener("click", () => {
      style.outfitColor = b.dataset.col;
      container.querySelectorAll("#fd-colors .dot-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      audio.pop();
      refreshPreview();
    });
  });

  container.querySelector("#fd-save-btn").addEventListener("click", () => {
    const nm = (nameInput.value || dollName).trim();
    audio.fanfare();
    onCreateDoll({ nameKo: nm, nameVi: nm, style: { ...style, facePhoto: capturedDataUrl } });
    closeModal();
  });

  container.querySelector("#fd-close").addEventListener("click", () => { audio.click(); closeModal(); });
}
