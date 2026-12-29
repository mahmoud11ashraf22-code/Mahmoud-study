/* MAHMOUD STUDY - in-platform Qur'an reader (quran.js v1)
   Reads the day's wird (90-day plan) from the platform's own store,
   shows the actual mushaf pages inside the app, and marks the wird done
   through the platform's own functions (MSX.wirdDone / MSX.addPage).
   Pages are cached in localStorage so a page already read opens offline. */
(function () {
  'use strict';
  var V = 'quran-v11';
  if (window.__MSQ_VER === V) return;
  window.__MSQ_VER = V;

  var QP = { days: 90, total: 604, juz: 30 };
  var PAGE_API = 'https://api.alquran.cloud/v1/page/';
  var PAGE_API2 = 'https://api.quran.com/api/v4/verses/by_page/';
  var CACHE_P = 'msq_q_';
  var STORE = 'msq_state_v1';
  var TAFSIR_API = 'https://api.alquran.cloud/v1/ayah/';
  var BASMALA = '\u0628\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0644\u064e\u0651\u0647\u0650 \u0671\u0644\u0631\u064e\u0651\u062d\u0652\u0645\u064e\u0670\u0646\u0650 \u0671\u0644\u0631\u064e\u0651\u062d\u0650\u064a\u0645\u0650';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dkey(dt) { dt = dt || new Date(); return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
  function parseKey(k) { var p = String(k || '').split('-'); return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1); }
  function daysBetween(a, b) { return Math.round((parseKey(b) - parseKey(a)) / 86400000); }
  function ar(n) {
    var s = String(n), out = '', m = '٠١٢٣٤٥٦٧٨٩';
    for (var i = 0; i < s.length; i++) { var c = s.charAt(i); out += (c >= '0' && c <= '9') ? m.charAt(+c) : c; }
    return out;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ---------- platform store (same keys addons.js uses) ---------- */
  function uid() {
    try {
      var s = JSON.parse(localStorage.getItem('ms_sess') || 'null');
      if (!s) return '';
      var u = s.u || {}, id = u.id || u.phone || u.email || '';
      if (!id && s.a) {
        var p = JSON.parse(atob(String(s.a).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        id = p.sub || p.phone || '';
      }
      return String(id || '');
    } catch (e) { return ''; }
  }
  function storeKey() {
    var best = '', anon = '';
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('msx1:') === 0) { if (k === 'msx1:anon') anon = k; else best = k; }
      }
    } catch (e) { }
    return best || anon || ('msx1:' + (uid() || 'anon'));
  }
  function db() { try { return JSON.parse(localStorage.getItem(storeKey()) || '{}') || {}; } catch (e) { return {}; } }
  function saveDb(d) { try { localStorage.setItem(storeKey(), JSON.stringify(d)); } catch (e) { } }

  function plan() {
    var d = db(), q = d.qplan || {}, start = q.start || dkey();
    var raw = daysBetween(start, dkey()) + 1;
    if (!(raw >= 1)) raw = 1;
    var day = Math.min(raw, QP.days);
    var from = Math.floor((day - 1) * QP.total / QP.days) + 1;
    var to = Math.floor(day * QP.total / QP.days);
    var juz = Math.min(QP.juz, Math.floor((day - 1) * QP.juz / QP.days) + 1);
    var read = 0, st = parseKey(start), wird = d.wird || {};
    for (var i = 0; i < day; i++) {
      var dt = new Date(st.getTime()); dt.setDate(dt.getDate() + i);
      read += (((wird[dkey(dt)] || {}).pages) || 0);
    }
    if (read > QP.total) read = QP.total;
    var expected = Math.floor((day - 1) * QP.total / QP.days);
    var behind = Math.max(0, expected - read);
    var base = to - from + 1;
    return {
      day: day, rawDay: raw, from: from, to: to, juz: juz, start: start,
      read: read, behind: behind, pagesToday: base, target: base + behind,
      daysLeft: Math.max(0, QP.days - raw), finished: read >= QP.total
    };
  }

  /* ---------- local reader state ---------- */
  function st() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = {};
    if (!s.font) s.font = 27;
    if (!s.theme) s.theme = 'light';
    if (!s.counted || typeof s.counted !== 'object') s.counted = {};
    if (!s.lastPage) s.lastPage = 0;
    return s;
  }
  function saveSt(s) { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { } }

  /* ---------- page data: fetch once, cache on the device ---------- */
  function cacheGet(p) {
    try {
      var raw = localStorage.getItem(CACHE_P + p);
      if (!raw) return null;
      var o = JSON.parse(raw);
      return (o && o.a && o.a.length) ? o : null;
    } catch (e) { return null; }
  }
  function cachePut(p, o) {
    try {
      o.ts = Date.now();
      localStorage.setItem(CACHE_P + p, JSON.stringify(o));
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(CACHE_P) === 0) {
          var ts = 0;
          try { ts = (JSON.parse(localStorage.getItem(k)) || {}).ts || 0; } catch (e) { ts = 0; }
          keys.push({ k: k, ts: ts });
        }
      }
      if (keys.length > 14) {
        keys.sort(function (x, y) { return x.ts - y.ts; });
        for (var j = 0; j < keys.length - 14; j++) localStorage.removeItem(keys[j].k);
      }
    } catch (e) { }
  }
  function norm(ayahs, fallbackPage) {
    var out = [];
    for (var i = 0; i < ayahs.length; i++) {
      var a = ayahs[i] || {};
      var s = a.surah || {};
      out.push({
        p: a.page || fallbackPage,
        n: a.numberInSurah || a.verse_number || (i + 1),
        s: s.number || a.surah_number || 0,
        sn: s.name || a.surah_name || '',
        t: a.text || a.text_uthmani || '',
        sj: !!(a.sajda && a.sajda !== false),
        jz: a.juz || 0,
        gn: a.number || 0
      });
    }
    return out;
  }
  function loadPage(p) {
    var c = cacheGet(p);
    if (c) return Promise.resolve(c);
    function ok(res) {
      var ay = (res && res.data && res.data.ayahs) ? res.data.ayahs : null;
      if (!ay || !ay.length) throw new Error('bad data');
      var o = { p: p, a: norm(ay, p) };
      cachePut(p, o);
      return o;
    }
    return fetch(PAGE_API + p + '/quran-uthmani')
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(ok)
      .catch(function () {
        return fetch(PAGE_API2 + p + '?fields=text_uthmani&per_page=50&page=1')
          .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
          .then(function (res) {
            var vs = (res && res.verses) || [];
            if (!vs.length) throw new Error('bad data');
            var ay = vs.map(function (v) {
              var key = String(v.verse_key || '').split(':');
              return {
                page: p, numberInSurah: +key[1] || v.verse_number, text: v.text_uthmani, number: 0,
                surah: { number: +key[0] || 0, name: '' }
              };
            });
            return ok({ data: { ayahs: ay } });
          });
      });
  }

  /* ---------- render one page ---------- */
  function pageHtml(p, data, planInfo) {
    var ay = data.a.slice(0, 300), html = '', lastSurah = 0, lastPage = 0, juz = 0;
    var basmalaStripped = '';
    for (var i = 0; i < ay.length; i++) {
      var a = ay[i];
      if (a.p && a.p !== lastPage) { lastPage = a.p; }
      if (a.s !== lastSurah) {
        lastSurah = a.s;
        var nm = esc(a.sn || ('سورة ' + ar(a.s)));
        html += (a.n === 1)
          ? '<div class="msq-sura"><span class="msq-sura-in">' + nm + '</span><span class="msq-sura-n">' + ar(a.s) + '</span></div>'
          : '<div class="msq-sura msq-ctx">' + nm + '</div>';
      }
      var txt = a.t;
      if (a.n === 1 && a.s !== 1 && a.s !== 9 && txt.indexOf('\u0628\u0650\u0633\u0652\u0645\u0650') === 0) {
        var i2 = txt.indexOf('\u0671\u0644\u0631\u064e\u0651\u062d\u0650\u064a\u0645\u0650');
        if (i2 > 0 && i2 < 45) {
          var end = i2 + 9;
          basmalaStripped = txt.slice(0, end);
          txt = txt.slice(end).replace(/^\s+/, '');
          html += '<div class="msq-bsm">' + esc(basmalaStripped) + '</div>';
        }
      }
      html += '<span class="msq-ay' + (a.sj ? ' msq-sajda' : '') + '" data-gn="' + (a.gn || 0) + '">' + esc(txt) +
        '<span class="msq-an">' + ar(a.n) + '</span></span> ';
    }
    if (lastPage && lastPage !== p) { /* keep the requested page number in the footer */ }
    var isTarget = planInfo && p >= planInfo.from && p <= planInfo.to;
    var jz = (ay[0] && ay[0].jz) || juzLabel(p);
    var head = '<div class="msq-ph"><span>الجزء ' + ar(jz) + '</span><span>صفحة ' + ar(p) + '</span></div>';
    var foot = '<div class="msq-pf">' + (isTarget ? 'صفحة من ورد النهاردة' : 'صفحة ' + ar(p)) +
      ' · ' + ar(p) + ' من ' + ar(QP.total) + '</div>';
    var aud = '<div class="msq-aud">'
      + '<button class="msq-btn msq-pb" data-msq="play">▶ اسمع الصفحة</button>'
      + '<button class="msq-btn" data-msq="rep">تكرار ×١</button>'
      + '<button class="msq-btn" data-msq="memo">وضع الحفظ</button>'
      + '<span class="msq-now"></span></div>'
      + '<div class="msq-memo-note">وضع الحفظ: الآيات متغطية — دوس على الآية تظهر، ودوس تاني تتغطى.</div>'
      + '<div class="msq-tap-note">دوس على أي آية يفتح تفسيرها (التفسير الميسر)</div>';
    return '<div class="msq-page" data-page="' + p + '">' + head + '<div class="msq-txt">' + html + '</div>' + aud + foot + '</div>';
  }
  function juzLabel(p) { return Math.min(QP.juz, Math.floor((p - 1) * QP.juz / QP.total) + 1); }

  /* ---------- styles ---------- */
  var CSS = ''
    + '.msq-ov{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:#f7f1e2;color:#241d12;'
    + 'font-family:Cairo,-apple-system,Segoe UI,Tahoma,sans-serif;direction:rtl;-webkit-tap-highlight-color:transparent}'
    + '.msq-ov *{box-sizing:border-box}'
    + '.msq-dark{background:#0e1310;color:#f1ebdb}'
    + '.msq-head{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid rgba(0,0,0,.08);background:#fffdf6;flex:0 0 auto}'
    + '.msq-dark .msq-head{background:#141a16;border-color:rgba(255,255,255,.08)}'
    + '.msq-ht{flex:1;min-width:0;line-height:1.25}'
    + '.msq-ht b{display:block;font-size:15px}'
    + '.msq-ht span{display:block;font-size:11.5px;opacity:.72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.msq-btn{border:0;background:#efe4c8;color:#4a3a12;border-radius:12px;padding:8px 11px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer}'
    + '.msq-dark .msq-btn{background:#1e2721;color:#f0e6c8}'
    + '.msq-x{width:36px;height:36px;border-radius:12px;font-size:16px}'
    + '.msq-plan{flex:0 0 auto;display:flex;gap:6px;align-items:center;padding:8px 10px;font-size:11px;flex-wrap:wrap;'
    + 'background:#f2e8d1;border-bottom:1px solid rgba(0,0,0,.06)}'
    + '.msq-dark .msq-plan{background:#131a15;border-color:rgba(255,255,255,.06)}'
    + '.msq-chip{background:#fffdf6;border:1px solid rgba(0,0,0,.08);border-radius:999px;padding:4px 10px;font-weight:700}'
    + '.msq-dark .msq-chip{background:#1b231d;border-color:rgba(255,255,255,.08)}'
    + '.msq-chip b{color:#8a6a1f}.msq-dark .msq-chip b{color:#e9c778}'
    + '.msq-body{flex:1 1 auto;overflow-y:auto;overflow-x:hidden;padding:14px 12px 22px;-webkit-overflow-scrolling:touch}'
    + '.msq-page{max-width:760px;margin:0 auto;background:#fffdf6;border:1px solid #e6d9b8;border-radius:18px;padding:14px 14px 10px;'
    + 'box-shadow:0 10px 26px rgba(80,60,20,.10)}'
    + '.msq-dark .msq-page{background:#131a15;border-color:#243026;box-shadow:none}'
    + '.msq-ph{display:flex;justify-content:space-between;font-size:11px;opacity:.65;padding:0 2px 8px;border-bottom:1px dashed rgba(0,0,0,.12);margin-bottom:10px}'
    + '.msq-dark .msq-ph{border-color:rgba(255,255,255,.12)}'
    + '.msq-txt{font-family:"Amiri Quran","Scheherazade New","Traditional Arabic",serif;font-size:var(--msq-fs,27px);line-height:2.05;'
    + 'text-align:justify;text-align-last:center;direction:rtl;word-spacing:.06em}'
    + '.msq-ay{position:relative}'
    + '.msq-sajda{color:#8a3d00}.msq-dark .msq-sajda{color:#f0b47a}'
    + '.msq-an{display:inline-block;min-width:1.5em;height:1.5em;line-height:1.45em;border-radius:50%;border:1px solid #d8c184;'
    + 'color:#8a6a1f;font-family:Cairo,sans-serif;font-size:.46em;text-align:center;vertical-align:middle;margin:0 .16em;padding:0 .1em}'
    + '.msq-dark .msq-an{border-color:#4a4128;color:#e9c778}'
    + '.msq-sura{text-align:center;border:2px double #cdb77e;border-radius:12px;padding:7px 10px;margin:12px 0;background:#f7eeda;'
    + 'display:flex;align-items:center;justify-content:center;gap:8px;font-size:15px;font-weight:700}'
    + '.msq-dark .msq-sura{background:#182019;border-color:#3a4535}'
    + '.msq-sura-n{font-size:11px;opacity:.6;border:1px solid currentColor;border-radius:999px;padding:1px 7px}'
    + '.msq-bsm{text-align:center;font-size:1.02em;margin:6px 0 10px;opacity:.92}'
    + '.msq-ctx{border:0;background:transparent;font-size:12px;font-weight:700;opacity:.6;margin:2px 0 8px;padding:0}'
    + '.msq-aud{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:12px 0 0;padding-top:10px;border-top:1px dashed rgba(0,0,0,.12)}'
    + '.msq-dark .msq-aud{border-color:rgba(255,255,255,.12)}'
    + '.msq-aud .msq-btn{font-size:12px!important;padding:7px 10px!important}'
    + '.msq-now{font-size:11.5px;opacity:.65;font-weight:700}'
    + '.msq-ay.on{background:#fdf0c9;border-radius:6px;box-shadow:0 0 0 3px #fdf0c9}'
    + '.msq-memo .msq-txt{display:flex;flex-direction:column;gap:8px;text-align:right}'
    + '.msq-memo .msq-ay{display:block;position:relative;background:#f1e5c8;border:1px dashed #d9c48a;border-radius:12px;'
    + 'padding:12px 14px;color:transparent!important;cursor:pointer;box-shadow:none;min-height:3em;line-height:1.9}'
    + '.msq-memo .msq-ay::after{content:"دوس للكشف";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;'
    + 'color:#8a6a1f;font-family:Cairo,sans-serif;font-size:11.5px;font-weight:700;opacity:.65}'
    + '.msq-memo .msq-ay.rev{background:#fffdf6;border-style:solid;color:inherit!important}'
    + '.msq-memo .msq-ay.rev::after{content:none}'
    + '.msq-dark .msq-memo .msq-ay{background:#1b2419;border-color:#3a4535}'
    + '.msq-dark .msq-memo .msq-ay.rev{background:#131a15}'
    + '.msq-memo-note{display:none;font-size:11.5px;opacity:.7;margin:6px 0 0}'
    + '.msq-memo .msq-memo-note{display:block}'
    + '.msq-taf-h{font-size:13px;font-weight:800;opacity:.7;margin-bottom:8px}'
    + '.msq-taf-a{font-family:"Amiri Quran","Scheherazade New",serif;font-size:19px;line-height:1.95;padding:10px 12px;border-radius:12px;background:#f6ecd6;margin-bottom:10px}'
    + '.msq-dark .msq-taf-a{background:#1b231d}'
    + '.msq-taf-b{font-size:13.5px;line-height:1.95}'
    + '.msq-tap-note{font-size:11px;opacity:.55;text-align:center;margin:8px 0 0}'
    + '#msqMoreCard{margin-bottom:10px}'
    + '#msqMoreCard .row{cursor:pointer}'
    + '#msqMoreCard .msq-more-sub{margin:2px 0 0;font-size:12px;opacity:.7}'
    + '.msq-dark .msq-ay.on{background:#2a3520;box-shadow:0 0 0 3px #2a3520}'
    + '.msq-hbtn{background-color:#1f8f5f!important;color:#fff!important;border:0!important;font-size:12.5px!important;padding:8px 10px!important}'
    + '.msq-pf{text-align:center;font-size:11px;opacity:.55;padding-top:10px;margin-top:10px;border-top:1px dashed rgba(0,0,0,.12);font-family:Cairo,sans-serif}'
    + '.msq-dark .msq-pf{border-color:rgba(255,255,255,.12)}'
    + '.msq-foot{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:10px 12px;background:#fffdf6;border-top:1px solid rgba(0,0,0,.08)}'
    + '.msq-dark .msq-foot{background:#141a16;border-color:rgba(255,255,255,.08)}'
    + '.msq-foot .msq-btn{flex:1}'
    + '.msq-pgl{flex:0 0 auto;font-size:12px;font-weight:700;opacity:.75;min-width:82px;text-align:center}'
    + '.msq-done{background:#1f8f5f!important;color:#fff!important}'
    + '.msq-done[disabled]{opacity:.55}'
    + '.msq-load{text-align:center;padding:34px 12px;font-size:13px;opacity:.7}'
    + '.msq-spin{display:inline-block;width:18px;height:18px;border:2px solid rgba(0,0,0,.18);border-top-color:#8a6a1f;border-radius:50%;'
    + 'animation:msqsp .8s linear infinite;vertical-align:-4px;margin-inline-end:8px}'
    + '@keyframes msqsp{to{transform:rotate(360deg)}}'
    + '.msq-fab{position:fixed;left:12px;bottom:86px;z-index:2147482000;display:flex;align-items:center;gap:6px;border:0;'
    + 'background:linear-gradient(135deg,#1f8f5f,#137a4d);color:#fff;border-radius:999px;padding:9px 14px;font-family:Cairo,sans-serif;'
    + 'font-size:13px;font-weight:800;box-shadow:0 8px 22px rgba(15,90,60,.35);cursor:pointer}'
    + '.msq-fab:active{transform:scale(.97)}'
    + '.msq-inbtn{display:flex;align-items:center;gap:10px;width:100%;text-align:right;border:0;border-radius:16px;padding:13px 14px;'
    + 'background:linear-gradient(135deg,#1f8f5f,#12724a);color:#fff;font-family:Cairo,sans-serif;font-size:14px;font-weight:800;cursor:pointer;margin:0 0 10px}'
    + '.msq-inbtn small{display:block;font-size:11px;font-weight:600;opacity:.85;margin-top:2px}'
    + '.msq-sheet{position:absolute;inset:auto 0 0 0;background:#fffdf6;border-radius:20px 20px 0 0;padding:14px 14px 20px;'
    + 'box-shadow:0 -12px 30px rgba(0,0,0,.18);max-height:74%;overflow:auto}'
    + '.msq-dark .msq-sheet{background:#141a16}'
    + '.msq-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}'
    + '.msq-lbl{font-size:12px;font-weight:800;opacity:.7;width:100%}'
    + '.msq-in{flex:1;min-width:90px;border:1px solid #d8cbb0;border-radius:12px;padding:9px 11px;font-family:inherit;font-size:14px;background:#fff;color:#241d12}'
    + '.msq-dark .msq-in{background:#1b231d;border-color:#2c3830;color:#f1ebdb}'
    + '.msq-week{display:flex;flex-direction:column;gap:4px;font-size:12.5px}'
    + '.msq-wk-row{display:flex;justify-content:space-between;padding:6px 10px;border-radius:10px;background:#f6ecd6}'
    + '.msq-wk-row.on{background:#1f8f5f;color:#fff;font-weight:800}'
    + '.msq-dark .msq-wk-row{background:#1b231d}'
    + '.msq-dark .msq-wk-row.on{background:#1f8f5f;color:#fff}'
    + '.msq-jz{display:flex;gap:6px;flex-wrap:wrap}'
    + '.msq-jz button{width:38px;height:34px;border-radius:10px;border:1px solid #d8cbb0;background:#fffdf6;font-family:inherit;font-size:12px;font-weight:700;cursor:pointer;color:#241d12}'
    + '.msq-dark .msq-jz button{background:#1b231d;border-color:#2c3830;color:#f1ebdb}'
    + '.msq-jz button.on{background:#1f8f5f;border-color:#1f8f5f;color:#fff}'
    + '.msq-celebrate{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;background:rgba(10,20,14,.55);padding:20px}'
    + '.msq-cele{background:#fffdf6;border-radius:22px;padding:22px;text-align:center;max-width:340px;font-family:Cairo,sans-serif}'
    + '.msq-dark .msq-cele{background:#16201a;color:#f1ebdb}'
    + '.msq-cele h3{margin:6px 0 6px;font-size:19px}.msq-cele p{margin:0 0 14px;font-size:13px;opacity:.75;line-height:1.7}'
    + '.msq-cele .msq-big{font-size:46px;line-height:1}'
    /* the platform styles bare buttons hard (html[data-ds=b]... button !important);
       id-level selectors with !important win over it */
    + '#msqOv button{background-image:none!important;box-shadow:none!important;text-shadow:none!important;letter-spacing:0!important;font-family:Cairo,-apple-system,Segoe UI,Tahoma,sans-serif!important}'
    + '#msqOv .msq-btn{background-color:#efe4c8!important;background-image:none!important;color:#4a3a12!important;border:0!important}'
    + '#msqOv.msq-dark .msq-btn{background-color:#1e2721!important;color:#f0e6c8!important}'
    + '#msqOv .msq-done{background-color:#1f8f5f!important;background-image:none!important;color:#fff!important}'
    + '#msqOv .msq-hbtn{background-color:#1f8f5f!important;background-image:none!important;color:#fff!important}'
    + '#msqOv .msq-x{background-color:#efe4c8!important;background-image:none!important;color:#4a3a12!important}'
    + '#msqOv.msq-dark .msq-x{background-color:#1e2721!important;color:#f0e6c8!important}'
    + '#msqOv .msq-jz button{background-image:none!important;background-color:#fffdf6!important;color:#241d12!important}'
    + '#msqOv.msq-dark .msq-jz button{background-color:#1b231d!important;color:#f1ebdb!important}'
    + '#msqOv .msq-jz button.on{background-color:#1f8f5f!important;color:#fff!important}'
    + '#msqOv .msq-in{background-image:none!important}'
    + '#msqFab{background-image:linear-gradient(135deg,#1f8f5f,#137a4d)!important;background-color:#1f8f5f!important;color:#fff!important;border:0!important}'
    + '#msqInBtn{background-image:linear-gradient(135deg,#1f8f5f,#12724a)!important;background-color:#1f8f5f!important;color:#fff!important;border:0!important}'
    + '#msqHomeCard{display:block;padding:14px 15px;border-radius:18px;margin:10px 0;background:linear-gradient(135deg,#12724a,#1f8f5f 55%,#2aa06a);color:#fff;border:0!important}'
    + '#msqHomeCard .msq-hc-h{display:flex;align-items:center;justify-content:space-between;font-size:14px;font-weight:800}'
    + '#msqHomeCard .msq-hc-p{font-size:11px;font-weight:700;opacity:.85;background:rgba(255,255,255,.16);border-radius:999px;padding:3px 9px}'
    + '#msqHomeCard .msq-hc-b{font-size:12px;margin:6px 0 10px;opacity:.95;line-height:1.6}'
    + '#msqHomeCard .msq-hc-b b{color:#ffe9a8}'
    + '#msqHomeCard .msq-hc-btn{width:100%;border:0;border-radius:12px;padding:10px;background:#fffdf6!important;color:#12724a!important;font-family:Cairo,sans-serif;font-weight:800;font-size:13px;cursor:pointer}'
    ;

  function injectCss() {
    if (document.getElementById('msq-css')) return;
    var s = document.createElement('style');
    s.id = 'msq-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function injectFont() {
    if (document.getElementById('msq-font')) return;
    var l = document.createElement('link');
    l.id = 'msq-font'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap';
    document.head.appendChild(l);
  }

  /* ---------- overlay ---------- */
  var ov = null, refs = {}, cur = 0, busy = false, opened = false;

  function build() {
    if (ov) return;
    injectCss(); injectFont();
    ov = document.createElement('div');
    ov.className = 'msq-ov';
    ov.id = 'msqOv';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-label', 'قارئ المصحف');
    ov.innerHTML = ''
      + '<div class="msq-head">'
      + '  <button class="msq-btn msq-x" id="msqClose" aria-label="إغلاق">✕</button>'
      + '  <div class="msq-ht"><b>ورد القرآن</b><span id="msqSub">المصحف الشريف</span></div>'
      + '  <button class="msq-btn msq-hbtn" id="msqFin">✓ خلصت</button>'
      + '  <button class="msq-btn" id="msqTools">Aa</button>'
      + '</div>'
      + '<div class="msq-plan" id="msqPlan"></div>'
      + '<div class="msq-body" id="msqBody"><div class="msq-load"><span class="msq-spin"></span>بجيب الصفحة…</div></div>'
      + '<div class="msq-foot">'
      + '  <button class="msq-btn" id="msqPrev">‹ السابق</button>'
      + '  <div class="msq-pgl" id="msqPgl">—</div>'
      + '  <button class="msq-btn" id="msqNext">التالي ›</button>'
      + '</div>';
    document.body.appendChild(ov);
    refs = {
      sub: ov.querySelector('#msqSub'), plan: ov.querySelector('#msqPlan'),
      body: ov.querySelector('#msqBody'), pgl: ov.querySelector('#msqPgl'),
      prev: ov.querySelector('#msqPrev'), next: ov.querySelector('#msqNext')
    };
    ov.querySelector('#msqClose').onclick = close;
    refs.prev.onclick = function () { go(cur - 1); };
    refs.next.onclick = function () { go(cur + 1); };
    ov.querySelector('#msqTools').onclick = sheet;
    ov.querySelector('#msqFin').onclick = finish;
    ov.addEventListener('click', function (e) { e.stopPropagation(); }, false);
    ov.addEventListener('touchstart', onTS, { passive: true });
    ov.addEventListener('touchend', onTE, { passive: true });
    document.addEventListener('keydown', onKey);
    applyTheme();
  }
  var tsX = 0, tsY = 0;
  function onTS(e) { if (!e.touches || !e.touches[0]) return; tsX = e.touches[0].clientX; tsY = e.touches[0].clientY; }
  function onTE(e) {
    if (!e.changedTouches || !e.changedTouches[0]) return;
    var dx = e.changedTouches[0].clientX - tsX, dy = e.changedTouches[0].clientY - tsY;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    go(dx > 0 ? cur - 1 : cur + 1);
  }
  function onKey(e) {
    if (!opened) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') go(cur + 1);
    else if (e.key === 'ArrowRight') go(cur - 1);
  }
  function applyTheme() {
    var s = st();
    ov.classList.toggle('msq-dark', s.theme === 'dark');
    ov.style.setProperty('--msq-fs', s.font + 'px');
  }
  function close() {
    opened = false;
    if (ov) ov.style.display = 'none';
    if (document.body) document.body.style.overflow = '';
    var f = document.getElementById('msqFab');
    if (f) f.style.display = '';
  }

  /* ---------- plan strip ---------- */
  function paintPlan() {
    if (!refs.plan) return;
    var q = plan();
    var parts = [];
    var doneToday = (st().counted[dkey()] || []).length;
    parts.push('<span class="msq-chip">يوم <b>' + ar(q.day) + '/' + ar(QP.days) + '</b></span>');
    parts.push('<span class="msq-chip">الجزء <b>' + ar(q.juz) + '</b></span>');
    parts.push('<span class="msq-chip">صفحات <b>' + ar(q.from) + '–' + ar(q.to) + '</b></span>');
    parts.push('<span class="msq-chip">النهاردة <b>' + ar(Math.min(doneToday, q.target)) + '/' + ar(q.target) + '</b></span>');
    parts.push('<span class="msq-chip">الخطة <b>' + ar(q.read) + '/' + ar(QP.total) + '</b></span>');
    if (q.behind > 0) parts.push('<span class="msq-chip">متأخر <b>' + ar(q.behind) + '</b></span>');
    if (q.finished) parts.push('<span class="msq-chip">🎉 ختمت المصحف</span>');
    refs.plan.innerHTML = parts.join('');
    refs.sub.textContent = 'يوم ' + ar(q.day) + ' من الخطة · الجزء ' + ar(q.juz) + ' · صفحة ' + ar(q.from) + ' لـ ' + ar(q.to);
  }

  /* ---------- reading ---------- */
  function markRead(p) {
    if (!p) return;
    var q = plan();
    var s = st(), today = dkey();
    s.counted[today] = s.counted[today] || [];
    if (s.counted[today].indexOf(p) >= 0) return;
    s.counted[today].push(p);
    saveSt(s);
    try {
      if (window.MSX && typeof window.MSX.addPage === 'function') window.MSX.addPage(1);
      else {
        var d = db();
        d.wird = d.wird || {};
        d.wird[today] = d.wird[today] || { pages: 0, adh: {} };
        d.wird[today].pages = (d.wird[today].pages || 0) + 1;
        saveDb(d);
      }
    } catch (e) { }
    paintPlan();
    var done = (s.counted[today] || []).length;
    if (q.target && done >= q.target) toastDone();
  }

  /* quietly fetch the rest of today's pages so moving between them is instant */
  function prefetch(from, to) {
    var list = [], p;
    for (p = from; p <= to; p++) if (!cacheGet(p)) list.push(p);
    if (!list.length) return;
    var i = 0;
    (function step() {
      if (i >= list.length) return;
      var pg = list[i++];
      loadPage(pg).then(step).catch(step);
    })();
  }

  function go(p) {
    if (busy) return;
    if (p < 1) p = 1;
    if (p > QP.total) p = QP.total;
    if (p === cur) return;
    if (cur) markRead(cur);
    showPage(p, true);
  }
  function showPage(p, scrollTop) {
    if (!ov) return;
    cur = p;
    busy = true;
    var s = st(); s.lastPage = p; saveSt(s);
    refs.pgl.textContent = 'صفحة ' + ar(p);
    refs.prev.disabled = p <= 1;
    refs.next.disabled = p >= QP.total;
    if (!cacheGet(p)) refs.body.innerHTML = '<div class="msq-load"><span class="msq-spin"></span>بجيب صفحة ' + ar(p) + '…</div>';
    loadPage(p).then(function (data) {
      if (cur !== p) { busy = false; return; }
      refs.body.innerHTML = pageHtml(p, data, plan());
      if (scrollTop) refs.body.scrollTop = 0;
      wireAudio();
      busy = false;
      paintPlan();
      addDoneBtn();
    }).catch(function (err) {
      busy = false;
      refs.body.innerHTML = '<div class="msq-load">مش قادر أجيب الصفحة دلوقتي — اتأكد من الإنترنت وجرب تاني.'
        + '<div style="margin-top:12px"><button class="msq-btn" id="msqRetry">حاول تاني</button></div></div>';
      var b = ov.querySelector('#msqRetry');
      if (b) b.onclick = function () { showPage(p, true); };
    });
  }

  /* ---------- recitation (ayah by ayah, with repeat for memorising) ---------- */
  var audioEl = null, audioQ = [], audioI = 0, reps = 1, repLeft = 1, audioOn = false;
  function ensureAudio() {
    if (audioEl) return audioEl;
    audioEl = document.createElement('audio');
    audioEl.preload = 'none';
    audioEl.addEventListener('ended', function () {
      if (!audioOn) return;
      repLeft--;
      if (repLeft > 0) { try { audioEl.play(); } catch (e) { } return; }
      audioI++;
      if (audioI >= audioQ.length) { stopAudio(); return; }
      playCur();
    });
    document.body.appendChild(audioEl);
    return audioEl;
  }
  function playCur() {
    if (audioI < 0) audioI = 0;
    if (audioI >= audioQ.length) { stopAudio(); return; }
    var it = audioQ[audioI];
    for (var i = 0; i < audioQ.length; i++) audioQ[i].el.classList.remove('on');
    it.el.classList.add('on');
    try { it.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { }
    repLeft = reps;
    var a = ensureAudio();
    a.src = 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/' + it.gn + '.mp3';
    var pr = a.play();
    if (pr && pr.catch) pr.catch(function () { });
    paintNow();
  }
  function startAudio() {
    audioOn = true;
    var b = refs.body.querySelector('[data-msq=play]');
    if (b) b.textContent = '⏸ وقف';
    playCur();
  }
  function stopAudio(silent) {
    audioOn = false;
    if (audioEl) { try { audioEl.pause(); audioEl.removeAttribute('src'); audioEl.load(); } catch (e) { } }
    if (!silent) {
      var b = refs.body.querySelector('[data-msq=play]');
      if (b) b.textContent = '▶ اسمع الصفحة';
      var on = refs.body.querySelectorAll('.msq-ay.on');
      for (var i = 0; i < on.length; i++) on[i].classList.remove('on');
      paintNow();
    }
  }
  function paintNow() {
    var n = refs.body.querySelector('.msq-now');
    if (!n) return;
    if (!audioOn || !audioQ[audioI]) { n.textContent = ''; return; }
    var an = audioQ[audioI].el.querySelector('.msq-an');
    n.textContent = 'بيقرأ آية ' + (an ? an.textContent : '') + (reps > 1 ? ' · تكرار ×' + ar(reps) : '');
  }

  /* ---------- tafsir (التفسير الميسر) ---------- */
  function tafsirGet(gn) { try { return localStorage.getItem('msq_t_' + gn) || ''; } catch (e) { return ''; } }
  function tafsirPut(gn, t) { try { localStorage.setItem('msq_t_' + gn, t); } catch (e) { } }
  function openTafsir(gn, ayahText) {
    if (!ov) return;
    var old = ov.querySelector('.msq-tafsir');
    if (old) old.remove();
    var sh = document.createElement('div');
    sh.className = 'msq-sheet msq-tafsir';
    sh.innerHTML = '<div class="msq-taf-h">التفسير الميسر</div>'
      + '<div class="msq-taf-a">' + esc(ayahText) + '</div>'
      + '<div class="msq-taf-b" id="msqTafB"><span class="msq-spin"></span>بجيب التفسير…</div>'
      + '<button class="msq-btn" id="msqTafX" style="width:100%;margin-top:12px">إغلاق</button>';
    ov.appendChild(sh);
    sh.querySelector('#msqTafX').onclick = function () { sh.remove(); };
    var b = sh.querySelector('#msqTafB');
    var cached = tafsirGet(gn);
    if (cached) { b.textContent = cached; return; }
    fetch(TAFSIR_API + gn + '/ar.muyassar')
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var t = (j && j.data && j.data.text) || '';
        if (!t) throw new Error('empty');
        tafsirPut(gn, t);
        b.textContent = t;
      })
      .catch(function () {
        b.innerHTML = 'مش قادر أجيب التفسير دلوقتي.';
        var rb = document.createElement('button');
        rb.className = 'msq-btn';
        rb.style.cssText = 'margin-inline-start:8px;padding:6px 10px';
        rb.textContent = 'حاول تاني';
        rb.onclick = function () { openTafsir(gn, ayahText); };
        b.appendChild(rb);
      });
  }

  function wireAudio() {
    var page = refs.body.querySelector('.msq-page');
    if (!page) return;
    stopAudio(true);
    var els = page.querySelectorAll('.msq-ay[data-gn]');
    audioQ = []; audioI = 0; audioOn = false;
    for (var i = 0; i < els.length; i++) {
      var gn = parseInt(els[i].getAttribute('data-gn'), 10);
      if (gn > 0) audioQ.push({ el: els[i], gn: gn });
    }
    var pb = page.querySelector('[data-msq=play]'), rb = page.querySelector('[data-msq=rep]');
    if (pb) {
      if (audioQ.length) pb.onclick = function () { audioOn ? stopAudio() : startAudio(); };
      else pb.style.display = 'none';
    }
    if (rb) {
      rb.textContent = 'تكرار ×' + ar(reps);
      rb.onclick = function () { reps = reps === 1 ? 3 : (reps === 3 ? 5 : 1); rb.textContent = 'تكرار ×' + ar(reps); repLeft = reps; paintNow(); };
    }
    var mb = page.querySelector('[data-msq=memo]');
    if (mb) mb.onclick = function () { page.classList.toggle('msq-memo'); };
    var txt = page.querySelector('.msq-txt');
    if (txt) txt.onclick = function (e) {
      var ay = e.target && e.target.closest ? e.target.closest('.msq-ay') : null;
      if (!ay) return;
      if (page.classList.contains('msq-memo')) { ay.classList.toggle('rev'); return; }
      var gn = parseInt(ay.getAttribute('data-gn'), 10);
      if (!gn) return;
      var copy = ay.cloneNode(true);
      var an = copy.querySelector('.msq-an');
      if (an) an.remove();
      openTafsir(gn, (copy.textContent || '').trim());
    };
  }

  function addDoneBtn() {
    if (!refs.body) return;
    var old = refs.body.querySelector('.msq-donebar');
    if (old) old.remove();
    var q = plan();
    var bar = document.createElement('div');
    bar.className = 'msq-donebar';
    bar.style.cssText = 'max-width:760px;margin:14px auto 0;display:flex;gap:8px';
    var b = document.createElement('button');
    b.className = 'msq-btn msq-done';
    b.style.cssText = 'flex:1;padding:13px;font-size:14px';
    b.textContent = 'خلصت ورد النهاردة (' + ar(q.target) + ' صفحة) ✓';
    b.onclick = finish;
    bar.appendChild(b);
    refs.body.appendChild(bar);
  }

  /* ---------- finishing ---------- */
  function markAllToday() {
    var q = plan(), s = st(), today = dkey();
    s.counted[today] = s.counted[today] || [];
    for (var p = q.from; p <= q.to; p++) if (s.counted[today].indexOf(p) < 0) s.counted[today].push(p);
    saveSt(s);
  }
  function finish() {
    var q = plan();
    markAllToday();
    try {
      if (window.MSX && typeof window.MSX.wirdDone === 'function') window.MSX.wirdDone(q.target);
      else {
        var d = db();
        d.wird = d.wird || {};
        var k = dkey();
        d.wird[k] = d.wird[k] || { pages: 0, adh: {} };
        if ((d.wird[k].pages || 0) < q.target) d.wird[k].pages = q.target;
        saveDb(d);
      }
    } catch (e) { }
    paintPlan();
    celebrate('تمّ الورد ✓', 'خلّصت ورد النهاردة (' + ar(q.target) + ' صفحة). خطة الـ٩٠ يوم اتحدّثت، والسلسلة بقت ' + ar(q.day) + ' يوم على الخطة.', '📖');
  }
  function toastDone() {
    if (document.getElementById('msqCele')) return;
    celebrate('ورد النهاردة خلص ✓', 'قرأت ' + ar(plan().target) + ' صفحة النهاردة. سجّلتهم في خطتك.', '✅');
  }
  function celebrate(title, text, icon) {
    var c = document.createElement('div');
    c.className = 'msq-celebrate';
    c.id = 'msqCele';
    c.innerHTML = '<div class="msq-cele"><div class="msq-big">' + icon + '</div><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>'
      + '<button class="msq-btn msq-done" id="msqCeleOk" style="width:100%;padding:12px">تمام</button></div>';
    (ov || document.body).appendChild(c);
    c.querySelector('#msqCeleOk').onclick = function () { c.remove(); };
    c.onclick = function (e) { if (e.target === c) c.remove(); };
  }

  /* ---------- settings / jump sheet ---------- */
  function sheet() {
    if (!ov) return;
    var old = ov.querySelector('.msq-sheet'); if (old) { old.remove(); return; }
    var q = plan(), s = st();
    var jz = '';
    for (var j = 1; j <= QP.juz; j++) jz += '<button data-j="' + j + '" class="' + (j === q.juz ? 'on' : '') + '">' + ar(j) + '</button>';
    var sh = document.createElement('div');
    sh.className = 'msq-sheet';
    sh.innerHTML = ''
      + '<div class="msq-row"><span class="msq-lbl">حجم الخط</span>'
      + '<button class="msq-btn" id="msqFm">أ −</button><button class="msq-btn" id="msqFp">أ +</button>'
      + '<button class="msq-btn" id="msqTh">' + (s.theme === 'dark' ? 'وضع فاتح' : 'وضع ليلي') + '</button></div>'
      + '<div class="msq-row"><span class="msq-lbl">روح لصفحة</span>'
      + '<input class="msq-in" id="msqJump" type="number" min="1" max="' + QP.total + '" placeholder="' + ar(q.from) + '">'
      + '<button class="msq-btn" id="msqGo">افتح</button></div>'
      + '<div class="msq-row"><span class="msq-lbl">الجزء (اضغط جزء تفتح أول صفحة فيه)</span><div class="msq-jz" id="msqJz">' + jz + '</div></div>'
      + '<div class="msq-row" style="flex-direction:column;align-items:stretch"><span class="msq-lbl">خطة الأسبوع الجاي</span>'
      + '<div class="msq-week" id="msqWeek"></div></div>'
      + '<div class="msq-row"><button class="msq-btn" id="msqToday" style="flex:1">ارجع لورد النهاردة (صفحة ' + ar(q.from) + ')</button></div>';
    ov.appendChild(sh);
    var wk = sh.querySelector('#msqWeek');
    if (wk) {
      var rows = '', base = q.day;
      for (var i = 0; i < 7; i++) {
        var dN = Math.min(base + i, QP.days);
        var f = Math.floor((dN - 1) * QP.total / QP.days) + 1;
        var t2 = Math.floor(dN * QP.total / QP.days);
        if (t2 < f) t2 = f;
        var lbl = i === 0 ? 'النهاردة' : (i === 1 ? 'بكرة' : 'يوم ' + ar(dN));
        rows += '<div class="msq-wk-row' + (i === 0 ? ' on' : '') + '"><span>' + lbl + '</span><span>صفحة ' + ar(f) + '–' + ar(t2) + '</span></div>';
        if (dN >= QP.days) break;
      }
      wk.innerHTML = rows;
    }
    sh.querySelector('#msqFm').onclick = function () { setFont(-1); };
    sh.querySelector('#msqFp').onclick = function () { setFont(1); };
    sh.querySelector('#msqTh').onclick = function () {
      var x = st(); x.theme = x.theme === 'dark' ? 'light' : 'dark'; saveSt(x); applyTheme();
      this.textContent = x.theme === 'dark' ? 'وضع فاتح' : 'وضع ليلي';
    };
    sh.querySelector('#msqGo').onclick = function () {
      var v = parseInt(sh.querySelector('#msqJump').value, 10);
      if (v >= 1 && v <= QP.total) { sh.remove(); go(v); }
    };
    sh.querySelector('#msqToday').onclick = function () { sh.remove(); go(plan().from); };
    sh.querySelector('#msqJz').addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.getAttribute) return;
      var j = parseInt(t.getAttribute('data-j'), 10);
      if (!j) return;
      sh.remove();
      go(Math.floor((j - 1) * QP.total / QP.juz) + 1);
    });
  }
  function setFont(delta) {
    var s = st();
    s.font = Math.max(20, Math.min(44, (s.font || 27) + delta * 2));
    saveSt(s);
    if (ov) ov.style.setProperty('--msq-fs', s.font + 'px');
  }

  /* ---------- open ---------- */
  function open(page) {
    build();
    opened = true;
    ov.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    var f = document.getElementById('msqFab'); if (f) f.style.display = 'none';
    applyTheme();
    paintPlan();
    var s = st();
    var q = plan();
    var start = page || s.lastPage || q.from;
    if (page && page >= 1 && page <= QP.total) start = page;
    cur = 0;
    showPage(start, true);
    setTimeout(function () { try { prefetch(q.from, q.to); } catch (e) { } }, 1500);
  }
  window.msqOpen = open;
  window.msqOpenQuran = open;
  window.msqMoreTile = moreTile;

  /* ---------- entry points ---------- */
  function loggedIn() {
    try { if (localStorage.getItem('ms_sess')) return true; } catch (e) { }
    return !!uid();
  }
  function gateVisible() {
    var g = document.getElementById('authGate');
    if (!g) return false;
    try {
      var cs = getComputedStyle(g);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && g.getClientRects().length > 0;
    } catch (e) { return false; }
  }
  function fab() {
    var b = document.getElementById('msqFab');
    var show = loggedIn() && !gateVisible() && !opened;
    if (!show) { if (b) b.style.display = 'none'; return; }
    if (!b) {
      b = document.createElement('button');
      b.id = 'msqFab';
      b.className = 'msq-fab';
      b.type = 'button';
      b.innerHTML = '<span>📖</span><span>المصحف</span>';
      b.onclick = function () { open(); };
      document.body.appendChild(b);
    }
    b.style.display = '';
  }
  function sectionButton() {
    var sec = document.getElementById('msx-wird');
    if (!sec || !sec.getClientRects().length) return;
    if (sec.querySelector('.msq-inbtn')) return;
    var q = plan();
    var btn = document.createElement('button');
    btn.className = 'msq-inbtn';
    btn.id = 'msqInBtn';
    btn.type = 'button';
    btn.innerHTML = '<span style="font-size:22px">📖</span><span style="flex:1">اقرأ ورد النهاردة جوه المنصة'
      + '<small>الجزء ' + ar(q.juz) + ' · صفحة ' + ar(q.from) + ' لـ ' + ar(q.to) + ' · خلّصت ' + ar(Math.min((st().counted[dkey()] || []).length, q.target)) + ' من ' + ar(q.target) + '</small></span><span>›</span>';
    btn.onclick = function () { open(q.from); };
    sec.insertBefore(btn, sec.firstChild);
  }

  /* ---------- home card ---------- */
  function homeCard() {
    var home = document.getElementById('home');
    if (!home || !home.getClientRects().length) return;
    var q = plan();
    var done = Math.min((st().counted[dkey()] || []).length, q.target);
    var el = document.getElementById('msqHomeCard');
    if (!el) {
      el = document.createElement('div');
      el.id = 'msqHomeCard';
      el.innerHTML = '<div class="msq-hc-h"><span>📖 ورد النهاردة</span><span class="msq-hc-p" id="msqHcP"></span></div>'
        + '<div class="msq-hc-b" id="msqHcB"></div>'
        + '<button class="msq-hc-btn" id="msqHcBtn" type="button">اقرأ الجزء دلوقتي ›</button>';
      el.querySelector('#msqHcBtn').onclick = function () { open(plan().from); };
    }
    if (!home.contains(el)) {
      var kids = home.children;
      if (kids.length > 1) home.insertBefore(el, kids[1]); else home.appendChild(el);
    }
    var p = document.getElementById('msqHcP'), b = document.getElementById('msqHcB');
    var sig = q.day + '|' + q.juz + '|' + q.from + '|' + q.to + '|' + done + '|' + q.target;
    if (p && p.textContent !== ('يوم ' + ar(q.day) + ' من ' + ar(QP.days))) p.textContent = 'يوم ' + ar(q.day) + ' من ' + ar(QP.days);
    if (b && b.getAttribute('data-sig') !== sig) {
      b.setAttribute('data-sig', sig);
      b.innerHTML = 'الجزء ' + ar(q.juz) + ' · صفحة ' + ar(q.from) + ' لـ ' + ar(q.to)
        + ' · خلّصت <b>' + ar(done) + '</b> من ' + ar(q.target) + ' صفحة';
    }
  }


  /* ---------- «المزيد» tile ---------- */
  var moreDone = false;
  function moreTile() {
    if (moreDone) return;
    var more = document.getElementById('more');
    if (!more || !more.getClientRects().length) return;
    if (document.getElementById('msqMoreCard')) { moreDone = true; return; }
    moreDone = true;
    var q = plan();
    var card = document.createElement('div');
    card.className = 'card msq-more';
    card.id = 'msqMoreCard';
    card.innerHTML = '<div class="row" id="msqMoreRow"><h2>📖 المصحف — اقرأ ورد النهاردة</h2><b class="gold">›</b></div>'
      + '<p class="msq-more-sub">الجزء ' + ar(q.juz) + ' · صفحة ' + ar(q.from) + ' لـ ' + ar(q.to) + ' — قراءة جوه المنصة</p>';
    card.querySelector('#msqMoreRow').onclick = function () { open(plan().from); };
    more.insertBefore(card, more.firstChild);
  }

  function tick() {
    try { fab(); sectionButton(); moreTile(); } catch (e) { }
  }
  function deepLink() {
    try {
      var h = String(location.hash || ''), q = String(location.search || '');
      if (/quran/i.test(h) || /[?&]quran/i.test(q)) {
        var m = q.match(/[?&]page=(\d+)/);
        setTimeout(function () { open(m ? +m[1] : 0); }, 350);
      }
    } catch (e) { }
  }
  function init() {
    injectCss();
    tick();
    setInterval(tick, 1500);
    try {
      var pending = null;
      new MutationObserver(function () {
        if (pending) return;
        pending = setTimeout(function () { pending = null; tick(); }, 400);
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { }
    document.addEventListener('visibilitychange', tick);
    deepLink();
    try { if (window.MSX && typeof window.MSX.render === 'function' && !window.MSX.__msq) { window.MSX.__msq = 1; } } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
/* MAHMOUD STUDY — المصحف: طبقة تحسين فوق قارئ المصحف (v12)
   بتضيف: بحث في القرآن، علامات مرجعية، وضع تحفيظ، انتقال بنصفحة/الجزء/الربع،
   وزر «كمّل من آخر صفحة». كل البيانات محلية في المتصفح. */
(function () {
  'use strict';
  var V = 'quran-v12-extra';
  if (window.__MSQ_EXTRA === V) return;
  window.__MSQ_EXTRA = V;

  var BM = 'msq_bm_v1';
  var LAST = 'msq_last_v1';
  var MASK = 'msq_mask_v1';

  function ls(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function openPage(n) { try { if (window.msqOpen) return window.msqOpen(+n || 0); } catch (e) { } return null; }
  function totalPages() { return 604; }

  /* تتبّع آخر صفحة مفتوحة */
  (function hook() {
    var orig = window.msqOpen;
    window.msqOpen = function (n) {
      var r = orig ? orig.apply(this, arguments) : null;
      try { if (n) ss(LAST, { page: +n, at: Date.now() }); } catch (e) { }
      return r;
    };
    if (window.msqOpenQuran) window.msqOpenQuran = window.msqOpen;
  })();

  var css = [
    '#msq2{position:fixed;left:12px;bottom:120px;z-index:2147483100 !important;display:none;flex-direction:column;gap:8px;direction:rtl}',
    '#msq2 button{border:0;border-radius:12px;padding:10px 12px;background:#0f766e;color:#fff;font-size:13px;',
    'font-family:system-ui,Tahoma,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.3);cursor:pointer}',
    '#msq2 button.alt{background:#155e75}',
    '#msq2p{position:fixed;inset:0;background:rgba(2,6,23,.66);z-index:2147483200 !important;display:none;align-items:flex-end;justify-content:center}',
    '#msq2p.on{display:flex}',
    '#msq2b{background:#0f172a;color:#e2e8f0;width:100%;max-width:600px;max-height:84vh;overflow:auto;',
    'border-radius:18px 18px 0 0;padding:14px;font-family:system-ui,Tahoma,sans-serif;direction:rtl}',
    '#msq2b h4{margin:0 0 10px;font-size:16px;color:#5eead4 !important}',
    '#msq2b input,#msq2b select{width:100% !important;box-sizing:border-box;background:#0b1424 !important;border:1px solid #1e293b;'
    ,'#msq2b input::placeholder{color:#94a3b8 !important}',
    'color:#e2e8f0 !important;border-radius:10px;padding:9px 11px;font-size:14px;margin-bottom:8px;font-family:inherit !important}',
    '.msq2-row{background:#111c33;border:1px solid #1e293b;border-radius:11px;padding:9px 11px;margin-bottom:8px;font-size:13px;cursor:pointer}',
    '.msq2-row small{color:#94a3b8;display:block;margin-top:3px}',
    '.msq2-b{border:0;border-radius:10px;padding:9px 13px;background:#0f766e;color:#fff;font-size:13px;cursor:pointer}',
    '.msq2-b.alt{background:#1e293b;color:#cbd5e1}',
    '#msq2mask{position:fixed;inset:0;z-index:2147483150 !important;background:rgba(15,23,42,.97);color:#e2e8f0;display:none;',
    'align-items:center;justify-content:center;flex-direction:column;gap:14px;font-family:system-ui,Tahoma,sans-serif}',
    '#msq2mask.on{display:flex}'
  ].join('');
  function injectCss() {
    if (document.getElementById('msq2css')) return;
    var s = document.createElement('style');
    s.id = 'msq2css';
    s.textContent = css;
    document.head.appendChild(s);
  }

  function panel() {
    var ov = document.getElementById('msq2p');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'msq2p';
    ov.innerHTML = '<div id="msq2b">' +
      '<h4>المصحف: بحث · علامات · انتقال</h4>' +
      '<input id="msq2q" placeholder="اكتب كلمة للبحث في القرآن">' +
      '<button class="msq2-b" id="msq2go">ابحث</button>' +
      '<div style="height:10px"></div>' +
      '<div style="display:flex;gap:8px">' +
      '<input id="msq2page" type="number" min="1" max="604" placeholder="صفحة">' +
      '<input id="msq2juz" type="number" min="1" max="30" placeholder="جزء">' +
      '<input id="msq2rub" type="number" min="1" max="240" placeholder="ربع">' +
      '</div>' +
      '<button class="msq2-b alt" id="msq2jump">انتقل</button>' +
      '<div style="height:12px"></div>' +
      '<div id="msq2out"></div>' +
      '<div style="text-align:center;margin-top:12px"><button class="msq2-b alt" id="msq2close">إغلاق</button></div>' +
      '</div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.getElementById('msq2close').onclick = close;
    document.getElementById('msq2go').onclick = doSearch;
    document.getElementById('msq2q').addEventListener('keydown', function (e) { if (e.key === 'Enter') doSearch(); });
    document.getElementById('msq2jump').onclick = function () {
      var p = +document.getElementById('msq2page').value || 0;
      var j = +document.getElementById('msq2juz').value || 0;
      var r = +document.getElementById('msq2rub').value || 0;
      var target = p;
      if (!target && r) target = (r - 1) * 5 + 1;
      if (!target && j) target = (j - 1) * 20 + 1;
      if (!target) return;
      if (target < 1) target = 1;
      if (target > totalPages()) target = totalPages();
      openPage(target); close();
    };
    return ov;
  }

  function paint(list) {
    var out = document.getElementById('msq2out');
    if (!out) return;
    var h = '';
    var bm = ls(BM, []);
    if (bm.length) {
      h += '<div style="color:#94a3b8;font-size:12px;margin-bottom:6px">العلامات</div>';
      bm.slice().reverse().forEach(function (b) {
        h += '<div class="msq2-row" data-p="' + b.page + '">صفحة ' + b.page +
          '<small>' + esc(b.note || '') + ' — اضغط للانتقال</small></div>';
      });
      h += '<div style="height:8px"></div>';
    }
    if (list && list.length) {
      h += '<div style="color:#94a3b8;font-size:12px;margin-bottom:6px">نتائج البحث</div>';
      list.forEach(function (r, i) {
        h += '<div class="msq2-row" data-ayah="' + r.n + '">' + esc(r.text) +
          '<small>' + esc(r.surah) + ' · آية ' + r.ayah + ' — اضغط للانتقال</small></div>';
      });
    }
    if (!h) h = '<div style="color:#94a3b8;font-size:13px;text-align:center;padding:14px 0">ابحث بكلمة، أو انتقل برقم الصفحة/الجزء/الربع</div>';
    out.innerHTML = h;
    Array.prototype.forEach.call(out.querySelectorAll('[data-p]'), function (el) {
      el.onclick = function () { openPage(+el.getAttribute('data-p')); close(); };
    });
    Array.prototype.forEach.call(out.querySelectorAll('[data-ayah]'), function (el) {
      el.onclick = function () { gotoAyah(+el.getAttribute('data-ayah')); };
    });
  }

  function gotoAyah(n) {
    fetch('https://api.alquran.cloud/v1/ayah/' + n + '/ar.alafasy')
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var p = j && j.data && j.data.page;
        if (p) { openPage(p); close(); }
      }).catch(function () { });
  }

  var lastResults = [];
  function doSearch() {
    var q = (document.getElementById('msq2q').value || '').trim();
    var out = document.getElementById('msq2out');
    if (!q) { paint(lastResults); return; }
    out.innerHTML = '<div style="color:#94a3b8;font-size:13px;text-align:center;padding:14px 0">بيدور…</div>';
    fetch('https://api.alquran.cloud/v1/search/' + encodeURIComponent(q) + '/all/ar')
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var m = (j && j.data && j.data.matches) || [];
        lastResults = m.slice(0, 30).map(function (x) {
          return {
            n: x.number,
            ayah: x.numberInSurah,
            surah: x.surah && x.surah.name ? x.surah.name : ('سورة ' + (x.surah ? x.surah.number : '')),
            text: x.text
          };
        });
        paint(lastResults);
      }).catch(function () {
        out.innerHTML = '<div style="color:#f87171;font-size:13px;text-align:center;padding:14px 0">البحث مش متاح دلوقتي — جرّب تاني</div>';
      });
  }

  function addBookmark() {
    var last = ls(LAST, null);
    if (!last || !last.page) { alert('افتح صفحة من المصحف الأول'); return; }
    var bm = ls(BM, []);
    if (bm.some(function (b) { return b.page === last.page; })) { alert('الصفحة دي متسجلة عندك بالفعل'); return; }
    var note = prompt('ملاحظة على الصفحة ' + last.page + ' (اختياري):', '') || '';
    bm.push({ page: last.page, note: note, at: Date.now() });
    ss(BM, bm);
    alert('اتحفظت الصفحة ' + last.page);
  }

  function mask() {
    var m = document.getElementById('msq2mask');
    if (!m) {
      m = document.createElement('div');
      m.id = 'msq2mask';
      m.innerHTML = '<div style="font-size:15px">وضع التحفيظ</div>' +
        '<div id="msq2mktext" style="max-width:90%;text-align:center;font-size:22px;line-height:2;filter:blur(7px);padding:0 10px"></div>' +
        '<div style="display:flex;gap:8px"><button class="msq2-b" id="msq2reveal">اكشف</button>' +
        '<button class="msq2-b alt" id="msq2exit">خروج</button></div>';
      document.body.appendChild(m);
      document.getElementById('msq2reveal').onclick = function () {
        var t = document.getElementById('msq2mktext');
        var hidden = t.style.filter !== 'none';
        t.style.filter = hidden ? 'none' : 'blur(7px)';
        document.getElementById('msq2reveal').textContent = hidden ? 'اخفِ' : 'اكشف';
      };
      document.getElementById('msq2exit').onclick = function () {
        m.classList.remove('on');
        ss(MASK, false);
      };
    }
    var txt = '';
    var cand = document.querySelectorAll('[class*="msq-a"], .msq-p, #msqPage, .msq-body');
    Array.prototype.forEach.call(cand, function (el) { txt += (el.innerText || '') + ' '; });
    txt = txt.replace(/\s+/g, ' ').trim().slice(0, 1200);
    document.getElementById('msq2mktext').textContent = txt || 'افتح صفحة من المصحف الأول';
    m.classList.add('on');
    ss(MASK, true);
  }

  function syncFab() {
    var ov = document.getElementById('msqOv');
    var bar = document.getElementById('msq2');
    if (!bar) return;
    var on = false;
    try { on = !!ov && getComputedStyle(ov).display !== 'none'; } catch (e) { on = false; }
    if (on && ov && bar.parentNode !== ov) { try { ov.appendChild(bar); } catch (e) { } }
    bar.style.display = on ? 'flex' : 'none';
  }
  function fab() {
    if (document.getElementById('msq2')) return;
    var bar = document.createElement('div');
    bar.id = 'msq2';
    bar.innerHTML = '<button id="msq2open">🔎 بحث وعلامات</button>' +
      '<button class="alt" id="msq2bm">🔖 علّم الصفحة</button>' +
      '<button class="alt" id="msq2mk">🧠 تحفيظ</button>' +
      '<button class="alt" id="msq2cont">↩ كمّل</button>';
    document.body.appendChild(bar);
    document.getElementById('msq2open').onclick = function () { panel().classList.add('on'); paint(lastResults); };
    document.getElementById('msq2bm').onclick = addBookmark;
    document.getElementById('msq2mk').onclick = mask;
    document.getElementById('msq2cont').onclick = function () {
      var last = ls(LAST, null);
      openPage(last && last.page ? last.page : 1);
    };
  }

  function close() {
    var ov = document.getElementById('msq2p');
    if (ov) ov.classList.remove('on');
  }

  function init() {
    injectCss();
    fab();
    try { syncFab(); } catch (e) { }
    setInterval(fab, 2000);
    setInterval(function () { try { syncFab(); } catch (e) { } }, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  setTimeout(init, 1500);
})();
