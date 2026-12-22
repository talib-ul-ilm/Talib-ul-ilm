/* Sprechen (tab in Arabisch): a spoken conversation with a person (NPC) in a chosen scene.
   The NPC speaks (speechSynthesis, Arabic voice of the device), the learner presses the microphone
   and answers aloud (SpeechRecognition, "ar-SA"). A small dialogue engine – not a generative AI –
   understands the answer: greeting, name, how one is, age (digits or number words), country
   (also as nisba: أَلْمَانِيٌّ), city; it reacts to what was said („تَشَرَّفْنَا يَا أَحْمَدُ“) and goes on.
   Not understood: the NPC asks again, after a failed try the example answer is shown, after three
   the conversation goes on without the point. Brothers talk with a brother, sisters with a sister
   ({m|f} in the texts). Level 1 (beginners): greeting and getting to know each other; more levels follow.
   Best result per scene in fiqh:talk. FIQH_TALK.say(text) feeds an answer as if spoken (tests, typing). */
(function () {
  "use strict";
  var APP = window.FIQH_APP;
  if (!APP) return;
  var esc = APP.esc, T = window.T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined ? v[k] : m; }) : s; };
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var TTS = window.speechSynthesis || null;

  /* ---------- Arabic text helpers ---------- */
  function norm(s) {
    return String(s || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      .replace(/[.,!?؟،؛:"'«»()\-]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  }
  function words(s) { return norm(s).split(" ").filter(Boolean); }
  /* does the text contain one of the phrases? single words must match a whole word (also with و/ف/ب before it) */
  function has(s, list) {
    var n = " " + norm(s) + " ", ws = words(s);
    return list.some(function (x) {
      var k = norm(x);
      if (k.indexOf(" ") !== -1) return n.indexOf(k) !== -1;
      return ws.some(function (w) { return w === k || w === "و" + k || w === "ف" + k || w === "ب" + k; });
    });
  }
  /* {m|f}: the form for a brother or a sister */
  function g(s, gender) { return String(s).replace(/\{([^|{}]*)\|([^{}]*)\}/g, function (m, a, b) { return gender === "f" ? b : a; }); }

  /* numbers: digits or words, 1–120 */
  var UNITS = { "واحد": 1, "احد": 1, "واحده": 1, "اثنان": 2, "اثنين": 2, "اثنا": 2, "اثني": 2, "اثنتان": 2, "اثنتين": 2, "ثلاث": 3, "ثلاثه": 3, "اربع": 4, "اربعه": 4,
    "خمس": 5, "خمسه": 5, "ست": 6, "سته": 6, "سبع": 7, "سبعه": 7, "ثمان": 8, "ثماني": 8, "ثمانيه": 8, "تسع": 9, "تسعه": 9, "عشر": 10, "عشره": 10 };
  var TENS = { "عشرون": 20, "عشرين": 20, "ثلاثون": 30, "ثلاثين": 30, "اربعون": 40, "اربعين": 40, "خمسون": 50, "خمسين": 50, "ستون": 60, "ستين": 60,
    "سبعون": 70, "سبعين": 70, "ثمانون": 80, "ثمانين": 80, "تسعون": 90, "تسعين": 90, "مائه": 100, "ميه": 100, "مئه": 100 };
  function number(s) {
    var d = /\d{1,3}/.exec(norm(s));
    if (d) return +d[0];
    var ws = words(s), sum = 0, any = false;
    for (var i = 0; i < ws.length; i++) {
      var w = ws[i];
      if (w.length > 2 && w[0] === "و" && (UNITS[w.slice(1)] || TENS[w.slice(1)])) w = w.slice(1);
      if (TENS[w]) { sum += TENS[w]; any = true; }
      else if (UNITS[w]) {
        if (UNITS[w] < 10 && (ws[i + 1] === "عشر" || ws[i + 1] === "عشره")) { sum += 10 + UNITS[w]; i++; }
        else sum += UNITS[w];
        any = true;
      }
    }
    return any && sum > 0 ? sum : null;
  }
  function years(n) {
    var ar = String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; });
    if (n === 1) return "سَنَةٌ وَاحِدَةٌ";
    if (n === 2) return "سَنَتَانِ";
    return ar + " " + (n >= 3 && n <= 10 ? "سَنَوَاتٍ" : "سَنَةً");
  }

  /* countries [vowelled, spellings and nisba (normalised later)] and cities */
  var COUNTRIES = [
    ["أَلْمَانِيَا", "المانيا", "الماني"], ["النِّمْسَا", "النمسا", "نمساوي"], ["سُوِيسْرَا", "سويسرا", "سويسري"], ["تُرْكِيَا", "تركيا", "تركي"],
    ["الْمَغْرِبُ", "المغرب", "مغربي"], ["مِصْرُ", "مصر", "مصري"], ["سُورِيَا", "سوريا", "سوري"], ["الْعِرَاقُ", "العراق", "عراقي"], ["فِلَسْطِينُ", "فلسطين", "فلسطيني"],
    ["لُبْنَانُ", "لبنان", "لبناني"], ["الْأُرْدُنُّ", "الاردن", "اردني"], ["السُّعُودِيَّةُ", "السعوديه", "سعودي"], ["الْجَزَائِرُ", "الجزائر", "جزائري"], ["تُونُسُ", "تونس", "تونسي"],
    ["لِيبِيَا", "ليبيا", "ليبي"], ["الْيَمَنُ", "اليمن", "يمني"], ["الصُّومَالُ", "الصومال", "صومالي"], ["السُّودَانُ", "السودان", "سوداني"], ["أَفْغَانِسْتَانُ", "افغانستان", "افغاني"],
    ["بَاكِسْتَانُ", "باكستان", "باكستاني"], ["الْبُوسْنَةُ", "البوسنه", "بوسني"], ["أَلْبَانِيَا", "البانيا", "الباني"], ["كُوسُوفُو", "كوسوفو", "كوسوفي"], ["إِيرَانُ", "ايران", "ايراني"],
    ["الْهِنْدُ", "الهند", "هندي"], ["بَنْغْلَادِيش", "بنغلاديش", "بنغالي"], ["إِنْدُونِيسِيَا", "اندونيسيا", "اندونيسي"], ["مَالِيزِيَا", "ماليزيا", "ماليزي"], ["أَمْرِيكَا", "امريكا", "امريكي"],
    ["بِرِيطَانِيَا", "بريطانيا", "بريطاني"], ["فَرَنْسَا", "فرنسا", "فرنسي"], ["هُولَنْدَا", "هولندا", "هولندي"], ["بَلْجِيكَا", "بلجيكا", "بلجيكي"], ["الشِّيشَانُ", "الشيشان", "شيشاني"],
    ["إِرِيتْرِيَا", "اريتريا", "اريتري"], ["الْكُوَيْتُ", "الكويت", "كويتي"], ["قَطَرُ", "قطر", "قطري"], ["الْإِمَارَاتُ", "الامارات", "اماراتي"], ["عُمَانُ", "عمان", "عماني"],
    ["كُرْدِسْتَانُ", "كردستان", "كردي"], ["نَيْجِيرِيَا", "نيجيريا", "نيجيري"], ["السِّنِغَالُ", "السنغال", "سنغالي"], ["مُورِيتَانِيَا", "موريتانيا", "موريتاني"], ["إِثْيُوبِيَا", "اثيوبيا", "اثيوبي"],
    ["إِيطَالِيَا", "ايطاليا", "ايطالي"], ["إِسْبَانِيَا", "اسبانيا", "اسباني"], ["بُولَنْدَا", "بولندا", "بولندي"], ["رُوسِيَا", "روسيا", "روسي"], ["كَنَدَا", "كندا", "كندي"],
    ["الدِّنْمَارْكُ", "الدنمارك", "دنماركي"], ["السُّوَيْدُ", "السويد", "سويدي"], ["الْيُونَانُ", "اليونان", "يوناني"], ["مَقْدُونِيَا", "مقدونيا", "مقدوني"], ["صِرْبِيَا", "صربيا", "صربي"]
  ];
  var CITIES = [
    ["بَرْلِين", "برلين"], ["هَامْبُورْغ", "هامبورغ", "هامبورج"], ["مِيُونِخ", "ميونخ", "ميونيخ", "مونيخ"], ["كُولُونْيَا", "كولونيا", "كولن", "كولون"], ["فْرَانْكْفُورْت", "فرانكفورت"],
    ["شْتُوتْغَارْت", "شتوتغارت", "شتوتجارت"], ["دُوسِلْدُورْف", "دوسلدورف"], ["دُورْتْمُونْد", "دورتموند"], ["إِيسِن", "ايسن", "اسن"], ["بْرِيمِن", "بريمن"], ["لَايْبْزِيغ", "لايبزيغ", "لايبزغ"],
    ["دْرِيسْدِن", "دريسدن"], ["هَانُوفَر", "هانوفر"], ["نُورِنْبِيرْغ", "نورنبيرغ", "نورنبرغ"], ["بُون", "بون"], ["دُويسْبُورْغ", "دويسبورغ"], ["بُوخُوم", "بوخوم"], ["فُوبِرْتَال", "فوبرتال"],
    ["بِيلِيفِيلْد", "بيليفيلد"], ["مَانْهَايْم", "مانهايم"], ["كَارْلْسْرُوهِه", "كارلسروه"], ["آخِن", "اخن", "آخن"], ["مُونْسْتَر", "مونستر"], ["فِيسْبَادِن", "فيسبادن"], ["مَايْنْتْس", "ماينتس"],
    ["أُوغْسْبُورْغ", "اوغسبورغ"], ["كِيل", "كيل"], ["فْرَايْبُورْغ", "فرايبورغ"], ["فِيِينَّا", "فيينا"], ["زِيُورِخ", "زيورخ"], ["مَكَّةُ", "مكه"], ["الْمَدِينَةُ", "المدينه"], ["الرِّيَاضُ", "الرياض"],
    ["جُدَّةُ", "جده"], ["الْقَاهِرَةُ", "القاهره"], ["الْإِسْكَنْدَرِيَّةُ", "الاسكندريه"], ["دِمَشْقُ", "دمشق"], ["حَلَبُ", "حلب"], ["بَغْدَادُ", "بغداد"], ["الْمَوْصِلُ", "الموصل"],
    ["الْقُدْسُ", "القدس"], ["غَزَّةُ", "غزه"], ["عَمَّانُ", "عمان"], ["بَيْرُوتُ", "بيروت"], ["إِسْطَنْبُولُ", "اسطنبول"], ["أَنْقَرَةُ", "انقره"], ["الرِّبَاطُ", "الرباط"],
    ["الدَّارُ الْبَيْضَاءُ", "الدار البيضاء"], ["فَاسُ", "فاس"], ["طَنْجَةُ", "طنجه"], ["الْجَزَائِرُ", "الجزائر"], ["تُونُسُ", "تونس"], ["طَرَابُلُسُ", "طرابلس"], ["صَنْعَاءُ", "صنعاء"],
    ["الْخُرْطُومُ", "الخرطوم"], ["مَقَدِيشُو", "مقديشو"], ["كَابُل", "كابل"], ["لَاهُور", "لاهور"], ["كَرَاتْشِي", "كراتشي"], ["سَرَايِيفُو", "سراييفو"], ["بْرِيشْتِينَا", "بريشتينا"],
    ["طِهْرَانُ", "طهران"], ["لَنْدَن", "لندن"], ["بَارِيس", "باريس"], ["أَمْسْتِرْدَام", "امستردام"], ["بْرُوكْسِل", "بروكسل"], ["دُبَيّ", "دبي"], ["الدَّوْحَةُ", "الدوحه"],
    ["مَسْقَطُ", "مسقط"], ["جَاكَرْتَا", "جاكرتا"], ["كُوَالَالَمْبُور", "كوالالمبور"], ["غْرُوزْنِي", "غروزني"], ["أَرْبِيل", "اربيل"], ["إِزْمِير", "ازمير"], ["سْكُوبْيَا", "سكوبيا"]
  ];
  function lookup(s, table, nisba) {
    var ws = words(s), n = " " + ws.join(" ") + " ";
    for (var i = 0; i < table.length; i++) {
      var row = table[i];
      for (var j = 1; j < row.length; j++) {
        var k = norm(row[j]);
        if (j === 2 && nisba) {
          if (ws.some(function (w) { return w === k || w === k + "ه" || w === "ال" + k || w === "ال" + k + "ه"; })) return row[0];
        } else if (n.indexOf(" " + k + " ") !== -1 || n.indexOf(" و" + k + " ") !== -1 ||
          /* without the article (اَلْمَغْرِب → مغرب) – but „مدينة“ alone is not al-Madīna */
          k.indexOf("ال") === 0 && k !== "المدينه" && n.indexOf(" " + k.slice(2) + " ") !== -1) return row[0];
      }
    }
    return null;
  }
  var SKIP = ["انا", "من", "اسمي", "اسمى", "مدينه", "بلد", "في", "اسكن", "يا", "هو", "هي", "السلام", "عليكم", "اهلا", "مرحبا", "و"];
  /* what follows a marker word, e.g. the name after اسمي, the city after من */
  function after(s, markers) {
    var ws = words(s);
    for (var i = 0; i < ws.length; i++) {
      /* also with و or ف in front: واسمي علي, وانا من … */
      var w = ws[i], bare = w.length > 2 && (w[0] === "و" || w[0] === "ف") ? w.slice(1) : w;
      if (markers.indexOf(w) !== -1 || markers.indexOf(bare) !== -1) {
        var rest = ws.slice(i + 1).filter(function (x) { return SKIP.indexOf(x) === -1 && SKIP.indexOf(x.replace(/^و/, "")) === -1; });
        if (rest.length) return rest.slice(0, 2).join(" ");
      }
    }
    return null;
  }
  function shortAnswer(s) {
    var ws = words(s).filter(function (w) { return SKIP.indexOf(w) === -1; });
    return ws.length && ws.length <= 2 ? ws.join(" ") : null;
  }
  /* the recognised words as they came, for display (without the marker words) */
  function show(s) { return String(s).trim(); }

  /* ---------- what an answer is: kind → understand(text, gender) = null | { ok, react, tip, slot } ---------- */
  var SALAM = ["السلام عليكم", "سلام عليكم", "السلام عليكم ورحمه الله", "السلام"];
  var KINDS = {
    /* the NPC greeted with السلام عليكم */
    salamReply: function (t) {
      if (has(t, ["عليكم السلام", "وعليكم", "عليكم"])) return { ok: true, react: "", tip: has(t, ["رحمه"]) ? "" : T("Noch schöner: وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ.") };
      if (has(t, ["اهلا", "مرحبا", "اهلين", "صباح الخير", "مساء الخير"])) return { ok: true, react: "", tip: T("Auf السَّلَامُ عَلَيْكُمْ antwortet man mit وَعَلَيْكُمُ السَّلَامُ.") };
      return null;
    },
    /* the learner greets first */
    greetFirst: function (t, gd) {
      if (has(t, SALAM)) return { ok: true, react: "وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللَّهِ!", rde: "Und mit euch sei Friede und die Barmherzigkeit Allahs!" };
      if (has(t, ["صباح الخير"])) return { ok: true, react: "صَبَاحُ النُّورِ!", rde: "Guten Morgen!" };
      if (has(t, ["مساء الخير"])) return { ok: true, react: "مَسَاءُ النُّورِ!", rde: "Guten Abend!" };
      if (has(t, ["مرحبا", "مرحبتين"])) return { ok: true, react: g("مَرْحَبًا بِ{كَ|كِ}!", gd), rde: "Willkommen!" };
      if (has(t, ["اهلا", "اهلين", "اهلا وسهلا"])) return { ok: true, react: g("أَهْلًا بِ{كَ|كِ}!", gd), rde: "Willkommen!" };
      return null;
    },
    /* the NPC said صباح الخير */
    morningReply: function (t) {
      if (has(t, ["صباح النور"])) return { ok: true, react: "" };
      if (has(t, ["صباح الخير"])) return { ok: true, react: "", tip: T("Auf صَبَاحُ الْخَيْرِ antwortet man meist mit صَبَاحُ النُّورِ.") };
      if (has(t, SALAM.concat(["اهلا", "مرحبا"]))) return { ok: true, react: "", tip: T("Auf صَبَاحُ الْخَيْرِ antwortet man meist mit صَبَاحُ النُّورِ.") };
      return null;
    },
    name: function (t, gd) {
      var n = after(t, ["اسمي", "اسمى", "انا"]) || shortAnswer(t);
      if (!n || lookup(n, COUNTRIES) || number(n) || has(n, ["بخير", "الحمد", "شكرا", "نعم", "لا"])) return null;
      var full = has(t, ["اسمي", "اسمى"]);
      return { ok: true, slot: n, react: g("تَشَرَّفْنَا يَا ", gd) + n + "!", rde: "Sehr erfreut, " + n + "!", tip: full ? "" : T("Ganzer Satz: اِسْمِي … (Ich heiße …)") };
    },
    hal: function (t, gd) {
      var back = has(t, ["وانت", "وانتي", "وانتم", "كيف حالك", "وكيف حالك", "وحضرتك", "وانت كيف"]);
      var bad = has(t, ["تعبان", "تعبانه", "متعب", "متعبه", "مريض", "مريضه", "لست بخير", "مش كويس", "حزين", "حزينه"]);
      var good = has(t, ["بخير", "الحمد لله", "الحمدلله", "جيد", "جيده", "طيب", "طيبه", "تمام", "ممتاز", "ممتازه", "كويس", "كويسه", "على ما يرام", "بخير والحمد لله"]);
      if (!bad && !good) return back ? { ok: true, react: "أَنَا بِخَيْرٍ، الْحَمْدُ لِلَّهِ.", rde: "Mir geht es gut, Allah sei Dank.", tip: T("Sag zuerst, wie es dir geht: أَنَا بِخَيْرٍ، الْحَمْدُ لِلَّهِ.") } : null;
      var react = bad ? g("شَفَا{كَ|كِ} اللَّهُ وَعَافَا{كَ|كِ}.", gd) : "الْحَمْدُ لِلَّهِ.";
      var rde = bad ? "Möge Allah dich heilen und dir Wohlergehen schenken." : "Allah sei Dank.";
      if (back) { react += " وَأَنَا أَيْضًا بِخَيْرٍ، الْحَمْدُ لِلَّهِ. شُكْرًا!"; rde += " Mir geht es auch gut, Allah sei Dank. Danke!"; }
      return { ok: true, react: react, rde: rde, bonus: back, tip: back ? "" : T("Frag zurück, wie es deinem Gegenüber geht: وَأَنْتَ؟ (zu einer Frau: وَأَنْتِ؟)") };
    },
    age: function (t, gd) {
      var n = number(t);
      if (!n || n > 120) return null;
      return { ok: true, slot: n, react: g("مَا شَاءَ اللَّهُ! عُمْرُ{كَ|كِ} ", gd) + years(n) + ".", rde: "Mā šāʾ Allāh! Du bist " + n + " Jahre alt.", tip: has(t, ["عمري"]) ? "" : T("Ganzer Satz: عُمْرِي … سَنَةً (Ich bin … Jahre alt)") };
    },
    country: function (t, gd) {
      var c = lookup(t, COUNTRIES, true);
      if (!c && has(t, ["اسمي", "اسمى", "عمري", "بخير", "الحمد"])) return null;
      var said = c || after(t, ["من"]) || shortAnswer(t);
      if (!said || lookup(said, CITIES) && !c) return null;
      var nis = !has(t, ["من"]) && c;
      return { ok: true, slot: c || said, react: "أَهْلًا وَسَهْلًا! " + (c ? c + " بَلَدٌ جَمِيلٌ." : said + "، مَا شَاءَ اللَّهُ."), rde: "Herzlich willkommen! " + (c ? "Ein schönes Land." : "Mā šāʾ Allāh."), tip: has(t, ["انا"]) || nis ? "" : T("Ganzer Satz: أَنَا مِنْ … (Ich komme aus …)") };
    },
    city: function (t) {
      var c = lookup(t, CITIES);
      if (!c && has(t, ["اسمي", "اسمى", "عمري", "بخير", "الحمد"])) return null;
      var said = c || after(t, ["من", "مدينه", "في"]) || shortAnswer(t);
      if (!said || has(said, ["مدينه"])) return null;
      return { ok: true, slot: c || said, react: "مَا شَاءَ اللَّهُ! " + (c ? c + " مَدِينَةٌ جَمِيلَةٌ." : said + "، جَمِيلٌ!"), rde: c ? "Mā šāʾ Allāh! Eine schöne Stadt." : "Mā šāʾ Allāh, schön!", tip: has(t, ["انا", "من"]) ? "" : T("Ganzer Satz: أَنَا مِنْ … (Ich komme aus …)") };
    },
    yes: function (t) {
      if (has(t, ["نعم", "اجل", "طبعا", "تفضل", "تفضلي", "اي نعم", "بلى", "ايوه", "ايه"])) return { ok: true, react: "شُكْرًا جَزِيلًا!", rde: "Vielen Dank!" };
      if (has(t, ["لا"])) return { ok: true, react: "حَسَنًا، لَا بَأْسَ.", rde: "Gut, kein Problem.", tip: T("„Ja, bitte“ heißt: نَعَمْ، تَفَضَّلْ (zu einer Frau: تَفَضَّلِي).") };
      return null;
    },
    bye: function (t, gd) {
      if (has(t, ["مع السلامه", "في امان الله", "الى اللقاء", "الي اللقاء", "السلام عليكم", "وداعا", "فرصه سعيده", "جزاك الله خيرا", "جزاكي الله خيرا", "شكرا", "وانت كذلك", "وانتي كذلك", "الله يسلمك", "بارك الله فيك", "وفيك بارك الله", "ان شاء الله"]))
        return has(t, ["جزاك الله", "جزاكي الله"]) ? { ok: true, react: "وَإِيَّا{كَ|كِ}! فِي أَمَانِ اللَّهِ.", rde: "Und dich auch! In Allahs Obhut." } : { ok: true, react: "فِي أَمَانِ اللَّهِ!", rde: "In Allahs Obhut!" };
      return null;
    }
  };

  /* ---------- levels and scenes ---------- */
  var LEVELS = [
    { id: 1, de: "Anfänger", ar: "الْمُبْتَدِئُ", sub: "Begrüßen und ins Gespräch kommen: Name, Befinden, Alter, Land und Stadt" },
    { id: 2, de: "Grundstufe", ar: "الْمُسْتَوَى الثَّانِي", sub: "Alltag: Familie, Schule, Einkaufen, Wege", soon: true },
    { id: 3, de: "Fortgeschritten", ar: "الْمُتَقَدِّمُ", sub: "Freie Gespräche über Glauben, Lernen und Reisen", soon: true }
  ];
  /* step: { k: kind, say: NPC line (Arabic, {m|f}), de: German, hint: example answer, hintDe, intro: what to do (only greetFirst) } */
  var SCENES = [
    { id: "masjid", level: 1, ar: "بَعْدَ الصَّلَاةِ فِي الْمَسْجِدِ", de: "Nach dem Gebet in der Moschee",
      what: { m: "Ein Bruder spricht dich nach dem Gebet an.", f: "Eine Schwester spricht dich nach dem Gebet an." },
      npc: { m: { name: "يُوسُفُ", de: "Yūsuf" }, f: { name: "مَرْيَمُ", de: "Maryam" } },
      steps: [
        { k: "salamReply", say: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ!", de: "Friede sei mit dir und die Barmherzigkeit Allahs!", hint: "وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللَّهِ.", hintDe: "Und mit euch sei Friede und die Barmherzigkeit Allahs." },
        { k: "name", say: "تَقَبَّلَ اللَّهُ! أَنَا {يُوسُفُ|مَرْيَمُ}. مَا اسْمُ{كَ|كِ}؟", de: "Möge Allah (dein Gebet) annehmen! Ich bin {Yūsuf|Maryam}. Wie heißt du?", hint: "اِسْمِي {أَحْمَدُ|عَائِشَةُ}.", hintDe: "Ich heiße {Aḥmad|ʿĀʾiša}." },
        { k: "hal", say: "كَيْفَ حَالُ{كَ|كِ}؟", de: "Wie geht es dir?", hint: "أَنَا بِخَيْرٍ، الْحَمْدُ لِلَّهِ. وَ{أَنْتَ|أَنْتِ}؟", hintDe: "Mir geht es gut, Allah sei Dank. Und dir?" },
        { k: "country", say: "مِنْ أَيْنَ {أَنْتَ|أَنْتِ}؟", de: "Woher kommst du?", hint: "أَنَا مِنْ أَلْمَانِيَا.", hintDe: "Ich komme aus Deutschland." },
        { k: "city", say: "مِنْ أَيِّ مَدِينَةٍ؟", de: "Aus welcher Stadt?", hint: "أَنَا مِنْ بَرْلِين.", hintDe: "Ich komme aus Berlin." },
        { k: "bye", say: "فُرْصَةٌ سَعِيدَةٌ! أَرَا{كَ|كِ} فِي الصَّلَاةِ الْقَادِمَةِ إِنْ شَاءَ اللَّهُ. مَعَ السَّلَامَةِ!", de: "Schön, dich kennengelernt zu haben! Wir sehen uns beim nächsten Gebet, so Allah will. Auf Wiedersehen!", hint: "مَعَ السَّلَامَةِ، فِي أَمَانِ اللَّهِ.", hintDe: "Auf Wiedersehen, in Allahs Obhut." }
      ] },
    { id: "jamia", level: 1, ar: "الْيَوْمُ الْأَوَّلُ فِي الْجَامِعَةِ", de: "Erster Tag an der Universität",
      what: { m: "Neben dir sitzt ein neuer Student. Sprich ihn zuerst an!", f: "Neben dir sitzt eine neue Studentin. Sprich sie zuerst an!" },
      npc: { m: { name: "حَامِدٌ", de: "Ḥāmid" }, f: { name: "خَدِيجَةُ", de: "Ḫadīǧa" } },
      steps: [
        { k: "greetFirst", intro: "Begrüße {ihn|sie}: z. B. السَّلَامُ عَلَيْكُمْ oder مَرْحَبًا.", hint: "السَّلَامُ عَلَيْكُمْ!", hintDe: "Friede sei mit euch!" },
        { k: "name", say: "أَنَا {حَامِدٌ، طَالِبٌ جَدِيدٌ|خَدِيجَةُ، طَالِبَةٌ جَدِيدَةٌ}. وَمَا اسْمُ{كَ|كِ}؟", de: "Ich bin {Ḥāmid, ein neuer Student|Ḫadīǧa, eine neue Studentin}. Und wie heißt du?", hint: "اِسْمِي {إِبْرَاهِيمُ|زَيْنَبُ}.", hintDe: "Ich heiße {Ibrāhīm|Zainab}." },
        { k: "country", say: "أَنَا مِنْ إِنْدُونِيسِيَا. وَ{أَنْتَ|أَنْتِ}، مِنْ أَيْنَ {أَنْتَ|أَنْتِ}؟", de: "Ich komme aus Indonesien. Und du, woher kommst du?", hint: "أَنَا مِنْ أَلْمَانِيَا.", hintDe: "Ich komme aus Deutschland." },
        { k: "city", say: "مِنْ أَيِّ مَدِينَةٍ {أَنْتَ|أَنْتِ}؟", de: "Aus welcher Stadt kommst du?", hint: "أَنَا مِنْ هَامْبُورْغ.", hintDe: "Ich komme aus Hamburg." },
        { k: "age", say: "عُمْرِي عِشْرُونَ سَنَةً. كَمْ عُمْرُ{كَ|كِ}؟", de: "Ich bin zwanzig Jahre alt. Wie alt bist du?", hint: "عُمْرِي ثَمَانِيَ عَشْرَةَ سَنَةً.", hintDe: "Ich bin achtzehn Jahre alt." },
        { k: "bye", say: "الدَّرْسُ سَيَبْدَأُ الْآنَ. إِلَى اللِّقَاءِ!", de: "Der Unterricht beginnt gleich. Bis bald!", hint: "إِلَى اللِّقَاءِ!", hintDe: "Bis bald!" }
      ] },
    { id: "ustadh", level: 1, ar: "الدَّرْسُ الْأَوَّلُ مَعَ {الْأُسْتَاذِ|الْأُسْتَاذَةِ}", de: "Erste Stunde {beim Lehrer|bei der Lehrerin}",
      what: { m: "Dein neuer Arabischlehrer lernt dich kennen.", f: "Deine neue Arabischlehrerin lernt dich kennen." },
      npc: { m: { name: "الْأُسْتَاذُ عُمَرُ", de: "Ustāḏ ʿUmar" }, f: { name: "الْأُسْتَاذَةُ فَاطِمَةُ", de: "Ustāḏa Fāṭima" } },
      steps: [
        { k: "morningReply", say: "صَبَاحُ الْخَيْرِ!", de: "Guten Morgen!", hint: "صَبَاحُ النُّورِ يَا {أُسْتَاذُ|أُسْتَاذَةُ}.", hintDe: "Guten Morgen (wörtl.: Morgen des Lichts), {Herr Lehrer|Frau Lehrerin}." },
        { k: "name", say: "أَهْلًا وَسَهْلًا فِي الدَّرْسِ! أَنَا {الْأُسْتَاذُ عُمَرُ|الْأُسْتَاذَةُ فَاطِمَةُ}. مَا اسْمُ{كَ|كِ}؟", de: "Herzlich willkommen im Unterricht! Ich bin {Ustāḏ ʿUmar|Ustāḏa Fāṭima}. Wie heißt du?", hint: "اِسْمِي {يُونُسُ|سُمَيَّةُ}.", hintDe: "Ich heiße {Yūnus|Sumayya}." },
        { k: "age", say: "كَمْ عُمْرُ{كَ|كِ}؟", de: "Wie alt bist du?", hint: "عُمْرِي خَمْسَ عَشْرَةَ سَنَةً.", hintDe: "Ich bin fünfzehn Jahre alt." },
        { k: "country", say: "مِنْ أَيْنَ {أَنْتَ|أَنْتِ}؟", de: "Woher kommst du?", hint: "أَنَا مِنْ تُرْكِيَا.", hintDe: "Ich komme aus der Türkei." },
        { k: "city", say: "وَمِنْ أَيِّ مَدِينَةٍ؟", de: "Und aus welcher Stadt?", hint: "أَنَا مِنْ إِسْطَنْبُولَ.", hintDe: "Ich komme aus Istanbul." },
        { k: "hal", say: "كَيْفَ حَالُ{كَ|كِ} الْيَوْمَ؟", de: "Wie geht es dir heute?", hint: "بِخَيْرٍ، الْحَمْدُ لِلَّهِ. وَ{أَنْتَ|أَنْتِ}؟", hintDe: "Gut, Allah sei Dank. Und Ihnen?" },
        { k: "bye", say: "مُمْتَازٌ! نَلْتَقِي غَدًا إِنْ شَاءَ اللَّهُ. مَعَ السَّلَامَةِ!", de: "Sehr gut! Wir sehen uns morgen, so Allah will. Auf Wiedersehen!", hint: "جَزَا{كَ|كِ} اللَّهُ خَيْرًا. مَعَ السَّلَامَةِ.", hintDe: "Möge Allah dich mit Gutem belohnen. Auf Wiedersehen." }
      ] },
    { id: "tayyara", level: 1, ar: "فِي الطَّائِرَةِ إِلَى الْمَدِينَةِ", de: "Im Flugzeug nach Medina",
      what: { m: "Ein Mann aus Ägypten möchte sich neben dich setzen.", f: "Eine Frau aus Ägypten möchte sich neben dich setzen." },
      npc: { m: { name: "سَعِيدٌ", de: "Saʿīd" }, f: { name: "سَارَةُ", de: "Sāra" } },
      steps: [
        { k: "yes", say: "السَّلَامُ عَلَيْكُمْ! هَلْ هَذَا الْمَقْعَدُ فَارِغٌ؟", de: "Friede sei mit dir! Ist dieser Platz frei?", hint: "وَعَلَيْكُمُ السَّلَامُ. نَعَمْ، {تَفَضَّلْ|تَفَضَّلِي}.", hintDe: "Und mit euch sei Friede. Ja, bitte (setz dich)." },
        { k: "hal", say: "أَنَا {سَعِيدٌ|سَارَةُ} مِنْ مِصْرَ. كَيْفَ حَالُ{كَ|كِ}؟", de: "Ich bin {Saʿīd|Sāra} aus Ägypten. Wie geht es dir?", hint: "الْحَمْدُ لِلَّهِ، بِخَيْرٍ. وَ{أَنْتَ|أَنْتِ}؟", hintDe: "Allah sei Dank, gut. Und dir?" },
        { k: "name", say: "مَا اسْمُ{كَ|كِ}؟", de: "Wie heißt du?", hint: "اِسْمِي {عَبْدُ اللَّهِ|حَلِيمَةُ}.", hintDe: "Ich heiße {ʿAbdullāh|Ḥalīma}." },
        { k: "country", say: "مِنْ أَيْنَ {أَنْتَ|أَنْتِ}؟", de: "Woher kommst du?", hint: "أَنَا مِنَ النِّمْسَا.", hintDe: "Ich komme aus Österreich." },
        { k: "city", say: "وَمِنْ أَيِّ مَدِينَةٍ؟", de: "Und aus welcher Stadt?", hint: "أَنَا مِنْ فِيِينَّا.", hintDe: "Ich komme aus Wien." },
        { k: "age", say: "كَمْ عُمْرُ{كَ|كِ}؟", de: "Wie alt bist du?", hint: "عُمْرِي خَمْسٌ وَعِشْرُونَ سَنَةً.", hintDe: "Ich bin fünfundzwanzig Jahre alt." },
        { k: "bye", say: "تَشَرَّفْتُ بِ{كَ|كِ}. رِحْلَةً سَعِيدَةً!", de: "Es war mir eine Ehre. Gute Reise!", hint: "وَ{أَنْتَ|أَنْتِ} كَذَلِكَ. مَعَ السَّلَامَةِ.", hintDe: "Dir ebenso. Auf Wiedersehen." }
      ] }
  ];
  function sceneOf(id) { for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return SCENES[i]; return null; }

  /* ---------- settings and results ---------- */
  var BEST = {};
  try { BEST = JSON.parse(localStorage.getItem("fiqh:talk") || "{}") || {}; } catch (e) { BEST = {}; }
  function saveBest(id, pct) {
    if (!BEST[id] || pct > BEST[id]) BEST[id] = pct;
    try { localStorage.setItem("fiqh:talk", JSON.stringify(BEST)); } catch (e) {}
  }
  var opts = { level: 1, de: true, g: "" };
  try { var so = JSON.parse(localStorage.getItem("fiqh:talkopts") || "null"); if (so) { opts.de = so.de !== false; opts.g = so.g === "f" ? "f" : so.g === "m" ? "m" : ""; } } catch (e) {}
  function keep() { try { localStorage.setItem("fiqh:talkopts", JSON.stringify({ de: opts.de, g: opts.g })); } catch (e) {} }
  /* brother or sister: from the player profile, else the own choice */
  function gender() {
    var S = window.FIQH_SOCIAL, m = S && S.mine && S.mine();
    if (m && (m.g === "m" || m.g === "f")) return m.g;
    return opts.g || "m";
  }
  function profileGender() { var S = window.FIQH_SOCIAL, m = S && S.mine && S.mine(); return !!(m && (m.g === "m" || m.g === "f")); }

  /* ---------- voice ---------- */
  var voices = [];
  function loadVoices() { if (TTS) voices = TTS.getVoices().filter(function (v) { return /^ar/i.test(v.lang); }); }
  if (TTS) { loadVoices(); if (TTS.addEventListener) TTS.addEventListener("voiceschanged", loadVoices); }
  var FEMALE = /laila|mariam|maryam|salma|zariyah|hoda|amira|nour|fatima|female|woman|google/i, MALE = /maged|tarik|naayf|hamed|majed|shakir|\bmale\b/i;
  function voiceFor(gd) {
    if (!voices.length) return null;
    var pick = voices.filter(function (v) { return gd === "f" ? FEMALE.test(v.name) && !/\bmale\b/i.test(v.name) : MALE.test(v.name); });
    var sa = function (list) { return list.filter(function (v) { return /SA/i.test(v.lang); })[0] || list[0]; };
    return pick.length ? sa(pick) : sa(voices);
  }
  function speak(text, gd) {
    return new Promise(function (res) {
      if (!TTS || !text) { res(); return; }
      try {
        TTS.cancel();
        var u = new SpeechSynthesisUtterance(text);
        var v = voiceFor(gd);
        if (v) u.voice = v;
        u.lang = v ? v.lang : "ar-SA";
        u.rate = 0.85;
        u.pitch = gd === "f" ? 1.15 : 0.9;
        var done = false, fin = function () { if (!done) { done = true; res(); } };
        u.onend = fin; u.onerror = fin;
        setTimeout(fin, 15000);
        TTS.speak(u);
      } catch (e) { res(); }
    });
  }

  /* ---------- the running conversation ---------- */
  var run = null;   // { sc, g, i, tries, log: [{who, ar, de, cls}], points, max, tips: [], slots: {}, done }
  var rerender = function () {};
  var rec = null, listening = false, typing = false;
  function npcName(sc, gd) { return sc.npc[gd].name; }
  function begin(id) {
    var sc = sceneOf(id);
    if (!sc) return;
    var gd = gender();
    typing = false; micError = "";
    run = { sc: sc, g: gd, i: 0, tries: 0, log: [], points: 0, first: 0, max: sc.steps.length * 2, tips: [], slots: {}, done: false };
    askStep("");
    rerender();
  }
  function stepOf() { return run && run.sc.steps[run.i]; }
  /* the NPC says the reaction to the last answer and the next question */
  function askStep(react, rde) {
    var st = stepOf(), gd = run.g;
    var line = (react ? react + " " : "") + (st && st.say ? g(st.say, gd) : "");
    var de = ((rde ? T(rde) + " " : "") + (st && st.say ? g(st.de, gd) : "")).trim();
    if (line) run.log.push({ who: "npc", ar: line.trim(), de: de });
    if (st && st.intro) run.log.push({ who: "note", de: g(st.intro, gd) });
    if (line) speak(line.trim(), gd);
  }
  /* Safari on iPhone/iPad sometimes puts the previous answer in front of the new one
     („وعليكم السلام … واسمي علي“): what was already heard in this conversation is cut off the front */
  function fresh(t) {
    var orig = String(t || "").trim().split(/\s+/).filter(Boolean), n = words(t);
    (run.heard || []).forEach(function (prev) {
      var k = prev.length;
      if (k && n.length > k && n.slice(0, k).join(" ") === prev.join(" ")) { n = n.slice(k); orig = orig.slice(k); }
    });
    return orig.join(" ");
  }
  var MISS = { salamReply: "keine Antwort auf den Gruß erkannt", greetFirst: "keinen Gruß erkannt", morningReply: "keine Antwort auf den Gruß erkannt",
    name: "keinen Namen erkannt", hal: "nicht erkannt, wie es dir geht", age: "keine Zahl erkannt", country: "kein Land erkannt",
    city: "keine Stadt erkannt", yes: "kein Ja oder Nein erkannt", bye: "keinen Abschied erkannt" };
  function answer(alts) {
    if (!run || run.done) return;
    micError = "";
    var raw = alts.slice();
    run.heard = run.heard || [];
    run.okHeard = run.okHeard || [];
    alts = alts.map(fresh);
    /* exactly an answer that was already understood before: the device repeated it, nothing new was said */
    var stale = raw.length && raw.every(function (a) { return run.okHeard.indexOf(words(a).join(" ")) !== -1; });
    if (!alts.some(Boolean) || stale) {
      /* only the old sentence came again: nothing new was said */
      micError = T("Ich habe nur deine letzte Antwort noch einmal gehört. Tippe auf das Mikrofon und sprich die neue Antwort.");
      rerender();
      return;
    }
    var st = stepOf(), kind = KINDS[st.k], gd = run.g, res = null, heard = alts[0] || "";
    for (var i = 0; i < alts.length && !res; i++) { if (alts[i]) { res = kind(alts[i], gd); if (res) heard = alts[i]; } }
    if (raw[0]) run.heard.push(words(raw[0]));
    run.heard.sort(function (a, b) { return b.length - a.length; });
    run.log.push({ who: "me", ar: show(heard), ok: !!res, miss: res ? "" : MISS[st.k] || "" });
    if (res) {
      run.okHeard.push(words(raw[0] || heard).join(" "));
      run.points += run.tries === 0 ? 2 : 1;
      if (run.tries === 0) run.first++;
      if (res.tip && run.tips.indexOf(res.tip) === -1) run.tips.push(res.tip);
      if (res.slot) run.slots[st.k] = res.slot;
      next(res.react ? g(res.react, gd) : "", res.rde || "");
      return;
    }
    run.tries++;
    if (run.tries >= 3) {
      run.log.push({ who: "note", de: T("Weiter geht's – so hättest du antworten können: {a}", { a: g(st.hint, gd) }), ar: "" });
      next("لَا بَأْسَ.", "Macht nichts.");
      return;
    }
    var again = st.k === "greetFirst" ? "" : g(st.say, gd).replace(/^.*?([^.!]*؟)\s*$/, "$1");
    var line = "عَفْوًا، لَمْ أَفْهَمْ. " + (again || "");
    run.log.push({ who: "npc", ar: line.trim(), de: T("Entschuldigung, ich habe dich nicht verstanden.") + (again ? " " + g(st.de, gd).replace(/^.*?([^.!]*\?)\s*$/, "$1") : "") });
    run.showHint = true;
    speak(line.trim(), gd);
    rerender();
  }
  function next(react, rde) {
    run.i++; run.tries = 0; run.showHint = false;
    if (run.i >= run.sc.steps.length) {
      if (react) { run.log.push({ who: "npc", ar: react, de: rde ? T(rde) : "" }); speak(react, run.g); }
      run.done = true;
      saveBest(run.sc.id, Math.round(run.points / run.max * 100));
    } else askStep(react, rde);
    rerender();
  }
  function skip() {
    if (!run || run.done) return;
    var st = stepOf();
    run.log.push({ who: "note", de: T("Übersprungen. So hättest du antworten können: {a}", { a: g(st.hint, run.g) }) });
    next("");
  }

  /* ---------- microphone ----------
     Robust against the usual problems:
     - the voice of the NPC is stopped first and the mic starts only when the audio is free (iPhone);
     - continuous listening; it ends by itself 1.5 s after the last words (Safari often never sends a
       final result) or with a tap, at the latest after 15 s;
     - every result is collected (final and interim), Safari's repeated cumulative results are not doubled;
     - status line: „Mikrofon an“ (audiostart), „Ich höre dich“ (speech/result) – and a hint when the
       microphone records nothing at all;
     - "ar-SA" not supported → "ar", then "ar-EG". */
  var micError = "", micState = "", heardNow = "";
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  var STANDALONE = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  var LANGS = ["ar-SA", "ar", "ar-EG"], langIx = 0;
  var stopTimer = null, maxTimer = null, deafTimer = null, userStop = false;
  function clearTimers() { clearTimeout(stopTimer); clearTimeout(maxTimer); clearTimeout(deafTimer); }
  function stopListening() { if (rec) { try { rec.stop(); } catch (e) {} } }
  /* the text of all results: final ones in order plus the current interim one; Safari sometimes repeats the
     whole text in every new result – then the longest single result already holds everything */
  function collect(results) {
    var parts = [], longest = "", alts = [];
    for (var i = 0; i < results.length; i++) {
      var t = String(results[i][0].transcript || "").trim();
      if (!t) continue;
      parts.push(t);
      if (t.length > longest.length) longest = t;
      if (results[i].isFinal && i === results.length - 1) for (var j = 1; j < results[i].length; j++) alts.push(String(results[i][j].transcript || "").trim());
    }
    var joined = parts.join(" ");
    var text = longest.length >= joined.length * 0.6 && parts.length > 1 && joined.indexOf(longest) !== joined.lastIndexOf(longest) ? longest : joined;
    if (parts.length > 1 && norm(parts[parts.length - 1]).indexOf(norm(parts[0])) === 0) text = parts[parts.length - 1];
    return { text: text, alts: alts.filter(Boolean) };
  }
  function errorText(code) {
    if (code === "not-allowed" || code === "service-not-allowed") {
      return IOS ? T("Die Spracherkennung ist auf dem iPhone gesperrt. Prüfe: Einstellungen → Allgemein → Tastatur → „Diktierfunktion“ einschalten, und unter Einstellungen → Safari → Mikrofon „Erlauben“.") +
          (STANDALONE ? " " + T("Klappt es in der App vom Home-Bildschirm trotzdem nicht, öffne die Seite direkt in Safari.") : "")
        : T("Das Mikrofon ist nicht erlaubt. Erlaube es in den Einstellungen des Browsers bzw. des Handys für diese Seite.");
    }
    if (code === "no-speech") return T("Ich habe nichts gehört. Tippe auf das Mikrofon und sprich deutlich, nah am Handy.");
    if (code === "audio-capture") return T("Kein Mikrofon gefunden oder es wird gerade von einer anderen App benutzt.");
    if (code === "network") return T("Die Spracherkennung braucht eine Internetverbindung.");
    if (code === "language-not-supported") return T("Dieses Gerät erkennt kein Arabisch. Füge in den Spracheinstellungen (bzw. Diktat-Sprachen) Arabisch hinzu.");
    if (code === "aborted") return "";
    return T("Die Spracherkennung hat nicht geklappt ({e}). Versuch es noch einmal.", { e: code });
  }
  function setLive(text, cls) {
    var box = $("#talk-live");
    if (box) { box.textContent = text; box.className = "talk-live" + (cls ? " " + cls : ""); }
  }
  /* waits until the voice of the NPC is quiet (the iPhone cannot record while it speaks) */
  function audioFree() {
    return new Promise(function (res) {
      if (!TTS) { res(); return; }
      var wasSpeaking = TTS.speaking || TTS.pending;
      try { TTS.cancel(); } catch (e) {}
      setTimeout(res, wasSpeaking || IOS ? 450 : 60);
    });
  }
  /* onDone(textAlternatives) – used by the conversation and by the microphone test */
  function startRecognition(onDone, onStatus, retried) {
    var heard = { text: "", alts: [] }, gotAudio = false, finished = false, t0 = Date.now(), errCode = "";
    /* a recognition that is still running (e.g. a quick second tap) is ended first */
    if (rec) { try { rec.abort(); } catch (e) {} rec = null; }
    try {
      rec = new SR();
      rec.lang = LANGS[langIx];
      rec.interimResults = true;
      rec.maxAlternatives = 3;
      rec.continuous = true;
    } catch (e) { micError = T("Die Spracherkennung konnte nicht starten."); onStatus("error"); return; }
    var r = rec;
    function finish() { if (!finished) { finished = true; try { r.stop(); } catch (e) {} } }
    r.onstart = function () { onStatus("start"); };
    r.onaudiostart = function () { gotAudio = true; onStatus("audio"); };
    r.onspeechstart = function () { gotAudio = true; onStatus("speech"); };
    r.onresult = function (e) {
      gotAudio = true;
      heard = collect(e.results);
      heardNow = heard.text;
      onStatus("result");
      clearTimeout(stopTimer);
      stopTimer = setTimeout(finish, 2000);         // 2 s quiet after the last words: done
    };
    r.onerror = function (e) {
      errCode = e.error;
      if (e.error === "language-not-supported" && langIx < LANGS.length - 1) { langIx++; micError = ""; r.__retry = true; return; }
      micError = errorText(e.error);
    };
    r.onend = function () {
      clearTimers();
      listening = false; if (rec === r) rec = null;
      if (r.__retry) { startRecognition(onDone, onStatus, retried); return; }
      /* sometimes the recognition stops at once without hearing anything (mostly iPhone/iPad, also after a
         permission prompt): start it once more by itself */
      var quick = !heard.text && !gotAudio && Date.now() - t0 < 2500 && errCode !== "not-allowed" && errCode !== "service-not-allowed" && errCode !== "language-not-supported";
      if (quick && !retried && !userStop) {
        micError = "";
        setTimeout(function () { startRecognition(onDone, onStatus, true); }, 450);
        listening = true;
        return;
      }
      userStop = false;
      onDone(heard.text ? [heard.text].concat(heard.alts) : []);
    };
    maxTimer = setTimeout(finish, 15000);
    deafTimer = setTimeout(function () {
      if (!gotAudio && !finished) { micError = T("Das Mikrofon nimmt nichts auf. Sprich lauter oder prüfe, ob eine andere App (z. B. ein Anruf) das Mikrofon benutzt."); onStatus("deaf"); }
    }, 5000);
    try { r.start(); listening = true; } catch (e) { listening = false; rec = null; clearTimers(); micError = T("Die Spracherkennung konnte nicht starten."); onStatus("error"); }
  }
  function listen() {
    if (!SR || !run || run.done) return;
    if (listening) { clearTimeout(stopTimer); userStop = true; stopListening(); return; }
    micError = ""; micState = "wait"; heardNow = ""; userStop = false;
    listening = true;           // shown as listening at once, the mic follows when the voice is quiet
    rerender();
    audioFree().then(function () {
      if (!run || run.done) { listening = false; return; }
      startRecognition(function (alts) {
        micState = "";
        if (alts.length) answer(alts);
        else { if (!micError) micError = T("Ich habe nichts verstanden. Tippe auf das Mikrofon, sprich und warte kurz – die Antwort wird dann von selbst ausgewertet."); rerender(); }
      }, function (st) {
        micState = st;
        if (st === "start") setLive(T("Mikrofon an – sprich jetzt …"), "on");
        else if (st === "audio") setLive(T("Mikrofon an – sprich jetzt …"), "on");
        else if (st === "speech") setLive(T("Ich höre dich …"), "on");
        else if (st === "result") setLive(heardNow, "heard");
        else if (st === "deaf") setLive(micError, "warn");
        else if (st === "error") { listening = false; rerender(); }
      });
    });
  }

  /* ---------- microphone test (scene list): shows what arrives, without a conversation ---------- */
  var test = null;   // { log: [], text, on }
  function micTest() {
    if (!SR) return;
    if (test && test.on) { clearTimeout(stopTimer); userStop = true; stopListening(); return; }
    userStop = false;
    test = { log: [], text: "", on: true };
    micError = "";
    var t0 = Date.now(), add = function (s) { test.log.push(((Date.now() - t0) / 1000).toFixed(1) + " s: " + s); };
    add(T("Start ({l})", { l: LANGS[langIx] }));
    rerender();
    audioFree().then(function () {
      startRecognition(function (alts) {
        test.on = false;
        test.text = alts[0] || "";
        add(alts.length ? T("fertig – erkannt: {t}", { t: alts.join(" | ") }) : T("fertig – nichts erkannt"));
        if (micError) add(micError);
        rerender();
      }, function (st) {
        if (st === "start") add(T("Erkennung läuft"));
        if (st === "audio") add(T("Mikrofon nimmt auf ✓"));
        if (st === "speech") add(T("Sprache erkannt ✓"));
        if (st === "result") { var b = $("#talk-test-live"); if (b) b.textContent = heardNow; return; }
        if (st === "deaf") add(micError);
        if (st === "error") { test.on = false; add(micError); }
        rerender();
      });
    });
  }

  /* ---------- view ---------- */
  function ar(s, cls) { return '<span class="' + (cls || "ar-in") + '" lang="ar" dir="rtl">' + esc(s) + "</span>"; }
  function avatar(name, gd) { return '<span class="talk-ava talk-ava-' + gd + '" aria-hidden="true" lang="ar">' + esc(String(name).split(" ").pop().charAt(0)) + "</span>"; }
  function pane() {
    if (run) return '<div class="talk-pane">' + chat() + "</div>";
    var gd = gender(), html = '<div class="talk-pane">';
    html += '<div class="panel sm-sec talk-intro"><div class="sm-head"><p class="eyebrow">' + T("Sprechen") + ' · <span lang="ar" dir="rtl">الْمُحَادَثَةُ</span></p>' +
      "<h3>" + T("Ein echtes Gespräch auf Arabisch") + "</h3>" +
      '<p class="sm-note">' + T("Dein Gegenüber stellt eine Frage und spricht sie vor. Tippe auf das Mikrofon und antworte laut auf Arabisch. Es versteht, was du sagst, reagiert darauf und fragt weiter – wie in einem echten Gespräch.") + "</p>" +
      (!SR ? '<p class="talk-warn">' + T("Dieser Browser hat keine Spracherkennung. Nimm Chrome (Android, Windows, Mac) oder Safari (iPhone, iPad, Mac). Bis dahin kannst du die Antworten tippen.") + "</p>" : "") +
      (!TTS ? '<p class="talk-warn">' + T("Dieser Browser kann nicht vorlesen. Die Fragen stehen dann nur als Text da.") + "</p>" : "") +
      (SR ? testBox() + permHelp() : "") +
      "</div>" +
      (profileGender() ? "" : '<div class="talk-g"><span>' + T("Ich bin:") + '</span><div class="chips">' +
        [["m", "Bruder"], ["f", "Schwester"]].map(function (x) { return '<button type="button" class="chip" data-talk-g="' + x[0] + '" aria-pressed="' + (gd === x[0]) + '">' + esc(T(x[1])) + "</button>"; }).join("") + "</div></div>") +
      "</div>";
    html += '<p class="step-label">' + T("Wie weit bist du?") + '</p><div class="talk-levels">' + LEVELS.map(function (l) {
      return '<button type="button" class="talk-level" data-talk-level="' + l.id + '" aria-pressed="' + (opts.level === l.id) + '"' + (l.soon ? " disabled" : "") + ">" +
        "<strong>" + T("Stufe {n}", { n: l.id }) + " · " + esc(T(l.de)) + "</strong>" + ar(l.ar) + "<small>" + esc(T(l.sub)) + (l.soon ? " · " + T("kommt bald") : "") + "</small></button>";
    }).join("") + "</div>";
    html += '<p class="step-label">' + T("Wähle eine Situation") + '</p><div class="talk-scenes">' + SCENES.filter(function (s) { return s.level === opts.level; }).map(function (s) {
      var n = s.npc[gd], best = BEST[s.id];
      return '<button type="button" class="talk-scene" data-talk-start="' + s.id + '">' + avatar(n.name, gd) +
        '<span class="talk-scene-main"><strong>' + esc(T(g(s.de, gd))) + "</strong>" + ar(g(s.ar, gd)) +
        "<small>" + esc(T(s.what[gd])) + " " + T("Mit {n}.", { n: n.de }) + "</small></span>" +
        '<span class="lt-pct">' + (best === undefined ? "" : best === 100 ? "✓" : best + " %") + "</span></button>";
    }).join("") + "</div>";
    return html + "</div>";
  }
  /* the website itself cannot allow the microphone for good – only the browser can; this says where */
  function permHelp() {
    var steps = IOS ? [
      T("In Safari: links in der Adresszeile auf „aA“ (bzw. das Symbol neben der Adresse) tippen → „Website-Einstellungen“ → Mikrofon: „Erlauben“."),
      T("Oder für alle Seiten: Einstellungen → Apps → Safari → Mikrofon → „Erlauben“ (ältere iOS-Versionen: Einstellungen → Safari → Mikrofon)."),
      T("Außerdem: Einstellungen → Allgemein → Tastatur → „Diktierfunktion“ an."),
      STANDALONE ? T("In der App vom Home-Bildschirm fragt iOS trotzdem einmal pro App-Start – das kann keine Website abstellen. In Safari selbst bleibt die Erlaubnis gespeichert.") : ""
    ] : /Android/i.test(navigator.userAgent) ? [
      T("Beim ersten Mal „Bei Nutzung der App zulassen“ bzw. „Zulassen“ wählen – Chrome merkt es sich dann."),
      T("Falls es trotzdem fragt: in Chrome auf das Schloss-Symbol neben der Adresse → Berechtigungen → Mikrofon → „Zulassen“."),
      T("Installierte App: Einstellungen → Apps → Chrome → Berechtigungen → Mikrofon → „Bei Nutzung der App zulassen“.")
    ] : [
      T("Klicke beim ersten Mal auf „Zulassen“ – der Browser merkt es sich dann für diese Seite."),
      T("Falls es trotzdem fragt: auf das Schloss-Symbol neben der Adresse → Mikrofon → „Zulassen“.")
    ];
    return '<details class="talk-perm"><summary>' + T("Fragt es jedes Mal nach dem Mikrofon? So erlaubst du es dauerhaft") + "</summary><ol>" +
      steps.filter(Boolean).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></details>";
  }
  function testBox() {
    var on = test && test.on;
    return '<div class="talk-test"><button type="button" class="btn btn-sm" data-talk-test>' + (on ? T("Test beenden") : T("🎙️ Mikrofon testen")) + "</button>" +
      "<small>" + (IOS ? T("Auf dem iPhone muss die Diktierfunktion an sein (Einstellungen → Allgemein → Tastatur).") + " " : "") +
        T("Sag zum Test z. B. „السلام عليكم“.") + "</small>" +
      (test ? '<p class="talk-live' + (on ? " on" : "") + '" id="talk-test-live">' + esc(on ? heardNow || T("Mikrofon an – sprich jetzt …") : test.text) + "</p>" +
        '<ol class="talk-testlog">' + test.log.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ol>" : "") + "</div>";
  }
  function chat() {
    var sc = run.sc, gd = run.g, n = sc.npc[gd], st = stepOf();
    var html = '<div class="talk-top"><button type="button" class="linkish ar-back" data-talk-back>← ' + T("Alle Situationen") + "</button>" +
      '<label class="talk-de"><input type="checkbox" data-talk-de' + (opts.de ? " checked" : "") + "> " + T("Deutsch zeigen") + "</label></div>" +
      '<div class="panel talk-head">' + avatar(n.name, gd) + "<div><strong>" + esc(n.de) + "</strong> " + ar(n.name) + "<small>" + esc(T(g(sc.de, gd))) + "</small></div></div>";
    html += '<ol class="talk-log" aria-live="polite">' + run.log.map(function (m, i) {
      if (m.who === "note") return '<li class="talk-note">' + esc(m.de) + "</li>";
      if (m.who === "me") return '<li class="talk-me' + (m.ok ? " ok" : " bad") + '"><span class="talk-bubble">' + ar(m.ar || "…", "talk-ar") + "<small>" + (m.ok ? T("verstanden") : m.miss ? T("gehört, aber {w}", { w: T(m.miss) }) : T("nicht verstanden")) + "</small></span></li>";
      return '<li class="talk-npc"><span class="talk-bubble"><button type="button" class="talk-play" data-talk-play="' + i + '" aria-label="' + esc(T("Nochmal anhören")) + '">🔊</button>' +
        ar(m.ar, "talk-ar") + (opts.de && m.de ? "<small>" + esc(m.de) + "</small>" : "") + "</span></li>";
    }).join("") + "</ol>";
    if (run.done) {
      var pct = Math.round(run.points / run.max * 100);
      html += '<div class="panel learn-round talk-end"><h3>' + T("Gespräch geschafft!") + " " + (pct >= 90 ? "🌟" : "") + "</h3>" +
        "<p>" + T("{p} % – {a} von {m} Antworten auf Anhieb verstanden.", { p: pct, a: run.first, m: run.sc.steps.length }) + "</p>" +
        (Object.keys(run.slots).length ? "<p>" + T("Du hast gesagt:") + " " + Object.keys(run.slots).map(function (k) {
          return esc(T({ name: "Name", age: "Alter", country: "Land", city: "Stadt" }[k] || k)) + ": " + ar(String(run.slots[k]));
        }).join(" · ") + "</p>" : "") +
        (run.tips.length ? '<ul class="talk-tips">' + run.tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
        '<div class="lr-actions"><button type="button" class="btn btn-primary" data-talk-start="' + sc.id + '">' + T("Nochmal") + '</button><button type="button" class="btn" data-talk-back>' + T("Andere Situation") + "</button></div></div>";
      return html;
    }
    html += '<div class="talk-controls">' +
      (run.showHint || st.k === "greetFirst" ? '<div class="talk-hint"><span>' + T("So kannst du antworten:") + "</span> " + ar(g(st.hint, gd)) +
        (opts.de ? "<small>" + esc(g(st.hintDe, gd)) + "</small>" : "") + '<button type="button" class="linkish" data-talk-hear>' + T("anhören") + "</button></div>" : "") +
      '<p class="talk-live' + (listening ? (heardNow ? " heard" : " on") : micError ? " warn" : "") + '" id="talk-live">' +
        esc(listening ? heardNow || (micState === "wait" ? T("Einen Moment …") : T("Mikrofon an – sprich jetzt …")) : micError || "") + "</p>" +
      (SR ? '<button type="button" class="talk-mic' + (listening ? " on" : "") + '" data-talk-mic aria-label="' + esc(listening ? T("Fertig") : T("Mikrofon – jetzt antworten")) + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM18.5 11.5a6.5 6.5 0 0 1-13 0M12 18v3"/></svg>' +
        "<span>" + (listening ? T("Fertig gesprochen? Tippen – oder kurz warten") : T("Tippen und antworten")) + "</span></button>" : "") +
      (!SR || typing || micError ? '<form class="talk-type" data-talk-type><input type="text" lang="ar" dir="rtl" placeholder="' + esc(T("Antwort auf Arabisch tippen")) + '" aria-label="' + esc(T("Antwort")) + '"><button type="submit" class="btn btn-sm">' + T("Senden") + "</button></form>" : "") +
      '<div class="talk-more"><button type="button" class="linkish" data-talk-again>' + T("Frage nochmal anhören") + "</button>" +
      (SR && !typing && !micError ? '<button type="button" class="linkish" data-talk-typing>' + T("Stattdessen tippen") + "</button>" : "") +
      (run.showHint || st.k === "greetFirst" ? "" : '<button type="button" class="linkish" data-talk-help>' + T("Hilfe") + "</button>") +
      '<button type="button" class="linkish" data-talk-skip>' + T("Überspringen") + "</button></div></div>";
    return html;
  }
  function wire(body, rr) {
    rerender = function () { rr(); };
    $all("[data-talk-g]", body).forEach(function (b) { b.addEventListener("click", function () { opts.g = b.getAttribute("data-talk-g"); keep(); rr(); }); });
    $all("[data-talk-level]", body).forEach(function (b) { b.addEventListener("click", function () { opts.level = +b.getAttribute("data-talk-level"); rr(); }); });
    $all("[data-talk-start]", body).forEach(function (b) { b.addEventListener("click", function () { begin(b.getAttribute("data-talk-start")); }); });
    $all("[data-talk-back]", body).forEach(function (b) { b.addEventListener("click", function () { stopListening(); if (TTS) TTS.cancel(); run = null; micError = ""; rr(); }); });
    var ty = $("[data-talk-typing]", body);
    if (ty) ty.addEventListener("click", function () { typing = true; rr(); var i = $("[data-talk-type] input", body.ownerDocument); if (i) i.focus(); });
    var mt = $("[data-talk-test]", body);
    if (mt) mt.addEventListener("click", micTest);
    var de = $("[data-talk-de]", body);
    if (de) de.addEventListener("change", function () { opts.de = de.checked; keep(); rr(); });
    $all("[data-talk-play]", body).forEach(function (b) { b.addEventListener("click", function () { var m = run && run.log[+b.getAttribute("data-talk-play")]; if (m) speak(m.ar, run.g); }); });
    var mic = $("[data-talk-mic]", body);
    if (mic) mic.addEventListener("click", listen);
    var again = $("[data-talk-again]", body);
    if (again) again.addEventListener("click", function () {
      var last = null;
      run.log.forEach(function (m) { if (m.who === "npc") last = m; });
      if (last) speak(last.ar, run.g);
    });
    var help = $("[data-talk-help]", body);
    if (help) help.addEventListener("click", function () { run.showHint = true; rr(); });
    var hear = $("[data-talk-hear]", body);
    if (hear) hear.addEventListener("click", function () { speak(g(stepOf().hint, run.g), run.g); });
    var sk = $("[data-talk-skip]", body);
    if (sk) sk.addEventListener("click", skip);
    var form = $("[data-talk-type]", body);
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = $("input", form).value.trim();
      if (v) answer([v]);
    });
    /* the newest message and the microphone in view, like in a chat */
    var end = $(".talk-controls, .talk-end", body);
    if (end && run && end.scrollIntoView) end.scrollIntoView({ block: "end" });
  }

  window.FIQH_TALK = {
    pane: pane, wire: wire, SCENES: SCENES, LEVELS: LEVELS, KINDS: KINDS, number: number, norm: norm,
    /* an answer as if spoken (tests, typing) */
    say: function (text) { answer([text]); },
    begin: begin, state: function () { return run; }
  };
})();
