# Ṭālibu l-ʿIlm (طَالِبُ الْعِلْمِ)

Eine Lernseite für Fiqh, Arabisch (Madina-Bücher) und Taǧwīd.

> **Fiqh nach „Wasīlatu ṭ-Ṭalab“** (وسيلة الطلب) von Mullā al-Ḥanafī al-Aḥsāʾī (gest. 1270 n. H.): eine kurze hanafitische Abhandlung über das, worüber der Verantwortliche nicht unwissend sein darf. Die frühere Quelle (Folien „Fiqh Unterricht 1–16“, İlmihal von H. Döndüren, `fiqh-en.js`, `fiqh-belege.js`) ist entfernt.
>
> - `data.js` enthält **29 Themen** in sechs Sachgebieten, mit **96 Abschnitten** und **317 Quizfragen**:
>   - Grundlagen: das Buch und sein Autor, die Rechtsurteile, Islām und Īmān, Ridda, große Sünden, Reue
>   - Reinheit
>   - Gebet
>   - Zakāt
>   - Fasten
>   - Ḥaǧǧ
> - Der Haupttext des Buches steht in normalen Abschnitten. Die Erläuterungen der Ausgabe stehen in Abschnitten mit `note: true`; sie tragen die Marke „Erläuterung“ und nennen die klassischen Werke, auf die sie sich stützen (Marāqī l-Falāḥ, al-Iḫtiyār, Ḥāšiyat aṭ-Ṭaḥṭāwī, al-Lubāb, Radd al-Muḥtār u. a.). Den Übersetzer nennt die Seite nicht.
> - Jede Frage trägt ihr Niveau selbst (`lvl`):
>   - 1 = Haupttext
>   - 2 = Einzelheiten
>   - 3 = Erläuterungen und Maße
> - **Die Rechtsurteile (Aḥkām at-Taklīf)** (Thema `ahkam`, Quelle `src: "Nizamiya – Aḥkām at-Taklīf"`): nach der Tabelle der Nizamiya.
>   - Die Skala reicht von Farḍ über Wāǧib, Sunna muʾakkada, Sunna ġayr muʾakkada und Mustaḥabb bis Mubāḥ, dann weiter über Tark al-awlā, Makrūh tanzīhan, Isāʾa und Makrūh taḥrīman bis Ḥarām.
>   - Dazu die Gegenstücke und die Anmerkungen der Tabelle.
>   - Nachschlagen zeigt die Skala farbig (`scale` im Abschnitt, `.ruling-scale`).
>   - Die Fragen verknüpfen die Begriffe mit Beispielen aus dem Buch.
> - Die **Fiqh-Liga** läuft seit 12.10.2026 wieder, mit den Fragen aus „Wasīlatu ṭ-Ṭalab“. Der Kalender und die bisherigen Punkte bleiben. Jede Woche kommt ein Sachgebiet dran: Grundlagen, Reinheit, Gebet, Zakāt, Fasten oder Ḥaǧǧ, jeweils mit 15 Fragen. Ohne Fiqh-Inhalte ruht sie (`FIQH_PAUSED = APP.fiqhOff`). Englische Fiqh-Texte gibt es noch nicht.
> - Ohne Fiqh-Fragen (`APP.fiqhOff`) zeigen Nachschlagen und Lernen einen Hinweis.
>
> Die Abschnitte unten zu den alten Fiqh-Inhalten beschreiben den Stand vor dem Umbau.

- **Sprachen** (`i18n.js`, Umschalter oben rechts): Deutsch (Original) und Englisch (`i18n-en.js`), Türkisch folgt. Die Wahl steht in `localStorage` („fiqh:lang“); ein Wechsel lädt die Seite neu, eine laufende Runde (Quiz, Lernen, Arabisch, Fehlerordner, Lernstand, Wettbewerb und Arabisch-Liga) geht danach an derselben Stelle weiter: `app.js` legt sie vorher in `sessionStorage` („fiqh:resume“) ab – Fragen per Kennung, Reihenfolge der Antworten, Punkte, Serie, Joker, beantwortete Frage mit Rückmeldung –, und das Modul, das die Runde gestartet hat, baut über `APP.onResume(art, …)` seine Abläufe wieder auf; ohne Wahl gilt Englisch für englischsprachige Browser, sonst Deutsch. Texte in den Skripten laufen über `T("deutscher Text", { platzhalter })`, die festen Texte in `index.html` werden beim Laden anhand desselben Wörterbuchs ersetzt; fehlt eine Übersetzung, bleibt der deutsche Text stehen. Kennungen für Lernstand und Wettbewerb hängen nicht von der Sprache ab. Die 698 Fiqh-Quizfragen und die Themennamen stehen englisch in `fiqh-en.js` (Schlüssel ist die deutsche Frage; `app.js` tauscht sie beim Laden aus, `q_de` bleibt für die Lernstand-Kennung). Die Abschnittsüberschriften stehen dort ebenfalls englisch. Noch nicht übersetzt: die Fiqh-Nachschlagetexte, die Erklärungen zum Madina-Buch und die Datenschutzseite.
- **Fächer** (Startseite): eine Karte pro Fach mit Fortschritt – Fiqh und Arabisch, bald ʿAqīda, Tazkiya und Propheten. Die Leiste hat nur noch Fächer · Quiz · Wettbewerb · Chat; innerhalb eines Fachs führt eine eigene Leiste zurück zu allen Fächern und zwischen den Teilen (bei Fiqh: Nachschlagen | Lernen). Ein neues Fach bekommt einen Eintrag in `home.js` und eine eigene Ansicht.
- **Fiqh – Nachschlagen**: zuerst eine Übersicht aller Themen; der Text eines Themas öffnet sich erst mit einem Klick. Dazu Volltextsuche. 25 Themengebiete in sechs Sachgebieten:
  - Glaube & Grundlagen
  - Reinheit
  - Gebet (mit Adhān, Gemeinschaft, Freitag/Fest, Nawāfil, Sahw/Tilāwa, Totengebet)
  - Fasten (mit Kaffāra, Eid, Gelübde)
  - Zakāt & Ḥaǧǧ (mit Opfer und ʿAqīqa)
  - Alltag & Gesellschaft (Ehe, Handel/Riba, Speisen, Ǧihād)

  Abschnitte aus dem Buch tragen die Seitenzahl als Marke.
- **Fiqh – Lernen** (wie eine Fahrschul-App): jedes Thema Frage für Frage durcharbeiten, bis es zu 100 % sitzt.
  - eine Frage ist gelernt, wenn sie gleich richtig beantwortet wird, nach einem Fehler erst nach zwei richtigen Antworten hintereinander
  - Runden mit 10 Fragen: zuerst die falschen, dann die fast gelernten, dann neue; „Fehler wiederholen“ über alle Themen
  - Fortschritt je Thema, Sachgebiet und gesamt (auch in der Themenübersicht), gespeichert auf dem Gerät und, angemeldet, in `progress/<id>`
- **Arabisch** mit den Madina-Büchern 1 und 2 (Dr. V. Abdur Rahim), Buch 1 mit den Lektionen 1–23, Erklärungen nach dem deutschen Schlüssel (Google-Drive-Ordner „Madina Books“):
  - jede Lektion mit Grammatik, Beispielsätzen, Vokabeltabelle und Iʿrāb Schritt für Schritt
  - Lernen wie im Lernmodus, getrennt nach Vokabeln (Bedeutung, Arabisch, Plural), Grammatik und Iʿrāb
  - Vokabelliste aller Lektionen mit Suche (Deutsch oder Arabisch, Vokalzeichen egal)
  - Iʿrāb-Bereich: Einführung (Fälle, Zeichen, muʿrab/mabnī, Sonderfälle), Fachbegriffe, Musteranalysen, Training und Prüfung mit 20 Sätzen
  - neue Iʿrāb-Sätze (`irabgen.js`): ein Generator baut aus dem Wortschatz des Buchs Sätze nach festen Mustern (Nominalsatz, Genitivverbindung, Präposition, Verbalsatz, Adjektiv, Demonstrativ) mit deutscher Übersetzung. Sitzen alle Iʿrāb-Sätze, kommen nach 24 Stunden 10 neue dazu (Kennungen `ar-x-…`; Paket k ist immer dasselbe, auf einem anderen Gerät wird es über den Lernstand wiedergefunden)
  - Sarf (`sarf.js`), aufgebaut wie die Emsile (Google-Drive-Ordner „Madina Books“): 47 gesunde dreiradikalige Verben aus allen sechs Abwāb, je bis zu 16 Formen wie in der Emsile – Vergangenheit, Gegenwart, verneinte Gegenwart (لَا يَنْصُرُ), lam, lan, Befehl und Verbot, jeweils aktiv **und passiv** (نُصِرَ، يُنْصَرُ، لَا يُنْصَرُ، لَمْ يُنْصَرْ، لَنْ يُنْصَرَ، لِيُنْصَرْ، لَا يُنْصَرْ), dazu Partizip Aktiv und Passiv. Transitive Verben bilden das Passiv in allen 14 Personen; intransitive Verben unpersönlich mit ihrer Präposition (ذُهِبَ بِهِ، ذُهِبَ بِهِمَا … ذُهِبَ بِنَا، مَذْهُوبٌ بِهِ; `PREPS` in sarf.js); Bāb 5 (Eigenschaften) hat kein Passiv. Geübt wird, indem man die Formen einer Tabelle in die richtige Reihenfolge tippt (mit falschen Formen dazwischen); eine Tabelle ist gelernt, wenn sie fehlerfrei ist (Kennungen `ar-s-<Wurzel>-<Form>`). Zu jedem Verb gibt es die ganze Tabelle zum Nachschlagen
  - Daten in `arabisch/madina1-*.js`, Oberfläche in `arabic.js`; der Fortschritt teilt sich den Speicher mit dem Lernmodus (Kennungen `ar-…`)
  - **Madina-Buch 2** (31 Lektionen, `arabisch/madina2-*.js`, Lektionen mit `book: 2`, Kennungen `b2-…`): Grammatik, Beispiele und Wörter nach dem deutschen Schlüssel zu Teil 2; die arabischen Wörter wurden von den Seitenbildern abgelesen, weil der Schlüssel sie nicht als Text enthält. Über dem Lektions-Tab wählt man Buch 1 oder Buch 2. Buch 2 ist gesperrt, bis die letzten fünf Lektionen von Buch 1 (19–23, `BOOK2_GATE` in `arabic.js`) zu 100 % ohne offene Fehler gelernt sind; danach bleibt es offen (`fiqh:book2`, oder Lernstand in Buch 2), auch wenn später in Buch 1 wieder ein Fehler passiert. „Arabisch-Fortschritt zurücksetzen“ sperrt es wieder. Die Arabisch-Liga und die neuen Iʿrāb-Sätze bleiben bei Buch 1
- **Quiz**:
  - Themenquiz (einzelne Gebiete oder ganze Sachgebiete) oder gemischter Modus
  - 5/10/15 Fragen
  - Punkte mit Zeit- und Serienbonus, 50:50-Joker
  - Bestwerte und Auswertung mit Links zum Nachlesen
