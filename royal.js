/* MAHMOUD STUDY — Royal Purple theme controller (v6)
   Keeps the app's existing day/night switch, remembers the choice, and adds a
   readability guard that keeps every label legible in both modes.
   No layout, data, auth or feature behaviour is touched. */
(function () {
  'use strict';
  var KEY = 'mahmoud_day_theme';

  function isDay() {
    return document.body.classList.contains('day-theme');
  }

  function syncLabel() {
    var b = document.getElementById('dayNightToggle');
    if (!b) return;
    var day = isDay();
    b.textContent = day ? '🌙 وضع داكن' : '☀️ وضع فاتح';
    b.setAttribute('aria-label', day ? 'التبديل إلى الوضع الداكن' : 'التبديل إلى الوضع الفاتح');
    b.setAttribute('title', b.getAttribute('aria-label'));
    document.documentElement.style.colorScheme = day ? 'light' : 'dark';
  }

  function save(day) {
    try { localStorage.setItem(KEY, day ? 'day' : 'night'); } catch (e) {}
  }

  function srgb(c) {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }
  function lum(rgb) {
    return 0.2126 * srgb(rgb[0]) + 0.7152 * srgb(rgb[1]) + 0.0722 * srgb(rgb[2]);
  }
  function ratio(a, b) {
    var l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function parseColor(s) {
    if (!s) return null;
    var m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    var p = m[1].split(',').map(parseFloat);
    return { rgb: [p[0], p[1], p[2]], a: p.length > 3 ? p[3] : 1 };
  }
  function firstGradientColor(s) {
    if (!s || s === 'none') return null;
    var m = s.match(/rgba?\([^)]+\)/g);
    if (!m) return null;
    return parseColor(m[0]);
  }
  function bgOf(el) {
    var n = el, depth = 0;
    while (n && n !== document.documentElement && depth < 14) {
      var cs = getComputedStyle(n);
      var c = parseColor(cs.backgroundColor);
      if (!(c && c.a > 0.5)) {
        var g = firstGradientColor(cs.backgroundImage);
        c = (g && g.a > 0.5) ? g : null;
      }
      if (c) return c.rgb;
      n = n.parentElement;
      depth++;
    }
    return isDay() ? [247, 244, 255] : [22, 13, 43];
  }
  function opacityOf(el) {
    var o = 1, n = el, depth = 0;
    while (n && n !== document.documentElement && depth < 14) {
      var v = parseFloat(getComputedStyle(n).opacity);
      if (!isNaN(v)) o *= v;
      n = n.parentElement;
      depth++;
    }
    return o;
  }

  var WHITE = [255, 255, 255];
  var INK = [26, 16, 44];

  function fixOne(el) {
    if (el.nodeType !== 1 || el.closest('svg')) return;
    var hasText = false;
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.textContent.replace(/\s+/g, '').length > 1) { hasText = true; break; }
    }
    if (!hasText) return;
    if (el.getAttribute('data-rp-fixed')) {
      el.style.removeProperty('color');
      el.removeAttribute('data-rp-fixed');
    }
    if (!el.getClientRects().length) return;

    var cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') return;
    var fg = parseColor(cs.color);
    if (!fg) return;
    if (fg.a < 0.2) return;

    var op = opacityOf(el);
    if (op < 0.2) return;

    var bg = bgOf(el);
    var a = fg.a * op;
    var blend = [
      fg.rgb[0] * a + bg[0] * (1 - a),
      fg.rgb[1] * a + bg[1] * (1 - a),
      fg.rgb[2] * a + bg[2] * (1 - a)
    ];

    var size = parseFloat(cs.fontSize) || 14;
    var bold = (parseInt(cs.fontWeight, 10) || 400) >= 700;
    var need = (size >= 22 || (size >= 18 && bold)) ? 3.0 : 4.5;

    if (ratio(blend, bg) >= need) return;

    var target = ratio(WHITE, bg) >= ratio(INK, bg) ? WHITE : INK;
    if (ratio(target, bg) < 3.0) return;
    var col = 'rgb(' + target.join(',') + ')';
    if (el.style.getPropertyValue('color') !== col) {
      el.style.setProperty('color', col, 'important');
    }
    el.setAttribute('data-rp-fixed', '1');
  }

  function scan(root) {
    var scope = (root && root.querySelectorAll) ? root : document.body;
    var els = scope.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      try { fixOne(els[i]); } catch (e) {}
    }
    try { fixOne(scope); } catch (e) {}
  }

  var timer = null;
  function scheduleScan() {
    clearTimeout(timer);
    timer = setTimeout(function () { scan(document.body); }, 350);
  }

  function init() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === 'day') document.body.classList.add('day-theme');
    else if (saved === 'night') document.body.classList.remove('day-theme');

    syncLabel();

    var b = document.getElementById('dayNightToggle');
    if (b && !b.__rpBound) {
      b.__rpBound = true;
      b.addEventListener('click', function () {
        setTimeout(function () {
          save(isDay());
          syncLabel();
          document.querySelectorAll('[data-rp-fixed]').forEach(function (el) {
            el.style.removeProperty('color');
            el.removeAttribute('data-rp-fixed');
          });
          scheduleScan();
        }, 60);
      });
    }

    try {
      var lastMode = isDay();
      new MutationObserver(function () {
        save(isDay());
        syncLabel();
        if (isDay() !== lastMode) {
          lastMode = isDay();
          document.querySelectorAll('[data-rp-fixed]').forEach(function (el) {
            el.style.removeProperty('color');
            el.removeAttribute('data-rp-fixed');
          });
        }
        scheduleScan();
      }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}

    try {
      new MutationObserver(scheduleScan).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}

    /* the colour themes also flip via data-ds on <html>, not only via body.day-theme */
    try {
      new MutationObserver(scheduleScan).observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-ds']
      });
    } catch (e) {}

    scheduleScan();
    setTimeout(function () { scan(document.body); }, 1200);
    setTimeout(function () { scan(document.body); }, 2600);
    window.addEventListener('load', scheduleScan);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ms-orderfix v1: lead with the three new subjects and their platform exams */
