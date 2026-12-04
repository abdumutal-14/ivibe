# MYVIBE — GitHub full source (v1.7.0)

## GitHub paketini ishga tushirish

Bu paketda Expo loyihasining root fayllari, barcha v1.7 manba kodlari, ikonka, resurslar, SQL, Edge Function va testlar mavjud. ZIPni oching va ichidagi fayl/papkalarni private repository rootiga joylang (ZIPning o‘zini emas). Yangi `package.json`, `index.js`, `.gitignore` kiritildi. Expo SDK 58 bog‘liqliklari rasmiy SDK 58 modul ro‘yxatidan tanlandi: https://raw.githubusercontent.com/expo/expo/sdk-58/packages/expo/bundledNativeModules.json . npm registriga ushbu muhitdan ulanib bo‘lmadi, shuning uchun dependency install va lockfile generatsiyasi bajarilmadi.

Windows (Node.js 22.13+ yoki mos LTS):

```powershell
npm install
Copy-Item .env.example .env
npm test
npx expo-doctor
npm start
```

`.env` ichidagi public Supabase URL va publishable/anon key ni o‘z loyihangizga moslang. Groq kaliti faqat Supabase Edge Function Secrets ichida qoladi. `npm install` yaratgan `package-lock.json` faylini GitHubga commit qiling. Mavjud loyihani yangilayotgan bo‘lsangiz `.env`, EAS projectId, bundle identifier va signing sozlamalarini saqlang.

Native iOS uchun: `npx eas-cli@latest login`, `npx eas-cli@latest build:configure`, `npx eas-cli@latest build --platform ios --profile preview`. Apple signing, Expo hisobi va native qurilma sinovi talab qilinadi. Expo Go mahalliy Swift modulini ishlatmaydi.

---

# MYVIBE v1.7.0 — Ultra Experience

## Yangilash (v1.6 dan)

1. Mavjud loyiha, `.env`, EAS projectId va bundle identifier ni zaxiralang. ZIP ichidagi `App.js`, `UltraUI.js`, `ultraCore.js`, `ultraCache.js`, `musicSmart.js`, `smartCore.js`, `assets/`, `modules/`, `tests/` va `supabase/functions/myvibe-ai/index.ts` fayllarini loyihaga ko‘chiring. `app.json` ichida versiyani 1.7.0 ga o‘zgartiring va ZIP dagi `expo-splash-screen` pluginini qo‘shing; boshqa shaxsiy sozlamalarni saqlang.
2. Mavjud SDK 58 loyihasida `npx expo install expo-haptics expo-glass-effect expo-splash-screen expo-modules-core` bajarilsin. Native build uchun `npx expo install expo-dev-client` (development build bo‘lsa). `npx expo start --clear` bilan JS funksiyalarini sinang. Native Liquid Glass, native waveform va launch screen uchun yangi iOS build kerak. Expo Go native waveform modulini o‘z ichiga olmaydi.
3. Supabase Edge Functions > `myvibe-ai` > yangi `index.ts` ni deploy qiling. `GROQ_API_KEY`, `MYVIBE_OWNER_ID`, mavjud SQL va storage siyosatlari o‘zgarishsiz. Tarjima `recommend` kvotasidan foydalanadi: bitta qo‘shiq bir necha paket (24 qator) bo‘lishi mumkin. Tarjima uchun foydalanuvchi tasdiqlashi kerak. API kalitini mobil kodga kiritmang.
4. Yangi loyiha bo‘lsa, quyidagi GitHub paketini ishga tushirish ko‘rsatmalaridan foydalaning. ZIP tayyor node_modules yoki IPA emas.
5. Qurilmada native sinov uchun EAS development yoki internal build tayyorlang. `eas build --platform ios --profile preview` mavjud eas.json asosida; Apple signing va qurilma ro‘yxatdan o‘tkazish talablari amal qiladi. Agar oldindan ios papkasi bor bo‘lsa, mahalliy native modul va yangi plugin uchun pod/prebuild sozlamalarini yangilash kerak (maxsus native o‘zgarishlarni zaxiralang).

