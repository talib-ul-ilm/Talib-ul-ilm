/* node test.mjs – checks decide() without network or Firebase */
import { decide, week } from "./logic.mjs";
let pass = 0, fail = 0;
function t(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  console.log((ok ? "  ok   " : "  FAIL ") + name + (ok ? "" : " – erhalten: " + JSON.stringify(got)));
}
const ANCHOR = Date.UTC(2026, 8, 20, 22, 0, 0), WEEK = 7 * 864e5;
const dev = (extra = {}) => Object.assign({
  uid: "u1", sub: { endpoint: "https://web.push.apple.com/abc", keys: { p256dh: "x", auth: "y" } }, tz: "Europe/Berlin", locale: "de-DE",
  leagues: [{ sfx: "", name: "Fiqh" }, { sfx: "a", name: "Arabisch" }], anchor: ANCHOR, week: WEEK, per: 4, from: 960, to: 1170, and: " und ",
  texts: { new: { title: "Neues Wochenquiz ist da", body: "Woche {n} von {m} ist offen: {leagues}." }, last: { title: "Heute letzter Tag", body: "Noch nicht gespielt: {leagues}." } }
}, extra);
// Tuesday 22 Dec 2026 (winter time, UTC+1)
const tue = (h, m = 0) => Date.UTC(2026, 11, 22, h - 1, m);
const sun = (h, m = 0) => Date.UTC(2026, 11, 27, h - 1, m);
const wk = week(dev(), tue(17)).key;
t("Woche wird richtig bestimmt", wk, "s4w2");
t("vor 16 Uhr nichts", decide(dev(), {}, tue(15, 59)), null);
t("um 16 Uhr: neue Woche, beide Ligen offen", decide(dev(), {}, tue(16)) && decide(dev(), {}, tue(16)).payload.body, "Woche 2 von 4 ist offen: Fiqh und Arabisch.");
t("ab 19:30 nichts", decide(dev(), {}, tue(19, 30)), null);
t("schon gespielt: nur die offene Liga", decide(dev(), { [wk]: {} }, tue(17)).payload.body, "Woche 2 von 4 ist offen: Arabisch.");
t("alles gespielt: nichts", decide(dev(), { [wk]: {}, [wk + "a"]: {} }, tue(17)), null);
t("schon angekündigt: nicht nochmal", decide(dev({ sent: { new: wk } }), {}, tue(17)), null);
t("Sonntag: letzter Tag", decide(dev({ sent: { new: wk } }), {}, sun(17)).kind, "last");
t("Sonntag nach 'last' nichts mehr", decide(dev({ sent: { new: wk, last: wk } }), {}, sun(18)), null);
t("Sonntag ohne 'new' kommt nur 'last'", decide(dev(), {}, sun(16, 30)).kind, "last");
t("Woche danach wieder 'new'", decide(dev({ sent: { new: wk, last: wk } }), {}, tue(17) + WEEK).payload.week, "s5w3".replace("s5w3", week(dev(), tue(17) + WEEK).key));
t("andere Zeitzone: 16 Uhr in New York", decide(dev({ tz: "America/New_York" }), {}, Date.UTC(2026, 11, 22, 21, 0)).kind, "new");
t("unbekannte Zeitzone: Berlin", decide(dev({ tz: "Mars/Olympus" }), {}, tue(17)).kind, "new");
t("ohne Abo nichts", decide(dev({ sub: null }), {}, tue(17)), null);
console.log(`\n${pass} bestanden, ${fail} fehlgeschlagen`);
process.exit(fail ? 1 : 0);
