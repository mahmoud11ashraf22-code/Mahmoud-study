/* MAHMOUD STUDY - leaderboard write guard (v1)
   The app builds the publicScores row from local state, so a fresh browser
   can push a placeholder name ("طالب") or a local exam counter over the real
   record. This guard sits in front of the write and keeps the row honest:
     name  <- the profile record already stored on the row (never the placeholder)
     exams <- the profile record (users/<uid>/learning/gamify), the same source
              the profile screen reads
   Reads only; no new collections, no schema change. */
(function () {
  'use strict';
  var URL_ = 'https://zxlcseftismsoztaadiw.supabase.co';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';
  var BAD = { '': 1, 'طالب': 1, 'طالب مجهول': 1, 'student': 1, 'مستخدم': 1 };
  var cache = {};          /* uid -> {at, row, gamify} */
  var origFetch = window.fetch;
  if (!origFetch || origFetch.__msGuard) return;

  function token() {
    try { var s = JSON.parse(localStorage.getItem('ms_sess') || 'null'); return s && s.a ? s.a : null; } catch (e) { return null; }
  }
  function hdr() {
    var t = token(); if (!t) return null;
    return { apikey: KEY, Authorization: 'Bearer ' + t };
  }
  function getJSON(q) {
    var h = hdr(); if (!h) return Promise.resolve(null);
    return origFetch(URL_ + '/rest/v1/docs?' + q, { headers: h })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function badName(n) {
    var s = String(n == null ? '' : n).trim();
    if (!s) return true;
    if (BAD[s] === 1) return true;
    if (s.length < 2) return true;
    return false;
  }
  function uidFrom(url, payload) {
    var d = payload && payload.data ? payload.data : payload || {};
    if (d.uid) return d.uid;
    if (d.id && /publicScores/.test(url)) return d.id;
    var m = url.match(/publicScores%2F([^&]+)/i) || url.match(/publicScores\/([^&?]+)/i);
    if (m) return decodeURIComponent(m[1]);
    m = url.match(/id=eq\.([^&]+)/i);
    if (m) return decodeURIComponent(m[1]);
    return null;
  }
  function loadRecord(uid) {
    var hit = cache[uid];
    if (hit && (Date.now() - hit.at) < 30000) return Promise.resolve(hit);
    var rowQ = 'coll=eq.publicScores&id=eq.' + encodeURIComponent(uid) + '&select=data&limit=1';
    var gamQ = 'path=eq.' + encodeURIComponent('users/' + uid + '/learning/gamify') + '&select=data&limit=1';
    return Promise.all([getJSON(rowQ), getJSON(gamQ)]).then(function (r) {
      var rec = {
        at: Date.now(),
        row: (r[0] && r[0][0] && r[0][0].data) || null,
        gamify: (r[1] && r[1][0] && r[1][0].data) || null
      };
      cache[uid] = rec;
      return rec;
    });
  }
  function fixOne(payload, rec) {
    if (!payload || typeof payload !== 'object') return payload;
    var target = payload.data && typeof payload.data === 'object' ? payload.data : payload;
    if (!target || typeof target !== 'object') return payload;
    if (rec && rec.row) {
      if (badName(target.name) && !badName(rec.row.name)) target.name = rec.row.name;
    }
    var profileExams = rec && rec.gamify && typeof rec.gamify.exams !== 'undefined' ? parseInt(rec.gamify.exams, 10) : NaN;
    if (!isNaN(profileExams) && profileExams >= 0) target.exams = profileExams;
    else if (rec && rec.row && typeof rec.row.exams !== 'undefined') target.exams = parseInt(rec.row.exams, 10) || 0;
    return payload;
  }
  function handle(url, init) {
    var body = init.body;
    var payload;
    try { payload = JSON.parse(body); } catch (e) { return origFetch(url, init); }
    var uid = uidFrom(url, payload);
    if (!uid) return origFetch(url, init);
    return loadRecord(uid).then(function (rec) {
      if (Array.isArray(payload)) payload = payload.map(function (p) { return fixOne(p, rec); });
      else payload = fixOne(payload, rec);
      var next = {};
      for (var k in init) next[k] = init[k];
      next.body = JSON.stringify(payload);
      return origFetch(url, next);
    }).catch(function () { return origFetch(url, init); });
  }

  /* greeting: Arabic greeting + the name as its own token so a Latin name
     sits beside it instead of colliding with it at 360px */
  function escName(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function renderGreeting(nm) {
    var g = document.getElementById('bnNm');
    if (!g || !nm || badName(nm)) return;
    var html = 'أهلاً <span class="ps-nm">' + escName(nm) + '</span> 👋';
    if (g.innerHTML !== html) g.innerHTML = html;
  }

  /* the greeting and the local profile follow the record, not the placeholder */
  function fixProfileName() {
    var uid = null;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('mahmoud_study_v2_') === 0) { uid = k.slice('mahmoud_study_v2_'.length); break; }
      }
    } catch (e) { }
    if (!uid) return;
    getJSON('coll=eq.publicScores&id=eq.' + encodeURIComponent(uid) + '&select=data&limit=1').then(function (r) {
      var rec = r && r[0] && r[0].data;
      var name = rec && rec.name;
      if (!name || badName(name)) return;
      try {
        var key = 'mahmoud_study_v2_' + uid;
        var st = JSON.parse(localStorage.getItem(key) || 'null');
        if (st && st.profile && badName(st.profile.name)) { st.profile.name = name; localStorage.setItem(key, JSON.stringify(st)); }
      } catch (e) { }
      try {
        var mu = JSON.parse(localStorage.getItem('ms_user') || 'null');
        if (mu && badName(mu.name)) { mu.name = name; localStorage.setItem('ms_user', JSON.stringify(mu)); }
      } catch (e) { }
      renderGreeting(name);
      try {
        getJSON('path=eq.' + encodeURIComponent('users/' + uid + '/private profile') + '&select=name:data->>name&limit=1').then(function (p) {
          var pn = p && p[0] && p[0].name;
          if (pn && /[\u0600-\u06FF]/.test(String(pn))) renderGreeting(pn);
        });
      } catch (e) { }
    });
  }
  function later() { try { fixProfileName(); } catch (e) { } }
  if (document.readyState === 'complete') setTimeout(later, 600);
  else window.addEventListener('load', function () { setTimeout(later, 600); });
  setTimeout(later, 2500);
  var tries = 0;
  try {
    var watch = function () {
      var g = document.getElementById('bnNm');
      if (!g) return;
      var shown = String(g.textContent || '').replace(/أهلاً/g, '').replace(/👋/g, '').trim();
      if (shown === 'يا بطل' || badName(shown)) { later(); }
    };
    new MutationObserver(function () { setTimeout(watch, 120); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  } catch (e) { }
  var iv = setInterval(function () { later(); if (++tries > 12) clearInterval(iv); }, 1800);
  document.addEventListener('click', function () { setTimeout(later, 500); }, true);

  var wrapped = function (input, init) {
    try {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      if (method !== 'GET' && method !== 'HEAD' && /\/rest\/v1\/docs/.test(url) && /publicScores/.test(url) && init && typeof init.body === 'string' && init.body.length > 1) {
        return handle(url, init);
      }
    } catch (e) { }
    return origFetch.apply(this, arguments);
  };
  wrapped.__msGuard = 1;
  try { window.fetch = wrapped; } catch (e) { }
})();
