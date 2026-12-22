/* Sends the weekly-quiz reminder as Web Push to every device that switched it on (collection "push").
   Run by .github/workflows/quiz-push.yml every 30 minutes in the afternoon, signed in with the
   Firebase service account (secret FIREBASE_SERVICE_ACCOUNT). On its first run it creates the VAPID
   key pair: the private key stays in config/vapid (no client may read it), the public key goes to
   public/vapid, from where reminder.js takes it to subscribe. Logs only counts, no personal data. */
import admin from "firebase-admin";
import webpush from "web-push";
import { decide } from "./logic.mjs";

admin.initializeApp({ projectId: process.env.PROJECT || "fiqh-kompass" });
const db = admin.firestore();

async function vapid() {
  const ref = db.doc("config/vapid"), snap = await ref.get();
  let k = snap.exists ? snap.data() : null;
  if (!k || !k.publicKey || !k.privateKey) {
    k = webpush.generateVAPIDKeys();
    await ref.set(k);
    console.log("Neues VAPID-Schlüsselpaar angelegt.");
  }
  const pub = await db.doc("public/vapid").get();
  if (!pub.exists || pub.data().key !== k.publicKey) await db.doc("public/vapid").set({ key: k.publicKey });
  return k;
}

const k = await vapid();
webpush.setVapidDetails(process.env.SUBJECT || "https://talib-ul-ilm.github.io/Talib-ul-ilm/", k.publicKey, k.privateKey);

const now = Date.now(), comps = new Map();
async function comp(uid) {
  if (!comps.has(uid)) {
    const p = await db.doc("players/" + uid).get();
    comps.set(uid, p.exists ? p.data().comp || {} : null);
  }
  return comps.get(uid);
}

const all = await db.collection("push").get();
let sent = 0, gone = 0, failed = 0, skipped = 0;
for (const doc of all.docs) {
  const d = doc.data();
  const c = await comp(d.uid);
  if (c === null) { await doc.ref.delete(); gone++; continue; }     // account deleted
  const m = decide(d, c, now);
  if (!m) { skipped++; continue; }
  try {
    await webpush.sendNotification(d.sub, JSON.stringify(m.payload), { TTL: 4 * 3600, urgency: "normal", topic: "quiz-reminder" });
    await doc.ref.update({ ["sent." + m.kind]: m.week });
    sent++;
  } catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) { await doc.ref.delete(); gone++; }   // subscription expired
    else { failed++; console.log("Fehler beim Senden:", e.statusCode || "", (e.body || e.message || "").toString().slice(0, 200)); }
  }
}
console.log(`Geräte: ${all.size} · gesendet: ${sent} · nichts fällig: ${skipped} · abgelaufen/entfernt: ${gone} · Fehler: ${failed}`);
if (failed && !sent) process.exitCode = 1;
