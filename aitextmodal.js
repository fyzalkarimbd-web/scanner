// মোডাল খোলা/বন্ধ করা
  function openAiTextModal() {
      if (typeof setActiveMode === 'function') setActiveMode('mode-ai-text');
      var m = document.getElementById('aiTextModal');
      if (m) { m.style.display = 'flex'; document.body.style.overflow = 'hidden'; }
  }
  function closeAiTextModal() {
      var m = document.getElementById('aiTextModal');
      if (m) { m.style.display = 'none'; document.body.style.overflow = ''; }
      if (typeof window.__atxCloseSub === 'function') window.__atxCloseSub();
  }
  // পুরোনো বাটনের নাম দিয়েও খুলবে (দরকার না হলে মুছে দিন)
  window.openOcrModal = openAiTextModal;
  window.closeOcrModal = closeAiTextModal;

  (function () {
    /* ===== কনফিগ ===== */
    // সবার জন্য কী আগে থেকে বসাতে চাইলে এখানে দিন (তখন কী-এর ঘর দেখাবে না)।
    // সেক্ষেত্রে Google Cloud Console-এ কীটি শুধু আপনার ব্লগের ডোমেইনে (HTTP referrer) ও দৈনিক কোটায় সীমাবদ্ধ করুন।
    var ATX_KEY = "";
    // API Key তৈরির ইউটিউব ভিডিওর লিংক (যেমন "https://youtu.be/VIDEO_ID"); ফাঁকা রাখলে ভিডিও বাটন দেখাবে না
    var ATX_VIDEO = "yZN5a12CZD8";
    var ATX_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.1-flash-lite"];
    var MAX_OUT = 16384;
    var MAX_BYTES = 18 * 1024 * 1024;

    var PROMPT = "Extract ALL text from the attached image(s) or PDF exactly as printed. Languages: Bengali and English (maybe others). " +
      "Rules: copy every character exactly, keep Bengali spelling and punctuation as is, never guess unreadable characters, do not translate, do not summarize, do not correct. " +
      "Keep the original line breaks and paragraph order. Write tables as rows with cells separated by ' | '. " +
      "For multi-page PDFs put a line with --- between pages. Return ONLY the extracted plain text, no commentary, no markdown fences. If there is no text, return nothing.";

    var $ = function (i) { return document.getElementById(i); };
    if (!$("atx")) return;

    var files = [], busy = false;

    function st(t, er) { var e = $("atx-st"); e.textContent = t || ""; e.className = "atx-st" + (er ? " er" : ""); }
    function fill(p) { $("atx-fill").style.width = Math.max(0, Math.min(100, p)) + "%"; }
    function count() {
      var v = $("atx-out").value;
      $("atx-count").textContent = v.trim() ? v.length + " অক্ষর · " + (v.trim().split(/\s+/).length) + " শব্দ" : "";
    }
    $("atx-out").addEventListener("input", count);

    /* ===== API Key ব্যবস্থাপনা ===== */
    var KEYS = [];
    try { KEYS = JSON.parse(localStorage.getItem("atx_keys") || "[]"); } catch (e) { KEYS = []; }
    function saveKeys() { try { localStorage.setItem("atx_keys", JSON.stringify(KEYS)); } catch (e) {} }
    function ui(showBox) {
      if (ATX_KEY) { $("atx-keybox").style.display = "none"; $("atx-active").style.display = "none"; return; }
      var has = KEYS.length > 0;
      $("atx-keybox").style.display = (!has || showBox) ? "block" : "none";
      $("atx-active").style.display = has ? "flex" : "none";
      var ok = KEYS.filter(function (x) { return x.u < Date.now(); }).length;
      $("atx-acttxt").textContent = "✓ " + KEYS.length + "টি API Key সক্রিয়" + (ok < KEYS.length ? " (" + (KEYS.length - ok) + "টির লিমিট শেষ)" : "");
    }
    ui(false);

    /* ভিডিও পপআপ */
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
    window.__atxCloseSub = closeVid;
    $("atx-vid").onclick = function () {
      if (pop) return;
      var id = vidId(ATX_VIDEO);
      pop = document.createElement("div"); pop.className = "atx-pop";
      var box = document.createElement("div"); box.className = "atx-pbox";
      var x = document.createElement("button"); x.type = "button"; x.className = "atx-px"; x.textContent = "✕";
      x.setAttribute("aria-label", "বন্ধ করুন"); x.onclick = closeVid; box.appendChild(x);
      if (id) {
        var w = document.createElement("div"); w.className = "atx-pv";
        var f = document.createElement("iframe");
        f.src = "https://www.youtube.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1";
        f.title = "ফ্রিতে API Key তৈরির ভিডিও";
        f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        f.setAttribute("allowfullscreen", ""); w.appendChild(f); box.appendChild(w);
      } else {
        var m = document.createElement("div"); m.className = "atx-pm";
        m.textContent = "ভিডিওর লিংক এখনো যুক্ত করা হয়নি।"; box.appendChild(m);
      }
      pop.appendChild(box);
      pop.addEventListener("click", function (e) { if (e.target === pop) closeVid(); });
      document.addEventListener("keydown", onKey);
      document.body.appendChild(pop);
    };

    $("atx-act").onclick = async function () {
      var b = $("atx-act"), k = $("atx-key").value.trim();
      if (!k) { st("API Key পেস্ট করুন।", true); return; }
      b.disabled = true; b.textContent = "যাচাই হচ্ছে…";
      try {
        var r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1&key=" + encodeURIComponent(k));
        if (!r.ok) { st(r.status === 429 ? "এই কী-এর লিমিট এখন শেষ; অন্য কী দিন।" : "API Key সঠিক নয়, আবার তৈরি করে পেস্ট করুন।", true); }
        else {
          if (!KEYS.some(function (x) { return x.k === k; })) KEYS.push({ k: k, u: 0 });
          saveKeys(); $("atx-key").value = ""; ui(false); st("✓ API Key সক্রিয় হয়েছে। এখন ছবি বা PDF দিন।");
        }
      } catch (e) { st("যাচাই করা যায়নি, ইন্টারনেট সংযোগ দেখুন।", true); }
      b.disabled = false; b.textContent = "অ্যাক্টিভ করুন";
    };
    $("atx-add").onclick = function () { ui(true); $("atx-key").focus(); };
    $("atx-del").onclick = function () { KEYS = []; saveKeys(); ui(false); st("সব API Key মুছে ফেলা হয়েছে।"); };

    /* ===== ফাইল নির্বাচন ===== */
    function isPdf(f) { return f.type === "application/pdf" || /\.pdf$/i.test(f.name); }
    function readB64(f) {
      return new Promise(function (ok, no) {
        var r = new FileReader();
        r.onload = function () { ok(String(r.result).split(",")[1]); };
        r.onerror = no; r.readAsDataURL(f);
      });
    }
    function loadImg(f) {
      return new Promise(function (ok, no) {
        var u = URL.createObjectURL(f), im = new Image();
        im.onload = function () { URL.revokeObjectURL(u); ok(im); };
        im.onerror = function () { URL.revokeObjectURL(u); no(new Error("ছবি খোলা যায়নি: " + f.name)); };
        im.src = u;
      });
    }
    function scaled(im, max) {
      var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
      var c = document.createElement("canvas");
      c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(im, 0, 0, c.width, c.height); return c;
    }
    function prepare(f) {
      if (isPdf(f)) {
        f._p = f.size > MAX_BYTES
          ? Promise.reject(new Error("PDF বেশি বড় (সর্বোচ্চ ১৮ MB): " + f.name))
          : readB64(f).then(function (b) { return { b64: b, mime: "application/pdf" }; });
      } else {
        f._p = loadImg(f).then(function (im) {
          return { b64: scaled(im, 2200).toDataURL("image/jpeg", 0.9).split(",")[1], mime: "image/jpeg" };
        });
      }
      f._p.catch(function () {});
    }
    function draw() {
      var box = $("atx-files"); box.innerHTML = "";
      files.forEach(function (f, i) {
        var c = document.createElement("div"); c.className = "atx-chip";
        var s = document.createElement("span"); s.textContent = (isPdf(f) ? "📄 " : "🖼 ") + f.name; s.title = f.name;
        var x = document.createElement("b"); x.textContent = "×"; x.title = "বাদ দিন";
        x.onclick = function () { if (busy) return; files.splice(i, 1); draw(); };
        c.appendChild(s); c.appendChild(x); box.appendChild(c);
      });
      $("atx-dzt").textContent = files.length ? files.length + "টি ফাইল নির্বাচিত (আরও যোগ করতে ক্লিক করুন)" : "ছবি বা PDF নির্বাচন করুন / এখানে ছাড়ুন";
      $("atx-go").disabled = $("atx-clr").disabled = !files.length;
    }
    function add(list) {
      var n = Array.prototype.slice.call(list).filter(function (f) { return /^image\//.test(f.type) || isPdf(f); });
      if (!n.length) { st("শুধু ছবি বা PDF ফাইল দিন।", true); return; }
      n.forEach(prepare); files = files.concat(n); draw(); st("প্রস্তুত। \"লেখা বের করুন\" চাপুন।"); fill(0);
    }
    $("atx-fi").addEventListener("change", function (e) { add(e.target.files); e.target.value = ""; });
    var dz = $("atx-dz");
    ["dragover", "dragenter"].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.add("on"); }); });
    ["dragleave", "drop"].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.remove("on"); }); });
    dz.addEventListener("drop", function (e) { add(e.dataTransfer.files); });
    $("atx-clr").onclick = function () {
      if (busy) return;
      files = []; draw(); st(""); fill(0); $("atx-out").value = ""; count();
    };

    /* ===== Gemini API ===== */
    async function gemini(item, key) {
      var parts = [{ text: PROMPT }, { inline_data: { mime_type: item.mime, data: item.b64 } }];
      function call(model, level) {
        var g = { maxOutputTokens: MAX_OUT, temperature: 0 };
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
      for (var i = 0; i < ATX_MODELS.length; i++) { res = await tryModel(ATX_MODELS[i]); if (res.status !== 404) break; }
      if (!res.ok) {
        try { txt = await res.text(); } catch (e) {}
        var er = new Error(
          res.status === 404 ? "কোনো মডেল পাওয়া যায়নি; কোডে ATX_MODELS-এ বর্তমান Gemini Flash মডেলের নাম দিন।" :
          res.status === 429 ? "অনুরোধ খুব দ্রুত হয়েছে, এক মিনিট পরে আবার চেষ্টা করুন।" :
          res.status === 413 || (res.status === 400 && /size|too large|exceed/i.test(txt)) ? "ফাইল বেশি বড়, ছোট ফাইল বা কম পাতার PDF দিন।" :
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

    async function extractOne(item) {
      var pool = ATX_KEY ? [{ k: ATX_KEY, u: 0 }] : KEYS.filter(function (x) { return x.u < Date.now(); });
      if (!pool.length) {
        var e0 = new Error(KEYS.length ? "সব API Key-এর লিমিট শেষ। নতুন প্রজেক্টে নতুন API Key তৈরি করে পেস্ট করুন ও অ্যাক্টিভ করুন।" : "আগে API Key তৈরি করে পেস্ট করুন ও অ্যাক্টিভ করুন।");
        e0.needKey = true; throw e0;
      }
      var fail = null;
      for (var i = 0; i < pool.length; i++) {
        try { return await gemini(item, pool[i].k); }
        catch (e) {
          if (ATX_KEY) throw e;
          if (e.daily) { pool[i].u = Date.now() + 3 * 3600 * 1000; saveKeys(); fail = "daily"; continue; }
          if (e.badKey) { KEYS = KEYS.filter(function (y) { return y !== pool[i]; }); saveKeys(); fail = "bad"; continue; }
          throw e;
        }
      }
      var e1 = new Error(fail === "daily" ? "এই API Key-এর লিমিট শেষ হয়ে গেছে। নতুন প্রজেক্টে নতুন API Key তৈরি করে পেস্ট করুন, অথবা আরও কী যুক্ত করুন।" : "API Key সঠিক নয়। নতুন করে তৈরি করে পেস্ট করুন ও অ্যাক্টিভ করুন।");
      e1.needKey = true; throw e1;
    }

    /* ===== মূল কাজ ===== */
    $("atx-go").onclick = async function () {
      if (busy || !files.length) return;
      busy = true; $("atx-go").disabled = true; $("atx-clr").disabled = true;
      $("atx-out").value = ""; count();
      var t0 = Date.now(), out = [], cutAny = false, n = files.length;
      try {
        for (var i = 0; i < n; i++) {
          var f = files[i];
          st("লেখা পড়া হচ্ছে (" + (i + 1) + "/" + n + "): " + f.name); fill(8 + (i / n) * 90);
          var item = await f._p, r = await extractOne(item);
          if (r.cut) cutAny = true;
          out.push(n > 1 ? "=== " + f.name + " ===\n" + (r.text || "(কোনো লেখা পাওয়া যায়নি)") : r.text);
          $("atx-out").value = out.join("\n\n"); count();
        }
        fill(100);
        var secs = ((Date.now() - t0) / 1000).toFixed(1);
        if (!$("atx-out").value.trim()) st("কোনো লেখা পাওয়া যায়নি (" + secs + " সেকেন্ড)।", true);
        else if (cutAny) st("সম্পন্ন (" + secs + " সেকেন্ড), তবে লেখা বেশি বড় হওয়ায় শেষের অংশ কাটা পড়তে পারে। PDF ভাগ করে আবার দিন।", true);
        else st("সম্পন্ন (" + secs + " সেকেন্ড)। কপির আগে মূল ফাইলের সাথে মিলিয়ে নিন।");
      } catch (e) {
        fill(0); if (e && e.needKey) ui(true);
        st("ত্রুটি: " + (e && e.message || e), true);
      }
      busy = false; $("atx-go").disabled = !files.length; $("atx-clr").disabled = !files.length;
    };

    /* ===== কপি ও ডাউনলোড ===== */
    $("atx-copy").onclick = function () {
      var ta = $("atx-out"), txt = ta.value, b = $("atx-copy");
      if (!txt.trim()) { st("কপি করার মতো লেখা নেই।", true); return; }
      var old = b.textContent;
      var ok = function () { b.textContent = "✓ কপি হয়েছে"; setTimeout(function () { b.textContent = old; }, 1200); };
      var fb = function () { ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fb); else fb();
    };
    $("atx-dl").onclick = function () {
      var txt = $("atx-out").value;
      if (!txt.trim()) { st("ডাউনলোড করার মতো লেখা নেই।", true); return; }
      var u = URL.createObjectURL(new Blob(["﻿" + txt], { type: "text/plain;charset=utf-8" }));
      var a = document.createElement("a"); a.href = u; a.download = "extracted-text.txt";
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
    };

    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop) closeAiTextModal(); });
  })();
