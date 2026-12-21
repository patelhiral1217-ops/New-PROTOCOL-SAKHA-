# Protocol Sakha — 13-12-2026 સુધારા નોંધ

આ આવૃત્તિ ઉપલબ્ધ 26-10-2026ના reviewed source ZIP પરથી તૈયાર કરેલી છે. 12-12-2026ની ચર્ચામાં થયેલા બધા ફેરફારો આ મૂળ ZIPમાં પહેલેથી હતા એવું માનવામાં આવ્યું નથી; નીચેના બે ફેરફારો આ આવૃત્તિમાં source-level પર ઉમેર્યા છે.

## આ આવૃત્તિમાં ઉમેર્યું

1. **Admin Controller:** Final Control Centerમાંથી ખુલતી એક સંકલિત એડમિન પેનલ ઉમેરાઈ. તેમાં સુરક્ષા સ્થિતિ, કર્મચારી સંખ્યા, કાર્યક્રમો અને આજની ફાળવણીનો સારાંશ તથા હાલના સુરક્ષા સેટિંગ્સ, કર્મચારી સંચાલન, રજા, કાર્યક્રમ, conflict, audit અને backup સુધીના shortcuts છે. અલગ નવું authentication system બનાવ્યું નથી; હાલનું `PDRSecurity` જ વપરાય છે. સુરક્ષા બંધ હોય તો settingsમાંથી પાસવર્ડ સેટ કરવો જરૂરી છે.
2. **અગાઉના દિવસના રિઝર્વ સ્ટાફને પ્રાથમિકતા:** PSI તથા ASI/HC/PC સહિત હાલના બધા rank groups માટે ઓટો-રોટેશન ઉમેદવાર ક્રમમાં છેલ્લી અગાઉની duty-date પર ફાળવાયેલા કર્મચારીઓને પાછળ રાખવામાં આવે છે. એટલે એ દિવસે reserve રહેલા ઉપલબ્ધ કર્મચારીઓ આગળની ફાળવણીમાં પહેલાં આવે છે. જૂની least-recent allocation અને station rotation tie-breakers જાળવ્યા છે. આ નિયમ હાલના duty-board auto allocation અને “ફરી રોટેશન”ના candidate orderingમાં લાગુ પડે છે.
3. PSI અલગ અને ASI-HC-PC સંયુક્ત માંગણીના હાલના બે બોક્સ/ઇનપુટ જાળવ્યા છે; નવી rank રચના ઉમેરેલી નથી.

## ચકાસણી

- `Index.html`ના 21 inline JavaScript blocks: `node --check` PASS.
- `main.js`, `preload.js`, `prompt-preload.js`, `native-shim.js`, `native-plugins-entry.js`: syntax PASS.
- `package.json`, `capacitor.config.json`: JSON parse PASS.
- Browser/WebView runtime, વાસ્તવિક ડ્યુટી ડેટા સાથે reserve ordering, PDF/print, Firebase sync, Android ફોન અને Windows PC પર end-to-end પરીક્ષણ આ પર્યાવરણમાં થયું નથી.

## સક્રિય કરતા પહેલાં બાકી

- વાસ્તવિક કર્મચારી યાદી અને અલગ-અલગ દિવસની duty સાથે reserve-first પરિણામ ચકાસવું.
- Admin password સેટ કરીને login/logout અને recovery ચકાસવું.
- સંપૂર્ણ backup લઈ restore ચકાસવું.
- Android APK અને Windows EXE build/install/run ચકાસવું.
- APK release signing માટે GitHub Actions secrets (`PDR_KEYSTORE_BASE64`, `PDR_KEYSTORE_PASSWORD`, `PDR_KEY_ALIAS`, `PDR_KEY_PASSWORD`) જરૂરી છે. આ ZIPમાં keystore/password નથી અને APK અહીંથી build થયેલ નથી.
- Firebase cross-device sync માટે project configuration, authentication અને rules અલગથી ચકાસવા જરૂરી છે.

**મહત્વપૂર્ણ:** આ source-level સુધારેલી ZIP છે; તેને device-tested production release અથવા APK/EXE ગણવી નહીં. મૂળ ઉપલબ્ધ ZIPને અલગ રાખવામાં આવી છે; આ નવી ZIPમાં જ ફેરફાર છે.


## 13-12-2026 — અનુગામી સુધારા

4. Station-wise જૂની point allocation પદ્ધતિમાં પણ અગાઉની duty-date પર ફરજ ન કરેલા કર્મચારીઓને પ્રથમ પ્રાથમિકતા આપવાનો નિયમ ઉમેર્યો. આ ચકાસણી બધા સ્ટેશનોની અગાઉની તારીખની ફાળવણીને એકત્રિત કરે છે; જૂની route/point least-recently-used rotation પછીના tie-break તરીકે જાળવી છે.
5. આખા જિલ્લા ફાળવણી મોડ્યુલને codebaseમાં જાળવીને defaultથી બંધ કર્યું છે. Sidebarમાં entry દેખાતી નથી અને direct route call પણ રોકાય છે. અગાઉનું જિલ્લા route/rank data delete થતું નથી.
6. District moduleની સ્થિતિ Admin Controllerમાં સ્પષ્ટ દર્શાવાય છે.
7. Reserve-priority માટે duty-board અને station-wise allocatorના અલગ logic tests ઉમેર્યા/ચલાવ્યા; બંને PASS.

**નોંધ:** સંપૂર્ણ જિલ્લા-વ્યાપી production workflow, role-based permissions, Firebase sync, device testing, APK/EXE build અને real data regression હજી બાકી છે. જિલ્લા મોડ્યુલ આ buildમાં બંધ જ છે.
