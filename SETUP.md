# Einrichtung: eigene Website mit Konten

Die Seite liegt kostenlos auf **GitHub Pages**. Konten, Ranglisten und der Wochenwettbewerb laufen über **Firebase** (Google), ebenfalls kostenlos im „Spark“-Tarif. Dauer: etwa 20 Minuten.

## 1. Firebase-Projekt anlegen
1. <https://console.firebase.google.com> öffnen, mit einem Google-Konto anmelden, **Projekt hinzufügen**.
   Name z. B. `fiqh-kompass`. Google Analytics wird nicht gebraucht und kann aus bleiben.
2. **Build → Authentication → Jetzt starten → Anmeldemethode**: **E-Mail/Passwort** aktivieren.
   Den „E-Mail-Link (ohne Passwort)“ nicht aktivieren.
3. In **Authentication → Einstellungen**:
   - **Autorisierte Domains**: `memo7676.github.io` hinzufügen. Das ist die Adresse aus Schritt 3.
   - **Passwortrichtlinie** (empfohlen): mindestens 8 Zeichen, Klein- und Großbuchstaben oder Ziffern verlangen.
     Die Seite prüft das auch selbst, die Richtlinie sichert es zusätzlich auf dem Server.
   - **Schutz vor E-Mail-Enumeration**: eingeschaltet lassen.
4. **Authentication → Vorlagen**: unten die **Vorlagensprache auf Deutsch** stellen.
   Dann sind die Bestätigungs- und Passwort-Mails deutsch.
5. **Build → Firestore Database → Datenbank erstellen**:
   - Standort **`eur3 (Europa)`** oder **`europe-west3 (Frankfurt)`**. Den Standort kann man später nicht mehr ändern.
   - Im **Produktionsmodus** starten.
6. **Firestore → Regeln**: den gesamten Inhalt von [`firestore.rules`](firestore.rules) einfügen und **Veröffentlichen**.
7. **Projekteinstellungen (Zahnrad) → Allgemein → Meine Apps → Web-App hinzufügen (`</>`)**.
   Einen Namen vergeben, Firebase Hosting ist nicht nötig. Danach wird ein `firebaseConfig`-Objekt angezeigt.
8. Dieses Objekt in [`firebase-config.js`](firebase-config.js) einsetzen, statt `null`:
   ```js
   window.FIQH_FIREBASE = {
     apiKey: "…",
     authDomain: "….firebaseapp.com",
     projectId: "…",
     storageBucket: "…",
     messagingSenderId: "…",
     appId: "…"
   };
   ```
   Diese Werte sind nicht geheim, jede Firebase-Website liefert sie an den Browser aus. Geschützt werden die Daten durch die Regeln aus Schritt 6.

## 2. Datenschutz & Impressum
In [`datenschutz.html`](datenschutz.html) die gelb markierten Stellen ausfüllen: Name, Anschrift, E-Mail.
Für eine öffentliche Seite in Deutschland sind Impressum und Datenschutzhinweise Pflicht. Der Text ist eine Vorlage und keine Rechtsberatung.

## 3. GitHub Pages einschalten
1. Im Repository auf GitHub: **Settings → Pages**.
2. **Source: Deploy from a branch**, Branch **`main`** (nach dem Mergen) oder `claude/fiqh-reference-quiz-5ykw73`, Ordner **`/ (root)`**, **Save**.
3. Nach 1–2 Minuten ist die Seite unter **https://memo7676.github.io/Space/** erreichbar.
   Im kostenlosen GitHub-Tarif muss das Repository dafür **öffentlich** sein.

## 4. Testen
1. Seite öffnen → **Wettbewerb → Registrieren**.
2. Die Bestätigungs-Mail anklicken, zurück auf die Seite, **„Ich habe bestätigt“**.
3. Wochenquiz spielen. Die Punkte erscheinen in der Top 10.

## Gut zu wissen
- **Kosten:** Der Spark-Tarif ist kostenlos und bricht bei Überschreitung ab, statt Geld zu verlangen.
  Grenzen: 50 000 Lesezugriffe und 20 000 Schreibzugriffe pro Tag.
  Jeder Seitenbesuch im Reiter „Wettbewerb“ liest einmal alle Spielerprofile. Bis einige hundert Spieler reicht das gut.
