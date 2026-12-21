# Protocol Sakha — સ્ટેશન-વાઇઝ એડમિન સુરક્ષા અમલીકરણ

સ્થિતિ: ડિઝાઇન/સુરક્ષા પૂર્વ-તપાસ (કોડમાં સક્રિય નથી)
આધાર: 14-12-2026 reviewed source ZIP

## હાલની કોડ તપાસમાં મળેલી હકીકતો
- કર્મચારી યાદી `protocol_employees` નામની એક જ localStorage યાદીમાં છે.
- પોલીસ સ્ટેશન અને રૂટ `protocol_police_station_routes`માં એક જ યાદી તરીકે છે.
- Firestore sync module બંને સહિત અનેક `pdr_*` અને `protocol_*` keys ને એક જ configured collectionમાં sync કરે છે.
- હાલનું `PDRSecurity` local-device password/lock છે; station-specific identity/role authorization નથી.
- તેથી માત્ર UI filter અથવા અલગ પાસવર્ડ બનાવવાથી બીજા સ્ટેશનનો ડેટા સુરક્ષિત થતો નથી. હાલના shared Firestore collection/rules સાથે station isolation જાહેર કરી શકાતું નથી.

## અમલીકરણનો સુરક્ષિત ક્રમ
1. **Backup + migration rehearsal:** જૂના storage keysને overwrite કર્યા વગર snapshot/restore ચકાસવું; દરેક કર્મચારી માટે `homeStationId` અને દરેક station માટે સ્થિર `stationId` તૈયાર કરવું. હાલનું `station` field allocation destination તરીકે વપરાતું હોય તો તેને home ownership તરીકે બદલવું નહીં.
2. **Identity and roles:** Firebase Authentication આધારિત user identity; roles `super_admin` અને `station_admin`; station adminના token/custom claimsમાં એક જ `stationId`.
3. **Firestore data partition:** `stations/{stationId}/employees/{employeeId}`, `stations/{stationId}/routes/{routeId}`, `stations/{stationId}/dutyRecords/{recordId}`. District/super-admin-only collections અલગ રાખવી.
4. **Firestore Security Rules:** station adminને ફક્ત tokenના `stationId) સાથે મેળ ખાતા path પર read/write; બીજા station IDs પર deny; super adminને નિયંત્રિત global access. Client-side filtersને security boundary માનવી નહીં.
5. **Duty cross-station deployment:** home employee record station admin પાસે જ રહે. Duty allocationમાં employee reference + temporary duty station/route/point + date/time રાખવા; cross-station assignmentથી home ownership બદલાય નહીં.
6. **Compatibility phase:** જૂના single-collection syncને migration દરમિયાન read-only/paused રાખવો; verified import પછી જ નવા partitioned sync પર switch કરવો. જૂનો data અને જૂની APK/AAB rollback માટે અક્ષત રહે.
7. **UI:** station admin login પછી ફક્ત પોતાનું station dashboard/employee management; super adminને બધા stations અને admin provisioning; unauthorized actions UI અને backend બંને સ્તરે block.

## જરૂરી regression / acceptance tests
- 21 નંબરના station adminને 21ના કર્મચારીઓ જ દેખાય; Infocity/Adalaj/અન્ય stationના records read/write ન થઈ શકે.
- Infocity adminને માત્ર Infocityના home records દેખાય.
- super admin બધા station admins બનાવી/બંધ કરી શકે અને station data જોઈ શકે.
- 21ના કર્મચારીને Infocity duty આપતાં `homeStationId` અપરિવર્તિત રહે.
- same-day 2–3 duty changes અને return/going pairingમાં employee identity તથા rotation history જળવાય.
- જૂના backupમાંથી restore પછી employees, routes, point requirements, allocations, reserve history અને settings યથાવત્ રહે.
- Firebase rules emulator tests: unauthenticated deny; wrong-station read/write deny; matching-station allowed; super-admin access allowed.
- Android APK અને Windows EXE runtime tests પછી જ release.

## Release guard
આ તબક્કે station admin loginને production-secure તરીકે રજૂ કરવો નહીં. Firebase Authentication, deployed Security Rules અને emulator/device tests પાસ થયા વગર station-wise access ON ન કરવું.
