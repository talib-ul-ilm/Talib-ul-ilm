/* Erinnerung an das Wochenquiz.
   social.js calls FIQH_REMINDER.update(info) after every render:
     info = { uid, ready, open: [league names still open this week], played: [comp keys],
              leagues: [{ sfx, name }], cal: { anchor, week, per, n } }
   - A red dot on the „Wettbewerb“ tab while a league of this week is still open (everyone, no permission needed);
     in the installed app also the number on the app icon.
   - Opt-in system notifications (button in the competition card). The service worker decides
     (sw.js, remindCheck): only between 16:00 and 19:30 local time, once at the start of the week
     („Neues Wochenquiz ist da“) and once on the last day (Sunday) – and only while a league is open.
     It re-reads the public score card (players/<uid>), so a round played on another device counts.
   - Delivery as a message on the phone (Web Push), also when the app is closed: the device subscribes
     with the public key from public/vapid and stores the subscription plus the texts and calendar in
     push/<uid>_<device> (backend.pushSave). The GitHub Action .github/workflows/quiz-push.yml
     (.github/push/send.mjs) sends the reminder by the same rules. While push is active the service
     worker does not remind on its own (state.push), so nothing comes twice.
   - Without push (no PushManager, or the sender is not set up yet: no public/vapid): Periodic Background
     Sync (installed app in Chrome/Edge/Android) and, while the page is open in the background, a check
     every few minutes. Other browsers: only the dot in the app. */