- **Fehlerordner** (`mistakes.js`, erreichbar über die Startseite, Lernen, Arabisch und das Quiz): jede falsch beantwortete Frage aus Quiz, Wettbewerb, Lernen und Arabisch, sortiert nach Fach und Thema bzw. Lektion, mit richtiger Antwort und Erklärung.
  - eine Frage bleibt drin, bis sie einmal richtig beantwortet wurde (gleicher Lernstand wie im Lernmodus; ältere Einträge im Zustand „fast“ gehen mit der nächsten richtigen Antwort ebenfalls raus); richtige Quiz-Antworten zählen nur für Fragen, die schon im Ordner sind
  - wiederholen: alles (Runden mit 10 Fragen), je Fach oder je Thema
  - am Ende jeder Sitzung – Quiz, Wettbewerb, Lernrunde, Arabisch-Runde – gibt es „Fehler wiederholen“ nur mit den Fehlern dieser Sitzung
- **Konten** (Registrierung mit E-Mail und Passwort, E-Mail-Bestätigung, Passwort vergessen, Konto löschen):
  - Spielername, den es nur einmal gibt. Groß- und Kleinschreibung zählt dabei nicht, Ali und ali sind also derselbe Name
  - Namen auch mit arabischen Buchstaben, die von rechts nach links angezeigt werden (ohne Vokalzeichen; أ/إ/آ/ا und ى/ي zählen als derselbe Name)
  - Schwestern melden sich mit einer Kunya an (Umm …, Bint …, أم …, بنت …, Mutter von …, Tochter von …); diese Beinamen sind Schwestern vorbehalten
  - Geschlecht (Bruder/Schwester), Geburtsjahr; unter 16 Jahren nur mit Einverständnis der Eltern
  - Zustimmung zu Datenschutz und Regeln ([`datenschutz.html`](datenschutz.html))
  - eigenes Profilbild, das im Browser auf 128 × 128 px verkleinert wird
- **Wettbewerb & Freunde**:
  - zwei Ligen, umschaltbar: Fiqh-Liga und Arabisch-Liga
  - Fiqh-Liga: Wochenquiz mit 15 Fragen, für alle dieselben, ein Versuch pro Woche
  - Arabisch-Liga (Schlüssel `s<Saison>w<Woche>a` in `comp`): 10 Vokabeln und 10 Grammatikfragen aus den Lektionen der Woche (vier Blöcke von Lektion 1 bis 23), 10 jede Woche neu erzeugte Iʿrāb-Sätze, danach der Sarf von 2 Verben (Vergangenheit und Gegenwart, 4 Tabellen, 10 Punkte je Feld, 50 Bonus je fehlerfreier Tabelle). Eigene Ranglisten; die Punkte zählen nicht zum Quiz-Gesamtstand, daher bleiben die Firestore-Regeln unverändert
  - Arabisch-Liga · Buch 2 (Schlüssel `s<Saison>w<Woche>b`): 10 Vokabeln aus den Lektionen der Woche, je 10 Grammatik- und Iʿrāb-Fragen aus ganz Buch 2, dann Sarf: ein Verb aktiv (Vergangenheit, Gegenwart und ab der Woche vom 28.12.2026 auch der Befehl الْأَمْرُ mit allen 14 Personen, `AR2_AMR_FROM` in `social.js`), ein transitives Verb im Passiv (الْمَاضِي الْمَجْهُولُ، الْمُضَارِعُ الْمَجْهُولُ) – also 5 statt 4 Tabellen. Frühere Wochen behalten ihren Satz; Übungsrunden haben den Befehl immer
  - **Üben im Wochenquiz-Format** (beide Ligen, Kasten über dem Start): „Neue Übungsrunde“ baut so oft man will eine Runde im selben Aufbau aus einer zufälligen Woche (andere Lektionen bzw. anderes Sachgebiet; bei Arabisch mit Sarf-Tabellen), „Diese Woche nochmal üben“ wiederholt genau die Fragen dieser Woche, aber erst nach dem eigenen Versuch. Übungsrunden speichern nichts in `comp`, zählen für keine Rangliste und werden nach einem Sprachwechsel nicht fortgesetzt; das letzte Ergebnis steht im Kasten
  - jede Woche ein anderes Sachgebiet, der Reihe nach: Glaube & Grundlagen, Reinheit, Gebet, Fasten, Zakāt & Ḥaǧǧ, Alltag & Gesellschaft
  - eine Saison dauert 4 Wochen (Start: Montag, 21.09.2026). Die Summe der vier Wochen entscheidet
  - Top 10 weltweit (diese Saison oder aller Zeiten) und Saisonrangliste. Schwestern sind nur für Schwestern sichtbar: Brüder und Gäste sehen in keiner Rangliste (Top 10, Saisonrangliste, Saisongewinner) eine Schwester, und der Filter „Alle / Brüder / Schwestern“ erscheint nur für Schwestern (`seesSisters` in `social.js`)
  - Freunde über den Spielernamen finden und Gesamtpunkte vergleichen
  - Freundschaft nur mit Anfrage: senden, annehmen oder ablehnen, zurückziehen, beenden; offene Anfragen zeigt eine Zahl am Reiter. Wie beim Chat nur unter Brüdern bzw. unter Schwestern, nicht bei Blockierung (`friendRequests`, `friendships`). Alte Freundeslisten werden einmalig zu Anfragen

