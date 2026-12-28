// ============================================================================
// 📸 PART B — 라이브 카메라 AR 꼬룡이 펫 & 케이크 먹방 (🇰🇷/🇻🇳 완전 분리!)
// ============================================================================

const AR_BROTHERS = [
  { id: "kkoryong",   wordId: "kkoryong",   nameKo: "꼬룡이", nameVi: "Kkoryong",   asset: "assets/kkoryong.png" },
  { id: "ttungryong", wordId: "ttungryong", nameKo: "뚱룡이", nameVi: "Ttungryong", asset: "assets/ttungryong.png" },
  { id: "gwiryeong",  wordId: "gwiryeong",  nameKo: "귀룡이", nameVi: "Gwiryeong",  asset: "assets/gwiryeong.png" },
  { id: "naryong",    wordId: "naryong",    nameKo: "나룡이", nameVi: "Naryong",    asset: "assets/naryong.png" },
];

const FALLING_TREATS = [
  { emoji: "🍩", wordId: "donut" },
  { emoji: "🍓", wordId: "strawberry" },
  { emoji: "🍰", wordId: "cake" },
  { emoji: "🍦", wordId: "icecream" },
  { emoji: "🍕", wordId: "pizza" },
  { emoji: "🫧", wordId: "soap" },
];

export class KkoryongARStudio {
  constructor(mountEl, audio, onGiftEarned, onExit) {
    this.mountEl = mountEl;
    this.audio = audio;
    this.onGiftEarned = onGiftEarned;
    this.onExit = onExit;
    this.stream = null;
    this.rafId = null;
    this.active = false;
    this.petIdx = 0;
    this.petX = 0.5;
    this.petY = 0.68;
    this.petHat = "👑";
    this.petHappy = 0;
    this.score = 0;
    this.falling = [];
    this.particles = [];
    this.petImages = {};
    this.lastSpawn = 0;
    this.lang = "ko";
    this.uiText = null;

    for (const b of AR_BROTHERS) {
      const img = new Image();
      img.src = b.asset;
      this.petImages[b.id] = img;
    }
  }

