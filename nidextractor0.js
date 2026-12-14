// NID তথ্য এক্সট্রাক্টর মোডাল অ্যাক্টিভেশন
  function openNidExtractorModal() {
      if (typeof setActiveMode === 'function') setActiveMode('mode-nid-extractor');
      var modal = document.getElementById('nidExtractorModal');
      if (modal) {
          modal.style.display = 'flex';
          document.body.style.overflow = 'hidden';
      }
  }

  function closeNidExtractorModal() {
      var modal = document.getElementById('nidExtractorModal');
      if (modal) {
          modal.style.display = 'none';
          document.body.style.overflow = '';
      }
      if (typeof window.__nidxCloseSub === 'function') {
          window.__nidxCloseSub();
      }
  }

  (function () {
    /* ===== কনফিগ ===== */
    // ১) সবার জন্য কী আগে থেকে বসাতে চাইলে এখানে দিন (তখন কী-এর ঘর দেখাবে না)। না দিলে ব্যবহারকারী নিজের কী বসাবে।
    // ২) Google Cloud Console-এ কীটি শুধু আপনার ব্লগের ডোমেইনে (HTTP referrer) ও দৈনিক কোটায় সীমাবদ্ধ করুন।
    var NIDX_KEY = "";
    // API Key তৈরির ইউটিউব ভিডিওর লিংক এখানে বসান (যেমন: "https://youtu.be/VIDEO_ID")
    var NIDX_VIDEO = "https://www.youtube.com/watch?v=V6XuIJXfVNw";
    var NIDX_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.1-flash-lite"];

    var FIELDS = [
      ["name_bn", "নাম (বাংলা)"],
      ["name_en", "Name (English)"],
      ["father", "পিতা"],
      ["spouse", "স্বামী"],
      ["mother", "মাতা"],
      ["dob", "জন্ম তারিখ"],
      ["nid", "এনআইডি নম্বর"],
      ["address", "ঠিকানা"]
    ];
    var PROMPT = "Bangladeshi National ID card as image(s) or PDF (front and/or back, phone photo or scan, maybe tilted). Return ONLY JSON with string keys (empty if not visible): name_bn (নাম, Bengali), name_en (Name, English as printed), father (পিতা, Bengali), spouse (স্বামী, only if printed), mother (মাতা, Bengali, keep prefix like মৃত), dob (Date of Birth as printed, e.g. 27 Oct 1954), nid (ID NO/NID No, English digits, no spaces), address (ঠিকানা full text as printed, Bengali, one line). Copy Bengali spelling exactly; never guess unreadable characters.";
    var BN = "০১২৩৪৫৬৭৮৯", files = [], inputs = {};
    var $ = function (i) { return document.getElementById(i); };

    if (!$("nidx")) return;

    function en(s) { return String(s || "").replace(/[০-৯]/g, function (c) { return BN.indexOf(c); }); }
    function st(t, er) { var e = $("nidx-st"); e.textContent = t || ""; e.className = "nidx-st" + (er ? " er" : ""); }

    /* API Key ব্যবস্থাপনা: একাধিক কী যুক্ত করা যায়, একটির দৈনিক লিমিট শেষ হলে পরেরটি স্বয়ংক্রিয়ভাবে ব্যবহার হয় */
    var KEYS = [];
    try { KEYS = JSON.parse(localStorage.getItem("nidx_keys") || "[]"); } catch (e) { KEYS = []; }
    function saveKeys() { try { localStorage.setItem("nidx_keys", JSON.stringify(KEYS)); } catch (e) {} }
    function ui(showBox) {
      if (NIDX_KEY) { $("nidx-keybox").style.display = "none"; $("nidx-active").style.display = "none"; return; }
      var has = KEYS.length > 0;
      $("nidx-keybox").style.display = (!has || showBox) ? "block" : "none";
      $("nidx-active").style.display = has ? "flex" : "none";
      var n = KEYS.filter(function (x) { return x.u < Date.now(); }).length;
      $("nidx-acttxt").textContent = "✓ " + KEYS.length + "টি API Key সক্রিয়" + (n < KEYS.length ? " (" + (KEYS.length - n) + "টির লিমিট শেষ)" : "");
    }
    ui(false);

    $("nidx-act").onclick = async function () {
      var b = $("nidx-act"), k = $("nidx-key").value.trim();
      if (!k) { st("API Key পেস্ট করুন।", true); return; }
      b.disabled = true; b.textContent = "যাচাই হচ্ছে…";
      try {
        var r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1&key=" + encodeURIComponent(k));
        if (!r.ok) { st(r.status === 429 ? "এই কী-এর লিমিট এখন শেষ; অন্য কী দিন।" : "API Key সঠিক নয়, আবার তৈরি করে পেস্ট করুন।", true); }
        else {
          if (!KEYS.some(function (x) { return x.k === k; })) KEYS.push({ k: k, u: 0 });
          saveKeys(); $("nidx-key").value = ""; ui(false); st("✓ API Key সক্রিয় হয়েছে। এখন ছবি বা PDF দিন।");
        }
      } catch (e) { st("যাচাই করা যায়নি, ইন্টারনেট সংযোগ দেখুন।", true); }
      b.disabled = false; b.textContent = "অ্যাক্টিভ করুন";
    };
    $("nidx-add").onclick = function () { ui(true); $("nidx-key").focus(); };
    $("nidx-del").onclick = function () { KEYS = []; saveKeys(); ui(false); st("সব API Key মুছে ফেলা হয়েছে।"); };

    /* ভিডিও পপআপ (ফিক্সড) */
    function vidId(u) { var m = /(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(u || ""); return m ? m[1] : (/^[\w-]{11}$/.test(u || "") ? u : ""); }
    var subModal = null;
    function closeVid() {
      if (subModal) {
        if (subModal.parentNode) subModal.parentNode.removeChild(subModal);
        subModal = null;
        document.removeEventListener("keydown", onKey);
      }
    }
    window.__nidxCloseSub = closeVid;
    function onKey(e) { if (e.key === "Escape") closeVid(); }

    $("nidx-vid").onclick = function () {
      if (subModal) return;
      var id = vidId(NIDX_VIDEO);
      subModal = document.createElement("div"); subModal.className = "nidx-modal";
      var box = document.createElement("div"); box.className = "nidx-mbox";
      var x = document.createElement("button"); x.type = "button"; x.className = "nidx-x"; x.textContent = "✕"; x.setAttribute("aria-label", "বন্ধ করুন"); x.onclick = closeVid;
      box.appendChild(x);
      if (id) {
        var w = document.createElement("div"); w.className = "nidx-vw";
        var f = document.createElement("iframe");
        f.src = "https://www.youtube.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1";
        f.title = "API Key তৈরির ভিডিও";
        f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        f.setAttribute("allowfullscreen", "");
        w.appendChild(f); box.appendChild(w);
      } else {
        var m = document.createElement("div"); m.className = "nidx-vm"; m.textContent = "ভিডিওর লিংক এখনো যুক্ত করা হয়নি। কোডে NIDX_VIDEO-তে ইউটিউব লিংক বসান।"; box.appendChild(m);
      }
      subModal.appendChild(box);
      subModal.addEventListener("click", function (e) { if (e.target === subModal) closeVid(); });
      document.addEventListener("keydown", onKey);
      document.body.appendChild(subModal);
    };

    /* ছবি/PDF খুলে দেখা */
    function fileUrl(f) { return f._u || (f._u = URL.createObjectURL(f)); }
    function preview(f) {
      closeVid();
      subModal = document.createElement("div"); subModal.className = "nidx-modal";
      var box = document.createElement("div"); box.className = "nidx-mbox";
      var x = document.createElement("button"); x.type = "button"; x.className = "nidx-x"; x.textContent = "✕"; x.setAttribute("aria-label", "বন্ধ করুন"); x.onclick = closeVid;
      var w = document.createElement("div"); w.className = "nidx-pw";
      if (isPdf(f)) {
        var fr = document.createElement("iframe"); fr.src = fileUrl(f); fr.title = f.name; w.appendChild(fr);
        box.appendChild(x); box.appendChild(w);
        var a = document.createElement("a"); a.className = "nidx-pa"; a.href = fileUrl(f); a.target = "_blank"; a.rel = "noopener"; a.textContent = "PDF না দেখা গেলে নতুন ট্যাবে খুলুন"; box.appendChild(a);
      } else {
        var im = new Image(); im.src = fileUrl(f); im.alt = f.name;
        im.onclick = function () { im.classList.toggle("z"); };
        w.appendChild(im); box.appendChild(x); box.appendChild(w);
        var h = document.createElement("span"); h.className = "nidx-pa"; h.textContent = "ছোট লেখা পড়তে ছবিতে ক্লিক করে বড় করুন"; box.appendChild(h);
      }
      subModal.appendChild(box);
      subModal.addEventListener("click", function (e) { if (e.target === subModal) closeVid(); });
      document.addEventListener("keydown", onKey);
      document.body.appendChild(subModal);
    }

    /* ফাইল নির্বাচন */
    function draw() {
      var t = $("nidx-th"); t.innerHTML = "";
      files.forEach(function (f) {
        if (isPdf(f)) { var c = document.createElement("span"); c.className = "nidx-pdf"; c.textContent = "📄 " + f.name; c.title = "খুলে দেখতে ক্লিক করুন"; c.onclick = function () { preview(f); }; t.appendChild(c); }
        else { var im = new Image(); im.src = fileUrl(f); im.title = "বড় করে দেখতে ক্লিক করুন"; im.onclick = function () { preview(f); }; t.appendChild(im); }
      });
      $("nidx-go").disabled = $("nidx-clr").disabled = !files.length;
    }
    function isPdf(f) { return f.type === "application/pdf" || /\.pdf$/i.test(f.name); }
    function readB64(f) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1]); }; r.onerror = no; r.readAsDataURL(f); }); }
    function prepare(f) {
      f._p = isPdf(f) ? readB64(f).then(function (b) { return { b64: b, mime: "application/pdf" }; })
        : loadImg(f).then(function (im) { return { b64: scaled(im, 1400, false).toDataURL("image/jpeg", 0.75).split(",")[1], mime: "image/jpeg" }; });
    }
    function add(list) { var n = Array.prototype.slice.call(list).filter(function (f) { return /^image\//.test(f.type) || isPdf(f); }); n.forEach(prepare); files = files.concat(n); draw(); }
    $("nidx-fi").addEventListener("change", function (e) { add(e.target.files); e.target.value = ""; });
    var dz = document.querySelector("#nidx .nidx-drop");
    ["dragover", "dragenter"].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.add("on"); }); });
    ["dragleave", "drop"].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.remove("on"); }); });
    dz.addEventListener("drop", function (e) { add(e.dataTransfer.files); });
    $("nidx-clr").onclick = function () { files = []; draw(); st(""); $("nidx-out").style.display = "none"; };

    /* ছবি প্রসেসিং */
    function loadImg(f) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = URL.createObjectURL(f); }); }
    function scaled(im, max, gray) {
      var k = Math.min(max / Math.max(im.naturalWidth, im.naturalHeight), max > 1600 ? 1 : 3), c = document.createElement("canvas");
      c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      var x = c.getContext("2d"); if (gray && "filter" in x) x.filter = "grayscale(1) contrast(1.35)";
      x.drawImage(im, 0, 0, c.width, c.height); return c;
    }

    /* Gemini API */
    async function gemini(items, key) {
      var parts = [{ text: PROMPT }];
      items.forEach(function (it) { parts.push({ inline_data: { mime_type: it.mime, data: it.b64 } }); });
      function call(model, level) {
        var g = { responseMimeType: "application/json", maxOutputTokens: 500 }; if (level) g.thinkingConfig = { thinkingLevel: level };
        return fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + encodeURIComponent(key), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: parts }], generationConfig: g }) });
      }
      async function tryModel(model) {
        var res = await call(model, "minimal");
        if (res.status === 400) { var t = ""; try { t = await res.clone().text(); } catch (e) {} if (/thinking/i.test(t)) res = await call(model, null); }
        return res;
      }
      var res = null, txt = "";
      for (var i = 0; i < NIDX_MODELS.length; i++) { res = await tryModel(NIDX_MODELS[i]); if (res.status !== 404) break; }
      if (!res.ok) {
        try { txt = await res.text(); } catch (e) {}
        var er = new Error(res.status === 404 ? "কোনো মডেল পাওয়া যায়নি; কোডে NIDX_MODELS-এ বর্তমান Gemini Flash মডেলের নাম দিন।" : res.status === 429 ? "অনুরোধ খুব দ্রুত হয়েছে, এক মিনিট পরে আবার চেষ্টা করুন।" : "Gemini ত্রুটি (" + res.status + ")");
        er.daily = res.status === 429 && /PerDay|per day|daily/i.test(txt);
        er.badKey = res.status === 403 || (res.status === 400 && /API key|API_KEY/i.test(txt));
        if (er.badKey) er.message = "API Key সঠিক নয় বা এই ডোমেইনে অনুমোদিত নয়।";
        throw er;
      }
      var j = await res.json(), c = ((j.candidates || [])[0] || {}).content;
      var t2 = c && c.parts ? c.parts.map(function (p) { return p.text || ""; }).join("") : "";
      t2 = t2.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
      var d = JSON.parse(t2); return Array.isArray(d) ? (d[0] || {}) : d;
    }

    /* মূল কাজ */
    $("nidx-go").onclick = async function () {
      var btn = $("nidx-go"), pool = NIDX_KEY ? [{ k: NIDX_KEY, u: 0 }] : KEYS.filter(function (x) { return x.u < Date.now(); });
      if (!pool.length) {
        if (NIDX_KEY) { st("লিমিট শেষ হয়েছে, কিছুক্ষণ পরে চেষ্টা করুন।", true); }
        else { ui(true); st(KEYS.length ? "সব API Key-এর লিমিট শেষ। নতুন প্রজেক্টে নতুন API Key তৈরি করে পেস্ট করুন ও অ্যাক্টিভ করুন।" : "আগে API Key তৈরি করে পেস্ট করুন ও অ্যাক্টিভ করুন।", true); }
        return;
      }
      btn.disabled = true; st("তথ্য পড়া হচ্ছে…"); var t0 = Date.now(), d = null, fail = null;
      try {
        var items = await Promise.all(files.map(function (f) { return f._p; }));
        for (var i = 0; i < pool.length && !d; i++) {
          try { d = await gemini(items, pool[i].k) || {}; }
          catch (e) {
            if (NIDX_KEY) throw e;
            if (e.daily) { pool[i].u = Date.now() + 3 * 3600 * 1000; saveKeys(); fail = "daily"; continue; }
            if (e.badKey) { KEYS = KEYS.filter(function (y) { return y !== pool[i]; }); saveKeys(); fail = "bad"; continue; }
            throw e;
          }
        }
        if (!d) {
          ui(true);
          st(fail === "daily" ? "এই API Key-এর লিমিট শেষ হয়ে গেছে। উপরের বোতামে নতুন প্রজেক্টে নতুন API Key তৈরি করে পেস্ট করুন ও অ্যাক্টিভ করুন, অথবা আরও কী যুক্ত করুন।" : "API Key সঠিক নয়। নতুন করে তৈরি করে পেস্ট করুন ও অ্যাক্টিভ করুন।", true);
        } else {
          d.nid = en(d.nid).replace(/\D/g, "");
          show(d); ui(false); st("সম্পন্ন (" + ((Date.now() - t0) / 1000).toFixed(1) + " সেকেন্ড)। কপির আগে কার্ডের সাথে মিলিয়ে নিন।");
        }
      } catch (e) { st("ত্রুটি: " + (e && e.message || e), true); }
      btn.disabled = !files.length;
    };

    /* ফলাফল ও কপি */
    function copy(txt, b) {
      var ok = function () { var o = b.textContent; b.textContent = "✓ হয়েছে"; setTimeout(function () { b.textContent = o; }, 1100); };
      var fb = function () { var a = document.createElement("textarea"); a.value = txt; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (e) {} document.body.removeChild(a); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fb); else fb();
    }
    function show(d) {
      var box = $("nidx-fields"); box.innerHTML = ""; inputs = {};
      FIELDS.forEach(function (p) {
        if (p[0] === "spouse" && !d.spouse) return;
        var r = document.createElement("div"); r.className = "nidx-f";
        var l = document.createElement("label"); l.textContent = p[1];
        var f = document.createElement(p[0] === "address" ? "textarea" : "input"); if (f.tagName === "TEXTAREA") f.rows = 2;
        f.value = d[p[0]] || ""; inputs[p[0]] = f;
        var b = document.createElement("button"); b.type = "button"; b.textContent = "কপি";
        b.onclick = function () { copy(f.value, b); };
        r.appendChild(l); r.appendChild(f); r.appendChild(b); box.appendChild(r);
      });
      $("nidx-out").style.display = "block";
    }
    $("nidx-all").onclick = function () {
      var out = []; FIELDS.forEach(function (p) { var f = inputs[p[0]]; if (f && f.value.trim()) out.push(p[1] + ": " + f.value.trim()); });
      copy(out.join("\n"), $("nidx-all"));
    };
  })();
