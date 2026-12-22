/* Spracherkennung im Gerät (für „Sprechen“, gespraech.js): Whisper (base, mehrsprachig, 8-Bit, ≈ 77 MB)
   über transformers.js, ganz im Browser – ohne die Spracherkennung von Safari/Chrome, die auf iPhone und iPad
   nach einigen Antworten aussetzt und immer wieder nach dem Mikrofon fragt.
   - Modell und Bibliothek kommen beim ersten Mal von Hugging Face bzw. jsDelivr und bleiben danach im
     Gerät gespeichert (Cache „transformers-cache“, sw.js löscht ihn bei Updates nicht).
   - Aufnahme: das Mikrofon wird einmal geöffnet und gehalten; ein einfacher Lautstärke-Detektor erkennt
     Anfang und Ende einer Antwort (Ende nach 1,2 s Stille), das Stück wird auf 16 kHz gebracht und erkannt.
   window.FIQH_STT = { load(onProgress), ready(), listen({ onState }) → Promise<text>, stop(), transcribe(Float32Array) } */
(function () {
  "use strict";
  var LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1/dist/transformers.min.js";
  var MODEL = "onnx-community/whisper-base";
  var asr = null, loading = null, progress = {}, lastPct = 0;

  /* ---------- model ---------- */
  function load(onProgress) {
    if (asr) return Promise.resolve(asr);
    if (loading) { if (onProgress) loading.listeners.push(onProgress); return loading.p; }
    var listeners = onProgress ? [onProgress] : [];
    loading = { listeners: listeners, p: null };
    loading.p = import(LIB).then(function (T) {
      T.env.allowLocalModels = false;
      try { T.env.backends.onnx.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1; } catch (e) {}
      return T.pipeline("automatic-speech-recognition", MODEL, {
        dtype: { encoder_model: "q8", decoder_model_merged: "q8" },
        device: "wasm",
        progress_callback: function (p) {
          if (!p || !p.file) return;
          if (p.status === "progress" && p.total) progress[p.file] = { loaded: p.loaded, total: p.total };
          if (p.status === "done" && progress[p.file]) progress[p.file].loaded = progress[p.file].total;
          var l = 0, t = 0;
          Object.keys(progress).forEach(function (k) { l += progress[k].loaded; t += progress[k].total; });
          var pct = t ? Math.floor(l / t * 100) : 0;
          if (pct !== lastPct) { lastPct = pct; listeners.forEach(function (fn) { try { fn(pct, t); } catch (e) {} }); }
        }
      });
    }).then(function (pipe) {
      asr = pipe;
      listeners.forEach(function (fn) { try { fn(100); } catch (e) {} });
      return asr;
    }, function (e) { loading = null; throw e; });
    return loading.p;
  }
  function transcribe(audio16k) {
    return load().then(function (pipe) {
      return pipe(audio16k, { language: "arabic", task: "transcribe" });
    }).then(function (r) { return String(r && r.text || "").trim(); });
  }

  /* ---------- microphone, held open ---------- */
  var stream = null, ctx = null, src = null, proc = null, rec = null;
  function live() { return !!stream && stream.getAudioTracks().some(function (t) { return t.readyState === "live"; }); }
  /* must be called from a tap the first time (iPhone: AudioContext and microphone need a user gesture) */
  function open() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return Promise.reject(new Error("no-audio"));
      ctx = new AC();
    }
    var resumed = ctx.state === "suspended" ? ctx.resume() : Promise.resolve();
    if (live() && proc) return resumed;
    return resumed.then(function () {
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    }).then(function (st) {
      stream = st;
      if (src) try { src.disconnect(); } catch (e) {}
      src = ctx.createMediaStreamSource(st);
      proc = ctx.createScriptProcessor(4096, 1, 1);
      proc.onaudioprocess = function (e) { if (rec) rec.push(e.inputBuffer.getChannelData(0)); };
      src.connect(proc);
      proc.connect(ctx.destination);       // the output stays silent (we never write to it)
    });
  }
  function rms(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * a[i]; return Math.sqrt(s / a.length); }
  /* linear resampling to 16 kHz */
  function to16k(chunks, rate) {
    var n = 0; chunks.forEach(function (c) { n += c.length; });
    var all = new Float32Array(n), o = 0;
    chunks.forEach(function (c) { all.set(c, o); o += c.length; });
    if (rate === 16000) return all;
    var ratio = rate / 16000, out = new Float32Array(Math.floor(n / ratio));
    for (var i = 0; i < out.length; i++) {
      var x = i * ratio, j = Math.floor(x), f = x - j;
      out[i] = all[j] * (1 - f) + (all[j + 1] || 0) * f;
    }
    return out;
  }
  /* records one answer: waits for speech (max. 9 s), ends after 1.2 s of silence (max. 12 s of speech) */
  function listen(opts) {
    opts = opts || {};
    var state = opts.onState || function () {};
    return open().then(function () {
      return new Promise(function (resolve, reject) {
        var chunks = [], pre = [], noise = 0.004, n = 0, speaking = false, quiet = 0, spoke = 0, waited = 0;
        var rate = ctx.sampleRate, block = 4096 / rate;
        rec = {
          push: function (data) {
            var c = new Float32Array(data), level = rms(c);
            n++;
            if (!speaking) {
              /* the first half second only learns the background noise */
              if (n <= 4) { noise = Math.max(noise, level); pre.push(c); if (pre.length > 4) pre.shift(); return; }
              waited += block;
              pre.push(c); if (pre.length > 4) pre.shift();
              if (level > Math.max(0.012, noise * 2.5)) { speaking = true; chunks = pre.slice(); state("speech"); }
              else if (waited > 9) { finish(false); }
              return;
            }
            chunks.push(c);
            spoke += block;
            quiet = level > Math.max(0.008, noise * 1.8) ? 0 : quiet + block;
            state("level", Math.min(1, level * 12));
            if (quiet >= 1.2 || spoke >= 12) finish(true);
          },
          stop: function () { finish(speaking); }
        };
        state("listening");
        function finish(ok) {
          if (!rec) return;
          rec = null;
          if (!ok || !chunks.length) { resolve(""); return; }
          state("thinking");
          transcribe(to16k(chunks, rate)).then(resolve, reject);
        }
      });
    });
  }
  function stop() { if (rec) rec.stop(); }
  function cancel() { rec = null; }

  window.FIQH_STT = {
    supported: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext)),
    load: load, ready: function () { return !!asr; }, loading: function () { return !!loading && !asr; },
    open: open, listen: listen, stop: stop, cancel: cancel, transcribe: transcribe,
    micOpen: live, SIZE_MB: 77
  };
})();