  open(lang = "ko", uiText = null) {
    this.lang = lang;
    this.uiText = uiText;
    this.active = true;
    this.score = 0;
    this.falling = [];
    this.particles = [];
    this.mountEl.classList.remove("hidden");
    const acts = uiText.arActs;
    this.mountEl.innerHTML = `
      <div class="ar-shell">
        <video id="ar-video" autoplay playsinline muted class="ar-hidden-video"></video>
        <canvas id="ar-canvas" class="ar-canvas"></canvas>

        <div class="ar-top">
          <button type="button" class="toca-circle orange" id="ar-back">⬅</button>
          <div class="ar-score-pill" id="ar-score">${uiText.arScore}: 0 / 5</div>
          <div class="ar-top-right">
            <a href="https://freepark707-web.github.io/kkoryong-face-battle/" target="_blank" rel="noopener" class="boca-btn amber" style="text-decoration:none;padding:6px 14px;font-size:13px;">${uiText.arFaceGame}</a>
            <button type="button" class="toca-circle pink" id="ar-snap">📸</button>
          </div>
        </div>

        <div class="ar-pet-bar">
          ${AR_BROTHERS.map((b, i) => `
            <button type="button" class="ar-pet-btn ${i === this.petIdx ? "active" : ""}" data-pidx="${i}">
              <img src="${b.asset}" alt="${b.nameKo}" />
              <span>${lang === "vi" ? b.nameVi : b.nameKo}</span>
            </button>
          `).join("")}
        </div>

        <div class="ar-action-bar">
          <button type="button" class="ar-act-btn" data-act="feed">${acts.feed}</button>
          <button type="button" class="ar-act-btn" data-act="bubble">${acts.bubble}</button>
          <button type="button" class="ar-act-btn" data-act="hat">${acts.hat}</button>
          <button type="button" class="ar-act-btn" data-act="pet">${acts.pet}</button>
        </div>
      </div>
    `;

    this.video = this.mountEl.querySelector("#ar-video");
    this.canvas = this.mountEl.querySelector("#ar-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.scoreEl = this.mountEl.querySelector("#ar-score");

    this._resize();
    this._onResize = () => this._resize();
    window.addEventListener("resize", this._onResize);

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 540 } }, audio: false })
        .then((s) => {
          if (!this.active) { s.getTracks().forEach((t) => t.stop()); return; }
          this.stream = s;
          this.video.srcObject = s;
        })
        .catch(() => {});
    }

    this.canvas.addEventListener("pointerdown", (ev) => {
      const r = this.canvas.getBoundingClientRect();
      const nx = (ev.clientX - r.left) / r.width;
      const ny = (ev.clientY - r.top) / r.height;
      for (let i = this.falling.length - 1; i >= 0; i--) {
        const f = this.falling[i];
        if (Math.hypot((f.x - nx) * r.width, (f.y - ny) * r.height) < 52) {
          this._catchTreat(f, i);
          return;
        }
      }
      this.petX = Math.max(0.14, Math.min(0.86, nx));
      this.petY = Math.max(0.28, Math.min(0.76, ny));
      this.petHappy = 1.0;
      this.audio.pop();
      this._spawnParticles(this.petX, this.petY - 0.08, "✨", 5);
    });

    this.mountEl.querySelector("#ar-back").addEventListener("click", () => {
      this.audio.click();
      this.close();
    });

    this.mountEl.querySelectorAll("[data-pidx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.petIdx = Number(btn.dataset.pidx);
        this.mountEl.querySelectorAll("[data-pidx]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const bro = AR_BROTHERS[this.petIdx];
        this.petHappy = 1.0;
        this.audio.equip();
        this.audio.playWord(bro.wordId);
        this._spawnParticles(this.petX, this.petY, "💖", 7);
      });
    });

    const hats = ["👑", "🦄", "🎀", "🕶️", "🎩", ""];
    this.mountEl.querySelectorAll("[data-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = btn.dataset.act;
        this.petHappy = 1.0;
        if (a === "feed") {
          this.audio.chomp();
          this.audio.playWord("react_yummy");
          this._spawnParticles(this.petX, this.petY - 0.08, "🍩", 6);
          this._spawnParticles(this.petX, this.petY - 0.05, "💖", 5);
        } else if (a === "bubble") {
          this.audio.splash();
          this.audio.playWord("soap");
          this._spawnParticles(0.5, 0.5, "🫧", 14);
        } else if (a === "hat") {
          this.petHat = hats[(hats.indexOf(this.petHat) + 1) % hats.length];
          this.audio.equip();
          this.audio.playWord("crown");
          this._spawnParticles(this.petX, this.petY - 0.14, "✨", 6);
        } else if (a === "pet") {
          this.audio.fanfare();
          this.audio.playWord("react_giggle");
          this._spawnParticles(this.petX, this.petY - 0.1, "💖", 10);
        }
      });
    });

    this.mountEl.querySelector("#ar-snap").addEventListener("click", () => {
      this.audio.fanfare();
      try {
        const url = this.canvas.toDataURL("image/jpeg", 0.92);
        const a = document.createElement("a");
        a.href = url;
        a.download = `kkoryong_ar_${Date.now()}.jpg`;
        a.click();
      } catch (_) {}
    });

    this.lastSpawn = performance.now();
    this._loop(performance.now());
  }

  _catchTreat(f, idx) {
    this.falling.splice(idx, 1);
    this.score += 1;
    this.petHappy = 1.0;
    this.audio.chomp();
    this.audio.playWord(f.wordId);
    this._spawnParticles(f.x, f.y, "💖", 7);
    const mod = this.score % 5;
    if (mod === 0) {
      this.scoreEl.textContent = `${this.uiText.arCakeDone} (${this.score})`;
      this.audio.fanfare();
      this._spawnParticles(0.5, 0.45, "🎂", 10);
      this._spawnParticles(0.5, 0.45, "🎁", 8);
      if (this.onGiftEarned) this.onGiftEarned();
    } else {
      this.scoreEl.textContent = `${this.uiText.arScore}: ${mod} / 5 (${this.score})`;
    }
  }

  _spawnParticles(nx, ny, emoji, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: nx, y: ny,
        vx: (Math.random() - 0.5) * 0.012,
        vy: -0.008 - Math.random() * 0.014,
        emoji,
        life: 1.0,
      });
    }
  }

  _resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  _loop(now) {
    if (!this.active) return;
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    if (this.video && this.video.readyState >= 2 && this.video.videoWidth > 0) {
      ctx.save();
      ctx.filter = "brightness(1.06) contrast(1.05) saturate(1.14)";
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
      const vr = this.video.videoWidth / this.video.videoHeight;
      const cr = W / H;
      let dw = W, dh = H, dx = 0, dy = 0;
      if (cr > vr) { dh = W / vr; dy = (H - dh) / 2; }
      else { dw = H * vr; dx = (W - dw) / 2; }
      ctx.drawImage(this.video, dx, dy, dw, dh);
      ctx.restore();
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#7dd3fc");
      grad.addColorStop(1, "#fbcfe8");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    if (now - this.lastSpawn > 1400 && this.falling.length < 6) {
      this.lastSpawn = now;
      const tr = FALLING_TREATS[Math.floor(Math.random() * FALLING_TREATS.length)];
      this.falling.push({
        ...tr,
        x: 0.14 + Math.random() * 0.72,
        y: -0.05,
        vy: 0.0032 + Math.random() * 0.0022,
      });
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = this.falling.length - 1; i >= 0; i--) {
      const f = this.falling[i];
      f.y += f.vy;
      if (Math.hypot((f.x - this.petX) * W, (f.y - this.petY) * H) < 75) {
        this._catchTreat(f, i);
        continue;
      }
      if (f.y > 1.08) { this.falling.splice(i, 1); continue; }
      ctx.font = "48px sans-serif";
      ctx.fillText(f.emoji, f.x * W, f.y * H);
    }

    const bro = AR_BROTHERS[this.petIdx];
    const img = this.petImages[bro.id];
    const bob = Math.sin(now * 0.006) * 8;
    const happyPop = this.petHappy > 0 ? Math.sin(this.petHappy * Math.PI) * 0.22 : 0;
    this.petHappy = Math.max(0, this.petHappy - 0.035);
    const sz = Math.min(W, H) * 0.26 * (1 + happyPop);
    const px = this.petX * W;
    const py = this.petY * H + bob;

    if (img && img.complete && img.naturalWidth > 0) {
      const ar = img.naturalWidth / img.naturalHeight;
      const dw = sz * ar;
      const dh = sz;
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.35)";
      ctx.shadowBlur = 16;
      ctx.drawImage(img, px - dw / 2, py - dh / 2, dw, dh);
      ctx.restore();
      if (this.petHat) {
        ctx.font = `${Math.round(sz * 0.34)}px sans-serif`;
        ctx.fillText(this.petHat, px, py - dh * 0.56);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life -= 0.024;
      if (pt.life <= 0) { this.particles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.font = "34px sans-serif";
      ctx.fillText(pt.emoji, pt.x * W, pt.y * H);
      ctx.restore();
    }

    this.rafId = requestAnimationFrame((t) => this._loop(t));
  }

  close() {
    this.active = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.stream) { this.stream.getTracks().forEach((t) => t.stop()); this.stream = null; }
    window.removeEventListener("resize", this._onResize);
    this.mountEl.classList.add("hidden");
    this.mountEl.innerHTML = "";
    if (this.onExit) this.onExit();
  }
}