(function () {
  "use strict";
  var APP = window.FIQH_APP;
  if (!APP) return;
  var T = window.T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined ? v[k] : m; }) : s; };
  function $(sel) { return document.querySelector(sel); }
  var FROM = 16 * 60, TO = 19 * 60 + 30;          // notification window, minutes after midnight (local time)
  var CFG = window.FIQH_FIREBASE || {};
  var hasSW = "serviceWorker" in navigator && /^https?:$/.test(location.protocol);
  var hasNote = typeof Notification !== "undefined";
  var standalone = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var last = null, lastSent = "", periodic = null;
  var hasPush = hasSW && "PushManager" in window;
  var pushState = hasPush ? "unknown" : "none";   // unknown | busy | on | wait (sender not set up yet) | error | none

  function on() { return APP.store("remind") === "on" && hasNote && Notification.permission === "granted"; }
  function sw(msg) {
    if (!hasSW) return;
    navigator.serviceWorker.ready.then(function (reg) { if (reg.active) reg.active.postMessage(msg); }).catch(function () {});
  }

  /* state for the service worker; sent only when it changed */
  function push() {
    if (!last) return;
    var state = {
      on: on(), push: pushState === "on", uid: last.ready ? last.uid : null, played: last.played, leagues: last.leagues,
      anchor: last.cal.anchor, week: last.cal.week, per: last.cal.per, from: FROM, to: TO,
      project: CFG.projectId || "", key: CFG.apiKey || "", locale: window.I18N ? window.I18N.locale : "de-DE", and: T(" und "),
      texts: {
        "new": { title: T("Neues Wochenquiz ist da"), body: T("Woche {n} von {m} ist offen: {leagues}. Du hast einen Versuch – bis Sonntag, 24 Uhr.") },
        last: { title: T("Heute letzter Tag für das Wochenquiz"), body: T("Noch nicht gespielt: {leagues}. Die Runde endet heute um 24 Uhr.") }
      }
    };
    var json = JSON.stringify(state);
    if (json === lastSent) return;
    lastSent = json;
    sw({ type: "remind", state: state });
    if (pushState === "on") savePush(state);
  }

  /* ---------- Web Push ---------- */
  function b64(s) {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    var raw = atob(s + "===".slice((s.length + 3) % 4)), out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function same(buf, arr) {
    if (!buf) return false;
    var a = new Uint8Array(buf);
    if (a.length !== arr.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== arr[i]) return false;
    return true;
  }
  function deviceId(endpoint) {
    var h = 5381;
    for (var i = 0; i < endpoint.length; i++) h = (h * 33 + endpoint.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  /* the public key the sender created (public/vapid) – none yet means: the sender is not set up */
  function vapidKey() {
    if (!CFG.projectId) return Promise.resolve(null);
    var url = "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(CFG.projectId) +
      "/databases/(default)/documents/public/vapid" + (CFG.apiKey ? "?key=" + encodeURIComponent(CFG.apiKey) : "");
    return fetch(url, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { return d && d.fields && d.fields.key && d.fields.key.stringValue || null; }, function () { return null; });
  }
  var subscription = null, savedJson = "", tried = 0;
  function ensurePush() {
    if (!hasPush || !on() || !last || !last.ready || pushState === "busy" || pushState === "on") return;
    var B = window.FIQH_BACKEND;
    if (!B || !B.pushSave) return;
    if ((pushState === "wait" || pushState === "error") && Date.now() - tried < 10 * 6e4) return;   // retry at most every 10 minutes
    tried = Date.now();
    pushState = "busy";
    vapidKey().then(function (key) {
      if (!key) { pushState = "wait"; return; }
      var app = b64(key);
      return navigator.serviceWorker.ready.then(function (reg) {
        return reg.pushManager.getSubscription().then(function (sub) {
          /* a subscription made with an older key would never receive anything */
          if (sub && sub.options && sub.options.applicationServerKey && !same(sub.options.applicationServerKey, app)) return sub.unsubscribe().then(function () { return null; });
          return sub;
        }).then(function (sub) {
          return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: app });
        });
      }).then(function (sub) {
        subscription = sub;
        pushState = "on";
        lastSent = "";          // send the state again, now with push: true – and save it
      });
    }).catch(function () { pushState = "error"; }).then(function () { render(); push(); });
  }
  function savePush(state) {
    var B = window.FIQH_BACKEND;
    if (!subscription || !B || !B.pushSave) return;
    var tz = "Europe/Berlin";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) {}
    var data = {
      sub: JSON.parse(JSON.stringify(subscription)), tz: tz, locale: state.locale, leagues: state.leagues,
      anchor: state.anchor, week: state.week, per: state.per, from: state.from, to: state.to, and: state.and, texts: state.texts
    };
    var json = JSON.stringify(data);
    if (json === savedJson) return;
    savedJson = json;
    B.pushSave(deviceId(subscription.endpoint), data).catch(function () { savedJson = ""; pushState = "error"; render(); lastSent = ""; push(); });
  }
  function stopPush() {
    var B = window.FIQH_BACKEND, sub = subscription;
    subscription = null; savedJson = "";
    if (pushState !== "none") pushState = "unknown";
    var done = function (s) {
      if (!s) return;
      if (B && B.pushDelete) B.pushDelete(deviceId(s.endpoint)).catch(function () {});
      s.unsubscribe().catch(function () {});
    };
    if (sub) done(sub);
    else if (hasPush) navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(done).catch(function () {});
  }

  function dot() {
    var d = $("#comp-dot");
    if (!d) return;
    var n = last && last.ready ? last.open.length : 0;
    d.hidden = !n;
    d.title = n ? T("Wochenquiz noch nicht gespielt") : "";
    /* installed app: the number of open leagues on the app icon (page only – in the worker it is not reliable) */
    if (standalone && navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(function () {});
  }

  function canPeriodic() { return hasSW && "periodicSync" in ServiceWorkerRegistration.prototype; }
  function registerPeriodic() {
    if (!canPeriodic()) { periodic = false; return; }
    navigator.serviceWorker.ready.then(function (reg) {
      var go = function () {
        return reg.periodicSync.register("quiz-reminder", { minInterval: 3 * 36e5 }).then(function () { periodic = true; render(); });
      };
      var ask = navigator.permissions && navigator.permissions.query ? navigator.permissions.query({ name: "periodic-background-sync" }) : Promise.resolve({ state: "granted" });
      return ask.then(function (p) { if (p.state === "granted") return go(); periodic = false; render(); }, go);
    }).catch(function () { periodic = false; render(); });
  }
  function unregisterPeriodic() {
    if (!canPeriodic()) return;
    navigator.serviceWorker.ready.then(function (reg) { return reg.periodicSync.unregister("quiz-reminder"); }).catch(function () {});
  }

  /* the box in the competition card */
  function render() {
    var box = $("#remind");
    if (!box) return;
    if (!last || !last.uid) { box.hidden = true; return; }
    box.hidden = false;
    var html, when = T("Zu Beginn jeder Woche und am letzten Tag (Sonntag), jeweils zwischen 16 und 19:30 Uhr – nur solange du die Runde noch nicht gespielt hast.");
    if (!hasNote || !hasSW) {
      html = "<p>" + (ios && !standalone
        ? T("Erinnerungen an das Wochenquiz: Füge die App zuerst zum Home-Bildschirm hinzu (Teilen → „Zum Home-Bildschirm“) und öffne sie von dort. Dann kannst du sie hier einschalten.")
        : T("Dieser Browser kann keine Benachrichtigungen anzeigen. Der rote Punkt beim Wettbewerb zeigt dir trotzdem, wenn das Wochenquiz noch offen ist.")) + "</p>";
    } else if (Notification.permission === "denied") {
      html = "<p>" + T("Benachrichtigungen sind für diese Seite blockiert. Erlaube sie in den Website-Einstellungen deines Browsers, dann kannst du die Erinnerung hier einschalten.") + "</p>";
    } else if (on()) {
      html = '<p><b>' + T("Erinnerung an das Wochenquiz ist an.") + "</b> " + when + " " +
        (pushState === "on" ? T("Sie kommt als Nachricht auf dein Gerät, auch wenn die App geschlossen ist.")
          : pushState === "busy" || pushState === "unknown" && hasPush ? ""
          : periodic === false ? T("In diesem Browser kommt sie nur, solange die Seite (auch im Hintergrund) geöffnet ist. Als installierte App in Chrome oder Edge kommt sie auch, wenn die App geschlossen ist.") : "") + "</p>" +
        '<button type="button" class="btn btn-sm" data-remind="off">' + T("Ausschalten") + "</button>";
    } else {
      html = "<p><b>" + T("Nie mehr ein Wochenquiz verpassen") + "</b> " + when + "</p>" +
        '<button type="button" class="btn btn-sm" data-remind="on">' + T("Erinnerung einschalten") + "</button>";
    }
    box.innerHTML = html;
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-remind]");
    if (!b) return;
    if (b.getAttribute("data-remind") === "off") {
      APP.store("remind", "off"); unregisterPeriodic(); stopPush(); render(); push(); return;
    }
    b.disabled = true;
    Promise.resolve(Notification.permission === "granted" ? "granted" : Notification.requestPermission()).then(function (p) {
      if (p === "granted") {
        APP.store("remind", "on");
        registerPeriodic();
        ensurePush();
        /* a short confirmation, so the student sees what a reminder looks like */
        navigator.serviceWorker.ready.then(function (reg) {
          return reg.showNotification(T("Erinnerung eingeschaltet"), {
            body: T("Wir melden uns, wenn ein neues Wochenquiz da ist – nachmittags zwischen 16 und 19:30 Uhr."),
            icon: "icons/icon-192.png", tag: "quiz-reminder-on"
          });
        }).catch(function () {});
      }
      render(); push();
    }, function () { render(); });
  });

  /* while the page is open: let the service worker check now and then (it only notifies when the page is not in view) */
  setInterval(function () { if (on()) sw({ type: "remind-check" }); }, 5 * 6e4);
  document.addEventListener("visibilitychange", function () { if (document.hidden && on()) sw({ type: "remind-check" }); });
  /* a click on a notification focuses an open page: go to the competition */
  if (hasSW) navigator.serviceWorker.addEventListener("message", function (e) {
    if (e.data && e.data.type === "open-comp") { APP.showView("wettbewerb"); window.scrollTo(0, 0); }
  });
  if (hasSW && navigator.serviceWorker.startMessages) navigator.serviceWorker.startMessages();
  if (on()) registerPeriodic();

  window.FIQH_REMINDER = {
    update: function (info) { last = info; dot(); render(); push(); ensurePush(); }
  };
})();