- **Mehr Grammatikaufgaben** (`arabisch/grammatik-plus.js`): 199 zusätzliche Verständnisfragen zum Madina-Buch (Buch 1 und 2, 3–4 je Lektion) – „Warum …?“, „Finde den Fehler“, „Welche Rolle hat …?“, jeweils mit Erklärung und den Gründen, warum die falschen Antworten nicht passen. `arabic.js` hängt sie an die Grammatik der Lektion an (Kennung `ar-g-…`, Merkmal `plus`); sie zählen im Lernstand und in den Lektionen mit, die Arabisch-Liga lässt sie weg, damit ihre Wochenfragen gleich bleiben.
- **Übersetzen** (`arabisch/texte.js`, `arabic.js`): Ab Buch 1, Lektion 12 und in ganz Buch 2 hat jede Lektion die vierte Karte „Übersetzen“ (Arabisch → Deutsch) neben Vokabeln, Grammatik und Iʿrāb. Ein Tipp startet eine Runde, die die Aufgaben nacheinander abfragt (zuerst die offenen; „Weiter“ nach jeder Aufgabe, am Ende eine Auswertung mit „Offene üben“ / „Alle nochmal“). Die Aufgaben: ein kurzer zusammenhängender Text zum Stoff der Lektion (`window.MADINA_TEXTE[lektion] = { t: Titel, s: [[arabisch, deutsch], …] }`) und die Beispielsätze der Lektion. Man schreibt die eigene Übersetzung und tippt „Prüfen“: `arabisch/pruefen.js` vergleicht sie mit der Musterlösung über die Kernwörter (ohne Artikel, Hilfsverben, Pronomen; mit Wortstämmen, unregelmäßigen Verbformen wie ging/gegangen, Synonymen wie Schüler/Student, Zahlen als Wort oder Ziffer, trennbaren Verben wie „kehrte … zurück“; Namen sind in der Schreibung frei und zählen nicht). Ab 90 % getroffener Kernwörter ist es richtig, ab 50 % „fast“; eine fehlende oder überflüssige Verneinung (nicht/kein) zählt nie als richtig. Danach steht die Lösung da, getroffene Wörter grün, fehlende rot. Mit „Meine Übersetzung stimmt auch“ kann man eine freie, aber richtige Übersetzung selbst als richtig werten; „Lösung zeigen“ ohne Prüfen lässt wie bisher selbst bewerten. Das Ergebnis zählt im Lernstand (Kennung `ar-t-…`) und wird synchronisiert. Neue Synonyme oder Verbformen trägt man in `SYN` bzw. `FORMS` in `arabisch/pruefen.js` ein.
- **Iʿrāb-Antworten gleich lang** (`arabisch/irab-optionen.js`): Im Madina-Buch war die richtige Iʿrāb-Antwort fast immer die längste (93 %), weil die falschen nur kurze Rollen waren („خَبَرٌ مَرْفُوعٌ“). Beim Aufbau der Fragen vervollständigt `IRAB_OPTIONS` die falschen Antworten im selben Stil: Kasus zur bloßen Rolle, Kasuszeichen (بِالضَّمَّةِ / وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ الظَّاهِرَةُ …), مَبْنِيٌّ bzw. لَا مَحَلَّ لَهُ مِنَ الْإِعْرَابِ bei Verben und Partikeln. Die richtige Antwort ist dabei gleich oft die längste, zweit-, drittlängste und kürzeste (je rund 25 %): Je Frage wird bestimmt, welche Rangplätze machbar sind, und die Frage bekommt den bisher seltensten (bei Gleichstand nach Hash); die falschen Antworten werden passend länger oder kürzer gewählt, das Ergebnis je Frage gemerkt. Verben als falsche Antwort können dafür „، وَالْفَاعِلُ ضَمِيرٌ مُسْتَتِرٌ تَقْدِيرُهُ هُوَ“ bekommen – nur wenn sie sich schon in Art oder Kasus unterscheiden oder die richtige Antwort ausdrücklich einen anderen Fāʿil nennt. Rolle und Kasus der falschen Antworten bleiben gleich (die Gründe in `warum.js` passen weiter), und eine bloße Rolle bekommt nie den Kasus, der sie zur richtigen Antwort machen würde. Die generierten Sätze (`irabgen.js`) und die Arabisch-Liga sind nicht betroffen.
- **Warum falsch?** (`arabisch/warum.js`, `irabgen.js`, `arabic.js`): Nach jeder Arabisch-Frage steht unter der Erklärung, warum die anderen Antworten nicht passen; die eigene falsche Antwort ist markiert. Für die 610 Grammatik- und Iʿrāb-Fragen des Madina-Buchs stehen die Gründe in `arabisch/warum.js` (je Lektion `q` für die Grammatikfragen, `i` für Iʿrāb, je Frage drei Gründe zu `a[1]`–`a[3]`); Vokabelfragen nennen die Bedeutung der falschen Wörter aus dem Wortschatz; die neuen Iʿrāb-Sätze und die Arabisch-Liga erklären die falsche Satzrolle (`WHY_NOT` in `irabgen.js`). Auch im Fehlerordner. Die Gründe sind deutsch; Wörter und Satzrollen erscheinen auf Englisch, wenn Englisch gewählt ist.
- **Begriffe erklärt** (`glossar.js`): Nach jeder Antwort (Quiz, Lernmodus, Wettbewerb) stehen unter der Erklärung die Fremdwörter aus Frage, Antworten und Erklärung mit kurzer Bedeutung (Deutsch oder Englisch), ebenso im Fehlerordner. Fiqh-Fragen nutzen die Fiqh-Begriffe (Reinheit, Gebet, Urteile, Quellen, Glaube, Fasten, Zakāt, Ḥaǧǧ, Familie), Arabisch-Fragen die Grammatikbegriffe; bei Iʿrāb-Fragen werden auch die arabischen Fachwörter der Antworten (مَرْفُوعٌ، مُبْتَدَأٌ …) erklärt. Die Schreibweisen werden ohne Umschriftzeichen verglichen (Wuḍūʾ = Wudu = wuḍū); neue Begriffe trägt man in `glossar.js` ein. Die Begriffe stehen in einer Box „Begriffe in dieser Frage“ unter der Erklärung (nicht unter den einzelnen Antworten) – in Fiqh, Arabisch und Taǧwīd (Bereich „t“ aus `tajwid/begriffe.js`), ebenso im Fehlerordner.
- **Taǧwīd** (`tajwid.js`, Inhalte in `tajwid/`, Ansicht `#tajwid`): drittes Fach auf der Startseite, 17 Kapitel mit Regeln, Qurʾān-Beispielen, Übersichtstabellen und Übungsrunden (Kennung `tj-…`, Fehlerordner mit eigenem Filter, ein Ordner je Kapitel). Lesart Ḥafṣ ʿan ʿĀṣim.
  - `tajwid/inhalt.js`: die Kapitel nach „Hidāyat ar-Raḥmān fī Taǧwīd al-Qurʾān“ (alle 77 Fragen aus dem Heft, arabische Frage, deutsche Antwort) und der Taǧwīd-Tafel von Âlem Yayıncılık (Maḫāriǧ aller Buchstaben, Pausenzeichen).
  - `tajwid/ergaenzung.js`: was in beiden Quellen fehlt, nach dem allgemein überlieferten Taǧwīd (Tuḥfat al-Aṭfāl, Ǧazariyya) – Istiʿāḏa und Basmala, Nūn und Mīm mit Šadda, alle 17 Ṣifāt, Tafḫīm/Tarqīq allgemein, Waqf und Ibtidāʾ (Rawm, Išmām), Besonderheiten bei Ḥafṣ (Imāla in مَجْرَاهَا, Išmām in تَأْمَنَّا, Tashīl, Madd al-farq, stumme Alifs, zwei Madd-Ursachen). Diese Kapitel und Regeln sind auf der Seite als „ergänzt“ gekennzeichnet. Außerdem die 17 Austrittsstellen, aus denen `tajwid.js` die Maḫraǧ-Aufgaben erzeugt (für jeden Buchstaben „Aus welcher Austrittsstelle …?“ und je Stelle „Welche Buchstaben …?“).
  - `tajwid/begriffe.js`: 83 Taǧwīd-Begriffe (Umschrift, Arabisch, Gruppe, Bedeutung, wörtliche Bedeutung, optional weitere Suchwörter wie „dick“ → Tafḫīm, „beides erlaubt“ → Ǧawāz al-waǧhayn), sodass jede Antwortmöglichkeit von „Regel erkennen“ erklärt wird. Im Taǧwīd-Bereich als Liste („Alle Begriffe anzeigen“) und als Abfrage in beide Richtungen („Was bedeutet …?“ / „Wie heißt …?“, falsche Antworten aus derselben Gruppe, Kennung `tj-b-…`, eigener Ordner im Fehlerordner). Die Datei wird vor `glossar.js` geladen; `glossar.js` erklärt die Begriffe unter jeder Taǧwīd-Frage (Bereich „t“).
  - `tajwid/regeln.js`: das allgemeine Quiz **Regel erkennen** – 241 Qurʾān-Stellen, mindestens fünf je Regel (Ausnahmen, weil der Qurʾān nicht mehr hergibt: Madd lāzim kalimī muḫaffaf nur آلْآنَ zweimal, Sakt bei Ḥafṣ nur an vier Stellen); `CHAPTER` ordnet jede Regel ihrer Lektion zu, dort kommen die Stellen zusätzlich in die Übung (gleiche Fragen-IDs, gemeinsamer Lernstand) (Idġām miṯlayn mit Ġunna für Nūn in Nūn und Mīm in Mīm wie auf der Tafel; Madd lāzim in vier Arten: kalimī/ḥarfī × muṯaqqal/muḫaffaf) (auch schwerere, z. B. ﴿إِرَمَ﴾, ﴿قُلِ اللَّهُمَّ﴾, ﴿فِيهِ مُهَانًا﴾, ﴿آمِّينَ﴾, ﴿كُلُّ فِرْقٍ﴾), in denen ein oder zwei Wörter markiert sind (`arMark` darf dafür auch eine Liste sein, `APP.markedArabic`); gefragt ist die Taǧwīd-Regel an dieser Stelle. Drei Stufen, jede einzeln abzuschließen: **Anfänger** (Grundregeln `BASIC`, falsche Antworten nur aus Grundregeln), **Fortgeschritten** (alle übrigen Regeln) und **Experte / Ustāḏ** (die Fallen und Feinheiten, Liste `HARD` nach dem markierten Text; ein Eintrag kann mit `d: 1|2|3` seine Stufe festlegen). Die falschen Antworten kommen aus der ersten Gruppe (`GROUPS`), die die Regel enthält, z. B. bei Sakt-Stellen „Idġām ohne Ġunna“ als Falle.
  - `tajwid/tuhfa.js` (`window.TAJWID_TUHFA`): die **Tuḥfat al-Aṭfāl** von Sulaimān al-Ǧamzūrī vollständig – alle 61 Verse in zehn Teilen (Einleitung, Nūn sākina und Tanwīn, Mīm und Nūn mit Šadda, Mīm sākina, Lām, Miṯlain/Mutaqāribain/Mutaǧānisain, Arten des Madd, Urteile des Madd, Arten des Madd lāzim, Schluss), erklärt nach dem Kommentar „Aysar al-Aqwāl“ (M. S. Gaibie): je Vers die beiden Halbverse, Wortschatz, Übersetzung und Erklärung; dazu `info` (Werk, Autor, sein Lehrer al-Mīhī, Sanad, Kette des Kommentators, Literatur). `ch` verknüpft einen Teil mit dem Kapitel aus `inhalt.js`. `tajwid.js` zeigt die Tuḥfa als eigene Karte und Ansicht (`state.chapter = "tuhfa"`, Teile aufklappbar), im Kapitel einen Kasten „In der Tuḥfat al-Aṭfāl“ mit Sprung zum Teil. Übungen (Kennung `tj-t-…`, `chapter: "tuhfa-<teil>"`, eigener Ordner im Fehlerordner, eigene Gruppe im Quiz-Tab): die Inhaltsfragen je Teil, „Wie geht der Vers weiter?“ zu jedem Vers (falsche Antworten aus Nachbarversen) und die Vokabeln der Verse (jedes Wort einmal, falsche Antworten aus benachbarten Wörtern).
  - **Nachschlagen** (`tajwid.js`, `state.mode`): Die Taǧwīd-Karte auf der Startseite hat wie Fiqh und Arabisch „Nachschlagen“ und „Lernen · %“; in der Fachleiste schaltet `[data-tj-mode]` um (`FIQH_TAJWID.setMode`). Gesucht wird in allen Regeln mit Beispielen, den Übersichtstabellen, den Fragen aus dem Heft, den Taǧwīd-Begriffen und den 61 Versen der Tuḥfa (deutsch, arabisch mit oder ohne Vokalzeichen, Umschrift); Filter nach Art, Themen-Stichwörter, ohne Suche alle Regeln nach Kapitel. Treffer führen zum Kapitel bzw. Tuḥfa-Teil.
- **Mein Lernstand** (`progress.js`, Ansicht `#lernstand`): zeigt pro Fach (Arabisch / Fiqh), worin man stark ist und wo man noch Probleme hat.
  - Kennzahlen: gelernt, offene Fehler, Trefferquote; Balken der letzten 14 Tage (richtig/falsch pro Tag)
  - „Hier hast du noch Probleme“: die dringendsten Bereiche (offene Fehler zählen am meisten, dann kürzlich falsch beantwortete Fragen, dann eine niedrige Trefferquote); bei Lektionen steht dabei, welcher Teil hakt (Vokabeln, Grammatik, Iʿrāb)
  - Arabisch zusätzlich nach Fähigkeiten: Vokabeln, Plural, Grammatik, Iʿrāb, Sarf; dazu „Darin bist du stark“ und alle Lektionen bzw. Themen im Überblick
  - „Gezielt üben“ startet eine Runde nur aus diesem Bereich: offene Fehler, dann früher falsch beantwortete, dann neue Fragen
  - Zu finden als Karte oben auf der Fächer-Seite, als Knopf „📈 Mein Lernstand“ in Arabisch und Fiqh-Lernen und als Hinweis „Größte Baustelle“ unter deren Fortschritt
  - Daten: die Lernstufen von `learn.js` (mit dem Konto synchronisiert) und die Antwortzählung auf dem Gerät (`fiqh:tries` = Antworten/Fehler/letzter Fehler pro Frage, `fiqh:days` = Antworten pro Tag und Fach, 120 Tage)
- **Chat** zwischen Spielern: Brüder mit Brüdern, Schwestern mit Schwestern, nie zwischen Bruder und Schwester. Mit Ungelesen-Anzeige, Blockieren und Melden.

  Ranglisten sieht jeder, mitspielen und chatten können alle mit bestätigter E-Mail-Adresse.
  Die Server-Regeln in [`firestore.rules`](firestore.rules) sichern das ab: eindeutige Namen, Kunya für Schwestern, nur eigene Daten, Punkte können nicht sinken, kein zweiter Versuch pro Woche, Chat nur unter Brüdern bzw. Schwestern. Getestet wird das in `tests/` (113 Fälle).

- **Als App installierbar** (Progressive Web App): eigenes Symbol auf dem Home-Bildschirm, Vollbild ohne Browserleiste, Nachschlagen und Quiz auch offline (`manifest.webmanifest`, `sw.js`, `install.js`, `icons/`).

Einrichtung von Firebase und GitHub Pages: [`SETUP.md`](SETUP.md). Ohne Firebase funktionieren Nachschlagen und Quiz trotzdem.

Lokal: einfach `index.html` im Browser öffnen, ohne Build-Schritt.

Wo die Inhalte stehen:
- `data.js`: Inhalte aus dem Unterricht
- `buch/*.js`: Ergänzungen aus dem İlmihal. Sie hängen sich über `FIQH.addSections`, `FIQH.addTopic` und `FIQH.addQuestions` an.
- `backend.js`: Verbindung zu Firebase, `auth.js`: Anmelden und Registrieren, `social.js`: Wettbewerb und Ranglisten, `chat.js`: Chat

## Sarf: Was möchtest du üben?

Befehl und Verbot stehen in der Tabelle für alle 14 Personen wie in der Emsile: 2. Person اُنْصُرْ, 3. und 1. Person mit Lām al-amr لِيَنْصُرْ / لِأَنْصُرْ; Verbot لَا + Jussiv für alle.

**Ṣarf: Erklärungen stehen im Nachschlagen, Übungen im Ṣarf-Reiter.**
- Der Ṣarf-Reiter enthält nur Übungen: die beiden Tabellen unten und die Verbliste nach Abwāb.
  - Unten führt ein Link zu den Erklärungen (`FIQH_LOOKUP.openSarf()`).
  - In der Ansicht eines Verbs öffnet „Die ganze Tabelle nachschlagen“ dessen Tabelle im Nachschlagen (`openSarf(id)`).
