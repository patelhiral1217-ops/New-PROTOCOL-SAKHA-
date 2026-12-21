# Firebase Setup અને Security Guide

એપમાં: Project `protocol-sakha`, Firestore collection `pdr_local_storage`, Email/Password sign-in (REST). Web API Key Firebase માટે ગુપ્ત નથી; **સુરક્ષા Rules થી થાય છે.**

## ચકાસવાનાં પગલાં (Firebase Console)
1. Firestore Database → ઉપર **Region** જુઓ (`asia-south1` હોવો જોઈએ). Region પછી બદલી શકાતો નથી; જુદો હોય તો મને કહો.
2. Authentication → Sign-in method → Email/Password ચાલુ.
3. Authentication → Users → ફક્ત **તમારો એક Admin email** બનાવો. પછી Settings → User actions → **"Enable create (sign-up)" બંધ કરો**, જેથી બીજું કોઈ ખાતું ન બનાવી શકે.
4. Firestore → Rules → નીચેના નમૂનામાં `ADMIN_EMAIL` તમારા Admin emailથી બદલી **Publish** કરો:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /pdr_local_storage/{doc} {
      allow read, write: if request.auth != null
        && request.auth.token.email == 'ADMIN_EMAIL';
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```
5. બે ડિવાઇસ ટેસ્ટ: એપમાં Sync સેટિંગમાં એ જ Admin email/password → ફોનમાં એક કર્મચારી ઉમેરો → PCમાં Sync કરો → દેખાવું જોઈએ.

## સાવચેતી
- Admin password ગુમાવશો નહીં. Rules Publish કર્યા વગર ડેટા સુરક્ષિત ગણાય નહીં.
- જિલ્લા કક્ષાના multi-user login માટે Firebase custom claims + server-side rules અલગથી બનાવવા પડશે (હાલ બનાવ્યા નથી, જિલ્લા મોડ્યુલ OFF છે).
