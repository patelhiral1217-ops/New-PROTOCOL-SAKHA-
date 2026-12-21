# ફેરફાર યાદી — 14-12-2026 (આધાર: ZIP A)

ડિઝાઇન, CSS, કલર, હેડર, લોગો, PDF/ઇમેજ ડિઝાઇન અને ફાળવણી પદ્ધતિ બદલાઈ નથી.

**Index.html**
1. Reserve-first (station board): `dailyHistory()` + `priorDayState()`; ત્રણ સ્ત્રોત (board, CM/VIP events, point duty) એક ઇતિહાસમાં; રજા/અનુપલબ્ધ Reserve નહીં.
2. CM/VIP કાર્યક્રમ `choose()`: `eventPriorDayState()` — Reserve → બાકીના → અગાઉ ડ્યુટી કરેલા.
3. જૂનો point-duty ફાળવણી: હવે રજા-સભાન (Reserve → પાછલા દિવસે રજા → અગાઉ ડ્યુટી કરેલા); રજા બદલાય ત્યારે cache તાજું.
4. Admin Controllerમાં "જિલ્લા સુવિધા ON/OFF" (19 વિકલ્પો, બધા OFF; `districtFeatures` હંમેશા false).
5. જિલ્લા ફાળવણી મોડ્યુલ બંધ જ.

**Build (GitHub)**
6. APK workflow: Capacitor 7 પિન; Filesystem/Share/App પ્લગઇન bundle (`lib/native-plugins.js`) અને script tag ઇન્જેક્શન — એના વગર APKમાં PDF/બેકઅપ સેવ/શેર ચાલે નહીં એવું જોખમ હતું; html2canvas/jsPDF ઓફલાઇન લાઇબ્રેરી પેક.
7. EXE workflow: html2canvas/jsPDF ઓફલાઇન લાઇબ્રેરી `www/lib` માં.
8. રૂટમાંના જૂના (ન વપરાતા) `build-*.yml`, `patch_gradle.py` → `docs/old-workflows/` (કાઢ્યા નથી).

**ઇરાદાપૂર્વક ન કર્યું:** PDF હેડર બદલવું (મંજૂર સેમ્પલ ડિઝાઇન); સાઇડબારમાં નવી Admin એન્ટ્રી; જિલ્લા મોડ્યુલ ચાલુ કરવું.