- Im Nachschlagen (`nachschlagen.js`) steht ohne Suche, bei „Alles“ und „Ṣarf“, nach den Ṣarf-Regeln der Block „Ṣarf-Tabellen und die 10 Stämme“ mit zwei aufklappbaren Teilen:
  - **Grundstamm** (`FIQH_SARF.explain`): die 16 Formen arabisch und deutsch mit Beispiel von نَصَرَ, und die sechs Abwāb mit ihren Verben. Ein Verb antippen zeigt seine ganze Tabelle (`verbTable`) mit dem Link „Dieses Verb üben“ (`practise`).
  - **Die 10 Stämme** (`FIQH_STAEMME.pane`): Muster, die Stämme einzeln mit Beispielen und Konjugation, und die Fachbegriffe.
- Die Suche findet auch jedes Verb, nach Arabisch, Wurzel oder Bedeutung (z. B. „helfen“, „نصر“), und jeden Stamm (z. B. „Stamm II“, „فَعَّلَ“, „Šadda“) (`FIQH_STAEMME.stems`).

**Die Übungsseite ist eine Tabelle zum Antippen** (`menu()` in `sarf.js`, CSS `.sm-*`). Jede Zelle zeigt Prozent, Balken und „gelernt/gesamt“ und startet genau diese Übung:
- **Grundstamm · الثُّلَاثِيُّ الْمُجَرَّدُ**: Die Zeilen sind die Bereiche, jeweils deutsch und arabisch: alle Formen (جَمِيعُ الصِّيَغِ), Vergangenheit & Gegenwart, **nur Passiv** (الْمَبْنِيُّ لِلْمَجْهُولِ, auch der unpersönliche Passiv intransitiver Verben), Befehl & Verbot, Verneinung (lā, lam, lan) und Partizipien. Die Spalten sind „Tabellen ordnen“ (الْجَدْوَلُ) und „Selbst konjugieren“ (التَّصْرِيفُ). Ein Klick setzt die Auswahl (`FOCUS`, gemerkt in `fiqh:sarffocus`) und startet. Prozentzahl und Rundenergebnis beziehen sich dann auf diese Auswahl. Darunter führt „Nach Verben üben“ zur Liste der 47 Verben nach Abwāb (`state.view = "verbs"`). In der Ansicht eines Verbs übt „Offene Tabellen üben“ nur die gewählten Formen.
- **Die 10 Stämme · أَوْزَانُ الْفِعْلِ**: Die Zeilen sind „Alle“ und die Stämme I–X mit ihrem Muster (فَعَّلَ, أَفْعَلَ …). Die Spalten sind Erkennen, Bilden, Übersetzen, Konjugieren und Alles. Eine eigene Zeile gibt es für die Fachbegriffe (`FIQH_STAEMME.menu`).

Rundenergebnisse stehen oben in der Übersicht.

## Arabisch: Übersetzen

- **Mit Antwortmöglichkeiten** („Was bedeutet dieser Satz?“, `ar-u-…`): Die falschen Antworten sind meist die richtige Übersetzung mit *einem* geänderten Detail – ein anderer Name, ein Gegensatz (nah/fern, neu/alt), ein ähnliches Nomen (Haus/Zimmer, Lehrer/Arzt), eine andere Zahl oder ein anderes Possessivpronomen (`SWAPS`, `NAMES` in `arabic.js`) – dazu der Satz des Buches mit den meisten gleichen arabischen Wörtern. Ein einzelnes bekanntes Wort verrät die Antwort so nicht mehr.
- **Frei schreiben** (ab Buch 1, Lektion 12, und ganz Buch 2; `ar-t-…`): `arabisch/texte.js` hat je Lektion eine zusammenhängende kleine Geschichte aus fünf Sätzen. Sie wird Satz für Satz abgefragt, die Sätze davor stehen als Zusammenhang darüber; danach folgen die Beispielsätze. Jede Aufgabe ist damit ein Satz (3–9 Wörter). Die Prüfung (`arabisch/pruefen.js`) zählt nicht nur die getroffenen Kernwörter: Jede Zahl muss stimmen (hundert ≠ hundert achtzig), und Inhaltswörter, die im Satz gar nicht vorkommen, verhindern ein „Richtig“ (ab zwei solchen Wörtern bzw. mehr als 30 %). Wer es anders, aber richtig ausgedrückt hat, kann „Meine Übersetzung stimmt auch“ wählen.
- **In der Lektion**: Ist „Übersetzen“ unter „In den Lektionen üben“ an, geht es nach der Runde mit Antwortmöglichkeiten direkt mit dem freien Übersetzen weiter; „Lektion komplett durcharbeiten“ endet ebenso damit. Eine Runde über mehrere Teile nimmt aus jedem gewählten Teil Fragen (abwechselnd), auch beim Wiederholen – Iʿrāb kommt also immer mit.

## Arabisch: Was in den Lektionen geübt wird

Über der Lektionsliste steht die Karte „Die Zahlen dieses Buches üben“ (alle Zahlen-Aufgaben des gewählten Buches, Runden wie sonst); in Lektionen mit Zahlen gibt es zusätzlich die Karte „Zahlen“.

In der Lektionsliste und in jeder Lektion schaltet man unter „In den Lektionen üben“ Vokabeln, Grammatik, Iʿrāb, Zahlen (nur in den Lektionen, die Zahlen lehren, aus `arabisch/zahlen.js`) und Übersetzen (Mehrfachauswahl zu den Beispielsätzen, `ar-u-…`) an oder aus (`fiqh:arparts`, mindestens ein Teil bleibt an). „Lektion lernen“, „Loslegen / Weiter: Lektion n“ und die Prozentzahlen der Lektionen richten sich danach; die Freischaltung von Buch 2 zählt weiterhin die ganze Lektion (Vokabeln, Grammatik, Iʿrāb). Dazu gibt es in jeder Lektion „Lektion komplett durcharbeiten“: alle Fragen der gewählten Teile am Stück statt in Runden zu 10 – in der Reihenfolge Vokabeln, Grammatik, Iʿrāb (mit den Mustersätzen Wort für Wort), Übersetzen; nur mit „Übersetzen“ folgt danach das freie Übersetzen („alles“ im Auswahlfeld schaltet außerdem alle Teile an).

## Iʿrāb: ganzen Satz bestimmen

Im Iʿrāb-Bereich gibt es „Ganzen Satz bestimmen“: die Mustersätze der Lektionen (`model`, je Buch), jedes Wort der Reihe nach als eigene Frage (Kennung `ar-w-…`, gleiche Zählung wie alles andere im Lernstand). Eine Runde nimmt die nächsten zwei Sätze, die noch nicht sitzen; danach steht im Rundenergebnis die ganze Analyse der Sätze. Die falschen Antworten sind andere Analysen aus den Mustersätzen – gleicher Kasus mit anderer Rolle oder gleiche Rolle mit anderem Kasus –, in der Länge angeglichen (`IRAB_OPTIONS`). Teilwörter (لِ in لِلَّهِ) und Wortgruppen (فِي الْمَطْبَخِ) werden im Satz markiert. Die Fragen stehen auch im Quiz (Bereich Iʿrāb) und im Fehlerordner. Auf dem Handy stehen in der Iʿrāb-Tabelle Wort und Analyse nebeneinander, die Erklärung darunter.

**Mehr Sätze für Buch 2** (`arabisch/irab2-saetze.js`): 122 weitere, längere und schwierigere Sätze, 3–5 pro Lektion, mit 612 analysierten Wörtern. Sie üben die Grammatik der jeweiligen Lektion, zum Beispiel inna/kāna mit Ism und Khabar, die fünf Nomen, Dual- und Pluralendungen, Subjunktiv und Jussiv, schwache Verben und Naʿt. arabic.js hängt sie an `l.model` an (`plus: true`). Dadurch landen sie in „Ganzen Satz bestimmen“ und in der Lektion unter „Iʿrāb Schritt für Schritt → Weitere Sätze“. Die mit `1` markierten Wörter (263) sind zusätzlich Einzelfragen „Iʿrāb des markierten Wortes“ (`ar-i-…`, `plus`). Diese kommen ins Iʿrāb-Training von Buch 2, in die Lektionsrunden und ins Quiz. Die Arabisch-Liga bleibt bei ihrem festen Satz.

**Mehr Grammatik und Iʿrāb in allen Lektionen**: `arabisch/irab1-saetze.js` (`MADINA_IRAB1`) bringt Buch 1 dasselbe – 128 Sätze, nur mit Wortschatz und Grammatik bis zur jeweiligen Lektion, 222 markierte Wörter als Einzelfragen. `arabisch/irab2-mehr.js` hängt an `MADINA_IRAB2` weitere 98 Sätze für Buch 2 an (je Lektion 3–4). `arabisch/grammatik-mehr.js` ergänzt `MADINA_PLUS` um rund 300 Verständnisfragen (6 je Lektion in Buch 1, 5 in Buch 2; Format wie grammatik-plus.js mit `w`). Ergebnis: je Lektion 12–21 Grammatik- und 9–24 Iʿrāb-Aufgaben statt bisher 6–16 und 1–15. Die falschen Antworten im Satz-Iʿrāb kommen jetzt aus den Analysen desselben Buchs (`POOLS` in arabic.js), damit Buch 1 keine Rollen aus Buch 2 anbietet.

**Erst die Regel, dann die Übung (Buch 1 und 2)**: arabic.js ordnet jede Grammatikfrage einer Lektion der Regel (dem Punkt aus `l.grammar`) zu, die sie übt – über die gemeinsamen arabischen und deutschen Wörter, seltene Wörter zählen mehr (`q._rule`; die Grammatik einer Lektion ist danach nach Regeln sortiert). Lektionsrunden mischen nicht: `sortedRound` nimmt erst die offenen Vokabeln, dann die Grammatik Regel für Regel, dann Iʿrāb (Reihenfolge von „In den Lektionen üben“). Berührt eine Runde eine Regel, kommen alle ihre offenen Übungen hintereinander (`roundPreset`, `ruleOrder`). Vor der ersten Übung einer Regel, deren Erklärung man noch nicht gelesen hat (`fiqh:rulesseen`, gesetzt mit „Verstanden“ über `preset.introDone`), zeigt das Quiz allein eine Karte „Neue Regel“ mit der Erklärung (`preset.intro`, `#q-intro` in app.js); erst nach „Verstanden“ kommen die Aufgaben, ohne Regel darüber. Jede Regel wird so nur einmal erklärt – bei „Diese Regel üben“ (`startRule`) immer am Anfang. Das alles gilt nur in den Lektionen (`info.lesson`); Quiz, Trainer und Fehlerordner bleiben gemischt und ohne Regelkarten.

**Lernen ohne Unterbrechung**: Lernrunden enden nicht nach 10 Fragen. Der Preset gibt `next()` mit, und app.js startet nach der letzten Frage gleich die nächste Runde („Runde 2 (x % gelernt)“). Das geht weiter, bis alles gelernt ist oder man „Pause“ drückt. Das gilt überall:
- Arabisch: Lektion, Teil, Regel, Vokabeltrainer, Iʿrāb-Training, Zahlen, „Ganzen Satz bestimmen“ (je zwei neue Sätze, solange einer offen ist)
- Fiqh-Lernen und „Fehler wiederholen“ (`learn.js`)
- Taǧwīd (`tajwid.js`)
- Fehlerordner in Runden (`mistakes.js`): weiter, solange eine Frage offen ist
- „Gezielt üben“ im Lernstand (`progress.js`): weiter, bis der Bereich gelernt ist
- Ṣarf-Tabellen (`sarf.js`, `more`): nach je 3 Tabellen kommen die nächsten

