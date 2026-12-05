/* Arabische Fachbegriffe statt deutscher Grammatikwörter.
   window.MADINA_BEGRIFFE.text(s)      – ein Erklärungstext: „im Genitiv“ → „مَجْرُور“, „des Indikativs“ → „des رَفْع“,
                                         „Khabar“ → „خَبَر“, „Ḍamma“ → „ضَمَّة“ …
   window.MADINA_BEGRIFFE.question(q)  – eine Frage (q, a, e, why); die Antworten nur, wenn sie danach noch alle verschieden sind.
   Die Daten bleiben deutsch: Die Kennungen der Fragen (Lernstand) hängen am Originaltext, ersetzt wird erst
   beim Aufbau der Fragen und Regeln (arabic.js, irabgen.js), also nach dem Berechnen der Kennungen.
   Vokabel- und Übersetzungsfragen bleiben unberührt – dort sind die deutschen Wörter Bedeutungen, keine Fachbegriffe.
   Eingefügte arabische Begriffe stehen zwischen zwei LRM (U+200E), wenn der Text auch lateinische Buchstaben hat:
   So verschmilzt ein Begriff nicht mit einem benachbarten arabischen Wort zu einem rechtsläufigen Block. */
(function () {
  "use strict";
  var LET = "A-Za-zÀ-ÖØ-öø-ÿĀ-ɏḀ-ỿʿʾ";
  var O = "\uE000", C = "\uE001";                // marks around inserted terms until the end
  function m(t) { return O + t + C; }
  var RULES = [];
  /* src: a regular expression for whole words; fn gets its groups and returns the replacement */
  function rule(src, fn) {
    RULES.push([new RegExp("(^|[^" + LET + "])" + src + "(?![" + LET + "])", "g"), typeof fn === "function" ? fn : function () { return m(fn); }]);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------- Fälle und Modi ----------
     Zustand („steht im Genitiv“, „ist Jussiv“) → مَجْرُور / مَجْزُوم …; nach einem Artikel („des Indikativs“) → das Nomen رَفْع … */
  var ADJ = { Nominativ: "مَرْفُوع", Indikativ: "مَرْفُوع", Akkusativ: "مَنْصُوب", Subjunktiv: "مَنْصُوب", Genitiv: "مَجْرُور", Jussiv: "مَجْزُوم" };
  var NOUN = { Nominativ: "رَفْع", Indikativ: "رَفْع", Akkusativ: "نَصْب", Subjunktiv: "نَصْب", Genitiv: "جَرّ", Jussiv: "جَزْم" };
  var CASE = "(Nominativ|Indikativ|Akkusativ|Subjunktiv|Genitiv|Jussiv)(?:s|es)?";
  var PART = "(Zeichen|zeichen|Endung|endung|Endungen|endungen|Form|form|Formen|formen|Stelle|stelle|Partikel|Muster|muster|Vorsilben|Pronomen|pronomen|Verb|Spalte)";

  rule("(?:das )?Vorhandensein des nūn", "ثُبُوت النُّون");
  rule("(?:der |den |dem )?Wegfall des nūn", "حَذْف النُّون");
  rule("Genitivverbindung(?:en)?", "إِضَافَة");
  rule("Adjektiv(?:s)? \\((?:Naʿt|naʿt)\\)", "نَعْت");
  rule("Diptot(?:a|on|en)", "مَمْنُوع مِنَ الصَّرْف");
  rule("Präpositionalgruppe(?:n)?", "جَارّ وَمَجْرُور");
  rule("Präposition(?:en)?", "حَرْف جَرّ");
  rule("Indikativ-n", "نُون الرَّفْع");
  rule("Nominativ-Dual", "مُثَنًّى مَرْفُوع");
  rule("Dual-Akkusativ", "مُثَنًّى مَنْصُوب");
  rule("Jussiv-Präsens", "مُضَارِع مَجْزُوم");
  rule(CASE + "-?Tanwīn", function (c) { return m("تَنْوِين") + " des " + m(NOUN[c]); });
  rule(CASE + "-?" + PART, function (c, p) { return cap(p) + " des " + m(NOUN[c]); });
  rule("(steht|stehen|ist|sind|bleibt|bleiben|wird|werden|war|waren) im " + CASE, function (v, c) { return v + " " + m(ADJ[c]); });
  rule("im " + CASE + " (steht|stehen)", function (c, v) { return m(ADJ[c]) + " " + (v === "steht" ? "ist" : "sind"); });
  rule("im " + CASE, function (c) { return m(ADJ[c]); });
  rule("([Dd]er|[Dd]ie|[Dd]as|den|dem|des|[Ee]in|[Ee]ine|einen|eines|einem|[Kk]ein|[Kk]eine|keinen|keines|keinem) " + CASE, function (a, c) { return a + " " + m(NOUN[c]); });
  rule(CASE, function (c) { return m(ADJ[c]); });

  /* ---------- Satzteile, Wortarten, Zahl, Zeit ---------- */
  rule("gesunde[nrsm]? (?:männliche[nrsm]?|maskuline[nrsm]?) Plural(?:s|e)?", "جَمْع مُذَكَّر سَالِم");
  rule("gesunde[nrsm]? (?:weibliche[nrsm]?|feminine[nrsm]?) Plural(?:s|e)?", "جَمْع مُؤَنَّث سَالِم");
  rule("gebrochene[nrsm]? Plural(?:s|e)?", "جَمْع تَكْسِير");
  rule("Objekt-?[Pp]ronomen", function () { return m("ضَمِير") + " als " + m("مَفْعُول بِهِ"); });
  rule("Futur-Verneinung", function () { return m("نَفْي") + " des " + m("مُسْتَقْبَل"); });
  rule("Plural-Adjektiv(?:e|en)?", function () { return m("صِفَة") + " im " + m("جَمْع"); });
  rule("Dual-Adjektiv(?:e|en)?", function () { return m("صِفَة") + " im " + m("مُثَنًّى"); });
  var TERMS = [
    ["Perfekt", "مَاضِي", "(?:s|e)?"], ["Präsens", "مُضَارِع", ""], ["Imperativ", "أَمْر", "(?:s|e|en)?"], ["Futur", "مُسْتَقْبَل", "(?:s)?"],
    ["Dual", "مُثَنًّى", "(?:s|e)?"], ["Plural", "جَمْع", "(?:s|e|en)?"], ["Singular", "مُفْرَد", "(?:s|e)?"],
    ["Adjektiv", "صِفَة", "(?:s|e|en)?"], ["Prädikat", "خَبَر", "(?:s|e|en)?"], ["Objekt", "مَفْعُول بِهِ", "(?:s|e|en)?"],
    ["Verbalsatz", "جُمْلَة فِعْلِيَّة", "(?:es)?"], ["Verbalsätze", "جُمَل فِعْلِيَّة", "(?:n)?"],
    ["Nominalsatz", "جُمْلَة اسْمِيَّة", "(?:es)?"], ["Nominalsätze", "جُمَل اسْمِيَّة", "(?:n)?"],
    ["Verneinungspartikel", "حَرْف نَفْي", "(?:n)?"], ["Verneinung", "نَفْي", "(?:en)?"],
    ["Relativpronomen", "اسْم مَوْصُول", ""], ["Demonstrativpronomen", "اسْم إِشَارَة", ""], ["Demonstrativ", "اسْم إِشَارَة", "(?:um|a|e|en|s)?"],
    ["Personalpronomen", "ضَمِير", ""], ["Fragepartikel", "حَرْف اسْتِفْهَام", "(?:n)?"]
  ];
  TERMS.forEach(function (t) {
    rule(t[0] + t[2] + "-?" + PART, function (p) { return cap(p) + " des " + m(t[1]); });
    rule(t[0] + t[2], t[1]);
  });

  /* ---------- Umschrift → arabische Schrift ---------- */
  rule("(Kasra|Fatḥa|Ḍamma)-Tanwīn", function (v) { return m("تَنْوِين") + " mit " + m({ Kasra: "كَسْرَة", "Fatḥa": "فَتْحَة", "Ḍamma": "ضَمَّة" }[v]); });
  [
    ["Muḍāf ilaihi", "مُضَاف إِلَيْهِ"], ["Mafʿūl bih[iī]", "مَفْعُول بِهِ"], ["Mafʿūl fīhi", "مَفْعُول فِيهِ"], ["Mafʿūl", "مَفْعُول"],
    ["ismu inna", "اسْم إِنَّ"], ["khabaru inna", "خَبَر إِنَّ"], ["ismu kāna", "اسْم كَانَ"], ["khabaru kāna", "خَبَر كَانَ"],
    ["ismu laisa", "اسْم لَيْسَ"], ["khabaru laisa", "خَبَر لَيْسَ"],
    ["Hamza(?:t|tu) (?:a)?l-waṣl", "هَمْزَة الْوَصْل"], ["Hamza(?:t|tu) (?:a)?l-qaṭʿ", "هَمْزَة الْقَطْع"],
    ["[Mm]arfūʿ", "مَرْفُوع"], ["[Mm]anṣūb", "مَنْصُوب"], ["[Mm]ajrūr|majrur", "مَجْرُور"], ["[Mm]ajzūm", "مَجْزُوم"], ["[Mm]abnī", "مَبْنِيّ"],
    ["Iḍāfa", "إِضَافَة"], ["Mubtadaʾ", "مُبْتَدَأ"], ["[Kk]habar(?:s)?", "خَبَر"], ["Fāʿil(?:s)?", "فَاعِل"], ["[Mm]uḍāriʿ", "مُضَارِع"], ["[Mm]āḍī", "مَاضِي"],
    ["Muḍāf(?:s)?", "مُضَاف"], ["[Nn]aʿt(?:s)?", "نَعْت"], ["Manʿūt(?:s)?", "مَنْعُوت"], ["Maṣdar(?:s)?", "مَصْدَر"],
    ["Ḍamma(?:s)?", "ضَمَّة"], ["Fatḥa(?:s)?", "فَتْحَة"], ["Kasra(?:s)?", "كَسْرَة"], ["Sukūn(?:s)?", "سُكُون"], ["Tanwīn(?:s)?", "تَنْوِين"],
    ["Shadda|Šadda", "شَدَّة"], ["Iʿrāb(?:s)?", "إِعْرَاب"], ["Ism", "اسْم"], ["[Aa]mr", "أَمْر"]
  ].forEach(function (t) { rule("(?:" + t[0] + ")", t[1]); });

  /* ---------- aufräumen ---------- */
  var AR = "\u0600-\u06FF";
  function norm(s) {
    return String(s).replace(/[\u064B-\u0652\u0670\u0640*\s\uE000\uE001]/g, "").replace(/^ال/, "").replace(/[ىي]$/, "ي");
  }
  var DUP = new RegExp("((?:\\*\\*)?)" + O + "([^" + C + "]+)" + C + "((?:\\*\\*)?)\\s*\\(((?:\\*\\*)?)" + O + "?([" + AR + "\\s]+?)" + C + "?((?:\\*\\*)?)\\)", "g");
  var DUP2 = new RegExp("((?:\\*\\*)?)([" + AR + "][" + AR + "\\s]*[" + AR + "])((?:\\*\\*)?)\\s*\\(((?:\\*\\*)?)" + O + "([^" + C + "]+)" + C + "((?:\\*\\*)?)\\)", "g");
  var SUBJ = new RegExp("Subjekt(?:e|s)?\\s*\\(((?:\\*\\*)?)" + O + "([^" + C + "]+)" + C + "((?:\\*\\*)?)\\)", "g");
  var LATIN = /[A-Za-zÀ-ÖØ-öø-ÿ]/;

  function text(s) {
    if (s == null || typeof s !== "string" || !/[A-Za-zḌḍṭṣ]/.test(s)) return s;
    var out = s;
    RULES.forEach(function (r) {
      out = out.replace(r[0], function () {
        var a = Array.prototype.slice.call(arguments, 0, -2);
        return a[1] + r[1].apply(null, a.slice(2));
      });
    });
    if (out.indexOf(O) === -1) return s;
    /* „**majzūm** (Jussiv)“ → „**مَجْزُوم**“; „Subjekt (Mubtadaʾ)“ → „مُبْتَدَأ“ */
    out = out.replace(DUP, function (all, b1, t1, b2, b3, t2, b4) { return norm(t1) === norm(t2) ? b1 + m(t1) + b2 : all; })
      .replace(DUP2, function (all, b1, t1, b2, b3, t2, b4) { return norm(t1) === norm(t2) ? b1 + t1 + b2 : all; })
      .replace(SUBJ, function (all, b1, t, b2) { return b1 + m(t) + b2; });
    var lrm = LATIN.test(out.replace(new RegExp(O + "[^" + C + "]*" + C, "g"), "")) ? "\u200E" : "";
    return out.replace(/[\uE000\uE001]/g, lrm);
  }
  function distinct(list) {
    var seen = {};
    return list.every(function (x) { var k = String(x).replace(/\u200E/g, "").replace(/\s+/g, " ").trim(); if (seen[k]) return false; seen[k] = 1; return true; });
  }
  function question(q) {
    if (!q || q._begriffe) return q;
    q._begriffe = 1;
    q.q = text(q.q);
    q.e = text(q.e);
    q.srcText = text(q.srcText);
    if (Array.isArray(q.a)) {
      var a = q.a.map(text);
      if (distinct(a)) q.a = a;
    }
    if (Array.isArray(q.why)) q.why = q.why.map(text);
    return q;
  }
  window.MADINA_BEGRIFFE = { text: text, question: question };
})();
