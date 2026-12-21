# PROTOCOL SAKHA — Release Readiness નોંધ

## આ build માં થયેલા કામ

1. એડમિન કંટ્રોલર Final Control Centerમાંથી ખૂલે છે. તેમાં સુરક્ષા સ્થિતિ, કર્મચારી સંખ્યા, કાર્યક્રમો, આજની ફાળવણી અને હાલના સંચાલન shortcuts દર્શાવાય છે.
2. PSI તથા ASI/HC/PC સહિતના જૂના station-wise point allocationમાં અગાઉની ઉપલબ્ધ duty-date પર ફરજ ન કરેલા (reserve રહેલા) કર્મચારીઓને પહેલાં પસંદ કરવાની પ્રાથમિકતા ઉમેરાઈ છે. પછી જૂની least-recently-used route/point rotation અને pointer tie-break જળવાય છે.
3. નવા duty-board allocationમાં અગાઉની duty-dateના assigned કર્મચારીઓને પાછળ રાખવાની reserve-first પ્રાથમિકતા પહેલેથી હતી; તેનું અલગ logic test પણ ચલાવ્યું.
4. આખા જિલ્લા ફાળવણીનું અલગ મોડ્યુલ કોડમાં જાળવ્યું છે, પરંતુ `PROTOCOL_DISTRICT_MODULE_ENABLED=false` હોવાથી sidebarમાં દેખાતું નથી અને સીધો route ખોલવાનો પ્રયાસ પણ અટકે છે. તેના route/rank data keys કાઢ્યા નથી. હાલ વપરાશકર્તાની સૂચના મુજબ બંધ જ રહેશે.
5. PSI અલગ અને ASI-HC-PC સંયુક્ત જરૂરિયાતના હાલના બોક્સ જાળવ્યા છે.

## આ પર્યાવરણમાં થયેલી ચકાસણી

- `Index.html` ના 21 inline JavaScript blocks: `node --check` PASS.
- મુખ્ય Electron/native JavaScript ફાઇલો: syntax PASS.
- `package.json` અને `capacitor.config.json`: JSON parse PASS.
- HTML parser sanity check: PASS.
- Duty-board reserve-first test: PASS (અગાઉ duty કરેલો A પાછળ, reserve B આગળ).
- Station-wise point rotation reserve-first test: PASS (અગાઉની તારીખે reserve રહેલો B આગળ).
- District module default-disabled gate: source check PASS.
- ZIP integrity test: build પછી ચલાવવાનું.

## હજી બાકી — activation પહેલાં ફરજિયાત

આ કામો આ સત્રમાં વાસ્તવિક Android/Windows ઉપકરણ, Firebase account અથવા production duty database વગર પ્રમાણિત કરી શકાય તેમ નથી:

- વાસ્તવિક કર્મચારી યાદી અને ઘણા દિવસોના duty records પર સંપૂર્ણ regression test; ખાસ કરીને એક જ દિવસે અનેક ફરજ અને overlapping time conflicts.
- Admin login/logout, recovery code, inactivity lock અને Firebase multi-device permissionsનું live test. હાલનું security layer app-level છે; અલગ role-based admin authorization/Firebase rulesની સંપૂર્ણ ચકાસણી બાકી છે.
- Full backup export પછી નવા profile/device પર restore અને data integrity test.
- PDF/print અને Gujarati font renderingનું Android અને Windows પર પરીક્ષણ.
- Android APK workflow ચલાવી APK install/run test. હાલ source packageમાં release keystore નથી; workflow debug APK બનાવે છે, signed production release નહીં.
- Windows EXE workflow ચલાવી clean Windows PC પર install/run test.
- Firebase project configuration, authentication providers, Firestore rules અને cross-device syncનું live validation.
- જિલ્લા-વ્યાપી મોડ્યુલનું સંપૂર્ણ field validation, permissions/sync અને અધિકૃત રૂટ-પોઇન્ટ ડેટા ચકાસણી. આ મોડ્યુલ હાલ બંધ છે અને મંજૂરી વગર ચાલુ ન કરવું.

## સલામતી નોંધ

આ ZIP source-level સુધારેલી આવૃત્તિ છે; તેને device-tested production release, APK અથવા EXE તરીકે ગણવી નહીં. પહેલાં હાલના live dataનો સંપૂર્ણ backup લો. જિલ્લા મોડ્યુલ બંધ જ રાખો જ્યાં સુધી અધિકૃત રીતે ચાલુ કરવાની મંજૂરી ન મળે.
