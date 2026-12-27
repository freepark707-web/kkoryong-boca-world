// ============================================================================
// 🎧 audio/SoundManager/SoundManager.js — 100% 독립 재사용 게임 오디오 시스템
// ★ 다른 프로젝트에 `audio/SoundManager/` 폴더만 복사해서 바로 사용 가능!
// ★ 외부 라이브러리 의존성 0개 · 순수 Web Audio API + 데이터(JSON) 기반
//
// ⚠️ 상업 라이선스 확인된 오디오만 사용 (ElevenLabs 유료 / Suno Pro / Lyria 2 / 자체 제작)
//
// 핵심 기능:
//  1) 데이터 기반 등록(sound_manifest.json) -> 파일만 갈아끼우면 소리 교체
//  2) 재생마다 피치·볼륨 미세 변주 (로봇 반복감 제거)
//  3) 레이어링(playLayered): 한 효과 = 여러 소리 시차·피치 겹쳐 재생
//  4) 3채널 믹싱(BGM / SFX / Voice) + 키즈 안전 마스터 리미터(DynamicsCompressor)
//  5) 적응형 BGM(Adaptive): 크로스페이드 + 상황 고조 필터/레이어 + 자동 덕킹
//  6) WebAudio 정책(첫 입력 후 해금) + 오디오 풀링 + 동시재생 상한(저사양 대응)
//  7) 학습 발음 엔진(playWord): 단어ID -> {ko, vi} 또렷한 1회 재생 & 한/베 전환
// ============================================================================

import { SOUND_CONFIG } from "./config.js";