## 12 funksiya

- Liquid Glass: iOS 26+ va mos buildda mini-player/nav bar; boshqa platforma/OS uchun blur yoki shaffof panel.
- Animated Splash: native statik launch screen va JS logo animatsiyasi; Reduce Motion qo‘llab-quvvatlanadi.
- Haptic: asosiy tugmalar, pleyer, navigatsiya, sevimlilar va swipe.
- Visualizer: iOS native modul AVAudioFile orqali lokal/keshdagi qo‘llab-quvvatlangan audio (MP3/M4A/PCM va boshqalar) amplitudasini oldindan hisoblaydi, ijro pozitsiyasi bo‘yicha ko‘rsatadi. 20 MB / 30 daqiqa chegarasi. Expo Go PCM 16-bit WAV uchun JS tahlil; mos fayl yoki native modul bo‘lmasa dekorativ animatsiya aniq belgilanadi. Bu real-time FFT/spectrum emas, mikrofon ishlatilmaydi. Native modul hali Apple SDK bilan kompilyatsiya yoki telefonda sinovdan o‘tmagan.
- Vinyl: pleyerda aylanuvchi muqova, pauza va Reduce Motion.
- Immersive Lyrics: katta matn, sinxron scroll, seek, to‘liq ekran va ijro boshqaruvi.
- Gesture: muqovani chap/o‘ngga surib keyingi/oldingi trek. Profil orqali o‘chiriladi.
- Music DNA: mahalliy janr/ijrochi/trek reytingi, haqiqiy tinglash soniyalari bo‘yicha; AI taxmin emas. Ixtiyoriy Groq AI Music DNA izohi tanlangan davr statistikasini rozilik bilan yuboradi. Groq tavsiya/Assistant oldingi kabi ishlaydi.
- Wrapped: 7 kun, joriy oy va yil hisobotlari, faqat v1.7 dan yozilgan kunlik statistika. Eski yig‘ma tarix saqlanadi, tarixiy kunlar taxmin qilinmaydi.
- Lyrics Translation: o‘zbek/rus, mavjud transkripsiyadan Groq orqali; indekslar saqlanadi, offline natija, xato bo‘lishi mumkin. Yangi matn qidirilmaydi.
- Smart Cache: ixtiyoriy, 100 MB yakuniy kesh, 20 MB/trek, qayta ijroda mahalliy fayl. LRU, joriy navbat himoyasi, account-scope. Yuklashda qo‘shimcha trafik va vaqtinchalik fayl bo‘lishi mumkin; OS keshni o‘chirishi mumkin. Cloud sessiyasi saqlangan bo‘lishi kerak. Doimiy offline uchun avvalgi Download funksiyasidan foydalaning.
- Listening History: oxirgi 500 ijro boshlanishi (UI 100 ta), kunlik hisoblar 366 kungacha. JS fon rejimida to‘xtatilsa tinglangan vaqt kam hisoblanishi mumkin. Profil > Maxfiylik orqali tozalash.

## Tekshiruv

`node tests/smart-core.test.mjs` va `node tests/ultra-core.test.mjs` — lokal algoritm testlari. `TEST_REPORT.md` natijalari va qurilma tekshiruvi ro‘yxati. Mavjud ikonka baytma-bayt saqlangan. Supabase/Groq jonli ulanish, Expo dependency install, iOS build va qurilma sinovi bajarilmagan.

---

Quyidagi eski v1.5 yo‘riqnomasi avvalgi funksiyalar va Supabase sozlash tafsilotlari uchun saqlangan. Yangilash bo‘yicha yuqoridagi v1.7 yo‘riqnomasiga amal qiling.

# MYVIBE v1.5.0 — Aurora Glass / Smart Music

