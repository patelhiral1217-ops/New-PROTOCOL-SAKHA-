# PROTOCOL SAKHA — GitHub પર APK અને EXE બનાવવાની માર્ગદર્શિકા

આ ફોલ્ડરમાં બધું તૈયાર છે. **ફોલ્ડરની અંદરની ફાઇલો** (ફોલ્ડર પોતે નહીં) GitHub repositoryના મૂળ (root)માં મૂકવાની છે.

## માળખું
- `Index.html` – આખી એપ (ડિઝાઇન/લોગો/હેડર યથાવત)
- `main.js`, `preload.js`, `prompt.html`, `prompt-preload.js` – Windows EXE (Electron)
- `native-shim.js`, `native-plugins-entry.js`, `capacitor.config.json` – Android APK (Capacitor)
- `package.json`, `icon*.png`, `NotoSansGujarati-*.ttf`
- `.github/workflows/build-apk.yml` અને `build-exe.yml` – બિલ્ડ સૂચનાઓ (**ફોલ્ડરનું નામ બરાબર `.github/workflows` જ રહેવું જોઈએ**)
- `docs/` – માર્ગદર્શિકા, રિપોર્ટ, 151 મુદ્દાની સ્થિતિ, જૂના workflow (સલામતી માટે રાખ્યા, વપરાતા નથી)
- `tests/` – લોજિક ટેસ્ટ (`node tests/reserve-priority.test.js`)

## ક્યાં અપલોડ કરવું
1. github.com → New repository → નામ `protocol-sakha` → **Private** → Create.
2. "uploading an existing file" પર ક્લિક કરો અને આ ZIP ખોલીને **અંદરની બધી ફાઇલો અને ફોલ્ડર** (`.github` સહિત) ખેંચીને મૂકો → Commit changes (branch: `main`).
   - `.github` ફોલ્ડર ફાઇલ મેનેજરમાં છુપાયેલું હોઈ શકે; "Show hidden files" ચાલુ કરો. ન દેખાય તો GitHubમાં "Add file → Create new file" માં `.github/workflows/build-apk.yml` લખી અંદરનું લખાણ paste કરો.

## APK બનાવવી
Actions → **Build PROTOCOL SAKHA APK** → Run workflow → લીલું ✔ થાય પછી નીચે Artifacts માંથી `PROTOCOL-SAKHA-apk` ડાઉનલોડ કરો (ZIP ખોલતાં `app-debug.apk`). ફોનમાં install કરવા "અજાણ્યા સ્રોતમાંથી install" ચાલુ કરવું.

## EXE બનાવવી
Actions → **Build PROTOCOL SAKHA EXE** → Run workflow → Artifacts માંથી `PROTOCOL-SAKHA-exe` ડાઉનલોડ કરો → `PROTOCOL-SAKHA.exe` (portable, install વગર ચાલે).

## જો લાલ ✘ આવે
Actionsમાં તે run ખોલો → ફેલ થયેલું step ખોલો → છેલ્લી 20 લાઇન કોપી કરીને મને મોકલો.

## મહત્વની નોંધ (પ્રામાણિક)
- આ workflow હું અહીં ચલાવી શક્યો નથી (નેટવર્ક બંધ). પહેલી વાર ચલાવ્યા પછી ફોન/PCમાં ટેસ્ટ કર્યા વગર Final Release ગણવી નહીં.
- APK **debug** પ્રકારની બને છે. જૂની signed APK પર update (data રાખીને) કરવા માટે એ જ keystoreથી sign થયેલી APK જોઈએ — `docs/old-workflows/` માં જૂનો signed workflow છે (keystore GitHub Secrets માં મૂકવી પડે). keystore કે password ક્યારેય repositoryમાં ન મૂકવા.
- ગુજરાતી OCR (Tesseract) ઇન્ટરનેટ વગર ચાલતું નથી; PDF/ઇમેજ માટેની લાઇબ્રેરી હવે APK/EXEમાં જ સામેલ થશે.