function mergeConfig(base, override) {
  if (!override) return JSON.parse(JSON.stringify(base));
  const out = JSON.parse(JSON.stringify(base));
  for (const [k, v] of Object.entries(override)) {
    if (v && typeof v === "object" && !Array.isArray(v) && out[k] && typeof out[k] === "object") {
      out[k] = mergeConfig(out[k], v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export class SoundManager {
  constructor(customConfig = null) {
    this.config = mergeConfig(SOUND_CONFIG, customConfig);
    this.manifest = { bgm: {}, sfx: {}, layeredSfx: {}, words: {} };
    this.manifestLoaded = false;

    this.ctx = null;
    this.unlocked = false;
    this.muted = false;
    this.bgmEnabled = true;
    this.langMode = this.config.learning.defaultLangMode || "both";

    // Web Audio Mixing Bus Nodes (master -> limiter -> destination)
    this.limiterNode = null;
    this.masterGain = null;
    this.channels = { bgm: null, sfx: null, voice: null };
    this.bgmFilter = null;

    // AudioBuffer Cache & Concurrency Pool (저사양 태블릿 대응!)
    this.bufferCache = new Map();
    this.loadingBuffers = new Set();
    this.activeSfx = []; // [{ key, src, startedAt }]
    this.lastPlayedAt = new Map();

    // Adaptive BGM State
    this.currentBgmId = null;
    this.pendingBgmId = null;
    this.bgmSource = null;
    this.bgmGainNode = null;
    this.bgmHtmlAudio = null; // Fallback if buffer still decoding
    this.adaptiveLayerSource = null;
    this.adaptiveLayerGain = null;
    this.bgmIntensity = 0; // 0 (calm) .. 1 (excited)
    this.intensityDecayTimer = null;
    this.duckTimer = null;

    // Learning Word Voice State (단어 1회 또렷한 재생 — 겹침 차단!)
    this.voiceSeq = 0;
    this.currentVoiceSrc = null;
    this.currentVoiceHtml = null;
    this._synthVoices = [];

    // Telemetry / QA Verification Log (변주·레이어·발음·상한 동작 객관 검증용!)
    this.stats = {
      sfxPlays: 0,
      layeredPlays: 0,
      wordPlays: 0,
      droppedByCap: 0,
      recentSfx: [],    // [{ id, rate, gain, ts }]
      recentLayers: [], // [{ id, count, ts }]
      recentWords: [],  // [{ wordId, lang, files, ts }]
    };

    this._bindAutoUnlock();
    this._initSpeechVoices();
  }

  // ==================== 초기화 & 데이터(JSON) 로드 ====================
  async init(manifestUrl = "audio/SoundManager/sound_manifest.json") {
    try {
      const resp = await fetch(manifestUrl);
      if (resp.ok) {
        const data = await resp.json();
        this.manifest = {
          bgm: data.bgm || {},
          sfx: data.sfx || {},
          layeredSfx: data.layeredSfx || {},
          words: data.words || {},
        };
        this.manifestLoaded = true;
      }
    } catch (_) {
      // Manifest load fallback — keeps empty safe registry
    }
    if (this.unlocked) {
      this._preloadPrioritySfx();
      if (this.pendingBgmId) {
        const id = this.pendingBgmId;
        this.pendingBgmId = null;
        this.setBgm(id);
      }
    }
    return this.manifestLoaded;
  }

  registerManifest(manifestObj) {
    if (!manifestObj) return;
    this.manifest = {
      bgm: { ...this.manifest.bgm, ...(manifestObj.bgm || {}) },
      sfx: { ...this.manifest.sfx, ...(manifestObj.sfx || {}) },
      layeredSfx: { ...this.manifest.layeredSfx, ...(manifestObj.layeredSfx || {}) },
      words: { ...this.manifest.words, ...(manifestObj.words || {}) },
    };
    this.manifestLoaded = true;
  }

  // ==================== WebAudio 정책: 첫 사용자 입력 후 해금 ====================
  _bindAutoUnlock() {
    if (typeof window === "undefined") return;
    const onGesture = () => {
      this.unlock();
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
    window.addEventListener("pointerdown", onGesture, { passive: true });
    window.addEventListener("keydown", onGesture, { passive: true });
  }

  _initSpeechVoices() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const load = () => {
      try { this._synthVoices = window.speechSynthesis.getVoices() || []; } catch (_) {}
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
  }

  unlock() {
    if (!this.ctx && typeof window !== "undefined") {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this._buildMixerGraph();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked && this.ctx) {
      this.unlocked = true;
      this._preloadPrioritySfx();
      if (this.config.bgm.autoStartOnFirstInput && this.bgmEnabled && !this.muted) {
        const target = this.pendingBgmId || this.currentBgmId;
        if (target) {
          this.pendingBgmId = null;
          this.setBgm(target);
        }
      }
    }
    return this.unlocked;
  }

  // ==================== 3채널 믹서 + 키즈 안전 마스터 리미터 ====================
  _buildMixerGraph() {
    const ctx = this.ctx;
    const lim = this.config.safetyLimiter;

    this.limiterNode = ctx.createDynamicsCompressor();
    this.limiterNode.threshold.value = lim.threshold;
    this.limiterNode.knee.value = lim.knee;
    this.limiterNode.ratio.value = lim.ratio;
    this.limiterNode.attack.value = lim.attack;
    this.limiterNode.release.value = lim.release;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : this.config.channels.master;

    // BGM channel passes through adaptive low-pass filter for smooth excitement shifts!
    this.bgmFilter = ctx.createBiquadFilter();
    this.bgmFilter.type = "lowpass";
    this.bgmFilter.frequency.value = this.config.bgm.adaptive.enabled
      ? this.config.bgm.adaptive.calmFilterHz
      : 20000;

    this.channels.bgm = ctx.createGain();
    this.channels.bgm.gain.value = this.config.channels.bgm;

    this.channels.sfx = ctx.createGain();
    this.channels.sfx.gain.value = this.config.channels.sfx;

    this.channels.voice = ctx.createGain();
    this.channels.voice.gain.value = this.config.channels.voice;

    this.channels.bgm.connect(this.bgmFilter);
    this.bgmFilter.connect(this.masterGain);
    this.channels.sfx.connect(this.masterGain);
    this.channels.voice.connect(this.masterGain);

    this.masterGain.connect(this.limiterNode);
    this.limiterNode.connect(ctx.destination);
  }

  setChannelVolume(channel, value) {
    const clamped = Math.max(0, Math.min(1, Number(value) || 0));
    if (channel === "master") {
      this.config.channels.master = clamped;
      if (this.masterGain && !this.muted) this.masterGain.gain.value = clamped;
      return;
    }
    if (channel in this.config.channels) {
      this.config.channels[channel] = clamped;
      if (this.channels[channel]) this.channels[channel].gain.value = clamped;
    }
  }

  setMuted(flag) {
    this.muted = !!flag;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.config.channels.master, this.ctx.currentTime, 0.03);
    }
    if (this.bgmHtmlAudio) {
      if (this.muted) this.bgmHtmlAudio.pause();
      else if (this.bgmEnabled) this.bgmHtmlAudio.play().catch(() => {});
    }
    if (this.muted) this.stopWord();
  }

  // ==================== AudioBuffer 캐시 & 오디오 풀링 ====================
  _preloadPrioritySfx() {
    for (const key of this.config.pooling.preloadPriorityKeys) {
      const def = this.manifest.sfx[key];
      if (def && def.file) this._loadBuffer(def.file);
    }
  }

  async _loadBuffer(fileUrl) {
    if (!this.ctx || !fileUrl) return null;
    if (this.bufferCache.has(fileUrl)) return this.bufferCache.get(fileUrl);
    if (this.loadingBuffers.has(fileUrl)) return null;
    this.loadingBuffers.add(fileUrl);
    try {
      const resp = await fetch(fileUrl);
      if (!resp.ok) return null;
      const ab = await resp.arrayBuffer();
      const buf = await this.ctx.decodeAudioData(ab);
      // Enforce LRU buffer cache limit for low-RAM devices
      if (this.bufferCache.size >= this.config.pooling.maxCachedBuffers) {
        const oldestKey = this.bufferCache.keys().next().value;
        if (oldestKey) this.bufferCache.delete(oldestKey);
      }
      this.bufferCache.set(fileUrl, buf);
      return buf;
    } catch (_) {
      return null;
    } finally {
      this.loadingBuffers.delete(fileUrl);
    }
  }

  // ==================== 1) 단일 SFX 재생 (피치·볼륨 미세 변주 + 동시재생 상한) ====================
  playSfx(sfxId, opts = {}) {
    if (this.muted) return null;
    const def = this.manifest.sfx[sfxId];
    if (!def || !def.file) return null;

    const now = performance.now();
    const cooldown = opts.cooldownMs ?? def.cooldownMs ?? this.config.pooling.defaultCooldownMs;
    const prevTs = this.lastPlayedAt.get(sfxId) || 0;
    if (!opts.ignoreCooldown && now - prevTs < cooldown) {
      this.stats.droppedByCap += 1;
      return null;
    }

    // Concurrency cap enforcement (저사양 기기 보호!)
    const maxTotal = this.config.pooling.maxConcurrentSfx;
    const maxPerKey = this.config.pooling.maxConcurrentPerKey;
    const sameKeyVoices = this.activeSfx.filter((v) => v.key === sfxId);
    if (sameKeyVoices.length >= maxPerKey) {
      // Steal oldest identical voice cleanly
      const oldest = sameKeyVoices[0];
      try { oldest.src.stop(); } catch (_) {}
      this.activeSfx = this.activeSfx.filter((v) => v !== oldest);
      this.stats.droppedByCap += 1;
    } else if (this.activeSfx.length >= maxTotal) {
      const oldest = this.activeSfx.shift();
      if (oldest) {
        try { oldest.src.stop(); } catch (_) {}
      }
      this.stats.droppedByCap += 1;
    }

    this.lastPlayedAt.set(sfxId, now);
    this.unlock();

    // Calculate organic micro pitch & volume variation!
    const pJitter = opts.pitchJitter ?? def.pitchJitter ?? this.config.variation.defaultPitchJitter;
    const vJitter = opts.volJitter ?? def.volJitter ?? this.config.variation.defaultVolumeJitter;
    const pitchOffset = opts.pitchOffset || 0;
    const rawRate = 1.0 + pitchOffset + (pJitter > 0 ? (Math.random() * 2 - 1) * pJitter : 0);
    const rate = Math.max(this.config.variation.minRate, Math.min(this.config.variation.maxRate, rawRate));

    const baseGain = (def.gain ?? 0.85) * (opts.gain ?? 1.0);
    const variedGain = Math.max(0.05, Math.min(1.0, baseGain * (1.0 + (vJitter > 0 ? (Math.random() * 2 - 1) * vJitter : 0))));

    if (opts.duck) this.duckBgm();

    const record = { id: sfxId, rate: Number(rate.toFixed(4)), gain: Number(variedGain.toFixed(4)), ts: Math.round(now) };
    this.stats.sfxPlays += 1;
    this.stats.recentSfx.push(record);
    if (this.stats.recentSfx.length > 24) this.stats.recentSfx.shift();

    const buf = this.bufferCache.get(def.file);
    if (buf && this.ctx && this.channels.sfx) {
      try {
        const src = this.ctx.createBufferSource();
        const g = this.ctx.createGain();
        src.buffer = buf;
        src.playbackRate.value = rate;
        g.gain.value = variedGain;
        src.connect(g);
        g.connect(this.channels.sfx);
        const voiceObj = { key: sfxId, src, startedAt: now };
        this.activeSfx.push(voiceObj);
        src.onended = () => {
          this.activeSfx = this.activeSfx.filter((v) => v !== voiceObj);
        };
        src.start(0);
        return record;
      } catch (_) {}
    }

    // Trigger async buffer decode + instant HTMLAudio fallback
    this._loadBuffer(def.file);
    try {
      const a = new Audio(def.file);
      a.volume = Math.min(1, variedGain * this.config.channels.sfx * this.config.channels.master);
      a.playbackRate = rate;
      a.play().catch(() => {});
    } catch (_) {}
    return record;
  }

  // ==================== 2) 레이어링 복합 SFX (1 이벤트 = 여러 소리 겹쳐 재생!) ====================
  playLayered(compositeId, opts = {}) {
    if (this.muted) return false;
    const layers = this.manifest.layeredSfx[compositeId];
    if (!Array.isArray(layers) || layers.length === 0) {
      return !!this.playSfx(compositeId, opts);
    }
    this.stats.layeredPlays += 1;
    this.stats.recentLayers.push({ id: compositeId, count: layers.length, ts: Math.round(performance.now()) });
    if (this.stats.recentLayers.length > 16) this.stats.recentLayers.shift();

    if (opts.duck) this.duckBgm();
    if (opts.exciteBgm) this.setBgmIntensity(1);

    for (const layer of layers) {
      const fire = () => {
        this.playSfx(layer.sfx, {
          gain: (layer.gain ?? 1.0) * (opts.gain ?? 1.0),
          pitchOffset: layer.pitchOffset ?? 0,
          ignoreCooldown: true,
        });
      };
      if ((layer.delayMs || 0) > 0) {
        setTimeout(fire, layer.delayMs);
      } else {
        fire();
      }
    }
    return true;
  }

  // ==================== 3) 적응형 BGM (크로스페이드 + 고조 레이어 + 자동 덕킹) ====================
  setBgm(bgmId) {
    if (!bgmId || bgmId.startsWith("_")) return;
    this.currentBgmId = bgmId;
    if (!this.bgmEnabled || this.muted) return;
    if (!this.unlocked) {
      this.pendingBgmId = bgmId;
      return;
    }

    const def = this.manifest.bgm[bgmId];
    if (!def || !def.file) return;

    const fadeSec = this.config.bgm.crossfadeMs / 1000;
    const targetVol = Math.min(1, (def.gain ?? 1.0) * this.config.channels.bgm * this.config.channels.master);

    // Avoid restarting same file
    if (this.bgmHtmlAudio && this.bgmHtmlAudio.dataset.file === def.file) {
      if (this.bgmHtmlAudio.paused) this.bgmHtmlAudio.play().catch(() => {});
      return;
    }

    // Smooth fade-out of previous BGM
    const prev = this.bgmHtmlAudio;
    if (prev) {
      let pv = prev.volume;
      const step = Math.max(0.015, pv / Math.max(4, fadeSec * 20));
      const tOut = setInterval(() => {
        pv = Math.max(0, pv - step);
        prev.volume = pv;
        if (pv <= 0.004) {
          clearInterval(tOut);
          try { prev.pause(); prev.src = ""; } catch (_) {}
        }
      }, 50);
    }

    // Smooth fade-in of new room BGM
    const fresh = new Audio(def.file);
    fresh.dataset.file = def.file;
    fresh.loop = def.loop !== false;
    fresh.volume = 0.01;
    this.bgmHtmlAudio = fresh;

    fresh.play().then(() => {
      let cv = 0.01;
      const step = Math.max(0.015, targetVol / Math.max(4, fadeSec * 20));
      const tIn = setInterval(() => {
        if (this.bgmHtmlAudio !== fresh) { clearInterval(tIn); return; }
        cv = Math.min(targetVol, cv + step);
        fresh.volume = this.muted ? 0 : cv;
        if (cv >= targetVol) clearInterval(tIn);
      }, 50);
    }).catch(() => {});
  }

  // 상황 따라 BGM 에너지 고조 (0 = 평온, 1 = 요리/선물/AR 파티 고조!)
  setBgmIntensity(level = 0) {
    if (!this.config.bgm.adaptive.enabled) return;
    const clamped = Math.max(0, Math.min(1, Number(level) || 0));
    this.bgmIntensity = clamped;

    if (this.bgmFilter && this.ctx) {
      const ad = this.config.bgm.adaptive;
      const hz = ad.calmFilterHz + (ad.excitedFilterHz - ad.calmFilterHz) * clamped;
      this.bgmFilter.frequency.setTargetAtTime(hz, this.ctx.currentTime, ad.layerFadeMs / 1000);
    }
    if (this.bgmHtmlAudio && !this.muted && this.bgmEnabled) {
      const def = this.manifest.bgm[this.currentBgmId] || { gain: 1.0 };
      const boost = 1 + (this.config.bgm.adaptive.excitedGainBoost - 1) * clamped;
      this.bgmHtmlAudio.volume = Math.min(0.45, (def.gain ?? 1.0) * this.config.channels.bgm * this.config.channels.master * boost);
    }

    clearTimeout(this.intensityDecayTimer);
    if (clamped > 0) {
      this.intensityDecayTimer = setTimeout(() => this.setBgmIntensity(0), this.config.bgm.adaptive.excitedAutoDecayMs);
    }
  }

  duckBgm(durationMs = null) {
    const ms = durationMs ?? this.config.bgm.duckReleaseMs;
    const def = this.manifest.bgm[this.currentBgmId] || { gain: 1.0 };
    const normal = (def.gain ?? 1.0) * this.config.channels.bgm * this.config.channels.master;

    if (this.channels.bgm && this.ctx) {
      this.channels.bgm.gain.setTargetAtTime(this.config.channels.bgm * this.config.bgm.duckRatio, this.ctx.currentTime, 0.04);
    }
    if (this.bgmHtmlAudio && !this.muted && this.bgmEnabled) {
      this.bgmHtmlAudio.volume = Math.max(0.02, normal * this.config.bgm.duckRatio);
    }

    clearTimeout(this.duckTimer);
    this.duckTimer = setTimeout(() => {
      if (this.channels.bgm && this.ctx) {
        this.channels.bgm.gain.setTargetAtTime(this.config.channels.bgm, this.ctx.currentTime, 0.14);
      }
      if (this.bgmHtmlAudio && !this.muted && this.bgmEnabled) {
        this.bgmHtmlAudio.volume = normal;
      }
    }, ms);
  }

  toggleBgm() {
    this.bgmEnabled = !this.bgmEnabled;
    this.unlock();
    if (this.bgmEnabled && !this.muted) {
      this.setBgm(this.currentBgmId || "house");
    } else if (this.bgmHtmlAudio) {
      this.bgmHtmlAudio.pause();
    }
    return this.bgmEnabled;
  }

  // ==================== 4) ★ 학습 오디오: 단어ID 기반 한/베 또렷한 발음 재생 ====================
  setLangMode(mode) {
    if (mode === "ko" || mode === "vi" || mode === "both") {
      this.langMode = mode;
    }
  }

  stopWord() {
    this.voiceSeq += 1;
    if (this.currentVoiceHtml) {
      try { this.currentVoiceHtml.pause(); this.currentVoiceHtml.src = ""; } catch (_) {}
      this.currentVoiceHtml = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  /**
   * 단어 ID로 또렷한 발음 1회 재생 (데이터 등록: manifest.words[wordId] -> { ko, vi })
   * @param {string} wordId - 예: "donut", "octopus", "num_3", "color_pink"
   * @param {"ko"|"vi"|"both"|null} langOverride
   */
  playWord(wordId, langOverride = null) {
    if (this.muted) return false;
    const entry = this.manifest.words[wordId];
    if (!entry) return false;

    const mode = langOverride || this.langMode;
    this.stopWord();
    const mySeq = this.voiceSeq;

    const files = [];
    if ((mode === "both" || mode === "ko") && entry.ko) files.push(entry.ko);
    if ((mode === "both" || mode === "vi") && entry.vi) files.push(entry.vi);

    this.stats.wordPlays += 1;
    this.stats.recentWords.push({ wordId, lang: mode, files: [...files], ts: Math.round(performance.now()) });
    if (this.stats.recentWords.length > 20) this.stats.recentWords.shift();

    if (files.length > 0) {
      this._playVoiceSequence(files, mySeq);
      return true;
    }

    // If manifest entry has text but MP3 file slot is not filled yet, fall back cleanly
    if (this.config.learning.allowSynthFallback) {
      return this.speakFallbackText(entry.textKo, entry.textVi, mode);
    }
    return false;
  }

  _playVoiceSequence(files, seqId) {
    if (!files.length || seqId !== this.voiceSeq || this.muted) return;
    const file = files.shift();
    const vol = Math.min(1, this.config.channels.voice * this.config.channels.master);
    try {
      const a = new Audio(file);
      a.volume = vol;
      this.currentVoiceHtml = a;
      this.duckBgm(1900);
      const next = () => {
        if (files.length && seqId === this.voiceSeq) {
          setTimeout(() => this._playVoiceSequence(files, seqId), this.config.learning.bilingualGapMs);
        }
      };
      a.onended = next;
      a.onerror = next;
      a.play().catch(() => {});
    } catch (_) {}
  }

  /**
   * 한국어 텍스트 키워드로 등록된 단어 ID 자동 탐색 -> 없으면 안전한 폴백 TTS
   */
  playWordByText(koText, viText, langOverride = null) {
    if (this.muted) return false;
    if (koText) {
      for (const [wid, entry] of Object.entries(this.manifest.words)) {
        if (wid.startsWith("_") || !entry) continue;
        if (entry.textKo && koText.includes(entry.textKo)) {
          return this.playWord(wid, langOverride);
        }
      }
    }
    return this.speakFallbackText(koText, viText, langOverride || this.langMode);
  }

  speakFallbackText(koText, viText, mode = "both") {
    if (!this.config.learning.allowSynthFallback) return false;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
    try {
      this.stopWord();
      this.duckBgm(2100);
      const queue = [];
      if ((mode === "both" || mode === "ko") && koText) queue.push({ text: koText, lang: "ko-KR", prefix: "ko" });
      if ((mode === "both" || mode === "vi") && viText) queue.push({ text: viText, lang: "vi-VN", prefix: "vi" });
      for (const item of queue) {
        const u = new SpeechSynthesisUtterance(item.text);
        u.lang = item.lang;
        u.rate = this.config.learning.synthRate;
        u.pitch = this.config.learning.synthPitch;
        const v = this._synthVoices.find((sv) => (sv.lang || "").toLowerCase().startsWith(item.prefix));
        if (v) u.voice = v;
        window.speechSynthesis.speak(u);
      }
      return queue.length > 0;
    } catch (_) {
      return false;
    }
  }

  getDebugStats() {
    return {
      manifestLoaded: this.manifestLoaded,
      unlocked: this.unlocked,
      muted: this.muted,
      bgmEnabled: this.bgmEnabled,
      currentBgmId: this.currentBgmId,
      bgmIntensity: this.bgmIntensity,
      langMode: this.langMode,
      channels: { ...this.config.channels },
      registeredCounts: {
        bgm: Object.keys(this.manifest.bgm).filter((k) => !k.startsWith("_")).length,
        sfx: Object.keys(this.manifest.sfx).filter((k) => !k.startsWith("_")).length,
        layeredSfx: Object.keys(this.manifest.layeredSfx).filter((k) => !k.startsWith("_")).length,
        words: Object.keys(this.manifest.words).filter((k) => !k.startsWith("_")).length,
      },
      activeSfxCount: this.activeSfx.length,
      cachedBufferCount: this.bufferCache.size,
      ...this.stats,
    };
  }
}