- **Moderation:** Unpassende Namen oder Bilder kannst du in der Firebase-Konsole löschen oder ändern:
  **Firestore → `players` / `avatars` / `usernames`**. Konten sperren geht unter **Authentication → Nutzer**.
  Gemeldete Chats stehen unter **Firestore → `reports`**, mit Begründung, den letzten Nachrichten und der Chat-ID.
  Schau dort regelmäßig nach.
- **Neue Regeln automatisch veröffentlichen:** Die GitHub Action `.github/workflows/firestore-rules.yml` testet
  `firestore.rules` bei jeder Änderung im Emulator und veröffentlicht sie danach selbst in Firebase.
  Dafür braucht sie einmalig den Schlüssel eines Dienstkontos als GitHub-Secret:
  1. Firebase → Zahnrad → **Projekteinstellungen → Dienstkonten** → **Neuen privaten Schlüssel generieren**.
     Es wird eine `.json`-Datei heruntergeladen.
  2. GitHub → Repository → **Settings → Secrets and variables → Actions → New repository secret**.
     Name: `FIREBASE_SERVICE_ACCOUNT`. Bei „Secret“ den **gesamten Inhalt** der `.json`-Datei einfügen → **Add secret**.
  3. Die heruntergeladene Datei danach löschen. Den Schlüssel nie in einen Chat, eine Mail oder ins Repository kopieren:
     Er erlaubt vollen Zugriff auf das Firebase-Projekt. In den GitHub-Secrets ist er verschlüsselt, und niemand kann ihn dort wieder ansehen.

  Ohne Secret laufen nur die Tests. Dann die Regeln wie oben von Hand einfügen: Firestore → Regeln → Veröffentlichen.
- **Erinnerung als Nachricht aufs Handy (Web Push):** Die GitHub Action `.github/workflows/quiz-push.yml` läuft
  nachmittags alle 30 Minuten und schickt die Erinnerung an das Wochenquiz an alle Geräte, auf denen sie eingeschaltet ist.
  Sie kommt auch an, wenn die App geschlossen ist. Die Action braucht **dasselbe Secret `FIREBASE_SERVICE_ACCOUNT`** wie oben, sonst nichts.
  Beim ersten Lauf legt sie das Schlüsselpaar für Web Push selbst in Firebase an: `config/vapid` ist privat, `public/vapid` öffentlich.
  Einmalig nach dem Einrichten:
  1. Die neuen Regeln müssen in Firebase sein. Mit Secret macht das die Action „Firestore-Regeln“ selbst, sonst von Hand wie in Schritt 6.
  2. GitHub → **Actions → „Wochenquiz-Erinnerung (Push)“ → Run workflow**. Danach können die Schüler in der Wettbewerbskarte
     „Erinnerung einschalten“ tippen. Wer sie schon eingeschaltet hatte, wird beim nächsten Öffnen der App automatisch umgestellt.

  Auf dem **iPhone** geht das ab iOS 16.4, und nur wenn die App über **Teilen → „Zum Home-Bildschirm“** installiert ist und von dort geöffnet wird.
  Android, Windows und macOS brauchen das nicht. Das Protokoll der Action zeigt nur Zahlen (gesendet, nichts fällig, abgelaufen), keine Namen.
- **Chat-Index:** Der Chat braucht keinen eigenen Index. Falls Firebase im Browser trotzdem „requires an index“ meldet, führt der Link in der Fehlermeldung direkt zum Anlegen.
- **Regeln testen:** `cd tests && npm install && npm test` startet den Firestore-Emulator (Java nötig) und prüft 131 Fälle,
  z. B. doppelte Namen, Kunya-Pflicht, fremde Punkte, einen zweiten Versuch pro Woche, Chat zwischen Bruder und Schwester,
  Mitlesen durch Dritte, Blockieren, Skripte als Profilbild oder fremde Push-Abos.
- **Regeln per Kommandozeile hochladen** (statt Schritt 6): `npx firebase-tools deploy --only firestore:rules --project <projekt-id>`.