Nur Wiederholungsrunden (alles schon gelernt), „Lektion komplett durcharbeiten“ und die Iʿrāb-Prüfung enden wie bisher. Was die vorigen Runden beantwortet haben, gibt app.js als `preset.carry` weiter; `progressOf` zählt es mit. Die Zusammenfassung nach „Pause“ zählt Fragen, Richtige und Fehler also ab Beginn.

**Grammatik üben – Einsetzen und Umformen** (`arabisch/grammatik-ueben1.js`, `arabisch/grammatik-ueben2.js`): Zu jeder Lektion beider Bücher kommen rund 16 Aufgaben zur Regel der Lektion hinzu, insgesamt 872. Die Grammatik wächst damit von 920 auf 1789 Aufgaben, das sind 24–38 pro Lektion.
- **Einsetzen** (`E`): ein Satz mit Lücke, z. B. „Setze ein – „Woher bist du?““ → أَنْتِ/أَنْتَ/هِيَ/أَنَا.
- **Umformen** (`U`): Plural, Dual oder feminin bilden, verneinen, Frage bilden, إِنَّ/كَانَ/لَيْسَ davorsetzen, Verb in eine andere Person setzen, ins Arabische übersetzen.
- **Erkennen** (`F`): einzelne Fragen dazu, z. B. „Welches Wort hat kein Tanwīn?“.

Format wie `grammatik-plus.js`: `a[0]` ist richtig, `w` gibt für jede falsche Antwort einen Grund („Warum falsch?“). Die Aufgaben werden an `MADINA_PLUS` angehängt und sind `plus`, die Arabisch-Liga bleibt also unverändert. Die Regelzuordnung hängt sie an die passende Regelkarte, so kommen sie in der Lektion direkt nach der Erklärung. Da viele Aufgaben denselben Fragetext haben, geht der Übungssatz (`k`) in die Kennung ein.

**Bedeutung bei „Setze ein“** (`arabisch/luecken.js`, `MADINA_LUECKEN`): 576 Einsetz-Aufgaben hatten keinen deutschen Hinweis („Setze ein: Was gehört in die Lücke?“). Bei vielen ließ sich dann nicht erkennen, welches Wort gemeint ist, z. B. لَمْ, لَنْ, مَا oder لَمَّا. Jetzt steht die Bedeutung des ganzen Satzes in der Frage: „Setze ein – „Sind die Studenten hinausgegangen? – Noch nicht.“:“. 147 Übersetzungen stammen aus den Beispielen, Texten und Iʿrāb-Sätzen des Buchs, die übrigen 429 sind eigens geschrieben. Schlüssel ist der Satz mit Lücke + `|` + richtige Antwort. arabic.js setzt den Hinweis erst am Ende des Aufbaus ein. Kennung und Regelzuordnung hängen also weiter am alten Fragetext, und der Lernstand bleibt erhalten.

**Genug Übungen je Regel** (`arabisch/grammatik-regeln1.js`, `arabisch/grammatik-regeln2.js`): Jede Regel einer Lektion hat jetzt rund 10 Übungen, im Median 10 statt vorher 5. Dafür kommen 1550 Aufgaben dazu. Die Grammatik umfasst damit 3318 Aufgaben. Rund 40 Regeln haben weniger als 8 Übungen; das sind kurze Hinweise (Aussprache, Redewendungen) oder Wiederholungslektionen. `R(Lektion, Regel, [...])` gibt jeder Aufgabe `r` = Index der Regel mit. arabic.js übernimmt das als `_fix` und setzt damit `q._rule` fest, statt die Regel über Wörter zu raten. So kommen die Übungen sicher direkt nach ihrer Regelkarte. Beispiel: كَـ „wie“ (Buch 2, Lektion 18) hat jetzt 18 Übungen.

**Erst der Bereich, dann das Buch**: Im Arabisch-Bereich stehen oben die Reiter (Lektionen, Vokabeln, Iʿrāb, Sarf, Nachschlagen) und darunter die Bücher (`#ar-books`, `renderBooks`). Bei Lektionen und Iʿrāb sind das Buch 1 und Buch 2; bei Vokabeln kommt Dschuz ʿAmma dazu. Bei Sarf und Nachschlagen gibt es keine Buchwahl. Die Sperre von Buch 2 gilt nicht für Dschuz ʿAmma. Auf dem Handy steht „Buch 1“ statt „Madina-Buch 1“.

**Vokabeln aus Dschuz ʿAmma** (`quran/juz-amma.js`, `JUZ_AMMA`): Unter Vokabeln ist es das dritte „Buch“ neben Madina 1 und 2 (`fiqh:arabic` → `voc`). Die Liste hat 595 Wörter aus den 37 Suren 78–114. Jedes Wort steht so, wie es im Vers vorkommt, vollständig vokalisiert, mit seiner eigenen deutschen Bedeutung und der Versnummer. Ein Māḍī heißt also „er neidete“ (حَسَدَ), auch wenn der Vers wegen إِذَا „wenn er neidet“ sagt. Bei 59 Wörtern steht der Zusammenhang deshalb als Hinweis darunter (viertes Feld): „im Vers: وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ – „… wenn er neidet““. Der Trainer zeigt ihn in der Erklärung nach der Antwort. Das Pronomen der Bedeutung folgt dem arabischen Geschlecht: وَقَبَ heißt „er brach herein“, weil غَاسِقٌ männlich ist, auch wenn es im Deutschen „die Finsternis“ ist. Umgekehrt heißt انْفَطَرَتْ „sie zerbrach“ (السَّمَاءُ ist weiblich). Wo das Deutsche ein anderes Geschlecht hat, erklärt der Hinweis das.

**Wort für Wort**: Jede Bedeutung übersetzt genau die Form, die dasteht, und fügt nichts Gedeutetes hinzu:
- Vorsilben werden mitübersetzt: لَحَافِظِينَ „wahrlich Hüter“, بِالْخُنَّسِ „bei den sich Zurückziehenden“, فَآوَى „und Er gewährte Unterkunft“.
- Unbestimmte Wörter stehen ohne bestimmten Artikel („ein Lager“).
- Angehängte Pronomen folgen dem Arabischen: بَنَاهَا „Er errichtete sie“, gemeint ist der Himmel.
- Sachplurale haben das Verb in der هِيَ-Form: سُيِّرَتْ „sie wurde versetzt“.
- Wörtliche Bilder bleiben stehen: فَكُّ رَقَبَةٍ „das Lösen eines Nackens“, فَأُمُّهُ هَاوِيَةٌ „so ist seine Mutter ein Abgrund“.

Was im Vers gemeint ist (z. B. „gemeint ist Ǧibrīl“, „gemeint: die Befreiung eines Sklaven“) oder wie der ganze Vers lautet, steht im Hinweis. So wird kein Wort aus dem Zusammenhang gerissen. Dabei wurden 211 Einträge überarbeitet; deren Lernstand beginnt neu, weil die Kennung aus Wort und Bedeutung gebildet wird. Ohne Suche erscheint je Sure ein aufklappbarer Block (Nummer, arabischer Name, deutscher Name, Anzahl). Die Suche geht über Wort, Bedeutung und Surenname; die Nummer einer Sure (z. B. „89“) zeigt diese Sure. **Vokabeltrainer Dschuz ʿAmma**: Zu jedem Wort gibt es zwei Fragen, „Was bedeutet dieses Wort?“ (`ar-jv-…`) und „Wie heißt „…“ auf Arabisch?“ (`ar-jd-…`), zusammen 1180 (`FIQH_ARABIC.juzQuestions`). Ein Wort, das in zwei Suren gleich vorkommt, hat nur eine Frage.
- Falsche Antworten kommen zuerst aus derselben Sure, dann aus den Nachbarsuren. Wörter mit demselben Stamm oder derselben Bedeutung werden nie als falsche Antwort angeboten.
- „Warum falsch?“ nennt für jede falsche Antwort das passende Wort mit Fundstelle (Sure:Vers).
- Der ganze Dschuz läuft von an-Nās (114) zurück bis an-Nabaʾ (78), so wie man ihn meist auswendig lernt. Jede Sure kann man auch einzeln üben („Sure n üben“, mit Prozentangabe am Surenblock).
- Lernstand, Runden ohne Unterbrechung und Pause laufen wie beim Madina-Vokabeltrainer (`start` mit `from` = „juz“ bzw. „juz:93“).

**Plurale in der Vokabelliste** (`arabisch/plurale.js`, `MADINA_PLURALE`): Das Buch nennt nur bei einem Teil der Wörter den Plural. Für 162 weitere Nomen und Adjektive steht er jetzt in dieser Datei, z. B. مُعْجَمٌ → مَعَاجِمُ und قَاضٍ → قُضَاةٌ. arabic.js trägt ihn als drittes Feld ein, aber nur dort, wo noch keiner steht. Damit zeigt die Spalte „Plural“ der Vokabelliste ihn an, und es gibt dazu Plural-Fragen (`ar-p-…`, jetzt 381 statt 195). Verben, Partikeln, Namen, Kollektive (تُفَّاحٌ, عِنَبٌ) und Stoffnamen (سُكَّرٌ, حَدِيدٌ) bleiben ohne Plural.

**Nach Plural-Muster filtern**: In der Vokabelliste (Reiter Vokabeln) gibt es neben der Suche das Auswahlfeld „Plural-Muster“. Zur Wahl stehen „alle Wörter“, „nur Wörter mit Plural“ oder ein Muster wie أَفْعَال, فِعَال, فُعُول, مَفَاعِل oder der gesunde Plural auf ـُونَ / ـَاتٌ. Jedes Muster steht mit zwei Beispielen und der Anzahl im Feld. In der Liste steht das Muster klein unter jedem Plural. `waznOf` in arabic.js erkennt es selbst: Jedes Muster in `WAZN` ist mit ف ع ل geschrieben und wird zu einem regulären Ausdruck, in dem die Wurzelbuchstaben beliebig sind. Ein Sukūn darf fehlen, Kasusendung und Artikel werden entfernt, und Schadda und Vokal werden in eine Reihenfolge gebracht. Formen mit schwachen Wurzeln, die man so nicht erkennt (أَيْدٍ, قُضَاةٌ, أَيَّامٌ …), stehen in `WAZN_OF`. Nur Kollektive wie بَيْضٌ und دَجَاجٌ bleiben unter „andere Muster“.

**Ṣarf: Die 10 Stämme** (`staemme.js`, `FIQH_STAEMME`): Geübt wird über die Tabelle „Stamm × Übungsart“ im Ṣarf-Reiter (siehe oben). Im Nachschlagen steht:
- eine Übersicht der Muster I–X: الْمَاضِي, الْمُضَارِعُ, الْأَمْرُ, اسْمُ الْفَاعِلِ, اسْمُ الْمَفْعُولِ, الْمَصْدَرُ, jeweils arabisch mit dem deutschen Namen, von rechts nach links;
- jeden Stamm einzeln: was er hinzufügt (z. B. التَّضْعِيفُ), was er bedeutet (التَّعْدِيَةُ, الْمُشَارَكَةُ, الْمُطَاوَعَةُ, الطَّلَبُ …), 3 Beispielverben mit allen sechs Formen und deutscher Übersetzung und die ganze Konjugation (Māḍī, Muḍāriʿ, Amr für alle Personen);
- 21 Fachbegriffe arabisch und deutsch.

