/* Which reminder a device gets now – the same rules as remindCheck() in sw.js:
   only between d.from and d.to (minutes after midnight, in the device's time zone d.tz),
   "new" once per week, "last" once on the last day of the week, and only while a league of
   the week is still open (comp = the comp map of players/<uid>). Returns null or the message. */
export function local(ms, tz) {
  let parts;
  try {
    parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms));
  } catch (e) { return local(ms, "Europe/Berlin"); }
  const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
  return { day: p.year + "-" + p.month + "-" + p.day, min: +p.hour * 60 + +p.minute };
}
export function week(d, now) {
  const w = Math.max(0, Math.floor((now - d.anchor) / d.week));
  return { key: "s" + (Math.floor(w / d.per) + 1) + "w" + (w % d.per + 1), n: w % d.per + 1, end: d.anchor + (w + 1) * d.week };
}
export function decide(d, comp, now) {
  if (!d || !d.sub || !d.sub.endpoint || !d.texts || !d.anchor || !d.week || !d.per) return null;
  const tz = d.tz || "Europe/Berlin", here = local(now, tz);
  if (here.min < d.from || here.min >= d.to) return null;
  const wk = week(d, now);
  const kind = local(wk.end - 1, tz).day === here.day ? "last" : "new";
  const sent = d.sent || {};
  if (sent[kind] === wk.key || kind === "new" && sent.last === wk.key) return null;
  const open = (d.leagues || []).filter(l => !(comp && comp[wk.key + l.sfx]));
  if (!open.length) return null;
  const t = d.texts[kind];
  if (!t || !t.title) return null;
  const body = String(t.body || "").replace("{n}", wk.n).replace("{m}", d.per)
    .replace("{leagues}", open.map(l => l.name).join(d.and || " und "));
  return { kind, week: wk.key, payload: { title: t.title, body, tag: "quiz-reminder", kind, week: wk.key, lang: d.locale || "de-DE" } };
}
