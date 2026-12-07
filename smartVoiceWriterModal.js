// মোডাল খোলা/বন্ধ করা
  function openSmartVoiceWriterModal() {
      if (typeof setActiveMode === 'function') setActiveMode('mode-smart-voice-writer');
      var m = document.getElementById('smartVoiceWriterModal');
      if (m) { m.style.display = 'flex'; document.body.style.overflow = 'hidden'; }
  }
  function closeSmartVoiceWriterModal() {
      var m = document.getElementById('smartVoiceWriterModal');
      if (m) { m.style.display = 'none'; document.body.style.overflow = ''; }
      if (typeof window.__svwrCancelRec === 'function') window.__svwrCancelRec();
      if (typeof window.__svwrCloseSub === 'function') window.__svwrCloseSub();
  }

  (function () {
    /* ===== কনফিগ ===== */
    // সবার জন্য কী আগে থেকে বসাতে চাইলে এখানে দিন (তখন কী-এর ঘর দেখাবে না)।
    // সেক্ষেত্রে Google Cloud Console-এ কীটি শুধু আপনার ব্লগের ডোমেইনে (HTTP referrer) ও দৈনিক কোটায় সীমাবদ্ধ করুন।
    var SVWR_KEY = "";
    // API Key তৈরির ইউটিউব ভিডিও (আইডি বা পুরো লিংক)
    var SVWR_VIDEO = "9T-Gh8KiIHg";
    var SVWR_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.1-flash-lite"];
    var MAX_REC = 15 * 60;      // এক রেকর্ডিং সর্বোচ্চ (সেকেন্ড)
    var CHUNK_SEC = 6 * 60;     // বড় অডিও এত সেকেন্ড করে ভাগ হয়ে যায়
    var SR = 16000;             // Gemini-তে পাঠানোর স্যাম্পল রেট
    var MAX_FILE = 60 * 1024 * 1024;
    var MAX_OUT = 8192;

    var $ = function (i) { return document.getElementById(i); };
    if (!$("svwr")) return;

    var busy = false, rec = null;

    function st(t, er) { var e = $("svwr-st"); e.textContent = t || ""; e.className = "svwr-st" + (er ? " er" : ""); }
    function fill(p) { $("svwr-fill").style.width = Math.max(0, Math.min(100, p)) + "%"; }
    function count() {
      var v = $("svwr-out").value;
      $("svwr-count").textContent = v.trim() ? v.length + " অক্ষর · " + (v.trim().split(/\s+/).length) + " শব্দ" : "";
    }
    $("svwr-out").addEventListener("input", count);
    function lock(on) {
      busy = on;
      $("svwr-mic").disabled = on && !rec;
      $("svwr-fi").disabled = on;
    }

    /* ===== প্রম্পট ===== */
    function buildPrompt() {
      var lang = $("svwr-lang").value, mode = $("svwr-mode").value;
      var L = lang === "bn" ? "The speech is mainly Bengali (Bangladeshi), possibly with some English words."
        : lang === "en" ? "The speech is English."
        : "The speech may be Bengali, English or a natural mix of both; detect this automatically and write each part in its own language and script.";
      var M = mode === "plain"
        ? "Keep every spoken word and the speaker's own wording; only fix spelling, punctuation and paragraph breaks. Do not remove or rephrase anything."
        : mode === "formal"
        ? "Rewrite the speech as polished, well-organised, formal written language (standard cholito Bengali for Bengali) while keeping the exact meaning and every piece of information."
        : "Turn the speech into clean, correct, natural written text: remove filler sounds and words (like আ, উম, মানে, ইয়ে, um, uh), stammering, repeated words, false starts and self-corrections (keep only the final intended version), and fix wrong, mispronounced or grammatically broken words to the intended standard word using the context.";
      return "You are a professional voice-to-text writer. Transcribe the attached audio into final, ready-to-use written text. " + L + " " + M +
        " Rules: " +
        "1) Output ONLY the final text, no comments, no labels, no markdown. " +
        "2) Put correct punctuation everywhere: end Bengali sentences with the danda '।', English sentences with '.', and use comma, question mark, exclamation mark, colon, hyphen and quotation marks where they belong. " +
        "3) Split into natural paragraphs (blank line between paragraphs). " +
        "4) Use standard correct Bengali spelling (প্রমিত বানান). " +
        "5) Write English words, names, brands and technical terms in English letters when the speaker says them in English; keep common Bengali loanwords in Bengali script. " +
        "6) Convert spoken punctuation commands into symbols: 'কমা' to ',', 'দাঁড়ি' or 'পূর্ণছেদ' to '।', 'প্রশ্নবোধক চিহ্ন' to '?', 'বিস্ময়সূচক চিহ্ন' to '!', 'নতুন লাইন' to a line break, 'নতুন অনুচ্ছেদ' or 'নতুন প্যারা' to a blank line, and similar English commands (comma, full stop, new line, new paragraph). " +
        "7) Never add information that was not said, never summarise, never translate between languages. " +
        "8) If a word is truly unclear, choose the most probable word from context; if there is no speech, return nothing.";
    }

    /* ===== API Key ব্যবস্থাপনা ===== */
    var KEYS = [];
    try { KEYS = JSON.parse(localStorage.getItem("svwr_keys") || "[]"); } catch (e) { KEYS = []; }
    if (!KEYS.length) { // অন্য টুলে (Image to Text) দেওয়া কী থাকলে সেটাই ব্যবহার হবে
      ["vw_keys", "atx_keys"].forEach(function (name) {
        if (KEYS.length) return;
        try { var o = JSON.parse(localStorage.getItem(name) || "[]"); if (o.length) KEYS = o.map(function (x) { return { k: x.k, u: 0 }; }); } catch (e) {}
      });
    }
    function saveKeys() { try { localStorage.setItem("svwr_keys", JSON.stringify(KEYS)); } catch (e) {} }
    function ui(showBox) {
      if (SVWR_KEY) { $("svwr-keybox").style.display = "none"; $("svwr-active").style.display = "none"; return; }
      var has = KEYS.length > 0;
      $("svwr-keybox").style.display = (!has || showBox) ? "block" : "none";
      $("svwr-active").style.display = has ? "flex" : "none";
      var ok = KEYS.filter(function (x) { return x.u < Date.now(); }).length;
      $("svwr-acttxt").textContent = "✓ " + KEYS.length + "টি API Key সক্রিয়" + (ok < KEYS.length ? " (" + (KEYS.length - ok) + "টির লিমিট শেষ)" : "");
    }
    ui(false);

    $("svwr-act").onclick = async function () {
      var b = $("svwr-act"), k = $("svwr-key").value.trim();
      if (!k) { st("API Key পেস্ট করুন।", true); return; }
      b.disabled = true; b.textContent = "যাচাই হচ্ছে…";
      try {
        var r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1&key=" + encodeURIComponent(k));
        if (!r.ok) { st(r.status === 429 ? "এই কী-এর লিমিট এখন শেষ; অন্য কী দিন।" : "API Key সঠিক নয়, আবার তৈরি করে পেস্ট করুন।", true); }
        else {
          if (!KEYS.some(function (x) { return x.k === k; })) KEYS.push({ k: k, u: 0 });
          saveKeys(); $("svwr-key").value = ""; ui(false); st("✓ API Key সক্রিয় হয়েছে। এখন মাইকে চেপে বলুন।");
        }
      } catch (e) { st("যাচাই করা যায়নি, ইন্টারনেট সংযোগ দেখুন।", true); }
      b.disabled = false; b.textContent = "অ্যাক্টিভ করুন";
    };
    $("svwr-add").onclick = function () { ui(true); $("svwr-key").focus(); };
    $("svwr-del").onclick = function () { KEYS = []; saveKeys(); ui(false); st("সব API Key মুছে ফেলা হয়েছে।"); };

    /* ===== ভিডিও পপআপ ===== */
    function vidId(u) {
      var m = /(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(u || "");
      return m ? m[1] : (/^[\w-]{11}$/.test(u || "") ? u : "");
    }
    var pop = null;
    function onKey(e) { if (e.key === "Escape") closeVid(); }
    function closeVid() {
      if (pop) {
        if (pop.parentNode) pop.parentNode.removeChild(pop);
        pop = null; document.removeEventListener("keydown", onKey);
      }
    }
    window.__svwrCloseSub = closeVid;
    $("svwr-vid").onclick = function () {
      if (pop) return;
      var id = vidId(SVWR_VIDEO);
      pop = document.createElement("div"); pop.className = "svwr-pop";
      var box = document.createElement("div"); box.className = "svwr-pbox";
      var x = document.createElement("button"); x.type = "button"; x.className = "svwr-px"; x.textContent = "✕";
      x.setAttribute("aria-label", "বন্ধ করুন"); x.onclick = closeVid; box.appendChild(x);
      if (id) {
        var w = document.createElement("div"); w.className = "svwr-pv";
        var f = document.createElement("iframe");
        f.src = "https://www.youtube.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1";
        f.title = "ফ্রিতে API Key তৈরির ভিডিও";
        f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        f.setAttribute("allowfullscreen", ""); w.appendChild(f); box.appendChild(w);
      } else {
        var m = document.createElement("div"); m.className = "svwr-pm";
        m.textContent = "ভিডিওর লিংক এখনো যুক্ত করা হয়নি।"; box.appendChild(m);
      }
      pop.appendChild(box);
      pop.addEventListener("click", function (e) { if (e.target === pop) closeVid(); });
      document.addEventListener("keydown", onKey);
      document.body.appendChild(pop);
    };

    /* ===== অডিও প্রসেসিং (যেকোনো ফরম্যাট -> 16kHz মনো WAV) ===== */
    async function toPcm(blob) {
      var ab = await blob.arrayBuffer();
      var AC = window.AudioContext || window.webkitAudioContext, ctx = new AC(), buf;
      try {
        buf = await new Promise(function (ok, no) { ctx.decodeAudioData(ab, ok, no); });
      } finally { try { ctx.close(); } catch (e) {} }
      var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      var off = new OAC(1, Math.max(1, Math.ceil(buf.duration * SR)), SR);
      var src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start(0);
      var r = await new Promise(function (ok, no) {
        var p = off.startRendering();
        if (p && p.then) p.then(ok, no); else off.oncomplete = function (e) { ok(e.renderedBuffer); };
      });
      return r.getChannelData(0);
    }
    function wavB64(f32, from, to) {
      var n = to - from, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
      function s(o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }
      s(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); s(8, "WAVE"); s(12, "fmt ");
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
      s(36, "data"); v.setUint32(40, n * 2, true);
      for (var i = 0; i < n; i++) {
        var x = Math.max(-1, Math.min(1, f32[from + i]));
        v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
      }
      var bytes = new Uint8Array(b), bin = "", CH = 0x8000;
      for (var j = 0; j < bytes.length; j += CH) bin += String.fromCharCode.apply(null, bytes.subarray(j, j + CH));
      return btoa(bin);
    }

    /* ===== Gemini API ===== */
    async function gemini(item, key, prompt) {
      var parts = [{ text: prompt }, { inline_data: { mime_type: item.mime, data: item.b64 } }];
      function call(model, level) {
        var g = { maxOutputTokens: MAX_OUT, temperature: 0.2 };
        if (level) g.thinkingConfig = { thinkingLevel: level };
        return fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + encodeURIComponent(key), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: parts }], generationConfig: g })
        });
      }
      async function tryModel(model) {
        var res = await call(model, "minimal");
        if (res.status === 400) {
          var t = ""; try { t = await res.clone().text(); } catch (e) {}
          if (/thinking/i.test(t)) res = await call(model, null);
        }
        return res;
      }
      var res = null, txt = "";
      for (var i = 0; i < SVWR_MODELS.length; i++) { res = await tryModel(SVWR_MODELS[i]); if (res.status !== 404) break; }
      if (!res.ok) {
        try { txt = await res.text(); } catch (e) {}
        var er = new Error(
          res.status === 404 ? "কোনো মডেল পাওয়া যায়নি; কোডে SVWR_MODELS-এ বর্তমান Gemini Flash মডেলের নাম দিন।" :
          res.status === 429 ? "অনুরোধ খুব দ্রুত হয়েছে, এক মিনিট পরে আবার চেষ্টা করুন।" :
          res.status === 413 || (res.status === 400 && /size|too large|exceed/i.test(txt)) ? "অডিও বেশি বড়, ছোট করে আবার দিন।" :
          "Gemini ত্রুটি (" + res.status + ")");
        er.daily = res.status === 429 && /PerDay|per day|daily/i.test(txt);
        er.badKey = res.status === 403 || (res.status === 400 && /API key|API_KEY/i.test(txt));
        if (er.badKey) er.message = "API Key সঠিক নয় বা এই ডোমেইনে অনুমোদিত নয়।";
        throw er;
      }
      var j = await res.json(), cand = (j.candidates || [])[0] || {}, c = cand.content;
      var out = c && c.parts ? c.parts.map(function (p) { return p.text || ""; }).join("") : "";
      out = out.replace(/^```(?:\w+)?\s*/i, "").replace(/\s*```$/, "").trim();
      return { text: out, cut: cand.finishReason === "MAX_TOKENS" };
    }

    async function extractOne(item, prompt) {
      var pool = SVWR_KEY ? [{ k: SVWR_KEY, u: 0 }] : KEYS.filter(function (x) { return x.u < Date.now(); });
      if (!pool.length) {
        var e0 = new Error(KEYS.length ? "সব API Key-এর লিমিট শেষ। নতুন প্রজেক্টে নতুন API Key তৈরি করে পেস্ট করুন ও অ্যাক্টিভ করুন।" : "আগে API Key তৈরি করে পেস্ট করুন ও অ্যাক্টিভ করুন।");
        e0.needKey = true; throw e0;
      }
      var fail = null;
      for (var i = 0; i < pool.length; i++) {
        try { return await gemini(item, pool[i].k, prompt); }
        catch (e) {
          if (SVWR_KEY) throw e;
          if (e.daily) { pool[i].u = Date.now() + 3 * 3600 * 1000; saveKeys(); fail = "daily"; continue; }
          if (e.badKey) { KEYS = KEYS.filter(function (y) { return y !== pool[i]; }); saveKeys(); fail = "bad"; continue; }
          throw e;
        }
      }
      var e1 = new Error(fail === "daily" ? "এই API Key-এর লিমিট শেষ হয়ে গেছে। নতুন প্রজেক্টে নতুন API Key তৈরি করে পেস্ট করুন, অথবা আরও কী যুক্ত করুন।" : "API Key সঠিক নয়। নতুন করে তৈরি করে পেস্ট করুন ও অ্যাক্টিভ করুন।");
      e1.needKey = true; throw e1;
    }

    /* ===== অডিও থেকে লেখা ===== */
    async function transcribe(blob) {
      lock(true); var t0 = Date.now();
      try {
        st("অডিও প্রস্তুত করা হচ্ছে…"); fill(6);
        var pcm;
        try { pcm = await toPcm(blob); }
        catch (e) { throw new Error("এই অডিও ফাইলটি পড়া যায়নি। MP3, WAV বা M4A ফরম্যাটে দিন।"); }
        var sum = 0, step = Math.max(1, Math.floor(pcm.length / 20000)), cnt = 0;
        for (var q = 0; q < pcm.length; q += step) { sum += pcm[q] * pcm[q]; cnt++; }
        if (!cnt || Math.sqrt(sum / cnt) < 0.002) { fill(0); st("কোনো কথা শোনা যায়নি। মাইক ঠিক আছে কিনা দেখে আবার চেষ্টা করুন।", true); return; }

        var prompt = buildPrompt(), per = CHUNK_SEC * SR, n = Math.ceil(pcm.length / per), outs = [], cut = false;
        for (var i = 0; i < n; i++) {
          st(n > 1 ? "লেখা তৈরি হচ্ছে (" + (i + 1) + "/" + n + ")…" : "লেখা তৈরি হচ্ছে…"); fill(12 + (i / n) * 85);
          var item = { b64: wavB64(pcm, i * per, Math.min(pcm.length, (i + 1) * per)), mime: "audio/wav" };
          var r = await extractOne(item, prompt);
          if (r.cut) cut = true;
          if (r.text) outs.push(r.text);
        }
        fill(100);
        var text = outs.join(" ").trim(), secs = ((Date.now() - t0) / 1000).toFixed(1);
        if (!text) { st("কোনো কথা বোঝা যায়নি। আরেকটু স্পষ্ট করে বলে আবার চেষ্টা করুন।", true); return; }
        var ta = $("svwr-out");
        ta.value = (ta.value.trim() ? ta.value.replace(/\s+$/, "") + "\n\n" : "") + text;
        ta.scrollTop = ta.scrollHeight; count();
        if (cut) st("সম্পন্ন (" + secs + " সেকেন্ড), তবে লেখা খুব বড় হওয়ায় কিছু অংশ কাটা পড়তে পারে। ছোট ছোট অংশে বলুন।", true);
        else st("✓ সম্পন্ন (" + secs + " সেকেন্ড)। কপির আগে একবার পড়ে নিন।");
      } catch (e) {
        fill(0); if (e && e.needKey) ui(true);
        st("ত্রুটি: " + (e && e.message || e), true);
      }
      lock(false);
    }

    /* ===== রেকর্ডিং ===== */
    function fmt(s) { s = Math.floor(s); return ("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + (s % 60)).slice(-2); }
    function setRecUi(on) {
      $("svwr-mic").classList.toggle("rec", on);
      $("svwr-mic").textContent = on ? "⏹" : "🎙";
      $("svwr-miclbl").textContent = on ? "বলুন… শেষ হলে ⏹ চাপুন" : "মাইকে চাপুন ও বলা শুরু করুন";
      $("svwr-recrow").style.display = on ? "flex" : "none";
      if (!on) { $("svwr-lvl").style.width = "0"; $("svwr-time").textContent = "00:00"; }
    }
    function cleanup(r) {
      clearInterval(r.timer); cancelAnimationFrame(r.raf);
      try { r.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      try { r.ctx.close(); } catch (e) {}
    }
    async function startRec() {
      if (busy || rec) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
        st("এই ব্রাউজারে ভয়েস রেকর্ডিং চলে না। Chrome, Edge বা Safari ব্যবহার করুন (সাইট HTTPS হতে হবে)।", true); return;
      }
      if (!SVWR_KEY && !KEYS.length) { ui(true); st("আগে API Key তৈরি করে পেস্ট করুন ও অ্যাক্টিভ করুন।", true); return; }
      var stream;
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
      catch (e) {
        st(e && e.name === "NotAllowedError" ? "মাইক্রোফোনের অনুমতি দিন (ব্রাউজারের অ্যাড্রেস বারের পাশে)।" : "মাইক্রোফোন পাওয়া যায়নি।", true); return;
      }
      var mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].filter(function (t) {
        return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t);
      })[0] || "";
      var mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined), chunks = [];
      var AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
      var r = { mr: mr, stream: stream, ctx: ctx, cancel: false, t0: Date.now(), timer: 0, raf: 0 };
      rec = r;
      mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = function () {
        cleanup(r); rec = null; setRecUi(false);
        if (r.cancel) { st("রেকর্ডিং বাতিল করা হয়েছে।"); fill(0); return; }
        if (!chunks.length) { st("কিছু রেকর্ড হয়নি, আবার চেষ্টা করুন।", true); return; }
        transcribe(new Blob(chunks, { type: mr.mimeType || mime || "audio/webm" }));
      };
      try {
        var an = ctx.createAnalyser(); an.fftSize = 512;
        ctx.createMediaStreamSource(stream).connect(an);
        var data = new Uint8Array(an.fftSize);
        (function loop() {
          an.getByteTimeDomainData(data);
          var s = 0; for (var i = 0; i < data.length; i++) { var v = (data[i] - 128) / 128; s += v * v; }
          $("svwr-lvl").style.width = Math.min(100, Math.sqrt(s / data.length) * 320) + "%";
          r.raf = requestAnimationFrame(loop);
        })();
      } catch (e) {}
      mr.start(1000);
      setRecUi(true); fill(0); st("রেকর্ড হচ্ছে…");
      r.timer = setInterval(function () {
        var sec = (Date.now() - r.t0) / 1000;
        $("svwr-time").textContent = fmt(sec);
        if (sec >= MAX_REC) stopRec(false);
      }, 250);
    }
    function stopRec(cancel) {
      if (!rec) return;
      rec.cancel = !!cancel;
      try { if (rec.mr.state !== "inactive") rec.mr.stop(); } catch (e) {}
    }
    window.__svwrCancelRec = function () { stopRec(true); };
    $("svwr-mic").onclick = function () { if (rec) stopRec(false); else startRec(); };
    $("svwr-cancel").onclick = function () { stopRec(true); };

    /* ===== অডিও ফাইল আপলোড ===== */
    function takeFile(f) {
      if (!f || busy || rec) return;
      if (!/^audio\//.test(f.type) && !/\.(mp3|m4a|wav|ogg|opus|webm|aac|flac)$/i.test(f.name)) { st("শুধু অডিও ফাইল দিন।", true); return; }
      if (f.size > MAX_FILE) { st("ফাইল বেশি বড় (সর্বোচ্চ ৬০ MB)।", true); return; }
      if (!SVWR_KEY && !KEYS.length) { ui(true); st("আগে API Key তৈরি করে পেস্ট করুন ও অ্যাক্টিভ করুন।", true); return; }
      transcribe(f);
    }
    $("svwr-fi").addEventListener("change", function (e) { takeFile(e.target.files[0]); e.target.value = ""; });
    var dz = $("svwr-dz");
    ["dragover", "dragenter"].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.add("on"); }); });
    ["dragleave", "drop"].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.remove("on"); }); });
    dz.addEventListener("drop", function (e) { takeFile(e.dataTransfer.files[0]); });

    /* ===== কপি, ডাউনলোড, মুছুন ===== */
    $("svwr-copy").onclick = function () {
      var ta = $("svwr-out"), txt = ta.value, b = $("svwr-copy");
      if (!txt.trim()) { st("কপি করার মতো লেখা নেই।", true); return; }
      var old = b.textContent;
      var ok = function () { b.textContent = "✓ কপি হয়েছে"; setTimeout(function () { b.textContent = old; }, 1200); };
      var fb = function () { ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fb); else fb();
    };
    $("svwr-dl").onclick = function () {
      var txt = $("svwr-out").value;
      if (!txt.trim()) { st("ডাউনলোড করার মতো লেখা নেই।", true); return; }
      var u = URL.createObjectURL(new Blob(["﻿" + txt], { type: "text/plain;charset=utf-8" }));
      var a = document.createElement("a"); a.href = u; a.download = "voice-text.txt";
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
    };
    $("svwr-clr").onclick = function () {
      if (busy) return;
      $("svwr-out").value = ""; count(); st(""); fill(0);
    };

    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop) closeSmartVoiceWriterModal(); });
  })();