Alle Formen bildet `make`/`form` nach Regeln aus den drei Radikalen. Es sind nur gesunde Verben, ohne Angleichung in Stamm VIII. Beim Grundstamm stehen der Vokal und der Maṣdar beim Verb.

Es gibt 1401 Übungen (`ar-st-…`), auswählbar nach Art und Stamm (Zelle der Übersicht, gemerkt in `fiqh:staemme`):
- Stamm erkennen: Wort → Stamm und Form;
- Formen bilden: Wurzel + Stamm + Form → Wort;
- Übersetzen;
- Konjugieren: Form und Person;
- Fachbegriffe in beide Richtungen.

Die falschen Antworten sind dieselbe Wurzel in anderen Stämmen oder Formen, nach Ähnlichkeit ausgewählt (Editierabstand). Dazu kommt beim Konjugieren eine Form mit einem falschen Vokal. „Warum falsch?“ sagt, was die falsche Antwort wirklich wäre. Runden laufen ohne Unterbrechung; der Sprachwechsel ist über `APP.onResume("staemme")` abgedeckt.

**Ṣarf: Selbst konjugieren** (sarf.js, `kPreset`): Der Trainer zeigt das Verb in der Zitierform (نَصَرَ يَنْصُرُ) und eine Aufgabe aus Form und Person, z. B. „تَأْكِيدُ نَفْيِ الِاسْتِقْبَالِ (Verneinte Zukunft) · أَنْتُمْ (ihr (m.))“. Von vier Formen ist eine richtig. Die falschen sind absichtlich ähnlich:
- zwei echte Formen desselben Verbs mit dem kleinsten Abstand in Buchstaben und Vokalen (andere Person derselben Form, dieselbe Person einer Nachbarform, aktiv ↔ passiv), z. B. لَنْ يَنْصُرُوا und لَمْ تَنْصُرُوا;
- eine Form mit genau einem falschen Vokal, die es nicht gibt (لَنْ تَنِصُرُوا).

„Warum falsch?“ benennt jede echte Form (Form und Person) und sagt bei der erfundenen, dass ein Vokal falsch ist. Lerneinheit ist eine Zelle der Tabelle (`ar-sk-<Verb>-<Form>-<Zeile>`), zusammen 9152. Der Trainer achtet auf den gewählten Bereich (z. B. „Nur Passiv“). Es gibt ihn für alle Verben (Spalte „Selbst konjugieren“ der Ṣarf-Übersicht) und für ein einzelnes Verb (in der Verbansicht). Die Runden laufen ohne Unterbrechung; ein Sprachwechsel setzt die Runde fort (`APP.onResume("sarf-k")`).

**Ṣarf-Quiz arabisch und deutsch**: Die Ṣarf-Fragen im Quiz (`quizQuestions` in sarf.js) nennen die Form mit ihrem arabischen Namen und dem deutschen in Klammern, dazu die Person auf Arabisch und Deutsch, z. B. „اسْمُ الْمَفْعُولِ (Partizip Passiv) · مُثَنًّى مُذَكَّرٌ (Dual m.)“ oder „Wie lautet الْفِعْلُ الْمَاضِي الْمَعْلُومُ (Vergangenheit) für هُوَ (er)?“. Die Kennungen (`ar-sq-…`) hängen nicht am Text.

**Arabische Fachbegriffe** (`arabisch/begriffe.js`, `MADINA_BEGRIFFE`): In den Grammatik- und Iʿrāb-Fragen, Erklärungen, „Warum falsch?“, Regeln, Lektionstiteln, Fachbegriffen und Ṣarf-Regeln stehen statt deutscher Grammatikwörter die arabischen Begriffe in arabischer Schrift:
- Fälle und Modi: „im Genitiv“ → مَجْرُور, „ist Jussiv“ → مَجْزُوم, „das Zeichen des Indikativs“ → „das Zeichen des رَفْع“.
- Weitere Begriffe: Perfekt → مَاضِي, Präsens → مُضَارِع, Imperativ → أَمْر, Plural/Dual/Singular → جَمْع/مُثَنًّى/مُفْرَد, Adjektiv → صِفَة, Prädikat → خَبَر, Objekt → مَفْعُول بِهِ, Präposition → حَرْف جَرّ, Genitivverbindung → إِضَافَة.
- Umschriften werden zu arabischer Schrift: Khabar, Fāʿil, Muḍāf, Ḍamma, Tanwīn …

Die Daten bleiben unverändert. arabic.js ersetzt die Begriffe erst, nachdem Kennungen und Regelzuordnung berechnet sind; Lernstand und Regeln bleiben also gleich. Ausgenommen sind Vokabel- und Übersetzungsfragen, weil die deutschen Wörter dort Bedeutungen sind. Antworten werden nur ersetzt, wenn sie danach noch verschieden sind. Steht ein eingefügter Begriff neben arabischem Text, trennt ihn ein unsichtbares LRM, damit die Wörter nicht in der falschen Reihenfolge erscheinen. Auch die neuen Iʿrāb-Sätze (irabgen) und die Arabisch-Liga nutzen die Begriffe.

**Niveau** (wie im Quiz: Anfänger · Mubtadiʾ, Fortgeschritten · Ṭālibu l-ʿIlm, Experte · Ustāḏ, Alle): Die Karte „Ganzen Satz bestimmen“ hat dieselben Niveau-Karten wie das Quiz. Die Wahl wird in `fiqh:satzlvl` gespeichert. Die Schwierigkeit eines Satzes ist die Zahl seiner Wörter plus die Zahl der schweren Analysen (nur gedachte Endung, Stelle statt Endung (fī maḥall), Ersatzzeichen, weggefallene Buchstaben, verstecktes Pronomen, fünf Nomen, maṣdar muʾawwal, zusätzliches بِـ, Vokal gegen zwei Sukūn). Die Grenzen hängen vom Buch ab: Buch 1 bis 3 / 4 / darüber, Buch 2 bis 5 / 7 / darüber. Für Buch 2 ergibt das 63, 53 und 37 Sätze. Die Wortfragen (`ar-w-…`) bekommen dieses Niveau auch im Quiz.

**Keine Wiederholung:** Eine Runde nimmt zwei Sätze des gewählten Niveaus. Jeder gezeigte Satz wird in `fiqh:satzseen` mit der Uhrzeit gespeichert. Ein Satz der letzten zwei Stunden kommt erst wieder, wenn alle anderen Sätze des Niveaus dran waren. Reihenfolge der Auswahl:
1. noch nicht gelernte Sätze,
2. gelernte Sätze,
3. kürzlich gezeigte Sätze.

Innerhalb jeder Gruppe kommt zuerst der Satz, der am längsten zurückliegt.

## Nachschlagen (Arabisch)

Im Fach Arabisch gibt es den Reiter **Nachschlagen** (auf dem Handy die Lupe). `nachschlagen.js` sammelt die Grammatikregeln aller Madina-Lektionen (`grammar`, Buch 2 erst wenn es offen ist), die Ṣarf-Regeln aus `arabisch/sarf-regeln.js` (Wurzel und Mīzān, die sechs Abwāb, Māḍī, Muḍāriʿ, die fünf Verbformen, manṣūb und maǧzūm, Befehl, Verbot, Passiv, Partizipien, Idġām, die 14 Personen – mit den Formen von نَصَرَ als Beispiel aus `sarf.js`) und die Grammatikbegriffe aus `glossar.js` (`FIQH_GLOSSAR_LIST("a")`). Die Suche vergleicht ohne Groß/Klein, Vokalzeichen und Umschriftzeichen (Genitiv, مفعول, mafʿul …); Filter Alles / Grammatik / Ṣarf / Begriffe und Themen-Knöpfe. Ohne Suchwort stehen die Ṣarf-Regeln und die Grammatik nach Lektion (aufklappbar); ein Treffer aus einer Lektion öffnet diese Lektion (`FIQH_ARABIC.openLesson`).

## Quiz: Fach und Niveau

Im Quiz-Tab wählt man oben das **Fach** (Fiqh, Taǧwīd oder Arabisch) und das **Niveau**: Anfänger / Mubtadiʾ, Fortgeschritten / Ṭālibu l-ʿIlm, Experte / Ustāḏ oder alle. Bei Taǧwīd gibt es zwei Modi: **Themenquiz** (man wählt Kapitel, dazu die Taǧwīd-Begriffe; die Fragen werden über die gewählten Kapitel verteilt, ohne Niveau) und **Gemischt** (alle Taǧwīd-Fragen gleichmäßig über die Kapitel verteilt, dazu die Stellen aus „Regel erkennen“; mit Niveau: die Kapitel sind in `app.js` `TJ_LEVEL` eingestuft, die Stellen behalten ihre Stufe), jeweils mit Punkten, Zeitbonus und Joker wie bei Fiqh. Bei Arabisch **Nach Lektionen** (Lektionen aus Madina-Buch 1, Buch 2 sobald es offen ist) oder **Nach Wissenschaften** (ohne Bindung an die Lektionen), dazu die **Bereiche** Vokabeln, Grammatik (Naḥw), Iʿrāb, Ṣarf und Übersetzen (einzeln wählbar, z. B. nur Ṣarf; `AR_AREAS` in `app.js`, gemerkt in `arareas`). Der Bereich **Zahlen** übt nur die Zahlen, die im Madina-Buch vorkommen (`arabisch/zahlen.js`, `ar-z-…`): Dual (B1 L18), 3–10 mit männlichem und weiblichem Gezählten (L19/20), 11–19 (B2 L3/6), Ordnungszahlen (B2 L3), 20–30 (B2 L10), Zehner und 21–29 weiblich (B2 L23), 100/200/300/1000 (B2 L24) – „Wie sagt man: Ich habe 13 Bücher?“ mit falschen Antworten aus vertauschtem Geschlecht und falscher Form des Gezählten, „Was bedeutet dieser Satz?“ mit leicht verwechselbaren Zahlen (3/13/30), die Zahl allein in beide Richtungen und Ordnungszahlen. Jede Frage hängt an der Lektion, die die Regel lehrt (Buchauswahl und „Nach Lektionen“ gelten also); dazu kommen die Zahlwörter und die Zahlen-Grammatikfragen dieser Lektionen (`also: "zahlen"`). Unter „Nach Wissenschaften“ wählt man außerdem das **Madina-Buch** (Beide / Buch 1 / Buch 2, gemerkt in `arbook`; Buch 2 erst wenn es offen ist) – es gilt für Vokabeln, Grammatik, Iʿrāb und Übersetzen, Ṣarf gehört zu keinem Buch, die neuen Iʿrāb-Sätze zählen zu Buch 1. Nur fürs Quiz gibt es zusätzlich Übersetzen-Fragen („Was bedeutet dieser Satz?“ zu den Beispielsätzen jeder Lektion, `ar-u-…`, arabic.js `extraQuestions`) und Ṣarf-Fragen aus `sarf.js` `quizQuestions()` („Wie lautet … für …?“ und „Welche Form ist das?“, nur eindeutige Formen, `ar-sq-…`); falsche landen im Fehlerordner. Niveau: Wörter und Grundformen im Ṣarf → Anfänger, Grammatik, Übersetzen, übrige Ṣarf-Formen → Fortgeschritten, Iʿrāb und Formen erkennen → Experte. Eine gemischte Runde verteilt sich über die Bereiche. Taǧwīd und Arabisch sind in `app.js` als `SUBS` beschrieben (Fragen, Themen, Texte); arabic.js und tajwid.js rufen am Ende `APP.renderSetup()` auf. Die Niveau-Karten zeigen, wie viele Fragen bzw. Stellen es auf jeder Stufe gibt. Die Fiqh-Fragen werden in `app.js` automatisch eingestuft (`q.lvl`): Fragen zu Meinungsunterschieden der Imame, Fatwa-Meinungen, Uṣūl-Begriffen oder genauen Maßen → Experte / Ustāḏ; die Fragen aus dem Unterricht und die Begriffsfragen aus dem Buch → Anfänger; die übrigen Vertiefungsfragen aus dem Buch → Fortgeschritten (rund 200 / 340 / 160). Bestwerte gelten je Fach, Auswahl und Niveau.

