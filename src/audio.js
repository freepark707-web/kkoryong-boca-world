// ============================================================================
// 🎧 꼬룡이 스튜디오 프로 게임 사운드 엔진 (V3 — 비프음 0% · 진짜 스튜디오 음원!)
// - Google Lyria 2 방별 전용 BGM 4곡 (0.65초 부드러운 크로스페이드 + 첫 터치 자동 시작)
// - ElevenLabs SFX v2 진짜 폴리 효과음 15종 (AudioBuffer 0ms 지연 + 피치 랜덤 변주!)
// - 84종 사전 구운 한·베 성우 보이스 MP3 (로봇 TTS 탈출 + 자동 BGM 오디오 덕킹!)
// ============================================================================

const SFX_MAP = {
  pop:      "audio/sfx/sfx_pop.mp3",
  drop:     "audio/sfx/sfx_boing.mp3",
  click:    "audio/sfx/sfx_pop.mp3",
  chomp:    "audio/sfx/sfx_chomp.mp3",
  equip:    "audio/sfx/sfx_magic.mp3",
  splash:   "audio/sfx/sfx_splash.mp3",
  flush:    "audio/sfx/sfx_flush.mp3",
  cook:     "audio/sfx/sfx_cook.mp3",
  lullaby:  "audio/sfx/sfx_lullaby.mp3",
  ding:     "audio/sfx/sfx_register.mp3",
  fanfare:  "audio/sfx/sfx_fanfare.mp3",
  dryer:    "audio/sfx/sfx_dryer.mp3",
  giggle:   "audio/sfx/sfx_giggle.mp3",
  bubble:   "audio/sfx/sfx_bubble.mp3",
  door:     "audio/sfx/sfx_door.mp3",
  coin:     "audio/sfx/sfx_coin.mp3",
};

const BGM_BY_ROOM = {
  map:      "audio/bgm/bgm_house.mp3",
  house:    "audio/bgm/bgm_house.mp3",
  aquarium: "audio/bgm/bgm_aquarium.mp3",
  bakery:   "audio/bgm/bgm_bakery.mp3",
  salon:    "audio/bgm/bgm_party.mp3",
  ar:       "audio/bgm/bgm_party.mp3",
};

// 한국어 키워드 -> 사전 구운 스튜디오 한·베 성우 MP3 매핑 (84개 자산 자동 활용!)
const VOICE_KEY_RULES = [
  ["도넛", "word_donut"],
  ["사과", "word_apple"],
  ["케이크", "word_cake"],
  ["우유", "word_milk"],
  ["식빵", "word_bread"],
  ["생선", "word_fish"],
  ["물고기", "word_fish"],
  ["문어", "word_octopus"],
  ["고래", "word_whale"],
  ["오리", "word_duck"],
  ["피자", "word_pizza"],
  ["아이스크림", "word_icecream"],
  ["꽃", "word_flower"],
  ["무지개", "word_rainbow"],
  ["꼬룡이", "word_kkoryong"],
  ["뚱룡이", "word_ttungryong"],
  ["귀룡이", "word_gwiryeong"],
  ["나룡이", "word_naryong"],
  ["하나", "num_1"],
  ["둘", "num_2"],
  ["셋", "num_3"],
  ["넷", "num_4"],
  ["다섯", "num_5"],
  ["빨강", "color_red"],
  ["주황", "color_orange"],
  ["노랑", "color_yellow"],
  ["초록", "color_green"],
  ["하늘", "color_sky"],
  ["파랑", "color_blue"],
  ["보라", "color_purple"],
  ["분홍", "color_pink"],
  ["크림", "color_cream"],
  ["냠냠", "react_yummy"],
  ["맛있어요", "react_yummy"],
  ["변신", "react_transform"],
  ["어울려요", "react_transform"],
  ["댄스", "react_dance"],
  ["참 잘했어요", "praise"],
  ["선물", "unlock"],
  ["완성", "praise"],
  ["기역", "trace_g"],
  ["니은", "trace_n"],
  ["디귿", "trace_d"],
  ["아이스크림!", "trace_a"],
];