Shaxsiy iOS Hybrid music player. v1.4.1 dizayni, asl ikonka, bundle identifier, mavjud AsyncStorage kaliti, audio papkasi, Supabase jadvallari va Groq AI Lyrics/tavsiyalari saqlangan. Metadata va muqova lokal qurilmada saqlanadi; yangi Supabase jadvali kerak emas.

## 1. Avvalgi v1.5 bo‘yicha arxiv yo‘riqnomasi (faqat tarixiy)

1. Avval eski loyiha va `.env` faylini zaxiralang. `.env` yoki API secretlarni GitHub'ga joylamang.
2. ZIP ichidagi `App.js`, `musicSmart.js`, `smartCore.js`, `assets/` va `supabase/functions/myvibe-ai/index.ts` ni mavjud loyiha ichiga ko‘chiring. `app.json` da `expo.version` ni `1.5.0` qiling, `expo.icon` va `expo.ios.icon` ni `./assets/icon.png` ga bog‘lang. Mavjud EAS projectId, bundleIdentifier va boshqa shaxsiy konfiguratsiyani saqlang. `app.json` ni ko‘r-ko‘rona almashtirmang.
3. Loyiha terminalida:

```bash
npx expo install expo-image-manipulator
npm install jpeg-js
```

4. `.env` ga `EXPO_PUBLIC_MUSICBRAINZ_CONTACT` qo‘shing: MusicBrainz uchun ochiq aloqa manzili (email yoki loyiha URL); bu maxfiy API kaliti emas. Masalan `EXPO_PUBLIC_MUSICBRAINZ_CONTACT=your-public-contact@example.com` qiymatini o‘z haqiqiy ochiq aloqa manzilingiz bilan almashtiring. Metro va EAS muhitida ham bu qiymatni kiriting. MusicBrainz sozlanmasa ichki taglarni offline o‘qish ishlaydi.
5. Supabase'da `myvibe-ai` Edge Function'ni yangi `index.ts` bilan qayta deploy qiling (Dashboard editor orqali yoki CLI). Oldingi `GROQ_API_KEY`, `MYVIBE_OWNER_ID` saqlanadi. `ai.sql` oldin bajarilgan bo‘lsa qayta ishga tushirish shart emas.
6. `npx expo start --clear`. Telefon bilan sinang. Native dependency o‘zgargani sababli mavjud development/production buildni qayta yig‘ish talab qilinishi mumkin. Expo Go versiyasi mos bo‘lishi kerak.

## 2. Yangi loyiha bo‘lsa (Windows)

