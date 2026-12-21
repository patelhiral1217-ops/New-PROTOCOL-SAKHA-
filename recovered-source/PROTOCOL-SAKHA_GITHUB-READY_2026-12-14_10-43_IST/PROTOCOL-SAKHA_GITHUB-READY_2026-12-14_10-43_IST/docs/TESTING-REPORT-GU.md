# Testing Report — 14-12-2026 (પ્રામાણિક)

## થયેલા ટેસ્ટ
- `Index.html` 21 script block: `node --check` PASS.
- `tests/reserve-priority.test.js`: **10/10 PASS** (station board અને CM/VIP events: પાછલા દિવસે ડ્યુટી કરેલા છેલ્લે, રજા પરવાળા Reserve નહીં, ફક્ત છેલ્લો ડ્યુટી-દિવસ ગણાય, એક દિવસમાં બીજી પસંદગી અલગ, બીજો કાર્યક્રમ સ્વતંત્ર, PSI અને PC જૂથ અલગ).
- `tests/point-leave-and-conflict.test.js`: **10/10 PASS** (point-duty Reserve/રજા/ડ્યુટી ક્રમ, સમય ઓવરલેપ, back-to-back, એક દિવસમાં અલગ સમયે બીજી ડ્યુટી, બીજી તારીખ, રજા પર ડ્યુટી ન મળે). નોંધ: ટેસ્ટ T7 ફક્ત સામાન્ય તપાસ છે, cache સાબિતી નથી.
- બંને workflow YAML parse PASS; APK injection snippet નકલ પર ચલાવી PASS.
- ટેસ્ટ ડમી ડેટા પર છે, એપમાંથી ખેંચેલા કોડ સાથે.

## થયા નથી
- APK/EXE બિલ્ડ (નેટવર્ક બંધ) — GitHub પર તમારે Run કરવું.
- ફોન/PC પર ચલાવીને UI, PDF, ગુજરાતી ફોન્ટ/લોગો, Firebase બે ડિવાઇસ Sync, Restore, વાસ્તવિક ૪૯ કર્મચારી ડેટા.
- Firebase region/Rules (Console માં તમારે ચકાસવું).
- Capacitor 7 પિન અને નવો plugin bundle પહેલી વાર GitHubમાં ચાલશે; ફેલ થાય તો લોગ મોકલો.
- ગુજરાતી OCR ઇન્ટરનેટ પર નિર્ભર.

આને device-tested Final Release ગણવી નહીં.