export class BocaAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmOn = true; // 기본 ON! 첫 터치 시 스튜디오 BGM 자동 부드럽게 시작
    this.langMode = "both";
    this.sfxBuffers = new Map();
    this.loadingSfx = new Set();
    this.currentRoom = "map";
    this.bgmAudio = null;
    this.bgmUrl = "";
    this.bgmBaseVol = 0.24; // ~ -12~-16dB 포근한 배경음 밸런스
    this.duckTimer = null;
    this.voiceEl = null;
    this.voiceSeq = 0;
    this._unlocked = false;
    this._voices = [];

    if (typeof window !== "undefined") {
      if ("speechSynthesis" in window) {
        const loadV = () => {
          try { this._voices = window.speechSynthesis.getVoices() || []; } catch (_) {}
        };
        loadV();
        window.speechSynthesis.onvoiceschanged = loadV;
      }
      // 첫 손가락 터치/클릭 시 AudioContext & 스튜디오 BGM 즉시 해금!
      const onFirstGesture = () => {
        this.unlock();
        if (this.bgmOn && !this.muted) this._startRoomBgm(this.currentRoom);
        window.removeEventListener("pointerdown", onFirstGesture);
      };
      window.addEventListener("pointerdown", onFirstGesture, { passive: true });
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
    if (!this._unlocked && this.ctx) {
      this._unlocked = true;
      // 자주 쓰는 핵심 폴리 SFX 즉시 프리로드 (0ms 터치 반응!)
      ["pop", "drop", "chomp", "equip", "splash", "ding", "fanfare", "cook", "flush", "lullaby", "dryer", "giggle", "door"].forEach((k) => {
        this._ensureSfxBuffer(k);
      });
    }
  }

  async _ensureSfxBuffer(key) {
    if (!this.ctx || this.sfxBuffers.has(key) || this.loadingSfx.has(key)) return;
    const url = SFX_MAP[key];
    if (!url) return;
    this.loadingSfx.add(key);
    try {
      const resp = await fetch(url);
      if (!resp.ok) return;
      const arr = await resp.arrayBuffer();
      const buf = await this.ctx.decodeAudioData(arr);
      this.sfxBuffers.set(key, buf);
    } catch (_) {
    } finally {
      this.loadingSfx.delete(key);
    }
  }

  // 프로 게임 오디오 핵심: AudioBuffer 0ms 재생 + 미세 피치 랜덤 변주(0.93~1.10)!
  playSfx(key, { vol = 0.72, jitter = 0.08, duck = false } = {}) {
    if (this.muted) return;
    this.unlock();
    if (duck) this._duckBgm(1300);

    const buf = this.sfxBuffers.get(key);
    if (buf && this.ctx) {
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        const rate = jitter > 0 ? 1.0 + (Math.random() * 2 - 1) * jitter : 1.0;
        src.playbackRate.value = rate;
        gain.gain.value = vol;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
        return;
      } catch (_) {}
    }

    // 버퍼 아직 로딩 중이면 즉시 HTMLAudio로 폴백 + 백그라운드 디코드
    this._ensureSfxBuffer(key);
    const url = SFX_MAP[key];
    if (url) {
      try {
        const a = new Audio(url);
        a.volume = Math.min(1, vol);
        a.play().catch(() => {});
      } catch (_) {}
    }
  }

  // 기존 인터페이스 100% 호환 + 신규 폴리 SFX 추가!
  pop()     { this.playSfx("pop",      { vol: 0.68, jitter: 0.10 }); }
  drop()    { this.playSfx("drop",     { vol: 0.56, jitter: 0.09 }); }
  click()   { this.playSfx("click",    { vol: 0.48, jitter: 0.12 }); }
  chomp()   { this.playSfx("chomp",    { vol: 0.82, jitter: 0.07 }); }
  equip()   { this.playSfx("equip",    { vol: 0.74, jitter: 0.05 }); }
  splash()  { this.playSfx("splash",   { vol: 0.78, jitter: 0.08 }); }
  flush()   { this.playSfx("flush",    { vol: 0.80, jitter: 0.04 }); }
  cook()    { this.playSfx("cook",     { vol: 0.84, jitter: 0.03, duck: true }); }
  lullaby() { this.playSfx("lullaby",  { vol: 0.72, jitter: 0.0,  duck: true }); }
  ding()    { this.playSfx("ding",     { vol: 0.78, jitter: 0.05 }); }
  fanfare() { this.playSfx("fanfare",  { vol: 0.82, jitter: 0.0,  duck: true }); }
  dryer()   { this.playSfx("dryer",    { vol: 0.74, jitter: 0.05 }); }
  giggle()  { this.playSfx("giggle",   { vol: 0.76, jitter: 0.06 }); }
  door()    { this.playSfx("door",     { vol: 0.72, jitter: 0.05 }); }

  // 🎵 방별 테마 BGM 자동 부드러운 크로스페이드!
  setRoomBgm(roomId) {
    this.currentRoom = roomId || "house";
    if (!this.bgmOn || this.muted || !this._unlocked) return;
    this._startRoomBgm(this.currentRoom);
  }

  _startRoomBgm(roomId) {
    const nextUrl = BGM_BY_ROOM[roomId] || BGM_BY_ROOM.house;
    if (this.bgmAudio && this.bgmUrl === nextUrl) {
      if (this.bgmAudio.paused) this.bgmAudio.play().catch(() => {});
      return;
    }

    // 이전 방 BGM 부드럽게 페이드 아웃
    const old = this.bgmAudio;
    if (old) {
      let v = old.volume;
      const fadeOut = setInterval(() => {
        v = Math.max(0, v - 0.035);
        old.volume = v;
        if (v <= 0.005) {
          clearInterval(fadeOut);
          try { old.pause(); old.src = ""; } catch (_) {}
        }
      }, 45);
    }

    // 새 방 스튜디오 BGM 페이드 인!
    const fresh = new Audio(nextUrl);
    fresh.loop = true;
    fresh.volume = 0.01;
    this.bgmAudio = fresh;
    this.bgmUrl = nextUrl;
    fresh.play().then(() => {
      let v = 0.01;
      const target = this.muted ? 0 : this.bgmBaseVol;
      const fadeIn = setInterval(() => {
        if (this.bgmAudio !== fresh) { clearInterval(fadeIn); return; }
        v = Math.min(target, v + 0.025);
        fresh.volume = v;
        if (v >= target) clearInterval(fadeIn);
      }, 50);
    }).catch(() => {});
  }

  // 🎚️ 성우 대사/팡파르 재생 시 BGM 자동 덕킹 (-12dB 부드럽게 낮췄다 복귀!)
  _duckBgm(ms = 1600) {
    if (!this.bgmAudio || this.muted || !this.bgmOn) return;
    this.bgmAudio.volume = Math.min(this.bgmAudio.volume, this.bgmBaseVol * 0.30);
    clearTimeout(this.duckTimer);
    this.duckTimer = setTimeout(() => {
      if (this.bgmAudio && !this.muted && this.bgmOn) {
        this.bgmAudio.volume = this.bgmBaseVol;
      }
    }, ms);
  }

  toggleBgm() {
    this.bgmOn = !this.bgmOn;
    this.unlock();
    if (this.bgmOn && !this.muted) {
      this._startRoomBgm(this.currentRoom);
    } else if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
    return this.bgmOn;
  }

  setMuted(flag) {
    this.muted = !!flag;
    if (this.bgmAudio) {
      if (this.muted) this.bgmAudio.pause();
      else if (this.bgmOn) this.bgmAudio.play().catch(() => {});
    }
  }

  // 🗣️ 1순위: 사전 구운 84종 한·베 스튜디오 성우 MP3 재생 -> 2순위: 깔끔한 브라우저 폴백!
  _matchVoiceKey(koText) {
    if (!koText) return null;
    for (const [kw, key] of VOICE_KEY_RULES) {
      if (koText.includes(kw)) return key;
    }
    return null;
  }

  _playVoiceQueue(urls, seqId) {
    if (!urls.length || seqId !== this.voiceSeq || this.muted) return;
    const url = urls.shift();
    try {
      const a = new Audio(url);
      a.volume = 0.96;
      this.voiceEl = a;
      this._duckBgm(1900);
      a.onended = () => this._playVoiceQueue(urls, seqId);
      a.onerror = () => this._playVoiceQueue(urls, seqId);
      a.play().catch(() => {});
    } catch (_) {}
  }

  _pickSynthVoice(prefix) {
    return this._voices.find((v) => (v.lang || "").toLowerCase().startsWith(prefix)) || null;
  }

  speak(koText, viText) {
    if (this.muted) return;
    this.voiceSeq += 1;
    const mySeq = this.voiceSeq;
    if (this.voiceEl) {
      try { this.voiceEl.pause(); } catch (_) {}
    }

    // 1) 사전 구운 스튜디오 성우 MP3가 있으면 즉시 0ms 재생!
    const vkey = this._matchVoiceKey(koText);
    if (vkey) {
      const urls = [];
      if (this.langMode === "both" || this.langMode === "ko") urls.push(`audio/voice/${vkey}_ko.mp3`);
      if (this.langMode === "both" || this.langMode === "vi") urls.push(`audio/voice/${vkey}_vi.mp3`);
      this._playVoiceQueue(urls, mySeq);
      return;
    }

    // 2) 커스텀 이름/긴 문장 폴백 (Web Speech API)
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      this._duckBgm(2100);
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
        const v = this._pickSynthVoice(item.prefix);
        if (v) u.voice = v;
        window.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }
}
