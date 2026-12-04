# MYVIBE 1.7 — tekshiruv

## Bajarildi

- PASS — 7 ta JS/JSX/TS manba fayli TypeScript parser yordamida sintaksis tekshiruvi (typecheck emas).
- PASS — oldingi ID3/APIC, MP4, metadata va palitra testlari.
- PASS — kunlik tarix, 7 kun/oy/yil agregatsiyasi, reyting, delta cheklovi, kesh LRU va himoyalangan treklar, PCM 16-bit WAV amplitudasi, noto‘g‘ri WAV va tarjima qatorlari testi.
- PASS — Swift frontend syntax parse; Apple SDK typecheck/link emas.
- PASS — Ruby podspec syntax.
- PASS — asl ikonka SHA-256 v1.6 bilan bir xil.
- PASS — app.json va local module JSON sintaksisi, ZIP CRC.

## Qurilmada tekshirish kerak

- Expo SDK 58 dependency install va `npx expo doctor`.
- iOS native EAS build, module autolinking, signing, Liquid Glass iOS 26+ va fallback.
- Cold start logo animation, reduced motion, small screen, mini-player and tab bar, swipe gesture.
- Import MP3/M4A/WAV, playback/pause, skip/repeat/shuffle, audio background/Lock Screen, headphones.
- Native waveform decode and playhead synchronization on MP3/M4A; Expo Go WAV and decorative fallbacks.
- Lyrics scroll/seek/fullscreen, AI translation lines/long songs/Groq quota/invalid responses, local/offline display.
- Playlist/metadata/theme/AI DJ/Assistant/Sleep Timer regression.
- Cache download/network interruption/limit/account changes/replay/eviction/OS purge; permanent downloads unaffected.
- History plays/seeks/repeats/background behavior and clearing; date periods; Music DNA optional AI.
- Supabase authentication, RLS, Edge Function redeployment and Groq integration.

No native iPhone build, device UI run, npm install or live backend test was performed in this environment. The visualizer is playhead-synchronized amplitude, not live FFT. Background JavaScript timers and history can be suspended by iOS. Code is a source release, not a tested IPA.
