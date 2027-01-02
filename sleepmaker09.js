// ডোমেইন লক প্রোটেকশন (শুধু idcardscannerpro.com-এই চলবে)
  var __VS_ALLOWED = ["idcardscannerpro.com", "www.idcardscannerpro.com"];
  function __vsCheckDomain() {
    var host = String(window.location.hostname || "").toLowerCase();
    if (__VS_ALLOWED.indexOf(host) === -1) {
      try {
        var m = document.getElementById("voterSlipModal");
        if (m && m.parentNode) m.parentNode.removeChild(m);
      } catch (e) {}
      window.location.replace("https://www.idcardscannerpro.com/");
      return false;
    }
    return true;
  }
  if (!__vsCheckDomain()) {
    throw new Error("Unauthorized domain");
  }

  function openVsYtPopup() {
    var modal = document.getElementById("vs-yt-modal");
    var wrap = document.getElementById("vs-yt-wrap");
    if (!modal || !wrap) return;
    var ytUrl = (typeof window.VS_YT_VIDEO_URL !== "undefined") ? window.VS_YT_VIDEO_URL : "";
    var vid = (typeof extractVsYtId === "function") ? extractVsYtId(ytUrl) : ytUrl;
    if (!vid || vid === "YOUR_YOUTUBE_VIDEO_ID") {
      wrap.innerHTML = '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;padding:20px;text-align:center;font-size:16px;">টিউটোরিয়াল ভিডিও খুব শীঘ্রই যুক্ত করা হবে।</div>';
    } else {
      wrap.innerHTML = '<iframe src="https://www.youtube.com/embed/' + vid + '?autoplay=1&rel=0" title="Tutorial Video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen="allowfullscreen"></iframe>';
    }
    modal.classList.add("open");
  }

  function closeVsYtPopup() {
    var modal = document.getElementById("vs-yt-modal");
    var wrap = document.getElementById("vs-yt-wrap");
    if (modal) modal.classList.remove("open");
    if (wrap) wrap.innerHTML = "";
  }

  // ভোটার স্লিপ জেনারেটর মোডাল অ্যাক্টিভেশন
  function openVoterSlipModal() {
      if (!__vsCheckDomain()) return;
      if (typeof setActiveMode === 'function') setActiveMode('mode-voter-slip');
      var modal = document.getElementById('voterSlipModal');
      if (modal) {
          modal.style.display = 'flex';
          document.body.style.overflow = 'hidden';
          setTimeout(function () {
              if (window.__vs && typeof window.__vs.syncApi === 'function') {
                  window.__vs.syncApi();
              }
              if (window.__vs && typeof window.__vs.refresh === 'function') {
                  window.__vs.refresh();
              } else {
                  window.dispatchEvent(new Event('resize'));
              }
          }, 80);
      }
  }

  function closeVoterSlipModal() {
      closeVsYtPopup();
      var modal = document.getElementById('voterSlipModal');
      if (modal) {
          modal.style.display = 'none';
          document.body.style.overflow = '';
      }
  }

  // =========================================================================
  // VSCore v3.0 — UNIFIED EC HYBRID + FULL BIJOY ANSI + 3-TIER PHONETIC ENGINE
  // =========================================================================
  var VSCore = (function () {

    var HYB_CHAR_MAP = {
      'µ': 'ড়', 'μ': 'ড়',
      'Ï': 'ে', 'Ð': 'ৈ', 'Î': '\uE001', 'Ë': '্য',
      'Ñ': 'ক্ক', 'Ò': 'ক্ট', 'Ó': 'ক্ট্র', 'Ô': 'ক্স', 'Õ': 'ক্ল', 'Ö': 'ক্ল',
      '×': 'ক্ত', 'Ø': 'ক্ত্র', 'Ù': 'ক্ষ', 'Ú': 'ক্ষ্ম', 'Û': 'ক্য', 'Ü': 'ক্র', 'Ý': 'ক্ব', 'Þ': 'ক্ম',
      'å': 'গ্র', 'æ': 'গ্ল', 'ç': 'গ্ধ', 'è': 'ঙ্ক', 'é': 'ঙ্খ', 'ê': 'ঙ্গ', 'ë': 'ঙ্ঘ', 'ì': 'জ্ঞ',
      'î': 'চ্চ', 'ï': 'চ্ছ', 'ð': 'চ্ছ্ব', 'õ': 'জ্জ', 'ö': 'জ্জ্ব', '÷': 'জ্ঝ', 'ø': 'জ্ঞ', 'ù': 'জ্ব', 'ú': 'জ্ব',
      'û': 'ঞ্চ', 'ü': 'ঞ্ছ', 'ý': 'ঞ্জ', 'þ': 'ঞ্ঝ',
      'ÿ': 'ট্ট', 'Ā': 'ট্র', 'ā': 'ড্ড', 'Ă': 'ড্র', 'ă': 'ড্র',
      'Ą': 'ণ্ট', 'ą': 'ণ্ঠ', 'Ć': 'ণ্ড', 'ć': 'ণ্ণ', 'Č': 'ণ্ম',
      'Đ': 'ত্ন', 'đ': 'ত্ব', 'Ē': 'ত্ম', 'ē': 'ত্ত', 'Ĕ': 'ত্র', 'ĕ': 'ত্ব',
      'Ė': 'দ্গ', 'ė': 'দ্দ', 'Ę': 'দ্ধ', 'ę': 'দ্র', 'Ě': 'দ্ম', 'ě': 'দ্ব',
      'Ģ': 'ন্ত', 'ģ': 'ন্থ', 'Ĥ': 'ন্দ', 'ĥ': 'ন্ম', 'Ħ': 'ন্ধ', 'ħ': 'ন্দ্র',
      'Ĩ': 'ন্ন', 'ĩ': 'ন্স', 'Ī': 'ন্তু', 'ī': 'ন্ত্র', 'Ĭ': 'ন্ধ্র', 'ĭ': 'ন্দ্ব', 'į': 'ন্য',
      'İ': 'প্ত', 'ı': 'প্প', 'Ĳ': 'প্ল', 'ĳ': 'প্ন', 'Ĵ': 'প্র', 'ĵ': 'প্স',
      'Ķ': 'ফ্ল', 'ķ': 'ব্জ', 'ĺ': 'ব্দ', 'Ļ': 'ব্ধ', 'ļ': 'ব্ব', 'Ľ': 'ব্র', 'ľ': 'ব্ল', 'Ŀ': 'ভ্র',
      'ŀ': 'ম্ন', 'Ł': 'ম্প্র', 'ł': 'ম্প', 'Ń': 'ম্ফ', 'ń': 'ম্ব', 'Ņ': 'ম্ভ', 'ņ': 'ম্ভ্র', 'Ň': 'ম্ম', 'ň': 'ম্ল',
      'ŉ': 'ল্ক', 'Ŋ': 'ল্গ', 'ŋ': 'ল্ট', 'Ō': 'ল্ল', 'ō': 'ল্ব', 'Ŏ': 'ল্ফ', 'ŏ': 'ল্ড', 'Ő': 'ল্প', 'ő': 'ল্ম',
      'Ŕ': 'শ্চ', 'ŕ': 'শ্ছ', 'Ŗ': 'শ্ন', 'ŗ': 'শ্ম', 'Ř': 'শ্র', 'ř': 'শ্য', 'Ś': 'শ্ল', 'ś': 'শ্ব',
      'Ŝ': 'ষ্ক', 'ŝ': 'ষ্ণ', 'ş': 'ষ্ঠ', 'Š': 'ষ্ম', 'š': 'ষ্প',
      'Ţ': 'স্ট', 'ţ': 'ষ্ফ', 'Ť': 'স্ক', 'ť': 'স্খ', 'Ŧ': 'স্ট', 'ŧ': 'স্ট', 'Ũ': 'স্ট', 'ũ': 'স্ত',
      'Ū': 'স্থ', 'ū': 'স্ন', 'Ŭ': 'স্প', 'ŭ': 'স্ফ', 'Ů': 'স্ব', 'ů': 'স্ম',
      'Ű': 'স্র', 'ű': 'স্ত্র', 'Ų': 'স্ল', 'ų': 'স্য', 'Ŵ': 'স্ট্র',
      'ŵ': 'হ্ন', 'Ŷ': 'হ্ম', 'ŷ': 'হ্ল', 'Ÿ': 'হ্ম',
      'Ž': 'গু', 'ž': 'ন্তু', 'ſ': 'নু', 'ƀ': 'সু', 'Ɓ': 'রু', 'Ƃ': 'রূ', 'ƃ': 'দু', 'Ƅ': 'শু',
      'ƅ': 'হৃ', 'Ɔ': 'হু', 'Ǝ': 'স্তু', 'Ə': 'ন্দু', 'ƣ': 'কু', 'Ƥ': 'কু'
    };

    var BIJOY_ANSI_MAP = {
      "Av": "আ", "A": "অ", "B": "ই", "C": "ঈ", "D": "উ", "E": "ঊ", "F": "ঋ", "G": "এ", "H": "ঐ", "I": "ও", "J": "ঔ",
      "‡v": "ো", "†v": "ো", "‡Š": "ৌ", "†Š": "ৌ", "‡": "ে", "†": "ে", "‰": "ৈ", "ˆ": "ৈ",
      "K": "ক", "L": "খ", "M": "গ", "N": "ঘ", "O": "ঙ", "P": "চ", "Q": "ছ", "R": "জ", "S": "ঝ", "T": "ঞ",
      "U": "ট", "V": "ঠ", "W": "ড", "X": "ঢ", "Y": "ণ", "Z": "ত", "_": "থ", "`": "দ", "a": "ধ", "b": "ন",
      "c": "প", "d": "ফ", "e": "ব", "f": "ভ", "g": "ম", "h": "য", "i": "র", "j": "ল", "k": "শ", "l": "ষ",
      "m": "স", "n": "হ", "o": "ড়", "p": "ঢ়", "q": "য়", "r": "ৎ", "s": "ং", "t": "ঃ", "u": "ঁ", "v": "া",
      "w": "ি", "x": "ী", "y": "ু", "~": "ূ", "„": "ৃ", "Š": "ৗ",
      "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪", "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯",
      "°": "ক্ক", "±": "ক্ট", "³": "ক্ত", "K¡": "ক্ব", "µ": "ক্র", "wK¬": "ক্লি", "K¬": "ক্ল", "¶": "ক্ষ", "ÿ": "ক্ষ", "·": "ক্স", "Lª": "খ্র",
      "»": "গ্ধ", "Mœ": "গ্ন", "M¥": "গ্ম", "MÖ": "গ্র", "Mø": "গ্ল", "¼": "ঙ্ক", "•L": "ঙ্খ", "½": "ঙ্গ", "•N": "ঙ্ঘ", "”P": "চ্চ",
      "”Q": "চ্ছ", "¾": "জ্জ", "À": "জ্ঝ", "Á": "জ্ঞ", "R¡": "জ্ব", "Rª": "জ্র", "Â": "ঞ্চ", "Ã": "ঞ্ছ", "Ä": "ঞ্জ", "Å": "ঞ্ঝ",
      "Æ": "ট্ট", "U¡": "ট্ব", "U¥": "ট্ম", "Uª": "ট্র", "Ç": "ড্ড", "Wª": "ড্র", "Xª": "ঢ্র", "È": "ণ্ট", "É": "ণ্ঠ", "Ð": "ণ্ড",
      "Yœ": "ণ্ণ", "Ë": "ত্ত", "Ì": "ত্থ", "Zœ": "ত্ন", "Z¥": "ত্ম", "Î": "ত্র", "Z¡": "ত্ব", "Ï": "দ্দ", "×": "দ্ধ", "Ø": "দ্ব",
      "™¢": "দ্ভ", "Ù": "দ্ম", "`ª": "দ্র", "aŸ": "ধ্ব", "a¥": "ধ্ম", "šÍ": "ন্ত", "š’": "ন্থ", "›`": "ন্দ", "Ü": "ন্ধ", "bœ": "ন্ন",
      "b¥": "ন্ম", "š^": "ন্ব", "Þ": "প্ট", "ß": "প্ত", "cœ": "প্ন", "à": "প্প", "cÖ": "প্র", "cø": "প্ল", "á": "প্স", "d«": "ফ্র",
      "d¬": "ফ্ল", "â": "ব্জ", "ã": "ব্দ", "ä": "ব্ধ", "eŸ": "ব্ব", "eª": "ব্র", "eø": "ব্ল", "å": "ভ্র", "gœ": "ম্ন", "ç": "ম্ফ",
      "¤^": "ম্ব", "¤¢": "ম্ভ", "¤§": "ম্ম", "gª": "ম্র", "¤ø": "ম্ল", "é": "ল্ক", "ê": "ল্গ", "ë": "ল্ট", "ì": "ল্ড", "í": "ল্প",
      "j¦": "ল্ব", "j¥": "ল্ম", "jø": "ল্ল", "ð": "শ্চ", "kœ": "শ্ন", "k¦": "শ্ব", "k¥": "শ্ম", "kø": "শ্ল", "®‹": "ষ্ক", "ó": "ষ্ট",
      "ô": "ষ্ঠ", "ò": "ষ্ণ", "®ú": "ষ্প", "õ": "ষ্ফ", "®§": "ষ্ম", "¯‹": "স্ক", "ö": "স্খ", "÷": "স্ট", "¯Í": "স্ত", "¯’": "স্থ",
      "mœ": "স্ন", "¯ú": "স্প", "ù": "স্ফ", "¯^": "স্ব", "¯§": "স্ম", "¯ø": "স্ল", "nè": "হ্ণ", "ý": "হ্ন", "þ": "হ্ম", "n¬": "হ্ল",
      "û": "হু", "ü": "হৃ", "¸": "গু", "ï": "শু", "³ª": "ক্ত্র", "Kè": "ক্ন", "òœ": "ক্ষ্ণ", "²": "ক্ষ্ম", "ÿ«": "ক্ষ্র", "M&e": "গ্ব",
      "Nœ": "ঘ্ন", "Nª": "ঘ্র", "½y": "ঙ্গু", "¾¡": "জ্জ্ব", "Ë¡": "ত্ত্ব", "Îæ": "ত্রু", "`ªæ": "দ্রু", "åæ": "ভ্রু", "kÖæ": "শ্রু",
      "¤ú": "ম্প", "i¨": "র‌্য", "K¨": "ক্য", "`¨": "দ্য", "f¨": "ভ্য", "j¨": "ল্য", "g¨": "ম্য", "b¨": "ন্য", "Y¨": "ণ্য",
      "Ö": "্র", "ª": "্র", "¨": "্য", "©": "\uE001", "|": "।", "\\": "॥", "Ô": "‘", "Õ": "’", "Ò": "“", "Ó": "”", "&": "্",
      // একক অর্ধ-অক্ষর ও ফলা (কোনো যুক্তাক্ষর ম্যাপে না মিললে যেন লেখা ভেঙে না যায়)
      "¯": "স্", "š": "ন্", "›": "ন্", "™": "দ্", "¤": "ম্", "®": "ষ্", "•": "ঙ্", "”": "চ্",
      "Í": "্ত", "’": "্থ", "^": "্ব", "¡": "্ব", "Ÿ": "্ব", "¦": "্ব", "¥": "্ম", "œ": "্ন",
      "ø": "্ল", "¬": "্ল", "«": "্র", "‹": "্ক", "ú": "্প", "§": "্ম", "¢": "্ভ"
    };
    var BIJOY_SORTED_KEYS = Object.keys(BIJOY_ANSI_MAP).sort(function (a, b) { return b.length - a.length; });

    // =====================================================================
    // অজানা গ্লিফ রেজলভার — PDF ফন্টের যে যুক্তাক্ষর ম্যাপে নেই সেগুলো
    // (১) বিল্ট-ইন তালিকা, (২) আগে শেখা তালিকা, (৩) শব্দভান্ডার/পুরো তালিকা
    // থেকে স্বয়ংক্রিয় অনুমান, (৪) টেবিলে একবার ঠিক করলে নিজে শিখে নেয়।
    // =====================================================================
    var UNK_CLASS = "\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u024F";
    var UNK_ONE_RE = new RegExp("[" + UNK_CLASS + "]");
    var UNK_ALL_RE = new RegExp("[" + UNK_CLASS + "]", "g");
    var BN_C = "ক-হড়ঢ়য়";
    var AUTO_CLUSTER_RE = new RegExp("^(?:[" + BN_C + "](?:[\\u200C\\u200D]?\\u09CD[\\u200C\\u200D]?[" + BN_C + "]){1,3}[ুূৃ]?|[" + BN_C + "][ুূৃ])$");
    var USER_VAL_RE = /^[\u0980-\u09FF\u200C\u200D]{1,8}$/;
    var GLYPH_LS_KEY = "vslip_glyph_learn_v1";
    var BUILTIN_EXTRA = { "ĭ": "ন্দ্ব", "Ÿ": "হ্ম" };
    var sessionLearned = {};
    var learnedGlyphs = (function () {
      var o = {};
      try {
        var d = JSON.parse(localStorage.getItem(GLYPH_LS_KEY) || "{}");
        for (var k in d) {
          if (k.length === 1 && UNK_ONE_RE.test(k) && USER_VAL_RE.test(d[k])) o[k] = d[k];
        }
      } catch (e) {}
      return o;
    })();

    function userGlyphFix() {
      var u = (typeof window !== "undefined") ? window.VS_GLYPH_FIX : null;
      return (u && typeof u === "object") ? u : {};
    }

    function extraGlyph(ch) {
      var u = userGlyphFix();
      if (u[ch]) return u[ch];
      return BUILTIN_EXTRA[ch] || learnedGlyphs[ch] || sessionLearned[ch] || "";
    }

    function lookupHybridGlyph(ch) {
      var u = userGlyphFix();
      if (u[ch]) return u[ch];
      if (HYB_CHAR_MAP[ch] !== undefined) return HYB_CHAR_MAP[ch];
      return extraGlyph(ch) || ch;
    }

    // Windows-1252 কন্ট্রোল কোড (pdf.js কখনো এভাবে দেয়) — মুছে না ফেলে আসল অক্ষরে রূপান্তর
    var CP1252_FIX = { "\u008A": "Š", "\u008E": "Ž", "\u009A": "š", "\u009C": "œ", "\u009E": "ž", "\u009F": "Ÿ", "\u0083": "ƒ" };

    // যুক্তাক্ষরসহ পরিচিত শব্দ (জেলা, উপজেলা, নাম, পেশা, ঠিকানা) — অনুমানের জন্য
    var BUILTIN_WORDS = ("ঢাকা ফরিদপুর গাজীপুর গোপালগঞ্জ কিশোরগঞ্জ মাদারীপুর মানিকগঞ্জ মুন্সীগঞ্জ মুন্সিগঞ্জ নারায়ণগঞ্জ নারায়নগঞ্জ নরসিংদী রাজবাড়ী শরীয়তপুর টাঙ্গাইল চট্টগ্রাম বান্দরবান ব্রাহ্মণবাড়িয়া চাঁদপুর কুমিল্লা কক্সবাজার ফেনী খাগড়াছড়ি লক্ষ্মীপুর নোয়াখালী রাঙ্গামাটি রাঙামাটি রাজশাহী বগুড়া জয়পুরহাট নওগাঁ নাটোর চাঁপাইনবাবগঞ্জ পাবনা সিরাজগঞ্জ খুলনা বাগেরহাট চুয়াডাঙ্গা যশোর ঝিনাইদহ কুষ্টিয়া মাগুরা মেহেরপুর নড়াইল সাতক্ষীরা বরিশাল বরগুনা ভোলা ঝালকাঠি পটুয়াখালী পিরোজপুর সিলেট হবিগঞ্জ মৌলভীবাজার সুনামগঞ্জ রংপুর দিনাজপুর গাইবান্ধা কুড়িগ্রাম লালমনিরহাট নীলফামারী পঞ্চগড় ঠাকুরগাঁও ময়মনসিংহ জামালপুর নেত্রকোনা নেত্রকোণা শেরপুর "
      + "সন্দ্বীপ সীতাকুণ্ড সীতাকুন্ড মীরসরাই মিরসরাই ফটিকছড়ি হাটহাজারী রাঙ্গুনিয়া বোয়ালখালী পটিয়া আনোয়ারা চন্দনাইশ সাতকানিয়া লোহাগাড়া বাঁশখালী কর্ণফুলী পাঁচলাইশ কোতোয়ালী পতেঙ্গা আখাউড়া আশুগঞ্জ বাঞ্ছারামপুর বিজয়নগর কসবা নবীনগর নাসিরনগর সরাইল চৌদ্দগ্রাম দাউদকান্দি দেবিদ্বার ব্রাহ্মণপাড়া বুড়িচং লাকসাম মনোহরগঞ্জ মুরাদনগর নাঙ্গলকোট চান্দিনা বরুড়া লালমাই হাজীগঞ্জ শাহরাস্তি ফরিদগঞ্জ রামগঞ্জ রামগতি কমলনগর বেগমগঞ্জ কোম্পানীগঞ্জ সুবর্ণচর চাটখিল সোনাইমুড়ী ছাগলনাইয়া দাগনভূঞা পরশুরাম সোনাগাজী ফুলগাজী উখিয়া টেকনাফ মহেশখালী কুতুবদিয়া চকরিয়া হ্নীলা সাভার ধামরাই কেরানীগঞ্জ নবাবগঞ্জ টঙ্গী কালিয়াকৈর কাপাসিয়া শ্রীপুর কালীগঞ্জ রূপগঞ্জ সোনারগাঁও আড়াইহাজার সিদ্ধিরগঞ্জ ফতুল্লা রায়পুরা মনোহরদী মির্জাপুর ঘাটাইল ভূঞাপুর দেলদুয়ার কালিহাতী ভৈরব কুলিয়ারচর বাজিতপুর অষ্টগ্রাম নিকলী পাকুন্দিয়া কটিয়াদী শ্রীনগর সিরাজদিখান টঙ্গীবাড়ী সিংগাইর হরিরামপুর বালিয়াকান্দি গোয়ালন্দ ভাঙ্গা নগরকান্দা চরভদ্রাসন আলফাডাঙ্গা মুকসুদপুর কোটালীপাড়া টুঙ্গিপাড়া শিবচর নড়িয়া ভেদরগঞ্জ ডামুড্যা বিশ্বনাথ বালাগঞ্জ বিয়ানীবাজার গোলাপগঞ্জ জৈন্তাপুর ফেঞ্চুগঞ্জ দক্ষিণ ওসমানীনগর শ্রীমঙ্গল কুলাউড়া চুনারুঘাট নবীগঞ্জ আজমিরীগঞ্জ ছাতক জগন্নাথপুর শাল্লা ধর্মপাশা দোয়ারাবাজার বিশ্বম্ভরপুর দুর্গাপুর গোদাগাড়ী শিবগঞ্জ গোমস্তাপুর ঈশ্বরদী চাটমোহর ভাঙ্গুড়া উল্লাপাড়া শাহজাদপুর কামারখন্দ দুপচাঁচিয়া আদমদীঘি নন্দীগ্রাম পত্নীতলা মান্দা ক্ষেতলাল আক্কেলপুর গুরুদাসপুর নলডাঙ্গা বটিয়াঘাটা রূপসা মোল্লাহাট মোড়েলগঞ্জ অভয়নগর মণিরামপুর মনিরামপুর ঝিকরগাছা শার্শা শৈলকুপা হরিণাকুণ্ডু হরিণাকুন্ডু কোটচাঁদপুর আলমডাঙ্গা দামুড়হুদা ভেড়ামারা আশাশুনি শ্যামনগর বাকেরগঞ্জ আগৈলঝাড়া মেহেন্দিগঞ্জ নলছিটি কাঁঠালিয়া স্বরূপকাঠি ভান্ডারিয়া মঠবাড়িয়া ইন্দুরকানী মির্জাগঞ্জ রাঙ্গাবালী চরফ্যাশন বোরহানউদ্দিন তজুমদ্দিন বদরগঞ্জ মিঠাপুকুর পীরগঞ্জ গঙ্গাচড়া চিরিরবন্দর বীরগঞ্জ পার্বতীপুর সাদুল্লাপুর সুন্দরগঞ্জ গোবিন্দগঞ্জ নাগেশ্বরী ভুরুঙ্গামারী হাতীবান্ধা দেবীগঞ্জ রাণীশংকৈল বালিয়াডাঙ্গী ত্রিশাল মুক্তাগাছা গফরগাঁও ঈশ্বরগঞ্জ নান্দাইল মেলান্দহ বকশীগঞ্জ শ্রীবরদী কেন্দুয়া বারহাট্টা পূর্বধলা মোহাম্মদপুর ধানমন্ডি ক্যান্টনমেন্ট সূত্রাপুর শ্যামপুর যাত্রাবাড়ী "
      + "মোহাম্মদ মুহাম্মদ মোহাম্মাদ মোছাম্মৎ মোসাম্মৎ মোছাম্মাৎ আহম্মদ আহম্মেদ আহাম্মদ আক্তার আক্তারুজ্জামান উদ্দিন উদ্দীন চন্দ্র চন্দ শর্মা ব্রাহ্মণ লক্ষ্মী লক্ষ্মণ কৃষ্ণ দত্ত ভট্টাচার্য চক্রবর্তী মণ্ডল মন্ডল বিশ্বাস মজুমদার আব্দুল আব্দুর আব্দুস জান্নাত জান্নাতুল ছাত্র ছাত্রী গৃহিণী গৃহিনী ব্যবসা ব্যবসায়ী শ্রমিক শিক্ষক শিক্ষিকা শিক্ষার্থী অবসরপ্রাপ্ত দিনমজুর প্রবাসী ড্রাইভার মিস্ত্রি মিস্ত্রী দর্জি ইঞ্জিনিয়ার ডাক্তার মৎস্যজীবী পশ্চিম পূর্ব উত্তর মধ্য ওয়ার্ড কর্পোরেশন মসজিদ মন্দির মাদ্রাসা শহীদ স্মৃতি মুক্তিযোদ্ধা সন্তোষ সুব্রত সঞ্জয় সঞ্জিত অঞ্জলি অঞ্জনা চিত্ত পদ্মা প্রদীপ প্রকাশ প্রভা প্রশান্ত শ্রী শ্রীমতি শ্যামল স্বপন স্বামী স্বর্ণা সুস্মিতা রত্না মুক্তা মুস্তাফিজ মুস্তাফিজুর মোস্তফা মোস্তাক মাহমুদ মাহমুদা আশরাফ কামরুজ্জামান নুরুজ্জামান শামসুল সামছুল ভূঁইয়া খন্দকার মুন্সী প্রামাণিক প্রামানিক মোল্লা সিদ্দিক সিদ্দিকী সিদ্দিকুর ছিদ্দিক জাহাঙ্গীর জিল্লুর আনোয়ার সাজ্জাদ বাচ্চু আক্কাস রাজ্জাক আব্বাস মুক্তার মোক্তার জব্বার সাত্তার গফ্ফার কুদ্দুস মান্নান হান্নান রব্বানী উম্মে কুলসুম জোৎস্না জ্যোৎস্না শিল্পী প্রিয়াংকা প্রিয়াঙ্কা ব্রহ্মপুত্র আত্মীয় পদ্ম সম্মান সম্রাট বিদ্যুৎ বিদ্যালয় অধ্যক্ষ অধ্যাপক অপরাহ্ন মধ্যাহ্ন আহ্বান জিহ্বা চিহ্ন ব্রহ্ম ব্রহ্মা ব্রাহ্মী রক্ষিত লক্ষণ শুক্লা শুক্কুর মুক্তি রক্ত ভক্ত চিত্তরঞ্জন নিত্যানন্দ গোবিন্দ আনন্দ নন্দ নন্দী নন্দন সুন্দর সুন্দরী ইন্দ্র চন্দনা বন্দনা ধন্দ মৃন্ময় তন্ময় অন্তর অন্তরা সন্ধ্যা বন্ধু রঞ্জিত রঞ্জন মঞ্জু মঞ্জুরা পঞ্চানন অশ্বিনী বিশ্বজিৎ শ্রাবণী স্বাধীন স্বাতী সূর্য কার্তিক ধর্ম কর্মকার নির্মল উর্মিলা দুর্গা পার্থ অর্জুন সর্দার মির্জা ইসমাইল আসমা").split(/\s+/);

    function unknownCount(s) {
      var m = String(s || "").match(UNK_ALL_RE);
      return m ? m.length : 0;
    }

    var GLYPH_FIELDS = ["name", "father", "mother", "occ", "addr"];
    var GLYPH_INFO_FIELDS = ["district", "upazila", "union", "post", "area"];

    function replaceGlyphAll(ch, val, voters, info) {
      var n = 0;
      function fix(str) {
        if (!str || str.indexOf(ch) === -1) return str;
        n += str.split(ch).length - 1;
        return polishBengaliText(str.split(ch).join(val));
      }
      (voters || []).forEach(function (v) {
        GLYPH_FIELDS.forEach(function (f) { v[f] = fix(v[f]); });
      });
      if (info) GLYPH_INFO_FIELDS.forEach(function (f) { if (info[f]) info[f] = fix(info[f]); });
      return n;
    }

    // পুরো তালিকা + শব্দভান্ডার মিলিয়ে অজানা গ্লিফের মান স্বয়ংক্রিয়ভাবে বের করা
    function autoResolveUnknown(voters, info, extraText) {
      var texts = [];
      voters.forEach(function (v) { GLYPH_FIELDS.forEach(function (f) { if (v[f]) texts.push(v[f]); }); });
      GLYPH_INFO_FIELDS.forEach(function (f) { if (info[f]) texts.push(info[f]); });
      if (extraText) texts.push(extraText);

      var dict = Object.create(null);
      BUILTIN_WORDS.forEach(function (w) { if (w) dict[w] = 1; });
      var unk = Object.create(null);
      texts.forEach(function (t) {
        String(t).split(/[\s,।;:()\-\/\.]+/).forEach(function (w) {
          if (!w || !/[\u0980-\u09FF]/.test(w)) return;
          if (UNK_ONE_RE.test(w)) unk[w] = (unk[w] || 0) + 1;
          else if (w.length >= 3) dict[w] = 1;
        });
      });
      var uw = Object.keys(unk);
      if (!uw.length) return [];
      var dictArr = Object.keys(dict);
      var votes = {};

      uw.slice(0, 600).forEach(function (w) {
        var m = w.match(UNK_ALL_RE);
        if (!m || m.length !== 1) return;
        var ch = m[0];
        if (extraGlyph(ch)) return;
        var idx = w.indexOf(ch), P = w.slice(0, idx), S2 = w.slice(idx + 1);
        if (P.length + S2.length < 2) return;
        var minL = P.length + S2.length + 2, maxL = P.length + S2.length + 10;
        for (var i = 0; i < dictArr.length; i++) {
          var d = dictArr[i];
          if (d.length < minL || d.length > maxL) continue;
          if (d.lastIndexOf(P, 0) !== 0 || d.slice(d.length - S2.length) !== S2) continue;
          var mid = d.slice(P.length, d.length - S2.length);
          if (!AUTO_CLUSTER_RE.test(mid)) continue;
          if (!votes[ch]) votes[ch] = {};
          votes[ch][mid] = (votes[ch][mid] || 0) + unk[w];
        }
      });

      var found = [];
      Object.keys(votes).forEach(function (ch) {
        var arr = Object.keys(votes[ch]).map(function (k) { return { v: k, n: votes[ch][k] }; })
          .sort(function (a, b) { return b.n - a.n; });
        var best = arr[0], second = arr[1] ? arr[1].n : 0;
        if (best && best.n >= 2 * second) {
          sessionLearned[ch] = best.v;
          found.push({ ch: ch, val: best.v, n: replaceGlyphAll(ch, best.v, voters, info) });
        }
      });
      return found;
    }

    // টেবিলে ব্যবহারকারী একটি শব্দ ঠিক করলে তুলনা করে গ্লিফের মান শিখে নেয়
    function learnFromEdit(oldStr, newStr) {
      oldStr = String(oldStr || ""); newStr = String(newStr || "").normalize("NFC");
      if (!UNK_ONE_RE.test(oldStr) || !newStr) return null;
      var p = 0;
      while (p < oldStr.length && p < newStr.length && oldStr.charAt(p) === newStr.charAt(p)) p++;
      var s2 = 0;
      while (s2 < oldStr.length - p && s2 < newStr.length - p &&
             oldStr.charAt(oldStr.length - 1 - s2) === newStr.charAt(newStr.length - 1 - s2)) s2++;
      var om = oldStr.slice(p, oldStr.length - s2), nm = newStr.slice(p, newStr.length - s2);
      if (om.length !== 1 || !UNK_ONE_RE.test(om) || !USER_VAL_RE.test(nm)) return null;
      learnedGlyphs[om] = nm;
      delete sessionLearned[om];
      try { localStorage.setItem(GLYPH_LS_KEY, JSON.stringify(learnedGlyphs)); } catch (e) {}
      return { ch: om, val: nm };
    }

    function countUnknownVoters(voters) {
      var n = 0;
      (voters || []).forEach(function (v) {
        if (GLYPH_FIELDS.some(function (f) { return UNK_ONE_RE.test(v[f] || ""); })) n++;
      });
      return n;
    }

    var HYBRID_DETECT_RE = /[ÏÐÎËƣƤƀƁƂƃƄƅƆſŇĺ×ØĢĤĥĦħĨĩİįĴļĽłńŅŋŏŐŌŒŔŘřśŝŞšŢŨũŪūŬŮůűųŴŽžƏƎĀăēĔėęĚěĐŮĳîŌÔèêìúÖÝŅÿåÙµμ\u008C]|িপতা|িঠকানা|Ïভাটার|বাংলােদশ|(?:^|[\s:ঃ,.])([িেৈ])[ক-হড়ঢ়য়]/;
    var SUTONNY_DETECT_RE = /(?:fvUvi|wcZv|wVKvbv|Rb¥|‡fvUvi|†fvUvi|bvg\s*:|gš¿Yvjq|wbe©vPb)/;

    function bn2n(t) {
      return parseInt(String(t || "").replace(/[০-৯]/g, function (c) {
        return c.charCodeAt(0) - 2534;
      }), 10) || 0;
    }

    function n2bn(t) {
      return String(t == null ? "" : t).replace(/\d/g, function (d) {
        return String.fromCharCode(+d + 2534);
      });
    }

    // শক্তিশালী হাইব্রিড চিহ্ন (বিশেষ গ্লিফ বা নিশ্চিত ভিজ্যুয়াল-অর্ডার শব্দ)
    var HYB_STRONG_RE = /[ÏÐÎËƣƤƀƁƂƃƄƅƆſŇĺ×ØĢĤĥĦħĨĩİįĴļĽłńŅŋŏŐŌŒŔŘřśŝŞšŢŨũŪūŬŮůűųŴŽžƏƎĀăēĔėęĚěĐŮĳîŌÔèêìúÖÝŅÿåÙµμ\u008C]|িপতা|িঠকানা|Ïভাটার|েভাটার|বাংলােদশ/;
    // ি/ে/ৈ এর আগে ব্যঞ্জন না থাকলে সেটা ভিজ্যুয়াল-অর্ডার (ইউনিকোডে এমন হতে পারে না)
    var PREBASE_INVALID_RE = /(?:^|[^\u0995-\u09B9\u09DC\u09DD\u09DF\u09BC\u200C\u200D])[\u09BF\u09C7\u09C8]/g;
    var PREBASE_ALL_RE = /[\u09BF\u09C7\u09C8]/g;

    function countRe(re, s) {
      var m = String(s || "").match(re);
      return m ? m.length : 0;
    }

    function detectMode(sample) {
      if (!sample) return "unicode";
      if (SUTONNY_DETECT_RE.test(sample)) return "sutonny";
      if (HYB_STRONG_RE.test(sample)) return "hybrid";
      // একটি-দুটি ভুল অক্ষরের জন্য পুরো পাতা যেন উল্টে না যায় — অনুপাত দেখে সিদ্ধান্ত
      var inv = countRe(PREBASE_INVALID_RE, sample);
      var tot = countRe(PREBASE_ALL_RE, sample);
      if (inv >= 2 && inv >= tot * 0.12) return "hybrid";
      return "unicode";
    }

    function lineLooksVisual(line) {
      return HYB_STRONG_RE.test(line) || countRe(PREBASE_INVALID_RE, line) > 0;
    }

    function polishBengaliText(s) {
      if (!s) return "";
      return s
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00AD\uFEFF\uFFFD]/g, "")
        .normalize("NFC")
        .replace(UNK_ALL_RE, function (c) { return extraGlyph(c) || c; })
        .replace(/\u09CD{2,}/g, "\u09CD")
        .replace(/ত\u09CD\u200D/g, "ৎ")
        .replace(/র\u200C\u09CDয/g, "র\u200D\u09CDয")
        .replace(/([\u09BE-\u09C4\u09C7\u09C8\u09CB\u09CC\u0981-\u0983])\1+/g, "$1")
        .replace(/য\u09BC/g, "য়")
        .replace(/ড\u09BC/g, "ড়")
        .replace(/ঢ\u09BC/g, "ঢ়")
        .replace(/অা/g, "আ")
        .replace(/র\u25CC্যা/g, "র\u200D্যা")
        .replace(/রে\u25CC/g, "র\u200D্যে")
        .replace(/\u25CC্([ক-হ])/g, "$1")
        .replace(/\u25CC/g, "")
        .replace(/ে\s*া/g, "ো")
        .replace(/ে\s*ৗ/g, "ৌ")
        .replace(/ঁ([ািীুূৃেৈোৌ])/g, "$1ঁ")
        .replace(/\s+([ািীুূৃেৈোৌংঃঁ্])/g, "$1")
        .replace(/([ক-হড়ঢ়য়])\s+্\s*([ক-হড়ঢ়য়])/g, "$1্$2")
        .replace(/র্\s+([ক-হড়ঢ়য়])/g, "র্$1")
        .replace(/([ক-হড়ঢ়য়])\s+(্য|্র)/g, "$1$2")
        .replace(/\s+([,।;:])/g, "$1")
        .replace(/\s+/g, " ")
        .trim();
    }

    function reorderVisualBangla(s) {
      s = s.replace(/য\u09BC/g, "য়").replace(/ড\u09BC/g, "ড়").replace(/ঢ\u09BC/g, "ঢ়").replace(/অা/g, "আ");
      s = s.replace(new RegExp("([িেৈ])\\s+([ক-হড়ঢ়য়ৎ" + UNK_CLASS + "])", "g"), "$1$2");
      s = s.replace(/\s+([\uE001াীুূৃৗংঃঁ্]|্য)/g, "$1");
      s = s.replace(/ঁ([ািীুূৃেৈোৌ])/g, "$1ঁ");

      var cluster = "([ক-হড়ঢ়য়ৎ" + UNK_CLASS + "]\u09BC?(?:[\u200C\u200D]?্[\u200C\u200D]?[ক-হড়ঢ়য়ৎ" + UNK_CLASS + "]\u09BC?)*)";
      s = s.replace(new RegExp("([িেৈ])" + cluster, "g"), "$2$1");
      s = s.replace(/ে\s*া/g, "ো").replace(/ে\s*ৗ/g, "ৌ");

      var rephRe = new RegExp("([ক-হড়ঢ়য়" + UNK_CLASS + "]\u09BC?(?:[\u200C\u200D]?্[\u200C\u200D]?[ক-হড়ঢ়য়" + UNK_CLASS + "]\u09BC?)*[িীুূৃেৈোৌা]?)\uE001", "g");
      s = s.replace(rephRe, "র্$1").replace(/\uE001/g, "র্");

      return polishBengaliText(s);
    }

    function decodeHybrid(raw) {
      if (!raw) return "";
      var s = raw.normalize("NFC").replace(/[\u0083\u008A\u008E\u009A\u009C\u009E\u009F]/g, function (c) { return CP1252_FIX[c] || c; });

      s = s.replace(/[\u0152\u008C](?=[ýû])/g, "");
      s = s.replace(/[\u0152\u008C]([জচছঝ])/g, "ঞ্$1");
      s = s.replace(/[\u0152\u008C]([কখগঘ])/g, "ঙ্$1");
      s = s.replace(/[\u0152\u008C]/g, "ন্");

      s = s.replace(/Ş(?=[Ëাীে]|েকাড)/g, "স্ট");
      s = s.replace(/(ই|মা|Ïপা)Ş/g, "$1স্ট");
      s = s.replace(/Ş/g, "ষ্ট");

      s = s.replace(/Ţ(?=Ë)/g, "স্ট");
      s = s.replace(/Ţ/g, "স্ট্র");

      s = s.replace(/র\u25CC্যা/g, "র\u200D্যা").replace(/রে\u25CC/g, "র\u200D্যে");
      s = s.replace(/\u25CC্([ক-হ])/g, "$1").replace(/\u25CC/g, "");

      var out = "";
      for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i);
        out += lookupHybridGlyph(ch);
      }
      return reorderVisualBangla(out);
    }

    function decodeBijoyAnsi(raw) {
      if (!raw) return "";
      var s = raw.replace(/GZ‡/g, "G‡Z").replace(/‡ga¨/g, "g‡a¨").replace(/P&P/g, "”P");
      var out = "";
      var i = 0;
      while (i < s.length) {
        var matched = false;
        for (var k = 0; k < BIJOY_SORTED_KEYS.length; k++) {
          var key = BIJOY_SORTED_KEYS[k];
          if (s.substring(i, i + key.length) === key) {
            out += BIJOY_ANSI_MAP[key];
            i += key.length;
            matched = true;
            break;
          }
        }
        if (!matched) {
          out += s.charAt(i);
          i++;
        }
      }
      return reorderVisualBangla(out);
    }

    function decode(text, mode) {
      if (!text) return "";
      var m = mode || detectMode(text);
      if (m === "sutonny") return decodeBijoyAnsi(text);
      if (m === "hybrid") return decodeHybrid(text);
      return polishBengaliText(text);
    }

    function assembleLines(items, mode) {
      if (!items || !items.length) return [];
      // কঠোর (transitive) সর্টিং — লাইন যেন একে অপরের সাথে মিশে না যায়
      var sorted = items.slice().sort(function (a, b) {
        if (b.y !== a.y) return b.y - a.y;
        return a.x - b.x;
      });

      var rows = [];
      var cur = [];
      var curY = null;
      for (var i = 0; i < sorted.length; i++) {
        var it = sorted[i];
        if (curY === null || Math.abs(it.y - curY) <= 4.2) {
          cur.push(it);
          if (curY === null) curY = it.y;
        } else {
          rows.push(cur);
          cur = [it];
          curY = it.y;
        }
      }
      if (cur.length) rows.push(cur);

      var lines = [];
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r].sort(function (a, b) { return a.x - b.x; });
        var lineStr = "";
        var prev = null;
        var pendingSpace = false;

        for (var j = 0; j < row.length; j++) {
          var it = row[j];
          if (!it.s) continue;
          if (!it.s.trim()) { pendingSpace = true; continue; }

          var leadSp = /^\s/.test(it.s);
          var trailSp = /\s$/.test(it.s);
          var trimmed = it.s.trim();

          if (!prev) {
            lineStr = trimmed;
          } else {
            var gap = it.x - (prev.x + (prev.w || 0));
            var fs = Math.max(it.fs || 9, prev.fs || 9, 7);
            var prevJoin = /[ÏÐিেৈŒ\u008C্]$/.test(prev.trimmed);
            var curJoin = /^[ÎËাীুূৃৗংঃঁ্]/.test(trimmed);

            if ((prevJoin || curJoin) && gap < fs * 0.75) {
              lineStr += trimmed;
            } else if (pendingSpace || prev.trailSp || leadSp || (prev.w > 0 && gap > Math.max(1.85, fs * 0.22))) {
              lineStr += " " + trimmed;
            } else {
              lineStr += trimmed;
            }
          }
          prev = { x: it.x, w: it.w || 0, fs: it.fs || 9, trimmed: trimmed, trailSp: trailSp };
          pendingSpace = false;
        }

        if (lineStr.trim()) {
          var lineMode = mode;
          if (lineMode === "unicode") {
            if (SUTONNY_DETECT_RE.test(lineStr)) lineMode = "sutonny";
            else if (lineLooksVisual(lineStr)) lineMode = "hybrid";
          } else if (lineMode === "sutonny" && !/[A-Za-z`~_|\\]/.test(lineStr) && /[\u0980-\u09FF]/.test(lineStr)) {
            // বিজয় পাতার মধ্যে আগে থেকেই ইউনিকোড লাইন থাকলে সেটাকে আর উল্টাবে না
            lineMode = lineLooksVisual(lineStr) ? "hybrid" : "unicode";
          }
          var dec = decode(lineStr, lineMode);
          if (dec) lines.push(dec);
        }
      }
      return lines;
    }

    function extractHeaderMeta(lines, info) {
      var text = lines.join("\n");
      var m;
      if (!info.district && (m = /জেলা\s*[:ঃ]\s*([^\s\n]+(?:\s+[^\s\n]+)?)(?=\s+উপজেলা|\s+সিটি|\s+ইউনিয়ন|\n|$)/.exec(text))) {
        info.district = m[1].trim();
      }
      if (!info.upazila && (m = /উপজেলা(?:\/থানা)?\s*[:ঃ]?\s*([^\s\n]+?)(?=\s+সিটি|\s+ইউনিয়ন|\s+ডাকঘর|\n|$)/.exec(text))) {
        if (m[1] !== "সিটি" && m[1] !== ":") info.upazila = m[1].trim();
      }
      if (!info.union && (m = /ইউনিয়ন(?:\/ওয়ার্ড\/ক্যাঃ\s*বোঃ|\/পৌর\s*ওয়ার্ড\/[^\n:ঃ]*)?\s*[:ঃ]\s*([^\n]+?)(?=\s+ডাকঘর|\s+ভোটার|\s+পোস্ট|\n|$)/.exec(text))) {
        info.union = m[1].trim();
      }
      if (!info.ward) {
        if ((m = /ওয়ার্ড\s*নং[-\s]*([০-৯0-9]+)/.exec(text))) info.ward = n2bn(m[1]);
        else if ((m = /ওয়ার্ড\s*নম্বর[^:ঃ\n]*[:ঃ]?\s*([০-৯0-9]+)/.exec(text))) info.ward = n2bn(m[1]);
      }
      if (!info.post && (m = /ডাকঘর\s*[:ঃ]\s*([^\n]+?)(?=\s+পোস্টকোড|\s+ভোটার|\n|$)/.exec(text))) {
        info.post = m[1].trim();
      }
      if (!info.area && (m = /ভোটার\s*এলাকার\s*নাম\s*[:ঃ]\s*([^\n]+?)(?=\s+ভোটার\s*এলাকার|\n|$)/.exec(text))) {
        info.area = m[1].trim();
      }
      if (!info.areaNo && (m = /ভোটার\s*এলাকার\s*(?:নম্বর|কোড)\s*[:ঃ]?\s*([০-৯0-9]+)/.exec(text))) {
        info.areaNo = n2bn(m[1]);
      }
    }

    function normSearch(str) {
      if (!str) return "";
      return n2bn(String(str).normalize("NFC").toLowerCase())
        .replace(/য\u09BC/g, "য়").replace(/ড\u09BC/g, "ড়").replace(/ঢ\u09BC/g, "ঢ়").replace(/অা/g, "আ")
        .replace(/আক্তার|আখতার/g, "আকতার")
        .replace(/জ্যোৎস্না|জোৎস্না|জ্যোস্না|জোসনা/g, "জোসনা")
        .replace(/স্ট/g, "ষ্ট")
        .replace(/ঈ/g, "ই").replace(/ী/g, "ি")
        .replace(/ঊ/g, "উ").replace(/ূ/g, "ু")
        .replace(/[ণঞ]/g, "ন").replace(/ং/g, "ঙ")
        .replace(/[শষছ]/g, "স")
        .replace(/[ড়ঢ়]/g, "র")
        .replace(/য়/g, "য").replace(/ৎ/g, "ত")
        .replace(/[ঃঁ্\u200C\u200D]/g, "")
        .replace(/[,\.\-\/\\:;|()'"]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    function phoneticKey(str) {
      if (!str) return "";
      var s = n2bn(String(str).normalize("NFC").toLowerCase())
        .replace(/য\u09BC/g, "য়").replace(/ড\u09BC/g, "ড়").replace(/ঢ\u09BC/g, "ঢ়").replace(/অা/g, "আ")
        .replace(/আক্তার|আখতার|আকতার/g, "আকতর")
        .replace(/জ্যোৎস্না|জোৎস্না|জ্যোস্না|জোসনা/g, "জসন")
        .replace(/মোহাম্মদ|মুহাম্মদ|মহাম্মদ|মোহম্মদ/g, "মহমদ")
        .replace(/আহমেদ|আহমদ|আহম্মদ|আহাম্মদ|আহেম্মেদ|আহাম্মেদ/g, "আহমদ")
        .replace(/[শষছ]/g, "স")
        .replace(/[ণঞঙং]/g, "ন")
        .replace(/[ড়ঢ়]/g, "র")
        .replace(/খ/g, "ক")
        .replace(/[থৎ]/g, "ত")
        .replace(/ধ/g, "দ")
        .replace(/ভ/g, "ব")
        .replace(/ফ/g, "প")
        .replace(/ঘ/g, "গ")
        .replace(/ঝ/g, "জ")
        .replace(/ঠ/g, "ট")
        .replace(/ঢ/g, "ড")
        .replace(/ঈ/g, "ই").replace(/ঊ/g, "উ").replace(/ঐ/g, "এ").replace(/ঔ/g, "ও")
        .replace(/[ঃঁ্\u200C\u200D]/g, "")
        .replace(/[,\.\-\/\\:;|()'"]/g, " ");

      var words = s.split(/\s+/).filter(Boolean).map(function (w) {
        if (/[০-৯]/.test(w)) return w;
        var p = w.replace(/[ািীুূৃেৈোৌ]/g, "").replace(/য়/g, "");
        p = p.replace(/(.)\1+/g, "$1");
        return p || w;
      });
      return words.join(" ").trim();
    }

    var OPTIONAL_TITLES = {
      "মো": 1, "মোহামমদ": 1, "মুহামমদ": 1, "মোসা": 1, "মোসামমত": 1, "মোসামমদ": 1,
      "মৃত": 1, "মৃতা": 1, "হাজি": 1, "আলহাজ": 1, "আলহাজব": 1, "স্রি": 1, "স্রিমতি": 1, "জনাব": 1
    };

    function matchesQuery(v, rawQuery) {
      if (!rawQuery) return true;
      var hayRaw = [v.sl, v.name, v.vno, v.father, v.mother, v.occ, v.dob, v.addr].join(" ");
      var targetNorm = normSearch(hayRaw);
      var targetCompact = targetNorm.replace(/\s+/g, "");
      var targetPhon = phoneticKey(hayRaw);
      var targetPhonCompact = targetPhon.replace(/\s+/g, "");

      var normQ = normSearch(rawQuery);
      if (!normQ) return true;
      var tokens = normQ.split(" ").filter(Boolean);
      var compactQ = normQ.replace(/\s+/g, "");

      if (tokens.every(function (t) { return targetNorm.indexOf(t) > -1 || (t.length >= 3 && targetCompact.indexOf(t) > -1); })) {
        return true;
      }
      if (compactQ.length >= 3 && targetCompact.indexOf(compactQ) > -1) {
        return true;
      }

      var rawTokens = rawQuery.trim().split(/\s+/).filter(Boolean);
      var pToks = rawTokens.map(phoneticKey).filter(Boolean);
      if (pToks.length && pToks.every(function (pt) {
        if (/[০-৯]/.test(pt)) return targetNorm.indexOf(pt) > -1 || targetCompact.indexOf(pt) > -1;
        if (pt.length < 2) return targetNorm.indexOf(pt) > -1;
        return targetPhon.indexOf(pt) > -1 || (pt.length >= 3 && targetPhonCompact.indexOf(pt) > -1);
      })) {
        return true;
      }

      var phonCompactQ = phoneticKey(rawQuery).replace(/\s+/g, "");
      if (phonCompactQ.length >= 3 && !/[০-৯]/.test(phonCompactQ) && targetPhonCompact.indexOf(phonCompactQ) > -1) {
        return true;
      }

      if (tokens.length > 1) {
        var core = tokens.filter(function (t) { return !OPTIONAL_TITLES[t]; });
        if (core.length && core.length < tokens.length) {
          if (core.every(function (t) { return targetNorm.indexOf(t) > -1 || (t.length >= 3 && targetCompact.indexOf(t) > -1); })) {
            return true;
          }
        }
      }
      return false;
    }

    function parseVoterBlock(lines) {
      var cleanLines = lines.map(function (l) {
        return l.replace(/(?:[০-৯0-9]{1,3}\s*)?রেজিস্ট্র?েশন\s*অফিসার.*$/g, "").trim();
      }).filter(Boolean);
      if (!cleanLines.length) return null;

      var fullText = cleanLines.join("\n");
      var sm = /^([০-৯0-9]{1,5})\s*\./.exec(fullText);
      if (!sm) return null;

      var sl = n2bn(sm[1]);

      if (/মাইগ্রেট/.test(fullText) && !/ভোটার\s*নং/.test(fullText)) {
        return {
          sl: sl, name: "মাইগ্রেট হয়েছে", vno: "", father: "", mother: "",
          occ: "", dob: "", addr: ""
        };
      }

      var v = { sl: sl, name: "", vno: "", father: "", mother: "", occ: "", dob: "", addr: "" };
      var lastKey = "";

      for (var i = 0; i < cleanLines.length; i++) {
        var line = cleanLines[i];
        var m;
        if ((m = /^[০-৯0-9]{1,5}\s*\.\s*(?:নাম\s*[:ঃ]\s*)?(.*)$/.exec(line))) {
          v.name = polishBengaliText(m[1]);
          lastKey = "name";
        } else if ((m = /^নাম\s*[:ঃ]\s*(.*)$/.exec(line))) {
          v.name = polishBengaliText(m[1]);
          lastKey = "name";
        } else if ((m = /^ভোটার\s*নং\s*[:ঃ]?\s*(.*)$/.exec(line))) {
          v.vno = n2bn(m[1].replace(/\s+/g, ""));
          lastKey = "vno";
        } else if ((m = /^(?:পিতা\s*\/\s*স্বামী|স্বামী\s*\/\s*পিতা|স্বামী|পিতা)\s*[:ঃ]\s*(.*)$/.exec(line))) {
          v.father = polishBengaliText(m[1]);
          lastKey = "father";
        } else if ((m = /^মাতা\s*[:ঃ]\s*(.*)$/.exec(line))) {
          v.mother = polishBengaliText(m[1]);
          lastKey = "mother";
        } else if ((m = /^পেশা\s*[:ঃ]\s*(.*?)\s*,?\s*জন্ম\s*তারিখ\s*[:ঃ]?\s*(.*)$/.exec(line))) {
          v.occ = polishBengaliText(m[1].replace(/,\s*$/, ""));
          v.dob = n2bn(m[2].replace(/\s+/g, ""));
          lastKey = "dob";
        } else if ((m = /^পেশা\s*[:ঃ]\s*(.*)$/.exec(line))) {
          v.occ = polishBengaliText(m[1]);
          lastKey = "occ";
        } else if ((m = /^জন্ম\s*তারিখ\s*[:ঃ]?\s*(.*)$/.exec(line))) {
          v.dob = n2bn(m[1].replace(/\s+/g, ""));
          lastKey = "dob";
        } else if ((m = /^ঠিকানা\s*[:ঃ]\s*(.*)$/.exec(line))) {
          v.addr = polishBengaliText(m[1]);
          lastKey = "addr";
        } else if (lastKey && lastKey !== "vno" && lastKey !== "dob") {
          v[lastKey] = polishBengaliText((v[lastKey] ? v[lastKey] + " " : "") + line);
        }
      }

      var flat = cleanLines.join(" \n ");
      var m2;
      if (!v.name && (m2 = /নাম\s*[:ঃ]\s*([^\n]+?)(?=\s*\n|\s*ভোটার\s*নং|$)/.exec(flat))) {
        v.name = polishBengaliText(m2[1]);
      }
      if (!v.vno && (m2 = /ভোটার\s*নং\s*[:ঃ]?\s*([০-৯0-9]+)/.exec(fullText))) {
        v.vno = n2bn(m2[1]);
      }
      if (!v.father && (m2 = /(?:পিতা\s*\/\s*স্বামী|স্বামী\s*\/\s*পিতা|স্বামী|পিতা)\s*[:ঃ]\s*([^\n]+?)(?=\s*\n|\s*মাতা\s*[:ঃ]|$)/.exec(flat))) {
        v.father = polishBengaliText(m2[1]);
      }
      if (!v.mother && (m2 = /মাতা\s*[:ঃ]\s*([^\n]+?)(?=\s*\n|\s*পেশা\s*[:ঃ]|$)/.exec(flat))) {
        v.mother = polishBengaliText(m2[1]);
      }
      if (!v.dob && (m2 = /জন্ম\s*তারিখ\s*[:ঃ]?\s*([০-৯0-9\/\-\.]+)/.exec(fullText))) {
        v.dob = n2bn(m2[1]);
      }
      if (!v.addr) {
        var addrIdx = fullText.search(/ঠিকানা\s*[:ঃ]/);
        if (addrIdx !== -1) {
          v.addr = polishBengaliText(fullText.slice(addrIdx).replace(/^ঠিকানা\s*[:ঃ]\s*/, "").replace(/\n+/g, " "));
        }
      }

      v.addr = v.addr
        .replace(/^(?:[.,।:\-\s]+)/, "")
        .replace(/\s+,/g, ",")
        .replace(/,\s*,+/g, ",")
        .trim();

      if (!v.name && !v.vno) return null;
      return v;
    }

    function parse(pages) {
      var info = {};
      var coverText = "";
      var allVoters = [];

      for (var p = 0; p < pages.length; p++) {
        var items = (pages[p] || []).filter(function (it) {
          if (!it || !it.s) return false;
          if (Math.abs(it.r1 || 0) > 0.45 || Math.abs(it.r2 || 0) > 0.45) return false;
          return true;
        });
        if (!items.length) continue;

        var sample = items.map(function (it) { return it.s; }).join(" ");
        var mode = detectMode(sample);

        var cleanItems = items.filter(function (it) {
          var txt = it.s.trim();
          if (!txt) return true;
          var dec = decode(txt, mode);
          if (p > 0 && /^চূড়ান্ত\s*ভোটার\s*তালিকা$/.test(dec)) return false;
          return true;
        });

        var serialItems = [];
        var vnoItems = [];
        var labelItems = [];

        for (var i = 0; i < cleanItems.length; i++) {
          var it = cleanItems[i];
          var raw = it.s.trim();
          if (!raw) continue;
          if (/^[০-৯0-9]{1,5}\./.test(raw)) serialItems.push(it);
          var dec = decode(raw, mode);
          if (/ভোটার\s*নং/.test(dec)) vnoItems.push(it);
          if (/^(?:ভোটার\s*নং|(?:পিতা\s*\/\s*স্বামী|স্বামী\s*\/\s*পিতা|স্বামী|পিতা)\s*[:ঃ]|মাতা\s*[:ঃ]|ঠিকানা\s*[:ঃ]|পেশা\s*[:ঃ])/.test(dec)) {
            labelItems.push(it);
          }
        }

        if (!vnoItems.length && serialItems.length < 2) {
          var cLines = assembleLines(cleanItems, mode);
          coverText += "\n" + cLines.join("\n");
          extractHeaderMeta(cLines, info);
          continue;
        }

        var maxGridY = 0;
        serialItems.forEach(function (it) { if (it.y > maxGridY) maxGridY = it.y; });
        vnoItems.forEach(function (it) { if (it.y + 26 > maxGridY) maxGridY = it.y + 26; });

        var headerItems = [];
        var gridItems = [];
        for (var k = 0; k < cleanItems.length; k++) {
          var gi = cleanItems[k];
          if (gi.y > maxGridY + 14) {
            headerItems.push(gi);
          } else {
            if (gi.y < 34) {
              var gd = decode(gi.s.trim(), mode);
              if (/^[০-৯0-9]{1,4}$/.test(gd) || /রেজিস্ট্র?েশন\s*অফিসার/.test(gd)) continue;
            }
            gridItems.push(gi);
          }
        }

        if (headerItems.length) {
          var hLines = assembleLines(headerItems, mode);
          extractHeaderMeta(hLines, info);
        }

        var anchors = labelItems.length >= 2 ? labelItems : serialItems;
        var xs = anchors.map(function (it) { return it.x; }).sort(function (a, b) { return a - b; });
        var clusters = [];
        xs.forEach(function (x) {
          var found = null;
          for (var c = 0; c < clusters.length; c++) {
            if (Math.abs(clusters[c].avg - x) < 42) { found = clusters[c]; break; }
          }
          if (found) {
            found.sum += x; found.cnt++; found.avg = found.sum / found.cnt;
          } else {
            clusters.push({ sum: x, cnt: 1, avg: x });
          }
        });
        var strong = clusters.filter(function (c) { return c.cnt >= 2; }).sort(function (a, b) { return a.avg - b.avg; });
        var colStarts = (strong.length ? strong : clusters.sort(function (a, b) { return a.avg - b.avg; })).map(function (c) { return c.avg; });
        if (!colStarts.length) colStarts = [0];

        var boundaries = [];
        for (var b = 1; b < colStarts.length; b++) boundaries.push(colStarts[b] - 12);

        var cols = [];
        for (var ci = 0; ci <= boundaries.length; ci++) cols.push([]);

        gridItems.forEach(function (it) {
          var idx = 0;
          for (var bi = 0; bi < boundaries.length; bi++) {
            if (it.x >= boundaries[bi]) idx = bi + 1;
          }
          cols[idx].push(it);
        });

        cols.forEach(function (colItems) {
          var lines = assembleLines(colItems, mode);
          var blocks = [];
          var curBlock = null;

          for (var li = 0; li < lines.length; li++) {
            var line = lines[li];
            if (/^[০-৯0-9]{1,4}$/.test(line) || /^(?:[০-৯0-9]{1,4}\s*)?রেজিস্ট্র?েশন\s*অফিসার/.test(line)) continue;
            if (/^[০-৯0-9]{1,5}\s*\./.test(line)) {
              if (curBlock) blocks.push(curBlock);
              curBlock = [line];
            } else if (curBlock) {
              curBlock.push(line);
            }
          }
          if (curBlock) blocks.push(curBlock);

          blocks.forEach(function (bl) {
            var v = parseVoterBlock(bl);
            if (v) allVoters.push(v);
          });
        });
      }

      var m;
      if (!info.area && (m = /ভোটার\s*এলাকা\s+([^\n]+)/.exec(coverText))) {
        var cand = m[1].replace(/^[:ঃ\s]+/, "").trim();
        if (cand && !/^নম্বর/.test(cand)) info.area = cand.split(/\s+সর্বমোট/)[0].trim();
      }
      if (!info.union && (m = /ক্যান্টনমেন্ট\s*বোর্ড\s*\n\s*([^\n]+)/.exec(coverText))) {
        info.union = m[1].trim();
      }
      if (!info.gender) {
        if (/\(\s*পুরুষ\s*\)/.test(coverText)) info.gender = "পুরুষ";
        else if (/\(\s*মহিলা\s*\)/.test(coverText)) info.gender = "মহিলা";
        else if (/\(\s*হিজড়া\s*\)/.test(coverText)) info.gender = "হিজড়া";
      }

      var glyphFixes = [];
      try { glyphFixes = autoResolveUnknown(allVoters, info, coverText); } catch (e) {}

      return { info: info, voters: allVoters, glyphFixes: glyphFixes };
    }

    return {
      decode: decode, parse: parse, n2bn: n2bn, bn2n: bn2n, matchesQuery: matchesQuery,
      learnFromEdit: learnFromEdit, applyGlyph: replaceGlyphAll, countUnknown: countUnknownVoters
    };
  })();

  // =========================================================================
  // মূল ভোটার স্লিপ টুল কন্ট্রোলার (অল-ইন-ওয়ান ফাইনাল ভার্সন)
  // =========================================================================
  (function () {
    var root = document.getElementById("vslip");
    if (!root) return;

    var n2bn = VSCore.n2bn;
    var DEFAULT_FSCALES = {
      name: 100, sym: 100, pos: 100, title: 100,
      date: 100, center: 100, slogan: 100, appeal: 100,
      area: 100, voter: 100, press: 60
    };
    var S = {
      voters: [], info: {}, view: [], pg: 0, PS: 25,
      img: { photo: "", symbol: "", poster: "" },
      tpl: "1", mode: "poster", pdfCancel: false, apiUnlocked: false,
      fscales: {
        name: 100, sym: 100, pos: 100, title: 100,
        date: 100, center: 100, slogan: 100, appeal: 100,
        area: 100, voter: 100, press: 60
      }
    };

    // বাংলা ওয়েব ফন্ট (সোলায়মান লিপি ডিফল্ট, কালপুরুষ, নিকষ, হিন্দ সিলিগুড়ি)
    var FONT_URLS = [
      "https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;600;700&display=swap",
      "https://fonts.maateen.me/solaiman-lipi/font.css",
      "https://fonts.maateen.me/kalpurush/font.css",
      "https://fonts.maateen.me/nikosh/font.css"
    ];
    var FONT_MAP = {
      "SolaimanLipi": "'SolaimanLipi', 'Noto Sans Bengali', sans-serif",
      "Kalpurush": "'Kalpurush', 'Noto Sans Bengali', serif",
      "Nikosh": "'Nikosh', 'Noto Sans Bengali', sans-serif",
      "Hind": "'Hind Siliguri', 'Noto Sans Bengali', 'SolaimanLipi', sans-serif"
    };
    var FONT_FAMILY_NAME = {
      "SolaimanLipi": "SolaimanLipi",
      "Kalpurush": "Kalpurush",
      "Nikosh": "Nikosh",
      "Hind": "Hind Siliguri"
    };

    // PDF কোয়ালিটি প্রিসেট (DPI, JPEG মান, প্রতি ফাইলে সর্বোচ্চ পাতা)
    var PDF_Q = {
      std:   { dpi: 200, jpg: 0.90, part: 300 },
      high:  { dpi: 300, jpg: 0.92, part: 150 },
      ultra: { dpi: 400, jpg: 0.93, part: 80 }
    };

    function isMobileEnv() {
      var ua = navigator.userAgent || "";
      return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua));
    }

    // মূল পেজে নির্বাচিত ফন্ট সম্পূর্ণ লোড হয়েছে কিনা নিশ্চিত করা
    function ensureFontsLoaded(fontKey) {
      var fts = document.fonts;
      if (!fts || !fts.load) return Promise.resolve();
      var fam = FONT_FAMILY_NAME[fontKey] || "SolaimanLipi";
      var jobs = [];
      ["400", "700"].forEach(function (w) {
        jobs.push(fts.load(w + ' 16px "' + fam + '"', "অআকখ").catch(function () {}));
        jobs.push(fts.load(w + ' 16px "Noto Sans Bengali"', "অআকখ").catch(function () {}));
      });
      var all = Promise.all(jobs).then(function () { return fts.ready; });
      return Promise.race([all, new Promise(function (r) { setTimeout(r, 3500); })]);
    }

    function waitImagesIn(docOrEl) {
      var imgs = docOrEl.images ? docOrEl.images : docOrEl.querySelectorAll("img");
      var seen = {};
      var jobs = [];
      for (var i = 0; i < imgs.length; i++) {
        var im = imgs[i];
        if (im.complete || seen[im.src]) continue;
        seen[im.src] = 1;
        jobs.push(new Promise(function (res) {
          im.addEventListener("load", res, { once: true });
          im.addEventListener("error", res, { once: true });
        }));
      }
      return Promise.all(jobs);
    }

    FONT_URLS.forEach(function (u) {
      try {
        if (!document.querySelector('link[href="' + u + '"]')) {
          var lk = document.createElement("link");
          lk.rel = "stylesheet";
          lk.href = u;
          document.head.appendChild(lk);
        }
      } catch (err) {}
    });

    var demoVoter = {
      sl: "০০১", vno: "১৯৯৯০০০০০০০০১", name: "ভোটারের নাম",
      father: "পিতার নাম", mother: "মাতার নাম", occ: "পেশা",
      dob: "০১/০১/১৯৯০", addr: "গ্রাম, ইউনিয়ন, উপজেলা, জেলা"
    };

    var pTimer = 0;
    var toastTimer = 0;

    function qs(sel, ctx) { return (ctx || root).querySelector(sel); }
    function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || root).querySelectorAll(sel)); }
    function esc(v) {
      return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }

    function showToast(msg) {
      var t = document.getElementById("vs-toast");
      if (!t) return;
      t.textContent = msg;
      t.style.display = "block";
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { t.style.display = "none"; }, 2800);
    }

    // =========================================================================
    // প্রতি ফিল্ডের ফন্ট সাইজ (+/-) আপডেট ও UI সিঙ্ক
    // =========================================================================
    function syncFsControlsUI() {
      qsa(".vs-fs-ctrl[data-fs]").forEach(function (ctrl) {
        var key = ctrl.getAttribute("data-fs");
        var val = S.fscales[key] || 100;
        var span = ctrl.querySelector(".vs-fs-val");
        if (span) span.textContent = n2bn(val) + "%";
      });
    }

    function changeFieldScale(key, delta) {
  var def = DEFAULT_FSCALES[key] || 100;
  if (!(key in S.fscales)) S.fscales[key] = def;
  var next = (delta === 0) ? def : (S.fscales[key] + delta);
  if (next < 40) next = 40;
  if (next > 180) next = 180;
  S.fscales[key] = next;
  syncFsControlsUI();
  schedulePreview();
}

    // =========================================================================
    // মোড সুইচার (কাস্টম পোস্টার ডিফল্ট বনাম সাধারণ স্লিপ)
    // =========================================================================
    function setSlipMode(mode) {
      S.mode = (mode === "standard") ? "standard" : "poster";
      var isPoster = (S.mode === "poster");

      qsa("#vs-mode-tabs .vs-mode-tab").forEach(function (btn) {
        btn.classList.toggle("on", btn.getAttribute("data-mode") === S.mode);
      });

      var posterSec = qs("#vs-poster-sec");
      if (posterSec) posterSec.style.display = isPoster ? "block" : "none";

      qsa(".vs-std-only").forEach(function (el) {
        el.style.display = isPoster ? "none" : "";
      });

      schedulePreview();
    }

    // =========================================================================
    // API Key ভেরিফিকেশন ও লক/আনলক লজিক (localStorage + Cookie + !important)
    // =========================================================================
    function getValidApiKeys() {
      return (typeof window.VS_VALID_API_KEYS !== "undefined" && window.VS_VALID_API_KEYS && window.VS_VALID_API_KEYS.length)
        ? window.VS_VALID_API_KEYS
        : [];
    }

    function getApiStorageName() {
      return (typeof window.VS_API_STORAGE_KEY === "string" && window.VS_API_STORAGE_KEY)
        ? window.VS_API_STORAGE_KEY
        : "vslip_lifetime_api_key_v1";
    }

    function setApiCookie(name, value) {
      try {
        var d = new Date();
        d.setTime(d.getTime() + (3650 * 24 * 60 * 60 * 1000));
        document.cookie = name + "=" + encodeURIComponent(value) + ";expires=" + d.toUTCString() + ";path=/;SameSite=Lax";
      } catch (e) {}
    }

    function getApiCookie(name) {
      try {
        var prefix = name + "=";
        var parts = document.cookie.split(";");
        for (var i = 0; i < parts.length; i++) {
          var c = parts[i].trim();
          if (c.indexOf(prefix) === 0) return decodeURIComponent(c.substring(prefix.length));
        }
      } catch (e) {}
      return "";
    }

    function cleanApiKeyStr(key) {
      return String(key || "").replace(/[\s\u200B-\u200D\uFEFF]/g, "").toUpperCase();
    }

    function isValidApiKey(key) {
      var cleaned = cleanApiKeyStr(key);
      if (!cleaned) return false;
      var keys = getValidApiKeys();
      for (var i = 0; i < keys.length; i++) {
        if (cleanApiKeyStr(keys[i]) === cleaned) return true;
      }
      return false;
    }

    function isApiUnlocked() {
      if (S.apiUnlocked) return true;
      var sName = getApiStorageName();
      try {
        var savedLS = localStorage.getItem(sName);
        if (isValidApiKey(savedLS)) {
          S.apiUnlocked = true;
          return true;
        }
      } catch (err) {}
      var savedCK = getApiCookie(sName);
      if (isValidApiKey(savedCK)) {
        S.apiUnlocked = true;
        return true;
      }
      return false;
    }

    function syncApiLockUI() {
      var unlocked = isApiUnlocked();
      var lockBox = document.getElementById("vs-api-lock");
      var badge = document.getElementById("vs-api-unlocked");
      var actions = document.getElementById("vs-actions");

      if (lockBox) {
        lockBox.hidden = unlocked;
        lockBox.style.setProperty("display", unlocked ? "none" : "block", "important");
      }
      if (badge) {
        badge.hidden = true;
        badge.style.setProperty("display", "none", "important");
      }
      if (actions) {
        actions.hidden = !unlocked;
        actions.style.setProperty("display", unlocked ? "flex" : "none", "important");
      }
    }

    function verifyUserApiKey() {
      var inp = document.getElementById("vs-api-input");
      var errEl = document.getElementById("vs-api-err");
      if (!inp) return;
      var val = cleanApiKeyStr(inp.value);
      if (!val) {
        if (errEl) {
          errEl.textContent = "অনুগ্রহ করে আপনার API Key লিখুন বা পেস্ট করুন।";
          errEl.style.display = "block";
        }
        return;
      }
      if (isValidApiKey(val)) {
        var sName = getApiStorageName();
        S.apiUnlocked = true;
        try { localStorage.setItem(sName, val); } catch (err) {}
        setApiCookie(sName, val);
        if (errEl) errEl.style.display = "none";
        syncApiLockUI();
        showToast("✔ অভিনন্দন! লাইফটাইম API Key অ্যাক্টিভেট হয়েছে।");
      } else {
        if (errEl) {
          errEl.textContent = "✖ ভুল API Key! অনুগ্রহ করে সঠিক API Key দিন অথবা ২০০ টাকায় নতুন API Key সংগ্রহ করুন।";
          errEl.style.display = "block";
        }
        showToast("ভুল API Key! সঠিক কী দিন।");
      }
    }

    function getCfg() {
      var c = {};
      qsa("[data-k]").forEach(function (el) {
        c[el.getAttribute("data-k")] = el.type === "checkbox" ? el.checked : el.value;
      });
      c.tpl = S.tpl;
      c.mode = S.mode;
      c.fscales = {};
      for (var k in DEFAULT_FSCALES) {
        c.fscales[k] = S.fscales[k] || 100;
      }
      return c;
    }

    function imgTag(src) { return src ? '<img alt="" src="' + src + '">' : ""; }

    function buildFsVars(fsObj) {
      var f = fsObj || DEFAULT_FSCALES;
      return "--fs-title:" + ((f.title || 100) / 100) +
        ";--fs-name:" + ((f.name || 100) / 100) +
        ";--fs-pos:" + ((f.pos || 100) / 100) +
        ";--fs-sym:" + ((f.sym || 100) / 100) +
        ";--fs-slogan:" + ((f.slogan || 100) / 100) +
        ";--fs-voter:" + ((f.voter || 100) / 100) +
        ";--fs-area:" + ((f.area || 100) / 100) +
        ";--fs-center:" + ((f.center || 100) / 100) +
        ";--fs-date:" + ((f.date || 100) / 100) +
        ";--fs-appeal:" + ((f.appeal || 100) / 100) +
        ";--fs-press:" + ((f.press || 100) / 100);
    }

    function renderSlip(v, c, isPrev) {
      var pp = parseInt(c.perPage, 10) || 8;
      var basePt = (pp === 4) ? 10.8 : (pp === 6 ? 9.6 : 8.6);
      var ff = FONT_MAP[c.font] || FONT_MAP["SolaimanLipi"];
      var fsVars = buildFsVars(c.fscales);
      var dt = c.date ? "ভোটের তারিখ: " + c.date : "";
      var ct = c.center ? "ভোটকেন্দ্র: " + c.center : "";
      var prHtml = c.press ? '<div class="pr"><span class="fit">' + esc(c.press) + "</span></div>" : "";

      var rows = [];
      function addRow(lbl, val, cls) {
        if (val) rows.push('<div class="vr' + (cls ? " " + cls : "") + '"><b>' + lbl + '</b><span class="fit">' + esc(val) + "</span></div>");
      }
      var hasSl = c.s_sl && v.sl;
      var hasVno = c.s_vno && v.vno;
      if (hasSl && hasVno) {
        rows.push('<div class="vr"><b class="a">ক্র. নং: ' + esc(v.sl) + '</b><b class="a">|</b><b>ভোটার নং:</b><span class="fit">' + esc(v.vno) + "</span></div>");
      } else if (hasSl) addRow("ক্রমিক নং:", v.sl);
      else if (hasVno) addRow("ভোটার নং:", v.vno);

      if (c.s_name) addRow("নাম:", v.name, "nm");
      // পুরুষ-মহিলা সবার ক্ষেত্রে শুধু "পিতা" (স্বামী দেখাবে না)
      if (c.s_father) addRow("পিতা:", v.father);
      if (c.s_mother) addRow("মাতা:", v.mother);

      var extra = [];
      if (c.s_occ && v.occ) extra.push("পেশা: " + v.occ);
      if (c.s_dob && v.dob) extra.push("জন্ম তারিখ: " + v.dob);
      if (extra.length) rows.push('<div class="vr"><span class="fit">' + esc(extra.join("   |   ")) + "</span></div>");

      if (c.s_addr) addRow("ঠিকানা:", v.addr);
      if (c.s_area && c.area) addRow("ভোটার এলাকা:", c.area, "vr-area");

      var computedFontSize = basePt.toFixed(2) + "pt";

      // ফুটার লাইন: উপরের লাইনে ভোটের তারিখ, তার নিচের লাইনে ভোটকেন্দ্র
      var ftHtml = "";
      if (dt) ftHtml += '<div class="fd"><span class="fit">' + esc(dt) + "</span></div>";
      if (ct) ftHtml += '<div class="fc"><span class="fit">' + esc(ct) + "</span></div>";

      // Custom Poster Mode Render
      if (c.mode === "poster") {
        var pFit = c.pfit || "fill";
        var pHeight = Math.max(26, Math.min(64, parseInt(c.ph, 10) || 46));
        var pImg = S.img.poster
          ? '<img alt="" src="' + S.img.poster + '" style="object-fit:' + esc(pFit) + '">'
          : (isPrev ? '<div class="vs-p-empty">কাস্টম পোস্টার আপলোড করুন<small>২নং ধাপ থেকে পোস্টার যুক্ত করুন</small></div>' : "");
        var posterFt = ftHtml + prHtml;
        return '<div class="vs-slip vs-tp" style="--ac:' + esc(c.color) + ";" + fsVars + ";font-family:" + ff + ";font-size:" + computedFontSize + '">' +
          '<div class="pbox" style="height:' + pHeight + '%">' + pImg + '</div>' +
          '<div class="vb fitbox">' + rows.join("") + '</div>' +
          (posterFt ? '<div class="ft">' + posterFt + "</div>" : "") +
        "</div>";
      }

      // Standard Mode Render (4 Templates)
      if (c.appeal) ftHtml += '<div class="ap"><span class="fit">' + esc(c.appeal) + "</span></div>";
      if (prHtml) ftHtml += prHtml;

      var cn = c.name ? esc(c.name) : (isPrev ? '<span style="color:#aaa">প্রার্থীর নাম</span>' : "");
      var o = c.sym ? c.sym + " মার্কায় ভোট দিন" : (isPrev ? "… মার্কায় ভোট দিন" : "");
      var ph = S.img.photo ? imgTag(S.img.photo) : (isPrev ? "<i>প্রার্থীর<br>ছবি</i>" : "");
      var sy = S.img.symbol ? imgTag(S.img.symbol) : (isPrev ? "<i>মার্কার<br>ছবি</i>" : "");

      return '<div class="vs-slip vs-t' + c.tpl + '" style="--ac:' + esc(c.color) + ";--ac2:" + esc(c.color2) + ";" + fsVars + ";font-family:" + ff + ";font-size:" + computedFontSize + '">' +
        '<div class="hd"><span class="fit">' + esc(c.title) + '</span></div>' +
        '<div class="cand"><div class="ph">' + ph + '</div><div class="mid"><div class="cn fit">' + cn + '</div><div class="cp fit">' + esc(c.pos) + '</div><div class="vt fit">' + esc(o) + '</div><div class="sl fitbox">' + esc(c.slogan) + '</div></div><div class="sy">' + sy + '</div></div>' +
        '<div class="vb fitbox">' + rows.join("") + '</div>' +
        '<div class="ft">' + ftHtml + "</div></div>";
    }

    function renderSinglePageHtml(pageVoters, c, isPrev) {
      var pp = parseInt(c.perPage, 10) || 8;
      var m = Math.max(0, Math.min(12, parseFloat(c.margin) || 0));
      var sc = Math.min((210 - 2 * m) / 210, (297 - 2 * m) / 297);
      var cells = "";
      for (var j = 0; j < pageVoters.length; j++) {
        cells += '<div class="vs-cell">' + renderSlip(pageVoters[j], c, isPrev) + "</div>";
      }
      return '<div class="vs-page p' + pp + (c.cut ? " cut" : "") + '" style="--m:' + m + "mm;--s:" + sc + '"><div class="vs-pin">' + cells + "</div></div>";
    }

    function renderPages(list, c, isPrev) {
      var pp = parseInt(c.perPage, 10) || 8;
      var pages = [];
      for (var i = 0; i < list.length; i += pp) {
        pages.push(renderSinglePageHtml(list.slice(i, i + pp), c, isPrev));
      }
      return pages.join("");
    }

    function makeDemoList(pp) {
      var arr = [];
      for (var i = 0; i < pp; i++) arr.push(demoVoter);
      return arr;
    }

    // Super-Fast 2-Pass Batch Read/Write Text Fit (Zero Layout Thrashing + Preserves +/- Sizing)
    function fitAll(scopeEl, viewWin) {
      var win = viewWin || (scopeEl.ownerDocument ? scopeEl.ownerDocument.defaultView : window) || window;
      var fits = scopeEl.querySelectorAll(".vs-slip .fit");
      var i, el, cw, sw, curPx, scale;

      for (i = 0; i < fits.length; i++) {
        el = fits[i];
        if (el.style.whiteSpace !== "nowrap") el.style.whiteSpace = "nowrap";
        if (el.style.fontSize) el.style.fontSize = "";
      }

      var fitQueue = [];
      for (i = 0; i < fits.length; i++) {
        el = fits[i];
        cw = el.clientWidth;
        sw = el.scrollWidth;
        if (cw && sw > cw + 1) {
          curPx = parseFloat(win.getComputedStyle(el).fontSize) || 12;
          scale = (cw / sw) * 0.98;
          fitQueue.push({ el: el, px: curPx, scale: scale });
        }
      }

      for (i = 0; i < fitQueue.length; i++) {
        var fq = fitQueue[i];
        if (fq.scale >= 0.52) {
          fq.el.style.fontSize = (fq.px * fq.scale).toFixed(1) + "px";
        } else {
          fq.el.style.whiteSpace = "normal";
          fq.el.style.fontSize = (fq.px * 0.72).toFixed(1) + "px";
        }
      }

      var boxes = scopeEl.querySelectorAll(".vs-slip .fitbox");
      for (i = 0; i < boxes.length; i++) {
        if (boxes[i].style.fontSize) boxes[i].style.fontSize = "";
      }

      var boxQueue = [];
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var ch = b.clientHeight;
        var sh = b.scrollHeight;
        if (ch && sh > ch + 1) {
          var cur = parseFloat(win.getComputedStyle(b).fontSize) || 11;
          var est = Math.max(cur * 0.55, cur * Math.sqrt(ch / sh) * 0.96);
          boxQueue.push({ b: b, ch: ch, cur: cur, est: est });
        }
      }

      for (i = 0; i < boxQueue.length; i++) {
        boxQueue[i].b.style.fontSize = boxQueue[i].est.toFixed(1) + "px";
      }

      var tighten = [];
      for (i = 0; i < boxQueue.length; i++) {
        var bq = boxQueue[i];
        if (bq.b.scrollHeight > bq.ch + 1 && bq.est > bq.cur * 0.52) {
          tighten.push(bq);
        }
      }
      for (i = 0; i < tighten.length; i++) {
        tighten[i].b.style.fontSize = (tighten[i].est * 0.92).toFixed(1) + "px";
      }
    }

    function selectedVoters() {
      return S.voters.filter(function (v) { return v.sel; });
    }

    // Centered Full-Width Responsive Preview Scaling
    function scalePreview() {
      var box = qs("#vs-prev-box");
      var wrap = qs("#vs-scale-wrap");
      var sc = qs("#vs-scale");
      if (!box || !wrap || !sc || box.clientWidth <= 20) return;
      var pad = window.innerWidth <= 640 ? 16 : 28;
      var availW = box.clientWidth - pad;
      var baseW = sc.offsetWidth || 793.7;
      var r = Math.min(1.16, availW / baseW);
      sc.style.transform = "scale(" + r + ")";
      wrap.style.width = Math.round(baseW * r) + "px";
      wrap.style.height = Math.round(sc.offsetHeight * r) + "px";
    }

    function refreshPreviewLayout() {
      fitAll(qs("#vs-scale"), window);
      scalePreview();
    }

    function schedulePreview() {
      clearTimeout(pTimer);
      pTimer = setTimeout(function () {
        var c = getCfg();
        var pp = parseInt(c.perPage, 10) || 8;
        qsa("#vs-poster-guide .vs-pg-item").forEach(function (el) {
          el.classList.toggle("on", el.getAttribute("data-pg") === String(pp));
        });
        var maxPrev = pp;
        var sel = selectedVoters();
        var isEmpty = !S.voters.length;
        var list = isEmpty ? makeDemoList(pp) : sel.slice(0, maxPrev);
        qs("#vs-scale").innerHTML = renderPages(list, c, true);

        refreshPreviewLayout();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshPreviewLayout);

        var cnt = sel.length;
        var pgs = Math.ceil(cnt / pp);
        qs("#vs-pcount").textContent = isEmpty ? "(নমুনা — প্রতি পাতায় " + n2bn(pp) + "টি স্লিপ)" : "(" + n2bn(cnt) + " টি স্লিপ, " + n2bn(pgs) + " পাতা)";
        qs("#vs-pnote").textContent = isEmpty
          ? "এটি নমুনা প্রিভিউ (প্রতি পাতায় " + n2bn(pp) + "টি স্লিপ)। ওপরে PDF আপলোড করলে আসল ভোটারদের স্লিপ দেখাবে।"
          : (cnt > maxPrev ? "প্রিভিউতে প্রথম ১ পাতা দেখানো হচ্ছে। প্রিন্ট বা PDF ডাউনলোডে নির্বাচিত সব " + n2bn(cnt) + " টি স্লিপ (" + n2bn(pgs) + " পাতা) আসবে।" : "সব " + n2bn(cnt) + " টি স্লিপ প্রিভিউতে দেখানো হচ্ছে।");

        try { localStorage.setItem("vslip_cfg", JSON.stringify(c)); } catch (err) {}
      }, 90);
    }

    // Universal Cross-Browser Print Engine (Chunked DOM — Unlimited Pages, Zero String Limit Error)
    function doPrint() {
      if (!isApiUnlocked()) {
        syncApiLockUI();
        showToast("প্রিন্ট করতে প্রথমে সঠিক API Key দিয়ে অ্যাক্টিভেট করুন।");
        return;
      }

      var printBtn = qs("#vs-print");
      if (!printBtn || printBtn.getAttribute("data-printing") === "1") return;

      var sel = selectedVoters();
      var c = getCfg();
      var pp = parseInt(c.perPage, 10) || 8;
      var list = sel.length ? sel : (S.voters.length ? [] : makeDemoList(pp));
      if (!list.length) {
        showToast("প্রিন্টের জন্য কোনো ভোটার নির্বাচিত নেই।");
        return;
      }

      var resetBtnHtml = '<i class="fa-solid fa-print"></i> দ্রুত প্রিন্ট করুন';
      printBtn.setAttribute("data-printing", "1");
      printBtn.disabled = true;
      printBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> প্রিন্ট প্রস্তুত হচ্ছে…';

      function resetPrintBtn() {
        printBtn.removeAttribute("data-printing");
        printBtn.disabled = false;
        printBtn.innerHTML = resetBtnHtml;
      }

      var safetyTimer = setTimeout(resetPrintBtn, 9000);

      setTimeout(function () {
        try {
          var old = document.getElementById("vs-frame");
          if (old && old.parentNode) old.parentNode.removeChild(old);

          var ifr = document.createElement("iframe");
          ifr.id = "vs-frame";
          ifr.setAttribute("style", "position:fixed;left:-99999px;top:0;width:210mm;height:297mm;border:0;opacity:0;pointer-events:none");
          document.body.appendChild(ifr);

          var ifrWin = ifr.contentWindow;
          var doc = ifrWin ? ifrWin.document : null;
          if (!doc) throw new Error("প্রিন্ট ফ্রেম তৈরি করা যায়নি।");

          var cssEl = document.getElementById("vs-slipcss");
          var slipCss = cssEl ? cssEl.textContent : "";

          var activeFontUrl = FONT_URLS[1];
          if (c.font === "Hind") activeFontUrl = FONT_URLS[0];
          else if (c.font === "Kalpurush") activeFontUrl = FONT_URLS[2];
          else if (c.font === "Nikosh") activeFontUrl = FONT_URLS[3];

          doc.open();
          doc.write('<!doctype html><html><head><meta charset="utf-8"><title>ভোটার স্লিপ</title><style>@page{size:A4;margin:0}html,body{margin:0;padding:0;background:#fff}*{-webkit-print-color-adjust:exact;print-color-adjust:exact;text-rendering:geometricPrecision}' + slipCss + "</style></head><body></body></html>");
          doc.close();

          // ফন্ট স্টাইলশিট DOM দিয়ে যুক্ত (লোড শেষ হওয়া পর্যন্ত অপেক্ষা করা যায়)
          var fontUrls = [activeFontUrl];
          if (activeFontUrl !== FONT_URLS[0]) fontUrls.push(FONT_URLS[0]);
          var linkWaits = fontUrls.map(function (u) {
            return new Promise(function (res) {
              var lk = doc.createElement("link");
              lk.rel = "stylesheet";
              lk.href = u;
              lk.onload = res;
              lk.onerror = res;
              doc.head.appendChild(lk);
            });
          });

          // ২০ পাতা করে চাঙ্কে যোগ করা (যত হাজার ভোটারই হোক কখনো Invalid string length আসবে না)
          var chunkSize = pp * 20;
          for (var idx = 0; idx < list.length; idx += chunkSize) {
            doc.body.insertAdjacentHTML("beforeend", renderPages(list.slice(idx, idx + chunkSize), c, false));
          }

          var printed = false;
          function firePrint() {
            if (printed) return;
            printed = true;
            clearTimeout(safetyTimer);
            try { fitAll(doc, ifrWin); } catch (err) {}
            resetPrintBtn();
            try {
              ifrWin.focus();
              ifrWin.print();
            } catch (err) {
              showToast("প্রিন্ট শুরু করা যায়নি: " + (err && err.message ? err.message : ""));
            }
          }

          // ফন্ট + ছবি পুরো লোড হলে তবেই প্রিন্ট (ক্যাশ থাকায় সাধারণত ০.৩ সেকেন্ডের কম লাগে)
          var waitAll = Promise.all(linkWaits).then(function () {
            var fts = doc.fonts;
            var fontJobs = [];
            if (fts && fts.load) {
              var fam = FONT_FAMILY_NAME[c.font] || "SolaimanLipi";
              ["400", "700"].forEach(function (w) {
                fontJobs.push(fts.load(w + ' 16px "' + fam + '"', "অআকখ").catch(function () {}));
                fontJobs.push(fts.load(w + ' 16px "Noto Sans Bengali"', "অআকখ").catch(function () {}));
              });
            }
            return Promise.all(fontJobs).then(function () {
              return (fts && fts.ready) ? fts.ready : null;
            });
          }).then(function () {
            return waitImagesIn(doc);
          });
          Promise.race([waitAll, new Promise(function (r) { setTimeout(r, 4000); })])
            .then(function () { setTimeout(firePrint, 20); })
            .catch(firePrint);
        } catch (err) {
          clearTimeout(safetyTimer);
          resetPrintBtn();
          showToast("প্রিন্ট প্রস্তুত করতে সমস্যা হয়েছে: " + (err && err.message ? err.message : ""));
        }
      }, 25);
    }

    // Load jsPDF + html2canvas on demand for Direct PDF Download
    function loadPdfExportLibs() {
      function loadScript(src, checkFn) {
        return new Promise(function (res, rej) {
          if (checkFn()) return res();
          var s = document.createElement("script");
          s.src = src;
          s.onload = res;
          s.onerror = function () { rej(new Error("লাইব্রেরি লোড হয়নি")); };
          document.head.appendChild(s);
        });
      }
      return Promise.all([
        loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js", function () { return !!(window.jspdf && window.jspdf.jsPDF) || !!window.jsPDF; }),
        loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js", function () { return typeof window.html2canvas === "function"; })
      ]);
    }

    // =========================================================================
    // HD A4 PDF Download Engine — 300/400 DPI, একসাথে একাধিক পাতা রেন্ডার,
    // ছবি আগে থেকেই ক্রপ, বাইনারি JPEG (কম মেমরি), বড় তালিকা অংশে ভাগ
    // =========================================================================
    var fitImgCache = {};

    function parseObjPos(v) {
      var t = String(v || "50% 50%").trim().split(/\s+/);
      function one(tok, isY) {
        if (!tok) return 0.5;
        if (/%$/.test(tok)) return Math.max(0, Math.min(1, parseFloat(tok) / 100));
        if (tok === "left" || tok === "top") return 0;
        if (tok === "right" || tok === "bottom") return 1;
        if (tok === "center") return 0.5;
        return 0.5;
      }
      var x = one(t[0]), y = one(t[1] || "50%");
      if (t[0] === "top" || t[0] === "bottom") { y = one(t[0]); x = one(t[1] || "center"); }
      return { x: x, y: y };
    }

    // html2canvas object-fit সাপোর্ট করে না — তাই ছবিগুলো আগেই সঠিক মাপে কেটে দেওয়া হয়
    function getFittedImage(src, key, fit, pos, cw, ch) {
      if (fitImgCache[key]) return fitImgCache[key];
      fitImgCache[key] = new Promise(function (res) {
        var im = new Image();
        im.onload = function () {
          try {
            var nw = im.naturalWidth, nh = im.naturalHeight;
            if (!nw || !nh) return res("");
            var cv = document.createElement("canvas");
            cv.width = cw;
            cv.height = ch;
            var ctx = cv.getContext("2d");
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            var s;
            if (fit === "cover") s = Math.max(cw / nw, ch / nh);
            else if (fit === "scale-down") s = Math.min(1, cw / nw, ch / nh);
            else if (fit === "none") s = 1;
            else s = Math.min(cw / nw, ch / nh);
            var dw = nw * s, dh = nh * s;
            var dx = (cw - dw) * pos.x, dy = (ch - dh) * pos.y;
            var opaque = (fit === "cover");
            if (opaque) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cw, ch); }
            ctx.drawImage(im, dx, dy, dw, dh);
            res(opaque ? cv.toDataURL("image/jpeg", 0.93) : cv.toDataURL("image/png"));
          } catch (e) { res(""); }
        };
        im.onerror = function () { res(""); };
        im.src = src;
      });
      return fitImgCache[key];
    }

    function prepareImagesForCanvas(container, scale) {
      var imgs = Array.prototype.slice.call(container.querySelectorAll(".vs-slip img"));
      var jobs = [];
      imgs.forEach(function (img) {
        var cs = window.getComputedStyle(img);
        var fit = cs.objectFit || "fill";
        if (fit === "fill") return;
        var pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
        var pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
        var w = img.clientWidth - pl - pr, h = img.clientHeight - pt - pb;
        if (w <= 0 || h <= 0) return;
        var pos = parseObjPos(cs.objectPosition);
        var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
        var src = img.currentSrc || img.src;
        if (!src) return;
        var key = [src, fit, pos.x, pos.y, cw, ch].join("|");
        jobs.push(getFittedImage(src, key, fit, pos, cw, ch).then(function (url) {
          if (url) {
            img.style.objectFit = "fill";
            img.src = url;
          }
        }));
      });
      return Promise.all(jobs).then(function () { return waitImagesIn(container); });
    }

    function canvasToJpeg(cv, qual) {
      return new Promise(function (res) {
        function viaDataUrl() { res(cv.toDataURL("image/jpeg", qual)); }
        if (!cv.toBlob) return viaDataUrl();
        try {
          cv.toBlob(function (blob) {
            if (!blob) return viaDataUrl();
            if (blob.arrayBuffer) {
              blob.arrayBuffer().then(function (ab) { res(new Uint8Array(ab)); }, viaDataUrl);
            } else {
              var fr = new FileReader();
              fr.onload = function () { res(new Uint8Array(fr.result)); };
              fr.onerror = viaDataUrl;
              fr.readAsArrayBuffer(blob);
            }
          }, "image/jpeg", qual);
        } catch (e) { viaDataUrl(); }
      });
    }

    function bytesToDataUrl(bytes) {
      var bin = "";
      var CH = 0x8000;
      for (var i = 0; i < bytes.length; i += CH) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
      }
      return "data:image/jpeg;base64," + btoa(bin);
    }

    function addJpegPage(pdf, data) {
      try {
        pdf.addImage(data, "JPEG", 0, 0, 210, 297, undefined, "NONE");
      } catch (e) {
        if (data instanceof Uint8Array) pdf.addImage(bytesToDataUrl(data), "JPEG", 0, 0, 210, 297, undefined, "NONE");
        else throw e;
      }
    }

    function doDownloadPdf() {
      if (!isApiUnlocked()) {
        syncApiLockUI();
        showToast("PDF ডাউনলোড করতে প্রথমে সঠিক API Key দিয়ে অ্যাক্টিভেট করুন।");
        return;
      }

      var sel = selectedVoters();
      var c = getCfg();
      var pp = parseInt(c.perPage, 10) || 8;
      var list = sel.length ? sel : (S.voters.length ? [] : makeDemoList(pp));
      if (!list.length) {
        showToast("PDF ডাউনলোডের জন্য কোনো ভোটার নির্বাচিত নেই।");
        return;
      }

      var q = PDF_Q[c.pdfq] || PDF_Q.high;
      var mobile = isMobileEnv();
      var scale = q.dpi / 96;
      var pagePxW = Math.round(793.7 * scale), pagePxH = Math.round(1122.5 * scale);
      // একবারে কয়টি পাতা রেন্ডার হবে (ক্যানভাসের সীমা মেনে) — এতে অনেক দ্রুত হয়
      var maxArea = mobile ? 16000000 : 40000000;
      var batch = Math.max(1, Math.min(mobile ? 1 : 3, Math.floor(maxArea / (pagePxW * pagePxH))));
      var partSize = mobile ? Math.max(30, Math.round(q.part / 2)) : q.part;

      var totalPgs = Math.ceil(list.length / pp);
      var totalParts = Math.ceil(totalPgs / partSize);
      var dlBtn = qs("#vs-dl-pdf");
      var prBtn = qs("#vs-print");
      var progBox = qs("#vs-pdf-prog");
      var progBar = qs("#vs-pdf-bar");
      var progTxt = qs("#vs-pdf-ptxt");
      var t0 = Date.now();

      S.pdfCancel = false;
      fitImgCache = {};
      dlBtn.disabled = true;
      prBtn.disabled = true;
      progBox.hidden = false;
      progBar.style.width = "3%";
      progTxt.textContent = "PDF ইঞ্জিন প্রস্তুত হচ্ছে… (" + n2bn(q.dpi) + " DPI)";

      Promise.all([loadPdfExportLibs(), ensureFontsLoaded(c.font)]).then(function () {
        var JsPDFClass = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : window.jsPDF;
        function newPdf() { return new JsPDFClass({ orientation: "p", unit: "mm", format: "a4", compress: true }); }
        var pdf = newPdf();
        var pagesInPdf = 0;
        var partNo = 1;
        var safeName = (c.name || "voter_slips").replace(/[\\\/:*?"<>|]+/g, "").replace(/\s+/g, "_").substring(0, 30) || "voter_slips";

        var stage = document.createElement("div");
        stage.setAttribute("style", "position:fixed;left:-99999px;top:0;width:210mm;background:#fff;z-index:-1;");
        var cssEl = document.getElementById("vs-slipcss");
        if (cssEl) {
          var stStyle = document.createElement("style");
          stStyle.textContent = cssEl.textContent + ".vs-slip,.vs-slip *{letter-spacing:normal!important;word-spacing:normal!important}";
          stage.appendChild(stStyle);
        }
        var stagePage = document.createElement("div");
        stagePage.setAttribute("style", "width:210mm;background:#fff;");
        stage.appendChild(stagePage);
        document.body.appendChild(stage);

        var pageCanvas = document.createElement("canvas");

        function cleanup() {
          if (stage && stage.parentNode) stage.parentNode.removeChild(stage);
          pageCanvas.width = pageCanvas.height = 1;
          fitImgCache = {};
          dlBtn.disabled = false;
          prBtn.disabled = false;
          progBox.hidden = true;
        }

        function fail(err) {
          cleanup();
          showToast("PDF তৈরি করতে সমস্যা হয়েছে: " + (err && err.message ? err.message : ""));
        }

        function savePart(isLast) {
          var fname = "voter_slips_" + safeName + (totalParts > 1 ? "_part" + partNo : "") + ".pdf";
          pdf.save(fname);
          if (!isLast) {
            partNo++;
            pdf = newPdf();
            pagesInPdf = 0;
          }
        }

        function finish() {
          savePart(true);
          cleanup();
          var secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
          showToast("✔ " + n2bn(totalPgs) + " পাতার HD PDF ডাউনলোড হয়েছে" + (totalParts > 1 ? " (" + n2bn(totalParts) + "টি ফাইলে)" : "") + " — " + n2bn(secs) + " সেকেন্ডে!");
        }

        function renderBatch(startPg) {
          if (S.pdfCancel) {
            cleanup();
            showToast("PDF ডাউনলোড বাতিল করা হয়েছে।");
            return;
          }
          if (startPg >= totalPgs) return finish();

          // এই অংশের (part) সীমা পার না হয় এমনভাবে ব্যাচ
          var partEnd = (Math.floor(startPg / partSize) + 1) * partSize;
          var endPg = Math.min(totalPgs, startPg + batch, partEnd);
          var n = endPg - startPg;

          var pct = Math.max(3, Math.round((endPg / totalPgs) * 100));
          progBar.style.width = pct + "%";
          progTxt.textContent = "অপেক্ষা করুন.. HD পিডিএফ তৈরি হচ্ছে: পাতা " + n2bn(endPg) + " / " + n2bn(totalPgs) + " (" + n2bn(pct) + "%)" + (totalParts > 1 ? " — ফাইল " + n2bn(partNo) + "/" + n2bn(totalParts) : "");

          var html = "";
          for (var p = startPg; p < endPg; p++) {
            html += renderSinglePageHtml(list.slice(p * pp, (p + 1) * pp), c, false);
          }
          stagePage.innerHTML = html;
          fitAll(stagePage, window);

          prepareImagesForCanvas(stagePage, scale).then(function () {
            return window.html2canvas(stagePage, {
              scale: scale,
              useCORS: true,
              allowTaint: false,
              backgroundColor: "#ffffff",
              logging: false,
              imageTimeout: 8000,
              ignoreElements: function (el) {
                if (!el || el === stage || stage.contains(el) || el.contains(stage)) return false;
                var tag = el.tagName;
                if (tag === "HEAD" || tag === "STYLE" || tag === "META" || tag === "TITLE") return false;
                if (tag === "LINK") {
                  var href = String(el.getAttribute("href") || "");
                  var rel = String(el.getAttribute("rel") || "").toLowerCase();
                  return rel.indexOf("stylesheet") === -1 || /font-?awesome/i.test(href);
                }
                return true;
              }
            });
          }).then(function (canvas) {
            var pageEls = stagePage.querySelectorAll(".vs-page");
            var baseTop = stagePage.getBoundingClientRect().top;
            var k = 0;

            function nextSlice() {
              if (k >= n) {
                canvas.width = canvas.height = 1;
                return setTimeout(function () { renderBatch(endPg); }, 0);
              }
              var src;
              if (n === 1) {
                src = canvas;
              } else {
                var r = pageEls[k].getBoundingClientRect();
                var sy = (r.top - baseTop) * scale;
                var sh = r.height * scale;
                var outH = Math.round(sh);
                if (pageCanvas.width !== canvas.width || pageCanvas.height !== outH) {
                  pageCanvas.width = canvas.width;
                  pageCanvas.height = outH;
                }
                var pctx = pageCanvas.getContext("2d");
                pctx.fillStyle = "#fff";
                pctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
                pctx.drawImage(canvas, 0, sy, canvas.width, sh, 0, 0, pageCanvas.width, pageCanvas.height);
                src = pageCanvas;
              }
              canvasToJpeg(src, q.jpg).then(function (data) {
                if (pagesInPdf > 0) pdf.addPage("a4", "p");
                addJpegPage(pdf, data);
                pagesInPdf++;
                k++;
                var globalPg = startPg + k;
                if (pagesInPdf >= partSize && globalPg < totalPgs) {
                  savePart(false);
                }
                nextSlice();
              }).catch(fail);
            }
            nextSlice();
          }).catch(fail);
        }

        renderBatch(0);
      }).catch(function (err) {
        dlBtn.disabled = false;
        prBtn.disabled = false;
        progBox.hidden = true;
        showToast("PDF লাইব্রেরি লোড হয়নি। ইন্টারনেট সংযোগ চেক করুন।");
      });
    }

    // Ultra-Lightweight Blob URL Image Handler (Zero String Limit Error on 5000+ Slips)
    function handleImage(file, key) {
      if (!file) return;
      var url = URL.createObjectURL(file);
      var im = new Image();
      im.onload = function () {
        var maxDim = key === "poster" ? 1400 : (key === "photo" ? 700 : 600);
        var sc = Math.min(1, maxDim / Math.max(im.width, im.height));
        var cv = document.createElement("canvas");
        cv.width = Math.round(im.width * sc);
        cv.height = Math.round(im.height * sc);
        var ctx = cv.getContext("2d");
        if (key === "photo" || key === "poster") {
          ctx.fillStyle = "#fff";
          ctx.fillRect(0, 0, cv.width, cv.height);
        }
        ctx.drawImage(im, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);

        var mime = (key === "symbol") ? "image/png" : "image/jpeg";
        var qual = (key === "symbol") ? undefined : 0.92;

        if (cv.toBlob) {
          cv.toBlob(function (blob) {
            if (blob) {
              setImg(key, URL.createObjectURL(blob));
            } else {
              setImg(key, cv.toDataURL(mime, qual));
            }
          }, mime, qual);
        } else {
          setImg(key, cv.toDataURL(mime, qual));
        }
      };
      im.onerror = function () {
        URL.revokeObjectURL(url);
        showToast("ছবিটি পড়া যায়নি। JPG/PNG ফাইল দিন।");
      };
      im.src = url;
    }

    function setImg(key, src) {
      if (S.img[key] && S.img[key] !== src && String(S.img[key]).indexOf("blob:") === 0) {
        try { URL.revokeObjectURL(S.img[key]); } catch (e) {}
      }
      S.img[key] = src;
      var th = qs("#vs-" + key + "-th");
      var clr = qs("#vs-" + key + "-clr");
      if (src) {
        if (th) th.innerHTML = '<img alt="" src="' + src + '">';
        if (clr) clr.style.display = "inline-flex";
      } else {
        if (th) {
          th.innerHTML = key === "photo"
            ? '<i class="fa-solid fa-user-tie vs-media-empty-ic"></i>'
            : (key === "poster"
              ? '<i class="fa-solid fa-panorama vs-media-empty-ic"></i>'
              : '<i class="fa-solid fa-award vs-media-empty-ic"></i>');
        }
        if (clr) clr.style.display = "none";
      }
      schedulePreview();
    }

    function setProg(pct, txt) {
      qs("#vs-prog").hidden = false;
      qs("#vs-bar").style.width = pct + "%";
      qs("#vs-ptxt").textContent = txt;
    }

    function loadPdfJs() {
      var libUrl = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
      var workerUrl = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      return new Promise(function (res, rej) {
        if (window.pdfjsLib) return res();
        var sc = document.createElement("script");
        sc.src = libUrl;
        sc.onload = res;
        sc.onerror = function () { rej(new Error("PDF রিডার লোড হয়নি। ইন্টারনেট সংযোগ চেক করুন।")); };
        document.head.appendChild(sc);
      }).then(function () {
        if (pdfjsLib.GlobalWorkerOptions.workerSrc) return;
        return fetch(workerUrl)
          .then(function (r) { if (!r.ok) throw new Error("worker"); return r.text(); })
          .then(function (code) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
          })
          .catch(function () {
            pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;
          });
      });
    }

    function clearLoadedPdf() {
      resetHouseState();
      S.voters = [];
      S.info = {};
      S.view = [];
      S.pg = 0;
      qs("#vs-q").value = "";
      qs("#vs-prog").hidden = true;
      qs("#vs-report").hidden = true;
      renderTable();
      rebuildHouseSelect();
      schedulePreview();
      showToast("ভোটার তালিকা মুছে ফেলা হয়েছে।");
    }

    function handlePdfFiles(fileList) {
      var files = [];
      if (fileList && fileList.length) {
        for (var i = 0; i < fileList.length; i++) files.push(fileList[i]);
      } else if (fileList && fileList.name) {
        files.push(fileList);
      }
      if (!files.length) return;

      var rep = qs("#vs-report");
      rep.hidden = true;
      setProg(3, "PDF রিডার লোড হচ্ছে…");

      loadPdfJs().then(function () {
        var combinedVoters = [];
        var firstInfo = null;
        var multi = files.length > 1;

        function nextFile(fIdx) {
          if (fIdx >= files.length) {
            return { info: firstInfo || {}, voters: combinedVoters, multi: multi };
          }
          var f = files[fIdx];
          setProg(5, (multi ? "[" + n2bn(fIdx + 1) + "/" + n2bn(files.length) + "] " : "") + f.name + " লোড হচ্ছে…");

          return f.arrayBuffer().then(function (buf) {
            return pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
          }).then(function (doc) {
            var pages = [];
            var numPages = doc.numPages;

            function nextPage(pNum) {
              if (pNum > numPages) return pages;
              var pct = 5 + Math.round((90 * ((fIdx + pNum / numPages) / files.length)));
              setProg(pct, (multi ? "[" + n2bn(fIdx + 1) + "/" + n2bn(files.length) + "] " : "") + "পাতা " + n2bn(pNum) + " / " + n2bn(numPages) + " পড়া হচ্ছে…");
              return doc.getPage(pNum).then(function (pg) {
                return pg.getTextContent();
              }).then(function (tc) {
                pages.push(tc.items.map(function (it) {
                  return {
                    s: it.str,
                    x: it.transform[4],
                    y: it.transform[5],
                    w: it.width || 0,
                    fs: Math.abs(it.transform[0]) || Math.abs(it.transform[3]) || 9.5,
                    r1: it.transform[1] || 0,
                    r2: it.transform[2] || 0
                  };
                }));
                return new Promise(function (r) { setTimeout(r, 0); }).then(function () {
                  return nextPage(pNum + 1);
                });
              });
            }

            return nextPage(1);
          }).then(function (pages) {
            var parsed = VSCore.parse(pages);
            if (!firstInfo) firstInfo = parsed.info;
            parsed.voters.sort(function (a, b) { return VSCore.bn2n(a.sl) - VSCore.bn2n(b.sl); });
            combinedVoters = combinedVoters.concat(parsed.voters);
            return nextFile(fIdx + 1);
          });
        }

        return nextFile(0);
      }).then(function (res) {
        if (!res.voters.length) {
          setProg(100, "");
          throw new Error("এই PDF-এ ভোটারের তথ্য পাওয়া যায়নি। এটি নির্বাচন কমিশনের টেক্সট-যুক্ত ভোটার তালিকা কিনা দেখুন।");
        }

        res.voters.forEach(function (v, i) { v.sel = true; v._ord = i; });
        resetHouseState();

        S.voters = res.voters;
        S.info = res.info;
        S.pg = 0;

        var areaEl = qs("[data-k=area]");
        var info = res.info || {};
        var parts = [];
        if (info.area) parts.push(info.area + (info.areaNo ? " (" + info.areaNo + ")" : ""));
        if (info.ward) parts.push("ওয়ার্ড নং-" + info.ward);
        if (info.union) parts.push(info.union);
        if (info.upazila) parts.push(info.upazila);
        if (parts.length) areaEl.value = parts.join(", ");

        setProg(100, "সম্পন্ন: মোট " + n2bn(res.voters.length) + " জন ভোটারের তথ্য পাওয়া গেছে।");

        rep.hidden = false;
        rep.className = "vs-rep";

        var metaHtml = [
          ["জেলা", info.district],
          ["উপজেলা/থানা", info.upazila],
          ["ইউনিয়ন/ওয়ার্ড", info.union],
          ["ওয়ার্ড নং", info.ward],
          ["ভোটার এলাকা", info.area],
          ["এলাকার কোড/নং", info.areaNo],
          ["তালিকা", res.multi ? n2bn(files.length) + " টি PDF একত্রে" : (info.gender ? info.gender + " ভোটার" : "")]
        ].filter(function (pair) { return pair[1]; }).map(function (pair) {
          return "<span><b>" + pair[0] + ":</b> " + esc(pair[1]) + "</span>";
        }).join("");

        rep.innerHTML =
          '<div class="vs-rep-top">' +
            '<div class="vs-ok">✔ মোট ' + n2bn(res.voters.length) + ' জন ভোটারের তথ্য সফলভাবে লোড হয়েছে।</div>' +
            '<button type="button" class="vs-btn s d" id="vs-clear-pdf">পিডিএফ ডিলিট করুন!</button>' +
          '</div>' +
          (metaHtml ? '<div class="meta">' + metaHtml + '</div>' : '') +
          (VSCore.countUnknown(res.voters)
            ? '<div style="margin-top:6px;color:#b45309;font-size:13px">⚠ ' + n2bn(VSCore.countUnknown(res.voters)) + ' জন ভোটারের লেখায় অচেনা অক্ষর আছে। নিচের টেবিলে যেকোনো একটি শব্দ ঠিক করে দিলে একই ধরনের সব ভুল নিজে থেকেই ঠিক হয়ে যাবে।</div>'
            : '');

        var clrBtn = qs("#vs-clear-pdf");
        if (clrBtn) clrBtn.addEventListener("click", clearLoadedPdf);

        applyFilter();
        schedulePreview();
        showToast("মোট " + n2bn(res.voters.length) + " জন ভোটার সফলভাবে লোড হয়েছে!");
      }).catch(function (err) {
        setProg(0, "");
        qs("#vs-prog").hidden = true;
        rep.hidden = false;
        rep.className = "vs-rep err";
        rep.innerHTML = '<b class="vs-warn">ত্রুটি:</b> ' + esc(err && err.message ? err.message : String(err));
      });
    }

    // =========================================================================
    // বাড়ি অনুযায়ী ভোটার তালিকা (ঠিকানা থেকে "... বাড়ি" খুঁজে গ্রুপ করা)
    // =========================================================================
    var HOUSE_NONE = "__none__";
    var HOUSE_RE = /বা(?:ড়|ড\u09BC)[িী](?:র)?(?:\s*নং\s*[-:ঃ]?\s*[০-৯0-9]+)?(?=$|[\s\-–:ঃ(),.।\/])/;

    function extractHouse(addr) {
      var parts = String(addr || "").split(/[,;।\n]+/);
      for (var i = 0; i < parts.length; i++) {
        var seg = parts[i].trim();
        var m = HOUSE_RE.exec(seg);
        if (!m) continue;
        var label = seg.slice(0, m.index + m[0].length)
          .replace(/^(?:ঠিকানা)\s*[:ঃ\-]\s*/, "")
          .replace(/বাড়ির$/, "বাড়ি").replace(/বাড়ীর$/, "বাড়ী")
          .replace(/[\s\-–:ঃ.]+$/, "")
          .trim();
        if (!label) continue;
        if (label.length > 70) label = label.slice(label.length - 70).trim();
        var key = label.normalize("NFC")
          .replace(/ড\u09BC/g, "ড়").replace(/ী/g, "ি").replace(/ূ/g, "ু")
          .replace(/[\s\-–:ঃ.()]/g, "");
        return { key: key, label: label };
      }
      return null;
    }

    function houseOf(v) {
      if (v._hSrc !== v.addr) {
        v._hSrc = v.addr;
        var h = extractHouse(v.addr);
        v._hKey = h ? h.key : "";
        v._hLbl = h ? h.label : "";
      }
      return { key: v._hKey, label: v._hLbl };
    }

    function resetHouseState() {
      S.house = "";
      S.houseSorted = false;
      var sb = document.getElementById("vs-house-sort");
      if (sb) sb.innerHTML = '<i class="fa-solid fa-house"></i> বাড়ি অনুযায়ী সাজান';
    }

    function rebuildHouseSelect() {
      var sel = document.getElementById("vs-house");
      if (!sel) return;
      var groups = {}, order = [], noneCnt = 0;
      S.voters.forEach(function (v) {
        var h = houseOf(v);
        if (!h.key) { noneCnt++; return; }
        var g = groups[h.key];
        if (!g) { g = groups[h.key] = { key: h.key, cnt: 0, labels: {} }; order.push(g); }
        g.cnt++;
        g.labels[h.label] = (g.labels[h.label] || 0) + 1;
      });
      if (S.house && S.house !== HOUSE_NONE && !groups[S.house]) S.house = "";
      if (S.house === HOUSE_NONE && !noneCnt) S.house = "";

      var html = !S.voters.length
        ? '<option value="">🏠 PDF আপলোড করলে বাড়ির তালিকা এখানে আসবে</option>'
        : '<option value="">' + (order.length
        ? "🏠 সব বাড়ি (" + n2bn(order.length) + "টি বাড়ি)"
        : "🏠 কোনো বাড়ির নাম পাওয়া যায়নি") + "</option>";
      order.forEach(function (g, i) {
        var best = Object.keys(g.labels).sort(function (a, b) { return g.labels[b] - g.labels[a]; })[0];
        html += '<option value="' + esc(g.key) + '">' + n2bn(i + 1) + ". " + esc(best) + " (" + n2bn(g.cnt) + " জন)</option>";
      });
      if (noneCnt && order.length) html += '<option value="' + HOUSE_NONE + '">বাড়ির নাম নেই (' + n2bn(noneCnt) + " জন)</option>";
      sel.innerHTML = html;
      sel.value = S.house || "";
    }

    function sortByHouse(on) {
      S.voters.forEach(function (v, i) { if (typeof v._ord !== "number") v._ord = i; });
      if (on) {
        var first = {};
        S.voters.slice().sort(function (a, b) { return a._ord - b._ord; }).forEach(function (v, i) {
          var k = houseOf(v).key || HOUSE_NONE;
          if (!(k in first)) first[k] = k === HOUSE_NONE ? 1e9 : i;
        });
        S.voters.sort(function (a, b) {
          var fa = first[houseOf(a).key || HOUSE_NONE], fb = first[houseOf(b).key || HOUSE_NONE];
          return (fa - fb) || (a._ord - b._ord);
        });
      } else {
        S.voters.sort(function (a, b) { return a._ord - b._ord; });
      }
      S.houseSorted = !!on;
    }

    function applyFilter() {
      rebuildHouseSelect();
      var rawQ = qs("#vs-q").value.trim();
      S.view = S.voters.filter(function (v) {
        if (S.house) {
          var hk = houseOf(v).key;
          if (S.house === HOUSE_NONE ? hk : hk !== S.house) return false;
        }
        return VSCore.matchesQuery(v, rawQ);
      });
      S.pg = Math.min(S.pg, Math.max(0, Math.ceil(S.view.length / S.PS) - 1));
      renderTable();
    }

    function renderTable() {
      var hasData = S.voters.length > 0;
      qs("#vs-empty").hidden = hasData;
      qs("#vs-tbox").hidden = !hasData;
      qs("#vs-count").textContent = hasData ? "(মোট " + n2bn(S.voters.length) + " জন, নির্বাচিত " + n2bn(selectedVoters().length) + " জন)" : "";
      if (!hasData) return;

      var start = S.pg * S.PS;
      var slice = S.view.slice(start, start + S.PS);
      var cols = ["name", "vno", "father", "mother", "occ", "dob", "addr"];
      var html = "";

      slice.forEach(function (v) {
        var idx = S.voters.indexOf(v);
        html += '<tr data-i="' + idx + '">' +
          '<td><input type="checkbox" ' + (v.sel ? "checked" : "") + ' data-sel></td>' +
          '<td class="sl">' + esc(v.sl) + "</td>" +
          cols.map(function (k) {
            var mw = k === "addr" ? 240 : (k === "dob" ? 100 : 130);
            return '<td><input type="text" data-f="' + k + '" value="' + esc(v[k]) + '" style="min-width:' + mw + 'px"></td>';
          }).join("") +
          "</tr>";
      });

      qs("#vs-tb").innerHTML = html;
      var totalPgs = Math.max(1, Math.ceil(S.view.length / S.PS));
      qs("#vs-pi").textContent = "পাতা " + n2bn(S.pg + 1) + " / " + n2bn(totalPgs) + " (" + n2bn(S.view.length) + " জন)";
    }

    // Restore Saved Config (সোলায়মান লিপি ফন্ট ও কাস্টম পোস্টার মোড সবসময় ডিফল্ট থাকবে)
    try {
      var saved = JSON.parse(localStorage.getItem("vslip_cfg") || "null");
      if (saved) {
        qsa("[data-k]").forEach(function (el) {
          var k = el.getAttribute("data-k");
          if (k in saved && k !== "area" && k !== "font") {
            if (el.type === "checkbox") el.checked = !!saved[k];
            else el.value = saved[k];
          }
        });
        if (saved.tpl) {
          S.tpl = saved.tpl;
          qsa("#vs-tpls button").forEach(function (b) {
            b.classList.toggle("on", b.getAttribute("data-t") === S.tpl);
          });
        }
        if (saved.fscales && typeof saved.fscales === "object") {
          for (var fk in DEFAULT_FSCALES) {
            var v = parseInt(saved.fscales[fk], 10);
            if (v >= 40 && v <= 180) S.fscales[fk] = v;
          }
        }
      }
    } catch (err) {}

    // Per-Field Font Size (- / + / Reset) Listeners
    qsa(".vs-fs-ctrl[data-fs]").forEach(function (ctrl) {
      var key = ctrl.getAttribute("data-fs");
      qsa(".vs-fs-btn", ctrl).forEach(function (btn) {
        btn.addEventListener("click", function () {
          var d = parseInt(btn.getAttribute("data-d"), 10) || 0;
          changeFieldScale(key, d);
        });
      });
      var valSpan = ctrl.querySelector(".vs-fs-val");
      if (valSpan) {
        valSpan.addEventListener("click", function () {
          changeFieldScale(key, 0);
        });
      }
    });
    syncFsControlsUI();

    // YouTube Popup Event Listeners
    var ytOpenBtn = qs("#vs-open-yt");
    var ytCloseBtn = document.getElementById("vs-close-yt");
    var ytModal = document.getElementById("vs-yt-modal");
    if (ytOpenBtn) ytOpenBtn.addEventListener("click", openVsYtPopup);
    if (ytCloseBtn) ytCloseBtn.addEventListener("click", closeVsYtPopup);
    if (ytModal) {
      ytModal.addEventListener("click", function (e) {
        if (e.target === ytModal) closeVsYtPopup();
      });
    }

    // Mode Tabs Listeners (Custom Poster vs Standard)
    qsa("#vs-mode-tabs .vs-mode-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setSlipMode(btn.getAttribute("data-mode"));
      });
    });

    // API Key Event Listeners
    var apiBtn = document.getElementById("vs-api-verify");
    var apiInp = document.getElementById("vs-api-input");
    if (apiBtn) apiBtn.addEventListener("click", verifyUserApiKey);
    if (apiInp) {
      apiInp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          verifyUserApiKey();
        }
      });
    }
    syncApiLockUI();
    window.addEventListener("load", syncApiLockUI);

    window.addEventListener("resize", scalePreview);

    var pdfIn = qs("#vs-pdf");
    var drop = qs("#vs-drop");
    pdfIn.addEventListener("change", function () { handlePdfFiles(pdfIn.files); pdfIn.value = ""; });
    ["dragenter", "dragover"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("on"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("on"); });
    });
    drop.addEventListener("drop", function (e) {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        handlePdfFiles(e.dataTransfer.files);
      }
    });

    qs("#vs-photo").addEventListener("change", function (e) { handleImage(e.target.files[0], "photo"); });
    qs("#vs-symbol").addEventListener("change", function (e) { handleImage(e.target.files[0], "symbol"); });
    var posterIn = qs("#vs-poster");
    if (posterIn) posterIn.addEventListener("change", function (e) { handleImage(e.target.files[0], "poster"); });

    qsa("[data-clear]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-clear");
        var inpEl = qs("#vs-" + k);
        if (inpEl) inpEl.value = "";
        setImg(k, "");
      });
    });

    qsa("[data-k]").forEach(function (el) {
      el.addEventListener("input", function () {
        var k = el.getAttribute("data-k");
        if (k === "ph" && qs("#vs-phv")) qs("#vs-phv").textContent = n2bn(el.value) + "%";
        schedulePreview();
      });
      el.addEventListener("change", schedulePreview);
    });
    if (qs("[data-k=ph]") && qs("#vs-phv")) qs("#vs-phv").textContent = n2bn(qs("[data-k=ph]").value) + "%";

    qsa("#vs-tpls button").forEach(function (b) {
      b.addEventListener("click", function () {
        S.tpl = b.getAttribute("data-t");
        qsa("#vs-tpls button").forEach(function (x) { x.classList.toggle("on", x === b); });
        schedulePreview();
      });
    });

    qs("#vs-tb").addEventListener("input", function (e) {
      var tr = e.target.closest("tr");
      var field = e.target.getAttribute("data-f");
      if (tr && field) {
        S.voters[+tr.getAttribute("data-i")][field] = e.target.value;
        schedulePreview();
      }
    });

    function applyLearnedEdit(el) {
      var r = VSCore.learnFromEdit(el.getAttribute("data-orig") || "", el.value);
      el.setAttribute("data-orig", el.value);
      if (!r) return false;
      var n = VSCore.applyGlyph(r.ch, r.val, S.voters, S.info);
      var areaInp = qs("[data-k=area]");
      if (areaInp && areaInp.value.indexOf(r.ch) !== -1) areaInp.value = areaInp.value.split(r.ch).join(r.val);
      showToast("✔ শিখে নিয়েছি: " + r.ch + " = " + r.val + (n ? " — আরও " + n2bn(n) + " জায়গায় ঠিক করা হয়েছে" : ""));
      return n > 0;
    }

    qs("#vs-tb").addEventListener("focusin", function (e) {
      if (e.target.hasAttribute && e.target.hasAttribute("data-f")) e.target.setAttribute("data-orig", e.target.value);
    });
    var areaLearnEl = qs("[data-k=area]");
    if (areaLearnEl) {
      areaLearnEl.addEventListener("focus", function () { areaLearnEl.setAttribute("data-orig", areaLearnEl.value); });
      areaLearnEl.addEventListener("change", function () {
        if (applyLearnedEdit(areaLearnEl)) { renderTable(); schedulePreview(); }
      });
    }

    qs("#vs-tb").addEventListener("change", function (e) {
      if (e.target.hasAttribute("data-f")) {
        if (applyLearnedEdit(e.target)) { applyFilter(); schedulePreview(); }
        else if (e.target.getAttribute("data-f") === "addr") rebuildHouseSelect();
        return;
      }
      if (e.target.hasAttribute("data-sel")) {
        S.voters[+e.target.closest("tr").getAttribute("data-i")].sel = e.target.checked;
        renderTable();
        schedulePreview();
      }
    });

    qs("#vs-q").addEventListener("input", function () { S.pg = 0; applyFilter(); });

    // বাড়ি অনুযায়ী ফিল্টার / নির্বাচন / সাজানো — টুলবারে যোগ
    (function () {
      // ২নং সেকশনের "স্লিপে ভোটারের যে তথ্য থাকবে" অংশের ঠিক নিচে বসবে
      var chkEl = qs(".vs-chk");
      if (!chkEl || document.getElementById("vs-house")) return;
      var head = document.createElement("h4");
      head.textContent = "বাড়ির ক্রম নং অনুযায়ী ভোটার";
      var wrap = document.createElement("div");
      wrap.className = "vs-chk";
      wrap.style.alignItems = "center";
      wrap.innerHTML =
        '<select id="vs-house" title="বাড়ি অনুযায়ী ভোটার দেখুন" style="width:auto;flex:1 1 260px;max-width:440px;padding:7px 9px"><option value="">🏠 সব বাড়ি</option></select>' +
        '<button class="vs-btn s" id="vs-house-pick" type="button"><i class="fa-solid fa-check-double"></i> শুধু এই বাড়ি নির্বাচন</button>' +
        '<button class="vs-btn s" id="vs-house-sort" type="button"><i class="fa-solid fa-house"></i> বাড়ি অনুযায়ী সাজান</button>';
      var hint = document.createElement("small");
      hint.style.cssText = "display:block;color:#64748b;font-size:12px;margin-top:5px";
      hint.textContent = "বাড়ি বেছে নিলে ৪নং টেবিলে শুধু সেই বাড়ির ভোটার দেখাবে। \"শুধু এই বাড়ি নির্বাচন\" চাপলে প্রিন্ট/PDF-এ শুধু ওই বাড়ির স্লিপ আসবে।";
      chkEl.parentNode.insertBefore(head, chkEl.nextSibling);
      head.parentNode.insertBefore(wrap, head.nextSibling);
      wrap.parentNode.insertBefore(hint, wrap.nextSibling);

      rebuildHouseSelect();

      document.getElementById("vs-house").addEventListener("change", function () {
        S.house = this.value;
        S.pg = 0;
        applyFilter();
      });

      document.getElementById("vs-house-pick").addEventListener("click", function () {
        if (!S.house) { showToast("আগে তালিকা থেকে একটি বাড়ি বেছে নিন।"); return; }
        S.voters.forEach(function (v) { v.sel = false; });
        S.view.forEach(function (v) { v.sel = true; });
        renderTable();
        schedulePreview();
        showToast("✔ এই বাড়ির " + n2bn(S.view.length) + " জন ভোটার নির্বাচিত হয়েছে।");
      });

      document.getElementById("vs-house-sort").addEventListener("click", function () {
        if (!S.voters.length) { showToast("আগে ভোটার তালিকা PDF আপলোড করুন।"); return; }
        sortByHouse(!S.houseSorted);
        this.innerHTML = S.houseSorted
          ? '<i class="fa-solid fa-arrow-rotate-left"></i> আগের ক্রমে ফেরান'
          : '<i class="fa-solid fa-house"></i> বাড়ি অনুযায়ী সাজান';
        S.pg = 0;
        applyFilter();
        schedulePreview();
        showToast(S.houseSorted ? "✔ ভোটাররা বাড়ি অনুযায়ী সাজানো হয়েছে (প্রিন্ট/PDF-ও এই ক্রমে আসবে)।" : "✔ আগের ক্রমিক ক্রমে ফেরানো হয়েছে।");
      });
    })();

    qs("#vs-all").addEventListener("click", function () {
      S.view.forEach(function (v) { v.sel = true; });
      renderTable();
      schedulePreview();
    });
    qs("#vs-none").addEventListener("click", function () {
      S.view.forEach(function (v) { v.sel = false; });
      renderTable();
      schedulePreview();
    });
    qs("#vs-range").addEventListener("click", function () {
      var from = parseInt(qs("#vs-from").value, 10) || 1;
      var to = parseInt(qs("#vs-to").value, 10) || 1e9;
      S.voters.forEach(function (v) {
        var sln = VSCore.bn2n(v.sl);
        v.sel = sln >= from && sln <= to;
      });
      renderTable();
      schedulePreview();
    });

    qs("#vs-prev").addEventListener("click", function () { if (S.pg > 0) { S.pg--; renderTable(); } });
    qs("#vs-next").addEventListener("click", function () { if ((S.pg + 1) * S.PS < S.view.length) { S.pg++; renderTable(); } });
    qs("#vs-print").addEventListener("click", doPrint);
    qs("#vs-dl-pdf").addEventListener("click", doDownloadPdf);
    qs("#vs-pdf-cancel").addEventListener("click", function () { S.pdfCancel = true; });

    setSlipMode(S.mode);
    window.__vs = { S: S, handlePdf: handlePdfFiles, fitAll: fitAll, cfg: getCfg, refresh: refreshPreviewLayout, syncApi: syncApiLockUI };
  })();

  // =========================================================================
  // ব্লগার পেইজ (API Key ডেলিভারি ও কপি সিস্টেম — প্রতিবার নতুন র‍্যান্ডম কী)
  // =========================================================================
  (function () {
    function initVsKeyDeliveryPage() {
      var displayEl = document.getElementById("vsk-display");
      var copyBtn = document.getElementById("vsk-copy-btn");
      var copyTxt = document.getElementById("vsk-copy-txt");
      if (!displayEl) return;

      var pool = (typeof window.VS_VALID_API_KEYS !== "undefined" && window.VS_VALID_API_KEYS && window.VS_VALID_API_KEYS.length)
        ? window.VS_VALID_API_KEYS
        : [];
      if (!pool.length) return;

      if (displayEl.getAttribute("data-vsk-done")) return;
      displayEl.setAttribute("data-vsk-done", "1");

      var idx = Math.floor(Math.random() * pool.length);
      try {
        var lastIdx = parseInt(localStorage.getItem("vs_last_key_idx"), 10);
        if (pool.length > 1 && idx === lastIdx) {
          idx = (idx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
        }
        localStorage.setItem("vs_last_key_idx", String(idx));
      } catch (e) {}

      var myKey = pool[idx];
      displayEl.textContent = myKey;

      function fallbackCopy(text) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
      }

      function markCopied() {
        if (!copyBtn || !copyTxt) return;
        copyBtn.classList.add("copied");
        copyTxt.textContent = "✔ সফলভাবে কপি হয়েছে!";
        setTimeout(function () {
          copyBtn.classList.remove("copied");
          copyTxt.textContent = "API Key কপি করুন";
        }, 2600);
      }

      if (copyBtn && !copyBtn.getAttribute("data-bound")) {
        copyBtn.setAttribute("data-bound", "1");
        copyBtn.addEventListener("click", function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(myKey).then(markCopied).catch(function () {
              fallbackCopy(myKey);
              markCopied();
            });
          } else {
            fallbackCopy(myKey);
            markCopied();
          }
        });
      }
    }

    initVsKeyDeliveryPage();
    window.addEventListener("load", initVsKeyDeliveryPage);
  })();

  // লিংকে #open-voter-slip থাকলে অটোমেটিক ভোটার স্লিপ টুল ওপেন হবে
  if (window.location.hash === "#open-voter-slip") {
    window.addEventListener("load", function () {
      setTimeout(function () {
        if (typeof openVoterSlipModal === "function") openVoterSlipModal();
      }, 200);
    });
  }
