// ============================================================================
// 🔊 토카보카 스타일 귀여운 Web Audio 효과음 + 한/베 원어민 음성 발음 엔진
// ============================================================================

export class BocaAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmOn = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.langMode = "both"; // "both" | "ko" | "vi"
    this._voices = [];
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const load = () => {
        try { this._voices = window.speechSynthesis.getVoices() || []; } catch (_) {}
      };
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  _tone(freq, dur = 0.12, type = "sine", vol = 0.14, slideTo = null, delay = 0) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  pop()      { this._tone(420, 0.09, "sine", 0.16, 680); }
  drop()     { this._tone(340, 0.08, "triangle", 0.12, 240); }
  chomp()    {
    this._tone(280, 0.07, "square", 0.08, 170, 0);
    this._tone(320, 0.07, "square", 0.08, 190, 0.09);
    this._tone(580, 0.12, "sine", 0.12, 820, 0.18);
  }
  equip()    {
    this._tone(523, 0.09, "triangle", 0.14, null, 0);
    this._tone(659, 0.09, "triangle", 0.14, null, 0.07);
    this._tone(784, 0.15, "sine", 0.16, null, 0.14);
  }
  splash()   {
    this._tone(240, 0.14, "sine", 0.14, 540, 0);
    this._tone(390, 0.12, "sine", 0.12, 720, 0.08);
    this._tone(520, 0.14, "triangle", 0.10, 320, 0.16);
  }
  flush()    {
    this._tone(480, 0.28, "sawtooth", 0.05, 130, 0);
    this._tone(360, 0.25, "sine", 0.12, 680, 0.14);
    this._tone(680, 0.22, "sine", 0.10, 220, 0.34);
  }
  lullaby()  {
    this._tone(523, 0.22, "sine", 0.09, null, 0);
    this._tone(440, 0.24, "sine", 0.09, null, 0.18);
    this._tone(392, 0.35, "sine", 0.09, null, 0.38);
  }
  ding()     {
    this._tone(880, 0.12, "sine", 0.15, null, 0);
    this._tone(1318, 0.28, "sine", 0.15, null, 0.08);
  }
  fanfare()  {
    [523, 659, 784, 1046].forEach((f, i) => this._tone(f, 0.18, "triangle", 0.16, null, i * 0.085));
  }
  click()    { this._tone(600, 0.05, "sine", 0.10, 480); }

  toggleBgm() {
    this.bgmOn = !this.bgmOn;
    if (this.bgmOn) {
      this.unlock();
      const melody = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1046, 880, 784, 659, 587];
      this.bgmTimer = setInterval(() => {
        if (this.muted || !this.bgmOn) return;
        const f = melody[this.bgmStep % melody.length];
        this._tone(f, 0.22, "sine", 0.035);
        this.bgmStep += 1;
      }, 390);
    } else if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    return this.bgmOn;
  }

  _pickVoice(prefix) {
    return this._voices.find((v) => (v.lang || "").toLowerCase().startsWith(prefix)) || null;
  }

  speak(koText, viText) {
    if (this.muted) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const queue = [];
      if ((this.langMode === "both" || this.langMode === "ko") && koText) {
        queue.push({ text: koText, lang: "ko-KR", prefix: "ko" });
      }
      if ((this.langMode === "both" || this.langMode === "vi") && viText) {
        queue.push({ text: viText, lang: "vi-VN", prefix: "vi" });
      }
      for (const item of queue) {
        const u = new SpeechSynthesisUtterance(item.text);
        u.lang = item.lang;
        u.rate = 1.02;
        u.pitch = 1.15;
        const v = this._pickVoice(item.prefix);
        if (v) u.voice = v;
        window.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }
}