(function () {
  if (window.__msOrderFix) { return; }
  window.__msOrderFix = 1;
  var SUBJ = ['عربي', 'تاريخ', 'إنجليزي'];
  function chipsFix() {
    var c = document.getElementById('msChips');
    if (!c) { return; }
    var btns = [].slice.call(c.querySelectorAll('button'));
    if (!btns.length) { return; }
    btns.forEach(function (b) { if (b.style.order !== '6') { b.style.order = '6'; } });
    btns.forEach(function (b) {
      var t = b.textContent.replace(/\s+/g, ' ').trim();
      if (t.indexOf('كل الامتحانات') === 0) { b.style.order = '0'; return; }
      for (var i = 0; i < SUBJ.length; i++) {
        if (t.indexOf(SUBJ[i]) === 0) { b.style.order = String(i + 1); return; }
      }
    });
  }
  function orderFix() {
    var sec = document.getElementById('exams');
    if (!sec) { return; }
    var pl = document.getElementById('platformExamList');
    if (!pl || !pl.closest) { return; }
    var card = pl.closest('.card');
    if (!card || card.parentElement !== sec) { return; }
    var chips = document.getElementById('msChips');
    if (!chips || !chips.parentElement) { return; }
    var anchor = chips.nextElementSibling;
    if (card !== anchor) { sec.insertBefore(card, anchor); }
  }
  var t = null;
  function run() { if (t) { return; } t = setTimeout(function () { t = null; try { chipsFix(); orderFix(); } catch (e) {} }, 120); }
  run();
  document.addEventListener('DOMContentLoaded', run);
  window.addEventListener('load', run);
  setTimeout(run, 1000); setTimeout(run, 2500); setTimeout(run, 5000);
  try { new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();

/* ms-orderfix v2: label and sort the published platform exams by subject */
(function () {
  if (window.__msSubjLabels) { return; }
  window.__msSubjLabels = 1;
  var ORDER = ['عربي', 'تاريخ', 'إنجليزي'];
  var MAP = null, busy = false;
  function num(t) { var m = /([٠-٩]+)/.exec(t || ''); if (!m) { return 99; } var ar = '٠١٢٣٤٥٦٧٨٩', s = m[1], out = ''; for (var i = 0; i < s.length; i++) { out += String(ar.indexOf(s[i])); } return parseInt(out, 10) || 99; }
  async function load() {
    if (MAP) { return MAP; }
    var key = null;
    try { var lr = await fetch('lib.js?v=5', { cache: 'force-cache' }); var lib = await lr.text(); var mk = lib.match(/sb_publishable_[A-Za-z0-9_-]+/); if (mk) { key = mk[0]; } } catch (e) {}
    var tok = null;
    try { tok = JSON.parse(localStorage.getItem('ms_sess') || '{}').a; } catch (e) {}
    if (!key) { return null; }
    try {
      var r = await fetch('https://zxlcseftismsoztaadiw.supabase.co/rest/v1/docs?select=id,data&coll=eq.publicExams&limit=300', { headers: { apikey: key, Authorization: 'Bearer ' + tok } });
      var rows = await r.json();
      MAP = {};
      rows.forEach(function (x) { if (x.data && x.data.subject) { MAP[x.id] = { subject: x.data.subject, title: x.data.title || '' }; } });
    } catch (e) { MAP = null; }
    return MAP;
  }
  async function decorate() {
    if (busy) { return; }
    var pl = document.getElementById('platformExamList');
    if (!pl) { return; }
    var items = [].slice.call(pl.querySelectorAll('.item'));
    if (items.length < 2) { return; }
    if (items[0] && items[0].querySelector('.ms-subj')) { return; }
    busy = true;
    var map = await load();
    if (!map) { busy = false; return; }
    items.forEach(function (it) {
      var b = it.querySelector('button[onclick]');
      var oc = b ? (b.getAttribute('onclick') || '') : '';
      var m = /startPlatformExam\(\s*['"]([^'"]+)/.exec(oc);
      if (!m) { return; }
      var info = map[m[1]];
      if (!info) { return; }
      it.setAttribute('data-ms-subj', info.subject);
      it.setAttribute('data-ms-num', String(num(info.title)));
      if (!it.querySelector('.ms-subj')) {
        var s = document.createElement('div');
        s.className = 'ms-subj';
        s.textContent = info.subject;
        s.style.cssText = 'font-size:12px;font-weight:700;opacity:.7;margin-bottom:4px';
        it.insertBefore(s, it.firstChild);
      }
    });
    items.sort(function (a, b) {
      var sa = a.getAttribute('data-ms-subj') || '', sb = b.getAttribute('data-ms-subj') || '';
      var ia = ORDER.indexOf(sa), ib = ORDER.indexOf(sb);
      if (ia < 0) { ia = 90; } if (ib < 0) { ib = 90; }
      if (ia !== ib) { return ia - ib; }
      return (parseInt(a.getAttribute('data-ms-num'), 10) || 99) - (parseInt(b.getAttribute('data-ms-num'), 10) || 99);
    });
    items.forEach(function (it) { pl.appendChild(it); });
    
    busy = false;
  }
  var t = null;
  function run() { if (t) { return; } t = setTimeout(function () { t = null; decorate(); }, 200); }
  run();
  window.addEventListener('load', run);
  setTimeout(run, 1200); setTimeout(run, 3000); setTimeout(run, 6000);
  try { new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();

/* ms-orderfix v3: hide admin delete controls from students, fix the exams header count */
(function () {
  if (window.__msExamGuard) { return; }
  window.__msExamGuard = 1;
  function isAdmin() { try { return window.adminUnlocked === true; } catch (e) { return false; } }
  function guard() {
    var pl = document.getElementById('platformExamList');
    if (pl && !isAdmin()) {
      [].slice.call(pl.querySelectorAll('button')).forEach(function (b) {
        var oc = b.getAttribute('onclick') || '';
        if (/deletePublicItem/.test(oc)) { b.remove(); }
      });
    }
    if (!isAdmin()) {
      [].slice.call(document.querySelectorAll('#exams button')).forEach(function (b) {
        var oc = b.getAttribute('onclick') || '';
        if (/deletePublicItem|deletePublicVideos/.test(oc)) { b.remove(); }
      });
    }
    var q = document.getElementById('v3q2');
    var cnt = document.getElementById('v3cnt');
    if (cnt && (!q || !q.value)) {
      var want = '44 امتحان جاهز بالإجابات';
      if (cnt.textContent !== want) { cnt.textContent = want; }
    }
  }
  var t = null;
  function run() { if (t) { return; } t = setTimeout(function () { t = null; try { guard(); } catch (e) {} }, 150); }
  run();
  window.addEventListener('load', run);
  setTimeout(run, 800); setTimeout(run, 2000); setTimeout(run, 4000); setTimeout(run, 8000);
  var q = document.getElementById('v3q2');
  if (q) { q.addEventListener('input', function () { setTimeout(run, 50); }); }
  try { new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();