## Quellenangaben im Quiz

Jede Fiqh-Frage verweist mit `s` auf den Abschnitt ihres Themas (Index in `sections`). Abschnitte aus dem Unterricht tragen `u: "Unterricht N"`, Abschnitte aus dem İlmihal `src: "İlmihal S. …"`. Nach der Antwort, in der Auswertung und im Fehlerordner steht deshalb z. B. „Quelle: İlmihal (H. Döndüren), S. 143–150 · Wuḍūʾ – Gebetswaschung › Vertiefung: Mest, Socken und Verband“. Der Knopf in der Auswertung springt direkt zu diesem Abschnitt. Neue Fragen brauchen ebenfalls ein `s`.

## Quiz: keine Wiederholung, bis alle Fragen dran waren

In jeder Quiz-Runde (Fiqh, Taǧwīd und Arabisch, Themen- wie gemischter Modus) merkt sich `app.js` in `localStorage` („fiqh:mixseen“), wann eine Frage gestellt wurde. Eine Frage der letzten zwei Stunden kommt erst wieder, wenn alle anderen Fragen der gewählten Auswahl (Themen, Bereiche, Buch, Niveau) gestellt wurden; dann füllen die am längsten zurückliegenden die Runde auf. Nach zwei Stunden gilt eine Frage wieder als neu. Die Einstellungsübersicht zeigt, wie viele Fragen gerade pausieren. Lektionsrunden (eigene Reihenfolge nach Lernstand) und Wettbewerb sind davon nicht betroffen.

## Erinnerung an das Wochenquiz

`reminder.js` erinnert an die Runde der Woche, solange man sie noch nicht gespielt hat. `social.js` meldet nach jedem `render()` über `FIQH_REMINDER.update(...)`, welche Ligen dieser Woche noch offen sind. Die Fiqh-Liga zählt nicht mit, solange sie ruht.
- **Roter Punkt** am Reiter „Wettbewerb“ für alle angemeldeten Spieler mit bestätigter E-Mail, solange eine Liga der Woche offen ist. In der installierten App steht zusätzlich die Zahl der offenen Ligen am App-Symbol.
- **Benachrichtigung** zum Einschalten in der Wettbewerbskarte („Erinnerung einschalten“, `fiqh:remind`). Erst dieser Klick fragt nach der Erlaubnis. Es gibt höchstens zwei Erinnerungen pro Woche:
  - eine zu Beginn der Woche („Neues Wochenquiz ist da“), am ersten Nachmittag, an dem das Gerät nachsieht;
  - eine am letzten Tag, also Sonntag („Heute letzter Tag“), nur noch für die Ligen, die dann noch offen sind.

  Beide kommen nur **zwischen 16:00 und 19:30 Uhr** Ortszeit, also nach der Schule und nicht spätabends oder nachts. Sie kommen nicht, wenn die App gerade offen im Blick ist; dann reicht der Punkt.
- **Entscheidung im Service Worker** (`remindCheck` in `sw.js`): Die Seite gibt ihm ihren Zustand (Ligen, Kalender, Texte in der gewählten Sprache), er speichert ihn im Cache `fiqh-reminder`. Bei jeder Prüfung rechnet er die aktuelle Woche selbst aus und liest die öffentliche Spielerkarte `players/<uid>` (Firestore REST, Feld `comp`). Eine auf einem anderen Gerät gespielte Runde zählt also auch. Was schon gemeldet wurde, steht in `sent`, damit nichts doppelt kommt.
- **Als Nachricht aufs Handy (Web Push)**, auch bei geschlossener App. Das ist der Normalfall:
  - **Abo:** Beim Einschalten abonniert das Gerät Web Push mit dem öffentlichen Schlüssel aus `public/vapid`. Das Abo und die Angaben für den Versand werden in `push/<uid>_<Gerät>` gespeichert (`backend.pushSave`, Regeln in `firestore.rules`). Zu den Angaben gehören Zeitzone, Sprache, Ligen, Kalender und die Texte in der gewählten Sprache. Mehrere Geräte bekommen die Nachricht alle.
  - **Versand:** Die GitHub Action `.github/workflows/quiz-push.yml` läuft nachmittags alle 30 Minuten (13–18 Uhr UTC). Sie startet `.github/push/send.mjs` mit dem Dienstkonto `FIREBASE_SERVICE_ACCOUNT`. Das Skript prüft für jedes Gerät in dessen Zeitzone dieselben Regeln wie der Service Worker (`logic.mjs`, Test: `node .github/push/test.mjs`), liest `players/<uid>` und schickt die Nachricht verschlüsselt über den Push-Dienst (Apple, Google, Mozilla).
  - **Buchhaltung:** `sent` merkt sich, was schon angekündigt wurde. Abgelaufene Abos (404/410) und Abos gelöschter Konten werden entfernt. Den VAPID-Schlüssel legt das Skript beim ersten Lauf selbst an: den privaten in `config/vapid`, für niemanden lesbar, den öffentlichen in `public/vapid`.
  - **Empfang:** Der Service Worker zeigt jede Push-Nachricht (`push`-Ereignis) und trägt sie in `sent` ein. Solange Push aktiv ist (`state.push`), erinnert er nicht selbst, damit nichts doppelt kommt.
  - **Ausschalten:** löscht das Abo und meldet das Gerät ab. Beim Löschen des Kontos werden alle Abos mitgelöscht.
  - **Voraussetzungen:** Auf dem iPhone ab iOS 16.4, nur in der App vom Home-Bildschirm. Einrichtung in SETUP.md.
- **Ersatz ohne Push** (Browser ohne PushManager, oder der Versand ist noch nicht eingerichtet, also kein `public/vapid`): Periodic Background Sync (`quiz-reminder`, installierte App in Chrome, Edge oder Android) weckt den Service Worker auch bei geschlossener App. Ist die Seite offen (auch im Hintergrund), prüft sie alle 5 Minuten und beim Wechsel in den Hintergrund. Die App versucht höchstens alle 10 Minuten erneut, auf Push umzustellen. Ein Klick auf die Benachrichtigung öffnet den Wettbewerb.

## Arabisch: Sprechen (Gespräch mit NPCs)

`gespraech.js` (`FIQH_TALK`, Reiter „Sprechen“ 🎙️ in Arabisch) übt echtes Sprechen. Eine Figur stellt eine Frage und spricht sie mit der arabischen Stimme des Geräts (`speechSynthesis`). Man tippt auf das Mikrofon und antwortet laut (`SpeechRecognition`, `ar-SA`, bis zu 3 Varianten der Erkennung). Die Figur reagiert auf das Gesagte und fragt weiter.
- **Engine statt generativer KI:** `KINDS` erkennt Begrüßung (Antwort auf السَّلَامُ عَلَيْكُمْ, selbst grüßen, صَبَاحُ الْخَيْرِ), Name, Befinden (auch Zurückfragen وَأَنْتَ؟ und „müde/krank“) und Alter (Ziffern oder Zahlwörter wie خَمْسٌ وَعِشْرُونَ). Dazu kommen Land (55 Länder, auch als Nisba: مَغْرِبِيٌّ, أَلْمَانِيَّةٌ), Stadt (80 Städte; unbekannte werden aus „مِنْ …“ übernommen), ja/nein und Abschied. Vokalzeichen, Hamza-Formen und ة/ه spielen keine Rolle (`norm`). Die Reaktion nimmt das Gesagte auf: „تَشَرَّفْنَا يَا أَحْمَدُ!“, „عُمْرُكَ ١٥ سَنَةً“ (mit richtiger Zählform), „بَرْلِين مَدِينَةٌ جَمِيلَةٌ“.
- **Nicht verstanden:** Die Figur sagt „عَفْوًا، لَمْ أَفْهَمْ“ und wiederholt die Frage. Dann erscheint eine Musterantwort (arabisch, deutsch, zum Anhören). Nach drei Versuchen geht das Gespräch weiter. „Überspringen“ ist jederzeit möglich.
- **Ergebnis:** 2 Punkte für eine Antwort auf Anhieb, 1 für eine spätere. Am Ende stehen die Tipps (z. B. „Ganzer Satz: عُمْرِي … سَنَةً“) und das Gesagte (Name, Land, Stadt). Das beste Ergebnis je Situation steht in `fiqh:talk`.
- **Brüder sprechen mit Brüdern, Schwestern mit Schwestern.** Das Geschlecht kommt aus dem Spielerprofil, sonst wählt man es selbst („Ich bin: Bruder | Schwester“, `fiqh:talkopts`). Die Texte haben `{m|f}`-Formen (حَالُكَ / حَالُكِ).
- **Stufe 1 (Anfänger):** Begrüßen und ins Gespräch kommen. 4 Situationen: nach dem Gebet in der Moschee (Yūsuf/Maryam), erster Tag an der Universität (Ḥāmid/Ḫadīǧa, man grüßt selbst zuerst), erste Stunde beim Lehrer (Ustāḏ ʿUmar/Ustāḏa Fāṭima), im Flugzeug nach Medina (Saʿīd/Sāra). Stufe 2 und 3 sind angekündigt.
- **Spracherkennung im Gerät** (`stt.js`, `FIQH_STT`; Standard auf iPhone/iPad, umschaltbar „📱 Im Gerät | 🌐 Browser“): Whisper (base, mehrsprachig, 8-Bit: Encoder 23 MB + Decoder 54 MB) über transformers.js 3.5.1, ganz im Browser (WASM). Damit wird die Spracherkennung von Safari umgangen, die auf iPhone/iPad nach einigen Antworten aussetzt.
  - **Laden:** Modell und Bibliothek werden beim ersten Gespräch geladen, mit Fortschrittsanzeige. Danach liegen sie in `transformers-cache` bzw. `transformers-lib`; `sw.js` löscht diese Speicher bei Updates nicht. Die Erkennung arbeitet dann auch offline.
  - **Aufnahme:** Das Mikrofon wird beim ersten Tippen einmal geöffnet und gehalten. Ein Lautstärke-Detektor lernt im ersten halben Sekunde das Grundrauschen, erkennt den Anfang einer Antwort und beendet sie nach 1,2 s Stille (höchstens 12 s). Wartet er 9 s vergeblich, endet die Aufnahme leer, und die App hört bis zu zweimal still weiter zu. Das Stück wird auf 16 kHz gebracht und erkannt (`language: "arabic"`).
  - **Getestet:** Whisper erkennt 10 Testsätze (synthetische Stimme) gut. Die Abweichungen (المانية، طرقية، استمبور، عمر يعشرون) fängt der tolerante Vergleich ab (`fuzzy`, `sound`, Zahlwörter mit vorangestelltem Buchstaben). Im Browser dauert eine Antwort etwa 3 s auf einem Server ohne Grafik. Ein ganzes Gespräch lief mit einer Aufnahme als Mikrofon durch.
