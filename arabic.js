/* Arabisch: Madina-Buch 1 und 2 – Lektionen, Vokabeln, Grammatik und Iʿrāb.
   Data: arabisch/madina1-*.js and madina2-*.js (window.MADINA; book-2 lessons carry book: 2).
   Book 2 opens once the last BOOK2_GATE lessons of book 1 are learned to 100 % (no open mistakes).
   Learning uses the quiz engine (learn mode)
   and the shared progress of learn.js; ids start with "ar-":
     ar-v-… meaning of a word · ar-d-… German → Arabic · ar-p-… plural
     ar-g-… grammar question · ar-i-… iʿrāb of a marked word */
(function () {
  "use strict";
  var APP = window.FIQH_APP, L = window.FIQH_LEARN, M = window.MADINA, S = window.FIQH_SARF;
  if (!APP || !L || !M || !document.getElementById("view-arabic")) return;
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var esc = APP.esc, hash = L.hash, T = window.T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined ? v[k] : m; }) : s; };
  var ROUND = 10;
  var LESSONS = M.lessons;
  /* more Iʿrāb sentences (arabisch/irab1-saetze.js for book 1, irab2-saetze.js for book 2) – flagged plus, after the book's own model */
  LESSONS.forEach(function (l) {
    ((window.MADINA_IRAB1 || {})[l.id] || []).concat((window.MADINA_IRAB2 || {})[l.id] || [])
      .forEach(function (m) { l.model.push({ s: m.s, de: m.de, words: m.words, plus: true }); });
  });
  var BY_ID = {};
  LESSONS.forEach(function (l) { BY_ID[l.id] = l; });
  function bookOf(l) { return l.book || 1; }
  /* English: the meanings of the words come from madina-en.js. v.de keeps the German meaning,
     so the question ids (and with them the progress) stay the same in both languages. */
  var MEAN_EN = window.I18N && window.I18N.lang === "en" ? window.MADINA_EN : null;
  LESSONS.forEach(function (l) {
    l.vocab.forEach(function (v) {
      v.de = v.de || v[1];
      if (MEAN_EN && MEAN_EN[v.de]) v[1] = MEAN_EN[v.de];
    });
  });
  /* plurals the book leaves out (arabisch/plurale.js) – for the Plural column and the plural questions */
  var PLURALE = window.MADINA_PLURALE || {};
  LESSONS.forEach(function (l) {
    l.vocab.forEach(function (v) { if (!v[2] && PLURALE[v[0]]) v[2] = PLURALE[v[0]]; });
  });
  var BOOKS = { 1: LESSONS.filter(function (l) { return bookOf(l) === 1; }), 2: LESSONS.filter(function (l) { return bookOf(l) === 2; }) };
  var BOOK2_GATE = 5;

  /* ---------- text helpers ---------- */
  var AR = "\\u0600-\\u06FF\\u0750-\\u077F\\uFB50-\\uFDFF\\uFE70-\\uFEFF";
  /* one Arabic phrase, including **bold** inside it, so it stays one right-to-left block;
     a full stop followed by a space ends the phrase, so two Arabic sentences are not swapped (… بِالْجَامِعَةِ. مَا …) */
  var AR_RUN = new RegExp("(?:\\*\\*)?[" + AR + "](?:(?:[" + AR + "\\s،؛؟…–\\-/()*]|\\.(?!\\s))*[" + AR + "])?[؟]?(?:\\*\\*)?", "g");
  function strip(s) { return String(s).replace(/\*\*/g, ""); }
  /* German text with inline Arabic and **bold** -> HTML */
  function rich(s) {
    var html = esc(s).replace(AR_RUN, function (m) { return '<span class="ar-in" lang="ar" dir="rtl">' + m + "</span>"; });
    /* ** toggles bold; close and reopen <b> around span borders so tags stay nested */
    var bold = false;
    return html.replace(/\*\*|<span[^>]*>|<\/span>/g, function (t) {
      if (t === "**") { bold = !bold; return bold ? "<b>" : "</b>"; }
      return bold ? "</b>" + t + "<b>" : t;
    }) + (bold ? "</b>" : "");
  }
  function ar(s, cls) { return '<span class="' + (cls || "ar-in") + '" lang="ar" dir="rtl">' + esc(s) + "</span>"; }

  /* deterministic random (same distractors on every device) */
  function seeded(str) {
    var h = parseInt(hash(str), 36) || 1;
    return function () { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; };
  }
  function pickOthers(pool, avoid, n, rnd) {
    var seen = {}, out = [];
    avoid.forEach(function (a) { seen[a] = 1; });
    var copy = pool.slice();
    while (out.length < n && copy.length) {
      var x = copy.splice(Math.floor(rnd() * copy.length), 1)[0];
      if (!seen[x]) { seen[x] = 1; out.push(x); }
    }
    return out;
  }

  /* ---------- questions ---------- */
  var ALL_DE = [], ALL_AR = [], ALL_PL = [];
  LESSONS.forEach(function (l) {
    l.vocab.forEach(function (v) {
      ALL_DE.push(v[1]); ALL_AR.push(v[0]);
      if (v[2]) ALL_PL.push(v[2]);
    });
  });
  function near(list, key, field) {
    /* distractors: first from the same lesson, then from all */
    return list.map(function (v) { return v[field]; }).filter(function (x) { return x && x !== key; });
  }
  /* „Warum falsch?“: for every wrong answer a short reason, aligned with q.a (null for the right one).
     Vocabulary questions get it from the word list, grammar and Iʿrāb from arabisch/warum.js. */
  var WHY = window.MADINA_WHY || {};
  var WORD_OF = {}, MEAN_OF = {}, PL_OF = {}, SG_OF = {};
  LESSONS.forEach(function (l) {
    l.vocab.forEach(function (v) {
      if (!WORD_OF[v[1]]) WORD_OF[v[1]] = v[0];
      if (!MEAN_OF[v[0]]) MEAN_OF[v[0]] = v[1];
      if (v[2] && !PL_OF[v[2]]) PL_OF[v[2]] = v;
    });
  });
  function whyMeaning(opts) {         // wrong German/English meanings: which Arabic word they belong to
    return [null].concat(opts.slice(1).map(function (m) { return WORD_OF[m] ? T("„{m}“ heißt {w}.", { m: m, w: WORD_OF[m] }) : null; }));
  }
  function whyWord(opts) {            // wrong Arabic words: what they mean
    return [null].concat(opts.slice(1).map(function (w) {
      if (MEAN_OF[w]) return T("{w} heißt „{m}“.", { w: w, m: MEAN_OF[w] });
      if (PL_OF[w]) return T("{w} ist der Plural von {s} („{m}“).", { w: w, s: PL_OF[w][0], m: PL_OF[w][1] });
      return null;
    }));
  }
  function whyPlural(opts, word) {
    return [null].concat(opts.slice(1).map(function (w) {
      if (w === word) return T("Das ist der Singular selbst.");
      if (PL_OF[w]) return T("{w} ist der Plural von {s} („{m}“).", { w: w, s: PL_OF[w][0], m: PL_OF[w][1] });
      if (MEAN_OF[w]) return T("{w} ist ein Singular: „{m}“.", { w: w, m: MEAN_OF[w] });
      return null;
    }));
  }
  function whyList(list) { return list ? [null].concat(list) : null; }
  var SETS = {};     // lessonId -> { vocab: [...], gram: [...], irab: [...] }
  var QS = [];       // all questions
  var seenIds = {};
  function add(set, q) {
    if (seenIds[q._lid]) return;
    seenIds[q._lid] = 1;
    set.push(q); QS.push(q);
  }
  LESSONS.forEach(function (l) {
    var s = SETS[l.id] = { vocab: [], gram: [], irab: [] };
    var b2 = bookOf(l) === 2, pre = b2 ? "b2|" : "";
    var tt = b2 ? T("Arabisch · Buch 2 · Lektion {n}", { n: l.n }) : T("Arabisch · Lektion {n}", { n: l.n });
    var srcText = T("Quelle: Madina-Buch {b}, Lektion {n}", { b: bookOf(l), n: l.n }) + " – " + l.title;
    function base(id, extra) {
      var q = { t: "arabisch", tt: tt, srcText: srcText, c: 0, lesson: l.id, _lid: id };
      Object.keys(extra).forEach(function (k) { q[k] = extra[k]; });
      return q;
    }
    l.vocab.forEach(function (v) {
      var word = v[0], de = v[1], pl = v[2], key = hash(pre + word + "|" + v.de), rnd = seeded(key);
      var sameDe = near(l.vocab, de, 1), sameAr = near(l.vocab, word, 0);
      var info = word + " = " + de + (pl ? " · Plural: " + pl : "");
      var wrongDe = pickOthers(sameDe, [de], 3, rnd);
      if (wrongDe.length < 3) wrongDe = wrongDe.concat(pickOthers(ALL_DE, [de].concat(wrongDe), 3 - wrongDe.length, rnd));
      add(s.vocab, base("ar-v-" + key, { q: T("Was bedeutet dieses Wort?"), ar: word, a: [de].concat(wrongDe), e: info, why: whyMeaning([de].concat(wrongDe)) }));
      var wrongAr = pickOthers(sameAr, [word], 3, rnd);
      if (wrongAr.length < 3) wrongAr = wrongAr.concat(pickOthers(ALL_AR, [word].concat(wrongAr), 3 - wrongAr.length, rnd));
      add(s.vocab, base("ar-d-" + key, { q: T("Wie heißt „{w}“ auf Arabisch?", { w: de }), a: [word].concat(wrongAr), e: info, why: whyWord([word].concat(wrongAr)) }));
      if (pl && pl.indexOf("/") === -1) {
        var wrongPl = pickOthers(near(l.vocab, pl, 2), [pl, word], 3, rnd);
        if (wrongPl.length < 3) wrongPl = wrongPl.concat(pickOthers(ALL_PL, [pl, word].concat(wrongPl), 3 - wrongPl.length, rnd));
        add(s.vocab, base("ar-p-" + key, { q: T("Wie lautet der Plural von „{w}“?", { w: de }), ar: word, a: [pl].concat(wrongPl), e: info, why: whyPlural([pl].concat(wrongPl), word) }));
      }
    });
    var why = WHY[l.id] || {};
    l.quiz.forEach(function (g, i) {
      add(s.gram, base("ar-g-" + hash(pre + g.q + "|" + g.a[0]), { q: strip(g.q), ar: g.ar, a: g.a, e: strip(g.e), why: whyList(why.q && why.q[i]) }));
    });
    /* extra understanding questions (arabisch/grammatik-plus.js); flagged plus so the Arabisch-Liga keeps its fixed set */
    /* g.k (grammatik-ueben*.js): the exercise sentence – part of the id, as many share the same question text */
    ((window.MADINA_PLUS || {})[l.id] || []).forEach(function (g) {
      /* „Setze ein“ without its own hint: the German meaning from arabisch/luecken.js (shown from the end of the setup on,
         so id and rule assignment keep g.q) */
      var hint = /Was gehört in die Lücke/.test(g.q) && (window.MADINA_LUECKEN || {})[g.ar + "|" + g.a[0]];
      add(s.gram, base("ar-g-" + hash(pre + g.q + "|" + g.a[0] + (g.k ? "|" + g.k : "")), { q: strip(g.q), _hint: hint || undefined, ar: g.ar, a: g.a, e: strip(g.e), why: whyList(g.w), plus: true, _fix: g.r }));
    });
    l.irab.forEach(function (it, i) {
      add(s.irab, base("ar-i-" + hash(pre + it.s + "|" + it.w), { q: T("Iʿrāb des markierten Wortes:"), ar: it.s, arMark: it.w, a: window.IRAB_OPTIONS ? window.IRAB_OPTIONS(it.a, pre + it.s + "|" + it.w) : it.a, e: strip(it.e), why: whyList(why.i && why.i[i]) }));
    });
  });
  /* Both books: each grammar question belongs to the rule (bullet of l.grammar) it practises – found by the
     Arabic and German words it shares with the rule, rarer words count more. Rounds then explain a rule
     before its first exercise and keep the exercises of one rule together (q._rule = index of the rule). */
  (function () {
    var STOP = {};
    ("eine einer einem einen eines nicht dass wird werden wenn auch nach oder sind steht stehen heißt heisst welche welcher welches warum diese dieser " +
      "dieses immer kein keine sein seine ihre ihren also noch hier dann beim beide beiden durch über uber unter mehr ganz form formen richtig falsch " +
      "satz wort worter wörter nomen bedeutet bedeutung beispiel beispiele lektion zwei drei vier").split(" ").forEach(function (w) { STOP[w] = 1; });
    function bare(s) { return s.replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه"); }
    function toks(s) {
      s = String(s || "").replace(/\*\*/g, "");
      var out = {};
      (bare(s).match(/[\u0621-\u064A]{2,}/g) || []).forEach(function (w) { out["a:" + w] = 3; });
      (s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[ʿʾ'’]/g, "").match(/[a-zäöüß]{4,}/g) || [])
        .forEach(function (w) { if (!STOP[w]) out["d:" + w.slice(0, 6)] = 1; });
      return out;
    }
    LESSONS.forEach(function (l) {
      if (!l.grammar || l.grammar.length < 2) return;
      var rt = l.grammar.map(toks), df = {};
      rt.forEach(function (r) { Object.keys(r).forEach(function (k) { df[k] = (df[k] || 0) + 1; }); });
      SETS[l.id].gram.forEach(function (q) {
        if (q._fix !== undefined) { q._rule = q._fix; return; }   // grammatik-regeln*.js name their rule
        var t = toks(q.q + " " + (q.ar || "") + " " + q.a[0] + " " + (q.e || "")), best = -1, bs = 0;
        rt.forEach(function (r, i) {
          var s = 0;
          Object.keys(t).forEach(function (k) { if (r[k]) s += t[k] * Math.log(1 + rt.length / df[k]); });
          if (s > bs) { bs = s; best = i; }
        });
        if (best >= 0) q._rule = best;
      });
      /* the grammar of a lesson in the order of its rules – so you work through rule 1, 2, 3 … */
      var g = SETS[l.id].gram, pos = new Map();
      g.forEach(function (q, i) { pos.set(q, i); });
      g.sort(function (a, b) { return ((a._rule === undefined ? 999 : a._rule) - (b._rule === undefined ? 999 : b._rule)) || (pos.get(a) - pos.get(b)); });
    });
  })();
  /* which rule explanations this learner has already read (clicked „Verstanden“) – each comes once */
  var rulesSeen = {};
  try { rulesSeen = JSON.parse(localStorage.getItem("fiqh:rulesseen") || "{}") || {}; } catch (e) { rulesSeen = {}; }
  function ruleSeen(q) { rulesSeen[q.lesson + "|" + q._rule] = 1; try { localStorage.setItem("fiqh:rulesseen", JSON.stringify(rulesSeen)); } catch (e) {} }
  function ruleQs(id, i) { return SETS[id].gram.filter(function (q) { return q._rule === i; }); }
  /* the exercises of one rule side by side, in the order of the rules – where the first grammar question was */
  function ruleOrder(list) {
    var gram = list.filter(function (q) { return q._rule !== undefined; });
    if (gram.length < 2) return list;
    var sorted = gram.map(function (q, i) { return [q, i]; }).sort(function (a, b) {
      return a[0].lesson === b[0].lesson ? (a[0]._rule - b[0]._rule) || (a[1] - b[1]) : a[1] - b[1];
    }).map(function (x) { return x[0]; }), out = [], done = false;
    list.forEach(function (q) {
      if (q._rule === undefined) out.push(q);
      else if (!done) { out = out.concat(sorted); done = true; }
    });
    return out;
  }
  function ruleTitle(l, i) { return (bookOf(l) === 2 ? T("Buch 2") + " · " : "") + T("Lektion") + " " + l.n + " · " + T("Regel {n} von {m}", { n: i + 1, m: l.grammar.length }); }

  /* Quiz tab (area Übersetzen): „Was bedeutet dieser Satz?“ for the example sentences of every lesson;
     wrong answers are other sentences of the same lesson, then of the same book. Not part of the lessons'
     progress – only the Quiz and the Fehlerordner use them (ids ar-u-…). */
  var EXTRA = [];
  /* The wrong answers must not give themselves away by one known word: they are the right translation with
     one detail changed (a name, an opposite, a similar noun, a number) – plus a sentence of the same book that
     shares the most Arabic words. */
  var SWAPS = [["nah", "fern"], ["groß", "klein"], ["neu", "alt"], ["neue", "alte"], ["neuen", "alten"], ["offen", "geschlossen"], ["hier", "dort"],
    ["unter", "auf"], ["vor", "hinter"], ["rechts", "links"], ["viele", "wenige"], ["lang", "kurz"], ["heiß", "kalt"], ["sauber", "schmutzig"],
    ["reich", "arm"], ["gut", "schlecht"], ["schwer", "leicht"], ["früh", "spät"], ["gestern", "morgen"], ["fleißig", "faul"], ["teuer", "billig"],
    ["schön", "hässlich"], ["Junge", "Mann"], ["Mädchen", "Frau"], ["Lehrer", "Arzt"], ["Lehrerin", "Ärztin"], ["Vater", "Bruder"], ["Mutter", "Schwester"],
    ["Sohn", "Onkel"], ["Tochter", "Tante"], ["Haus", "Zimmer"], ["Buch", "Heft"], ["Stift", "Schlüssel"], ["Moschee", "Schule"], ["Stuhl", "Tisch"],
    ["Student", "Händler"], ["Studenten", "Händler"], ["Studentinnen", "Lehrerinnen"], ["Hund", "Esel"], ["Katze", "Henne"], ["Auto", "Fahrrad"],
    ["Stadt", "Dorf"], ["Markt", "Bahnhof"], ["Imam", "Direktor"], ["Imams", "Direktors"], ["Universität", "Schule"], ["Bibliothek", "Klasse"],
    ["Morgen", "Abend"], ["Samstag", "Freitag"], ["Kaffee", "Tee"], ["Wasser", "Milch"], ["Moscheen", "Schulen"], ["Bücher", "Hefte"], ["Zimmer", "Häuser"],
    ["gegangen", "gekommen"], ["ging", "kam"], ["geht", "kommt"], ["hinaus", "hinein"], ["sitzt", "steht"], ["schreibt", "liest"], ["geschrieben", "gelesen"],
    ["zwei", "drei"], ["drei", "vier"], ["vier", "fünf"], ["fünf", "sechs"], ["sechs", "sieben"], ["sieben", "acht"], ["acht", "neun"], ["neun", "zehn"], ["zehn", "zwölf"],
    ["mein", "dein"], ["meine", "deine"], ["meinem", "deinem"], ["meinen", "deinen"], ["unser", "euer"], ["unsere", "eure"], ["seine", "ihre"], ["seinem", "ihrem"]];
  var NAMES = [["Bilāl", "Ḥāmid", "Muḥammad", "ʿAlī", "Yāsir", "ʿAbbās", "Ibrāhīm", "ʿUthmān", "Aḥmad", "Saʿīd", "Ḫālid", "Ḥasan", "Muṣṭafā", "Hišām"],
    ["Zainab", "Āmina", "Fāṭima", "Maryam", "ʿĀʾiša", "Ḫadīǧa"]];
  function swapVariants(de) {
    var out = [];
    function tryWord(a, b) {
      var re = new RegExp("(^|[^A-Za-zÄÖÜäöüßĀ-ž])" + a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=$|[^A-Za-zÄÖÜäöüßĀ-ž])");
      if (re.test(de)) { var v = de.replace(re, function (m, pre) { return pre + b; }); if (v !== de && out.indexOf(v) === -1) out.push(v); }
    }
    SWAPS.forEach(function (p) { tryWord(p[0], p[1]); tryWord(p[1], p[0]); tryWord(p[0].charAt(0).toUpperCase() + p[0].slice(1), p[1].charAt(0).toUpperCase() + p[1].slice(1)); });
    NAMES.forEach(function (g) { g.forEach(function (n) { if (de.indexOf(n) !== -1) g.forEach(function (m) { if (m !== n) tryWord(n, m); }); }); });
    return out;
  }
  function arWords(x) { return String(x).replace(/[\u064B-\u0652\u0670.،؟!:]/g, "").replace(/[أإآ]/g, "ا").split(/\s+/).filter(Boolean); }
  LESSONS.forEach(function (l) {
    var b2 = bookOf(l) === 2, pre = b2 ? "b2|" : "";
    var tt = (b2 ? T("Arabisch · Buch 2 · Lektion {n}", { n: l.n }) : T("Arabisch · Lektion {n}", { n: l.n })) + " · " + T("Übersetzen");
    var srcText = T("Quelle: Madina-Buch {b}, Lektion {n}", { b: bookOf(l), n: l.n }) + " – " + l.title;
    var book = BOOKS[bookOf(l)].reduce(function (a, x) { return a.concat(x.examples); }, []);
    l.examples.forEach(function (e) {
      var key = hash(pre + e[0]), rnd = seeded("u|" + key), words = arWords(e[0]);
      var variants = pickOthers(swapVariants(e[1]), [e[1]], 2, rnd);
      /* the sentences of the book with the most Arabic words in common */
      var near = book.filter(function (x) { return x[1] !== e[1]; }).map(function (x) {
        var w = arWords(x[0]), c = 0; w.forEach(function (y) { if (words.indexOf(y) !== -1) c++; });
        return { de: x[1], c: c + rnd() * 0.5 };
      }).sort(function (a, b) { return b.c - a.c; }).map(function (x) { return x.de; });
      var wrong = variants.concat(near.filter(function (x) { return variants.indexOf(x) === -1; }).slice(0, 3 - variants.length));
      if (wrong.length < 3) return;
      EXTRA.push({ t: "arabisch", area: "uebersetzen", tt: tt, srcText: srcText, c: 0, lesson: l.id, _lid: "ar-u-" + key,
        q: T("Was bedeutet dieser Satz?"), ar: e[0], a: [e[1]].concat(wrong), e: e[0] + " = " + e[1] });
    });
  });
  /* Kategorie „Zahlen“ (arabisch/zahlen.js): the numbers of the book, each tied to the lesson that teaches it */
  if (window.MADINA_ZAHLEN) window.MADINA_ZAHLEN().forEach(function (x) {
    var l = BY_ID[x.lesson];
    if (!l) return;
    var b2 = bookOf(l) === 2;
    EXTRA.push({ t: "arabisch", area: "zahlen", lvl: x.lvl, lesson: l.id, c: 0, _lid: "ar-z-" + hash(x.key),
      tt: T("Arabisch · Zahlen"), srcText: T("Quelle: Madina-Buch {b}, Lektion {n}", { b: bookOf(l), n: l.n }) + " – " + l.title,
      q: T(x.q), ar: x.ar, a: x.a, e: x.e });
  });
  /* „Ganzen Satz bestimmen“ (tab Iʿrāb): the model sentences of the lessons, every word in turn.
     One question per word (ids ar-w-…), asked in the order of the sentence; wrong answers are other
     Iʿrāb analyses of the model sentences – same case with another role, or same role with another case. */
  var SATZ = [], SATZ_SENT = [];
  (function () {
    function plain(x) { return String(x).replace(/[\u064B-\u0652\u0670]/g, "").replace(/[أإآ]/g, "ا"); }
    function bare(x) { return String(x).replace(/[.،؛؟!:]/g, ""); }
    var CASES = ["مرفوع", "منصوب", "مجرور", "مجزوم", "مبني"];
    function caseOf(x) { var p = plain(x); for (var i = 0; i < CASES.length; i++) if (p.indexOf(CASES[i]) !== -1) return CASES[i]; return ""; }
    function roleOf(x) { return plain(x).split(" ")[0]; }
    /* equal lengths (irab-optionen.js) – unless that would make two answers the same */
    function balanced(a, key) {
      var b = window.IRAB_OPTIONS ? window.IRAB_OPTIONS(a, key) : a, seen = {};
      return b.every(function (x) { var k = plain(x); if (seen[k]) return false; seen[k] = 1; return true; }) ? b : a;
    }
    /* wrong answers come from the analyses of the same book – so book 1 does not offer the harder roles of book 2 */
    var POOLS = { 1: [], 2: [] }, POOL;
    LESSONS.forEach(function (l) { var P = POOLS[bookOf(l)] || POOLS[2]; l.model.forEach(function (m) { m.words.forEach(function (w) { if (P.indexOf(w[1]) === -1) P.push(w[1]); }); }); });
    /* which tokens of the sentence belong to an analysed unit (a unit can be part of a token: لِ in لِلَّهِ, or two tokens: فِي الْمَطْبَخِ) */
    function marks(m) {
      var toks = m.s.split(/\s+/).map(bare), pos = 0;
      return m.words.map(function (w) {
        var parts = w[0].split(/\s+/);
        if (parts.every(function (p, k) { return toks[pos + k] === p; })) { var r = parts.map(function (p, k) { return pos + k; }); pos += parts.length; return r; }
        for (var i = pos; i < toks.length; i++) if (toks[i].indexOf(w[0]) !== -1) {
          if (toks[i].slice(-w[0].length) === w[0]) pos = i + 1; else pos = i;
          return [i];
        }
        return null;
      });
    }
    /* difficulty of a whole sentence: its words plus the hard analyses (only implied endings, a place instead
       of an ending, a replaced ending, dropped letters, hidden pronouns, …) – the borders depend on the book */
    var HARD = /مقدر|محل|نيابة|حذف|مستتر|مضمرة|الخمسة|مؤول|زائد|التقاء/, LVL_MAX = { 1: [3, 4], 2: [5, 7] };
    function satzLevel(m, book) {
      var score = m.words.length + m.words.filter(function (w) { return HARD.test(plain(w[1])); }).length, b = LVL_MAX[book] || LVL_MAX[2];
      return score <= b[0] ? 1 : score <= b[1] ? 2 : 3;
    }
    LESSONS.forEach(function (l) {
      var b2 = bookOf(l) === 2, pre = b2 ? "b2|" : "";
      var tt1 = b2 ? T("Arabisch · Buch 2 · Lektion {n}", { n: l.n }) : T("Arabisch · Lektion {n}", { n: l.n }), tt = tt1 + " · " + T("ganzer Satz");
      var srcText = T("Quelle: Madina-Buch {b}, Lektion {n}", { b: bookOf(l), n: l.n }) + " – " + l.title;
      POOL = POOLS[bookOf(l)] || POOLS[2];
      l.model.forEach(function (m) {
        var mk = marks(m), qs = [];
        if (mk.some(function (x) { return !x; })) return;
        m.words.forEach(function (w, k) {
          var key = pre + m.s + "|" + k, rnd = seeded("w|" + key), c = caseOf(w[1]), r = roleOf(w[1]);
          var sameCase = POOL.filter(function (x) { return x !== w[1] && caseOf(x) === c && roleOf(x) !== r; });
          var sameRole = POOL.filter(function (x) { return x !== w[1] && roleOf(x) === r && caseOf(x) !== c; });
          var wrong = pickOthers(sameCase, [w[1]], 2, rnd);
          wrong = wrong.concat(pickOthers(sameRole, [w[1]].concat(wrong), 1, rnd));
          wrong = wrong.concat(pickOthers(POOL, [w[1]].concat(wrong), 3 - wrong.length, rnd));
          var a = [w[1]].concat(wrong);
          if (m.plus && w[3]) {
            var rnd1 = seeded("i|" + key), wrong1 = pickOthers(sameCase, [w[1]], 2, rnd1);
            wrong1 = wrong1.concat(pickOthers(sameRole, [w[1]].concat(wrong1), 1, rnd1));
            wrong1 = wrong1.concat(pickOthers(POOL, [w[1]].concat(wrong1), 3 - wrong1.length, rnd1));
            add(SETS[l.id].irab, { t: "arabisch", tt: tt1, srcText: srcText, c: 0, lesson: l.id, _lid: "ar-i-" + hash(pre + "x|" + m.s + "|" + k), plus: true,
              q: T("Iʿrāb des markierten Wortes:"), ar: m.s, arMark: mk[k].length === 1 ? mk[k][0] : mk[k],
              a: balanced([w[1]].concat(wrong1), "i|" + key), e: w[0] + ": " + w[2] + " – " + m.de });
          }
          qs.push({ t: "arabisch", area: "irab", tt: tt, srcText: srcText, c: 0, lesson: l.id, _lid: "ar-w-" + hash(key), satz: m,
            q: T("Ganzer Satz – Wort {k} von {n}: Iʿrāb von {w}", { k: k + 1, n: m.words.length, w: w[0] }),
            ar: m.s, arMark: mk[k].length === 1 ? mk[k][0] : mk[k],
            a: balanced(a, "w|" + key), e: w[0] + ": " + w[2] + " – " + m.de });
        });
        var lvl = satzLevel(m, bookOf(l));
        qs.forEach(function (q) { q.lvl = lvl; });
        SATZ_SENT.push({ l: l, m: m, qs: qs, lvl: lvl });
        SATZ = SATZ.concat(qs);
      });
    });
  })();
  /* level for „Ganzen Satz bestimmen“ (0 = all), like the Niveau of the Quiz */
  var satzLvl = 0;
  try { satzLvl = +localStorage.getItem("fiqh:satzlvl") || 0; } catch (e) {}
  function satzAll() { return SATZ_SENT.filter(function (x) { return bookOf(x.l) === state.book; }); }
  function satzList() { return satzAll().filter(function (x) { return !satzLvl || x.lvl === satzLvl; }); }
  function satzQs() { return satzList().reduce(function (a, x) { return a.concat(x.qs); }, []); }
  function satzLvlHtml() {
    var all = satzAll(), names = [[1, "Anfänger", "Mubtadiʾ"], [2, "Fortgeschritten", "Ṭālibu l-ʿIlm"], [3, "Experte", "Ustāḏ"], [0, "Alle", "gemischt"]];
    return '<div class="lvls ar-satz-lvls" role="group" aria-label="' + esc(T("Niveau")) + '">' + names.map(function (n) {
      var c = all.filter(function (x) { return !n[0] || x.lvl === n[0]; }).length, bars = [1, 2, 3].map(function (k) { return "<i" + (!n[0] || k <= n[0] ? ' class="on"' : "") + "></i>"; }).join("");
      return '<button type="button" class="lvl" data-ar-satzlvl="' + n[0] + '" aria-pressed="' + (satzLvl === n[0]) + '"' + (c ? "" : " disabled") + '><span class="lvl-bars' + (n[0] ? "" : " all") + '" aria-hidden="true">' + bars + "</span>" +
        "<strong>" + esc(T(n[1])) + "</strong><small>" + esc(T(n[2])) + '</small><em class="lvl-count">' + T(c === 1 ? "1 Satz" : "{n} Sätze", { n: c }) + "</em></button>";
    }).join("") + "</div>";
  }
  /* a round: the next two sentences that are not learned yet (or two at random), every word in order */
  /* a sentence shown in the last two hours only comes again once all other sentences of the chosen
     level were shown – first the ones not learned yet, then the learned ones; the longest-ago come first */
  var SATZ_PAUSE = 2 * 60 * 60 * 1000;
  function satzSeen() { try { return JSON.parse(localStorage.getItem("fiqh:satzseen") || "{}") || {}; } catch (e) { return {}; } }
  function satzKey(x) { return x.qs.length ? x.qs[0]._lid : x.m.s; }
  function startSatz() {
    var p = satzPreset(T("Ganzen Satz bestimmen"), { satz: true });
    if (p) APP.startQuiz(p);
  }
  /* the next two sentences; when going on (info.round), only as long as a sentence is still open */
  function satzPreset(label, info, before) {
    var list = satzList();
    if (!list.length) return null;
    var seen = satzSeen(), now = Date.now();
    function when(x) { return seen[satzKey(x)] || 0; }
    function oldest(arr) { return APP.shuffle(arr.slice()).sort(function (a, b) { return when(a) - when(b); }); }
    function isOpen(x) { return x.qs.some(function (q) { return lv(q) !== 2; }); }
    function recent(x) { return now - when(x) < SATZ_PAUSE; }
    var open = list.filter(isOpen), done = list.filter(function (x) { return !isOpen(x); });
    if (info.round && !open.length) return null;
    var pick = oldest(open.filter(function (x) { return !recent(x); }))
      .concat(oldest(done.filter(function (x) { return !recent(x); })), oldest(list.filter(recent))).slice(0, 2);
    pick.forEach(function (x) { seen[satzKey(x)] = now; });
    try { localStorage.setItem("fiqh:satzseen", JSON.stringify(seen)); } catch (e) {}
    var qs = pick.reduce(function (a, x) { return a.concat(x.qs); }, []), all = satzQs();
    var preset = roundPreset(all, qs, false, label, info, undefined, "satz", before || stats(all));
    var finish = preset.onFinish;
    preset.onFinish = function (p) { finish(p); if (lastRound) lastRound.models = pick.map(function (x) { return x.m; }); };
    return preset;
  }
  function lessonQs(id) { var s = SETS[id]; return s.vocab.concat(s.gram, s.irab); }
  /* what a lesson round asks – Vokabeln, Grammatik, Iʿrāb, Übersetzen can be switched on or off
     (fiqh:arparts). The lesson percentages follow the choice; the gate to book 2 always uses the whole lesson. */
  var PARTS = [["vocab", "Vokabeln"], ["gram", "Grammatik"], ["irab", "Iʿrāb"], ["trans", "Übersetzen"], ["zahlen", "Zahlen"]];
  var partsOn = ["vocab", "gram", "irab"];
  try { var ps = JSON.parse(localStorage.getItem("fiqh:arparts") || "null"); if (ps && ps.length) partsOn = ps.filter(function (p) { return PARTS.some(function (x) { return x[0] === p; }); }); } catch (e) {}
  if (!partsOn.length) partsOn = ["vocab", "gram", "irab"];
  function transQs(id) { return EXTRA.filter(function (q) { return q.lesson === id && q.area === "uebersetzen"; }); }
  /* „Zahlen“ (arabisch/zahlen.js): only in the lessons that teach numbers */
  function zahlenQs(id) { return EXTRA.filter(function (q) { return q.area === "zahlen" && (!id || q.lesson === id); }); }
  function partQs(id, p) { return p === "trans" ? transQs(id) : p === "zahlen" ? zahlenQs(id) : SETS[id][p]; }
  function lessonSel(id) { return partsOn.reduce(function (a, p) { return a.concat(partQs(id, p)); }, []); }
  function allPartsOn() { return partsOn.length === 3 && ["vocab", "gram", "irab"].every(function (p) { return partsOn.indexOf(p) !== -1; }); }
  function partsHtml() {
    return '<div class="ar-partsel"><span>' + T("In den Lektionen üben:") + '</span><div class="chips">' + PARTS.map(function (x) {
      return '<button type="button" class="chip" data-ar-partsel="' + x[0] + '" aria-pressed="' + (partsOn.indexOf(x[0]) !== -1) + '"><span class="chip-check" aria-hidden="true"></span>' + esc(T(x[1])) + "</button>";
    }).join("") + '<button type="button" class="linkish" data-ar-partsel="all">' + T("alles") + "</button></div></div>";
  }
  /* ALL_IRAB: book 1 plus the generated sentences (irabgen.js works with the book-1 vocabulary) */
  var ALL_IRAB = [], IRAB2 = [];
  BOOKS[1].forEach(function (l) { ALL_IRAB = ALL_IRAB.concat(SETS[l.id].irab); });
  BOOKS[2].forEach(function (l) { IRAB2 = IRAB2.concat(SETS[l.id].irab); });
  function qBook(q) { return q.lesson === "gen" ? 1 : bookOf(BY_ID[q.lesson]); }

  /* ---------- new Iʿrāb sentences (irabgen.js) ----------
     When every Iʿrāb sentence is learned, 10 new ones are unlocked after GEN_WAIT.
     Batch k is always the same 10 sentences, so the progress ids stay valid on every device;
     the number of batches is remembered here and found again from the synced progress. */
  var GEN = window.FIQH_IRABGEN, GEN_SIZE = 10, GEN_WAIT = 24 * 36e5;
  var gen = { n: 0, doneAt: 0, fresh: 0 };
  try { var g0 = JSON.parse(localStorage.getItem("fiqh:irabgen") || "null"); if (g0) { gen.n = +g0.n || 0; gen.doneAt = +g0.doneAt || 0; } } catch (e) {}
  function saveGen() { try { localStorage.setItem("fiqh:irabgen", JSON.stringify({ n: gen.n, doneAt: gen.doneAt })); } catch (e) {} }
  var genSkip = {}, genBatches = [];
  ALL_IRAB.forEach(function (q) { genSkip[q.ar + "|" + q.arMark] = 1; genSkip[q.ar.replace(/\.$/, "") + ".|" + q.arMark] = 1; });
  function genBatch(k) {
    while (genBatches.length < k) {
      var list = GEN.make("batch" + (genBatches.length + 1), GEN_SIZE, genSkip).map(function (x) {
        genSkip[x.key] = 1;
        return { t: "arabisch", tt: T("Arabisch · Iʿrāb (neue Sätze)"), srcText: T("Neue Sätze aus dem Wortschatz von Madina-Buch 1"),
          c: 0, lesson: "gen", _lid: "ar-x-" + hash(x.key), q: x.q, ar: x.ar, arMark: x.arMark, a: x.a, e: x.e, why: x.why };
      });
      genBatches.push(list);
    }
    return genBatches[k - 1];
  }
  function genTouched(k) { return genBatch(k).some(function (q) { return L.levelOf(q._lid) !== 0; }); }
  function genAdd(upTo) {
    if (!GEN) return;
    while (gen.n < upTo) {
      gen.n++;
      genBatch(gen.n).forEach(function (q) { if (!seenIds[q._lid]) { seenIds[q._lid] = 1; if (window.MADINA_BEGRIFFE) window.MADINA_BEGRIFFE.question(q); ALL_IRAB.push(q); QS.push(q); } });
    }
  }
  function genLoaded() {
    var have = 0;
    ALL_IRAB.forEach(function (q) { if (q.lesson === "gen") have++; });
    return have / GEN_SIZE;
  }
  /* catch up with batches unlocked on another device (they show up in the synced progress) */
  function genSync() {
    if (!GEN) return;
    var n = gen.n;
    while (n < 200 && genTouched(n + 1)) n++;
    if (n > gen.n || genLoaded() < gen.n) { var want = Math.max(n, gen.n); gen.n = genLoaded(); genAdd(want); saveGen(); }
  }
  function genCheck() {
    if (!GEN) return;
    var all = ALL_IRAB.every(function (q) { return L.levelOf(q._lid) === 2; });
    if (!all) { if (gen.doneAt) { gen.doneAt = 0; saveGen(); } return; }
    if (!gen.doneAt) { gen.doneAt = Date.now(); saveGen(); }
    if (Date.now() - gen.doneAt >= GEN_WAIT) { genAdd(gen.n + 1); gen.doneAt = 0; gen.fresh = GEN_SIZE; saveGen(); }
  }
  function genNote() {
    if (!GEN) return "";
    if (gen.fresh) return '<p class="ar-gen-note is-new">✦ ' + T("{n} neue Sätze sind da – sie stehen im Iʿrāb-Training ganz vorne.", { n: gen.fresh }) + "</p>";
    if (!gen.doneAt) return gen.n ? '<p class="ar-gen-note">' + T("Darunter {n} neue Sätze, die nach dem Meistern freigeschaltet wurden.", { n: gen.n * GEN_SIZE }) + "</p>" : "";
    var left = Math.max(0, GEN_WAIT - (Date.now() - gen.doneAt)), h = Math.ceil(left / 36e5);
    return '<p class="ar-gen-note is-done">' + (h <= 1 ? T("Mā schāʾ Allāh – alle Sätze sitzen! Neue Sätze kommen in weniger als einer Stunde.") : T("Mā schāʾ Allāh – alle Sätze sitzen! Neue Sätze kommen in {n} Stunden.", { n: h })) + "</p>";
  }
  genSync();

  /* ---------- progress (shared store of learn.js) ---------- */
  function lv(q) { return L.levelOf(q._lid); }
  function stats(list) {
    var s = { total: list.length, learned: 0, almost: 0, wrong: 0, fresh: 0 };
    list.forEach(function (q) {
      var l = lv(q);
      if (l === 2) s.learned++; else if (l === 1) s.almost++; else if (l === -1) s.wrong++; else s.fresh++;
    });
    s.pct = s.total ? Math.floor(s.learned / s.total * 100) : 0;
    if (s.total && s.learned === s.total) s.pct = 100;
    return s;
  }
  function roundFor(list, size) {
    var wrong = [], almost = [], fresh = [], learned = [];
    list.forEach(function (q) { var l = lv(q); (l === -1 ? wrong : l === 1 ? almost : l === 2 ? learned : fresh).push(q); });
    var pick = APP.shuffle(wrong).concat(APP.shuffle(almost), fresh).slice(0, size || ROUND);
    return pick.length ? { qs: APP.shuffle(pick), review: false } : { qs: APP.shuffle(learned).slice(0, size || ROUND), review: true };
  }

  /* ---------- state ---------- */
  var state = { tab: "lektionen", lesson: null, filter: "", wazn: "", book: 1, voc: "madina" };
  try {
    var saved = JSON.parse(localStorage.getItem("fiqh:arabic") || "null");
    if (saved && saved.tab) state.tab = saved.tab;
    if (saved && saved.book === 2 && BOOKS[2].length) state.book = 2;
    if (saved && saved.voc === "juz" && window.JUZ_AMMA) state.voc = "juz";
    /* the open lesson survives a reload (e.g. switching the language) */
    if (saved && saved.lesson && BY_ID[saved.lesson] && bookOf(BY_ID[saved.lesson]) === state.book) state.lesson = saved.lesson;
  } catch (e) {}
  function remember() { try { localStorage.setItem("fiqh:arabic", JSON.stringify({ tab: state.tab, book: state.book, lesson: state.lesson, voc: state.voc })); } catch (e) {} }
  function lessons() { return BOOKS[state.book]; }
  function bookQs() { return QS.filter(function (q) { return qBook(q) === state.book; }); }
  function irabList() { return state.book === 2 ? IRAB2 : ALL_IRAB; }
  function gateLessons() { return BOOKS[1].slice(-BOOK2_GATE); }
  /* Once earned, book 2 stays open: a later mistake in book 1 does not lock it again. Progress in
     book 2 (synced with the account) counts as proof, so it also opens on a new device. */
  var b2Earned = false;
  try { b2Earned = localStorage.getItem("fiqh:book2") === "1"; } catch (e) {}
  function book2Open() {
    if (b2Earned) return true;
    var ok = gateLessons().every(function (l) { return stats(lessonQs(l.id)).pct === 100; }) ||
      QS.some(function (q) { return qBook(q) === 2 && lv(q) !== 0; });
    if (ok) { b2Earned = true; try { localStorage.setItem("fiqh:book2", "1"); } catch (e) {} }
    return ok;
  }
  function locked() { return state.book === 2 && !book2Open(); }
  var lastRound = null;

  /* from: where list comes from, so a round can be set up again after the language switch */
  function start(list, label, info, size, from) {
    var r = roundFor(list, size);
    if (!r.qs.length) return;
    APP.startQuiz(roundPreset(list, r.qs, r.review, label, info, size, from, stats(list)));
  }
  function listFrom(from, info) {
    if (info && info.lesson && SETS[info.lesson] && info.complete) return completeQs(info.lesson, true);
    if (info && info.lesson && SETS[info.lesson] && info.rule !== undefined) return ruleQs(info.lesson, info.rule);
    if (info && info.lesson && SETS[info.lesson]) return info.part ? partQs(info.lesson, info.part) : lessonSel(info.lesson);
    if (from === "vocab") return bookQs().filter(function (q) { return /^ar-[vdp]-/.test(q._lid); });
    if (from === "irab2") return IRAB2;
    if (from === "irab") return ALL_IRAB;
    if (from === "satz") return satzQs();
    if (from === "juz") return JUZ_QS;
    if (/^juz:\d+$/.test(from || "")) return JUZ_BY[+from.slice(4)] || null;
    if (from === "zahlen") return zahlenQs().filter(function (q) { return bookOf(BY_ID[q.lesson]) === state.book; });
    return null;
  }
  function roundPreset(list, qs, review, label, info, size, from, before) {
    var correct = 0;
    /* a lesson round that touches a rule brings all open exercises of that rule, one after another */
    if (!resuming && info && info.lesson && !info.complete) {
      var have = {}, rulesIn = {};
      qs.forEach(function (q) { have[q._lid] = 1; if (q._rule !== undefined) rulesIn[q.lesson + "|" + q._rule] = 1; });
      qs = qs.slice();
      list.forEach(function (q) {
        if (q._rule !== undefined && rulesIn[q.lesson + "|" + q._rule] && !have[q._lid] && lv(q) !== 2) { qs.push(q); have[q._lid] = 1; }
      });
    }
    /* sorted and explained only when working through a lesson – the Quiz, trainers and the Fehlerordner stay mixed */
    var inLesson = !!(info && info.lesson);
    if (inLesson) qs = ruleOrder(qs);
    /* where each rule comes first in this round, and whether it is still new to the learner */
    var introAt = {}, fresh = {}, inRound = {};
    qs.forEach(function (q, i) {
      if (q._rule === undefined) return;
      var k = q.lesson + "|" + q._rule;
      if (introAt[k] === undefined) introAt[k] = i;
      inRound[k] = (inRound[k] || 0) + 1;
    });
    Object.keys(introAt).forEach(function (k) { fresh[k] = !rulesSeen[k]; });
    return {
      learn: true,
      questions: qs,
      introDone: function (q) { if (q._rule !== undefined) ruleSeen(q); },
      intro: function (q, i) {
        if (!inLesson || q._rule === undefined || !BY_ID[q.lesson]) return null;
        var k = q.lesson + "|" + q._rule, l = BY_ID[q.lesson];
        return { title: ruleTitle(l, q._rule), html: rich(l.grammar[q._rule]), first: introAt[k] === i, fresh: !!fresh[k], always: !!(info && info.rule !== undefined), n: inRound[k] || 1 };
      },
      label: review ? label + " " + T("(Wiederholung)") : label,
      resume: { kind: "ar-round", args: { review: review, info: info, size: size, from: from, before: before } },
      onAnswer: function (q, ok) { if (ok) correct++; return L.recordId(q._lid, ok); },
      onFinish: function (p) {
        lastRound = { label: label, info: info, answered: p.answered, correct: p.correct, before: before, after: stats(list), list: list, size: size, wrong: p.wrong || [] };
        L.sync();
      },
      /* no stop after ten questions (lessons, rules, Vokabeltrainer, Iʿrāb, Zahlen, ganzer Satz …): the next round
         follows until everything is learned or „Pause“ is pressed. A review round (all learned) and
         „Lektion komplett“ (already everything at once) end as before. */
      next: !review && !(info && info.complete) ? function (p) {
        var after = stats(list);
        if (after.pct === 100) return null;
        var n = (info && info.round || 1) + 1, base = label.replace(/ · Runde \d+.*$/, "").replace(/ · Round \d+.*$/, "");
        var nextInfo = {}; Object.keys(info || {}).forEach(function (k) { nextInfo[k] = info[k]; }); nextInfo.round = n;
        var nextLabel = base + " · " + T("Runde {n}", { n: n }) + " (" + T("{n} % gelernt", { n: after.pct }) + ")";
        if (info && info.satz) return satzPreset(nextLabel, nextInfo, before);
        var r = info && info.mixed ? sortedRound(partsOn.map(function (x) { return partQs(info.lesson, x); }).filter(function (g) { return g.length; }), ROUND) : roundFor(list, size);
        if (!r.qs.length || r.review) return null;
        return roundPreset(list, r.qs, false, nextLabel, nextInfo, size, from, before);
      } : null,
      onLeave: function () {
        APP.showView("arabisch");
        var l = info && info.lesson && BY_ID[info.lesson];
        if (l && !info.part && partsOn.indexOf("trans") !== -1 && transItems(l).length) {
          state.tab = "lektionen"; state.lesson = l.id; remember();
          startTrans(l, !!info.complete);
          return;
        }
        render(); window.scrollTo(0, 0);
      }
    };
  }
  var resuming = false;
  APP.onResume("ar-round", function (a, qs) {
    var info = a.info || {}, l = info.lesson && BY_ID[info.lesson];
    var label = l && info.rule !== undefined ? ruleTitle(l, info.rule) : l && info.complete ? (bookOf(l) === 2 ? T("Buch 2") + " · " : "") + T("Lektion") + " " + l.n + " · " + T("komplett") : l ? lessonLabel(l, info.part) : a.from === "vocab" ? T("Vokabeltrainer") : a.from === "satz" ? T("Ganzen Satz bestimmen") : a.from === "zahlen" ? T("Zahlen") : a.from ? T("Iʿrāb-Training") : T("Neue Iʿrāb-Sätze");
    resuming = true;
    try { return roundPreset(listFrom(a.from, info) || qs, qs, a.review, label, info, a.size, a.from, a.before); } finally { resuming = false; }
  });
  function lessonLabel(l, part) {
    var names = { vocab: T("Vokabeln"), gram: T("Grammatik"), irab: "Iʿrāb", trans: T("Übersetzen"), zahlen: T("Zahlen") };
    if (!part && !allPartsOn()) return (bookOf(l) === 2 ? T("Buch 2") + " · " : "") + T("Lektion") + " " + l.n + " · " + partsOn.map(function (p) { return T(PARTS.filter(function (x) { return x[0] === p; })[0][1]); }).join(", ");
    return (bookOf(l) === 2 ? T("Buch 2") + " · " : "") + T("Lektion") + " " + l.n + (part ? " · " + names[part] : "");
  }
  /* „Lektion komplett durcharbeiten“: every question of the lesson in one go – Vokabeln, Grammatik, Iʿrāb,
     the model sentences word by word, Übersetzen – in this order, not in rounds of ROUND */
  /* only the parts chosen under „In den Lektionen üben“; the model sentences word by word belong to Iʿrāb */
  function completeQs(id, ordered) {
    var s = SETS[id], on = function (p) { return partsOn.indexOf(p) !== -1; }, mix = ordered ? function (x) { return x; } : function (x) { return APP.shuffle(x.slice()); };
    var satz = SATZ.filter(function (q) { return q.lesson === id; });
    return (on("vocab") ? mix(s.vocab) : []).concat(on("gram") ? mix(s.gram) : [], on("irab") ? mix(s.irab).concat(satz) : [], on("zahlen") ? mix(zahlenQs(id)) : [], on("trans") ? mix(transQs(id)) : []);
  }
  function partNames() { return partsOn.map(function (p) { return T(PARTS.filter(function (x) { return x[0] === p; })[0][1]); }).join(", "); }
  function startComplete(id) {
    var l = BY_ID[id];
    if (!l || (bookOf(l) === 2 && !book2Open())) return;
    var qs = completeQs(id);
    if (!qs.length) return;
    var label = (bookOf(l) === 2 ? T("Buch 2") + " · " : "") + T("Lektion") + " " + l.n + " · " + T("komplett") + (allPartsOn() && partsOn.indexOf("trans") === -1 ? "" : " (" + partNames() + ")");
    APP.startQuiz(roundPreset(qs, qs, false, label, { lesson: id, complete: true }, qs.length, "complete", stats(qs)));
  }
  /* a round over several parts: first two of each part (the open ones before the learned), then the rest
     in turn – a review round when everything is learned draws from every part as well */
  function mixedRound(groups, size) {
    var byRule = function (a, b) { return (a._rule === undefined ? -1 : a._rule) - (b._rule === undefined ? -1 : b._rule); };
    var open = groups.map(function (g) { var r = roundFor(g, g.length); return r.review ? [] : r.qs.slice().sort(byRule); });
    var review = open.every(function (g) { return !g.length; });
    var pools = review ? groups.map(function (g) { return APP.shuffle(g.slice()); }) : open, out = [];
    while (out.length < size && pools.some(function (p) { return p.length; }))
      pools.forEach(function (p) { if (out.length < size && p.length) out.push(p.shift()); });
    return { qs: APP.shuffle(out), review: review };
  }
  /* working through a lesson: not mixed, but sorted by kind – the open vocabulary first, then the grammar
     rule by rule, then Iʿrāb (in the order of „In den Lektionen üben“) */
  function sortedRound(groups, size) {
    var out = [];
    groups.forEach(function (g) {
      if (out.length >= size) return;
      var r = roundFor(g, g.length);
      if (r.review) return;
      var open = r.qs.slice();
      if (open.some(function (q) { return q._rule !== undefined; })) open.sort(function (a, b) { return (a._rule === undefined ? 999 : a._rule) - (b._rule === undefined ? 999 : b._rule); });
      open.slice(0, size - out.length).forEach(function (q) { out.push(q); });
    });
    return out.length ? { qs: out, review: false } : mixedRound(groups, size);
  }
  function startLesson(id, part) {
    var l = BY_ID[id];
    if (bookOf(l) === 2 && !book2Open()) return;
    if (part) { start(partQs(id, part), lessonLabel(l, part), { lesson: id, part: part }); return; }
    var groups = partsOn.map(function (p) { return partQs(id, p); }).filter(function (g) { return g.length; });
    var list = lessonSel(id), r = sortedRound(groups, ROUND);
    if (!r.qs.length) return;
    APP.startQuiz(roundPreset(list, r.qs, r.review, lessonLabel(l), { lesson: id, mixed: true }, undefined, "", stats(list)));
  }
  /* one rule of a lesson: its explanation, then its exercises */
  function startRule(id, i) {
    var l = BY_ID[id];
    if (!l || (bookOf(l) === 2 && !book2Open())) return;
    start(ruleQs(id, i), ruleTitle(l, i), { lesson: id, part: "gram", rule: i });
  }
  function nextLesson() {
    var ls = lessons();
    for (var i = 0; i < ls.length; i++) if (stats(lessonSel(ls[i].id)).pct < 100) return ls[i];
    return null;
  }

  /* ---------- rendering ---------- */
  function bar(s) {
    function seg(n, cls) { return n ? '<span class="lb-' + cls + '" style="width:' + (n / s.total * 100) + '%"></span>' : ""; }
    return '<span class="lbar" role="img" aria-label="' + T("{n} von {m} gelernt", { n: s.learned, m: s.total }) + '">' + seg(s.learned, "ok") + seg(s.almost, "mid") + seg(s.wrong, "bad") + "</span>";
  }
  function ring(pct) {
    var r = 52, c = 2 * Math.PI * r;
    return '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="' + r + '" class="ring-bg"/>' +
      '<circle cx="60" cy="60" r="' + r + '" class="ring-fg" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - pct / 100)).toFixed(1) + '"/></svg>' +
      '<span class="ring-num"><b>' + pct + "</b><small>%</small></span>";
  }

  function render() {
    remember();
    var qs = bookQs(), all = stats(qs), irab = stats(irabList()), ls = lessons(), lock = locked();
    $("#ar-ring").innerHTML = ring(all.pct);
    var done = ls.filter(function (l) { return stats(lessonSel(l.id)).pct === 100; }).length;
    $("#ar-stats").innerHTML =
      "<span>" + T("<b>{n}</b> von {m} Lektionen bei 100 %", { n: done, m: ls.length }) + "</span>" +
      "<span>" + T("<b>{n}</b> Vokabelfragen gelernt", { n: stats(qs.filter(function (q) { return q._lid.indexOf("ar-g-") && q._lid.indexOf("ar-i-"); })).learned }) + "</span>" +
      "<span><b>" + irab.pct + " %</b> Iʿrāb</span>";
    renderBooks();
    var nl = lock ? null : nextLesson(), go = $("#ar-next");
    go.hidden = !nl;
    if (nl) go.textContent = (all.learned ? T("Weiter: Lektion {n}", { n: nl.n }) : T("Loslegen: Lektion {n}", { n: nl.n }));
    var open = all.wrong + all.almost, mis = $("#ar-mistakes");
    mis.hidden = !open || lock;
    mis.textContent = T("Fehler wiederholen ({n})", { n: open });
    $all(".ar-tab").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-ar-tab") === state.tab ? "true" : "false"); });
    renderRound();
    var body = $("#ar-body");
    if (state.tab === "sarf" && S) { body.innerHTML = S.pane(); S.wire(body, render); return; }
    if (state.tab === "sprechen" && window.FIQH_TALK) { body.innerHTML = window.FIQH_TALK.pane(); window.FIQH_TALK.wire(body, render); return; }
    if (state.tab === "nachschlagen" && window.FIQH_LOOKUP) { body.innerHTML = window.FIQH_LOOKUP.pane(); window.FIQH_LOOKUP.wire(body); return; }
    if (lock && !juzOn()) { body.innerHTML = lockPane(); wire(body); return; }
    if (state.tab === "vokabeln") body.innerHTML = vocabPane();
    else if (state.tab === "irab") body.innerHTML = irabPane();
    else if (state.tr && state.tr.id === state.lesson) body.innerHTML = trRunPane(BY_ID[state.lesson]);
    else body.innerHTML = state.lesson ? lessonPane(BY_ID[state.lesson]) : listPane();
    wire(body);
  }

  function renderRound() {
    var box = $("#ar-round");
    if (!lastRound) { box.hidden = true; return; }
    var r = lastRound, mastered = r.after.pct === 100 && r.before.pct < 100;
    box.hidden = false;
    box.className = "panel learn-round" + (mastered ? " is-mastered" : "");
    var gain = r.after.learned - r.before.learned;
    box.innerHTML = (mastered ? '<p class="lr-badge">' + T("✓ Gemeistert") + "</p><h3>" + T("Mā schāʾ Allāh – „{t}“ sitzt zu 100 %!", { t: esc(r.label) }) + "</h3>"
      : "<h3>" + T("Runde geschafft: {n} von {m} richtig", { n: r.correct, m: r.answered }) + "</h3>") +
      "<p>" + esc(r.label) + ": <b>" + r.before.pct + " % → " + r.after.pct + " %</b>" +
      (gain > 0 ? " · " + T(gain === 1 ? "{n} Frage neu gelernt" : "{n} Fragen neu gelernt", { n: gain }) : "") + "</p>" +
      '<div class="lr-actions">' + (r.after.pct < 100 ? '<button type="button" class="btn btn-primary" data-ar-again>' + (r.info && r.info.complete ? T("Nochmal komplett") : T("Nächste Runde")) + "</button>" : "") +
      (r.wrong.length && window.FIQH_MISTAKES ? '<button type="button" class="btn" data-ar-wrong>' + T("Fehler dieser Runde wiederholen ({n})", { n: r.wrong.length }) + "</button>" : "") +
      '<button type="button" class="linkish" data-ar-close>' + T("Schließen") + "</button></div>" +
      (r.models ? '<details class="lr-models"><summary>' + T("Die ganze Analyse der Sätze") + "</summary>" + r.models.map(modelHtml).join("") + "</details>" : "");
    var again = $("[data-ar-again]", box);
    if (again) again.addEventListener("click", function () {
      if (r.info && r.info.satz) startSatz();
      else if (r.info && r.info.complete) startComplete(r.info.lesson);
      else if (r.info && r.info.mixed) startLesson(r.info.lesson);
      else start(r.list, r.label, r.info, r.size);
    });
    var wrongBtn = $("[data-ar-wrong]", box);
    if (wrongBtn) wrongBtn.addEventListener("click", function () { window.FIQH_MISTAKES.practice(r.wrong, T("Fehler dieser Runde"), "arabisch"); });
    $("[data-ar-close]", box).addEventListener("click", function () { lastRound = null; renderRound(); });
  }

  function zahlenCard() {
    var list = listFrom("zahlen"), s = stats(list);
    if (!list.length) return "";
    var ls = []; list.forEach(function (q) { var n = BY_ID[q.lesson].n; if (ls.indexOf(n) === -1) ls.push(n); });
    return '<div class="panel ar-zahlen"><div><p class="eyebrow">' + T("Zahlen") + " · الْأَعْدَادُ</p><h3>" + T("Die Zahlen dieses Buches üben") + "</h3>" +
      "<p>" + T("{n} Aufgaben aus den Lektionen {l}: Zahl und Gezähltes, Geschlecht, Fall, Ordnungszahlen.", { n: list.length, l: ls.join(", ") }) + "</p></div>" +
      '<button type="button" class="btn btn-primary" data-ar-zahlen>' + T("Zahlen üben") + " · " + s.pct + " %</button></div>";
  }
  function listPane() {
    return partsHtml() + zahlenCard() + '<ol class="ar-lessons">' + lessons().map(function (l) {
      var s = stats(lessonSel(l.id)), st = s.pct === 100 ? "done" : s.learned + s.almost + s.wrong ? "busy" : "new";
      return '<li class="lt lt-' + st + '"><button type="button" class="ar-lesson" data-ar-lesson="' + l.id + '">' +
        '<span class="ar-num">' + esc(l.n) + "</span>" +
        '<span class="lt-main"><span class="lt-title"><strong>' + esc(l.title) + "</strong>" + ar(l.ar, "lt-ar") + "</span>" + bar(s) +
        '<small class="lt-meta">' + T("{n} Vokabeln · {m} Übungen", { n: l.vocab.length, m: SETS[l.id].gram.length + SETS[l.id].irab.length }) +
        (s.learned ? " · " + T("{n} % gelernt", { n: s.pct }) : "") + "</small></span>" +
        '<span class="lt-pct">' + (st === "done" ? "✓" : s.pct + " %") + "</span></button></li>";
    }).join("") + "</ol>";
  }

  function partBtn(id, part, label) {
    var s = stats(partQs(id, part));
    if (!s.total) return "";
    return '<button type="button" class="ar-part' + (s.pct === 100 ? " is-done" : "") + '" data-ar-learn="' + id + '" data-part="' + part + '">' +
      "<strong>" + label + "</strong>" + bar(s) + "<small>" + (s.pct === 100 ? T("✓ gelernt") : T("{n} von {m} gelernt", { n: s.learned, m: s.total })) + "</small></button>";
  }
  function transBtn(l) {
    var items = transItems(l);
    if (!items.length) return "";
    var s = { total: items.length, learned: 0, almost: 0, wrong: 0 };
    items.forEach(function (x) { var v = L.levelOf(x.id); if (v === 2) s.learned++; else if (v === -1) s.wrong++; });
    var done = s.learned === s.total;
    return '<button type="button" class="ar-part' + (done ? " is-done" : "") + '" data-ar-gotrans>' +
      "<strong>" + T("Übersetzen") + "</strong>" + bar(s) + "<small>" + (done ? T("✓ alles übersetzt") : T("{n} von {m} richtig", { n: s.learned, m: s.total })) + "</small></button>";
  }
  function modelHtml(m) {
    return '<figure class="ar-model"><p class="ar-sentence" lang="ar" dir="rtl">' + esc(m.s) + "</p><figcaption>" + esc(m.de) + "</figcaption>" +
      '<div class="ar-table-wrap"><table class="ar-table ar-irab-table"><thead><tr><th>' + T("Wort") + "</th><th>Iʿrāb</th><th>" + T("Erklärung") + "</th></tr></thead><tbody>" +
      m.words.map(function (w) {
        return "<tr><td>" + ar(w[0], "ar-word") + "</td><td>" + ar(w[1], "ar-irab") + "</td><td>" + esc(w[2]) + "</td></tr>";
      }).join("") + "</tbody></table></div></figure>";
  }
  /* ---------- Übersetzen (Arabisch → Deutsch) ----------
     From Book 1, lesson 12 on and in all of Book 2: a short text of the lesson (arabisch/texte.js)
     and the lesson's example sentences. One writes one's own translation, shows the solution and
     it is checked (arabisch/pruefen.js) or self-rated. The card „Übersetzen“ in the lesson starts a run that
     asks the items one after another (progress ids ar-t-…, synced like the rest of the Lernstand). */
  var TEXTE = window.MADINA_TEXTE || {}, TRANS_FROM = BY_ID.m12 ? LESSONS.indexOf(BY_ID.m12) : 0;
  function transItems(l) {
    if (bookOf(l) === 1 && LESSONS.indexOf(l) < TRANS_FROM) return [];
    var out = [], t = TEXTE[l.id];
    /* the lesson text is one small story; it is asked sentence by sentence, in its order, and the sentences
       before stay visible as context – so every task has the length of one sentence */
    if (t) t.s.forEach(function (p, k) {
      out.push({ id: "ar-t-" + hash(l.id + "|text|" + k + "|" + p[0]), title: t.t, k: k, n: t.s.length, before: t.s.slice(0, k), s: [p] });
    });
    l.examples.forEach(function (e) { out.push({ id: "ar-t-" + hash(l.id + "|" + e[0]), s: [e] }); });
    return out;
  }
  function trItemHtml(x, i, items) {
    var lv = L.levelOf(x.id), mark = lv === 2 ? '<span class="tr-mark ok">✓</span>' : lv === -1 ? '<span class="tr-mark again">↺</span>' : "";
    var textN = items.filter(function (y) { return y.title; }).length;
    return '<div class="tr-item" data-tr="' + i + '">' + '<p class="tr-title">' + mark + (x.title ? T("Text") + ": " + esc(x.title) + " · " + T("Satz {n} von {m}", { n: x.k + 1, m: x.n }) : T("Satz {n}", { n: i - textN + 1 })) + "</p>" +
      (x.before && x.before.length ? '<div class="tr-ctx" lang="ar" dir="rtl">' + x.before.map(function (p) { return esc(p[0]); }).join(" ") + "</div>" : "") +
      '<p class="tr-ar" lang="ar" dir="rtl">' + x.s.map(function (p) { return esc(p[0]); }).join(" ") + "</p>" +
      '<textarea class="tr-in" rows="2" placeholder="' + esc(T("Deine Übersetzung …")) + '"></textarea>' +
      '<div class="tr-btns"><button type="button" class="btn btn-primary" data-tr-check>' + T("Prüfen") + '</button>' +
      '<button type="button" class="btn" data-tr-show>' + T("Lösung zeigen") + "</button></div>" +
      '<p class="tr-res" hidden></p>' +
      '<div class="tr-sol" hidden><ol>' + x.s.map(function (p) { return "<li>" + ar(p[0], "tr-sar") + '<span class="tr-de">' + esc(p[1]) + "</span></li>"; }).join("") + "</ol>" +
      '<div class="tr-rate"><button type="button" class="btn btn-primary" data-tr-ok>' + T("✓ Richtig übersetzt") + '</button><button type="button" class="btn" data-tr-again>' + T("Noch üben") + "</button></div></div>" +
      '<div class="tr-next" hidden><button type="button" class="btn btn-primary" data-tr-next></button></div></div>';
  }
  /* One run: the open items (or all, when everything is learned), asked one after another. */
  function startTrans(l, all) {
    var items = transItems(l), q = [];
    items.forEach(function (x, i) { if (all || L.levelOf(x.id) !== 2) q.push(i); });
    if (!q.length) items.forEach(function (x, i) { q.push(i); });
    state.tr = { id: l.id, q: q, pos: 0, ok: {} };
    render(); scrollToPane();
  }
  function trRunPane(l) {
    var r = state.tr, items = transItems(l), n = r.q.length;
    var head = '<button type="button" class="linkish ar-back" data-tr-exit>← ' + T("Zur Lektion") + "</button>" +
      '<header class="ar-lesson-head"><p class="eyebrow">' + T("Übersetzen") + " · " + (bookOf(l) === 2 ? T("Buch 2") + " · " : "") + T("Lektion") + " " + esc(l.n) + "</p><h2>" + esc(l.title) + "</h2></header>";
    if (r.pos >= n) {
      var right = r.q.filter(function (i) { return r.ok[i]; }).length, open = items.filter(function (x) { return L.levelOf(x.id) !== 2; }).length;
      return '<div class="ar-lesson-view tr-run">' + head + '<div class="panel tr-end"><h3>' + T("Runde geschafft: {n} von {m} richtig", { n: right, m: n }) + "</h3>" +
        "<p>" + (open ? T("Noch offen in dieser Lektion: {n}", { n: open }) : T("✓ alles übersetzt")) + "</p>" +
        '<div class="tr-btns">' + (open ? '<button type="button" class="btn btn-primary" data-tr-restart>' + T("Offene üben ({n})", { n: open }) + "</button>" : "") +
        '<button type="button" class="btn' + (open ? "" : " btn-primary") + '" data-tr-all>' + T("Alle nochmal") + "</button>" +
        '<button type="button" class="btn" data-tr-exit>' + T("Zur Lektion") + "</button></div></div></div>";
    }
    var s = { total: n, learned: r.pos, almost: 0, wrong: 0 };
    return '<div class="ar-lesson-view tr-run">' + head +
      '<div class="tr-prog"><span>' + T("Aufgabe {n} von {m}", { n: r.pos + 1, m: n }) + "</span>" + bar(s) + "</div>" +
      '<p class="tr-hint">' + T("Übersetze ins Deutsche und lass deine Übersetzung prüfen.") + "</p>" +
      trItemHtml(items[r.q[r.pos]], r.q[r.pos], items) + "</div>";
  }
  function wireTrans(body) {
    var go = $("[data-ar-gotrans]", body);
    if (go) go.addEventListener("click", function () { startTrans(BY_ID[state.lesson]); });
    var r = state.tr;
    if (!r || !$(".tr-run", body)) return;
    var l = BY_ID[r.id], items = transItems(l);
    $all("[data-tr-exit]", body).forEach(function (b) { b.addEventListener("click", function () { state.tr = null; render(); scrollToPane(); }); });
    var rs = $("[data-tr-restart]", body), ra = $("[data-tr-all]", body);
    if (rs) rs.addEventListener("click", function () { startTrans(l); });
    if (ra) ra.addEventListener("click", function () { startTrans(l, true); });
    var it = $(".tr-item", body);
    if (!it) return;
    var idx = +it.getAttribute("data-tr"), x = items[idx], inp = $(".tr-in", it), nextBtn = $("[data-tr-next]", it);
    nextBtn.textContent = r.pos + 1 < r.q.length ? T("Weiter") + " →" : T("Auswertung");
    try { inp.focus({ preventScroll: true }); } catch (e) {}
    function save(ok) {
      r.ok[idx] = ok;
      L.recordId(x.id, ok);
      if (L.sync) L.sync();
      var t = $(".tr-title", it), old = $(".tr-mark", t);
      if (old) old.remove();
      t.insertAdjacentHTML("afterbegin", ok ? '<span class="tr-mark ok">✓</span>' : '<span class="tr-mark again">↺</span>');
    }
    function finish() { $(".tr-btns", it).hidden = true; $(".tr-next", it).hidden = false; }
    function solution(res) {
      if (res) $(".tr-sol ol", it).innerHTML = x.s.map(function (p, j) {
        return "<li>" + ar(p[0], "tr-sar") + '<span class="tr-de">' + res.parts[j].map(function (g) {
          return g.k ? '<mark class="' + (g.k === 1 ? "tr-hit" : "tr-miss") + '">' + esc(g.t) + "</mark>" : esc(g.t);
        }).join("") + "</span></li>";
      }).join("");
      $(".tr-sol", it).hidden = false;
    }
    $("[data-tr-show]", it).addEventListener("click", function () { solution(); $(".tr-btns", it).hidden = true; });
    $("[data-tr-check]", it).addEventListener("click", function () {
      var txt = inp.value.trim(), out = $(".tr-res", it);
      out.hidden = false;
      if (!txt) { out.className = "tr-res"; out.textContent = T("Schreib zuerst deine Übersetzung."); return; }
      var res = window.TR_CHECK(txt, x.s), miss = [];
      res.parts.forEach(function (ps) { ps.forEach(function (g) { if (g.k === 2 && miss.indexOf(g.t) < 0) miss.push(g.t); }); });
      out.className = "tr-res " + (res.verdict === "ok" ? "ok" : res.verdict === "close" ? "close" : "no");
      out.textContent = res.verdict === "ok" ? T("✓ Richtig! {h} von {n} Kernwörtern getroffen.", { h: res.hit, n: res.total })
        : (res.verdict === "close" ? (res.hit === res.total ? T("Fast – alle {n} Kernwörter sind da, aber etwas stimmt nicht.", { n: res.total }) : T("Fast – {h} von {n} Kernwörtern getroffen.", { h: res.hit, n: res.total })) : T("Noch nicht – nur {h} von {n} Kernwörtern getroffen.", { h: res.hit, n: res.total })) +
          (miss.length ? " " + T("Es fehlt: {w}", { w: miss.slice(0, 6).join(", ") }) : "") +
          (res.neg ? " " + T("Achte auf die Verneinung (nicht / kein).") : "") +
          (res.num ? " " + T("Achte auf die Zahl – sie stimmt nicht mit dem Satz überein.") : "") +
          (res.extra && res.extra.length && (res.num || res.extra.length >= 2) ? " " + T("Nicht im Satz: {w}", { w: res.extra.slice(0, 5).join(", ") }) : "");
      inp.readOnly = true;
      save(res.verdict === "ok");
      solution(res);
      var ok = $("[data-tr-ok]", it);
      $("[data-tr-again]", it).hidden = true;
      ok.hidden = res.verdict === "ok";
      ok.textContent = T("Meine Übersetzung stimmt auch");
      ok.classList.remove("btn-primary");
      finish();
    });
    $("[data-tr-ok]", it).addEventListener("click", function () { save(true); $(".tr-rate", it).hidden = true; finish(); });
    $("[data-tr-again]", it).addEventListener("click", function () { save(false); $(".tr-rate", it).hidden = true; finish(); });
    nextBtn.addEventListener("click", function () { r.pos++; render(); scrollToPane(); });
  }
  function lessonPane(l) {
    var s = stats(lessonSel(l.id)), ls = BOOKS[bookOf(l)], idx = ls.indexOf(l);
    var prev = ls[idx - 1], next = ls[idx + 1];
    return '<div class="ar-lesson-view">' +
      '<button type="button" class="linkish ar-back" data-ar-back>← ' + T("Alle Lektionen") + "</button>" +
      '<header class="ar-lesson-head"><p class="eyebrow">' + (bookOf(l) === 2 ? T("Buch 2") + " · " : "") + T("Lektion") + " " + esc(l.n) + "</p>" + '<h2>' + esc(l.title) + "</h2>" + ar(l.ar, "ar-title") + "</header>" +
      partsHtml() +
      '<div class="ar-parts">' + partBtn(l.id, "vocab", T("Vokabeln")) + partBtn(l.id, "gram", T("Grammatik")) + partBtn(l.id, "irab", "Iʿrāb") + partBtn(l.id, "zahlen", T("Zahlen")) + transBtn(l) + "</div>" +
      '<button type="button" class="btn btn-primary" data-ar-learn="' + l.id + '">' + (allPartsOn() ? (s.pct === 100 ? T("✓ Ganze Lektion wiederholen") : T("Lektion in Runden lernen · {n} %", { n: s.pct }))
        : (s.pct === 100 ? T("✓ Auswahl wiederholen") : T("Lektion lernen: {p} · {n} %", { p: partsOn.map(function (p) { return T(PARTS.filter(function (x) { return x[0] === p; })[0][1]); }).join(", "), n: s.pct }))) + "</button>" +
      (function () {
        var all = completeQs(l.id, true), cs = stats(all), free = partsOn.indexOf("trans") !== -1 && transItems(l).length;
        return '<div class="ar-complete"><button type="button" class="btn" data-ar-complete="' + l.id + '">' + T("Lektion komplett durcharbeiten · {n} Fragen", { n: all.length }) + "</button>" +
          '<small>' + T("Alles am Stück aus deiner Auswahl: {p} – {n} % gelernt", { p: partNames().replace("Iʿrāb", "Iʿrāb (" + T("mit ganzen Sätzen") + ")"), n: cs.pct }) +
          (free ? " · " + T("danach freies Übersetzen") : "") + "</small></div>";
      })() +
      '<section class="ar-block"><h3>' + T("Grammatik") + "</h3>" + ('<p class="ar-rule-hint">' + T("Erst die Regel lesen, dann direkt dazu üben – in den Lektionsrunden wird jede neue Regel vor ihrer ersten Übung erklärt.") + "</p>") +
        '<ul class="ar-grammar">' + l.grammar.map(function (g, i) {
          var rq = ruleQs(l.id, i), rs = rq.length ? stats(rq) : null;
          return "<li>" + rich(g) + (rq.length ? '<button type="button" class="linkish ar-rule-go" data-ar-rule="' + l.id + "|" + i + '">' +
            (rs.pct === 100 ? T("✓ Regel wiederholen ({n})", { n: rq.length }) : T(rq.length === 1 ? "Diese Regel üben · 1 Übung" : "Diese Regel üben · {n} Übungen", { n: rq.length }) + (rs.learned ? " · " + rs.pct + " %" : "")) + " →</button>" : "") + "</li>";
        }).join("") + "</ul></section>" +
      (l.examples.length ? '<section class="ar-block"><h3>' + T("Beispiele") + "</h3>" + '<ul class="ar-examples">' + l.examples.map(function (e) {
        return "<li>" + ar(e[0], "ar-ex") + '<span class="ar-de">' + esc(e[1]) + "</span></li>";
      }).join("") + "</ul></section>" : "") +
      '<section class="ar-block"><h3>' + T("Vokabeln") + " <small>" + l.vocab.length + "</small></h3>" + vocabTable(l.vocab) + "</section>" +
      (l.model.length ? '<section class="ar-block"><h3>' + T("Iʿrāb Schritt für Schritt") + "</h3>" + l.model.filter(function (m) { return !m.plus; }).map(modelHtml).join("") +
        (l.model.some(function (m) { return m.plus; }) ? '<details class="lr-models"><summary>' + T("Weitere Sätze – länger und schwieriger") + " <small>" + l.model.filter(function (m) { return m.plus; }).length + "</small></summary>" +
          l.model.filter(function (m) { return m.plus; }).map(modelHtml).join("") + "</details>" : "") + "</section>" : "") +
      '<nav class="ar-pager">' + (prev ? '<button type="button" class="btn" data-ar-lesson="' + prev.id + '">← ' + T("Lektion") + " " + esc(prev.n) + "</button>" : "<span></span>") +
      (next ? '<button type="button" class="btn" data-ar-lesson="' + next.id + '">' + T("Lektion") + " " + esc(next.n) + " →</button>" : "") + "</nav></div>";
  }
  function vocabTable(list, withLesson) {
    return '<div class="ar-table-wrap"><table class="ar-table ar-vocab"><thead><tr><th>' + T("Arabisch") + "</th><th>" + T("Bedeutung") + "</th><th>" + T("Plural") + "</th>" + (withLesson ? "<th>" + T("Lek.") + "</th>" : "") + "</tr></thead><tbody>" +
      list.map(function (v) {
        return "<tr><td>" + ar(v[0], "ar-word") + "</td><td>" + esc(v[1]) + "</td><td>" + (v[2] ? ar(v[2], "ar-word") + (withLesson ? waznTag(v[2]) : "") : "") + "</td>" + (withLesson ? '<td class="ar-lek">' + esc(v[3]) + "</td>" : "") + "</tr>";
      }).join("") + "</tbody></table></div>";
  }
  function fold(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[ً-ٰٟ̀-ͯ]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  }
  /* WAZN-START */
  /* plural patterns (awzān al-jamʿ) for the filter of the vocabulary list.
     Each pattern is written with ف ع ل as root letters; it becomes a regular expression in which
     every root letter stands for any letter (a sukūn may be left out). Checked in this order. */
  var WAZN = [
    ["أَفْعَال", ["أَفْعَال"]], ["أَفْعِلَة", ["أَفْعِلَة"]], ["أَفْعُل", ["أَفْعُل"]], ["أَفْعِلَاء", ["أَفْعِلَاء", "أَفِعَّاء"]],
    ["مَفَاعِيل", ["مَفَاعِيل"]], ["مَفَاعِل", ["مَفَاعِل"]], ["أَفَاعِل", ["أَفَاعِل"]], ["فَوَاعِل", ["فَوَاعِل"]], ["فَعَائِل", ["فَعَائِل"]],
    ["فَعَالِيل", ["فَعَالِيل", "فَعَالِيّ"]], ["فَعَالِلَة", ["فَعَالِلَة"]], ["فَعَالِل", ["فَعَالِل"]], ["فَعَالَى", ["فَعَالَى", "فَعَالَا", "فُعَالَى"]],
    ["فُعَلَاء", ["فُعَلَاء"]], ["فُعَّال", ["فُعَّال"]], ["فُعُول", ["فُعُول"]], ["فِعَال", ["فِعَال"]], ["فِعْلَان", ["فِعْلَان"]], ["فُعْلَان", ["فُعْلَان"]],
    ["فُعَلَة", ["فُعَلَة"]], ["فَعَلَة", ["فَعَلَة"]], ["فِعَلَة", ["فِعَلَة"]], ["فِعْلَة", ["فِعْلَة"]], ["فَعْلَى", ["فَعْلَى"]], ["فَعِيل", ["فَعِيل"]],
    ["فُعُل", ["فُعُل"]], ["فُعَل", ["فُعَل"]], ["فِعَل", ["فِعَل"]], ["فُعْل", ["فُعْل"]], ["فَعَل", ["فَعَل"]]
  ];
  /* weak roots that the letter patterns cannot see */
  var WAZN_OF = { "أَيْدٍ": "أَفْعُل", "أَكُفٌّ": "أَفْعُل", "بِيضٌ": "فُعْل", "سَادَةٌ": "فَعَلَة", "قُضَاةٌ": "فُعَلَة",
    "أَيَّامٌ": "أَفْعَال", "أَسِرَّةٌ": "أَفْعِلَة", "أَئِمَّةٌ": "أَفْعِلَة", "مَخَادُّ": "مَفَاعِل", "عِصِيٌّ": "فُعُول" };
  function shaddaFirst(x) { return x.replace(/([ً-ِ])ّ/g, "ّ$1"); }   /* one order for shadda + vowel */
  var WAZN_FIX = {};
  Object.keys(WAZN_OF).forEach(function (k) { WAZN_FIX[shaddaFirst(k)] = WAZN_OF[k]; });
  var WAZN_RE = WAZN.map(function (w) {
    return [w[0], w[1].map(function (p) {
      return new RegExp("^" + shaddaFirst(p).replace(/[فعل]/g, "[\\u0621-\\u064A]").replace(/ْ/g, "\\u0652?") + "$");
    })];
  });
  function waznOf(pl) {
    var p = shaddaFirst(String(pl).split("/")[0].trim())
      .replace(/^ال([ء-ي])ّ?/, "$1");             /* article: an-nisāʾ → nisāʾ */
    if (WAZN_FIX[p]) return WAZN_FIX[p];
    if (/(ونَ|ينَ)$/.test(p)) return "un";  /* -ūna / -īna: sound masculine */
    var s = p.replace(/آ/g, "أَا")                     /* ʾā = ʾa + alif */
      .replace(/ٍ$/, "ِي")                                  /* maʿānin → maʿānī */
      .replace(/ًى$/, "َى")                            /* quran → qurā */
      .replace(/[ً-ِ]+$/, "");                                   /* case ending */
    var at = /ات$/.test(s);                                      /* ends in -āt */
    for (var i = 0; i < WAZN_RE.length; i++) {
      /* awqāt is afʿāl, but miʾāt is not fiʿāl */
      if ((!at || WAZN_RE[i][0] === WAZN[0][0]) && WAZN_RE[i][1].some(function (re) { return re.test(s); })) return WAZN_RE[i][0];
    }
    return at ? "at" : "x";                                                /* -āt: sound feminine */
  }
  /* WAZN-END */
  function waznTag(pl) {
    var k = waznOf(pl);
    return k === "x" ? "" : '<small class="ar-wazn" lang="ar" dir="rtl">' + (k === "un" ? "ـُونَ" : k === "at" ? "ـَاتٌ" : esc(k)) + "</small>";
  }
  function waznName(k) {
    return k === "un" ? T("gesunder Plural m. (ـُونَ)") : k === "at" ? T("gesunder Plural f. (ـَاتٌ)") : k === "x" ? T("andere Muster") : k;
  }
  /* Vokabeln: Madina-Buch or Dschuz ʿAmma (quran/juz-amma.js) */
  var JUZ = window.JUZ_AMMA || null;
  /* Vokabeltrainer Dschuz ʿAmma: per word „Was bedeutet …?“ (ar-jv-…) and „Wie heißt … auf Arabisch?“ (ar-jd-…).
     Wrong answers come from the same sura first, then from the neighbouring ones; words with the same
     stem or the same meaning are never offered as wrong answers. The whole Dschuz runs from sura 114 back
     to 78 (the order in which it is usually memorised), a single sura in the order of its verses. */
  var JUZ_QS = [], JUZ_BY = {};
  if (JUZ) (function () {
    function stem(x) { return String(x).replace(/[\u064B-\u0652\u0670]/g, "").replace(/[أإآ]/g, "ا").split(" ")[0].replace(/^(وَ?|فَ?|بِ?|لِ?|كَ?)?ال/, "").replace(/^[وفبلك](?=..)/, ""); }
    function sameMeaning(a, b) { return a.replace(/[()„“!?.]/g, "").trim().toLowerCase() === b.replace(/[()„“!?.]/g, "").trim().toLowerCase(); }
    var made = {};
    JUZ.forEach(function (s, si) {
      var list = JUZ_BY[s.n] = [];
      var pool = s.vocab.map(function (w) { return { s: s, w: w }; });
      JUZ.slice(Math.max(0, si - 2), si + 3).forEach(function (o) { if (o !== s) o.vocab.forEach(function (w) { pool.push({ s: o, w: w }); }); });
      s.vocab.forEach(function (w) {
        var key = w[0] + "|" + w[1];
        if (made[key]) { list.push(made[key][0], made[key][1]); return; }
        var rnd = seeded("juz|" + key), st = stem(w[0]);
        var ok = pool.filter(function (x) { return x.w !== w && stem(x.w[0]) !== st && !sameMeaning(x.w[1], w[1]) && x.w[0] !== w[0]; });
        var byMean = {}, byWord = {};
        ok.forEach(function (x) { if (!byMean[x.w[1]]) byMean[x.w[1]] = x; if (!byWord[x.w[0]]) byWord[x.w[0]] = x; });
        function pick(field, right) {      // same sura first, then the neighbours
          var own = ok.filter(function (x) { return x.s === s; }).map(function (x) { return x.w[field]; });
          var other = ok.filter(function (x) { return x.s !== s; }).map(function (x) { return x.w[field]; });
          var out = pickOthers(own, [right], 3, rnd);
          return out.concat(pickOthers(other, [right].concat(out), 3 - out.length, rnd));
        }
        var wrongDe = pick(1, w[1]), wrongAr = pick(0, w[0]);
        var tt = T("Dschuz ʿAmma") + " · " + T("Sure {n}", { n: s.n }) + " · " + s.ar;
        var src = T("Sure {n} ({s}), Vers {v}", { n: s.n, s: s.ar, v: w[2] });
        var e = w[0] + " = " + w[1] + " – " + src + (w[3] ? ". " + w[3].charAt(0).toUpperCase() + w[3].slice(1) : "");   // w[3]: the verse context (e.g. after إِذَا)
        function where(x) { return " (" + x.s.n + ":" + x.w[2] + ")"; }
        var qv = { t: "arabisch", area: "juz", tt: tt, srcText: src, c: 0, sura: s.n, _lid: "ar-jv-" + hash(key),
          q: T("Was bedeutet dieses Wort?"), ar: w[0], a: [w[1]].concat(wrongDe), e: e,
          why: [null].concat(wrongDe.map(function (m) { var x = byMean[m]; return x ? T("„{m}“ heißt {w}.", { m: m, w: x.w[0] }) + where(x) : null; })) };
        var qd = { t: "arabisch", area: "juz", tt: tt, srcText: src, c: 0, sura: s.n, _lid: "ar-jd-" + hash(key),
          q: T("Wie heißt „{w}“ auf Arabisch?", { w: w[1] }), a: [w[0]].concat(wrongAr), e: e,
          why: [null].concat(wrongAr.map(function (a) { var x = byWord[a]; return x ? a + " " + T("heißt „{m}“.", { m: x.w[1] }) + where(x) : null; })) };
        if (wrongDe.length < 3 || wrongAr.length < 3) return;
        made[key] = [qv, qd];
        list.push(qv, qd);
      });
    });
    JUZ.slice().reverse().forEach(function (s) { JUZ_BY[s.n].forEach(function (q) { if (JUZ_QS.indexOf(q) === -1) JUZ_QS.push(q); }); });
  })();
  function startJuz(n) {
    var list = n ? JUZ_BY[n] : JUZ_QS, s = n && JUZ.filter(function (x) { return x.n === n; })[0];
    if (!list || !list.length) return;
    start(list, s ? T("Dschuz ʿAmma") + " · " + T("Sure {n}", { n: n }) + " " + s.ar : T("Vokabeltrainer Dschuz ʿAmma"), { juz: n || 0 }, undefined, n ? "juz:" + n : "juz");
  }
  function juzTable(list, withSura) {
    return '<div class="ar-table-wrap"><table class="ar-table ar-vocab"><thead><tr><th>' + T("Arabisch") + "</th><th>" + T("Bedeutung") + "</th><th>" + (withSura ? T("Sure") : T("Vers")) + "</th></tr></thead><tbody>" +
      list.map(function (r) {
        return "<tr><td>" + ar(r.w[0], "ar-word") + "</td><td>" + esc(r.w[1]) + (r.w[3] ? '<small class="ar-juz-note">' + rich(r.w[3]) + "</small>" : "") + '</td><td class="ar-lek">' + (withSura ? r.s.n + ":" : "") + r.w[2] + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }
  function juzPane() {
    var all = [];
    JUZ.forEach(function (s) { s.vocab.forEach(function (w) { all.push({ s: s, w: w }); }); });
    var f = fold(state.filter.trim());
    var head = '<div class="ar-vocab-head"><form class="search" role="search" data-ar-search><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input id="ar-filter" type="search" dir="auto" autocomplete="off" aria-label="' + T("Vokabeln durchsuchen") + '" placeholder="' + T("Suchen: Morgen, فجر, 89 …") + '" value="' + esc(state.filter) + '"></form></div>';
    if (f) {
      var hit = all.filter(function (r) { return fold(r.w[0] + " " + r.w[1] + " " + r.s.ar + " " + r.s.de).indexOf(f) !== -1 || String(r.s.n) === f; });
      return '<div class="ar-vocab-pane">' + head + '<p class="ar-count">' + T("{n} von {m} Vokabeln aus Dschuz ʿAmma", { n: hit.length, m: all.length }) + "</p>" + juzTable(hit, true) + "</div>";
    }
    var js = stats(JUZ_QS);
    head += '<div class="panel ar-juz-cta"><div><p class="eyebrow">' + T("Vokabeltrainer") + " · جُزْءُ عَمَّ</p><h3>" + T("Die Wörter von Dschuz ʿAmma lernen") + "</h3>" +
      "<p>" + T("Bedeutung und Arabisch im Wechsel, von an-Nās (114) zurück bis an-Nabaʾ (78). Jede Sure kannst du auch einzeln üben.") + "</p>" + bar(js) + "</div>" +
      '<button type="button" class="btn btn-primary" data-ar-juz-train="0">' + T("Vokabeltrainer") + " · " + js.pct + " %</button></div>";
    return '<div class="ar-vocab-pane">' + head +
      '<p class="ar-count">' + T("{n} Vokabeln aus den {m} Suren von Dschuz ʿAmma (78–114), in der Reihenfolge der Verse. Die Bedeutung ist die des Wortes selbst; wo der Vers es anders wiedergibt (z. B. nach إِذَا), steht der Zusammenhang darunter.", { n: all.length, m: JUZ.length }) + "</p>" +
      JUZ.map(function (s) {
        return '<details class="ar-juz"><summary><span class="ar-juz-n">' + s.n + '</span> <span class="ar-juz-ar" lang="ar" dir="rtl">' + esc(s.ar) + "</span> " +
          '<span class="ar-juz-de">' + esc(T(s.de)) + "</span> <small>" + T("{n} Wörter", { n: s.vocab.length }) + " · " + stats(JUZ_BY[s.n]).pct + " %</small></summary>" +
          '<div class="ar-juz-go"><button type="button" class="btn btn-sm" data-ar-juz-train="' + s.n + '">' + T("Sure {n} üben", { n: s.n }) + " · " + stats(JUZ_BY[s.n]).pct + " %</button></div>" +
          juzTable(s.vocab.map(function (w) { return { s: s, w: w }; }), false) + "</details>";
      }).join("") + "</div>";
  }
  function vocabPane() {
    if (JUZ && state.voc === "juz") return juzPane();
    var rows = [];
    lessons().forEach(function (l) { l.vocab.forEach(function (v) { rows.push([v[0], v[1], v[2], l.n]); }); });
    var f = fold(state.filter.trim());
    var hit = f ? rows.filter(function (r) { return fold(r[0] + " " + r[1] + " " + (r[2] || "")).indexOf(f) !== -1; }) : rows;
    /* plural pattern: "" all words, "pl" only words with a plural, else one pattern (waznOf) */
    var groups = {}, seenPl = {};
    rows.forEach(function (r) {
      if (!r[2]) return;
      var k = waznOf(r[2]);
      (groups[k] = groups[k] || { n: 0, ex: [] }).n++;
      if (!seenPl[r[2]] && groups[k].ex.length < 2) { seenPl[r[2]] = 1; groups[k].ex.push(r[2].split("/")[0].trim()); }
    });
    if (state.wazn && state.wazn !== "pl" && !groups[state.wazn]) state.wazn = "";
    if (state.wazn) hit = hit.filter(function (r) { return r[2] && (state.wazn === "pl" || waznOf(r[2]) === state.wazn); });
    var keys = Object.keys(groups).sort(function (a, b) { return (a === "x") - (b === "x") || groups[b].n - groups[a].n; });
    var sel = '<label class="ar-wazn-sel"><span>' + T("Plural-Muster") + '</span><select id="ar-wazn">' +
      '<option value="">' + T("alle Wörter") + "</option>" +
      '<option value="pl"' + (state.wazn === "pl" ? " selected" : "") + ">" + T("nur Wörter mit Plural") + "</option>" +
      keys.map(function (k) {
        return '<option value="' + esc(k) + '"' + (state.wazn === k ? " selected" : "") + ">" + esc(waznName(k)) +
          (k === "x" ? "" : " – " + esc(groups[k].ex.join("، "))) + " (" + groups[k].n + ")</option>";
      }).join("") + "</select></label>";
    var vs = stats(bookQs().filter(function (q) { return /^ar-[vdp]-/.test(q._lid); }));
    return '<div class="ar-vocab-pane"><div class="ar-vocab-head">' +
      '<form class="search" role="search" data-ar-search><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input id="ar-filter" type="search" dir="auto" autocomplete="off" aria-label="' + T("Vokabeln durchsuchen") + '" placeholder="' + T("Suchen: Haus, بيت …") + '" value="' + esc(state.filter) + '"></form>' +
      sel + '<button type="button" class="btn btn-primary" data-ar-vocab-train>Vokabeltrainer · ' + vs.pct + " %</button></div>" +
      '<p class="ar-count">' + T("{n} von {m} Vokabeln · der Trainer fragt Bedeutung, Arabisch und Plural ab und beginnt mit deinen Fehlern.", { n: hit.length, m: rows.length }) + "</p>" +
      vocabTable(hit.slice(0, 400), true) + "</div>";
  }
  /* technical terms in categories (indices into M.glossary); anything not listed lands in „Weitere“ */
  var GLOSS_CATS = [
    ["Fälle und Fallzeichen", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 49]],
    ["Satzarten und Satzteile", [16, 17, 18, 19, 20, 21, 25, 26, 40, 41, 42]],
    ["Verben", [22, 23, 24]],
    ["Genitivverbindung, Adjektiv, Präposition", [27, 28, 29, 30, 31, 32, 33]],
    ["Pronomen und Fragewörter", [34, 35, 36, 37, 38, 39]],
    ["Zahl, Plural und besondere Nomen", [43, 44, 45, 46, 47, 48, 50]]
  ];
  function glossGroups() {
    var used = {}, out = GLOSS_CATS.map(function (c) {
      var items = c[1].filter(function (i) { return M.glossary[i]; }).map(function (i) { used[i] = 1; return M.glossary[i]; });
      return { name: T(c[0]), items: items };
    });
    var rest = M.glossary.filter(function (g, i) { return !used[i]; });
    if (rest.length) out.push({ name: T("Weitere Begriffe"), items: rest });
    return out.filter(function (g) { return g.items.length; });
  }
  function irabPane() {
    genCheck();
    var list = irabList(), is = stats(list), b1 = state.book === 1;
    var models = [];
    lessons().forEach(function (l) { l.model.forEach(function (m) { if (!m.plus) models.push([l, m]); }); });
    var more = 0;
    lessons().forEach(function (l) { l.model.forEach(function (m) { if (m.plus) more++; }); });
    return '<div class="ar-irab-pane">' +
      '<div class="panel ar-irab-cta"><div><p class="eyebrow">' + T("Ziel des Kurses") + "</p><h3>" + T("Einen Satz vollständig analysieren") + "</h3>" +
      "<p>" + (b1 ? T("{n} Iʿrāb-Aufgaben aus allen Lektionen: Du siehst einen Satz mit einem markierten Wort und wählst die richtige Analyse. Wenn alle sitzen, kommen nach einem Tag neue Sätze dazu.", { n: list.length })
        : T("{n} Iʿrāb-Aufgaben aus allen Lektionen von Buch 2: Du siehst einen Satz mit einem markierten Wort und wählst die richtige Analyse.", { n: list.length })) + "</p>" + (b1 ? genNote() : "") + "</div>" +
      '<div class="ar-irab-actions"><button type="button" class="btn btn-primary" data-ar-irab-train>' + T("Iʿrāb-Training") + " · " + is.pct + " %</button>" +
      '<button type="button" class="btn" data-ar-irab-exam>' + T("Prüfung: 20 gemischte Sätze") + "</button></div></div>" +
      (satzAll().length ? '<div class="panel ar-irab-cta ar-satz-cta"><div><p class="eyebrow">' + T("Ganzen Satz bestimmen") + "</p><h3>" + T("Jedes Wort eines Satzes nacheinander") + "</h3>" +
        "<p>" + T("{n} Mustersätze aus den Lektionen: Du bestimmst den Iʿrāb von jedem Wort des Satzes, eines nach dem anderen – am Ende siehst du die ganze Analyse.", { n: satzAll().length }) + "</p>" + satzLvlHtml() + "</div>" +
        '<div class="ar-irab-actions"><button type="button" class="btn btn-primary" data-ar-satz>' + T("Ganzen Satz bestimmen") + " · " + stats(satzQs()).pct + " %</button></div></div>" : "") +
      '<section class="ar-block"><h3>' + T("Einführung") + "</h3>" + M.irabIntro.map(function (sec, i) {
        return "<details class=\"ar-intro\"" + (i === 0 ? " open" : "") + "><summary>" + esc(sec.t) + "</summary>" +
          sec.p.map(function (p) { return "<p>" + rich(p) + "</p>"; }).join("") + "</details>";
      }).join("") + "</section>" +
      '<section class="ar-block"><details class="ar-intro ar-gloss-box"><summary>' + T("Fachbegriffe") + " <small>" + M.glossary.length + "</small></summary>" +
      glossGroups().map(function (g) {
        return '<details class="ar-gloss-cat"><summary>' + esc(g.name) + " <small>" + g.items.length + "</small></summary>" +
          '<ul class="ar-gloss-list">' + g.items.map(function (x) {
            return '<li>' + ar(x[0], "ar-word") + '<i class="ar-gloss-tr">' + esc(x[1]) + "</i><span>" + esc(x[2]) + "</span></li>";
          }).join("") + "</ul></details>";
      }).join("") + "</details></section>" +
      '<section class="ar-block"><h3>' + T("Musteranalysen") + " <small>" + models.length + "</small></h3>" +
      models.map(function (x) { return '<p class="ar-model-src">' + T("Lektion") + " " + esc(x[0].n) + " · " + esc(x[0].title) + "</p>" + modelHtml(x[1]); }).join("") +
      (more ? '<p class="ar-model-src">' + T("Dazu {n} weitere, längere Sätze – in jeder Lektion unter „Iʿrāb Schritt für Schritt“ und im Training „Ganzen Satz bestimmen“.", { n: more }) + "</p>" : "") +
      "</section></div>";
  }

  /* book switch above the tabs */
  /* the books under the chosen area (tab): Lektionen and Iʿrāb – Madina 1 | 2; Vokabeln – also Dschuz ʿAmma;
     Sarf and Nachschlagen belong to no book */
  function juzOn() { return !!JUZ && state.tab === "vokabeln" && state.voc === "juz"; }
  function renderBooks() {
    var box = $("#ar-books");
    box.hidden = !BOOKS[2].length || state.tab === "sarf" || state.tab === "nachschlagen" || state.tab === "sprechen";
    var open = book2Open(), juz = juzOn();
    box.innerHTML = [1, 2].map(function (b) {
      var lockIcon = b === 2 && !open ? ' <span aria-hidden="true">🔒</span>' : "";
      return '<button type="button" class="ar-book" data-ar-book="' + b + '" aria-pressed="' + (!juz && state.book === b) + '">' +
        '<span class="ar-book-long">Madina-</span>' + T("Buch {n}", { n: b }) + lockIcon + "</button>";
    }).join("") + (JUZ && state.tab === "vokabeln" ? '<button type="button" class="ar-book" data-ar-juz aria-pressed="' + juz + '">' + T("Dschuz ʿAmma") + "</button>" : "");
  }
  /* book 2 is locked: show what is still missing */
  function lockPane() {
    var gate = gateLessons(), left = gate.filter(function (l) { return stats(lessonQs(l.id)).pct < 100; }).length;
    return '<div class="panel ar-lock"><p class="ar-lock-icon" aria-hidden="true">🔒</p>' +
      "<h3>" + T("Madina-Buch 2 ist noch gesperrt") + "</h3>" +
      "<p>" + T("Buch 2 wird frei, sobald du die letzten {n} Lektionen von Buch 1 (Lektion {a}–{b}) ohne Fehler gelernt hast: jede zu 100 %, keine offenen Fehler.",
        { n: BOOK2_GATE, a: gate[0].n, b: gate[gate.length - 1].n }) + "</p>" +
      "<p><b>" + T(left === 1 ? "Noch {n} Lektion" : "Noch {n} Lektionen", { n: left }) + "</b></p>" +
      '<ol class="ar-lessons">' + gate.map(function (l) {
        var s = stats(lessonQs(l.id)), st = s.pct === 100 ? "done" : s.learned + s.almost + s.wrong ? "busy" : "new";
        return '<li class="lt lt-' + st + '"><button type="button" class="ar-lesson" data-ar-gate="' + l.id + '">' +
          '<span class="ar-num">' + esc(l.n) + "</span>" +
          '<span class="lt-main"><span class="lt-title"><strong>' + esc(l.title) + "</strong>" + ar(l.ar, "lt-ar") + "</span>" + bar(s) +
          '<small class="lt-meta">' + (s.wrong + s.almost ? T("{n} offene Fehler", { n: s.wrong + s.almost }) + " · " : "") + T("{n} % gelernt", { n: s.pct }) + "</small></span>" +
          '<span class="lt-pct">' + (st === "done" ? "✓" : s.pct + " %") + "</span></button></li>";
      }).join("") + "</ol></div>";
  }

  function wire(body) {
    $all("[data-ar-partsel]", body).forEach(function (b) {
      b.addEventListener("click", function () {
        var p = b.getAttribute("data-ar-partsel"), i = partsOn.indexOf(p);
        if (p === "all") partsOn = PARTS.map(function (x) { return x[0]; });
        else if (i === -1) partsOn.push(p); else if (partsOn.length > 1) partsOn.splice(i, 1);
        partsOn.sort(function (a, c) { return PARTS.findIndex(function (x) { return x[0] === a; }) - PARTS.findIndex(function (x) { return x[0] === c; }); });
        try { localStorage.setItem("fiqh:arparts", JSON.stringify(partsOn)); } catch (e) {}
        var y = window.scrollY; render(); window.scrollTo(0, y);
      });
    });
    $all("[data-ar-gate]", body).forEach(function (b) {
      b.addEventListener("click", function () { state.book = 1; state.lesson = b.getAttribute("data-ar-gate"); state.tab = "lektionen"; remember(); render(); scrollToPane(); });
    });
    $all("[data-ar-lesson]", body).forEach(function (b) {
      b.addEventListener("click", function () { state.lesson = b.getAttribute("data-ar-lesson"); state.tab = "lektionen"; render(); scrollToPane(); });
    });
    wireTrans(body);
    var back = $("[data-ar-back]", body);
    if (back) back.addEventListener("click", function () { state.lesson = null; render(); scrollToPane(); });
    $all("[data-ar-rule]", body).forEach(function (b) {
      b.addEventListener("click", function () { var p = b.getAttribute("data-ar-rule").split("|"); startRule(p[0], +p[1]); });
    });
    $all("[data-ar-complete]", body).forEach(function (b) {
      b.addEventListener("click", function () { startComplete(b.getAttribute("data-ar-complete")); });
    });
    $all("[data-ar-learn]", body).forEach(function (b) {
      b.addEventListener("click", function () { startLesson(b.getAttribute("data-ar-learn"), b.getAttribute("data-part")); });
    });
    var f = $("#ar-filter", body);
    if (f) {
      f.addEventListener("input", function () {
        state.filter = f.value;
        var pos = f.selectionStart;
        render();
        var nf = $("#ar-filter");
        nf.focus();
        try { nf.setSelectionRange(pos, pos); } catch (e) {}
      });
      $("[data-ar-search]", body).addEventListener("submit", function (e) { e.preventDefault(); });
    }
    $all("[data-ar-juz-train]", body).forEach(function (b) {
      b.addEventListener("click", function () { startJuz(+b.getAttribute("data-ar-juz-train")); });
    });
    var wz = $("#ar-wazn", body);
    if (wz) wz.addEventListener("change", function () { state.wazn = wz.value; render(); var n = $("#ar-wazn"); if (n) n.focus(); });
    var vt = $("[data-ar-vocab-train]", body);
    if (vt) vt.addEventListener("click", function () {
      start(listFrom("vocab"), T("Vokabeltrainer"), {}, undefined, "vocab");
    });
    var it = $("[data-ar-irab-train]", body);
    if (it) it.addEventListener("click", function () {
      if (state.book === 2) { start(IRAB2, T("Iʿrāb-Training"), {}, undefined, "irab2"); return; }
      var fresh = gen.fresh ? genBatch(gen.n) : null;
      gen.fresh = 0;
      var useFresh = fresh && fresh.some(function (q) { return lv(q) !== 2; });
      start(useFresh ? fresh : ALL_IRAB, fresh ? T("Neue Iʿrāb-Sätze") : T("Iʿrāb-Training"), {}, undefined, useFresh ? "" : "irab");
    });
    var zb = $("[data-ar-zahlen]", body);
    if (zb) zb.addEventListener("click", function () { start(listFrom("zahlen"), T("Zahlen"), {}, undefined, "zahlen"); });
    var sz = $("[data-ar-satz]", body);
    if (sz) sz.addEventListener("click", startSatz);
    $all("[data-ar-satzlvl]", body).forEach(function (b) {
      b.addEventListener("click", function () {
        satzLvl = +b.getAttribute("data-ar-satzlvl");
        try { localStorage.setItem("fiqh:satzlvl", String(satzLvl)); } catch (e) {}
        render();
      });
    });
    var ex = $("[data-ar-irab-exam]", body);
    if (ex) ex.addEventListener("click", function () {
      var pool = irabList(), qs = APP.shuffle(pool.slice()).slice(0, 20);
      APP.startQuiz(examPreset(qs));
    });
  }
  function examPreset(qs) {
    var pool = irabList(), correct = 0;
    return {
        learn: true, questions: qs, label: T("Iʿrāb-Prüfung"), resume: { kind: "ar-exam" },
        onAnswer: function (q, ok) { if (ok) correct++; return L.recordId(q._lid, ok); },
        onFinish: function (p) {
          var s = stats(pool);
          lastRound = { label: T("Iʿrāb-Prüfung"), info: {}, answered: p.answered, correct: p.correct, before: s, after: s, list: pool, wrong: p.wrong || [] };
          L.sync();
        },
        onLeave: function () { APP.showView("arabisch"); render(); window.scrollTo(0, 0); }
    };
  }
  APP.onResume("ar-exam", function (a, qs) { return examPreset(qs); });
  function scrollToPane() {
    var el = $("#ar-tabs");
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  }

  $all(".ar-tab").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.getAttribute("data-ar-tab");
      if (t === "lektionen" && state.tab === "lektionen") state.lesson = null;
      state.tab = t; remember(); render();
    });
  });
  $("#ar-next").addEventListener("click", function () { var l = nextLesson(); if (l) startLesson(l.id); });
  $("#ar-mistakes").addEventListener("click", function () {
    start(bookQs().filter(function (q) { var l = lv(q); return l === -1 || l === 1; }), T("Fehler wiederholen"), {});
  });
  $("#ar-reset").addEventListener("click", function () { var b = $("#ar-reset-confirm"); b.hidden = !b.hidden; });
  $("#ar-reset-no").addEventListener("click", function () { $("#ar-reset-confirm").hidden = true; });
  $("#ar-reset-yes").addEventListener("click", function () {
    $("#ar-reset-confirm").hidden = true;
    lastRound = null;
    b2Earned = false;
    try { localStorage.removeItem("fiqh:book2"); } catch (e) {}
    L.reset(function (k) { return k.indexOf("ar-") === 0; });
  });

  APP.on("view", function (name) { if (name === "arabisch") render(); });
  L.onChange(function () { genSync(); if (!$("#view-arabic").hidden) render(); });
  $("#ar-count-lessons").textContent = LESSONS.length;
  $("#ar-books").addEventListener("click", function (e) {
    if (e.target.closest("[data-ar-juz]")) { if (state.voc !== "juz") { state.voc = "juz"; state.filter = ""; remember(); render(); } return; }
    var b = e.target.closest("[data-ar-book]");
    if (!b) return;
    var n = +b.getAttribute("data-ar-book"), wasJuz = juzOn();
    if (state.tab === "vokabeln") state.voc = "madina";
    if (n === state.book && !wasJuz) return;
    if (n !== state.book) { state.lesson = null; lastRound = null; }
    state.book = n; state.filter = ""; remember(); render();
  });
  /* Arabic technical terms instead of German grammar words (arabisch/begriffe.js): „im Genitiv“ → مَجْرُور,
     „Khabar“ → خَبَر … Only now, after all ids and rule assignments, so progress and rules stay as they were.
     Vocabulary and translation questions keep their German meanings. */
  QS.forEach(function (q) { if (q._hint) q.q = "Setze ein – „" + q._hint + "“:"; });
  var BEGR = window.MADINA_BEGRIFFE;
  function begriffe(q) {
    if (!BEGR || q.area === "uebersetzen" || /^ar-[vdu]-/.test(q._lid)) return;
    if (/^ar-p-/.test(q._lid)) { if (!q._begriffe) { q._begriffe = 1; q.q = BEGR.text(q.q); } return; }
    BEGR.question(q);
  }
  if (BEGR) {
    QS.forEach(begriffe); EXTRA.forEach(begriffe); SATZ.forEach(begriffe);
    LESSONS.forEach(function (l) {
      l.title = BEGR.text(l.title);
      if (l.grammar) l.grammar = l.grammar.map(BEGR.text);
      l.model.forEach(function (md) { md.words.forEach(function (w) { w[2] = BEGR.text(w[2]); }); });
    });
    (M.glossary || []).forEach(function (g) { g[2] = BEGR.text(g[2]); });
    (M.irabIntro || []).forEach(function (sec) { sec.p = sec.p.map(BEGR.text); });
    (window.SARF_REGELN || []).forEach(function (r) { if (r.text) r.text = r.text.map(BEGR.text); });
  }
  $("#ar-count-vocab").textContent = LESSONS.reduce(function (n, l) { return n + l.vocab.length; }, 0);
  $("#ar-count-q").textContent = QS.length;
  render();

  /* sarf.js comes back here after a round of tables */
  window.FIQH_ARABIC_RENDER = function (tab) { if (tab) { state.tab = tab; remember(); } render(); };
  /* questions/lessons: book 1 only (the Arabic league); allQuestions/allLessons: both books */
  window.FIQH_ARABIC = { questions: QS.filter(function (q) { return qBook(q) === 1; }), lessons: BOOKS[1],
    allQuestions: QS, allLessons: LESSONS, book2Open: function () { return book2Open(); },
    juzQuestions: JUZ_QS,
    rich: rich,
    /* more questions for the Quiz tab only: Übersetzen (lessons) and Ṣarf (sarf.js) */
    extraQuestions: function () { return EXTRA.concat(SATZ, S && S.quizQuestions ? S.quizQuestions() : []); },
    /* open a lesson (used by the lookup) */
    openLesson: function (id) {
      var l = BY_ID[id];
      if (!l) return;
      state.book = bookOf(l); state.tab = "lektionen"; state.lesson = id; remember(); render(); scrollToPane();
    },
    /* overall progress: book 2 counts only once it is open */
    stats: function () { return stats(book2Open() ? QS : QS.filter(function (q) { return qBook(q) === 1; })); } };
  /* the Quiz tab offers Arabisch as a subject too */
  if (APP.renderSetup && APP.isPlaying && !APP.isPlaying()) APP.renderSetup();
})();
