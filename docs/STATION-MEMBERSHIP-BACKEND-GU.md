# Phone OTP અને station join-code backend

આ backend code draft છે; live Firebase પર deploy થયેલ નથી.

## Flow
1. Firebase Phone Authenticationથી કર્મચારી પોતે OTP login/sign-up કરે.
2. Login પછી કર્મચારીને તેના પોલીસ સ્ટેશનનો અધિકૃત join code આપવામાં આવે.
3. App `redeemStationJoinCode` callable functionને ફક્ત code મોકલે છે. App stationId મોકલી શકતું નથી.
4. Function hashed code documentમાંથી stationId વાંચે છે, expiry અને usage limit તપાસે છે, codeનો ઉપયોગ transactionમાં નોંધે છે અને Firebase custom claims આપે છે:
   - `role: station_member`
   - `stationId: <verified station>`
5. App ID token force-refresh કરે અને પછી station-scoped Firestore paths વાપરે.

## Join-code document
Path: `stationJoinCodes/{sha256(UPPERCASE_CODE)}`

Fields:
- `stationId`: stable station ID
- `active`: boolean
- `expiresAt`: Firestore Timestamp
- `uses`: integer, શરૂઆતમાં 0
- `maxUses`: integer, one-time code માટે 1

Plain code ક્યારેય Firestoreમાં ન લખવો. Code generation અને document creation trusted Admin SDK environmentમાંથી જ કરવું. Service-account key ક્યારેય app અથવા GitHubમાં commit ન કરવી.

## Setup before deployment
- Firebase Phone Authentication enable કરો.
- Firebase App Check configure કરો; callable function App Check enforce કરે છે.
- Trusted environmentમાં station join-code generation tool બનાવો/ચાલુ કરો.
- Protocol Controllerનું initial claim trusted Admin SDKથી bootstrap કરો.
- Emulator Suiteમાં expiry, invalid code, replay, max-use race, already-member, and cross-station denial tests ઉમેરો.
- Rules migration અને app client integration પૂરી થયા પછી જ deploy કરો.

## Important
આ function માત્ર membership verification backendનો ભાગ છે. હાલની app હજુ જૂના shared sync flowનો ઉપયોગ કરે છે. આ function ઉમેરવાથી એકલું station isolation live થતું નથી. Firestore rules, data migration અને app sync rewrite જરૂરી છે.