Node.js LTS, Git va Expo SDK 58 ga mos muhit kerak. ZIP ochilgan papkada:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup.ps1
cd myvibe
```

Skript blank Expo loyihasini yaratadi, fayllarni ko‘chiradi, kutubxonalarni o‘rnatadi. `.env.example` dan `.env` nusxasini oling. `npx expo start --clear` orqali ishga tushiring. SDK 58 va Expo Go mosligi hamda native dependency buildi qurilmada tekshirilishi kerak.

## 3. Supabase / Groq (birinchi marta)

- Supabase SQL Editor: yangi loyihada avval `supabase.sql` (faqat bir marta), keyin `ai.sql`. Yopiq `music` Storage bucket, RLS va egaga bog‘langan treklar yaratiladi.
- Authentication > Users: o‘zingiz uchun tasdiqlangan email/parol hisobini yarating. Ochiq signup'ni o‘chirish tavsiya qilinadi. Foydalanuvchi UUID qiymatini oling.
- `.env` da `EXPO_PUBLIC_SUPABASE_URL` va `EXPO_PUBLIC_SUPABASE_KEY` (publishable/anon key) kiriting. Service role yoki secret key ishlatmang. EAS build muhitida ham EXPO_PUBLIC qiymatlari kerak.
- Edge Functions > Secrets: `GROQ_API_KEY`, `MYVIBE_OWNER_ID` (o‘z UUID'ingiz); ixtiyoriy `MYVIBE_CHAT_MODEL=openai/gpt-oss-120b`. Groq API kaliti serverda qoladi.
- CLI orqali: `npx supabase login`, `npx supabase init` (config yo‘q bo‘lsa), `npx supabase link --project-ref YOUR_PROJECT_REF`, `npx supabase functions deploy myvibe-ai --no-verify-jwt`. Gateway JWT tekshiruvi o‘chiq bo‘lsa ham funksiyada `auth.getUser(token)` orqali autentifikatsiya va egaga moslik majburiy tekshiriladi. Mavjud Dashboard deploy sozlamasini o‘zgartirish shart emas, agar u ishlayotgan bo‘lsa.
- MYVIBE > Profil > Cloud orqali kiring. AI server bilan real sinov bajaring.

## 4. Yangi funksiyalar

| Funksiya | Qanday foydalaniladi |
|---|---|
| Smart Album Cover | MP3 ID3v2.3/v2.4 APIC yoki M4A/MP4 covr ichidagi old muqova avtomatik olinadi; bo‘lmasa trek menyusidan MusicBrainz qidiruvi orqali albom tanlang, Cover Art Archive mavjud bo‘lsa rasm olinadi. |
| Auto Metadata | Importda MP3/M4A/MP4 taglari o‘qiladi. Tag bo‘lmasa `Artist - Title` fayl nomidan taxmin qilinadi. Profil > Eski treklarni avtomatik tahlil qilish tugmasi avval tahlil qilinmagan treklarni qayta ishlaydi. Trek ⋯ > Metadata va muqova orqali tahrir, mahalliy o‘qish yoki katalog qidirish mumkin. |
| Dynamic Theme | Profil > Dynamic Theme. Haqiqiy muqova piksellaridan olinadigan qoramtir gradient (o‘qiladigan oq matn uchun), aks holda oldingi Aurora Glass fon. |
| AI DJ | AI bo‘limida kayfiyatni yozing, mix yarating. Groq kutubxonadagi mavjud trek identifikatorlaridan tartibli navbat qaytaradi. Ijro yoki playlist saqlashni o‘zingiz tanlaysiz. |
| AI Music Assistant | AI bo‘limida musiqa haqida savol yozing. So‘nggi 10 chat xabari sessiya ichida saqlanadi, musiqiy kontekst bilan Groq'ga yuboriladi. Javob va ixtiyoriy mix, tashqi kashfiyotlar. Chatni tozalash mumkin. |
| Sleep Timer | Pleyer yoki Profil > Sleep Timer: 5/15/30/45/60/90 daqiqa. Qolgan vaqt, bekor qilish, muddatda pause. JS timer fon rejimida OS tomonidan to‘xtatilishi mumkin; faol holatga qaytishda deadline tekshiriladi. App yopilsa timer saqlanmaydi. Qulflangan ekranda aniq vaqt kafolatlanmaydi. |

Avtomatik internet katalog qidiruvi default o‘chiq: Profil > Avtomatik katalog qidiruvi orqali rozilik bilan yoqing. Auto match faqat nom va ijrochi aniq mos kelib, albom bitta bo‘lsa tanlanadi. Bir necha albom yoki topilmagan muqovada qo‘lda tanlang. Faqat metadata qidiruvga yuboriladi, audio emas. MusicBrainz so‘rovlari ketma-ket, kamida 1.1 sekund oralig‘ida. Cover Art Archive barcha treklar uchun rasm bermaydi; dekorativ muqova fallback sifatida qoladi. Mahalliy keshdagi rasmlardan shaxsiy foydalaning, muqova huquqlari alohida amal qiladi.

Metadata cheklovi: ID3v2.2, unsynchronized/compressed ID3 va noan'anaviy MP4 taglari, 8 MB dan katta tag/moov, FLAC/WAV/AAC ichki taglari hozircha qo‘llanmaydi. Fayl nomi va katalog/manual fallback ishlaydi. Metadata audio faylning o‘ziga qayta yozilmaydi; lokal kutubxona ko‘rinishini o‘zgartiradi. Metadata/muqova boshqa iPhone'ga avtomatik sinxronlashmaydi. Qidiruv nom, ijrochi, albom va janr bo‘yicha ishlaydi.

## 5. Oldingi funksiyalar va cheklovlar

- Offline audio import, mahalliy playlistlar, favorites, qidiruv, shuffle/repeat, native navbat, mini player, Lock Screen metadata, fon ijrosi, Supabase private cloud upload/download/streaming.
- Cloud upload va AI lyrics 20 MB/trek chegarasi; signed URL 1 soatlik, kerak bo‘lsa navbatni qayta boshlang. Audio format qo‘llovi qurilma kodekiga bog‘liq.
- AI Lyrics MP3/M4A/MP4/WAV/FLAC uchun Groq Whisper Large V3: vaqt belgilari, offline cache. Bu taxminiy transkripsiya, rasmiy lyrics emas. Audio faqat rozilikdan keyin va foydalanish huquqi mavjud fayllar uchun yuboriladi.
- AI tavsiyalari, DJ va Assistant birgalikda kuniga 20 ta chat/tavsiya so‘rovi (UTC); lyrics uchun 10 ta yangi so‘rov. Groq va Supabase bepul limitlari alohida, o‘zgarishi mumkin. AI ishlashi internet, to‘g‘ri deploy, auth va API limitlariga bog‘liq. Tashqi qo‘shiqlar taklif, katalogda tekshirilmagan, Apple Music qidiruviga o‘tadi; avtomatik bepul ijro/yuklab olish yo‘q.
- Shaxsiy bitta egali ilova: playlist/favorites/metadata/tinglash tarixi lokal, ko‘p akkauntli ajratish va to‘liq sinxronlash yo‘q. App o‘chirilsa lokal audio va muqovalar yo‘qolishi mumkin.
- Tanlangan ikonka o‘zgarmagan. Spotify belgisiga o‘xshashligi sababli ommaviy tarqatishdan oldin mustaqil ikonka tanlang.

## 6. iPhone build

`npx eas-cli@latest login`, `npx eas-cli@latest build:configure`, `npx eas-cli@latest device:create`, `npx eas-cli@latest build --platform ios --profile preview`. Mavjud EAS loyiha va bundleIdentifier ni saqlang. Yangi loyihada unikal bundleIdentifier kerak. Ichki tarqatish provisioning va Apple Developer Program talablariga bog‘liq. Expo Go o‘z ikonkasi bilan ishlaydi; MYVIBE bosh ekran ikonkasi uchun mustaqil build zarur.

## 7. Sinov holati

Statik JS/JSX/TS parser tekshiruvi va sintetik ID3/MP4 tag, muqova frame, filename, rang palitrasi testlari bajarilgan (`node tests/smart-core.test.mjs`). Original ikonka va dizayn grafiklari hash bo‘yicha saqlangan. Native Expo dependency o‘rnatish/build, real MusicBrainz/Cover Art Archive, Groq, Supabase va iPhone integratsion sinovi bajarilmagan.

Qurilmada tekshiring: (1) eski kutubxona saqlanishi; (2) MP3/M4A muqovali va muqovasiz import; (3) katalog roziligi, noaniq albom tanlash, offline fallback; (4) gradient va toggle; (5) DJ mix ijrosi va saqlanishi; (6) Assistant chat va external link; (7) Sleep Timer foreground, lock screen va background; (8) AI Lyrics, eski tavsiyalar, offline/cloud, AirPods/Lock Screen; (9) begona user/yo‘q JWT va quota; (10) tarmoq xatosi va API limit.

Rasmiy docs: https://musicbrainz.org/doc/MusicBrainz_API ; https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting ; https://musicbrainz.org/doc/Cover_Art_Archive/API ; https://docs.expo.dev/versions/latest/sdk/imagemanipulator/ ; https://docs.expo.dev/versions/latest/sdk/audio/ ; https://console.groq.com/docs ; https://supabase.com/docs/guides/functions ; https://docs.expo.dev/build/internal-distribution/
