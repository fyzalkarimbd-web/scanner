(function () {
  'use strict';
  var API = 'https://api.bhata.gov.bd/api/v1';
  var PDF_BASE = 'https://dss.bhata.gov.bd/submitted-application?id=';
  var VIDEO_ID = '1SDi3G6L8Fg';
  var captchaToken = null, videoTimer = null;
  var $ = function (id) { return document.getElementById(id); };

  function bn2en(s) {
    var m = { '০':'0','১':'1','২':'2','৩':'3','৪':'4','৫':'5','৬':'6','৭':'7','৮':'8','৯':'9' };
    return (s || '').toString().replace(/[০-৯]/g, function (c) { return m[c]; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c];
    });
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function msg(html, color) { $('appStatus').innerHTML = html ? '<span style="color:' + color + '">' + html + '</span>' : ''; }
  var ICON_ERR = '<i class="fa-solid fa-circle-xmark"></i> ', ICON_WARN = '<i class="fa-solid fa-circle-exclamation"></i> ';

  // ===== সেটিং: Cloudflare Worker লিংক এখানে বসান (বিস্তারিত worker.js ফাইলে) =====
  var WORKER_URL = '';   // উদাহরণ: 'https://bhata.yourname.workers.dev'

  // কাস্টম হেডার (authorization, x-app-language) থাকলে ব্রাউজার preflight পাঠায় ও CORS-এ আটকে যায়।
  // API ওই হেডার ছাড়াই চলে, তাই ব্রাউজারে সেগুলো বাদ দিয়ে পাঠানো হয়।
  function plainOpts(o) {
    var r = { method: (o && o.method) || 'GET' };
    if (o && o.body) r.body = o.body;
    return r;
  }
  async function smartFetch(url, opts) {
    var tries = [];
    if (WORKER_URL) tries.push([url.replace(API, WORKER_URL.replace(/\/$/, '')), plainOpts(opts)]);
    tries.push([url, plainOpts(opts)]);
    tries.push(['https://corsproxy.io/?' + encodeURIComponent(url), plainOpts(opts)]);
    if (!opts || !opts.method || opts.method === 'GET')
      tries.push(['https://api.allorigins.win/raw?url=' + encodeURIComponent(url), plainOpts(opts)]);
    var lastErr = null;
    for (var i = 0; i < tries.length; i++) {
      try {
        var r = await fetch(tries[i][0], tries[i][1]);
        if (r.status < 500 && r.status !== 403) return r;
        lastErr = new Error('status ' + r.status);
      } catch (e) { lastErr = e; }
    }
    var err = new Error('সার্ভারের সাথে সংযোগ হয়নি (CORS ব্লক)। Worker লিংক সেট করুন।');
    err.cause = lastErr;
    throw err;
  }

  async function getCaptcha() {
    var section = $('captchaSection');
    try {
      var res = await smartFetch(API + '/captcha?lang=en', {
        method: 'GET',
        headers: { 'accept': 'application/json, text/plain, */*', 'accept-language': 'en', 'authorization': 'Bearer null', 'x-app-language': 'en' }
      });
      var raw = await res.text();
      if (!res.ok) throw new Error('CAPTCHA API এরর: ' + res.status);
      var data;
      try { data = JSON.parse(raw); } catch (e) { throw new Error('সার্ভার থেকে সঠিক রেসপন্স আসেনি।'); }
      var c = (data && data.captcha_token) ? data : (data && data.data);
      if (!c || !c.captcha_token) throw new Error('CAPTCHA ডেটা পাওয়া যায়নি');
      captchaToken = c.captcha_token;
      if (c.captcha_image) $('captchaImage').src = c.captcha_image;
      $('captchaInput').value = '';
      $('captchaInput').focus();
      msg('');
      section.style.display = 'block';
      return true;
    } catch (err) {
      msg(ICON_ERR + 'CAPTCHA এরর: ' + esc(err.message) + ' (আবার চেষ্টা করুন)', '#dc2626');
      section.style.display = 'block';
      $('captchaImage').removeAttribute('src');
      return false;
    }
  }

  async function submitTracking(captchaValue) {
    var nid = bn2en($('nid').value.trim());
    var day = bn2en($('dobDay').value.trim()).padStart(2, '0');
    var month = $('dobMonth').value;
    var year = bn2en($('dobYear').value.trim());
    var result = $('result'), btn = $('submitCaptchaBtn');
    msg('<i class="fa-solid fa-spinner fa-spin"></i> যাচাই করা হচ্ছে...', '#2563eb');
    btn.disabled = true;
    try {
      var dob = year + '-' + month + '-' + day;
      var fd = new FormData();
      fd.append('tracking_type', '1');
      fd.append('nid', nid);
      fd.append('date_of_birth', dob);
      fd.append('captcha_token', captchaToken);
      fd.append('captcha_value', bn2en(captchaValue.trim()));

      var res = await smartFetch(API + '/global/applicants_tracking?lang=en', {
        method: 'POST', body: fd,
        headers: { 'accept': 'application/json', 'accept-language': 'en', 'authorization': 'Bearer null', 'x-app-language': 'en' }
      });
      var json = await res.json().catch(function () { return null; });
      if (!json) throw new Error('সার্ভার এরর: ' + res.status);
      msg('');

      if (json.status === true && json.data) {
        var d = Array.isArray(json.data) ? json.data[0] : json.data;
        if (!d) { showNotFound(); return; }
        store('savedNid', nid);
        var tn = String(d.tracking_no || d.trackingNo || d.application_id || d.id || 'পাওয়া যায়নি');
        var name = d.name_bn || d.name || 'নাম পাওয়া যায়নি';
        result.innerHTML =
          '<table><tr><td>আবেদনকারীর নাম</td><td>: <strong>' + esc(name) + '</strong></td></tr>' +
          '<tr><td>জন্ম তারিখ</td><td>: ' + esc(d.date_of_birth || dob) + '</td></tr>' +
          '<tr><td>এনআইডি</td><td>: ' + esc(nid) + '</td></tr></table>' +
          '<div class="tracking-box"><div><div style="font-size:13px;color:#166534;font-weight:600">ট্র্যাকিং নম্বর</div>' +
          '<div class="tracking-text">' + esc(tn) + '</div></div>' +
          '<button class="copy-btn" id="copyBtn"><i class="fa-regular fa-copy"></i> Copy</button></div>';
        result.style.display = 'block';
        $('captchaSection').style.display = 'none';

        var clean = bn2en(tn);
        if (/^\d{10}$/.test(clean)) { $('manualTrackingId').value = clean; showPdf(clean); }

        $('copyBtn').addEventListener('click', function () {
          var b = this;
          copyText(tn).then(function () {
            b.innerHTML = '<i class="fa-solid fa-check"></i> Copied!'; b.style.background = '#059669';
            setTimeout(function () { b.innerHTML = '<i class="fa-regular fa-copy"></i> Copy'; b.style.background = ''; }, 2000);
          });
        });
      } else if (json.status === false) {
        msg(ICON_ERR + esc(json.message || 'CAPTCHA সঠিক নয়!'), '#dc2626');
        result.style.display = 'none';
        await getCaptcha();
      } else {
        showNotFound();
      }
    } catch (err) {
      msg(ICON_ERR + 'সমস্যা হয়েছে: ' + esc(err.message), '#dc2626');
      result.style.display = 'none';
      await getCaptcha();
    } finally {
      btn.disabled = false;
    }
  }

  function showNotFound() {
    $('result').innerHTML =
      '<div style="color:#dc2626;text-align:center;padding:12px 0"><i class="fa-solid fa-triangle-exclamation" style="font-size:26px"></i><br>' +
      '<strong>কোনো তথ্য পাওয়া যায়নি!</strong><br><span style="font-size:13px;color:#64748b;display:block;margin-top:6px">' +
      'এই এনআইডি দিয়ে হয়তো আবেদন করা হয়নি, অথবা এটি ইতোমধ্যে ভাতাভোগী তালিকায় যুক্ত হয়েছে।</span></div>';
    $('result').style.display = 'block';
    $('captchaSection').style.display = 'none';
  }

  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    return new Promise(function (ok) {
      var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select();
      try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(a); ok();
    });
  }

  function showPdf(raw) {
    var id = bn2en((raw || '').toString().trim());
    var box = $('pdfResult');
    box.style.display = 'block';
    if (!/^\d{10}$/.test(id)) {
      box.innerHTML = '<span style="color:#dc2626"><i class="fa-solid fa-circle-exclamation"></i> শুধুমাত্র ১০ সংখ্যার সঠিক ট্র্যাকিং আইডি দিন!</span>';
      return;
    }
    var url = PDF_BASE + encodeURIComponent(id);
    box.innerHTML =
      '<div style="font-size:15px;margin-bottom:8px"><strong>ট্র্যাকিং নম্বর:</strong> <span style="color:#059669;font-weight:700">' + id + '</span></div>' +
      '<p style="font-size:14px;line-height:1.6;color:#334155;margin:0 0 12px">যতক্ষণ পিডিএফ ডাউনলোড না হবে ততক্ষণ নিচের পেজে "<b style="color:red">আবেদন ডাউনলোড করুন</b>" বাটনে ক্লিক করতে থাকুন, অথবা নিচের রিলোড বাটন চাপুন।</p>' +
      '<div class="pdf-iframe-container"><iframe id="pdfIframeElement" src="' + url + '" title="Bhata Application PDF"></iframe></div>' +
      '<div class="pdf-actions" style="margin:14px 0 0"><button type="button" id="reloadIframeBtn" class="iframe-reload-btn"><i class="fa-solid fa-arrows-rotate"></i> আবার রিলোড করুন!</button></div>';
    $('reloadIframeBtn').addEventListener('click', function () {
      var f = $('pdfIframeElement'); if (f) { f.src = 'about:blank'; setTimeout(function () { f.src = url; }, 50); }
    });
  }

  function openVideo() {
    $('videoModal').style.display = 'flex';
    $('youtubeIframe').src = 'https://www.youtube.com/embed/' + VIDEO_ID + '?autoplay=1';
    clearTimeout(videoTimer);
    videoTimer = setTimeout(closeVideo, 120000);
  }
  function closeVideo() {
    $('videoModal').style.display = 'none';
    $('youtubeIframe').src = '';
    clearTimeout(videoTimer);
  }

  function init() {
    var i, o;
    for (i = 1; i <= 31; i++) { o = document.createElement('option'); o.value = String(i).padStart(2, '0'); $('daysList').appendChild(o); }
    for (i = 2010; i >= 1930; i--) { o = document.createElement('option'); o.value = String(i); $('yearsList').appendChild(o); }
    var saved = store('savedNid'); if (saved) $('nid').value = saved;

    $('generatePdfBtn').addEventListener('click', function () { showPdf($('manualTrackingId').value); });
    $('manualTrackingId').addEventListener('keydown', function (e) { if (e.key === 'Enter') showPdf(this.value); });
    $('refreshCaptchaBtn').addEventListener('click', getCaptcha);

    $('submitCaptchaBtn').addEventListener('click', function () {
      var v = $('captchaInput').value.trim();
      if (!v) { msg(ICON_WARN + 'CAPTCHA সংখ্যা দিন।', '#ef4444'); return; }
      submitTracking(v);
    });
    $('captchaInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('submitCaptchaBtn').click(); });

    $('fillBtn').addEventListener('click', async function () {
      var nid = bn2en($('nid').value.trim());
      var day = bn2en($('dobDay').value.trim());
      var month = $('dobMonth').value;
      var year = bn2en($('dobYear').value.trim());
      $('result').style.display = 'none';
      if (!/^\d{10}$|^\d{13}$|^\d{17}$/.test(nid) || !/^\d{1,2}$/.test(day) || +day < 1 || +day > 31 || !month || !/^\d{4}$/.test(year)) {
        msg(ICON_WARN + 'সঠিক NID (১০/১৩/১৭ সংখ্যা) এবং জন্ম তারিখ দিন।', '#ef4444');
        $('captchaSection').style.display = 'none';
        return;
      }
      msg('<i class="fa-solid fa-spinner fa-spin"></i> CAPTCHA লোড করা হচ্ছে...', '#2563eb');
      this.disabled = true;
      await getCaptcha();
      this.disabled = false;
    });

    $('tutorialVideoBtn').addEventListener('click', openVideo);
    $('closeVideoBtn').addEventListener('click', closeVideo);
    $('videoModal').addEventListener('click', function (e) { if (e.target === this) closeVideo(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeVideo(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
