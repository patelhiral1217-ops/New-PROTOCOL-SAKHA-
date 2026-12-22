# Station isolation rules — activation and test checklist

## Files in this change
- `firestore.station-isolation.rules` is a staged ruleset. It is deliberately not wired into the live Firebase project or `firebase.json` yet.
- The live app currently syncs shared local-storage keys through its existing sync collection. Replacing live rules before the client migration would break synchronization.

## Required identity claims
Users self-register in the app with mobile OTP. The app must verify their station membership (for example, a station-specific join code distributed offline) before a trusted backend assigns Firebase custom claims. No central person needs to create individual station-admin accounts:
- Super admin: `{ role: "super_admin" }`
- Station member: `{ role: "station_member", stationId: "21" }`

Never let a client write its own role or stationId. Do not put service-account credentials in the app or repository.

## Required data shape
- `stations/{stationId}/employees/{employeeId}`
- `stations/{stationId}/routes/{routeId}`
- `stations/{stationId}/points/{pointId}`
- `stations/{stationId}/dutyRecords/{recordId}`
- `dutyDeployments/{deploymentId}` with immutable `homeStationId`

The employee's home station is immutable for station members. A cross-station duty is a temporary deployment record; it must not move the employee's home record.

## Mandatory emulator tests before deployment
1. Unauthenticated user cannot read or write station data.
2. Station member for station 21 can read/write station 21 records.
3. Station member for station 21 is denied reads and writes for Infocity and Adalaj.
4. Infocity member cannot read/write station 21 or Adalaj.
5. Station member cannot create or modify role/admin-user documents.
6. Station member cannot change a deployment's `homeStationId`.
7. Super admin can coordinate all stations and deployments.
8. Unknown collections are denied by default.

## Activation gate
Do not deploy this ruleset until:
- Firebase Authentication is enabled and self-registration and station verification are implemented.
- Custom claims are set by trusted Admin SDK code.
- The app has migrated from the current shared sync collection to station-scoped paths.
- All tests above pass in the Firebase Emulator Suite.
- A tested backup/restore and rollback plan exists.

This staged file is not a claim that station isolation is already active in the released APK/AAB.
