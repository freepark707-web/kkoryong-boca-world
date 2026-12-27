// ============================================================================
// 📸 내 얼굴 인형 만들기 스튜디오 (토카보카에 절대 없는 킬러 기능!)
// - 태블릿 전면 카메라로 얼굴 찰칵 (또는 갤러리 사진 선택)
// - 동그랗게 크롭된 실제 아기 얼굴이 커스텀 인형 몸(공주드레스·인어꼬리·의사복 등)에 쏙!
// - 서버 전송 0% · 기기 localStorage 전용 저장!
// ============================================================================

import { renderHumanSvg } from "./rooms_svg.js";

export function openFaceDollStudio({ container, audio, existingCount, onCreateDoll }) {
  let stream = null;
  let capturedDataUrl = null;
  let dollName = existingCount === 0 ? "나 (우리 아기)" : existingCount === 1 ? "엄마" : "아빠";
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
        <h2>📸 내 얼굴 인형 만들기 · Tạo Búp Bê Mặt Bé!</h2>
        <button type="button" class="modal-x" id="fd-close">✕</button>
      </div>
      <div class="fd-grid">
        <div class="fd-cam-col">
          <div class="fd-cam-frame" id="fd-cam-frame">
            <video id="fd-video" autoplay playsinline muted></video>
            <div class="fd-face-guide"></div>
            <img id="fd-snap-img" class="hidden" alt="내 얼굴" />
          </div>
          <div class="fd-cam-btns">
            <button type="button" class="boca-btn pink" id="fd-snap-btn">📸 얼굴 찰칵!</button>
            <label class="boca-btn amber" style="cursor:pointer">🖼️ 사진 선택<input type="file" id="fd-file" accept="image/*" hidden /></label>
          </div>
          <p class="fd-hint">🔒 사진은 내 기기에만 저장돼요! (서버 전송 0%)</p>
        </div>

        <div class="fd-preview-col">
          <div class="fd-doll-preview" id="fd-doll-preview"></div>
          <input type="text" id="fd-name" class="fd-name-input" value="${dollName}" maxlength="12" placeholder="인형 이름" />
          <div class="ctrl-row" id="fd-outfits">
            <button type="button" class="mini-pill active" data-out="dress">👗 공주드레스</button>
            <button type="button" class="mini-pill" data-out="mermaid">🧜‍♀️ 인어꼬리</button>
            <button type="button" class="mini-pill" data-out="overalls">👖 멜빵바지</button>
            <button type="button" class="mini-pill" data-out="vet">🥼 의사복</button>
          </div>
          <div class="ctrl-row" id="fd-colors">
            ${["#f472b6", "#38bdf8", "#a855f7", "#4ade80", "#facc15", "#fb7185"].map((c, i) =>
              `<button type="button" class="dot-btn ${i === 0 ? "active" : ""}" data-col="${c}" style="background:${c}"></button>`
            ).join("")}
          </div>
          <button type="button" class="boca-btn green" id="fd-save-btn">✨ 우리 집에 데려가기!</button>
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

  // Start live front camera automatically
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 480 }, height: { ideal: 480 } }, audio: false })
      .then((s) => {
        stream = s;
        videoEl.srcObject = s;
      })
      .catch(() => {
        container.querySelector(".fd-hint").textContent = "📷 카메라 권한이 없으면 [🖼️ 사진 선택]으로 얼굴을 고를 수 있어요!";
      });
  }

  // Snap circle face photo from live video
  container.querySelector("#fd-snap-btn").addEventListener("click", () => {
    if (!videoEl.videoWidth) {
      audio.click();
      return;
    }
    const c = document.createElement("canvas");
    c.width = 200;
    c.height = 200;
    const ctx = c.getContext("2d");
    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    const side = Math.min(vw, vh) * 0.72;
    const sx = (vw - side) / 2;
    const sy = (vh - side) / 2;
    // Mirror horizontally so it matches selfie preview
    ctx.translate(200, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(videoEl, sx, sy, side, side, 0, 0, 200, 200);
    capturedDataUrl = c.toDataURL("image/jpeg", 0.84);
    snapImg.src = capturedDataUrl;
    snapImg.classList.remove("hidden");
    audio.fanfare();
    audio.speak("우와! 내 얼굴 인형 찰칵!", "Chụp ảnh búp bê xinh quá!");
    refreshPreview();
  });

  // Gallery upload fallback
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
    const nm = (nameInput.value || "내 인형").trim();
    audio.fanfare();
    onCreateDoll({
      nameKo: nm,
      nameVi: nm,
      style: { ...style, facePhoto: capturedDataUrl },
    });
    closeModal();
  });

  container.querySelector("#fd-close").addEventListener("click", () => {
    audio.click();
    closeModal();
  });
}
