// ============================================================================
// 🎛️ audio/SoundManager/config.js — 재사용 오디오 시스템 중앙 설정 (하드코딩 금지!)
// ⚠️ 상업 라이선스 확인된 오디오만 사용 (ElevenLabs 유료 / Suno Pro / Lyria 2 / 자체 제작 — 수익화 대비)
// ============================================================================

export const SOUND_CONFIG = {
  // 1) 채널별 볼륨 (유아 귀 보호: 과도한 볼륨 방지 · Voice > SFX > BGM 밸런스 유지!)
  channels: {
    master: 0.85,  // 전체 마스터 상한 (0.0 ~ 1.0, 리미터와 함께 과출력 차단)
    bgm:    0.26,  // 배경음 (효과음/학습 발음을 가리지 않도록 낮게!)
    sfx:    0.78,  // 효과음 (BGM보다 뚜렷하게 큼!)
    voice:  0.94,  // 학습 단어 발음 (가장 선명·또렷하게!)
  },

  // 2) 피치 · 볼륨 미세 변주 강도 (같은 소리 반복해도 로봇처럼 질리지 않게!)
  variation: {
    defaultPitchJitter:  0.075, // ±7.5% 피치 변주 (0.925 ~ 1.075배속)
    defaultVolumeJitter: 0.10,  // ±10% 볼륨 미세 변주
    minRate: 0.72,
    maxRate: 1.32,
  },

  // 3) 오디오 풀링 & 동시재생 상한 (저사양 태블릿/폰 렉·왜곡 완벽 방지!)
  pooling: {
    maxConcurrentSfx:    8,   // 전체 SFX 최대 동시 재생 수
    maxConcurrentPerKey: 3,   // 동일 SFX ID 최대 동시 재생 수
    defaultCooldownMs:   38,  // 동일 사운드 연타 시 최소 간격 (ms)
    maxCachedBuffers:    64,  // AudioBuffer 캐시 상한
    preloadPriorityKeys: [
      "pop", "boing", "chomp", "magic", "splash",
      "cook", "flush", "register", "lullaby", "fanfare", "dryer", "giggle", "door", "coin", "bubble",
    ],
  },

  // 4) BGM 크로스페이드 · 오디오 덕킹 · 적응형(Adaptive) 고조 설정
  bgm: {
    autoStartOnFirstInput: true, // WebAudio 정책: 첫 사용자 입력(터치/클릭) 후 자동 시작
    crossfadeMs:           650,  // 방/씬 전환 시 BGM 부드러운 전환 시간
    duckRatio:             0.30, // 학습 발음·팡파르 재생 시 BGM 감쇠 비율 (약 -10.5dB)
    duckReleaseMs:         1650, // 덕킹 복귀 시간 (ms)
    adaptive: {
      enabled:            true,
      calmFilterHz:       4800,  // 평온 상태: 따뜻하고 부드러운 저역 필터
      excitedFilterHz:    18500, // 고조 상태(요리·선물·AR 파티): 맑고 풍성하게 오픈!
      excitedGainBoost:   1.18,  // 고조 상태 BGM 미세 에너지 상승 (과출력 금지 범위 내)
      layerFadeMs:        550,   // 적응형 레이어 페이드 시간
      excitedAutoDecayMs: 9000,  // 고조 상태 후 자연스럽게 평온 복귀
    },
  },

  // 5) 학습 발음(단어 탭 -> 또렷한 1회 재생 · 한/베 이중언어) 설정
  learning: {
    defaultLangMode:   "both", // "ko" | "vi" | "both"
    bilingualGapMs:    220,    // "both" 모드에서 한국어 -> 베트남어 사이 또렷한 호흡 간격
    allowSynthFallback: true,  // 아직 MP3를 넣지 않은 신규 단어만 브라우저 TTS 안전 폴백
    synthRate:         0.98,
    synthPitch:        1.12,
  },

  // 6) 키즈 안전 마스터 리미터 (DynamicsCompressorNode — 갑작스러운 피크 100% 차단!)
  safetyLimiter: {
    threshold: -6,
    knee:      12,
    ratio:     8,
    attack:    0.004,
    release:   0.15,
  },
};
