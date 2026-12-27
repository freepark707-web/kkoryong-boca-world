// ============================================================================
// 🔌 src/audio.js — 독립 재사용 모듈(audio/SoundManager)과 보카 월드 연결 어댑터
// ★ 오디오 엔진 본체는 `audio/SoundManager/SoundManager.js`에 100% 독립 분리!
// ============================================================================

import { SoundManager } from "../audio/SoundManager/SoundManager.js";

export class BocaAudio {
  constructor() {
    this.sm = new SoundManager();
    this.ready = this.sm.init("audio/SoundManager/sound_manifest.json");
    if (typeof window !== "undefined") {
      window.__soundManager = this.sm;
    }
  }

  get muted() { return this.sm.muted; }
  set muted(v) { this.sm.setMuted(v); }

  get bgmOn() { return this.sm.bgmEnabled; }

  get langMode() { return this.sm.langMode; }
  set langMode(mode) { this.sm.setLangMode(mode); }

  unlock() { return this.sm.unlock(); }

  // 단일 SFX (피치·볼륨 자동 미세 변주 + 동시재생 상한!)
  pop()     { return this.sm.playSfx("pop"); }
  drop()    { return this.sm.playSfx("boing"); }
  click()   { return this.sm.playSfx("pop", { gain: 0.72, pitchOffset: 0.06 }); }
  dryer()   { return this.sm.playSfx("dryer"); }
  giggle()  { return this.sm.playSfx("giggle"); }
  door()    { return this.sm.playSfx("door"); }
  lullaby() { return this.sm.playSfx("lullaby", { duck: true }); }

  // ★ 레이어링 복합 SFX (1 이벤트 = 여러 소리 시차·피치 겹쳐 재생!)
  chomp()   { return this.sm.playLayered("eat_yummy"); }
  equip()   { return this.sm.playLayered("dress_transform"); }
  splash()  { return this.sm.playLayered("splash_party"); }
  flush()   { return this.sm.playLayered("toilet_surprise"); }
  cook()    { return this.sm.playLayered("cook_magic", { duck: true, exciteBgm: true }); }
  ding()    { return this.sm.playLayered("order_ding"); }
  fanfare() { return this.sm.playLayered("gift_burst", { duck: true, exciteBgm: true }); }

  // 적응형 BGM & 채널 믹싱
  setRoomBgm(roomId)           { this.sm.setBgm(roomId); }
  setBgmIntensity(level)       { this.sm.setBgmIntensity(level); }
  setChannelVolume(ch, val)    { this.sm.setChannelVolume(ch, val); }
  toggleBgm()                  { return this.sm.toggleBgm(); }
  setMuted(flag)               { this.sm.setMuted(flag); }

  // ★ 학습 오디오: 단어 ID 기반 한/베 발음 1회 또렷하게 재생!
  playWord(wordId, langOverride = null) {
    return this.sm.playWord(wordId, langOverride);
  }

  speak(koText, viText, langOverride = null) {
    return this.sm.playWordByText(koText, viText, langOverride);
  }
}
