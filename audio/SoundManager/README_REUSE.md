# 🎧 SoundManager — 다른 게임에 복사해서 바로 쓰는 독립 오디오 모듈

> ⚠️ **라이선스 수칙**: 상업 라이선스 확인된 오디오만 사용하세요! (ElevenLabs 유료 플랜 / Suno Pro / Udio Pro / Stable Audio / Google Lyria 2 / 자체 제작 음원)

## 📦 다른 프로젝트로 재사용하는 법 (딱 3단계!)

### 1단계: 폴더 복사
아래 폴더를 새 게임 프로젝트로 그대로 복사합니다:
- `audio/SoundManager/` (`SoundManager.js`, `config.js`, `sound_manifest.json`)
- (선택) 공용 음원 폴더 `audio/bgm/`, `audio/sfx/`, `audio/voice/`

### 2단계: JSON에 음원 등록 (코드 수정 0줄!)
`audio/SoundManager/sound_manifest.json` 에 파일 경로만 교체/추가합니다:
- **AI SFX (ElevenLabs text-to-SFX)** → `audio/sfx/` 에 넣고 `"sfx"` 섹션에 등록
- **AI BGM (Suno / Udio / Stable Audio / Lyria 2)** → `audio/bgm/` 에 넣고 `"bgm"` 섹션에 등록
- **복합 레이어 효과음** → `"layeredSfx"` 에 `{ sfx, delayMs, gain, pitchOffset }` 배열 등록
- **한/베 학습 단어 발음** → `audio/voice/` 에 넣고 `"words"` 에 `"단어ID": { "ko": "...", "vi": "..." }` 등록

### 3단계: 게임 코드에서 3줄 연결
```js
import { SoundManager } from "./audio/SoundManager/SoundManager.js";

const sm = new SoundManager();
await sm.init("audio/SoundManager/sound_manifest.json");

sm.setBgm("house");          // 방별 BGM 크로스페이드 (첫 터치 후 자동 시작)
sm.playSfx("pop");           // 피치·볼륨 자동 미세 변주 + 동시재생 상한 적용
sm.playLayered("gift_burst", { duck: true, exciteBgm: true }); // 레이어 복합 SFX + 적응형 BGM 고조
sm.playWord("donut", "both"); // 한/베 이중언어 단어 발음 또렷하게 1회 재생
```

## 🎛️ 튜닝 포인트 (`audio/SoundManager/config.js`)
- `channels`: `master / bgm / sfx / voice` 비율 (기본값 `voice(0.94) > sfx(0.78) > bgm(0.26)`)
- `variation`: `defaultPitchJitter`, `defaultVolumeJitter` (로봇 반복감 제거 강도)
- `pooling`: `maxConcurrentSfx`, `maxConcurrentPerKey`, `defaultCooldownMs` (저사양 기기 보호)
- `safetyLimiter`: `DynamicsCompressorNode` 키즈 안전 과출력 차단!
