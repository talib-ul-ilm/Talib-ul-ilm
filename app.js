(function () {
  "use strict";
  var T = window.T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }) : s; };

  var TOPICS = window.FIQH_TOPICS || [];
  var QUESTIONS = window.FIQH_QUESTIONS || [];
  var TOPIC_BY_ID = {};
  TOPICS.forEach(function (t) { TOPIC_BY_ID[t.id] = t; });
  /* Fiqh is being rebuilt from a new source: without questions, Nachschlagen and Lernen show a notice,
     the Quiz offers the other subjects and the Fiqh-Liga rests (social.js). */
  var FIQH_OFF = !QUESTIONS.length;

  /* Niveau of each Fiqh question (Quiz: Anfänger · Mubtadiʾ / Fortgeschritten · Ṭālibu l-ʿIlm / Experte · Ustāḏ):
     data.js gives it with lvl (1 = the main text, 2 = details, 3 = the explanations of the edition);
     a question without lvl gets one from its German text. */
  var LEVEL_HARD = /Abū Yūsuf|Imām Muḥammad|\bMuḥammad\b(?! ﷺ)|Zufar|Šāfiʿ|Schāfiʿ|Mālik|Aḥmad|Ḥanbal|Mehrheit|Fatwa|fatwā|Madhab|Madhhab|Meinung|Ansicht|Unterschied|Iḫtilāf|Ikhtilaf|ẓannī|qaṭʿī|Āḥād|Naskh|Nāsiḫ|muṭlaq|muqayyad|Muḥkam|Qiyās|ʿIlla|Istiḥsān|Gramm|Miṯqāl|Mithqal|Ṣāʿ|Dirham|Dinar|Niṣāb|Elle|Kilometer|Farsaḫ|taḥrīmī|tanzīhī|li-ġairihī|li-ḏātihī/;
  var LEVEL_DEF = /^(Was (bedeutet|ist|sind|heißt)|Wie (nennt man|heißt|nennen)|Welche(s|r)? (Wort|Begriff|Name))/;
  QUESTIONS.forEach(function (q) {
    if (q.lvl) return;
    var text = q.q + " " + q.a.join(" ") + " " + (q.e || "");
    q.lvl = LEVEL_HARD.test(text) ? 3 : LEVEL_DEF.test(q.q) ? 1 : 2;
  });

  /* English: swap in translated questions and topic names. q_de keeps the
     German text so progress ids (learn.js) stay the same in every language. */
  var EN = window.I18N && I18N.lang === "en" && window.FIQH_EN;
  if (EN) {
    QUESTIONS.forEach(function (q) {
      var x = EN.q[q.q];
      if (!x) return;
      q.q_de = q.q; q.q = x[0]; q.a = x[1].slice(); q.e = x[2];
    });
    TOPICS.forEach(function (t) {
      var x = EN.topics[t.id];
      if (!x) return;
      t.title = x[0]; t.intro = x[1]; t.lessons = x[2];
      if (x[3] && x[3].length === t.sections.length) t.sections.forEach(function (s, i) { s.h = x[3][i]; });
    });
  }

  /* Topics are grouped into Sachgebiete; unknown ids fall into "Weitere". */
  var GROUPS = [
    { name: "Grundlagen", ids: ["buch", "ahkam", "iman", "ridda", "kabair", "tawba"] },
    { name: "Reinheit", ids: ["wudhu", "ghusl", "wasser", "tayammum", "najasa", "istinja"] },
    { name: "Gebet", ids: ["shurut", "arkan", "wajibat", "sunan", "mufsidat", "makruhat", "witr", "sahw", "janaza"] },
    { name: "Zakāt", ids: ["zakat", "masarif", "fitr"] },
    { name: "Fasten", ids: ["saum", "mufattirat"] },
    { name: "Ḥaǧǧ", ids: ["hajj", "ablauf", "arafa"] }
  ];
  (function () {
    var placed = {};
    GROUPS.forEach(function (g) {
      g.topics = g.ids.map(function (id) { return TOPIC_BY_ID[id]; }).filter(Boolean);
      g.topics.forEach(function (t) { placed[t.id] = true; });
    });
    var rest = TOPICS.filter(function (t) { return !placed[t.id]; });
    if (rest.length) GROUPS.push({ name: "Weitere", topics: rest });
    GROUPS = GROUPS.filter(function (g) { return g.topics.length; });
    TOPICS = [];
    GROUPS.forEach(function (g) { TOPICS = TOPICS.concat(g.topics); });
  })();

  /* Source: „Wasīlatu ṭ-Ṭalab“ (Mullā al-Ḥanafī al-Aḥsāʾī); a topic can name another source (src).
     Sections with note: true hold the explanations of the edition and get the badge „Erläuterung“. */
  var BOOK = "Wasīlatu ṭ-Ṭalab";
  function topicSource(t) { return t.src ? t.src : BOOK + " · " + t.lessons; }
  function srcBadge(s) { return s.note ? ' <span class="src-badge">' + esc(T("Erläuterung")) + "</span>" : ""; }
  /* Evidence (fiqh-belege.js): Qurʾān verse, hadith, qiyās … with the place in the İlmihal. */
  var DALIL = window.FIQH_DALIL || {};
  var DALIL_KIND = { Q: "Qurʾān", H: "Hadith", A: "Wort eines Gefährten", I: "Idschmāʿ", K: "Qiyās", S: "Istiḥsān",
    R: "Rechtsgrundsatz", J: "Begründung der Gelehrten", L: "Sprache", D: "Begriff", G: "Geschichte" };
  function dalilHtml(q) {
    var list = DALIL[q.q_de || q.q];
    if (!list || !list.length) return "";
    var en = window.I18N && I18N.lang === "en";
    return list.map(function (d) {
      var bk = d[4] ? T("İlmihal S. {p}", { p: d[4] }) + (d[5] ? ", " + T("Fn. {n}", { n: d[5] }) : "") : "";
      return "<li><span class=\"dl-kind\">" + esc(T(DALIL_KIND[d[0]] || "")) + "</span>" +
        (d[1] ? ' <span class="dl-ref">· ' + esc(en && d[6] ? d[6] : d[1]) + "</span>" : "") + " – " + esc(en ? d[3] : d[2]) +
        (bk ? '<span class="dl-bk">' + esc(bk) + "</span>" : "") + "</li>";
    }).join("");
  }
  /* Where a quiz question comes from: lesson or book pages, topic and section. */
  function sourceLine(q) {
    var t = TOPIC_BY_ID[q.t];
    if (!t) return T(q.srcText || "");
    var s = t.sections[q.s];
    return T("Quelle:") + " " + (t.src || BOOK) + " · " + t.title + (s ? " › " + s.h : "");
  }

  var QUESTION_SECONDS = 30;
  var BASE_POINTS = 100;
  var MAX_TIME_BONUS = 50;
  var STREAK_STEP = 20;
  var STREAK_CAP = 4;

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"); }
  function shuffle(arr, rnd) {
    var a = arr.slice();
    rnd = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  function store(key, val) {
    try {
      if (val === undefined) { var raw = localStorage.getItem("fiqh:" + key); return raw ? JSON.parse(raw) : null; }
      localStorage.setItem("fiqh:" + key, JSON.stringify(val));
    } catch (e) { return null; }
    return null;
  }
  function normalize(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯʿʾʼ´`'’ʿʾ]/g, "");
  }
  function countFor(topicId) {
    return QUESTIONS.filter(function (q) { return q.t === topicId; }).length;
  }

  /* ---------- views ---------- */
  /* "start" is the page with all subjects (Fächer); a subject's views belong to that tab */
  var views = { start: $("#view-home"), nachschlagen: $("#view-lookup"), lernen: $("#view-learn"), arabisch: $("#view-arabic"), tajwid: $("#view-tajwid"), fehler: $("#view-mistakes"), lernstand: $("#view-progress"), sarf: $("#view-sarf"), quiz: $("#view-quiz"), wettbewerb: $("#view-social"), chat: $("#view-chat") };
  var TAB_OF = { nachschlagen: "start", lernen: "start", arabisch: "start", tajwid: "start", fehler: "start", sarf: "start", lernstand: "start" };
  function showView(name, push) {
    if (!views[name]) name = "start";
    /* A learning round (Lernen, Arabisch, Fehler, Sarf) ends without the result screen and hides
       the quiz panels; without a running round the quiz tab would stay empty. */
    if (name === "quiz" && !game && $("#quiz-setup").hidden) renderSetup();
    Object.keys(views).forEach(function (k) { views[k].hidden = k !== name; });
    var tab = TAB_OF[name] || name;
    $all(".tab").forEach(function (b) {
      var on = b.getAttribute("data-view") === tab;
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (push !== false) { try { history.replaceState(null, "", "#" + name); } catch (e) {} }
    store("view", name);
    emit("view", name);
  }
  $all(".tab").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-view");
      showView(v);
      window.scrollTo(0, 0);
    });
  });
  /* subject bar: back to all subjects, or between a subject's parts */
  $all(".subject-bar [data-go]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-go");
      if (v === "nachschlagen" && !views.nachschlagen.hidden && currentTopic) { $("#search").value = ""; showOverview(); }
      showView(v);
      window.scrollTo(0, 0);
    });
  });
  var brand = $(".brand");
  if (brand) brand.addEventListener("click", function (e) { e.preventDefault(); showView("start"); window.scrollTo(0, 0); });

  /* =====================================================
     NACHSCHLAGEN
     ===================================================== */
  var currentTopic = null;   // null = overview of all topics

  /* Overview: every topic as a card, grouped; the text opens on click. */
  function showOverview() {
    currentTopic = null;
    store("topic", null);
    $("#lookup").className = "wrap lookup is-overview";
    $all(".topic-link").forEach(function (b) { b.setAttribute("aria-current", "false"); });
    var html = GROUPS.map(function (g) {
      return '<section class="ov-group"><h2 class="ov-head">' + esc(T(g.name)) + ' <small>' + T("{n} Themen", { n: g.topics.length }) + "</small></h2>" +
        '<div class="ov-grid">' + g.topics.map(function (t) {
          return '<button type="button" class="topic-card" data-open-topic="' + t.id + '">' +
            '<span class="tc-ar" lang="ar" dir="rtl">' + esc(t.ar) + "</span>" +
            '<strong class="tc-title">' + esc(t.title) + "</strong>" +
            '<span class="tc-intro">' + esc(t.intro) + "</span>" +
            '<span class="tc-meta">' + T("{n} Abschnitte · {m} Quizfragen", { n: t.sections.length, m: countFor(t.id) }) + "</span>" +
            '<span class="tc-learn" data-learn-card="' + t.id + '"></span></button>';
        }).join("") + "</div></section>";
    }).join("");
    var art = $("#article");
    art.innerHTML = html;
    wireArticle(art);
    emit("overview");
  }

  function renderTopicNav() {
    var nav = $("#topic-nav");
    nav.innerHTML = GROUPS.map(function (g) {
      return '<p class="nav-group">' + esc(T(g.name)) + "</p>" + g.topics.map(function (t) {
        return '<button type="button" class="topic-link" data-topic="' + t.id + '">' +
          '<span class="tl-ar" lang="ar" dir="rtl">' + esc(t.ar) + "</span>" +
          '<span class="tl-title">' + esc(t.title) + "</span>" +
          '<span class="tl-meta">' + esc(topicSource(t)) + "</span></button>";
      }).join("");
    }).join("");
    $all(".topic-link", nav).forEach(function (b) {
      b.addEventListener("click", function () {
        $("#search").value = "";
        openTopic(b.getAttribute("data-topic"));
      });
    });
  }

  function openTopic(id, keepScroll) {
    var t = TOPIC_BY_ID[id];
    if (!t) return;
    currentTopic = id;
    store("topic", id);
    $("#lookup").className = "wrap lookup is-detail";
    $all(".topic-link").forEach(function (b) {
      b.setAttribute("aria-current", b.getAttribute("data-topic") === id ? "true" : "false");
    });
    var html = '<button type="button" class="back-link" data-overview>← ' + T("Alle Themen") + "</button>" +
      '<header class="article-head">' +
      '<p class="eyebrow">' + esc(topicSource(t)) + "</p>" +
      '<h2>' + esc(t.title) + ' <span class="h-ar" lang="ar" dir="rtl">' + esc(t.ar) + "</span></h2>" +
      '<p class="lede">' + esc(t.intro) + "</p>" +
      '<div class="article-actions">' +
      '<span class="learn-slot" data-learn-slot="' + t.id + '"></span>' +
      '<button type="button" class="btn" data-quiz-topic="' + t.id + '">' + T("Quiz zu diesem Thema · {n} Fragen", { n: countFor(t.id) }) + "</button>" +
      "</div>" +
      '<nav class="toc" aria-label="' + T("Abschnitte") + '">' + t.sections.map(function (s, i) {
        return '<a href="#" data-jump="sec-' + t.id + "-" + i + '">' + esc(s.h) + "</a>";
      }).join("") + "</nav></header>";
    html += t.sections.map(function (s, i) {
      return '<section class="entry" id="sec-' + t.id + "-" + i + '"><h3>' + esc(s.h) + srcBadge(s) + "</h3>" + scaleHtml(s.scale) + "<ul>" +
        s.li.map(function (li) { return "<li>" + fmt(li) + "</li>"; }).join("") + "</ul></section>";
    }).join("");
    var art = $("#article");
    art.innerHTML = html;
    wireArticle(art);
    emit("topic", id);
    if (!keepScroll) {
      var top = art.getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > top) window.scrollTo(0, Math.max(0, top));
    }
  }

  /* a scale of terms (the rulings from farḍ to ḥarām): [term, meaning, colour] */
  function scaleHtml(list) {
    if (!list) return "";
    return '<ol class="ruling-scale">' + list.map(function (x) {
      return '<li style="--c:' + esc(x[2]) + '"><b>' + esc(x[0]) + "</b><span>" + esc(T(x[1])) + "</span></li>";
    }).join("") + "</ol>";
  }
  function wireArticle(root) {
    $all("[data-quiz-topic]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        setup.mode = "topic";
        setup.topics = [b.getAttribute("data-quiz-topic")];
        renderSetup();
        showView("quiz");
        window.scrollTo(0, 0);
      });
    });
    $all("[data-jump]", root).forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var el = document.getElementById(a.getAttribute("data-jump"));
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: "smooth" });
      });
    });
    $all("[data-open-topic]", root).forEach(function (a) {
      a.addEventListener("click", function () {
        $("#search").value = "";
        openTopic(a.getAttribute("data-open-topic"));
        window.scrollTo(0, 0);
      });
    });
    $all("[data-overview]", root).forEach(function (a) {
      a.addEventListener("click", function () { $("#search").value = ""; showOverview(); window.scrollTo(0, 0); });
    });
  }

  function highlight(text, terms) {
    var html = fmt(text);
    terms.forEach(function (term) {
      if (term.length < 2) return;
      var safe = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      html = html.replace(new RegExp("(" + safe + ")(?![^<]*>)", "gi"), "<mark>$1</mark>");
    });
    return html;
  }

  function runSearch(q) {
    var art = $("#article");
    var query = q.trim();
    if (!query) { if (currentTopic) openTopic(currentTopic, true); else showOverview(); return; }
    $("#lookup").className = "wrap lookup is-detail";
    var terms = normalize(query).split(/\s+/).filter(Boolean);
    var rawTerms = query.split(/\s+/).filter(Boolean);
    var hits = [];
    TOPICS.forEach(function (t) {
      t.sections.forEach(function (s, i) {
        var items = s.li.filter(function (li) {
          var n = normalize(li + " " + s.h + " " + t.title);
          return terms.every(function (term) { return n.indexOf(term) !== -1; });
        });
        if (items.length) hits.push({ t: t, s: s, i: i, items: items });
      });
    });
    var total = hits.reduce(function (n, h) { return n + h.items.length; }, 0);
    var html = '<button type="button" class="back-link" data-overview>← ' + T("Alle Themen") + "</button>" +
      '<header class="article-head"><p class="eyebrow">' + T("Suche") + "</p><h2>„" + esc(query) + "“</h2>" +
      '<p class="lede">' + (total ? T("{n} Treffer in {m} Abschnitten", { n: total, m: hits.length }) : T("Keine Treffer. Versuche einen anderen Begriff, z. B. „Mest“, „Qibla“ oder „Kaffāra“.")) + "</p></header>";
    html += hits.map(function (h) {
      return '<section class="entry"><p class="hit-topic"><button type="button" class="linkish" data-open-topic="' + h.t.id + '">' +
        esc(h.t.title) + "</button> · " + esc(h.s.src || h.t.lessons) + "</p><h3>" + esc(h.s.h) + "</h3><ul>" +
        h.items.map(function (li) { return "<li>" + highlight(li, rawTerms) + "</li>"; }).join("") + "</ul></section>";
    }).join("");
    art.innerHTML = html;
    wireArticle(art);
    $all(".topic-link").forEach(function (b) { b.setAttribute("aria-current", "false"); });
  }

  var searchTimer;
  $("#search").addEventListener("input", function (e) {
    clearTimeout(searchTimer);
    var v = e.target.value;
    searchTimer = setTimeout(function () { runSearch(v); }, 120);
  });
  $("#search-form").addEventListener("submit", function (e) { e.preventDefault(); runSearch($("#search").value); });

  /* =====================================================
     QUIZ
     ===================================================== */
  var SUB_IDS = ["fiqh", "tajwid", "arabisch"];
  var setup = {
    subject: SUB_IDS.indexOf(store("subject")) !== -1 && !(FIQH_OFF && store("subject") === "fiqh") ? store("subject") : FIQH_OFF ? "arabisch" : "fiqh",
    level: store("level") || 0,                     /* 0 = alle, 1–3 = Anfänger … Experte/Ustāḏ */
    mode: store("mode") || "topic",
    topics: store("topics") || ["wudhu"],
    count: store("count") || 5,
    /* Taǧwīd and Arabisch: Themenquiz (Kapitel / Lektionen) or gemischt, each with its own choice */
    sub: {
      tajwid: { mode: store("tjmode") === "mixed" ? "mixed" : "topic", topics: store("tjtopics") || null },
      arabisch: { mode: store("armode") === "mixed" ? "mixed" : "topic", topics: store("artopics") || null, areas: store("arareas") || null, book: +store("arbook") || 0 }
    }
  };
  var LEVEL_NAMES = ["Alle Niveaus", "Anfänger / Mubtadiʾ", "Fortgeschritten / Ṭālibu l-ʿIlm", "Experte / Ustāḏ"];
  /* Taǧwīd: all questions of tajwid.js. The passages of „Regel erkennen“ bring their own level;
     the chapter questions get the level of their chapter. */
  var TJ_LEVEL = { einf: 1, istiadha: 1, madd: 1, nun: 1, mim: 1, ghunna: 1, lam: 1, begriffe: 1,
    lazim: 2, idgham: 2, ra: 2, tafkhim: 2, sifat: 2, hamza: 2, makharij: 2, waqf: 2, sakt: 3, hafs: 3 };
  function tajwidQs() {
    var TJ = window.FIQH_TAJWID;
    if (!TJ) return [];
    TJ.questions.forEach(function (q) { if (!q.level && !q.lvl) q.lvl = TJ_LEVEL[q.chapter] || 2; });
    return TJ.questions;
  }
  /* Arabisch: the questions of arabic.js (book 2 once it is open) plus the quiz-only ones
     (Übersetzen, Ṣarf). Each has an area (Wissenschaft) and a level: words → Anfänger,
     grammar and translation → Fortgeschritten, Iʿrāb → Experte; Ṣarf brings its own. */
  var AR_AREAS = [["vokabeln", "Vokabeln"], ["grammatik", "Grammatik (Naḥw)"], ["irab", "Iʿrāb"], ["sarf", "Ṣarf"], ["uebersetzen", "Übersetzen"], ["zahlen", "Zahlen"]];
  /* „Zahlen“ also takes the number words and the number questions of the lessons that teach the numbers */
  var NUM_LESSONS = ["m18", "m19", "m20", "b2-03", "b2-06", "b2-10", "b2-23", "b2-24"];
  var NUM_WORD = /= (eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|zwanzig|dreißig|vierzig|fünfzig|sechzig|siebzig|achtzig|neunzig|hundert|zweihundert|dreihundert|tausend|zweitausend|Tausende|erster|ein Drittel|die Hälfte|halb)\b/;
  var NUM_Q = /Zahl|Gezählt|\d|drei|vier|fünf|sechs|sieben|acht |neun|zehn|elf|zwölf|zwanzig|dreißig|hundert|tausend|dritter|ein Buch|zwei Schwestern|كَمْ|wie viele|mabnī|عَشَرَة|سِتُّونَ/i;
  function arabicQs() {
    var A = window.FIQH_ARABIC;
    if (!A) return [];
    var b2 = A.book2Open(), book = {};
    A.allLessons.forEach(function (l) { book[l.id] = l.book || 1; });
    return A.allQuestions.concat(A.extraQuestions ? A.extraQuestions() : []).filter(function (q) {
      if (!q.area) q.area = /^ar-[vdp]-/.test(q._lid) ? "vokabeln" : /^ar-g-/.test(q._lid) ? "grammatik" : "irab";
      if (q.also === undefined) q.also = (q.area === "vokabeln" && NUM_WORD.test(q.e || "")) ||
        (q.area === "grammatik" && NUM_LESSONS.indexOf(q.lesson) !== -1 && NUM_Q.test(q.q)) ? "zahlen" : "";
      if (!q.lvl) q.lvl = q.area === "vokabeln" ? 1 : q.area === "grammatik" || q.area === "uebersetzen" ? 2 : 3;
      return b2 || !q.lesson || book[q.lesson] !== 2;
    });
  }
  /* Arabisch „Nach Wissenschaften“: only Madina-Buch 1 or 2 (0 = both). Ṣarf belongs to no book and stays;
     the generated Iʿrāb sentences (lesson "gen") count as book 1. */
  function bookOfQ(q) {
    if (!q.lesson) return 0;
    if (q.lesson === "gen") return 1;
    var A = window.FIQH_ARABIC, l = A && A.allLessons.filter(function (x) { return x.id === q.lesson; })[0];
    return l ? l.book || 1 : 1;
  }
  function byBook(list) {
    var b = setup.sub.arabisch.book;
    if (!b) return list;
    return list.filter(function (q) { var k = q._book || (q._book = bookOfQ(q)); return !q.lesson || k === b; });
  }
  var SUBS = {
    tajwid: { eyebrow: "Taǧwīd-Quiz", loading: "Taǧwīd wird noch geladen …", topicLabel: "Kapitel", topicLevel: false,
      topicDesc: "Du wählst ein oder mehrere Kapitel, z. B. nur Nūn sākina oder Madd und Maḫāriǧ.",
      mixedDesc: "Fragen quer durch alle Kapitel, mit Begriffen, Maḫāriǧ und markierten Qurʾān-Stellen.",
      mixedFrom: "allen Kapiteln und „Regel erkennen“", many: "{n} Kapiteln", none: "Wähle mindestens ein Kapitel.",
      ready: function () { return !!window.FIQH_TAJWID; },
      all: tajwidQs,
      topicQs: function () { return tajwidQs().filter(function (q) { return q.chapter !== "regeln" || q.ruleCh; }); },
      key: function (q) { return q.ruleCh || q.chapter; },
      defaults: function (ids) { return ids; },
      groups: function () {
        var TJ = window.FIQH_TAJWID;
        if (!TJ) return [];
        return [{ name: "Kapitel", topics: TJ.chapters.map(function (c) { return { id: c.id, title: c.title }; }) },
          { name: "Begriffe", topics: [{ id: "begriffe", title: T("Taǧwīd-Begriffe") }] }]
          .concat(TJ.tuhfa && TJ.tuhfa.length ? [{ name: "Tuḥfat al-Aṭfāl", topics: TJ.tuhfa.map(function (p) { return { id: p.id, title: p.title + " · " + T("Verse {r}", { r: p.range }) }; }) }] : []);
      } },
    arabisch: { eyebrow: "Arabisch-Quiz", loading: "Arabisch wird noch geladen …", topicLabel: "Lektionen", topicLevel: true,
      topicName: "Nach Lektionen", mixedName: "Nach Wissenschaften",
      topicDesc: "Du wählst eine oder mehrere Lektionen aus dem Madina-Buch, z. B. nur Lektion 3 oder 1 bis 5.",
      mixedDesc: "Ohne Bindung an die Lektionen: Vokabeln, Grammatik, Iʿrāb, Ṣarf und Übersetzen – unten wählst du, welche.",
      mixedFrom: "allen Lektionen", many: "{n} Lektionen", none: "Wähle mindestens eine Lektion.",
      areas: AR_AREAS,
      /* a mixed round is spread over the areas, a lesson round over the lessons */
      spread: function (mode) { return mode === "mixed" ? function (q) { return q.area; } : null; },
      ready: function () { return !!window.FIQH_ARABIC; },
      all: function () { return byBook(arabicQs()); },
      topicQs: function () { return arabicQs().filter(function (q) { return q.lesson; }); },
      key: function (q) { return q.lesson; },
      defaults: function (ids) { return ids.slice(0, 1); },
      groups: function () {
        var A = window.FIQH_ARABIC;
        if (!A) return [];
        var out = [{ name: "Madina-Buch 1", topics: [] }, { name: "Madina-Buch 2", topics: [] }];
        A.allLessons.forEach(function (l) { out[(l.book || 1) - 1].topics.push({ id: l.id, title: l.n + " · " + l.title }); });
        if (!A.book2Open()) out.pop();
        return out;
      } }
  };
  function curSub() { return SUBS[setup.subject] || null; }
  /* Arabisch: only the chosen areas (Wissenschaften); null = all */
  function subAreas() {
    var S = curSub(), st = S && setup.sub[setup.subject];
    if (!S || !S.areas) return null;
    if (!st.areas) st.areas = S.areas.map(function (a) { return a[0]; });
    return st.areas;
  }
  function byArea(list) { var on = subAreas(); return on ? list.filter(function (q) { return on.indexOf(q.area) !== -1 || (q.also && on.indexOf(q.also) !== -1); }) : list; }
  /* the chosen topics of a subject, cleaned up against what exists (kept as the same array) */
  function subTopics(id) {
    var S = SUBS[id], st = setup.sub[id], ids = {}, list = [];
    if (!S.ready()) return st.topics || [];
    S.groups().forEach(function (g) { g.topics.forEach(function (t) { ids[t.id] = 1; list.push(t.id); }); });
    if (!st.topics) st.topics = S.defaults(list);
    for (var i = st.topics.length - 1; i >= 0; i--) if (!ids[st.topics[i]]) st.topics.splice(i, 1);
    return st.topics;
  }
  function byLevel(list) { return setup.level ? list.filter(function (q) { return (q.lvl || q.level) === setup.level; }) : list; }
  setup.topics = setup.topics.filter(function (id) { return TOPIC_BY_ID[id]; });
  if (!setup.topics.length && TOPICS.length) setup.topics = [TOPICS[0].id];

  function bestKey() {
    var lv = setup.level ? ":L" + setup.level : "", S = curSub();
    if (S) {
      var st = setup.sub[setup.subject], ar = subAreas();
      if (ar && ar.length < S.areas.length) lv = ":A" + ar.slice().sort().join("+") + lv;
      return st.mode === "topic"
        ? "best:" + setup.subject + ":" + subTopics(setup.subject).slice().sort().join("+") + ":" + setup.count + (S.topicLevel ? lv : "")
        : "best:" + setup.subject + ":mixed" + (setup.subject === "arabisch" && setup.sub.arabisch.book ? ":B" + setup.sub.arabisch.book : "") + lv + ":" + setup.count;
    }
    return (setup.mode === "mixed" ? "best:mixed:" + setup.count : "best:" + setup.topics.slice().sort().join("+") + ":" + setup.count) + lv;
  }

  function renderSetup() {
    $("#quiz-setup").hidden = false;
    $("#quiz-play").hidden = true;
    $("#quiz-result").hidden = true;

    var S = curSub(), st = S ? setup.sub[setup.subject] : null, subTopic = !!S && st.mode === "topic";
    var topics = S ? subTopics(setup.subject) : setup.topics, groups = S ? S.groups() : GROUPS;
    $all("[data-subject]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-subject") === setup.subject));
      if (FIQH_OFF && b.getAttribute("data-subject") === "fiqh") b.hidden = true;
    });
    $all("[data-level]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-level") === setup.level)); });
    $("#quiz-eyebrow").textContent = T(S ? S.eyebrow : "Fiqh-Quiz");
    $("#mode-step").hidden = !!S;
    $("#sub-mode-step").hidden = !S;
    if (S) {
      $all("[data-arbook]").forEach(function (b) {
    b.addEventListener("click", function () { setup.sub.arabisch.book = +b.getAttribute("data-arbook"); renderSetup(); });
  });
  $all("[data-submode]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-submode") === st.mode)); });
      $("#sub-topic-desc").textContent = T(S.topicDesc);
      $("#sub-mixed-desc").textContent = T(S.mixedDesc);
      $("#sub-topic-name").textContent = T(S.topicName || "Themenquiz");
      $("#sub-mixed-name").textContent = T(S.mixedName || "Gemischt");
    }
    /* Arabisch: which areas (Wissenschaften) – Vokabeln, Grammatik, Iʿrāb, Ṣarf, Übersetzen */
    var areas = subAreas();
    $("#area-step").hidden = !areas;
    if (areas) {
      var A = window.FIQH_ARABIC, b2open = !!(A && A.book2Open());
      if (!b2open && st.book === 2) st.book = 0;
      $("#book-row").hidden = st.mode !== "mixed";
      $all("[data-arbook]").forEach(function (b) {
        var n = +b.getAttribute("data-arbook");
        b.setAttribute("aria-pressed", String(n === st.book));
        b.disabled = n === 2 && !b2open;
        b.textContent = n === 0 ? T("Beide") : T("Buch {n}", { n: n }) + (n === 2 && !b2open ? " 🔒" : "");
      });
      var aBase = st.mode === "mixed" ? S.all() : S.topicQs().filter(function (q) { return topics.indexOf(S.key(q)) !== -1; }), aCount = {};
      aBase.forEach(function (q) { aCount[q.area] = (aCount[q.area] || 0) + 1; if (q.also) aCount[q.also] = (aCount[q.also] || 0) + 1; });
      $("#area-chips").innerHTML = S.areas.map(function (a) {
        return '<button type="button" class="chip" data-area="' + a[0] + '" aria-pressed="' + (areas.indexOf(a[0]) !== -1) + '"' + (aCount[a[0]] ? "" : " disabled") + ">" +
          '<span class="chip-check" aria-hidden="true"></span>' + esc(T(a[1])) + '<span class="chip-count">' + (aCount[a[0]] || 0) + "</span></button>";
      }).join("");
      $all("[data-area]", $("#area-chips")).forEach(function (b) {
        b.addEventListener("click", function () {
          var id = b.getAttribute("data-area"), i = areas.indexOf(id);
          if (i === -1) areas.push(id); else areas.splice(i, 1);
          renderSetup();
        });
      });
      $("#area-note").hidden = st.mode === "mixed";
    }
    $("#tajwid-note").hidden = setup.subject !== "tajwid" || subTopic;
    $("#arabic-note").hidden = setup.subject !== "arabisch";
    /* the Taǧwīd chapters have no levels of their own; in the mixed quiz they take the chapter's */
    var showLevel = !subTopic || S.topicLevel;
    $("#level-step").hidden = !showLevel;
    var lvBase = S ? byArea(st.mode === "mixed" ? S.all() : S.topicQs().filter(function (q) { return topics.indexOf(S.key(q)) !== -1; }))
      : setup.mode === "mixed" ? QUESTIONS : QUESTIONS.filter(function (q) { return setup.topics.indexOf(q.t) !== -1; });
    $all("[data-level-count]").forEach(function (el) {
      var l = +el.getAttribute("data-level-count");
      var n = l ? lvBase.filter(function (q) { return (q.lvl || q.level) === l; }).length : lvBase.length;
      el.textContent = T("{n} Fragen", { n: n });
    });
    $all("[data-mode]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-mode") === setup.mode ? "true" : "false");
    });
    $("#topic-picker").hidden = S ? !subTopic : setup.mode !== "topic";
    $("#topic-picker .step-label").textContent = T(S ? S.topicLabel : "Themengebiete");
    $("#mixed-note").hidden = !!S || setup.mode !== "mixed";

    var chips = $("#topic-chips");
    var subCount = {};
    if (S) S.topicQs().forEach(function (q) { var k = S.key(q); subCount[k] = (subCount[k] || 0) + 1; });
    chips.innerHTML = groups.map(function (g, gi) {
      var allOn = g.topics.every(function (t) { return topics.indexOf(t.id) !== -1; });
      return '<div class="chip-group"><div class="chip-group-head"><span>' + esc(T(g.name)) + "</span>" +
        '<button type="button" class="linkish" data-chip-group="' + gi + '">' + (allOn ? T("abwählen") : T("alle wählen")) + "</button></div>" +
        '<div class="chips">' + g.topics.map(function (t) {
          var on = topics.indexOf(t.id) !== -1;
          return '<button type="button" class="chip" data-chip="' + t.id + '" aria-pressed="' + on + '">' +
            '<span class="chip-check" aria-hidden="true"></span>' + esc(t.title) +
            '<span class="chip-count">' + (S ? subCount[t.id] || 0 : countFor(t.id)) + "</span></button>";
        }).join("") + "</div></div>";
    }).join("");
    $all("[data-chip-group]", chips).forEach(function (b) {
      b.addEventListener("click", function () {
        var g = groups[+b.getAttribute("data-chip-group")];
        var allOn = g.topics.every(function (t) { return topics.indexOf(t.id) !== -1; });
        g.topics.forEach(function (t) {
          var i = topics.indexOf(t.id);
          if (allOn && i !== -1) topics.splice(i, 1);
          if (!allOn && i === -1) topics.push(t.id);
        });
        renderSetup();
      });
    });
    $all("[data-chip]", chips).forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-chip");
        var i = topics.indexOf(id);
        if (i === -1) topics.push(id); else topics.splice(i, 1);
        renderSetup();
      });
    });

    $all("[data-count]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(+b.getAttribute("data-count") === setup.count));
    });

    var pool = poolFor();
    var startBtn = $("#start-quiz");
    var ok = pool.length > 0;
    startBtn.disabled = !ok;
    var n = Math.min(setup.count, pool.length);
    var seenNow = mixSeen(), paused = pool.filter(function (q) { return seenNow[qid(q)]; }).length;
    var topicTitle = function (id) {
      var hit = null;
      groups.forEach(function (g) { g.topics.forEach(function (t) { if (t.id === id) hit = t; }); });
      return hit ? hit.title : id;
    };
    $("#setup-summary").textContent = S && !S.ready() ? T(S.loading)
      : S ? (ok ? T("{n} Fragen aus {from} · {p} im Pool", { n: n, p: pool.length,
          from: st.mode === "mixed" ? (areas ? (areas.length === 1 ? T("„{t}“", { t: T(S.areas.filter(function (a) { return a[0] === areas[0]; })[0][1]) }) : areas.length === S.areas.length ? T("allen Wissenschaften") : T("{n} Bereichen", { n: areas.length })) : T(S.mixedFrom))
            : topics.length === 1 ? T("„{t}“", { t: topicTitle(topics[0]) }) : T(S.many, { n: topics.length }) })
        : subTopic && !topics.length ? T(S.none) : areas && !areas.length ? T("Wähle mindestens einen Bereich.") : T("Auf diesem Niveau gibt es keine Fragen."))
      : ok
      ? T("{n} Fragen aus {from} · {p} im Pool", { n: n, p: pool.length,
          from: setup.mode === "mixed" ? T("allen {n} Themengebieten", { n: TOPICS.length }) :
            setup.topics.length === 1 ? T("„{t}“", { t: TOPIC_BY_ID[setup.topics[0]].title }) : T("{n} Themengebieten", { n: setup.topics.length }) })
      : T("Wähle mindestens ein Themengebiet.");
    if (ok && areas && st.mode === "mixed" && st.book) $("#setup-summary").textContent += " · " + T("Madina-Buch {n}", { n: st.book });
    if (ok && setup.level && showLevel) $("#setup-summary").textContent += " · " + T(LEVEL_NAMES[setup.level]);
    if (ok && paused) $("#setup-summary").textContent += " · " + T(paused === pool.length ? "alle schon gestellt – die ältesten kommen zuerst wieder" : "{k} kürzlich gestellt – erst wieder, wenn alle anderen dran waren (oder nach 2 Std.)", { k: paused });

    var best = store(bestKey());
    $("#setup-best").textContent = best ? T("Dein Bestwert hier: {s} Punkte ({c}/{t})", { s: best.score, c: best.correct, t: best.total }) : T("Noch kein Bestwert für diese Auswahl.");

    store("mode", setup.mode); store("topics", setup.topics); store("count", setup.count); store("subject", setup.subject); store("level", setup.level);
    if (setup.sub.arabisch.areas) store("arareas", setup.sub.arabisch.areas);
    store("arbook", setup.sub.arabisch.book);
    store("tjmode", setup.sub.tajwid.mode); store("armode", setup.sub.arabisch.mode);
    if (SUBS.tajwid.ready() && setup.sub.tajwid.topics) store("tjtopics", setup.sub.tajwid.topics);
    if (SUBS.arabisch.ready() && setup.sub.arabisch.topics) store("artopics", setup.sub.arabisch.topics);
  }

  $all("[data-mode]").forEach(function (b) {
    b.addEventListener("click", function () { setup.mode = b.getAttribute("data-mode"); renderSetup(); });
  });
  $all("[data-submode]").forEach(function (b) {
    b.addEventListener("click", function () { if (curSub()) setup.sub[setup.subject].mode = b.getAttribute("data-submode"); renderSetup(); });
  });
  $all("[data-count]").forEach(function (b) {
    b.addEventListener("click", function () { setup.count = +b.getAttribute("data-count"); renderSetup(); });
  });
  $all("[data-subject]").forEach(function (b) {
    b.addEventListener("click", function () { setup.subject = b.getAttribute("data-subject"); renderSetup(); });
  });
  $all("[data-level]").forEach(function (b) {
    b.addEventListener("click", function () { setup.level = +b.getAttribute("data-level"); renderSetup(); });
  });
  $("#select-all").addEventListener("click", function () {
    var S = curSub();
    if (S) setup.sub[setup.subject].topics = S.groups().reduce(function (a, g) { return a.concat(g.topics.map(function (t) { return t.id; })); }, []);
    else setup.topics = TOPICS.map(function (t) { return t.id; });
    renderSetup();
  });
  $("#select-none").addEventListener("click", function () {
    if (curSub()) setup.sub[setup.subject].topics = []; else setup.topics = [];
    renderSetup();
  });

  /* Every quiz round (Fiqh, Taǧwīd, Arabisch – not the lesson rounds, they have their own order):
     a question asked in the last two hours only comes again once all other questions of the
     chosen pool were asked; then the longest-ago ones fill the round. */
  var MIX_PAUSE = 2 * 60 * 60 * 1000;
  function qid(q) { return q._lid || q.t + "|" + (q.q_de || q.q); }
  function mixSeen() {
    var seen = store("mixseen") || {}, now = Date.now(), out = {};
    Object.keys(seen).forEach(function (k) { if (now - seen[k] < MIX_PAUSE) out[k] = seen[k]; });
    return out;
  }
  function markMixSeen(q) {
    var seen = mixSeen();
    seen[qid(q)] = Date.now();
    store("mixseen", seen);
  }
  function poolFor() {
    var S = curSub();
    if (S) {
      var st = setup.sub[setup.subject];
      if (st.mode === "mixed") return byArea(byLevel(S.all()));
      var on = subTopics(setup.subject);
      var list = byArea(S.topicQs().filter(function (q) { return on.indexOf(S.key(q)) !== -1; }));
      return S.topicLevel ? byLevel(list) : list;
    }
    if (setup.mode === "mixed") return byLevel(QUESTIONS);
    return byLevel(QUESTIONS).filter(function (q) { return setup.topics.indexOf(q.t) !== -1; });
  }
  function freshFirst(pool, n, keyOf) {
    var seen = mixSeen(), fresh = pool.filter(function (q) { return !seen[qid(q)]; });
    var picked = pickQuestions(fresh, Math.min(n, fresh.length), undefined, keyOf);
    var old = pool.filter(function (q) { return seen[qid(q)]; })
      .sort(function (a, b) { return seen[qid(a)] - seen[qid(b)]; });
    return shuffle(picked.concat(old.slice(0, n - picked.length)));
  }

  /* Pick questions spread across topics so a mixed round really is mixed.
     With a seeded rnd everyone gets the same set (weekly competition). */
  function pickQuestions(pool, n, rnd, keyOf) {
    var byTopic = {};
    shuffle(pool, rnd).forEach(function (q) { var k = keyOf ? keyOf(q) : q.chapter || q.lesson || q.t; (byTopic[k] = byTopic[k] || []).push(q); });
    var order = shuffle(Object.keys(byTopic).sort(), rnd);
    var out = [];
    while (out.length < n) {
      var added = false;
      for (var i = 0; i < order.length && out.length < n; i++) {
        var list = byTopic[order[i]];
        if (list.length) { out.push(list.shift()); added = true; }
      }
      if (!added) break;
    }
    return shuffle(out, rnd);
  }

  var game = null;
  var timerId = null;

  /* Where the right answer stood the last time a question was shown (per question id).
     When the question comes again – above all after a wrong answer – it gets a new place,
     so the order can not be learned by heart. Competition rounds (seeded rnd) keep their
     fixed order, which is the same for everyone. */
  var lastPos = {};
  try { lastPos = JSON.parse(localStorage.getItem("fiqh:optpos") || "{}") || {}; } catch (e) { lastPos = {}; }
  function withOptions(q, rnd) {
    var opts = q.a.map(function (text, i) { return { text: text, correct: i === q.c, i: i }; });
    var out = shuffle(opts, rnd);
    var key = q._lid || q.q;
    if (!rnd && key && opts.length > 1) {
      var prev = lastPos[key];
      for (var n = 0; n < 20 && typeof prev === "number" && out[prev] && out[prev].correct; n++) out = shuffle(opts);
      lastPos[key] = out.findIndex(function (o) { return o.correct; });
      try { localStorage.setItem("fiqh:optpos", JSON.stringify(lastPos)); } catch (e) {}
    }
    return { src: q, options: out };
  }

  /* preset (optional): { questions, rnd, label, onProgress(p), onFinish(p), onLeave() }
     is used by the weekly competition in social.js.
     With learn: true (learn.js) there is no timer, no points and no joker; instead
     onAnswer(question, ok) returns the line shown under "Richtig!/Falsch" and
     the round ends straight in onFinish/onLeave without the result screen. */
  function startQuiz(preset) {
    var qs;
    if (preset) {
      qs = preset.questions.map(function (q) { return withOptions(q, preset.rnd); });
    } else {
      var pool = poolFor();
      if (!pool.length) return;
      var S = curSub(), keyOf = S && S.spread ? S.spread(setup.sub[setup.subject].mode) : null;
      qs = freshFirst(pool, Math.min(setup.count, pool.length), keyOf).map(function (q) { return withOptions(q); });
    }
    game = { qs: qs, i: 0, score: 0, correct: 0, streak: 0, bestStreak: 0, joker: true, answers: [], key: preset ? null : bestKey(), preset: preset || null,
      mixed: !preset && setup.subject === "fiqh" && setup.mode === "mixed" };
    showPlay();
    renderQuestion();
    window.scrollTo(0, 0);
  }
  function showPlay() {
    var preset = game.preset;
    showView("quiz");
    var learn = !!(preset && preset.learn);
    $("#quiz-play").classList.toggle("is-learn", learn);
    $("#quit-quiz").textContent = learn ? T("Pause") : preset ? T("Beenden (zählt so)") : T("Abbrechen");
    $("#quiz-setup").hidden = true;
    $("#quiz-result").hidden = true;
    $("#quiz-play").hidden = false;
  }
  $("#start-quiz").addEventListener("click", function () { startQuiz(); });

  function renderQuestion() {
    var item = game.qs[game.i];
    var t = TOPIC_BY_ID[item.src.t];
    game.answered = false;
    game.hidden = [];
    game.startedAt = Date.now();
    if (!game.preset) markMixSeen(item.src);

    $("#q-progress-text").textContent = (game.preset ? game.preset.label + " · " : "") + T("Frage {n} von {m}", { n: game.i + 1, m: game.qs.length });
    $("#q-bar").style.width = (game.i / game.qs.length * 100) + "%";
    $("#q-topic").textContent = t ? t.title : item.src.tt || "";
    $("#q-score").textContent = game.score;
    $("#q-streak").textContent = game.streak > 1 ? T("{n}er-Serie", { n: game.streak }) : "";
    $("#q-streak").hidden = game.streak < 2;
    setText($("#q-text"), item.src.q);
    renderArabicLine(item.src);
    renderIntro(item);
    $("#q-feedback").hidden = true;
    $("#joker").disabled = !game.joker;
    $("#joker").textContent = game.joker ? T("50:50-Joker") : T("Joker verbraucht");

    var letters = ["A", "B", "C", "D"];
    var box = $("#q-options");
    box.innerHTML = item.options.map(function (o, i) {
      return '<button type="button" class="option" data-opt="' + i + '"><span class="opt-key">' + letters[i] + "</span>" +
        '<span class="opt-text' + (arOnly(o.text) ? ' opt-ar" lang="ar" dir="rtl">' + esc(o.text) : '" dir="ltr">' + bidiHtml(o.text)) + "</span></button>";
    }).join("");
    $all(".option", box).forEach(function (b) {
      b.addEventListener("click", function () { answer(+b.getAttribute("data-opt")); });
    });
    if (game.preset && game.preset.learn) stopTimer(); else startTimer();
    var first = $(".option", box);
    if (first && document.activeElement && document.activeElement.classList.contains("option")) first.focus();
  }

  /* A learn round can explain a rule before its exercises: preset.intro(question, index) returns
     { title, html, first, fresh, n } or null. Where a rule starts (first), its explanation comes alone as
     a card – the exercises follow one after another once it is clicked away („Verstanden“). */
  function renderIntro(item) {
    var box = $("#q-intro"), play = $("#quiz-play");
    var intro = game.preset && game.preset.intro ? game.preset.intro(item.src, game.i) : null;
    game.introGate = false;
    play.classList.remove("intro-gate");
    if (!box) return;
    if (!intro) { box.hidden = true; box.innerHTML = ""; return; }
    box.hidden = false;
    game.introSeen = game.introSeen || {};
    if (intro.first && (intro.fresh || intro.always) && !game.introSeen[game.i]) {
      game.introGate = true;
      play.classList.add("intro-gate");
      box.className = "q-intro is-new";
      box.innerHTML = '<p class="q-intro-tag">' + esc(intro.fresh ? T("Neue Regel") : T("Die Regel – noch einmal lesen")) + "</p><h3>" + esc(intro.title) + '</h3><div class="q-intro-text">' + intro.html + "</div>" +
        '<button type="button" class="btn btn-primary" id="q-intro-go">' + esc(intro.n > 1 ? T("Verstanden – jetzt {n} Übungen dazu", { n: intro.n }) : T("Verstanden – jetzt die Übung dazu")) + "</button>";
      $("#q-intro-go").addEventListener("click", function () {
        game.introSeen[game.i] = true;
        if (game.preset.introDone) game.preset.introDone(item.src);
        renderIntro(item);
        var first = $(".option", $("#q-options"));
        if (first) first.focus({ preventScroll: true });
        $("#q-text").scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
      return;
    }
    /* after „Verstanden“ the exercises come on their own – no rule above them */
    box.hidden = true; box.innerHTML = "";
  }

  /* Arabic in questions and answers (Arabisch-Bereich): whole-Arabic text gets the Arabic
     font and right-to-left; mixed text finds its direction itself. */
  var AR_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
  function arOnly(s) { return AR_RE.test(s) && !/[A-Za-zÄÖÜäöüß]/.test(s); }
  /* Mixed text (German/English with Arabic words) always runs left to right; each Arabic
     run is isolated right to left. "auto" would take the direction of the first letter, so an
     explanation starting with an Arabic word came out mirrored (words and full stop swapped). */
  var AR_RUN = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF](?:[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF\s،؛؟]*[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF])?/g;
  function bidiHtml(s) {
    return esc(s).replace(AR_RUN, function (m) { return '<bdi lang="ar" dir="rtl">' + m + "</bdi>"; });
  }
  function setText(el, s) {
    s = s == null ? "" : String(s);
    if (arOnly(s)) { el.textContent = s; el.setAttribute("dir", "rtl"); }
    else { el.innerHTML = bidiHtml(s); el.setAttribute("dir", "ltr"); }
    el.classList.toggle("is-ar", arOnly(s));
    if (arOnly(s)) el.setAttribute("lang", "ar"); else el.removeAttribute("lang");
  }
  /* q.ar: an Arabic word or sentence shown large; q.arMark: index of the word to highlight,
     or a list of indices (e.g. two words for a Taǧwīd rule between them) – neighbours share one mark */
  function markedArabic(ar, mark) {
    var on = function (i) { return Array.isArray(mark) ? mark.indexOf(i) !== -1 : i === mark; };
    var ws = String(ar).split(/\s+/);
    return ws.map(function (w, i) {
      if (!on(i)) return esc(w);
      /* the full stop or comma after the last marked word stays outside the highlight */
      var last = !on(i + 1), m = last ? w.match(/^(.*?)([.،؛؟!?,:]*)$/) : [w, w, ""];
      return (on(i - 1) ? "" : "<mark>") + esc(m[1]) + (last ? "</mark>" + esc(m[2]) : "");
    }).join(" ");
  }
  function renderArabicLine(q) {
    var el = $("#q-ar");
    if (!el) return;
    el.hidden = !q.ar;
    if (!q.ar) { el.innerHTML = ""; return; }
    el.innerHTML = markedArabic(q.ar, q.arMark);
  }

  function startTimer() {
    stopTimer();
    var ring = $("#q-timer");
    function tick() {
      var left = Math.max(0, QUESTION_SECONDS - (Date.now() - game.startedAt) / 1000);
      $("#q-timer-text").textContent = Math.ceil(left);
      ring.style.setProperty("--p", (left / QUESTION_SECONDS).toFixed(3));
      ring.classList.toggle("low", left <= 8);
      if (left <= 0) stopTimer();
    }
    tick();
    timerId = setInterval(tick, 200);
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function useJoker() {
    if (!game || !game.joker || game.answered) return;
    game.joker = false;
    var item = game.qs[game.i];
    var wrong = [];
    item.options.forEach(function (o, i) { if (!o.correct) wrong.push(i); });
    shuffle(wrong).slice(0, 2).forEach(function (i) {
      var b = $('[data-opt="' + i + '"]');
      b.disabled = true; b.classList.add("struck");
      game.hidden.push(i);
    });
    $("#joker").disabled = true;
    $("#joker").textContent = T("Joker verbraucht");
  }
  $("#joker").addEventListener("click", useJoker);

  function answer(idx) {
    if (game.introGate) return;
    if (game.answered || game.hidden.indexOf(idx) !== -1) return;
    game.answered = true;
    stopTimer();
    var item = game.qs[game.i];
    var ok = item.options[idx].correct;
    var left = Math.max(0, QUESTION_SECONDS - (Date.now() - game.startedAt) / 1000);
    var gained = 0, timeBonus = 0, streakBonus = 0;
    if (ok) {
      game.streak += 1;
      game.bestStreak = Math.max(game.bestStreak, game.streak);
      game.correct += 1;
      timeBonus = Math.round(left / QUESTION_SECONDS * MAX_TIME_BONUS);
      streakBonus = Math.min(game.streak - 1, STREAK_CAP) * STREAK_STEP;
      gained = BASE_POINTS + timeBonus + streakBonus;
      game.score += gained;
    } else {
      game.streak = 0;
    }
    game.answers.push({ item: item, chosen: idx, ok: ok });
    if (!(game.preset && game.preset.learn)) noteForFolder(item.src, ok);
    if (game.preset && game.preset.onProgress) game.preset.onProgress(progress(false));
    var learnNote = game.preset && game.preset.onAnswer ? game.preset.onAnswer(item.src, ok) : "";
    game.last = { idx: idx, time: timeBonus, streak: streakBonus, note: learnNote || "" };
    showFeedback(item, idx, ok, timeBonus, streakBonus, learnNote);
  }

  function termScope(q) { return q.t === "arabisch" ? "a" : q.t === "tajwid" ? "t" : "f"; }
  function showFeedback(item, idx, ok, timeBonus, streakBonus, learnNote) {
    $all(".option").forEach(function (b) {
      var i = +b.getAttribute("data-opt");
      b.disabled = true;
      if (item.options[i].correct) b.classList.add("is-correct");
      else if (i === idx) b.classList.add("is-wrong");
    });

    var fb = $("#q-feedback");
    fb.hidden = false;
    fb.className = "feedback " + (ok ? "good" : "bad");
    var parts = [];
    if (ok) {
      parts.push("+" + BASE_POINTS);
      if (timeBonus) parts.push("+" + timeBonus + " " + T("Zeit"));
      if (streakBonus) parts.push("+" + streakBonus + " " + T("Serie"));
    }
    $("#fb-title").textContent = ok ? T("Richtig!") : T("Leider falsch");
    $("#fb-points").textContent = learnNote || (ok ? parts.join("  ") : T("Die richtige Antwort ist markiert."));
    setText($("#fb-text"), item.src.e);
    $("#fb-source").textContent = sourceLine(item.src);
    var dl = dalilHtml(item.src);
    $("#fb-dalil").innerHTML = dl;
    $("#fb-dalil").hidden = !dl;
    var wh = whyHtml(item.src, item.options, idx);
    $("#fb-why").innerHTML = wh;
    $("#fb-why").hidden = !wh;
    /* all technical terms of the question and its answers, in one box below the explanation */
    var th = termsHtml(item.src, item.options.map(function (o) { return o.text; }));
    $("#fb-terms").innerHTML = th;
    $("#fb-terms").hidden = !th;
    $("#next-q").textContent = game.i + 1 < game.qs.length ? T("Nächste Frage") : (game.preset && game.preset.learn ? T("Runde abschließen") : T("Ergebnis ansehen"));
    $("#q-score").textContent = game.score;
    $("#q-streak").textContent = game.streak > 1 ? T("{n}er-Serie", { n: game.streak }) : "";
    $("#q-streak").hidden = game.streak < 2;
    $("#q-bar").style.width = ((game.i + 1) / game.qs.length * 100) + "%";
    $("#next-q").focus({ preventScroll: true });
    fb.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  /* ---------- keeping a round across the language switch ----------
     Changing the language reloads the page (i18n.js). A running round is written to
     sessionStorage just before and set up again after the reload, now in the new language:
     the same questions (found by id), the same order of the answers, points, series, joker,
     the current question and – if it was already answered – its feedback.
     Rounds started by other modules carry preset.resume = { kind, args }; the module registers
     APP.onResume(kind, function (args, questions) -> preset or Promise) to rebuild its callbacks.
     A preset may bring its own questions (competition: the same fixed set again). */
  var RESUME_KEY = "fiqh:resume", resumers = {};
  function onResume(kind, fn) { resumers[kind] = fn; }
  function snapshot() {
    if (!game || $("#quiz-play").hidden) return null;
    var p = game.preset;
    if (p && !p.resume) return null;
    return {
      kind: p ? p.resume.kind : "", args: p ? p.resume.args || null : null, key: game.key, mixed: game.mixed,
      items: game.qs.map(function (it) { return { id: qid(it.src), o: it.options.map(function (o) { return o.i; }) }; }),
      i: game.i, score: game.score, correct: game.correct, streak: game.streak, bestStreak: game.bestStreak, joker: game.joker,
      hidden: game.hidden, last: game.answered ? game.last : null,
      answers: game.answers.map(function (a) { return [game.qs.indexOf(a.item), a.chosen, a.ok]; }),
      spent: Date.now() - game.startedAt, at: Date.now()
    };
  }
  window.addEventListener("fiqh:beforelang", function () {
    var snap = snapshot();
    try { if (snap) sessionStorage.setItem(RESUME_KEY, JSON.stringify(snap)); } catch (e) {}
  });
  function questionIndex() {
    var map = {};
    QUESTIONS.forEach(function (q) { map[qid(q)] = q; });
    var A = window.FIQH_ARABIC;
    if (A) A.allQuestions.forEach(function (q) { map[qid(q)] = q; });
    return map;
  }
  /* a line written in the old language (learn note) back into the new one */
  function relang(s) {
    var d = window.I18N_EN || {};
    if (!s || d[s] !== undefined) return s && T(s);
    for (var k in d) if (d[k] === s) return T(k);
    return s;
  }
  function relangLabel(s) { return String(s || "").split(" · ").map(relang).join(" · "); }
  function resume() {
    var s = null;
    try { s = JSON.parse(sessionStorage.getItem(RESUME_KEY) || "null"); sessionStorage.removeItem(RESUME_KEY); } catch (e) { s = null; }
    if (!s || !s.items || Date.now() - s.at > 30 * 60e3) return;
    var byId = questionIndex();
    var found = s.items.map(function (it) { return byId[it.id] || null; });
    var make = s.kind ? resumers[s.kind] : null;
    if (s.kind && !make) return;
    Promise.resolve(make ? make(s.args, found) : null).then(function (preset) {
      if (s.kind && !preset) return;
      if (game) return;   // a new round was started meanwhile
      var src = preset && preset.questions || found;
      if (src.length !== s.items.length || src.some(function (q, i) { return !q || q.a.length !== s.items[i].o.length; })) return;
      if (preset) preset.questions = src;
      var qs = src.map(function (q, i) {
        return { src: q, options: s.items[i].o.map(function (j) { return { text: q.a[j], correct: j === q.c, i: j }; }) };
      });
      game = { qs: qs, i: s.i, score: s.score, correct: s.correct, streak: s.streak, bestStreak: s.bestStreak, joker: s.joker,
        answers: s.answers.map(function (a) { return { item: qs[a[0]], chosen: a[1], ok: a[2] }; }),
        key: s.key, preset: preset || null, mixed: s.mixed };
      showPlay();
      renderQuestion();
      game.startedAt = Date.now() - (s.spent || 0);
      (s.hidden || []).forEach(function (i) {
        var b = $('[data-opt="' + i + '"]');
        if (b) { b.disabled = true; b.classList.add("struck"); game.hidden.push(i); }
      });
      if (!game.joker) { $("#joker").disabled = true; $("#joker").textContent = T("Joker verbraucht"); }
      if (s.last) {
        stopTimer();
        game.answered = true;
        game.last = s.last;
        var item = qs[game.i];
        showFeedback(item, s.last.idx, item.options[s.last.idx].correct, s.last.time, s.last.streak, relang(s.last.note));
      }
      window.scrollTo(0, 0);
    }, function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", resume);
  else setTimeout(resume, 0);

  /* „Warum falsch?“: q.why[i] explains why answer q.a[i] is wrong (Arabic questions, see arabic.js).
     options: the answers in the order shown (o.i = index in q.a); chosen: the tapped option, if any. */
  function whyHtml(q, options, chosen) {
    if (!q.why) return "";
    var letters = ["A", "B", "C", "D"];
    var rows = (options || q.a.map(function (t, i) { return { text: t, correct: i === q.c, i: i }; })).map(function (o, pos) {
      var r = !o.correct && q.why[o.i];
      if (!r) return "";
      var mine = pos === chosen;
      return '<li' + (mine ? ' class="is-mine"' : "") + '><span class="why-opt" dir="auto"><b>' + (options ? letters[pos] + " · " : "") + "</b>" + bidiHtml(o.text) + "</span>" +
        (mine ? ' <small class="why-me">' + esc(T("deine Antwort")) + "</small>" : "") + '<span class="why-r" dir="ltr">' + bidiHtml(r) + "</span></li>";
    }).filter(Boolean);
    if (!rows.length) return "";
    return '<details><summary class="fb-terms-h">' + esc(T("Warum die anderen Antworten nicht passen")) + "</summary><ul>" + rows.join("") + "</ul></details>";
  }

  /* Begriffe: the foreign technical terms in question, answers and explanation, explained
     after answering (glossar.js). Iʿrāb answers are Arabic grammar terms, so those are looked up too. */
  function termsHtml(q, answers) {
    if (!window.FIQH_TERMS) return "";
    var ar = q.t === "arabisch";
    var list = window.FIQH_TERMS([q.arMark != null ? "" : q.q].concat(answers || q.a || [], [q.e]), termScope(q), ar && q.arMark != null).slice(0, 8);
    if (!list.length) return "";
    return '<details><summary class="fb-terms-h">' + esc(T("Begriffe in dieser Frage")) + "</summary>" + list.map(function (t) {
      return '<p class="fb-term" dir="ltr"><b>' + bidiHtml(t[0]) + "</b> – " + bidiHtml(t[1]) + "</p>";
    }).join("") + "</details>";
  }

  /* Quiz and Wettbewerb feed the Fehlerordner (mistakes.js): a wrong answer puts the question in,
     a right one only counts for questions that are already in it, so the quiz never marks
     new questions as "gelernt". */
  function noteForFolder(q, ok) {
    var L = window.FIQH_LEARN;
    if (!L || !q._lid) return;
    var l = L.levelOf(q._lid);
    if (!ok || l === -1 || l === 1) L.recordId(q._lid, ok);
    else if (L.track) L.track(q._lid, ok);   // right answers count for the Lernstand all the same
  }

  $("#next-q").addEventListener("click", function () {
    if (!game) return;
    if (game.i + 1 < game.qs.length) { game.i += 1; renderQuestion(); }
    else showResult();
  });
  $("#quit-quiz").addEventListener("click", function () {
    stopTimer();
    var g = game;
    game = null;
    if (g && g.preset) { g.preset.onFinish(progressOf(g, true)); g.preset.onLeave(); }
    else renderSetup();
  });

  /* preset.carry: what the rounds before answered when a learn round went on by itself (preset.next) –
     so the summary after „Pause“ counts from the start */
  function progressOf(g, done) {
    var c = g.preset && g.preset.carry || { answered: 0, correct: 0, wrong: [] };
    return {
      score: g.score, correct: c.correct + g.correct, answered: c.answered + g.answers.length, total: g.qs.length, done: !!done,
      wrong: c.wrong.concat(g.answers.filter(function (a) { return !a.ok; }).map(function (a) { return a.item.src; }))
    };
  }
  function progress(done) { return progressOf(game, done); }

  function maxScore(n) {
    var s = 0;
    for (var k = 1; k <= n; k++) s += BASE_POINTS + MAX_TIME_BONUS + Math.min(k - 1, STREAK_CAP) * STREAK_STEP;
    return s;
  }

  function rankFor(ratio) {
    if (ratio === 1) return { name: T("Mā schāʾ Allāh – alles richtig!"), note: T("Du beherrschst dieses Gebiet. Probier den gemischten Modus mit 15 Fragen.") };
    if (ratio >= 0.8) return { name: T("Sehr gut (Mutqin)"), note: T("Nur noch Kleinigkeiten – schau dir die markierten Fragen an.") };
    if (ratio >= 0.5) return { name: T("Auf gutem Weg (Mutawassiṭ)"), note: T("Lies die Abschnitte zu deinen Fehlern im Nachschlagen nach und versuch es erneut.") };
    return { name: T("Am Anfang des Weges (Mubtadiʾ)"), note: T("„Wer sich auf den Weg macht, um Wissen zu erlangen, dem erleichtert Allah den Weg ins Paradies.“") };
  }

  function showResult() {
    stopTimer();
    if (game.preset && game.preset.learn) {
      var g = game;
      game = null;
      $("#quiz-play").hidden = true;
      g.preset.onFinish(progressOf(g, true));
      /* a lesson goes on with its next round straight away – until it is learned or „Pause“ is pressed */
      var nxt = g.preset.next ? g.preset.next(progressOf(g, true)) : null;
      if (nxt) { var pr = progressOf(g, true); nxt.carry = { answered: pr.answered, correct: pr.correct, wrong: pr.wrong }; startQuiz(nxt); return; }
      g.preset.onLeave();
      return;
    }
    $("#quiz-play").hidden = true;
    $("#quiz-result").hidden = false;
    var total = game.qs.length;
    var ratio = game.correct / total;
    var rank = rankFor(ratio);
    var stars = ratio === 1 ? 3 : ratio >= 0.6 ? 2 : ratio > 0 ? 1 : 0;

    var prev = game.key ? store(game.key) : null;
    var isBest = !!game.key && (!prev || game.score > prev.score);
    if (isBest) store(game.key, { score: game.score, correct: game.correct, total: total });
    if (game.preset) game.preset.onFinish(progress(true));
    else emit("finish", { score: game.score, correct: game.correct, total: total, mode: setup.mode });
    $("#again").hidden = !!game.preset;
    $("#to-setup").textContent = game.preset ? game.preset.nextLabel || T("Zur Rangliste") : T("Anderes Thema wählen");

    $("#r-score").textContent = game.score;
    $("#r-max").textContent = T("von max. {n} Punkten", { n: maxScore(total) });
    $("#r-correct").textContent = game.correct + " / " + total;
    $("#r-streak").textContent = game.bestStreak;
    $("#r-rank").textContent = rank.name;
    $("#r-note").textContent = rank.note;
    $("#r-best").hidden = !isBest || game.score === 0;
    $all(".star").forEach(function (s, i) { s.classList.toggle("on", i < stars); });

    var wrong = game.answers.filter(function (a) { return !a.ok; });
    resultWrong = { qs: wrong.map(function (a) { return a.item.src; }), back: game.preset ? "wettbewerb" : "quiz" };
    var rm = $("#r-mistakes");
    rm.hidden = !(window.FIQH_MISTAKES && wrong.length) || !!(game.preset && game.preset.nextLabel);
    rm.textContent = T("Fehler wiederholen ({n})", { n: wrong.length });
    $("#review-title").textContent = wrong.length ? T("Zum Nachlesen ({n})", { n: wrong.length }) : T("Alle Antworten richtig");
    $("#review").innerHTML = wrong.map(function (a) {
      var right = a.item.options.filter(function (o) { return o.correct; })[0].text;
      var t = TOPIC_BY_ID[a.item.src.t];
      return '<li class="review-item"><p class="rv-q">' + esc(a.item.src.q) + "</p>" +
        '<p class="rv-a"><span class="rv-label bad">' + T("Deine Antwort") + "</span> " + esc(a.item.options[a.chosen].text) + "</p>" +
        '<p class="rv-a"><span class="rv-label good">' + T("Richtig") + "</span> " + esc(right) + "</p>" +
        '<p class="rv-e">' + esc(a.item.src.e) + "</p>" +
        '<p class="fb-source">' + esc(sourceLine(a.item.src)) + "</p>" +
        (dalilHtml(a.item.src) ? '<ul class="fb-dalil">' + dalilHtml(a.item.src) + "</ul>" : "") +
        (t ? '<button type="button" class="linkish" data-review-topic="' + t.id + '"' +
          (t.sections[a.item.src.s] ? ' data-review-sec="' + a.item.src.s + '"' : "") + ">" + T("Im Nachschlagen öffnen:") + " " +
          esc(t.title + (t.sections[a.item.src.s] ? " › " + t.sections[a.item.src.s].h : "")) + "</button>" : "") + "</li>";
    }).join("");
    $all("[data-review-topic]").forEach(function (b) {
      b.addEventListener("click", function () {
        showView("nachschlagen");
        $("#search").value = "";
        var id = b.getAttribute("data-review-topic"), sec = b.getAttribute("data-review-sec");
        openTopic(id);
        window.scrollTo(0, 0);
        var el = sec !== null && document.getElementById("sec-" + id + "-" + sec);
        if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80);
      });
    });
    window.scrollTo(0, 0);
  }

  var resultWrong = null;
  $("#r-mistakes").addEventListener("click", function () {
    if (!resultWrong || !window.FIQH_MISTAKES) return;
    game = null;
    window.FIQH_MISTAKES.practice(resultWrong.qs, T("Fehler aus dem Quiz"), resultWrong.back);
  });
  $("#again").addEventListener("click", function () { startQuiz(); });
  $("#to-setup").addEventListener("click", function () {
    var g = game;
    game = null;
    if (g && g.preset) { g.preset.onLeave(); return; }
    renderSetup(); window.scrollTo(0, 0);
  });

  /* ---------- small API for social.js ---------- */
  var listeners = {};
  function emit(name, data) {
    (listeners[name] || []).forEach(function (fn) { try { fn(data); } catch (e) { console.error(e); } });
  }
  window.FIQH_APP = {
    TOPICS: TOPICS, QUESTIONS: QUESTIONS, TOPIC_BY_ID: TOPIC_BY_ID, GROUPS: GROUPS, fiqhOff: FIQH_OFF,
    esc: esc, markedArabic: markedArabic, bidiHtml: bidiHtml, arOnly: arOnly, store: store, sourceLine: sourceLine, dalilHtml: dalilHtml, termsHtml: termsHtml, whyHtml: whyHtml, shuffle: shuffle, pickQuestions: pickQuestions, maxScore: maxScore,
    showView: showView, tabOf: TAB_OF, startQuiz: startQuiz, onResume: onResume, relang: relangLabel, renderSetup: renderSetup, openTopic: openTopic,
    isPlaying: function () { return !!game && !$("#quiz-play").hidden; },
    on: function (name, fn) { (listeners[name] = listeners[name] || []).push(fn); }
  };

  document.addEventListener("keydown", function (e) {
    if (views.quiz.hidden || !game || $("#quiz-play").hidden) return;
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    var k = e.key.toLowerCase();
    var map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
    if (game.introGate) { if (k === "enter" && $("#q-intro-go")) { e.preventDefault(); $("#q-intro-go").click(); } return; }
    if (!game.answered && map.hasOwnProperty(k)) { e.preventDefault(); answer(map[k]); }
    else if (game.answered && (k === "enter" || k === " ") && document.activeElement !== $("#next-q")) { e.preventDefault(); $("#next-q").click(); }
  });

  /* ---------- boot ---------- */
  $("#stat-topics").textContent = TOPICS.length;
  $("#stat-questions").textContent = QUESTIONS.length;
  $("#stat-sections").textContent = TOPICS.reduce(function (n, t) { return n + t.sections.length; }, 0);

  /* Fiqh is being rebuilt: Nachschlagen and Lernen show a notice instead of their content */
  if (FIQH_OFF) ["view-lookup", "view-learn"].forEach(function (id) {
    var sec = document.getElementById(id);
    if (!sec) return;
    Array.prototype.forEach.call(sec.children, function (c) { if (!c.classList.contains("subject-bar")) c.hidden = true; });
    var box = document.createElement("div");
    box.className = "wrap fiqh-rebuild";
    box.innerHTML = '<div class="panel"><p class="eyebrow">Fiqh <span lang="ar" dir="rtl">الفقه</span></p><h2>' + T("Fiqh wird neu aufgebaut") + "</h2>" +
      "<p>" + T("Die bisherigen Inhalte wurden entfernt. Fiqh kommt bald mit einer neuen Quelle zurück – mit neuen Themen zum Nachschlagen, Lernen und für das Quiz.") + "</p>" +
      '<button type="button" class="btn btn-primary" data-go="start">' + T("Zu den Fächern") + "</button></div>";
    box.querySelector("[data-go]").addEventListener("click", function () { showView("start"); window.scrollTo(0, 0); });
    sec.appendChild(box);
  });
  if (TOPICS.length) { renderTopicNav(); showOverview(); }
  renderSetup();
  var hash = (location.hash || "").replace("#", "");
  showView(views[hash] ? hash : (store("view") || "start"), false);
  window.addEventListener("hashchange", function () {
    var h = (location.hash || "").replace("#", "");
    if (views[h] && views[h].hidden) { showView(h, false); window.scrollTo(0, 0); }
  });
})();