- **Nur Sprechen, wie ein echtes Gespräch:** Es gibt keine Tastatur und kein Textfeld.
  - Sobald die Figur ausgesprochen hat, hört die App von selbst zu (`autoListen`, „Automatisch zuhören“, an in `fiqh:talkopts.auto`). Muss man selbst zuerst sprechen (grüßen), hört sie sofort zu. Das Mikrofon-Symbol ist nur noch zum Beenden oder Neustarten.
  - **Mikrofon-Erlaubnis nur einmal (iPhone/iPad):** Beim ersten Gespräch oder Mikrofon-Test (ein Tippen) öffnet die App das Mikrofon mit `getUserMedia`. Sie hält es offen, solange die App läuft (`holdMic`), auch über Gesprächsende, „zurück“ und Hintergrund hinweg. So fragt Safari nicht vor jeder Antwort neu. Nur wenn iOS den Zugriff selbst beendet, wird er neu geholt. Kann die Erkennung bei gehaltenem Mikrofon nicht aufnehmen (`audio-capture`), wird es freigegeben und einmal neu versucht.
  - **Andere Schriftzeichen:** Apples Spracherkennung liefert oft persische Buchstaben (ی statt ي, ک statt ك) und unsichtbare Richtungszeichen (U+200F u. a.). `norm` behandelt sie wie die arabischen bzw. entfernt sie. Vorher wurde z. B. „اسمی علی“ nicht als Name erkannt.
  - **Technische Angabe** an der Meldung „nichts verstanden“, z. B. „[leer ×3, Code: no-speech, iOS, App]“, damit man auf einem Screenshot sieht, was die Erkennung zurückgab.
  - **Technik-Details** unter dem Mikrofon (auf iPhone/iPad, sonst nach einem Fehler): Für die letzten 4 Aufnahmen steht dort, was die Erkennung meldete, mit Sekunden: `los(+mic) → start → ton → sprache → text → fehler:… → ende(leer)`. So sieht man auf einem Screenshot, wo Safari aussetzt.
  - **Safari-Aussetzer:** Auf iPhone/iPad ist jede Antwort eine kurze Einzelaufnahme (`continuous = false`). Kommt eine Aufnahme leer zurück, hört die App bis zu zweimal still weiter zu (`emptyRuns`), erst dann erscheint ein Hinweis. Nicht, wenn man selbst beendet hat.
  - Über App-Starts hinweg merkt sich nur Safari die Erlaubnis: „aA“ → Website-Einstellungen → Mikrofon → Erlauben.
- **Auf jede Art von Antwort vorbereitet** (`answer`):
  - **Gegenfragen** (وَأَنْتَ؟ مَا اسْمُكَ؟ كَمْ عُمْرُكَ؟ مِنْ أَيْنَ أَنْتَ؟ …) beantwortet die Figur mit eigenen Angaben. Jede Figur hat Alter, Land und Stadt (`npc.age/from/city`).
  - **Wiederholung** (مَاذَا؟ مَرَّةً أُخْرَى، لَمْ أَفْهَمْ، بِبُطْءٍ): Die Figur spricht langsamer. Bei „لَا أَعْرِفُ“ hilft sie. Dank und Gruß zwischendurch erwidert sie. Nichts davon zählt als Fehler.
  - **Mehrere Angaben in einem Satz** werden gemerkt (`extras`, `run.pre`); spätere Fragen dazu entfallen, die Figur reagiert nur darauf.
  - **Antwort auf eine andere Frage** (z. B. das Alter, wenn nach dem Land gefragt war; ein Land, wenn nach der Stadt gefragt war): Die Figur nimmt sie auf („…، وَلَكِنْ مِنْ أَيْنَ أَنْتَ؟“) und fragt erneut, ohne Fehlerpunkt (`other`).
  - **Stoppwörter** (`STOP`: Fragewörter, Dank, Gruß, Zahlen …) sind nie Name, Land oder Stadt. Ein Name endet vor „وعمري“ usw. Eine Vermutung ohne Signalwort zählt nicht, wenn der Satz eindeutig etwas anderes ist.
  - **Abwechslung:** Reaktionen und „nicht verstanden“ variieren. Beim zweiten Versuch wird die Frage anders gestellt (`ALT`).
- **Zuhören, robust für echte Geräte:**
  - Die Stimme der Figur wird erst beendet; das Mikrofon startet, wenn das Audio frei ist (iPhone).
  - Die Erkennung läuft durchgehend (`continuous`) und endet von selbst 1,5 s nach den letzten Worten, spätestens nach 15 s, oder mit einem Tippen. Safari liefert oft kein Endergebnis, darum ist das nötig.
  - Safaris wiederholte, wachsende Teilergebnisse werden nicht doppelt gezählt (`collect`).
  - Eine Statuszeile zeigt „Mikrofon an – sprich jetzt“, dann den erkannten Text live. Kommt nach 5 s nichts vom Mikrofon, erscheint ein Hinweis.
  - Fehlercodes werden erklärt; auf dem iPhone mit dem Hinweis auf die Diktierfunktion. Wird `ar-SA` nicht unterstützt, folgen `ar` und `ar-EG`.
- **Safari auf iPhone/iPad:**
  - Safari setzt manchmal die vorige Erkennung vor die neue („وعليكم السلام … واسمي علي“). Schon Gehörtes wird deshalb vorne abgeschnitten (`fresh`).
  - Wiederholt das Gerät nur eine schon verstandene Antwort, zählt das nicht als Fehlversuch.
  - Signalwörter gelten auch mit و/ف davor (واسمي، وانا).
  - Endet eine Erkennung sofort ohne Ton, startet sie einmal von selbst neu.
  - Nach den letzten Worten wird 2 s gewartet.
  - „nicht verstanden“ sagt jetzt, was fehlte („gehört, aber keinen Namen erkannt“).
- **Dauerhafte Mikrofon-Erlaubnis** kann eine Website nicht selbst setzen. Die Auswahlseite erklärt je Gerät, wo man sie einstellt (Safari: „aA“ → Website-Einstellungen → Mikrofon → Erlauben; Chrome: Schloss-Symbol). In der Home-Bildschirm-App fragt iOS einmal pro App-Start.
- **Mikrofon testen** (Auswahlseite): zeigt mit Zeitstempel, was ankommt: Erkennung läuft, Mikrofon nimmt auf, Sprache erkannt, erkannter Text oder Fehler. So lässt sich auf jedem Gerät sehen, woran es hängt.
- **Ohne Spracherkennung** (z. B. Firefox) erscheint der Hinweis, Chrome oder Safari zu nehmen. Chrome schickt die Aufnahme für die Erkennung an Google.

## Arabisch-Liga: jede Woche gleich schwer

Seit Woche 1 der ersten Saison (`AR_BALANCED_FROM` in `social.js`) gilt:
- **Vokabeln**: 10 Wörter aus den Lektionen der Woche, immer 5 × Arabisch → Deutsch und 5 × Deutsch → Arabisch, jedes Wort nur einmal.
- **Grammatik**: nicht mehr an die Lektionen gebunden. Alle Grammatikfragen des Buchs werden in Buchreihenfolge in 10 Stufen geteilt (leicht → schwer), jede Woche kommt je eine Frage aus jeder Stufe. Innerhalb einer Stufe wiederholt sich eine Frage erst, wenn alle dran waren.
- **Iʿrāb**: die Satzmuster von `irabgen.js` kommen der Reihe nach dran (`make(…, balanced)`), jede Woche also dieselbe Mischung.
- **Sarf**: zwei Verben aus zwei verschiedenen Abwāb.

**Zwei Stufen** (Knöpfe „Arabisch · Buch 1 | Arabisch · Buch 2“, `AR_LEAGUES` in `social.js`): Jede Stufe hat eine eigene Wertung, eigene Ranglisten und einen eigenen Versuch pro Woche. Man kann also beide spielen.
- **Buch 1** (Schlüssel `s1w2a`, bisher „Arabisch-Liga“): wie oben.
- **Buch 2** (Schlüssel `s1w2b`), alles aus Madina-Buch 2 (31 Lektionen):
  - 10 Vokabeln aus den Lektionen der Woche (ein Viertel des Buchs pro Woche, 5 + 5 Richtungen);
  - 10 Grammatikfragen und 10 Iʿrāb-Fragen aus dem ganzen Buch, je eine aus jedem Zehntel, von leicht nach schwer (`arGrammar(A, i, 2, …)`);
  - **neuer Sarf mit Passiv**: ein Verb aktiv (Vergangenheit, Gegenwart) und ein transitives Verb aus einem anderen Bāb im Passiv: الْمَاضِي الْمَجْهُولُ und الْمُضَارِعُ الْمَجْهُولُ (`arTables`). Auch hier sind es 4 Tabellen, also gleich viele Punkte möglich wie in Buch 1.
- Die Erinnerung (`reminder.js`) nennt nur die Stufen, die man schon gespielt hat; vorher die gewählte.


## Belege (Dalīl) zu den Antworten

`fiqh-belege.js` ordnet Fiqh-Fragen (Schlüssel: deutsche Frage) ihre Belege zu: `[Art, Stelle, Text de, Text en, İlmihal-Seite, Fußnote, Stelle en]`. Arten: Q Qurʾān (Sure Vers), H Hadith (Sammlung und Kitāb, Überlieferer), A Wort eines Gefährten, I Idschmāʿ, K Qiyās, S Istiḥsān, R Rechtsgrundsatz, J Begründung der Gelehrten (kein direkter Text), L Sprache. Seite und Fußnote verweisen auf das gedruckte İlmihal (die Fußnotentexte fehlen im PDF). Seite 0 heißt: Beleg nicht aus dem Buch, sondern ergänzt. Angezeigt werden die Belege nach der Antwort, in der Auswertung und im Fehlerordner. Erfasst sind alle 698 Fragen. Die Hadith-Angaben (Sammlung, Kapitel, Überlieferer) sind ergänzt, weil der Buchtext meist nur die Überlieferer nennt. Bei rund 250 Belegen stehen Hadithnummern dabei (Zählung wie auf sunnah.com: Buḫārī und Muslim nach Fuʾād ʿAbd al-Bāqī bzw. Fatḥ al-Bārī, die Sunan in der üblichen Zählung); wo eine Nummer nicht sicher war, fehlt sie. Statt Sammelangaben wie „Uṣūl-Gelehrte“ werden, wo möglich, die Gelehrten und Werke genannt.
