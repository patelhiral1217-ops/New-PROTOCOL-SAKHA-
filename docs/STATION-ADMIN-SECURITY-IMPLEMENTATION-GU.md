# Protocol Sakha — સ્ટેશન સભ્ય લોગિન અને ડેટા સુરક્ષા

સ્થિતિ: સુરક્ષા ડિઝાઇન અને rules draft; live Firebase પર deploy થયેલ નથી.

## નક્કી કરેલી કામગીરી
- દરેક પોલીસ સ્ટેશન માટે અલગ app-facing admin account બનાવવાનો નથી.
- એપ ઇન્સ્ટોલ કરનાર કર્મચારી પોતાના મોબાઇલ નંબરથી OTP દ્વારા પોતે નોંધણી/લોગિન કરશે.
- લોગિન પછી તે પોતાના home police stationના કર્મચારીઓ ઉમેરશે, સુધારશે અને કાઢી શકશે.
- બીજા સ્ટેશનના કર્મચારીઓની યાદી અથવા મેનેજમેન્ટ તેને ઉપલબ્ધ નહીં થાય.
- સ્ટેશનની ઓળખ માત્ર dropdown પસંદ કરીને નક્કી નહીં થાય. OTP પછી station-specific join code અથવા સમકક્ષ અધિકૃત ચકાસણી જરૂરી છે.
- ચકાસણી પછી જ trusted backend Firebase tokenમાં `role: station_member` અને અધિકૃત `stationId` આપશે. App client પોતે role અથવા stationId લખી/બદલી શકશે નહીં.
- Protocol Controllerનો અધિકૃત પ્રવેશ અલગ રહેશે; દરેક સ્ટેશનના સભ્યને admin કહેવામાં નહીં આવે.

## ડેટા અલગ રાખવાની રચના
- `stations/{stationId}/employees/{employeeId}`
- `stations/{stationId}/routes/{routeId}`
- `stations/{stationId}/points/{pointId}`
- `stations/{stationId}/dutyRecords/{recordId}`
- `dutyDeployments/{deploymentId}` — Protocol દ્વારા સંકલિત કામચલાઉ બહારના સ્ટેશનની ડ્યુટી.

દરેક કર્મચારીના રેકોર્ડમાં `homeStationId` રહેશે. સ્ટેશન સભ્ય તેને બનાવી શકે ત્યારે તે પોતાના stationId જેટલું જ હોવું જોઈએ; પછી update વખતે તે બદલાઈ શકશે નહીં. ઉદાહરણ: 21ના કર્મચારીને Infocityમાં બંદોબસ્ત આપવાથી તેનો homeStationId 21 જ રહેશે.

## હાલની એપ માટે જોખમ
હાલના reviewed sourceમાં કર્મચારી અને સ્ટેશન/રૂટની યાદી shared localStorage keysમાં છે અને sync એક shared Firestore collection મારફતે થાય છે. ફક્ત UIમાં station filter મૂકવાથી સુરક્ષા મળતી નથી. નવા station-scoped data path અને Firestore rules બંને સાથે client migration કરવું પડશે.

## જરૂરી અમલીકરણ ક્રમ
1. હાલની working app અને dataનો અલગ backup રાખવો; restore ચકાસવો.
2. Firebase Authenticationમાં phone OTP self-registration બનાવવું.
3. Station-specific join-code verification માટે trusted backend બનાવવું. Codeને client source અથવા ખુલ્લા Firestore documentમાં ન મૂકવો; expiry, one-time use અને rate limit રાખવા.
4. Backend દ્વારા station membership custom claims આપવી.
5. જૂના dataનું station-wise migration; homeStationId અને હાલના allocation destination વચ્ચે ભેદ રાખવો.
6. App syncને station-scoped paths પર ખસેડવો; જૂના shared syncને cutover પહેલાં disable/lock કરવો.
7. Firebase Emulator tests અને વાસ્તવિક Android/PC tests પાસ થયા પછી જ rules deploy કરવી.

## ફરજિયાત ટેસ્ટ
- Login વગર કોઈ station data વાંચી/લખી ન શકે.
- Station 21 member 21ના કર્મચારી/route/point જ મેનેજ કરી શકે.
- Station 21 member Infocity અથવા Adalaj data વાંચી/લખી ન શકે.
- Infocity member પણ 21/Adalaj data વાંચી/લખી ન શકે.
- Member પોતાનો stationId અથવા role clientથી બદલી ન શકે.
- Member employeeનો homeStationId બદલી ન શકે.
- Cross-station duty deploymentથી home employee record બદલાતો ન હોવો જોઈએ.
- Protocol Controller જ cross-station deployment ledgerમાં ફેરફાર કરી શકે.
- જૂના backupમાંથી restore કરતાં employee, route, point counts, duty history, reserve અને settings ચકાસવા.

## Activation gate
આ rules draft છે, live project પર લાગુ નથી. Firebase Auth, trusted station verification backend, migration, emulator tests અને rollback rehearsal પૂરા થયા વગર તેને deploy કરવી નહીં. હાલની APK/AABને secure station login ધરાવતી release તરીકે રજૂ ન કરવી.
