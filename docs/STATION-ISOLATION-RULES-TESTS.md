# Station isolation — test and activation checklist

## User-facing access model
- No separate admin account is created for each police station.
- Each employee self-registers/signs in using phone OTP.
- A trusted verification flow confirms the employee's station (for example, a one-time station-specific join code issued offline).
- Only trusted backend code assigns `role: station_member` and `stationId` custom claims. The app must never write its own role or station membership.
- Station members can manage their own station's employees, routes and points only.
- Protocol Controller access is separate and is not a station-admin account.

## Data paths
- `stations/{stationId}/employees/{employeeId}`
- `stations/{stationId}/routes/{routeId}`
- `stations/{stationId}/points/{pointId}`
- `stations/{stationId}/dutyRecords/{recordId}`
- `dutyDeployments/{deploymentId}` — Protocol-controlled temporary deployments.

Employee records must contain immutable `homeStationId`. Cross-station duty changes only the deployment record, never the home employee record.

## Emulator tests required before deployment
1. Unauthenticated reads and writes are denied.
2. Station 21 member can read/write station 21 employee, route and point records.
3. Station 21 member is denied access to Infocity and Adalaj records.
4. Infocity member is denied access to station 21 and Adalaj records.
5. Station member cannot write role or station membership claims/profile fields.
6. Station member cannot change employee `homeStationId`.
7. Protocol Controller can coordinate cross-station deployment records.
8. Station member cannot create/update/delete global deployment records.
9. Unknown collections are denied by default.

## Activation gate
- Enable Firebase phone Authentication.
- Implement trusted, one-time station membership verification (expiry and rate limiting included).
- Implement trusted custom-claim provisioning; never ship service-account credentials in the app.
- Migrate data from the existing shared sync collection to station-scoped paths.
- Verify backup/restore and run all Emulator tests.
- Test Android and PC clients before deploying rules.

The rules file is staged only. It is not connected to firebase.json and is not deployed to the live Firebase project. The existing released APK/AAB does not yet provide this secure station isolation.
