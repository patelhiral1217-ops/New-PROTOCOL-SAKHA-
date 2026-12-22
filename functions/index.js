const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, Timestamp, FieldValue } = require("firebase-admin/firestore");
const crypto = require("node:crypto");

initializeApp();
const db = getFirestore();

function hashJoinCode(value) {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

/**
 * A signed-in employee redeems a one-time station join code.
 * Join-code documents are created only by a trusted offline Admin SDK tool.
 * Document path: stationJoinCodes/{sha256(code)}
 * Fields: stationId, active, expiresAt (Timestamp), uses, maxUses.
 * A separate trusted document stationDutyOperators/{stationId} must contain
 * { uid, active: true }. Only that designated duty-allocation operator can
 * redeem the code. A code alone never grants access to another employee.
 *
 * The raw join code is never written to Firestore. The callable function
 * derives the station from the trusted document; the client cannot submit
 * or choose a stationId.
 */
exports.redeemStationJoinCode = onCall(
  { region: "asia-south1", enforceAppCheck: true },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "પહેલાં ફોન OTPથી લોગિન કરો.");
    }

    const code = String(request.data?.joinCode || "").replace(/\s+/g, "").toUpperCase();
    if (!/^[A-Z0-9]{10,24}$/.test(code)) {
      throw new HttpsError("invalid-argument", "સ્ટેશન કોડ સાચો નથી.");
    }

    const auth = getAuth();
    const user = await auth.getUser(request.auth.uid);
    const existing = user.customClaims || {};
    if (existing.role === "protocol_controller") {
      throw new HttpsError("failed-precondition", "Protocol Controller માટે આ જોડાણ પ્રક્રિયા લાગુ પડતી નથી.");
    }
    if (existing.role === "station_member" && existing.stationId) {
      throw new HttpsError("failed-precondition", "આ ખાતું પહેલેથી પોલીસ સ્ટેશન સાથે જોડાયેલું છે. સ્ટેશન બદલવા માટે અધિકૃત સહાય જરૂરી છે.");
    }

    const ref = db.collection("stationJoinCodes").doc(hashJoinCode(code));
    const now = Timestamp.now();

    const stationId = await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) {
        throw new HttpsError("permission-denied", "સ્ટેશન કોડ માન્ય નથી.");
      }

      const data = snap.data();
      if (typeof data.stationId !== "string" || !data.stationId.trim()) {
        throw new HttpsError("permission-denied", "સ્ટેશન કોડ માન્ય નથી.");
      }

      // Enforce one specifically appointed duty operator per station.
      // This record must be provisioned by a trusted Admin SDK process,
      // never by a station client.
      const operatorRef = db.collection("stationDutyOperators").doc(data.stationId);
      const operatorSnap = await tx.get(operatorRef);
      const operator = operatorSnap.exists ? operatorSnap.data() : {};
      if (operator.active !== true || operator.uid !== request.auth.uid) {
        throw new HttpsError("permission-denied", "આ પોલીસ સ્ટેશનના નોકરી વહેંચણી માટે નિયુક્ત ઓપરેટરને જ પ્રવેશ છે.");
      }

      if (data.active !== true || !(data.expiresAt instanceof Timestamp)
          || data.expiresAt.toMillis() <= now.toMillis()
          || !Number.isInteger(data.uses) || !Number.isInteger(data.maxUses)
          || data.uses < 0 || data.maxUses < 1 || data.uses >= data.maxUses) {
        throw new HttpsError("permission-denied", "સ્ટેશન કોડની મુદત પૂરી થઈ છે અથવા ઉપયોગ થઈ ગયો છે.");
      }

      tx.update(ref, {
        uses: data.uses + 1,
        active: data.uses + 1 < data.maxUses,
        lastRedeemedAt: now
      });
      return data.stationId;
    });

    // Preserve existing claims, but only the appointed UID can receive this
    // station claim. If claim assignment fails, the consumed code is not
    // silently reused; the trusted operator can issue a fresh code.
    await auth.setCustomUserClaims(request.auth.uid, {
      ...existing,
      role: "station_member",
      stationId
    });

    await db.collection("memberProfiles").doc(request.auth.uid).set({
      stationId,
      role: "station_member",
      membershipVerifiedAt: FieldValue.serverTimestamp()
    }, { merge: true });

    return {
      ok: true,
      stationId,
      message: "સ્ટેશન સભ્યપદ ચકાસાયું. ફરીથી લોગિન/ટોકન રિફ્રેશ કર્યા પછી સ્ટેશનનું કામ શરૂ કરો."
    };
  }
);
