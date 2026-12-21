/* Ṣarf: die zehn Stämme (الْأَوْزَانُ) des gesunden dreiradikaligen Verbs.
   Tab Arabisch → Sarf → „Die 10 Stämme“ (sarf.js shows the switch and hands the pane over).
   - Overview of the patterns (فَعَلَ … اِسْتَفْعَلَ) with Māḍī, Muḍāriʿ, Amr, Ism fāʿil, Ism mafʿūl, Maṣdar
   - every stem: what it adds and means, example verbs with all six forms (Arabic + German) and the
     full conjugation (Māḍī, Muḍāriʿ, Amr for all persons)
   - the technical terms in Arabic and German
   - exercises in learn rounds (ids ar-st-…): recognise the stem, build a form, translate, conjugate, terms.
   Every form is built by the rules below from the three radicals (only sound verbs, no assimilation in VIII),
   so wrong answers can be made from the same root in other stems – they look alike. */
(function () {
  "use strict";
  var APP = window.FIQH_APP, L = window.FIQH_LEARN, SARF = window.FIQH_SARF;
  if (!APP || !L) return;
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var esc = APP.esc, T = window.T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined ? v[k] : m; }) : s; };

  /* ---------- building the forms ---------- */
  var F = "\u064E", D = "\u064F", K = "\u0650", S = "\u0652", SH = "\u0651", TN = "\u064C";
  var VOW = { a: F, i: K, u: D };
  var PERSONS = SARF ? SARF.PERSONS : [["هُوَ", "er"], ["هُمَا", "sie beide (m.)"], ["هُمْ", "sie (m. Pl.)"], ["هِيَ", "sie"], ["هُمَا", "sie beide (f.)"], ["هُنَّ", "sie (f. Pl.)"],
    ["أَنْتَ", "du (m.)"], ["أَنْتُمَا", "ihr beide (m.)"], ["أَنْتُمْ", "ihr (m.)"], ["أَنْتِ", "du (f.)"], ["أَنْتُمَا", "ihr beide (f.)"], ["أَنْتُنَّ", "ihr (f.)"], ["أَنَا", "ich"], ["نَحْنُ", "wir"]];
  var PAST_END = [F, F + "ا", D + "وا", F + "تْ", F + "تَا", S + "نَ", S + "تَ", S + "تُمَا", S + "تُمْ", S + "تِ", S + "تُمَا", S + "تُنَّ", S + "تُ", S + "نَا"];
  var PREF = ["ي", "ي", "ي", "ت", "ت", "ي", "ت", "ت", "ت", "ت", "ت", "ت", "أ", "ن"];
  var PRES_END = [D, F + "انِ", D + "ونَ", D, F + "انِ", S + "نَ", D, F + "انِ", D + "ونَ", K + "ينَ", F + "انِ", S + "نَ", D, D];
  var AMR_END = { 6: S, 7: F + "ا", 8: D + "وا", 9: K + "ي", 10: F + "ا", 11: S + "نَ" };
  var SECOND = [6, 7, 8, 9, 10, 11];

  /* v: { s: stem 1–10, r: [f, ʿ, l], pv / rv: vowel of the 2nd radical in Māḍī / Muḍāriʿ (stem I) } */
  function pastBody(v) {
    var a = v.r[0], b = v.r[1];
    switch (v.s) {
      case 1: return a + F + b + VOW[v.pv || "a"];
      case 2: return a + F + b + SH + F;
      case 3: return a + F + "ا" + b + F;
      case 4: return "أَ" + a + S + b + F;
      case 5: return "تَ" + a + F + b + SH + F;
      case 6: return "تَ" + a + F + "ا" + b + F;
      case 7: return "اِنْ" + a + F + b + F;
      case 8: return "اِ" + a + S + "تَ" + b + F;
      case 10: return "اِسْتَ" + a + S + b + F;
    }
  }
  function presBody(v) {        // after prefix and its vowel
    var a = v.r[0], b = v.r[1];
    switch (v.s) {
      case 1: return a + S + b + VOW[v.rv || "u"];
      case 2: return a + F + b + SH + K;
      case 3: return a + F + "ا" + b + K;
      case 4: return a + S + b + K;
      case 5: return "تَ" + a + F + b + SH + F;
      case 6: return "تَ" + a + F + "ا" + b + F;
      case 7: return "نْ" + a + F + b + K;
      case 8: return a + S + "تَ" + b + K;
      case 10: return "سْتَ" + a + S + b + K;
    }
  }
  function amrBody(v) {
    var a = v.r[0], b = v.r[1];
    switch (v.s) {
      case 1: return ((v.rv || "u") === "u" ? "اُ" : "اِ") + a + S + b + VOW[v.rv || "u"];
      case 4: return "أَ" + a + S + b + K;
      case 7: return "اِ" + presBody(v);
      case 8: return "اِ" + presBody(v);
      case 10: return "اِ" + presBody(v);
      default: return presBody(v);
    }
  }
  function preVowel(v) { return v.s === 2 || v.s === 3 || v.s === 4 ? D : F; }
  var make = {
    past: function (v, i) { return pastBody(v) + v.r[2] + PAST_END[i]; },
    pres: function (v, i) { return PREF[i] + preVowel(v) + presBody(v) + v.r[2] + PRES_END[i]; },
    amr: function (v, i) { return AMR_END[i] === undefined ? null : amrBody(v) + v.r[2] + AMR_END[i]; },
    fa: function (v) {
      var a = v.r[0], b = v.r[1], c = v.r[2];
      if (v.s === 1) return a + F + "ا" + b + K + c + TN;
      return "مُ" + presBody(v).slice(0, -1) + K + c + TN;            // the Muḍāriʿ body with Kasra on the 2nd radical
    },
    mf: function (v) {
      var a = v.r[0], b = v.r[1], c = v.r[2];
      if (v.s === 1) return "مَ" + a + S + b + D + "و" + c + TN;
      return "مُ" + presBody(v).slice(0, -1) + F + c + TN;            // … with Fatḥa
    },
    ms: function (v) {
      if (v.ms) return v.ms;
      var a = v.r[0], b = v.r[1], c = v.r[2];
      switch (v.s) {
        case 2: return "تَ" + a + S + b + K + "ي" + c + TN;
        case 3: return "مُ" + a + F + "ا" + b + F + c + F + "ةٌ";
        case 4: return "إِ" + a + S + b + F + "ا" + c + TN;
        case 5: return "تَ" + a + F + b + SH + D + c + TN;
        case 6: return "تَ" + a + F + "ا" + b + D + c + TN;
        case 7: return "اِنْ" + a + K + b + F + "ا" + c + TN;
        case 8: return "اِ" + a + S + "تِ" + b + F + "ا" + c + TN;
        case 10: return "اِسْتِ" + a + S + b + F + "ا" + c + TN;
      }
      return null;
    }
  };
  /* one of the six forms (cat) of a verb: past/pres/amr in the 3rd (2nd for amr) person m. sg. */
  function form(v, cat) {
    if (cat === "past") return make.past(v, 0);
    if (cat === "pres") return make.pres(v, 0);
    if (cat === "amr") return make.amr(v, 6);
    if (cat === "mf" && v.mfde === null) return null;
    return make[cat](v);
  }

  /* ---------- stems and example verbs ---------- */
  var ROMAN = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII", 8: "VIII", 10: "X" };
  var STEMS = [
    { s: 1, add: "keine Zusatzbuchstaben – الثُّلَاثِيُّ الْمُجَرَّدُ", mean: "Grundstamm. Der Vokal des 2. Radikals ist von Verb zu Verb verschieden (Bāb), der Maṣdar auch – man lernt beides mit dem Wort." },
    { s: 2, add: "Verdopplung des 2. Radikals (Šadda) – التَّضْعِيفُ", mean: "Meist bewirkend (التَّعْدِيَةُ) oder verstärkend: عَلِمَ „wissen“ → عَلَّمَ „lehren“ (wissen lassen), كَسَرَ „brechen“ → كَسَّرَ „zertrümmern“." },
    { s: 3, add: "ا nach dem 1. Radikal", mean: "Handlung mit oder gegenüber jemandem (الْمُشَارَكَةُ): جَاهَدَ „sich (gegen jemanden) abmühen“, شَاهَدَ „ansehen“, سَافَرَ „reisen“." },
    { s: 4, add: "أَ (Hamzat al-qaṭʿ) davor", mean: "Meist bewirkend (التَّعْدِيَةُ): كَرُمَ „edel sein“ → أَكْرَمَ „ehren“, سَلِمَ „heil sein“ → أَسْلَمَ „sich ergeben, den Islam annehmen“. Im Muḍāriʿ fällt das Hamza weg: يُكْرِمُ." },
    { s: 5, add: "تَـ vor Stamm II", mean: "Reflexiv zu Stamm II (الْمُطَاوَعَةُ): عَلَّمَ „lehren“ → تَعَلَّمَ „lernen“ (sich belehren lassen)." },
    { s: 6, add: "تَـ vor Stamm III", mean: "Gegenseitig, gemeinsam: تَعَاوَنَ „zusammenarbeiten“, تَكَاتَبَ „einander schreiben“." },
    { s: 7, add: "اِنْـ davor (Hamzat al-waṣl)", mean: "Passiv oder reflexiv zu Stamm I, immer intransitiv: كَسَرَ „brechen“ → اِنْكَسَرَ „zerbrechen (von selbst)“." },
    { s: 8, add: "اِ davor und تَ nach dem 1. Radikal", mean: "Reflexiv, für sich selbst: جَمَعَ „sammeln“ → اِجْتَمَعَ „sich versammeln“, سَمِعَ „hören“ → اِسْتَمَعَ „zuhören“." },
    { s: 10, add: "اِسْتَـ davor (Hamzat al-waṣl)", mean: "Um etwas bitten, etwas verlangen (الطَّلَبُ) oder für etwas halten: غَفَرَ „vergeben“ → اِسْتَغْفَرَ „um Vergebung bitten“." }
  ];
  /* de: meaning; then German for the six forms; mfde null: no Ism mafʿūl (intransitive) */
  var VERBS = [
    { id: "kataba", s: 1, r: ["ك", "ت", "ب"], pv: "a", rv: "u", ms: "كِتَابَةٌ", de: "schreiben", pastde: "er schrieb", presde: "er schreibt", amrde: "schreib!", fade: "Schreiber, schreibend", mfde: "geschrieben", msde: "das Schreiben" },
    { id: "fataha", s: 1, r: ["ف", "ت", "ح"], pv: "a", rv: "a", ms: "فَتْحٌ", de: "öffnen", pastde: "er öffnete", presde: "er öffnet", amrde: "öffne!", fade: "öffnend, Öffner", mfde: "geöffnet", msde: "das Öffnen" },
    { id: "jalasa", s: 1, r: ["ج", "ل", "س"], pv: "a", rv: "i", ms: "جُلُوسٌ", de: "sich setzen", pastde: "er setzte sich", presde: "er setzt sich", amrde: "setz dich!", fade: "sitzend", mfde: null, msde: "das Sitzen" },
    { id: "allama", s: 2, r: ["ع", "ل", "م"], de: "lehren", pastde: "er lehrte", presde: "er lehrt", amrde: "lehre!", fade: "Lehrer", mfde: "belehrt, gelehrt", msde: "das Lehren, Unterricht" },
    { id: "darrasa", s: 2, r: ["د", "ر", "س"], de: "unterrichten", pastde: "er unterrichtete", presde: "er unterrichtet", amrde: "unterrichte!", fade: "Lehrer (Unterrichtender)", mfde: "unterrichtet (Stoff)", msde: "das Unterrichten" },
    { id: "kassara", s: 2, r: ["ك", "س", "ر"], de: "zertrümmern", pastde: "er zertrümmerte", presde: "er zertrümmert", amrde: "zertrümmere!", fade: "zertrümmernd", mfde: "zertrümmert", msde: "das Zertrümmern" },
    { id: "safara", s: 3, r: ["س", "ف", "ر"], de: "reisen", pastde: "er reiste", presde: "er reist", amrde: "reise!", fade: "Reisender", mfde: null, msde: "das Reisen" },
    { id: "jahada", s: 3, r: ["ج", "ه", "د"], ms: "جِهَادٌ", de: "sich (auf Allahs Weg) abmühen", pastde: "er mühte sich ab", presde: "er müht sich ab", amrde: "müh dich ab!", fade: "Kämpfer (auf Allahs Weg)", mfde: "bekämpft", msde: "Ǧihād, das Sich-Abmühen" },
    { id: "shahada", s: 3, r: ["ش", "ه", "د"], de: "ansehen", pastde: "er sah an", presde: "er sieht an", amrde: "sieh an!", fade: "Zuschauer", mfde: "gesehen", msde: "das Ansehen, Beobachtung" },
    { id: "akrama", s: 4, r: ["ك", "ر", "م"], de: "ehren", pastde: "er ehrte", presde: "er ehrt", amrde: "ehre!", fade: "ehrend, Gastgeber", mfde: "geehrt", msde: "Ehrung, Gastfreundschaft" },
    { id: "arsala", s: 4, r: ["ر", "س", "ل"], de: "senden", pastde: "er sandte", presde: "er sendet", amrde: "sende!", fade: "Absender", mfde: "Gesandter, gesandt", msde: "das Senden" },
    { id: "aslama", s: 4, r: ["س", "ل", "م"], de: "sich ergeben, den Islam annehmen", pastde: "er nahm den Islam an", presde: "er nimmt den Islam an", amrde: "nimm den Islam an!", fade: "Muslim", mfde: null, msde: "Islam, Hingabe" },
    { id: "taallama", s: 5, r: ["ع", "ل", "م"], de: "lernen", pastde: "er lernte", presde: "er lernt", amrde: "lerne!", fade: "Lernender, gebildet", mfde: null, msde: "das Lernen" },
    { id: "takallama", s: 5, r: ["ك", "ل", "م"], de: "sprechen", pastde: "er sprach", presde: "er spricht", amrde: "sprich!", fade: "Sprecher", mfde: null, msde: "das Sprechen" },
    { id: "taqaddama", s: 5, r: ["ق", "د", "م"], de: "vorangehen, Fortschritte machen", pastde: "er ging voran", presde: "er geht voran", amrde: "tritt vor!", fade: "fortgeschritten", mfde: null, msde: "Fortschritt" },
    { id: "taawana", s: 6, r: ["ع", "و", "ن"], de: "zusammenarbeiten", pastde: "er arbeitete zusammen", presde: "er arbeitet zusammen", amrde: "arbeite zusammen!", fade: "hilfsbereit, mitarbeitend", mfde: null, msde: "Zusammenarbeit" },
    { id: "takataba", s: 6, r: ["ك", "ت", "ب"], de: "einander schreiben", pastde: "er schrieb sich (mit jemandem)", presde: "er schreibt sich (mit jemandem)", amrde: "schreib dich (mit ihm)!", fade: "Briefpartner", mfde: null, msde: "Briefwechsel" },
    { id: "tabadala", s: 6, r: ["ب", "د", "ل"], de: "austauschen", pastde: "er tauschte aus", presde: "er tauscht aus", amrde: "tausch aus!", fade: "austauschend", mfde: "gegenseitig", msde: "Austausch" },
    { id: "inkasara", s: 7, r: ["ك", "س", "ر"], de: "zerbrechen (von selbst)", pastde: "es zerbrach", presde: "es zerbricht", amrde: "zerbrich!", fade: "zerbrochen, gebrochen", mfde: null, msde: "das Zerbrechen" },
    { id: "insarafa", s: 7, r: ["ص", "ر", "ف"], de: "weggehen", pastde: "er ging weg", presde: "er geht weg", amrde: "geh weg!", fade: "weggehend", mfde: null, msde: "das Weggehen" },
    { id: "intalaqa", s: 7, r: ["ط", "ل", "ق"], de: "aufbrechen, losgehen", pastde: "er brach auf", presde: "er bricht auf", amrde: "brich auf!", fade: "aufbrechend", mfde: null, msde: "Aufbruch, Start" },
    { id: "ijtamaa", s: 8, r: ["ج", "م", "ع"], de: "sich versammeln", pastde: "er versammelte sich", presde: "er versammelt sich", amrde: "versammle dich!", fade: "versammelt", mfde: null, msde: "Versammlung" },
    { id: "istamaa", s: 8, r: ["س", "م", "ع"], de: "zuhören", pastde: "er hörte zu", presde: "er hört zu", amrde: "hör zu!", fade: "Zuhörer", mfde: null, msde: "das Zuhören" },
    { id: "iqtaraba", s: 8, r: ["ق", "ر", "ب"], de: "sich nähern", pastde: "er näherte sich", presde: "er nähert sich", amrde: "nähere dich!", fade: "sich nähernd", mfde: null, msde: "Annäherung" },
    { id: "istaghfara", s: 10, r: ["غ", "ف", "ر"], de: "um Vergebung bitten", pastde: "er bat um Vergebung", presde: "er bittet um Vergebung", amrde: "bitte um Vergebung!", fade: "um Vergebung Bittender", mfde: null, msde: "Bitte um Vergebung (Istiġfār)" },
    { id: "istakhdama", s: 10, r: ["خ", "د", "م"], de: "benutzen", pastde: "er benutzte", presde: "er benutzt", amrde: "benutze!", fade: "Benutzer", mfde: "benutzt; Angestellter", msde: "Benutzung" },
    { id: "istaqbala", s: 10, r: ["ق", "ب", "ل"], de: "empfangen", pastde: "er empfing", presde: "er empfängt", amrde: "empfange!", fade: "Empfangender", mfde: "Zukunft (wörtl. das Kommende)", msde: "Empfang" }
  ];
  var BY_ID = {};
  VERBS.forEach(function (v) { BY_ID[v.id] = v; });
  var CATS = [["past", "الْمَاضِي", "Vergangenheit"], ["pres", "الْمُضَارِعُ", "Gegenwart"], ["amr", "الْأَمْرُ", "Befehl"],
    ["fa", "اسْمُ الْفَاعِلِ", "Partizip Aktiv"], ["mf", "اسْمُ الْمَفْعُولِ", "Partizip Passiv"], ["ms", "الْمَصْدَرُ", "Verbalsubstantiv"]];
  var CAT = {};
  CATS.forEach(function (c) { CAT[c[0]] = c; });
  function catName(c) { return CAT[c][1] + " (" + T(CAT[c][2]) + ")"; }
  function germanOf(v, c) { return { past: v.pastde, pres: v.presde, amr: v.amrde, fa: v.fade, mf: v.mfde, ms: v.msde }[c]; }
  /* the pattern of a stem, built with ف ع ل */
  function pattern(s, cat) {
    var p = { s: s, r: ["ف", "ع", "ل"], pv: "a", rv: "u" };
    if (s === 1 && cat === "ms") return "—";
    return form(p, cat);
  }
  function stemName(s) { return T("Stamm {n}", { n: ROMAN[s] }) + " (" + pattern(s, "past") + ")"; }

  var TERMS = [
    ["الْمَاضِي", "Vergangenheit (Perfekt)"], ["الْمُضَارِعُ", "Gegenwart / Zukunft (Imperfekt)"], ["الْأَمْرُ", "Befehl (Imperativ)"],
    ["اسْمُ الْفَاعِلِ", "Partizip Aktiv (der Handelnde)"], ["اسْمُ الْمَفْعُولِ", "Partizip Passiv (der Behandelte)"], ["الْمَصْدَرُ", "Verbalsubstantiv (Infinitiv)"],
    ["الْوَزْنُ", "Muster, Wägeform"], ["الْمِيزَانُ الصَّرْفِيُّ", "Wägewort (mit ف ع ل)"], ["الثُّلَاثِيُّ الْمُجَرَّدُ", "Grundstamm (drei Radikale, kein Zusatz)"],
    ["الثُّلَاثِيُّ الْمَزِيدُ", "vermehrter Stamm (mit Zusatzbuchstaben)"], ["حُرُوفُ الزِّيَادَةِ", "Zusatzbuchstaben"], ["الْفِعْلُ الصَّحِيحُ", "gesundes Verb (ohne schwachen Buchstaben)"],
    ["اللَّازِمُ", "intransitiv (ohne Objekt)"], ["الْمُتَعَدِّي", "transitiv (mit Objekt)"], ["التَّضْعِيفُ", "Verdopplung (Šadda)"],
    ["التَّعْدِيَةُ", "bewirkend machen (transitiv machen)"], ["الْمُشَارَكَةُ", "Gegenseitigkeit, Handlung mit jemandem"], ["الْمُطَاوَعَةُ", "Annehmen einer Handlung (reflexiv)"],
    ["الطَّلَبُ", "Bitten, Verlangen"], ["هَمْزَةُ الْوَصْلِ", "verbindendes Hamza (fällt im Satz weg)"], ["هَمْزَةُ الْقَطْعِ", "trennendes Hamza (wird immer gesprochen)"]
  ];

  /* ---------- exercises ---------- */
  function dist(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function seeded(id) { var h = parseInt(L.hash(id), 36) || 1; return function () { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; }; }
  function pick(list, avoid, n, rnd) {
    var seen = {}, out = [], copy = list.slice();
    avoid.forEach(function (a) { seen[a] = 1; });
    while (out.length < n && copy.length) { var x = copy.splice(Math.floor(rnd() * copy.length), 1)[0]; if (x && !seen[x]) { seen[x] = 1; out.push(x); } }
    return out;
  }
  function nearest(cands, right, n, rnd) {     // the n candidates that look most like the right answer
    var seen = {}; seen[right] = 1;
    return cands.filter(function (c) { if (!c || seen[c]) return false; seen[c] = 1; return true; })
      .map(function (c) { return { c: c, d: dist(c, right) + rnd() * 0.6 }; }).sort(function (a, b) { return a.d - b.d; }).slice(0, n).map(function (x) { return x.c; });
  }
  function otherStems(v) { return [2, 3, 4, 5, 6, 7, 8, 10].filter(function (s) { return s !== v.s; }).map(function (s) { return { s: s, r: v.r, mfde: v.mfde }; }); }
  var VOWELS = [F, D, K, S];
  function mutation(w, rnd) {                 // the same word with one wrong vowel (not at the start, not the ending)
    var out = [];
    for (var k = 2; k < w.length - 2; k++) {
      if (VOWELS.indexOf(w[k]) === -1) continue;
      VOWELS.forEach(function (x) { if (x !== w[k]) { var m = w.slice(0, k) + x + w.slice(k + 1); if (!/\u0652[\u0621-\u064A]\u0652/.test(m)) out.push(m); } });
    }
    return out.length ? out[Math.floor(rnd() * out.length)] : null;
  }
  function q(id, o) { o.t = "arabisch"; o.area = "sarf"; o.c = 0; o._lid = id; o.tt = T("Ṣarf · Die 10 Stämme"); return o; }
  function src(v) { return T("Wurzel {r}", { r: v.r.join(" ") }) + " · " + stemName(v.s) + " · " + form(v, "past") + " – " + T(v.de); }

  /* b: build a form; e: recognise stem and form; u: translate; k: conjugate; t: term */
  function build(id) {
    var p = id.split("-"), type = p[2], v = BY_ID[p[3]], rnd = seeded(id);
    if (type === "t") {
      var t = TERMS[+p[3]], dir = p[4];
      if (!t) return null;
      var others = TERMS.filter(function (x) { return x !== t; });
      if (dir === "a") {
        var wd = pick(others.map(function (x) { return T(x[1]); }), [T(t[1])], 3, rnd);
        return q(id, { q: T("Was bedeutet der Fachbegriff?"), ar: t[0], a: [T(t[1])].concat(wd), srcText: T("Ṣarf · Fachbegriffe"),
          e: t[0] + " = " + T(t[1]), why: [null].concat(wd.map(function (x) { var o = others.filter(function (y) { return T(y[1]) === x; })[0]; return o ? T("„{d}“ heißt {a}.", { d: x, a: o[0] }) : null; })) });
      }
      var wa = pick(others.map(function (x) { return x[0]; }), [t[0]], 3, rnd);
      return q(id, { q: T("Wie heißt „{d}“ auf Arabisch?", { d: T(t[1]) }), a: [t[0]].concat(wa), srcText: T("Ṣarf · Fachbegriffe"),
        e: t[0] + " = " + T(t[1]), why: [null].concat(wa.map(function (x) { var o = others.filter(function (y) { return y[0] === x; })[0]; return o ? T("{a} heißt „{d}“.", { a: x, d: T(o[1]) }) : null; })) });
    }
    if (!v) return null;
    var cat = p[4], right, wrong, why;
    if (type === "k") {
      var i = +p[5], tense = cat;
      right = make[tense](v, i);
      if (!right) return null;
      var cands = [];
      PERSONS.forEach(function (x, j) { if (j !== i) cands.push(make[tense](v, j)); });
      otherStems(v).forEach(function (o) { cands.push(make[tense](o, i)); });
      wrong = nearest(cands, right, 2, rnd);
      var mu = mutation(right, rnd);
      if (mu && wrong.indexOf(mu) === -1 && cands.indexOf(mu) === -1) wrong.push(mu);
      nearest(cands, right, 6, rnd).forEach(function (x) { if (wrong.length < 3 && wrong.indexOf(x) === -1) wrong.push(x); });
      why = wrong.map(function (w) { return explain(v, w, tense) || T("{w}: ein Vokal ist falsch – diese Form gibt es nicht.", { w: w }); });
      return q(id, { q: T("Konjugiere: {f} · {p}", { f: catName(tense), p: PERSONS[i][0] + " (" + T(PERSONS[i][1]) + ")" }), ar: form(v, "past") + " " + form(v, "pres"),
        a: [right].concat(wrong), why: [null].concat(why), srcText: src(v),
        e: T("{w} ist {f} von {v}, {p}.", { w: right, f: catName(tense), v: form(v, "past"), p: PERSONS[i][0] + " (" + T(PERSONS[i][1]) + ")" }) });
    }
    right = form(v, cat);
    if (!right) return null;
    if (type === "b") {
      var cb = [];
      CATS.forEach(function (c) { if (c[0] !== cat) cb.push(form(v, c[0])); });
      otherStems(v).forEach(function (o) { cb.push(form(o, cat)); });
      wrong = nearest(cb, right, 3, rnd);
      return q(id, { q: T("Bilde {c} im {s} – „{d}“", { s: stemName(v.s), d: T(v.de), c: catName(cat) }), ar: v.r.join(" "),
        a: [right].concat(wrong), srcText: src(v),
        why: [null].concat(wrong.map(function (w) { return explain(v, w) || null; })),
        e: T("{c} von {v}: {w} – Muster {p}.", { c: catName(cat), v: form(v, "past"), w: right, p: pattern(v.s, cat) }) });
    }
    if (type === "e") {
      var label = function (s, c) { return stemName(s) + " · " + catName(c); };
      var near = [];
      [2, 3, 4, 5, 6, 7, 8, 10].concat([1]).forEach(function (s) { if (s !== v.s) near.push(label(s, cat)); });
      var sameStem = CATS.filter(function (c) { return c[0] !== cat && form(v, c[0]); }).map(function (c) { return label(v.s, c[0]); });
      var CONF = { 1: [4, 8], 2: [5, 4], 3: [6, 2], 4: [10, 1], 5: [2, 6], 6: [3, 5], 7: [8, 10], 8: [7, 10], 10: [8, 4] }[v.s];
      wrong = [label(CONF[0], cat)].concat(pick(sameStem, [], 1, rnd));
      wrong = wrong.concat(pick(near, wrong.concat([label(v.s, cat)]), 3 - wrong.length, rnd));
      var whyE = wrong.map(function (w) {      // what the word would look like with that label
        var hit = null;
        [1, 2, 3, 4, 5, 6, 7, 8, 10].forEach(function (st) { CATS.forEach(function (c) {
          if (hit || label(st, c[0]) !== w) return;
          var o = st === v.s ? v : { s: st, r: v.r, pv: "a", rv: "u", mfde: v.mfde }, x = st === 1 && !(v.s === 1) ? pattern(1, c[0]) : form(o, c[0]);
          hit = x && x !== "—" ? T("Das wäre {x}.", { x: x }) : null;
        }); });
        return hit;
      });
      return q(id, { q: T("Welcher Stamm und welche Form ist das?"), ar: right, a: [label(v.s, cat)].concat(wrong), srcText: src(v), why: [null].concat(whyE),
        e: T("{w} ist {s}, {c} – von {v} „{d}“.", { w: right, s: stemName(v.s), c: catName(cat), v: form(v, "past"), d: T(v.de) }) });
    }
    if (type === "u") {
      var de = T(germanOf(v, cat)), pool = [];
      CATS.forEach(function (c) { if (c[0] !== cat && germanOf(v, c[0])) pool.push(T(germanOf(v, c[0]))); });
      var same = VERBS.filter(function (x) { return x !== v && x.r.join("") === v.r.join(""); });
      var rest = VERBS.filter(function (x) { return x !== v && germanOf(x, cat); }).map(function (x) { return T(germanOf(x, cat)); });
      wrong = pick(pool, [de], 2, rnd);
      same.forEach(function (x) { if (wrong.length < 3 && germanOf(x, cat) && wrong.indexOf(T(germanOf(x, cat))) === -1 && T(germanOf(x, cat)) !== de) wrong.push(T(germanOf(x, cat))); });
      wrong = wrong.concat(pick(rest, [de].concat(wrong), 3 - wrong.length, rnd));
      var whyU = wrong.map(function (m) {
        var hit = null;
        VERBS.forEach(function (x) { CATS.forEach(function (c) { if (!hit && germanOf(x, c[0]) && T(germanOf(x, c[0])) === m) hit = T("„{m}“ heißt {w}.", { m: m, w: form(x, c[0]) }); }); });
        return hit;
      });
      return q(id, { q: T("Was bedeutet dieses Wort?"), ar: right, a: [de].concat(wrong), srcText: src(v), why: [null].concat(whyU),
        e: right + " = " + de + " – " + catName(cat) + ", " + stemName(v.s) });
    }
    return null;
  }
  /* what a wrong answer really is: another form of the verb or the same form in another stem */
  function explain(v, w, tense) {
    var hit = null;
    if (tense) PERSONS.forEach(function (x, j) { if (!hit && make[tense](v, j) === w) hit = T("{w} ist {f}, {p}.", { w: w, f: catName(tense), p: x[0] + " (" + T(x[1]) + ")" }); });
    CATS.forEach(function (c) { if (!hit && form(v, c[0]) === w) hit = T("{w} ist {f} desselben Verbs.", { w: w, f: catName(c[0]) }); });
    otherStems(v).forEach(function (o) {
      if (hit) return;
      CATS.forEach(function (c) { if (!hit && form(o, c[0]) === w) hit = T("{w} wäre {s}, {f}.", { w: w, s: stemName(o.s), f: catName(c[0]) }); });
      if (tense && !hit) PERSONS.forEach(function (x, j) { if (!hit && make[tense](o, j) === w) hit = T("{w} wäre {s}, {p}.", { w: w, s: stemName(o.s), p: x[0] + " (" + T(x[1]) + ")" }); });
    });
    return hit;
  }

  var PARTS = [["e", "Stamm erkennen"], ["b", "Formen bilden"], ["u", "Übersetzen"], ["k", "Konjugieren"], ["t", "Fachbegriffe"]];
  function ids(part, stem) {
    var out = [];
    if (!part || part === "t") TERMS.forEach(function (t, i) { if (!stem) out.push("ar-st-t-" + i + "-a", "ar-st-t-" + i + "-d"); });
    VERBS.forEach(function (v) {
      if (stem && v.s !== stem) return;
      CATS.forEach(function (c) {
        if (!form(v, c[0])) return;
        ["e", "b", "u"].forEach(function (t) { if (!part || part === t) out.push("ar-st-" + t + "-" + v.id + "-" + c[0]); });
      });
      if (!part || part === "k") ["past", "pres", "amr"].forEach(function (tense) {
        (tense === "amr" ? SECOND : PERSONS.map(function (x, i) { return i; })).forEach(function (i) { out.push("ar-st-k-" + v.id + "-" + tense + "-" + i); });
      });
    });
    return out;
  }
  function stats(list) {
    var s = { total: list.length, learned: 0, almost: 0, wrong: 0 };
    list.forEach(function (id) { var l = L.levelOf(id); if (l === 2) s.learned++; else if (l === 1) s.almost++; else if (l === -1) s.wrong++; });
    s.pct = s.total ? Math.floor(s.learned / s.total * 100) : 0;
    if (s.total && s.learned === s.total) s.pct = 100;
    return s;
  }

  /* ---------- rounds ---------- */
  var state = { part: "", stem: 0 }, last = null;
  try { var sv = JSON.parse(localStorage.getItem("fiqh:staemme") || "null"); if (sv) { state.part = sv.part || ""; state.stem = sv.stem || 0; } } catch (e) {}
  function remember() { try { localStorage.setItem("fiqh:staemme", JSON.stringify({ part: state.part, stem: state.stem })); } catch (e) {} }
  function round(list) {
    var wrong = [], almost = [], fresh = [], learned = [];
    list.forEach(function (id) { var l = L.levelOf(id); (l === -1 ? wrong : l === 1 ? almost : l === 2 ? learned : fresh).push(id); });
    /* new ones: stem by stem in order, mixed inside the stem */
    var first = fresh.length ? fresh.filter(function (id) { return stemOf(id) === stemOf(fresh[0]); }) : [];
    var pickIds = APP.shuffle(wrong).concat(APP.shuffle(almost), APP.shuffle(first), APP.shuffle(fresh.filter(function (id) { return first.indexOf(id) === -1; }))).slice(0, 10);
    return pickIds.length ? { ids: APP.shuffle(pickIds), review: false } : { ids: APP.shuffle(learned).slice(0, 10), review: true };
  }
  function stemOf(id) { var v = BY_ID[id.split("-")[3]]; return v ? v.s : 0; }
  function label() {
    var p = PARTS.filter(function (x) { return x[0] === state.part; })[0];
    return T("Die 10 Stämme") + (state.stem ? " · " + T("Stamm {n}", { n: ROMAN[state.stem] }) : "") + (p ? " · " + T(p[1]) : "");
  }
  function preset(qids, review, before, n, part, stem) {
    var list = ids(part, stem), qs = qids.map(build).filter(Boolean), lab = label();
    return {
      learn: true, questions: qs,
      label: review ? lab + " " + T("(Wiederholung)") : n > 1 ? lab + " · " + T("Runde {n}", { n: n }) + " (" + T("{n} % gelernt", { n: stats(list).pct }) + ")" : lab,
      resume: { kind: "staemme", args: { ids: qids, review: review, before: before, n: n, part: part, stem: stem } },
      onAnswer: function (qq, ok) { return L.recordId(qq._lid, ok); },
      onFinish: function (p) { last = { answered: p.answered, correct: p.correct, before: before, after: stats(list), label: lab }; L.sync(); },
      next: review ? null : function () {
        var r = round(list);
        if (!r.ids.length || r.review) return null;
        return preset(r.ids, false, before, (n || 1) + 1, part, stem);
      },
      onLeave: function () { APP.showView("arabisch"); if (window.FIQH_ARABIC_RENDER) window.FIQH_ARABIC_RENDER("sarf"); window.scrollTo(0, 0); }
    };
  }
  function start() {
    var list = ids(state.part, state.stem), r = round(list);
    if (!r.ids.length) return;
    last = null;
    APP.startQuiz(preset(r.ids, r.review, stats(list), 1, state.part, state.stem));
  }
  APP.onResume("staemme", function (a) {
    var p = preset(a.ids || [], a.review, a.before, a.n, a.part, a.stem);
    return p.questions.length === (a.ids || []).length ? p : null;
  });

  /* ---------- view ---------- */
  function arw(s, cls) { return '<span class="' + (cls || "ar-in") + '" lang="ar" dir="rtl">' + esc(s) + "</span>"; }
  function cell(v, c) {
    var w = form(v, c), d = germanOf(v, c);
    return w ? arw(w, "st-w") + '<small class="st-de">' + esc(T(d)) + "</small>" : '<span class="st-none">–</span>';
  }
  function conjTable(v) {
    return '<div class="ar-table-wrap" dir="rtl"><table class="ar-table st-conj"><thead><tr><th></th><th>' + catName("past") + "</th><th>" + catName("pres") + "</th><th>" + catName("amr") + "</th></tr></thead><tbody>" +
      PERSONS.map(function (x, i) {
        return "<tr><th>" + arw(x[0]) + " <small>" + esc(T(x[1])) + "</small></th><td>" + arw(make.past(v, i), "st-w") + "</td><td>" + arw(make.pres(v, i), "st-w") + "</td><td>" +
          (make.amr(v, i) ? arw(make.amr(v, i), "st-w") : "") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }
  function result() {
    if (!last) return "";
    return '<div class="panel learn-round"><h3>' + T("Runde geschafft: {n} von {m} richtig", { n: last.correct, m: last.answered }) + "</h3><p>" + esc(last.label) + ": <b>" + last.before.pct + " % → " + last.after.pct + " %</b></p>" +
      '<div class="lr-actions"><button type="button" class="btn btn-primary" data-st-go>' + T("Weiter üben") + '</button><button type="button" class="linkish" data-st-close>' + T("Schließen") + "</button></div></div>";
  }
  /* the table in the Ṣarf overview: row = stem, column = kind of exercise; cell(s, attr, title) draws one button */
  var MENU_COLS = [["e", "Erkennen"], ["b", "Bilden"], ["u", "Übersetzen"], ["k", "Konjugieren"], ["", "Alles"]];
  function menu(cell) {
    var rows = [0].concat(STEMS.map(function (st) { return st.s; }));
    return '<div class="sm-wrap"><table class="sm-table sm-st"><thead><tr><th scope="col">' + T("Stamm") + "</th>" +
      MENU_COLS.map(function (c) { return '<th scope="col">' + esc(T(c[1])).replace("Übersetzen", "Über\u00ADsetzen").replace("Konjugieren", "Konju\u00ADgieren") + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (n) {
        var head = n ? "<strong>" + ROMAN[n] + '</strong><span class="sm-ar" lang="ar" dir="rtl">' + esc(pattern(n, "past")) + "</span>" : "<strong>" + T("Alle") + "</strong><small>" + T("I–X") + "</small>";
        return '<tr class="' + (n ? "" : "sm-all") + '"><th scope="row">' + head + "</th>" + MENU_COLS.map(function (c) {
          var title = T("Die 10 Stämme") + " · " + (n ? T("Stamm {n}", { n: ROMAN[n] }) : T("alle Stämme")) + " · " + T(c[1]);
          return "<td>" + cell(stats(ids(c[0], n)), 'data-st-cell="' + c[0] + "|" + n + '"', title) + "</td>";
        }).join("") + "</tr>";
      }).join("") +
      '<tr class="sm-terms"><th scope="row" colspan="2"><strong>' + T("Fachbegriffe") + '</strong><span class="sm-ar" lang="ar" dir="rtl">الْمُصْطَلَحَاتُ</span></th><td colspan="' + (MENU_COLS.length - 1) + '">' +
        cell(stats(ids("t", 0)), 'data-st-cell="t|0"', T("Fachbegriffe") + " · " + T("arabisch und deutsch")) + "</td></tr>" +
      "</tbody></table></div>";
  }
  /* the explanation only – the exercises are in the Ṣarf overview (menu) */
  /* what a stem adds and means, examples with all forms, and the conjugation of each example verb */
  function stemBody(st) {
    var vs = VERBS.filter(function (v) { return v.s === st.s; });
    return '<div class="st-body"><p>' + (window.FIQH_ARABIC ? window.FIQH_ARABIC.rich(T(st.mean)) : esc(T(st.mean))) + "</p>" +
      '<div class="ar-table-wrap" dir="rtl"><table class="ar-table st-ex"><thead><tr>' + CATS.map(function (c) { return "<th>" + arw(c[1]) + "<small>" + esc(T(c[2])) + "</small></th>"; }).join("") + "</tr></thead><tbody>" +
      vs.map(function (v) { return "<tr>" + CATS.map(function (c) { return "<td>" + cell(v, c[0]) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>" +
      vs.map(function (v) { return '<details class="lr-models"><summary>' + T("Konjugation von {v} – {d}", { v: form(v, "past"), d: T(v.de) }) + "</summary>" + conjTable(v) + "</details>"; }).join("") +
      "</div>";
  }
  /* the explanation only (shown in Nachschlagen) – the exercises are in the Ṣarf overview (menu) */
  function pane() {
    var html = '<p class="sm-note">' + T("Die gesunden Verben in den Stämmen I–X mit Māḍī, Muḍāriʿ, Amr, Partizipien und Maṣdar. Jeder Stamm fügt der Wurzel etwas hinzu und verändert damit die Bedeutung.") + "</p>";
    /* overview */
    html += '<section class="ar-block"><h3>' + T("Übersicht: die Muster") + ' <span lang="ar" dir="rtl" class="st-h-ar">الْأَوْزَانُ</span></h3>' +
      '<div class="ar-table-wrap" dir="rtl"><table class="ar-table st-over"><thead><tr><th>' + T("Stamm") + "</th>" + CATS.map(function (c) { return "<th>" + arw(c[1]) + "<small>" + esc(T(c[2])) + "</small></th>"; }).join("") + "</tr></thead><tbody>" +
      STEMS.map(function (st) {
        return "<tr><th>" + ROMAN[st.s] + "</th>" + CATS.map(function (c) {
          var multi = st.s === 1 && c[0] === "pres" ? ["يَفْعُلُ", "يَفْعِلُ", "يَفْعَلُ"] : st.s === 1 && c[0] === "amr" ? ["اُفْعُلْ", "اِفْعِلْ", "اِفْعَلْ"] : null;
          if (multi) return "<td>" + multi.map(function (x) { return arw(x, "st-w st-line"); }).join("") + "</td>";
          var w = pattern(st.s, c[0]);
          return "<td>" + (w === "—" ? '<span class="st-none">' + T("verschieden") + "</span>" : arw(w, "st-w")) + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table></div></section>";
    /* every stem */
    html += '<section class="ar-block"><h3>' + T("Die Stämme einzeln") + "</h3>" + STEMS.map(function (st) {
      return '<details class="ar-juz st-stem"><summary><span class="ar-juz-n">' + ROMAN[st.s] + "</span> " + arw(pattern(st.s, "past"), "ar-juz-ar") + " " +
        '<span class="ar-juz-de">' + esc(T(st.add)) + "</span></summary>" + stemBody(st) + "</details>";
    }).join("") + "</section>";
    /* terms */
    html += '<section class="ar-block"><h3>' + T("Fachbegriffe") + ' <span lang="ar" dir="rtl" class="st-h-ar">الْمُصْطَلَحَاتُ</span></h3><div class="ar-table-wrap"><table class="ar-table ar-vocab"><tbody>' +
      TERMS.map(function (t) { return "<tr><td>" + arw(t[0], "ar-word") + "</td><td>" + esc(T(t[1])) + "</td></tr>"; }).join("") + "</tbody></table></div></section>";
    return '<div class="st-pane">' + html + "</div>";
  }
  function wire(body, rerender) {
    $all("[data-st-cell]", body).forEach(function (b) {
      b.addEventListener("click", function () { var p = b.getAttribute("data-st-cell").split("|"); state.part = p[0]; state.stem = +p[1]; remember(); start(); });
    });
    $all("[data-st-go]", body).forEach(function (b) { b.addEventListener("click", start); });
    $all("[data-st-close]", body).forEach(function (b) { b.addEventListener("click", function () { last = null; rerender(); }); });
  }

  /* for the search in Nachschlagen: one entry per stem */
  function stems() {
    return STEMS.map(function (st) { return { s: st.s, roman: ROMAN[st.s], pattern: pattern(st.s, "past"), add: T(st.add), mean: T(st.mean), body: function () { return stemBody(st); },
      words: VERBS.filter(function (v) { return v.s === st.s; }).map(function (v) { return form(v, "past") + " " + T(v.de); }).join(" ") }; });
  }
  window.FIQH_STAEMME = { pane: pane, wire: wire, menu: menu, result: result, stems: stems, terms: function () { return TERMS; }, clear: function () { last = null; }, form: form, make: make, VERBS: VERBS, build: build, ids: ids };
})();
