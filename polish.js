/* MAHMOUD STUDY - home + competition layer (v1)
   Adds: live product numbers, a weekly competition panel, a dismissible
   "new exam" notice. Reads only existing collections, writes nothing. */
(function () {
  'use strict';
  try { window.__PS_VER = 'v38'; } catch (e) { }
  try {
  var URL_ = 'https://zxlcseftismsoztaadiw.supabase.co';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';
  var SEEN = 'ps_exam_seen_v1';
  var DISMISS = 'ps_newx_dismiss_v1';

  function sess() { try { return JSON.parse(localStorage.getItem('ms_sess') || 'null'); } catch (e) { return null; } }
  function token() { var s = sess(); return s && s.a ? s.a : null; }
  function jwt() {
    var t = token(); if (!t) return null;
    try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { return null; }
  }
  function myUid() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('mahmoud_study_v2_') === 0) return k.slice('mahmoud_study_v2_'.length);
      }
    } catch (e) { }
    var p = jwt();
    return p ? p.sub : null;
  }
  function hdr(extra) {
    var t = token(); if (!t) return null;
    var h = { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }
  function api(q, extra) {
    var h = hdr(extra); if (!h) return Promise.resolve(null);
    return fetch(URL_ + '/rest/v1/docs?' + q, { headers: h }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function countOf(coll) {
    var h = hdr({ Prefer: 'count=exact', Range: '0-0' }); if (!h) return Promise.resolve(null);
    return fetch(URL_ + '/rest/v1/docs?coll=eq.' + coll + '&select=id', { method: 'HEAD', headers: h })
      .then(function (r) {
        var cr = r.headers.get('content-range') || '';
        var n = parseInt((cr.split('/')[1] || ''), 10);
        return isNaN(n) ? null : n;
      }).catch(function () { return null; });
  }
  function studentCount() {
    return fetch(URL_ + '/rest/v1/student_count?select=total', { headers: { apikey: KEY } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) {
        var n = rows && rows[0] ? parseInt(rows[0].total, 10) : null;
        if (n != null && !isNaN(n)) return n;
        return countOf('publicScores');
      }).catch(function () { return countOf('publicScores'); });
  }
  function examCount() {
    try {
      var chip = document.querySelector('#msChips button');
      if (chip) { var m = (chip.textContent || '').replace(/\s+/g, '').match(/(\d+)/); if (m) return parseInt(m[1], 10); }
      var ex = document.getElementById('exams');
      if (ex) { var n = ex.querySelectorAll('a[href$=".html"]').length; if (n) return n; }
    } catch (e) { }
    return null;
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function num(n) { return (n == null) ? '—' : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function ar(n) { return (n == null) ? '—' : n.toLocaleString('ar-EG'); }

  function countUp(node, target) {
    if (target == null) { node.textContent = '—'; return; }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { node.textContent = num(target); return; }
    var start = 0, dur = 650, t0 = performance.now();
    function step(t) {
      var p = Math.min(1, (t - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      node.textContent = num(Math.round(start + (target - start) * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- 1. live numbers inside the hero ---------- */
  var liveLoaded = false, compLoaded = false;
  function buildLive() {
    var hero = document.querySelector('#msBento .bn-hero');
    if (!hero || liveLoaded) return;
    var box = hero.querySelector('.ps-live');
    if (!box) {
    box = el('div', 'ps-live');
    box.innerHTML =
      '<div><b data-k="students">—</b><span>طالب مسجل</span></div>' +
      '<div><b data-k="exams">—</b><span>امتحان متاح</span></div>' +
      '<div><b data-k="videos">—</b><span>فيديو في المكتبة</span></div>';
    var cta = hero.querySelector('.bn-cta');
    if (cta && cta.parentNode === hero) hero.insertBefore(box, cta); else hero.appendChild(box);
    }
    Promise.all([studentCount(), countOf('publicVideos')])
      .then(function (r) {
        var students = r[0];
        var exams = examCount();
        countUp(box.querySelector('[data-k="students"]'), students);
        countUp(box.querySelector('[data-k="exams"]'), exams);
        countUp(box.querySelector('[data-k="videos"]'), r[1]);
        liveLoaded = (r[0] != null || r[1] != null || exams != null);
      });
  }

  /* ---------- 2. weekly competition panel ---------- */
  function buildComp() {
    var hero = document.querySelector('#msBento .bn-hero');
    if (!hero || !hero.parentNode || compLoaded) return;
    var panel = document.querySelector('.ps-comp');
    if (!panel) {
    panel = el('section', 'ps-comp');
    panel.innerHTML = '<div class="ps-comp-h"><h3>🏆 منافسة الأسبوع</h3><span class="ps-chip">يتحدّث تلقائيًا</span></div>' +
      '<div class="ps-podium"><div class="ps-skel"></div></div>';
    hero.parentNode.insertBefore(panel, hero.nextSibling);
    }

    api('coll=eq.publicScores&select=id,name:data->>name,wk:data->>weekPoints,pts:data->>points,ex:data->>exams,st:data->>streak&order=data->>weekPoints.desc&limit=60')
      .then(function (rows) {
        if (!rows || !rows.length) { panel.querySelector('.ps-podium').innerHTML = '<div class="ps-empty">المنافسة لسه بتفتح، حلّ امتحان وابدأ اجمع نقاط.</div>'; return; }
        var list = rows.map(function (r) {
          return { id: r.id, name: (r.name || 'طالب'), wk: parseInt(r.wk || 0, 10) || 0, pts: parseInt(r.pts || 0, 10) || 0, ex: parseInt(r.ex || 0, 10) || 0, st: parseInt(r.st || 0, 10) || 0 };
        }).filter(function (r) { return r.wk > 0; });
        var me = myUid();
        var myIdx = -1;
        for (var i = 0; i < list.length; i++) { if (list[i].id === me) { myIdx = i; break; } }
        compLoaded = true;
        var top = list.slice(0, 3);
        var medals = ['🥇', '🥈', '🥉'];
        var pod = top.map(function (r, i) {
          return '<div class="ps-pod"><div class="ps-rk">' + medals[i] + '</div><div class="ps-nm">' + esc(r.name) + '</div><div class="ps-pt">' + num(r.wk) + ' نقطة</div></div>';
        }).join('');
        var mine = myIdx >= 0 ? list[myIdx] : null;
        var meRow;
        if (mine) {
          meRow = '<div class="ps-me"><div class="ps-rk">#' + (myIdx + 1) + '</div><div class="ps-nm">' + esc(mine.name) + ' (انت)</div><div class="ps-pt">' + num(mine.wk) + '</div></div>';
        } else {
          meRow = '<div class="ps-me"><div class="ps-rk">—</div><div class="ps-nm">لسه مفيش نقاط الأسبوع ده</div><div class="ps-pt">0</div></div>';
        }
        var nextTxt = '';
        if (mine && myIdx > 0) {
          var ahead = list[myIdx - 1];
          var gap = Math.max(0, ahead.wk - mine.wk + 1);
          nextTxt = 'فاضل لك <b>' + ar(gap) + '</b> نقطة تسبق <b>' + esc(ahead.name) + '</b> وتطلع المركز ' + ar(myIdx) + '.';
        } else if (mine) {
          nextTxt = 'انت رقم <b>1</b> الأسبوع ده 🔥 حافظ على الصدارة.';
        } else {
          nextTxt = 'حلّ امتحان واحد وادخل الترتيب. كل إجابة صح = نقاط.';
        }
        var streakTxt = mine ? ('🔥 سلسلتك: <b>' + ar(mine.st) + '</b> يوم متواصل · امتحاناتك: <b>' + ar(mine.ex) + '</b>') : '';
        panel.querySelector('.ps-podium').outerHTML =
          '<div class="ps-podium">' + pod + '</div>' + meRow +
          '<div class="ps-next">' + nextTxt + (streakTxt ? '<br>' + streakTxt : '') + '</div>' +
          '<button class="ps-comp-cta" type="button">حلّ امتحان واطلع في الترتيب</button>';
        var cta = panel.querySelector('.ps-comp-cta');
        if (cta) cta.addEventListener('click', goExams);
        panel.style.animation = 'psIn .3s ease both';
      });
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  function goExams() {
    var b = [].slice.call(document.querySelectorAll('button,a')).filter(function (x) {
      return x.offsetParent !== null && /^(الامتحانات|مركز الامتحانات)$/.test(x.textContent.trim());
    })[0];
    if (b) { b.click(); return; }
    var c = [].slice.call(document.querySelectorAll('button,a')).filter(function (x) { return /ابدأ امتحان/.test(x.textContent); })[0];
    if (c) c.click();
  }

  /* ---------- 3. new exam notice ---------- */
  function buildNewExam() {
    var host = document.getElementById('msBento');
    if (!host || host.querySelector('.ps-newx')) return;
    api('coll=eq.publicExams&select=id,title:data->>title,subject:data->>subject,created:data->createdAt->>__ts&limit=400')
      .then(function (rows) {
        if (!rows || !rows.length) return;
        var seen = null;
        try { seen = JSON.parse(localStorage.getItem(SEEN) || 'null'); } catch (e) { }
        var ids = rows.map(function (r) { return r.id; });
        if (!seen) { localStorage.setItem(SEEN, JSON.stringify(ids)); return; }
        var fresh = rows.filter(function (r) { return seen.indexOf(r.id) === -1; });
        if (!fresh.length) { localStorage.setItem(SEEN, JSON.stringify(ids.concat(seen).slice(0, 800))); return; }
        var dismissed = '';
        try { dismissed = localStorage.getItem(DISMISS) || ''; } catch (e) { }
        if (dismissed === fresh[0].id) return;
        var one = fresh.slice().sort(function (a, b) { return String(b.created || '').localeCompare(String(a.created || '')); })[0];
        var bar = el('div', 'ps-newx');
        bar.innerHTML = '<span aria-hidden="true">🔔</span><b>نزل امتحان جديد' + (one.subject ? ' في ' + esc(one.subject) : '') + ': ' + esc(one.title || '') + '</b>' +
          '<button class="ps-newx-go" type="button">شوفه</button>' +
          '<button class="ps-x" type="button" aria-label="إغلاق">×</button>';
        host.insertBefore(bar, host.firstChild);
        bar.querySelector('.ps-newx-go').addEventListener('click', function () {
          localStorage.setItem(SEEN, JSON.stringify(ids.concat(seen).slice(0, 800)));
          goExams();
        });
        bar.querySelector('.ps-x').addEventListener('click', function () {
          localStorage.setItem(SEEN, JSON.stringify(ids.concat(seen).slice(0, 800)));
          try { localStorage.setItem(DISMISS, one.id); } catch (e) { }
          bar.remove();
        });
      });
  }

  function teamPicker() {
    /* النسخة الأصلية بتاعة التطبيق (#tmPop) هي المودال الصح: بتتحفظ في قاعدة البيانات
       وبتظهر مرة واحدة بس. بلاش نستبدلها بنسخة مؤقتة بتضيع مع كل إعادة رسم. */
    return;
  }

  /* the clock-only button under the main CTA: give it a name and a secondary look */
  function focusLabel() {
    var foc = document.querySelector('.bn-foc');
    if (!foc) return;
    if (!foc.querySelector('.ps-foc-t')) {
      var t = document.createElement('span');
      t.className = 'ps-foc-t';
      t.textContent = 'جلسة تركيز';
      foc.appendChild(t);
    }
    var st = foc.style;
    var _day = !!(document.body && document.body.classList.contains('day-theme'));
    st.setProperty('background', _day ? '#ffffff' : 'rgba(18,26,30,.94)', 'important');
    st.setProperty('background-image', 'none', 'important');
    st.setProperty('border', _day ? '1.5px solid rgba(20,150,130,.45)' : '1.5px solid rgba(126,247,224,.45)', 'important');
    st.setProperty('color', _day ? '#0d3a33' : '#eafaf7', 'important');
    var _ft = foc.querySelector('.ps-foc-t');
    if (_ft) { _ft.style.setProperty('color', _day ? '#0d3a33' : '#eafaf7', 'important'); _ft.style.setProperty('opacity', '1', 'important'); }
    st.setProperty('width', 'auto', 'important');
    st.setProperty('min-width', '0', 'important');
    st.setProperty('height', '44px', 'important');
    st.setProperty('padding', '0 18px', 'important');
    st.setProperty('display', 'inline-flex', 'important');
    st.setProperty('align-items', 'center', 'important');
    st.setProperty('justify-content', 'center', 'important');
    st.setProperty('gap', '8px', 'important');
    st.setProperty('box-shadow', 'none', 'important');
    st.setProperty('align-self', 'center', 'important');
    st.setProperty('font-weight', '700', 'important');
    st.setProperty('font-size', '14px', 'important');
    if (!foc.getAttribute('aria-label')) foc.setAttribute('aria-label', 'جلسة تركيز');
  }

  /* the greeting: Arabic greeting + the name as its own token */
  function localName() {
    try {
      var mu = JSON.parse(localStorage.getItem('ms_user') || 'null');
      if (mu && mu.name && String(mu.name).trim().length > 1) return mu.name;
    } catch (e) { }
    var uid = myUid(); if (!uid) return null;
    try {
      var st = JSON.parse(localStorage.getItem('mahmoud_study_v2_' + uid) || 'null');
      if (st && st.profile && st.profile.name && String(st.profile.name).trim().length > 1) return st.profile.name;
    } catch (e) { }
    return null;
  }
  function paintGreeting(nm) {
    var g = document.getElementById('bnNm');
    if (!g || !nm) return;
    var html = 'أهلاً <span class="ps-nm">' + esc(nm) + '</span> 👋';
    if (g.innerHTML !== html) g.innerHTML = html;
    try {
      g.style.setProperty('display', 'block', 'important');
      g.style.setProperty('white-space', 'normal', 'important');
      g.style.setProperty('line-height', '1.4', 'important');
      g.style.setProperty('text-align', 'right', 'important');
      g.style.setProperty('font-size', (window.innerWidth < 430 ? '17px' : '22px'), 'important');
    } catch (e) { }
  }
  function greetName() {
    var g = document.getElementById('bnNm');
    if (!g || g.querySelector('.ps-nm')) return;
    var local = localName();
    if (local) paintGreeting(local);
    var uid = myUid(); if (!uid) return;
    api('coll=eq.publicScores&id=eq.' + encodeURIComponent(uid) + '&select=name:data->>name&limit=1').then(function (r) {
      var name = r && r[0] && r[0].name;
      if (!name) return;
      paintGreeting(name);
      api('path=eq.' + encodeURIComponent('users/' + uid + '/private profile') + '&select=name:data->>name&limit=1').then(function (p) {
        var pn = p && p[0] && p[0].name;
        if (pn && /[\u0600-\u06FF]/.test(pn)) paintGreeting(pn);
      }).catch(function () { });
    });
  }


  /* the exam question builder is an admin tool but the app renders it for everyone; hide it for non-admins */
  function adminNow() {
    try {
      var u = JSON.parse(localStorage.getItem('ms_user') || 'null');
      var uid = u && (u.uid || u.id);
      if (window.isAdminUid && uid) return !!window.isAdminUid(uid);
    } catch (e) { }
    return false;
  }
  function adminGateFix() {
    var on = adminNow();
    var box = document.getElementById('questionBuilder');
    if (box) {
      if (on) { if (box.getAttribute('data-ps-hid')) { box.style.removeProperty('display'); box.removeAttribute('data-ps-hid'); } }
      else if (!box.getAttribute('data-ps-hid')) { box.setAttribute('data-ps-hid', '1'); box.style.setProperty('display', 'none', 'important'); }
    }
  }

  /* the app re-renders the tab bar and rewrites the active tab's own colours, so re-apply on every mutation */
  var _psObs = null, _psBusy = false, _psTimer = null;
  function navObserve() {
    if (_psObs || !window.MutationObserver) return;
    _psObs = new MutationObserver(function () {
      if (_psBusy) return;
      if (_psTimer) clearTimeout(_psTimer);
      _psTimer = setTimeout(function () {
        _psBusy = true;
        try { navFix(); } catch (e) { }
        try { chipFix(); } catch (e) { }
        try { chipFix2(); } catch (e) { }
        try { adminGateFix(); } catch (e) { }
        _psBusy = false;
      }, 120);
    });
    _psObs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
  }

  function watchGreeting() {
    try {
      new MutationObserver(function () {
        var g = document.getElementById('bnNm');
        if (g && !g.querySelector('.ps-nm')) setTimeout(greetName, 40);
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) { }
  }

  function injectCss() {
    var s = document.getElementById('ps-extra');
    if (!s) { s = document.createElement('style'); s.id = 'ps-extra'; }
    s.textContent = '#bnNm{display:block !important;flex-wrap:wrap;white-space:normal !important;line-height:1.4 !important}' +
      '#bnNm .ps-nm{display:inline !important;font-size:.72em !important;font-weight:800 !important;' +
      'color:var(--ps-accent,#7C4DFF) !important;letter-spacing:.2px;direction:ltr;unicode-bidi:isolate}' +
      '.empty[data-ps-list]::before,.empty[data-ps-list]::after{content:none !important;display:none !important;background:none !important}' +
      'html body .tabs{background:#FFFFFF !important;-webkit-backdrop-filter:none !important;backdrop-filter:none !important;' +
      'border-top:1px solid rgba(120,110,255,.22) !important;box-shadow:0 -8px 22px rgba(20,12,60,.10) !important}' +
      'html body .tabs .tab,html body .tabs .tab span,html body .tabs .tab small,html body .tabs .tab b{color:#3B2A63 !important}' +
      'html body .tabs .tab svg{color:#3B2A63 !important;stroke:#3B2A63 !important;opacity:1 !important}' +
      'html body .tabs .tab svg *{stroke:#3B2A63 !important}' +
      'html body .tabs .tab.active,html body .tabs .tab.active span{color:#5B2BD6 !important}' +
      'html body .tabs .tab.active svg,html body .tabs .tab.active svg *{color:#5B2BD6 !important;stroke:#5B2BD6 !important}' +
      'html body:not(.day-theme) .tabs{background:#1B1233 !important;border-top:1px solid rgba(169,139,255,.28) !important;' +
      'box-shadow:0 -8px 22px rgba(0,0,0,.45) !important}' +
      'html body:not(.day-theme) .tabs .tab,html body:not(.day-theme) .tabs .tab span{color:#D7CCF5 !important}' +
      'html body:not(.day-theme) .tabs .tab svg{color:#D7CCF5 !important;stroke:#D7CCF5 !important}' +
      'html body:not(.day-theme) .tabs .tab svg *{stroke:#D7CCF5 !important}' +
      'html body:not(.day-theme) .tabs .tab.active,html body:not(.day-theme) .tabs .tab.active span{color:#C7ABFF !important}' +
      'html body:not(.day-theme) .tabs .tab.active svg,html body:not(.day-theme) .tabs .tab.active svg *{color:#C7ABFF !important;stroke:#C7ABFF !important}';
    document.head.appendChild(s);
  }
  /* bottom nav: force an opaque surface and readable icons in both themes */
  function navFix() {
    var nav = document.querySelector('.tabs');
    if (!nav) return;
    var day = document.body.classList.contains('day-theme');
    var bg = day ? '#FFFFFF' : '#1B1233';
    var idle = day ? '#3B2A63' : '#E6DEFF';
    var act = day ? '#5B2BD6' : '#C7ABFF';
    nav.style.setProperty('background', bg, 'important');
    nav.style.setProperty('backdrop-filter', 'none', 'important');
    nav.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
    nav.style.setProperty('border-top', '1px solid ' + (day ? 'rgba(120,110,255,.22)' : 'rgba(169,139,255,.28)'), 'important');
    nav.style.setProperty('box-shadow', day ? '0 -8px 22px rgba(20,12,60,.10)' : '0 -8px 22px rgba(0,0,0,.45)', 'important');
    var tabs = nav.querySelectorAll('.tab');
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      var on = t.classList.contains('active');
      var c = on ? '#FFFFFF' : idle;
      t.style.setProperty('color', c, 'important');
      if (on) {
        t.style.setProperty('background', '#5B2BD6', 'important');
        t.style.setProperty('border-radius', '14px', 'important');
        t.style.setProperty('box-shadow', 'none', 'important');
      } else {
        t.style.setProperty('background', 'transparent', 'important');
        t.style.setProperty('box-shadow', 'none', 'important');
      }
      var kids = t.querySelectorAll('span,small,b,div');
      for (var k = 0; k < kids.length; k++) {
        kids[k].style.setProperty('color', c, 'important');
        if (on) kids[k].style.setProperty('background', 'transparent', 'important');
      }
      var svgs = t.querySelectorAll('svg');
      for (var s = 0; s < svgs.length; s++) {
        svgs[s].style.setProperty('color', c, 'important');
        svgs[s].style.setProperty('stroke', c, 'important');
        svgs[s].style.setProperty('fill', on ? '#FFFFFF' : 'none', 'important');
        var parts = svgs[s].querySelectorAll('*');
        for (var p = 0; p < parts.length; p++) {
          parts[p].style.setProperty('stroke', c, 'important');
          if (on) parts[p].style.setProperty('fill', '#FFFFFF', 'important');
        }
      }
    }
  }
  /* filter chips: one clear selected state, neutral the rest, no orange shadow */
  function chipFix() {
    var chips = document.querySelectorAll('button[data-k]');
    var day = document.body.classList.contains('day-theme');
    for (var i = 0; i < chips.length; i++) {
      var b = chips[i];
      if (!b.hasAttribute('data-ps-on')) {
        var st = b.getAttribute('style') || '';
        var sel = /font-weight:\s*(700|800|bold)/i.test(st) || /rgb\(31,\s*192,\s*127\)/.test(st);
        b.setAttribute('data-ps-on', sel ? '1' : '0');
      }
      var on = b.getAttribute('data-ps-on') === '1';
      b.style.setProperty('box-shadow', 'none', 'important');
      if (on) {
        b.style.setProperty('background', '#5B2BD6', 'important');
        b.style.setProperty('border', '1px solid #5B2BD6', 'important');
        b.style.setProperty('color', '#FFFFFF', 'important');
        b.style.setProperty('font-weight', '800', 'important');
      } else {
        b.style.setProperty('background', day ? '#FFFFFF' : '#1B1233', 'important');
        b.style.setProperty('color', day ? '#3B2A63' : '#D7CCF5', 'important');
        b.style.setProperty('border', '1px solid ' + (day ? 'rgba(91,43,214,.28)' : 'rgba(169,139,255,.34)'), 'important');
        b.style.setProperty('font-weight', '600', 'important');
      }
    }
    if (chips.length) {
      var el = chips[0].parentElement, hops = 0;
      while (el && hops < 6) {
        try {
          if (/auto|scroll/.test(getComputedStyle(el).overflowX)) {
            el.style.setProperty('padding-inline-end', '20px', 'important');
            el.style.setProperty('-webkit-mask-image', 'linear-gradient(to right, transparent 0, #000 18px)', 'important');
            el.style.setProperty('mask-image', 'linear-gradient(to right, transparent 0, #000 18px)', 'important');
            break;
          }
        } catch (x) { }
        el = el.parentElement; hops++;
      }
    }
  }

  /* exam-center subject chips: same treatment, detected by the app's own filled background */
  function chipFix2() {
    var day = document.body.classList.contains('day-theme');
    var rows = document.querySelectorAll('#msChips, [id$="Chips"], [id$="chips"]');
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      var kids = [].filter.call(row.children, function (e) {
        return /^(BUTTON|DIV|A)$/.test(e.tagName) && (e.textContent || '').trim().length > 0;
      });
      if (kids.length < 2) continue;
      var activeIdx = -1;
      for (var i = 0; i < kids.length; i++) {
        if (kids[i].getAttribute('data-ps-on') === '1') { activeIdx = i; break; }
      }
      if (activeIdx < 0) {
        for (var j = 0; j < kids.length; j++) {
          var bg = '';
          try { bg = getComputedStyle(kids[j]).backgroundColor || ''; } catch (e) { }
          var m = bg.match(/rgba?\(([^)]+)\)/);
          if (!m) continue;
          var p = m[1].split(',').map(function (s) { return parseFloat(s); });
          var alpha = p.length > 3 ? p[3] : 1;
          if (alpha > 0.15) { activeIdx = j; break; }
        }
      }
      if (activeIdx < 0) activeIdx = 0;
      for (var k = 0; k < kids.length; k++) {
        var b = kids[k], on = k === activeIdx;
        b.setAttribute('data-ps-on', on ? '1' : '0');
        b.style.setProperty('box-shadow', 'none', 'important');
        if (on) {
          b.style.setProperty('background', '#5B2BD6', 'important');
          b.style.setProperty('border', '1px solid #5B2BD6', 'important');
          b.style.setProperty('color', '#FFFFFF', 'important');
          b.style.setProperty('font-weight', '800', 'important');
        } else {
          b.style.setProperty('background', day ? '#FFFFFF' : '#1B1233', 'important');
          b.style.setProperty('color', day ? '#3B2A63' : '#D7CCF5', 'important');
          b.style.setProperty('border', '1px solid ' + (day ? 'rgba(91,43,214,.28)' : 'rgba(169,139,255,.34)'), 'important');
          b.style.setProperty('font-weight', '600', 'important');
        }
      }
      try {
        if (/auto|scroll/.test(getComputedStyle(row).overflowX)) {
          row.style.setProperty('padding-inline-end', '20px', 'important');
          row.style.setProperty('-webkit-mask-image', 'linear-gradient(to right, transparent 0, #000 18px)', 'important');
          row.style.setProperty('mask-image', 'linear-gradient(to right, transparent 0, #000 18px)', 'important');
        }
      } catch (e) { }
    }
  }

  /* card actions: keep the delete button off the watch link */
  function cardActions() {
    var links = document.querySelectorAll('.item a[href*="youtube"], .item a[href*="youtu.be"]');
    for (var i = 0; i < links.length; i++) {
      links[i].style.setProperty('display', 'inline-flex', 'important');
      links[i].style.setProperty('align-items', 'center', 'important');
      links[i].style.setProperty('max-width', '100%', 'important');
      links[i].style.setProperty('margin', '0 0 8px', 'important');
    }
    var btns = document.querySelectorAll('.item .btn.danger, .item .btn.ghost');
    for (var j = 0; j < btns.length; j++) {
      btns[j].style.setProperty('display', 'inline-flex', 'important');
      btns[j].style.setProperty('position', 'static', 'important');
      btns[j].style.setProperty('margin-top', '8px', 'important');
      btns[j].style.setProperty('clear', 'both', 'important');
    }
  }

  /* card media: a real thumbnail for videos, a clean placeholder for exams */
  function cleanEmpty(e) {
    var txt = (e.textContent || '').replace(/\s+/g, '');
    var hh = 0;
    try { hh = e.getBoundingClientRect().height; } catch (x) { }
    if (!e.querySelector('.item') && txt.length === 0 && hh < 170) {
      e.style.setProperty('display', 'none', 'important');
      return;
    }
    e.style.setProperty('border', '0', 'important');
    e.style.setProperty('background', 'transparent', 'important');
    e.style.setProperty('box-shadow', 'none', 'important');
    var hasItems = !!e.querySelector('.item');
    if (hasItems) e.setAttribute('data-ps-list', '1');
    var kids = e.children;
    for (var i = 0; i < kids.length; i++) {
      var c = kids[i];
      if (c.classList && c.classList.contains('item')) continue;
      var h = 0;
      try { h = c.getBoundingClientRect().height; } catch (x) { }
      if (hasItems && h < 170) {
        c.style.setProperty('display', 'none', 'important');
        continue;
      }
      var inner = c.querySelectorAll('*');
      for (var r = 0; r < inner.length; r++) {
        try {
          var bg = getComputedStyle(inner[r]).backgroundColor || '';
          var m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
          if (m && +m[1] > 150 && +m[2] < 90 && +m[3] < 90) inner[r].style.setProperty('display', 'none', 'important');
        } catch (x) { }
      }
      var svg = c.querySelector('svg');
      if (svg) { svg.style.setProperty('color', '#5B2BD6', 'important'); svg.style.setProperty('stroke', 'currentColor', 'important'); }
    }
  }
  function hideStrayIcons() {
    var items = document.querySelectorAll('.item');
    var seen = [];
    for (var i = 0; i < items.length; i++) {
      var p = items[i].parentElement;
      if (!p || seen.indexOf(p) >= 0) continue;
      seen.push(p);
      var kids = p.children;
      for (var k = 0; k < kids.length; k++) {
        var c = kids[k];
        if (c.classList && c.classList.contains('item')) continue;
        var h = 0;
        try { h = c.getBoundingClientRect().height; } catch (x) { }
        var t = (c.textContent || '').trim();
        var deco = !!c.querySelector('svg,img') && !c.querySelector('button,a') && t.length < 3;
        if (h > 0 && h < 170 && deco) c.style.setProperty('display', 'none', 'important');
      }
    }
  }
  function mediaFix() {
    try { hideStrayIcons(); } catch (x) { }
    var es = document.querySelectorAll('.empty');
    for (var i = 0; i < es.length; i++) cleanEmpty(es[i]);
    var links = document.querySelectorAll('a[href*="youtube.com/watch"], a[href*="youtu.be/"]');
    for (var j = 0; j < links.length; j++) {
      var a = links[j];
      var mm = (a.href || '').match(/[?&]v=([\w-]{6,})/) || (a.href || '').match(/youtu\.be\/([\w-]{6,})/);
      if (!mm) continue;
      var host = a.closest ? (a.closest('.item') || a.parentElement) : a.parentElement;
      if (!host || host.querySelector('img[data-ps-thumb]')) continue;
      var ph = host.querySelector('.empty');
      var img = document.createElement('img');
      img.src = 'https://i.ytimg.com/vi/' + mm[1] + '/hqdefault.jpg';
      img.loading = 'lazy';
      img.alt = '';
      img.setAttribute('data-ps-thumb', '1');
      img.style.cssText = 'display:block;width:100%;max-width:320px;aspect-ratio:16/9;object-fit:cover;border-radius:14px;margin:0 0 10px;background:rgba(0,0,0,.06)';
      if (ph) { ph.replaceWith(img); } else { host.insertBefore(img, host.firstChild); }
    }
  }


  function adminEntryFix() {
    try {
      var adm = false;
      try { adm = adminNow(); } catch (e) { }
      var bs = document.querySelectorAll('button,a,[onclick]');
      for (var i = 0; i < bs.length; i++) {
        var b = bs[i], oc = b.getAttribute('onclick') || '';
        if (oc.indexOf("go('admin')") >= 0 && (b.textContent || '').indexOf('لوحة الإدارة') >= 0) {
          if (!adm) { b.style.display = 'none'; b.setAttribute('data-ps-admh','1'); }
          else if (b.getAttribute('data-ps-admh')) { b.style.display = ''; b.removeAttribute('data-ps-admh'); }
        }
      }
    } catch (e) { }
  }

  var _arWas = false, _fHome = null;
  function arenaFix() {
    try {
      var ar = document.getElementById('arena');
      if (!ar) return;
      var vis = getComputedStyle(ar).display !== 'none';
      var f = document.querySelector('.footer');
      if (vis) {
        if (f && !ar.contains(f)) {
          if (!_fHome) { _fHome = { p: f.parentNode, n: f.nextSibling }; }
          ar.appendChild(f);
        }
        if (!_arWas) {
          _arWas = true;
          [600, 1800, 3600, 6000].forEach(function (d) {
            setTimeout(function () {
              try { if (typeof window.arenaLoad === 'function') window.arenaLoad(); } catch (e) { }
            }, d);
          });
        }
      } else {
        _arWas = false;
        if (f && _fHome && ar.contains(f)) { try { _fHome.p.insertBefore(f, _fHome.n); } catch (e) { } }
      }
    } catch (e) { }
  }

  function extraCss() {
    try {
      if (document.getElementById('ps-extra-css')) return;
      var st = document.createElement('style');
      st.id = 'ps-extra-css';
      st.textContent = [
        '.footer .dev-link{color:#5B2BD6!important;border-color:#5B2BD6!important;background:transparent!important}',
        '.footer .dev-link svg{fill:#5B2BD6!important}',
        'body:not(.day-theme) .footer .dev-link{color:#C9B6FF!important;border-color:#5B2BD6!important}',
        'body:not(.day-theme) .footer .dev-link svg{fill:#C9B6FF!important}',
        'body:not(.day-theme) #arena .ar-hero{background:#1B1233!important;border-color:#3B2A63!important}',
        'body:not(.day-theme) #backlog .card.msv,body:not(.day-theme) #backlog .card{background:#1B1233!important;border-color:#3B2A63!important}',
        'body.day-theme #arena .ar-hero{background:#F3EEFF!important;border-color:#D9C9FF!important}',
        '@media (max-width:430px){#backlogDays,#dailyCapacity,#backlogInput{display:block!important;width:100%!important;box-sizing:border-box!important;margin-top:6px!important}',
        '@media (max-width:430px){#backlog .formgrid{grid-template-columns:1fr!important;gap:10px!important}}',
        'header{background:#100D1C!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}',
        'body.day-theme header{background:#ffffff!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}',
        'body:not(.day-theme) .modebtn{background:#2A1B45!important;border-color:#5B2BD6!important;color:#E9DEFF!important}',
        'body.day-theme .modebtn{background:#F1EAFF!important;border-color:#D9C9FF!important;color:#5B2BD6!important}',
        '#v3top{background:#5B2BD6!important;color:#fff!important;border:1px solid #5B2BD6!important;box-shadow:0 10px 24px rgba(91,43,214,.35)!important;font-weight:800!important}',
        '#arena{padding-bottom:8px}'
      ].join('\n');
      document.head.appendChild(st);
    } catch (e) { }
  }


  function examPadFix() {
    try {
      var subs = [];
      var all = document.querySelectorAll('button');
      for (var i = 0; i < all.length; i++) {
        if (/تسليم/.test(all[i].textContent || '') && all[i].offsetParent !== null) subs.push(all[i]);
      }
      if (!subs.length) return;
      var navH = 0;
      var fx = [];
      var els = document.querySelectorAll('body *');
      for (var j = 0; j < els.length; j++) {
        var c = getComputedStyle(els[j]), r = els[j].getBoundingClientRect();
        if (c.position === 'fixed' && r.height > 40 && r.height < 130 && r.width > innerWidth * 0.6 && r.bottom > innerHeight - 8) fx.push(r.height);
      }
      if (fx.length) navH = Math.round(fx[0]);
      if (!navH) navH = 66;
      var pad = (navH + 36) + 'px';
      var host = subs[0];
      for (var k = 0; k < 8 && host.parentElement; k++) {
        host = host.parentElement;
        if (host.getBoundingClientRect().height > innerHeight * 0.5) break;
      }
      if (host && host.style.paddingBottom !== pad) host.style.paddingBottom = pad;
      var sec = null;
      try { sec = subs[0].closest('section.page'); } catch (e) { sec = null; }
      if (sec && sec.style.paddingBottom !== pad) sec.style.paddingBottom = pad;
    } catch (e) { }
  }

  function topBtnFix() {
    try {
      var t = document.getElementById('v3top');
      if (!t) return;
      var want = 'rgb(91, 43, 214)';
      var c = getComputedStyle(t);
      if (c.backgroundColor !== want) t.style.setProperty('background', '#5B2BD6', 'important');
      if (c.color !== 'rgb(255, 255, 255)') t.style.setProperty('color', '#fff', 'important');
      t.style.setProperty('border', '1px solid #5B2BD6', 'important');
      t.style.setProperty('box-shadow', '0 10px 24px rgba(91,43,214,.35)', 'important');
      t.style.setProperty('font-weight', '800', 'important');
    } catch (e) { }
  }


  function headerFix() {
    try {
      var h = document.querySelector('header');
      if (!h) return;
      var day = document.body.classList.contains('day-theme');
      h.style.setProperty('background', day ? '#ffffff' : '#100D1C', 'important');
      h.style.setProperty('backdrop-filter', 'none', 'important');
      h.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
    } catch (e) { }
  }


  function toggleFix() {
    try {
      var ids = ['dayNightToggle', 'notifBtn'];
      for (var i = 0; i < ids.length; i++) {
        var t = document.getElementById(ids[i]);
        if (!t) continue;
        t.style.setProperty('background', '#5B2BD6', 'important');
        t.style.setProperty('color', '#ffffff', 'important');
        t.style.setProperty('border', '1px solid #5B2BD6', 'important');
        t.style.setProperty('box-shadow', '0 6px 16px rgba(91,43,214,.28)', 'important');
      }
    } catch (e) { }
  }


  function exBarFix() {
    try {
      var e = document.querySelector('.exBar');
      if (!e) return;
      var day = document.body.classList.contains('day-theme');
      e.style.setProperty('background', day ? '#ffffff' : '#1B1233', 'important');
      e.style.setProperty('backdrop-filter', 'none', 'important');
      var col = day ? '#3B2A63' : '#F3EEFF';
      e.style.setProperty('color', col, 'important');
      var kids = e.querySelectorAll('*');
      for (var i = 0; i < kids.length; i++) {
        if (kids[i].classList && (kids[i].classList.contains('exC') || kids[i].classList.contains('exT') || kids[i].classList.contains('exRow'))) {
          kids[i].style.setProperty('color', col, 'important');
        }
      }
    } catch (e2) { }
  }


  function examMode() {
    try {
      var t = document.getElementById('dayNightToggle');
      if (!t) return;
      var inExam = !!document.querySelector('.exBar');
      if (inExam) t.style.setProperty('display', 'none', 'important');
      else t.style.removeProperty('display');
      var top = document.getElementById('v3top');
      if (top) {
        if (inExam) top.style.setProperty('display', 'none', 'important');
        else top.style.removeProperty('display');
      }
    } catch (e) { }
  }

  function chipsFix() {
    try {
      var ch = document.getElementById('msChips');
      if (!ch) return;
      if (window.scrollY > 40) ch.style.setProperty('display', 'none', 'important');
      else ch.style.removeProperty('display');
    } catch (e) { }
  }

  function brandFix() {
    try {
      if (window.innerWidth > 430) return;
      var d = document.querySelector('header .brand > div');
      if (!d) return;
      d.style.setProperty('overflow', 'hidden', 'important');
      d.style.setProperty('white-space', 'nowrap', 'important');
      var sm = d.querySelector('small');
      if (sm) sm.style.setProperty('display', 'none', 'important');
      var st = document.querySelectorAll('header .status');
      for (var j = 0; j < st.length; j++) st[j].style.setProperty('display', 'none', 'important');
    } catch (e) { }
  }

  function chrome() { try { injectCss(); } catch (e) { } try { navFix(); } catch (e) { } try { chipFix(); } catch (e) { } try { chipFix2(); } catch (e) { } try { cardActions(); } catch (e) { } try { mediaFix(); } catch (e) { } try { focusLabel(); } catch (e) { } try { greetName(); } catch (e) { } try { extraCss(); } catch (e) { } try { adminEntryFix(); } catch (e) { } try { arenaFix(); } catch (e) { } try { examPadFix(); } catch (e) { } try { topBtnFix(); } catch (e) { } try { headerFix(); } catch (e) { } try { toggleFix(); } catch (e) { } try { exBarFix(); } catch (e) { } try { brandFix(); } catch (e) { } try { chipsFix(); } catch (e) { } try { examMode(); } catch (e) { } }

  function boot() {
    chrome();
    if (!token()) return;
    buildLive();
    buildComp();
    buildNewExam();
    teamPicker();
  }
  function later(fn) { setTimeout(function () { try { fn(); } catch (e) { } }, 900); }

  if (document.readyState === 'complete' || document.readyState === 'interactive') later(boot);
  else document.addEventListener('DOMContentLoaded', function () { later(boot); });
  setTimeout(chrome, 1200); setTimeout(chrome, 3000); setTimeout(chrome, 6000);
  var _psTicks = 0;
  var _psIv = setInterval(function () {
    try { navFix(); } catch (e) { }
    try { chipFix(); } catch (e) { } try { chipFix2(); } catch (e) { }
    try { cardActions(); } catch (e) { }
    try { mediaFix(); } catch (e) { }
    try { adminGateFix(); } catch (e) { }
    try { adminEntryFix(); } catch (e) { }
    try { arenaFix(); } catch (e) { }
    try { examPadFix(); } catch (e) { }
    try { topBtnFix(); } catch (e) { }
    try { headerFix(); } catch (e) { }
    try { toggleFix(); } catch (e) { }
    try { exBarFix(); } catch (e) { }
    try { brandFix(); } catch (e) { }
    try { chipsFix(); } catch (e) { }
    try { examMode(); } catch (e) { }
    if (++_psTicks > 400) clearInterval(_psIv);
  }, 1500);
  try { window.__psFix = function () { chrome(); navFix(); chipFix(); chipFix2(); cardActions(); mediaFix(); return window.__PS_VER; }; } catch (e) { }
  try { watchGreeting(); } catch (e) { }
  try { watchChrome(); } catch (e) { }
  try { navObserve(); } catch (e) { }
  try { adminGateFix(); } catch (e) { }
  try { extraCss(); } catch (e) { }
  try { adminEntryFix(); } catch (e) { }
  try { arenaFix(); } catch (e) { }
  try { examPadFix(); } catch (e) { }
  try { topBtnFix(); } catch (e) { }
  try { headerFix(); } catch (e) { }
  try { toggleFix(); } catch (e) { }
  try { exBarFix(); } catch (e) { }
  try { brandFix(); } catch (e) { }
  try { chipsFix(); } catch (e) { }
  try { examMode(); } catch (e) { }

  document.addEventListener('click', function () { setTimeout(function () { try { chrome(); navFix(); chipFix(); cardActions(); mediaFix(); greetName(); extraCss(); adminEntryFix(); arenaFix(); examPadFix(); topBtnFix(); headerFix(); toggleFix(); exBarFix(); brandFix(); chipsFix(); examMode(); buildLive(); buildComp(); buildNewExam(); teamPicker(); } catch (e) { } }, 700); }, true);
} catch (_psErr) { try { window.__PS_ERR = String((_psErr && _psErr.message) || _psErr); } catch (x) { } }
})();
/* --- MSX SERVER GRADING (phase B1: one exam graded on the server, old grading as fallback) --- */
(function () {
  'use strict';
  var FN = 'https://zxlcseftismsoztaadiw.supabase.co/functions/v1/grade-exam';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';
  var TARGET = 'rb8D07XVEp1yWhRT1Tct';
  var orig = window.fetch;
  if (!orig || orig.__msxG) return;

  function token() { try { return JSON.parse(localStorage.getItem('ms_sess') || '{}').a || ''; } catch (e) { return ''; } }
  function findSubmission(node, depth) {
    if (!node || depth > 5 || typeof node !== 'object') return null;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) { var r = findSubmission(node[i], depth + 1); if (r) return r; }
      return null;
    }
    var d = node.data && typeof node.data === 'object' ? node.data : node;
    if (d && typeof d.examId === 'string' && Array.isArray(d.answers)) {
      return { row: node, data: d };
    }
    for (var k in node) { if (Object.prototype.hasOwnProperty.call(node, k)) { var x = findSubmission(node[k], depth + 1); if (x) return x; } }
    return null;
  }
  function apply(sub, res) {
    var byI = {};
    (res.perQuestion || []).forEach(function (p) { byI[Number(p.index)] = p; });
    sub.score = res.score;
    sub.total = res.total;
    sub.status = 'تم التصحيح تلقائياً';
    sub.answers.forEach(function (a) {
      var p = byI[Number(a.questionIndex)];
      if (!p) return;
      a.isCorrect = !!p.isCorrect;
      a.earned = p.isCorrect ? (Number(p.points) || 0) : 0;
    });
    return sub;
  }
  var patched = function (input, init) {
    try {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      if (/\/rest\/v1\//.test(url) && (method === 'POST' || method === 'PATCH' || method === 'PUT') && init && typeof init.body === 'string') {
        var payload = JSON.parse(init.body);
        var found = findSubmission(payload, 0);
        var sub = found ? found.data : null;
        var t = token();
        if (sub && sub.examId === TARGET && t) {
          var body = {
            examId: sub.examId,
            answers: sub.answers.map(function (a) { return { questionIndex: Number(a.questionIndex), choice: String(a.studentChoice != null ? a.studentChoice : '') }; }),
            doc: { coll: found.row.coll || 'examSubmissions', path: found.row.path || '', id: found.row.id || '', data: sub }
          };
          return orig.call(window, FN, {
            method: 'POST',
            headers: { 'content-type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + t },
            body: JSON.stringify(body)
          }).then(function (r) { return r.ok ? r.json() : null; })
            .then(function (res) {
              if (res && typeof res.score === 'number') {
                if (res.saved === true) {
                  return new Response(JSON.stringify([{ ok: true, serverGraded: true }]), { status: 201, headers: { 'content-type': 'application/json' } });
                }
                apply(sub, res);
                return orig.call(window, input, { method: init.method, headers: init.headers, body: JSON.stringify(payload) });
              }
              return orig.call(window, input, init);
            })
            .catch(function () { return orig.call(window, input, init); });
        }
      }
    } catch (e) { }
    return orig.apply(window, arguments);
  };
  patched.__msxG = 1;
  window.fetch = patched;
})();
/* --- MSX NET LOG (temporary: record how the app really writes submissions) --- */
(function () {
  'use strict';
  if (window.__msxNet) return;
  var log = window.__msxNet = [];
  function push(o) { try { log.push(o); if (log.length > 40) log.shift(); } catch (e) { } }
  function peek(body) {
    if (typeof body !== 'string') return { type: typeof body, len: 0 };
    var o = { type: 'string', len: body.length, hasExamSub: body.indexOf('examSubmissions') > -1, hasExamId: body.indexOf('examId') > -1, hasAnswers: body.indexOf('answers') > -1 };
    try { var j = JSON.parse(body); o.keys = Array.isArray(j) ? 'array[' + j.length + ']' : Object.keys(j).join(','); if (j && j.coll) o.coll = j.coll; if (j && j.data && j.data.examId) o.examId = String(j.data.examId).slice(0, 12); } catch (e) { o.parse = false; }
    return o;
  }
  var XO = XMLHttpRequest.prototype.open, XS = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this.__msx = { m: String(m).toUpperCase(), u: String(u).slice(0, 90) }; return XO.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (b) {
    try { if (this.__msx) { var p = peek(b); if (/rest\/v1|functions\/v1/.test(this.__msx.u)) push({ via: 'xhr', m: this.__msx.m, u: this.__msx.u, body: p }); } } catch (e) { }
    return XS.apply(this, arguments);
  };
  if (navigator.sendBeacon) {
    var SB = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = function (u, d) { try { push({ via: 'beacon', u: String(u).slice(0, 90), body: peek(d) }); } catch (e) { } return SB(u, d); };
  }
  var OF = window.fetch;
  window.fetch = function (input, init) {
    try {
      var u = typeof input === 'string' ? input : (input && input.url) || '';
      var m = String((init && init.method) || 'GET').toUpperCase();
      if (/rest\/v1|functions\/v1/.test(u) && m !== 'GET') push({ via: 'fetch', m: m, u: u.slice(0, 90), body: peek(init && init.body) });
    } catch (e) { }
    return OF.apply(this, arguments);
  };
})();


/* msx-resultfix: شاشة نتيجة الامتحان تقرا من الصف المحفوظ (مصحح على السيرفر) */
(function () {
  if (window.__msxRF) return; window.__msxRF = 1;
  var SB = 'https://zxlcseftismsoztaadiw.supabase.co';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';           /* بيتحط من إعداد polish.js */
  var JWT = null;                /* لو موجود بنستخدمه، وإلا KEY */
  function sess() { try { return JSON.parse(localStorage.getItem('ms_sess') || '{}'); } catch (e) { return {}; } }
  function examId() { var m = location.search.match(/[?&]exam=([^&]+)/); return m ? decodeURIComponent(m[1]) : null; }
  function tier(p) {
    if (p < 50) return ['rv-sum low', 'محتاج مراجعة أكتر، جرّب تاني وهتتحسن 🌱'];
    if (p < 75) return ['rv-sum mid', 'جيد، وفي مجال للتحسين 💪'];
    if (p < 100) return ['rv-sum ', 'جيد جداً، كمّل كده 👏'];
    return ['rv-sum ', 'ممتاز! أداء رائع 🏆'];
  }
  function setText(el, v) { if (el && el.textContent !== String(v)) el.textContent = v; }
  /* أي طابع زمني: نص ISO، رقم، أو {__ts} */
  function num(v) {
    if (v === null || v === undefined) return 0;
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (typeof v === 'string') { var t = Date.parse(v); if (isFinite(t)) return t; var n = Number(v); return isFinite(n) ? n : 0; }
    if (typeof v === 'object') { if (v.__ts !== undefined) return num(v.__ts); if (v.seconds !== undefined) return num(v.seconds) * 1000; }
    return 0;
  }
  function tsOf(d) {
    d = d || {};
    return Math.max(num(d.submittedAt), num(d.createdAt), num(d.updatedAt), num(d.gradedAtMs), num(d.gradedAt));
  }
  function newest(rows) {
    var best = null, bestTs = -1, bestServer = false;
    rows.forEach(function (r) {
      var d = r.data || {}, ts = tsOf(d), srv = d.gradedBy === 'server';
      if (ts > bestTs || (ts === bestTs && srv && !bestServer)) { best = r; bestTs = ts; bestServer = srv; }
    });
    return best;
  }
  function choices(root) {
    var names = {};
    root.querySelectorAll('input[type=radio]').forEach(function (r) { names[r.name] = 1; });
    return Object.keys(names).sort(function (a, b) {
      return (Number(String(a).replace(/\D/g, '')) || 0) - (Number(String(b).replace(/\D/g, '')) || 0);
    }).map(function (n) {
      var c = root.querySelector('input[name="' + n + '"]:checked');
      return c ? String(c.value) : null;   /* سؤال فاضي = null مش 0 */
    });
  }
  function seqMatch(rows, ch) {
    if (!ch.length) return null;
    for (var i = 0; i < rows.length; i++) {
      var a = (rows[i].data && rows[i].data.answers) || [];
      if (a.length !== ch.length) continue;
      var same = true;
      for (var j = 0; j < a.length; j++) {
        var v = (a[j].studentChoice === undefined || a[j].studentChoice === null || a[j].studentChoice === '') ? null : String(a[j].studentChoice);
        if (v !== ch[j]) { same = false; break; }
      }
      if (same) return rows[i];
    }
    return null;
  }
  function applyRow(root, row) {
    var d = row.data || {}, ans = Array.isArray(d.answers) ? d.answers : [];
    var n = ans.length || 20, correct = 0, earned = 0, total = 0, essay = 0, answered = 0;
    ans.forEach(function (a) {
      total += Number(a.points || 0); earned += Number(a.earned || 0);
      if (a.isCorrect) correct++;
      if ((a.type || 'mcq') !== 'mcq') { essay++; return; }
      var ch = a.studentChoice;
      if (ch !== undefined && ch !== null && ch !== '') answered++;
    });
    var wrong = Math.max(0, answered - correct), blank = Math.max(0, n - essay - answered);
    var pct = Number(d.percent);
    if (!isFinite(pct)) pct = total > 0 ? Math.round(earned * 100 / total) : Math.round(correct * 100 / n);
    var t = tier(pct);
    var sum = root.querySelector('.rv-sum'); if (sum) sum.className = t[0];
    setText(root.querySelector('.rv-verdict'), t[1]);
    setText(root.querySelector('#rvPct'), pct + '%');
    setText(root.querySelector('.rv-pct small'), earned + ' من ' + (total || n));
    var fg = root.querySelector('.rv-ring circle.fg');
    if (fg) { var C = 2 * Math.PI * 52; fg.setAttribute('data-pct', pct); fg.style.strokeDashoffset = (C * (1 - pct / 100)).toFixed(3); }
    var chips = root.querySelectorAll('.rv-chip'), vals = [correct, wrong, blank, essay];
    chips.forEach(function (c, i) { setText(c.querySelector('b'), vals[i] || 0); });
    var fl = root.querySelector('.rv-filters');
    if (fl) {
      var onBtn = fl.querySelector('.rv-f.on'), active = onBtn ? onBtn.getAttribute('data-f') : 'all';
      fl.innerHTML = '';
      [['all', 'الكل (' + n + ')'], ['ok', 'الصحيحة (' + correct + ')'], ['bad', 'الخاطئة (' + (n - correct) + ')']].forEach(function (p) {
        var b = document.createElement('button');
        b.className = 'rv-f' + (p[0] === active ? ' on' : '');
        b.setAttribute('data-f', p[0]);
        b.setAttribute('onclick', "UX.filter('" + p[0] + "')");
        b.textContent = p[1];
        fl.appendChild(b);
      });
    }
    root.querySelectorAll('#rvList .rv-q').forEach(function (card, i) {
      var a = ans[i]; if (!a) return;
      var ok = !!a.isCorrect;
      card.classList.toggle('ok', ok); card.classList.toggle('bad', !ok);
      card.setAttribute('data-st', ok ? 'ok' : 'bad');
      setText(card.querySelector('.rv-badge'), ok ? 'إجابة صحيحة ✓' : 'إجابة خاطئة ✗');
      setText(card.querySelector('.rv-pts'), Number(a.earned || 0) + '/' + Number(a.points || 0));
    });
  }
  function neutralize(root) {
    setText(root.querySelector('#rvPct'), '—');
    setText(root.querySelector('.rv-pct small'), 'النتيجة هتظهر في صفحتك');
    setText(root.querySelector('.rv-verdict'), 'تم تسليم إجاباتك، والنتيجة هتظهر في صفحتك.');
    root.querySelectorAll('.rv-chip b').forEach(function (b) { setText(b, '—'); });
    root.querySelectorAll('#rvList .rv-q .rv-badge').forEach(function (b) { setText(b, '—'); });
    root.querySelectorAll('#rvList .rv-q .rv-pts').forEach(function (b) { setText(b, '—'); });
    var acts = root.querySelector('.rv-actions');
    if (acts && !acts.querySelector('[data-msx-refresh]')) {
      var btn = document.createElement('button');
      btn.className = 'btn greenbtn'; btn.setAttribute('data-msx-refresh', '1');
      btn.textContent = '🔄 تحديث النتيجة';
      btn.onclick = function () { location.reload(); };
      acts.insertBefore(btn, acts.firstChild);
   Adds: live product numbers, a weekly competition panel, a dismissible
   "new exam" notice. Reads only existing collections, writes nothing. */
(function () {
  'use strict';
  try { window.__PS_VER = 'v38'; } catch (e) { }
  try {
  var URL_ = 'https://zxlcseftismsoztaadiw.supabase.co';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';
  var SEEN = 'ps_exam_seen_v1';
  var DISMISS = 'ps_newx_dismiss_v1';

  function sess() { try { return JSON.parse(localStorage.getItem('ms_sess') || 'null'); } catch (e) { return null; } }
  function token() { var s = sess(); return s && s.a ? s.a : null; }
  function jwt() {
    var t = token(); if (!t) return null;
    try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { return null; }
  }
  function myUid() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('mahmoud_study_v2_') === 0) return k.slice('mahmoud_study_v2_'.length);
      }
    } catch (e) { }
    var p = jwt();
    return p ? p.sub : null;
  }
  function hdr(extra) {
    var t = token(); if (!t) return null;
    var h = { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }
  function api(q, extra) {
    var h = hdr(extra); if (!h) return Promise.resolve(null);
    return fetch(URL_ + '/rest/v1/docs?' + q, { headers: h }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function countOf(coll) {
    var h = hdr({ Prefer: 'count=exact', Range: '0-0' }); if (!h) return Promise.resolve(null);
    return fetch(URL_ + '/rest/v1/docs?coll=eq.' + coll + '&select=id', { method: 'HEAD', headers: h })
      .then(function (r) {
        var cr = r.headers.get('content-range') || '';
        var n = parseInt((cr.split('/')[1] || ''), 10);
        return isNaN(n) ? null : n;
      }).catch(function () { return null; });
  }
  function studentCount() {
    return fetch(URL_ + '/rest/v1/student_count?select=total', { headers: { apikey: KEY } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) {
        var n = rows && rows[0] ? parseInt(rows[0].total, 10) : null;
        if (n != null && !isNaN(n)) return n;
        return countOf('publicScores');
      }).catch(function () { return countOf('publicScores'); });
  }
  function examCount() {
    try {
      var chip = document.querySelector('#msChips button');
      if (chip) { var m = (chip.textContent || '').replace(/\s+/g, '').match(/(\d+)/); if (m) return parseInt(m[1], 10); }
      var ex = document.getElementById('exams');
      if (ex) { var n = ex.querySelectorAll('a[href$=".html"]').length; if (n) return n; }
    } catch (e) { }
    return null;
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function num(n) { return (n == null) ? '—' : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function ar(n) { return (n == null) ? '—' : n.toLocaleString('ar-EG'); }

  function countUp(node, target) {
    if (target == null) { node.textContent = '—'; return; }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { node.textContent = num(target); return; }
    var start = 0, dur = 650, t0 = performance.now();
    function step(t) {
      var p = Math.min(1, (t - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      node.textContent = num(Math.round(start + (target - start) * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- 1. live numbers inside the hero ---------- */
  var liveLoaded = false, compLoaded = false;
  function buildLive() {
    var hero = document.querySelector('#msBento .bn-hero');
    if (!hero || liveLoaded) return;
    var box = hero.querySelector('.ps-live');
    if (!box) {
    box = el('div', 'ps-live');
    box.innerHTML =
      '<div><b data-k="students">—</b><span>طالب مسجل</span></div>' +
      '<div><b data-k="exams">—</b><span>امتحان متاح</span></div>' +
      '<div><b data-k="videos">—</b><span>فيديو في المكتبة</span></div>';
    var cta = hero.querySelector('.bn-cta');
    if (cta && cta.parentNode === hero) hero.insertBefore(box, cta); else hero.appendChild(box);
    }
    Promise.all([studentCount(), countOf('publicVideos')])
      .then(function (r) {
        var students = r[0];
        var exams = examCount();
        countUp(box.querySelector('[data-k="students"]'), students);
        countUp(box.querySelector('[data-k="exams"]'), exams);
        countUp(box.querySelector('[data-k="videos"]'), r[1]);
        liveLoaded = (r[0] != null || r[1] != null || exams != null);
      });
  }

  /* ---------- 2. weekly competition panel ---------- */
  function buildComp() {
    var hero = document.querySelector('#msBento .bn-hero');
    if (!hero || !hero.parentNode || compLoaded) return;
    var panel = document.querySelector('.ps-comp');
    if (!panel) {
    panel = el('section', 'ps-comp');
    panel.innerHTML = '<div class="ps-comp-h"><h3>🏆 منافسة الأسبوع</h3><span class="ps-chip">يتحدّث تلقائيًا</span></div>' +
      '<div class="ps-podium"><div class="ps-skel"></div></div>';
    hero.parentNode.insertBefore(panel, hero.nextSibling);
    }

    api('coll=eq.publicScores&select=id,name:data->>name,wk:data->>weekPoints,pts:data->>points,ex:data->>exams,st:data->>streak&order=data->>weekPoints.desc&limit=60')
      .then(function (rows) {
        if (!rows || !rows.length) { panel.querySelector('.ps-podium').innerHTML = '<div class="ps-empty">المنافسة لسه بتفتح، حلّ امتحان وابدأ اجمع نقاط.</div>'; return; }
        var list = rows.map(function (r) {
          return { id: r.id, name: (r.name || 'طالب'), wk: parseInt(r.wk || 0, 10) || 0, pts: parseInt(r.pts || 0, 10) || 0, ex: parseInt(r.ex || 0, 10) || 0, st: parseInt(r.st || 0, 10) || 0 };
        }).filter(function (r) { return r.wk > 0; });
        var me = myUid();
        var myIdx = -1;
        for (var i = 0; i < list.length; i++) { if (list[i].id === me) { myIdx = i; break; } }
        compLoaded = true;
        var top = list.slice(0, 3);
        var medals = ['🥇', '🥈', '🥉'];
        var pod = top.map(function (r, i) {
          return '<div class="ps-pod"><div class="ps-rk">' + medals[i] + '</div><div class="ps-nm">' + esc(r.name) + '</div><div class="ps-pt">' + num(r.wk) + ' نقطة</div></div>';
        }).join('');
        var mine = myIdx >= 0 ? list[myIdx] : null;
        var meRow;
        if (mine) {
          meRow = '<div class="ps-me"><div class="ps-rk">#' + (myIdx + 1) + '</div><div class="ps-nm">' + esc(mine.name) + ' (انت)</div><div class="ps-pt">' + num(mine.wk) + '</div></div>';
        } else {
          meRow = '<div class="ps-me"><div class="ps-rk">—</div><div class="ps-nm">لسه مفيش نقاط الأسبوع ده</div><div class="ps-pt">0</div></div>';
        }
        var nextTxt = '';
        if (mine && myIdx > 0) {
          var ahead = list[myIdx - 1];
          var gap = Math.max(0, ahead.wk - mine.wk + 1);
          nextTxt = 'فاضل لك <b>' + ar(gap) + '</b> نقطة تسبق <b>' + esc(ahead.name) + '</b> وتطلع المركز ' + ar(myIdx) + '.';
        } else if (mine) {
          nextTxt = 'انت رقم <b>1</b> الأسبوع ده 🔥 حافظ على الصدارة.';
        } else {
          nextTxt = 'حلّ امتحان واحد وادخل الترتيب. كل إجابة صح = نقاط.';
        }
        var streakTxt = mine ? ('🔥 سلسلتك: <b>' + ar(mine.st) + '</b> يوم متواصل · امتحاناتك: <b>' + ar(mine.ex) + '</b>') : '';
        panel.querySelector('.ps-podium').outerHTML =
          '<div class="ps-podium">' + pod + '</div>' + meRow +
          '<div class="ps-next">' + nextTxt + (streakTxt ? '<br>' + streakTxt : '') + '</div>' +
          '<button class="ps-comp-cta" type="button">حلّ امتحان واطلع في الترتيب</button>';
        var cta = panel.querySelector('.ps-comp-cta');
        if (cta) cta.addEventListener('click', goExams);
        panel.style.animation = 'psIn .3s ease both';
      });
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  function goExams() {
    var b = [].slice.call(document.querySelectorAll('button,a')).filter(function (x) {
      return x.offsetParent !== null && /^(الامتحانات|مركز الامتحانات)$/.test(x.textContent.trim());
    })[0];
    if (b) { b.click(); return; }
    var c = [].slice.call(document.querySelectorAll('button,a')).filter(function (x) { return /ابدأ امتحان/.test(x.textContent); })[0];
    if (c) c.click();
  }

  /* ---------- 3. new exam notice ---------- */
  function buildNewExam() {
    var host = document.getElementById('msBento');
    if (!host || host.querySelector('.ps-newx')) return;
    api('coll=eq.publicExams&select=id,title:data->>title,subject:data->>subject,created:data->createdAt->>__ts&limit=400')
      .then(function (rows) {
        if (!rows || !rows.length) return;
        var seen = null;
        try { seen = JSON.parse(localStorage.getItem(SEEN) || 'null'); } catch (e) { }
        var ids = rows.map(function (r) { return r.id; });
        if (!seen) { localStorage.setItem(SEEN, JSON.stringify(ids)); return; }
        var fresh = rows.filter(function (r) { return seen.indexOf(r.id) === -1; });
        if (!fresh.length) { localStorage.setItem(SEEN, JSON.stringify(ids.concat(seen).slice(0, 800))); return; }
        var dismissed = '';
        try { dismissed = localStorage.getItem(DISMISS) || ''; } catch (e) { }
        if (dismissed === fresh[0].id) return;
        var one = fresh.slice().sort(function (a, b) { return String(b.created || '').localeCompare(String(a.created || '')); })[0];
        var bar = el('div', 'ps-newx');
        bar.innerHTML = '<span aria-hidden="true">🔔</span><b>نزل امتحان جديد' + (one.subject ? ' في ' + esc(one.subject) : '') + ': ' + esc(one.title || '') + '</b>' +
          '<button class="ps-newx-go" type="button">شوفه</button>' +
          '<button class="ps-x" type="button" aria-label="إغلاق">×</button>';
        host.insertBefore(bar, host.firstChild);
        bar.querySelector('.ps-newx-go').addEventListener('click', function () {
          localStorage.setItem(SEEN, JSON.stringify(ids.concat(seen).slice(0, 800)));
          goExams();
        });
        bar.querySelector('.ps-x').addEventListener('click', function () {
          localStorage.setItem(SEEN, JSON.stringify(ids.concat(seen).slice(0, 800)));
          try { localStorage.setItem(DISMISS, one.id); } catch (e) { }
          bar.remove();
        });
      });
  }

  function teamPicker() {
    /* النسخة الأصلية بتاعة التطبيق (#tmPop) هي المودال الصح: بتتحفظ في قاعدة البيانات
       وبتظهر مرة واحدة بس. بلاش نستبدلها بنسخة مؤقتة بتضيع مع كل إعادة رسم. */
    return;
  }

  /* the clock-only button under the main CTA: give it a name and a secondary look */
  function focusLabel() {
    var foc = document.querySelector('.bn-foc');
    if (!foc) return;
    if (!foc.querySelector('.ps-foc-t')) {
      var t = document.createElement('span');
      t.className = 'ps-foc-t';
      t.textContent = 'جلسة تركيز';
      foc.appendChild(t);
    }
    var st = foc.style;
    var _day = !!(document.body && document.body.classList.contains('day-theme'));
    st.setProperty('background', _day ? '#ffffff' : 'rgba(18,26,30,.94)', 'important');
    st.setProperty('background-image', 'none', 'important');
    st.setProperty('border', _day ? '1.5px solid rgba(20,150,130,.45)' : '1.5px solid rgba(126,247,224,.45)', 'important');
    st.setProperty('color', _day ? '#0d3a33' : '#eafaf7', 'important');
    var _ft = foc.querySelector('.ps-foc-t');
    if (_ft) { _ft.style.setProperty('color', _day ? '#0d3a33' : '#eafaf7', 'important'); _ft.style.setProperty('opacity', '1', 'important'); }
    st.setProperty('width', 'auto', 'important');
    st.setProperty('min-width', '0', 'important');
    st.setProperty('height', '44px', 'important');
    st.setProperty('padding', '0 18px', 'important');
    st.setProperty('display', 'inline-flex', 'important');
    st.setProperty('align-items', 'center', 'important');
    st.setProperty('justify-content', 'center', 'important');
    st.setProperty('gap', '8px', 'important');
    st.setProperty('box-shadow', 'none', 'important');
    st.setProperty('align-self', 'center', 'important');
    st.setProperty('font-weight', '700', 'important');
    st.setProperty('font-size', '14px', 'important');
    if (!foc.getAttribute('aria-label')) foc.setAttribute('aria-label', 'جلسة تركيز');
  }

  /* the greeting: Arabic greeting + the name as its own token */
  function localName() {
    try {
      var mu = JSON.parse(localStorage.getItem('ms_user') || 'null');
      if (mu && mu.name && String(mu.name).trim().length > 1) return mu.name;
    } catch (e) { }
    var uid = myUid(); if (!uid) return null;
    try {
      var st = JSON.parse(localStorage.getItem('mahmoud_study_v2_' + uid) || 'null');
      if (st && st.profile && st.profile.name && String(st.profile.name).trim().length > 1) return st.profile.name;
    } catch (e) { }
    return null;
  }
  function paintGreeting(nm) {
    var g = document.getElementById('bnNm');
    if (!g || !nm) return;
    var html = 'أهلاً <span class="ps-nm">' + esc(nm) + '</span> 👋';
    if (g.innerHTML !== html) g.innerHTML = html;
    try {
      g.style.setProperty('display', 'block', 'important');
      g.style.setProperty('white-space', 'normal', 'important');
      g.style.setProperty('line-height', '1.4', 'important');
      g.style.setProperty('text-align', 'right', 'important');
      g.style.setProperty('font-size', (window.innerWidth < 430 ? '17px' : '22px'), 'important');
    } catch (e) { }
  }
  function greetName() {
    var g = document.getElementById('bnNm');
    if (!g || g.querySelector('.ps-nm')) return;
    var local = localName();
    if (local) paintGreeting(local);
    var uid = myUid(); if (!uid) return;
    api('coll=eq.publicScores&id=eq.' + encodeURIComponent(uid) + '&select=name:data->>name&limit=1').then(function (r) {
      var name = r && r[0] && r[0].name;
      if (!name) return;
      paintGreeting(name);
      api('path=eq.' + encodeURIComponent('users/' + uid + '/private profile') + '&select=name:data->>name&limit=1').then(function (p) {
        var pn = p && p[0] && p[0].name;
        if (pn && /[\u0600-\u06FF]/.test(pn)) paintGreeting(pn);
      }).catch(function () { });
    });
  }


  /* the exam question builder is an admin tool but the app renders it for everyone; hide it for non-admins */
  function adminNow() {
    try {
      var u = JSON.parse(localStorage.getItem('ms_user') || 'null');
      var uid = u && (u.uid || u.id);
      if (window.isAdminUid && uid) return !!window.isAdminUid(uid);
    } catch (e) { }
    return false;
  }
  function adminGateFix() {
    var on = adminNow();
    var box = document.getElementById('questionBuilder');
    if (box) {
      if (on) { if (box.getAttribute('data-ps-hid')) { box.style.removeProperty('display'); box.removeAttribute('data-ps-hid'); } }
      else if (!box.getAttribute('data-ps-hid')) { box.setAttribute('data-ps-hid', '1'); box.style.setProperty('display', 'none', 'important'); }
    }
  }

  /* the app re-renders the tab bar and rewrites the active tab's own colours, so re-apply on every mutation */
  var _psObs = null, _psBusy = false, _psTimer = null;
  function navObserve() {
    if (_psObs || !window.MutationObserver) return;
    _psObs = new MutationObserver(function () {
      if (_psBusy) return;
      if (_psTimer) clearTimeout(_psTimer);
      _psTimer = setTimeout(function () {
        _psBusy = true;
        try { navFix(); } catch (e) { }
        try { chipFix(); } catch (e) { }
        try { chipFix2(); } catch (e) { }
        try { adminGateFix(); } catch (e) { }
        _psBusy = false;
      }, 120);
    });
    _psObs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
  }

  function watchGreeting() {
    try {
      new MutationObserver(function () {
        var g = document.getElementById('bnNm');
        if (g && !g.querySelector('.ps-nm')) setTimeout(greetName, 40);
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) { }
  }

  function injectCss() {
    var s = document.getElementById('ps-extra');
    if (!s) { s = document.createElement('style'); s.id = 'ps-extra'; }
    s.textContent = '#bnNm{display:block !important;flex-wrap:wrap;white-space:normal !important;line-height:1.4 !important}' +
      '#bnNm .ps-nm{display:inline !important;font-size:.72em !important;font-weight:800 !important;' +
      'color:var(--ps-accent,#7C4DFF) !important;letter-spacing:.2px;direction:ltr;unicode-bidi:isolate}' +
      '.empty[data-ps-list]::before,.empty[data-ps-list]::after{content:none !important;display:none !important;background:none !important}' +
      'html body .tabs{background:#FFFFFF !important;-webkit-backdrop-filter:none !important;backdrop-filter:none !important;' +
      'border-top:1px solid rgba(120,110,255,.22) !important;box-shadow:0 -8px 22px rgba(20,12,60,.10) !important}' +
      'html body .tabs .tab,html body .tabs .tab span,html body .tabs .tab small,html body .tabs .tab b{color:#3B2A63 !important}' +
      'html body .tabs .tab svg{color:#3B2A63 !important;stroke:#3B2A63 !important;opacity:1 !important}' +
      'html body .tabs .tab svg *{stroke:#3B2A63 !important}' +
      'html body .tabs .tab.active,html body .tabs .tab.active span{color:#5B2BD6 !important}' +
      'html body .tabs .tab.active svg,html body .tabs .tab.active svg *{color:#5B2BD6 !important;stroke:#5B2BD6 !important}' +
      'html body:not(.day-theme) .tabs{background:#1B1233 !important;border-top:1px solid rgba(169,139,255,.28) !important;' +
      'box-shadow:0 -8px 22px rgba(0,0,0,.45) !important}' +
      'html body:not(.day-theme) .tabs .tab,html body:not(.day-theme) .tabs .tab span{color:#D7CCF5 !important}' +
      'html body:not(.day-theme) .tabs .tab svg{color:#D7CCF5 !important;stroke:#D7CCF5 !important}' +
      'html body:not(.day-theme) .tabs .tab svg *{stroke:#D7CCF5 !important}' +
      'html body:not(.day-theme) .tabs .tab.active,html body:not(.day-theme) .tabs .tab.active span{color:#C7ABFF !important}' +
      'html body:not(.day-theme) .tabs .tab.active svg,html body:not(.day-theme) .tabs .tab.active svg *{color:#C7ABFF !important;stroke:#C7ABFF !important}';
    document.head.appendChild(s);
  }
  /* bottom nav: force an opaque surface and readable icons in both themes */
  function navFix() {
    var nav = document.querySelector('.tabs');
    if (!nav) return;
    var day = document.body.classList.contains('day-theme');
    var bg = day ? '#FFFFFF' : '#1B1233';
    var idle = day ? '#3B2A63' : '#E6DEFF';
    var act = day ? '#5B2BD6' : '#C7ABFF';
    nav.style.setProperty('background', bg, 'important');
    nav.style.setProperty('backdrop-filter', 'none', 'important');
    nav.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
    nav.style.setProperty('border-top', '1px solid ' + (day ? 'rgba(120,110,255,.22)' : 'rgba(169,139,255,.28)'), 'important');
    nav.style.setProperty('box-shadow', day ? '0 -8px 22px rgba(20,12,60,.10)' : '0 -8px 22px rgba(0,0,0,.45)', 'important');
    var tabs = nav.querySelectorAll('.tab');
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      var on = t.classList.contains('active');
      var c = on ? '#FFFFFF' : idle;
      t.style.setProperty('color', c, 'important');
      if (on) {
        t.style.setProperty('background', '#5B2BD6', 'important');
        t.style.setProperty('border-radius', '14px', 'important');
        t.style.setProperty('box-shadow', 'none', 'important');
      } else {
        t.style.setProperty('background', 'transparent', 'important');
        t.style.setProperty('box-shadow', 'none', 'important');
      }
      var kids = t.querySelectorAll('span,small,b,div');
      for (var k = 0; k < kids.length; k++) {
        kids[k].style.setProperty('color', c, 'important');
        if (on) kids[k].style.setProperty('background', 'transparent', 'important');
      }
      var svgs = t.querySelectorAll('svg');
      for (var s = 0; s < svgs.length; s++) {
        svgs[s].style.setProperty('color', c, 'important');
        svgs[s].style.setProperty('stroke', c, 'important');
        svgs[s].style.setProperty('fill', on ? '#FFFFFF' : 'none', 'important');
        var parts = svgs[s].querySelectorAll('*');
        for (var p = 0; p < parts.length; p++) {
          parts[p].style.setProperty('stroke', c, 'important');
          if (on) parts[p].style.setProperty('fill', '#FFFFFF', 'important');
        }
      }
    }
  }
  /* filter chips: one clear selected state, neutral the rest, no orange shadow */
  function chipFix() {
    var chips = document.querySelectorAll('button[data-k]');
    var day = document.body.classList.contains('day-theme');
    for (var i = 0; i < chips.length; i++) {
      var b = chips[i];
      if (!b.hasAttribute('data-ps-on')) {
        var st = b.getAttribute('style') || '';
        var sel = /font-weight:\s*(700|800|bold)/i.test(st) || /rgb\(31,\s*192,\s*127\)/.test(st);
        b.setAttribute('data-ps-on', sel ? '1' : '0');
      }
      var on = b.getAttribute('data-ps-on') === '1';
      b.style.setProperty('box-shadow', 'none', 'important');
      if (on) {
        b.style.setProperty('background', '#5B2BD6', 'important');
        b.style.setProperty('border', '1px solid #5B2BD6', 'important');
        b.style.setProperty('color', '#FFFFFF', 'important');
        b.style.setProperty('font-weight', '800', 'important');
      } else {
        b.style.setProperty('background', day ? '#FFFFFF' : '#1B1233', 'important');
        b.style.setProperty('color', day ? '#3B2A63' : '#D7CCF5', 'important');
        b.style.setProperty('border', '1px solid ' + (day ? 'rgba(91,43,214,.28)' : 'rgba(169,139,255,.34)'), 'important');
        b.style.setProperty('font-weight', '600', 'important');
      }
    }
    if (chips.length) {
      var el = chips[0].parentElement, hops = 0;
      while (el && hops < 6) {
        try {
          if (/auto|scroll/.test(getComputedStyle(el).overflowX)) {
            el.style.setProperty('padding-inline-end', '20px', 'important');
            el.style.setProperty('-webkit-mask-image', 'linear-gradient(to right, transparent 0, #000 18px)', 'important');
            el.style.setProperty('mask-image', 'linear-gradient(to right, transparent 0, #000 18px)', 'important');
            break;
          }
        } catch (x) { }
        el = el.parentElement; hops++;
      }
    }
  }

  /* exam-center subject chips: same treatment, detected by the app's own filled background */
  function chipFix2() {
    var day = document.body.classList.contains('day-theme');
    var rows = document.querySelectorAll('#msChips, [id$="Chips"], [id$="chips"]');
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      var kids = [].filter.call(row.children, function (e) {
        return /^(BUTTON|DIV|A)$/.test(e.tagName) && (e.textContent || '').trim().length > 0;
      });
      if (kids.length < 2) continue;
      var activeIdx = -1;
      for (var i = 0; i < kids.length; i++) {
        if (kids[i].getAttribute('data-ps-on') === '1') { activeIdx = i; break; }
      }
      if (activeIdx < 0) {
        for (var j = 0; j < kids.length; j++) {
          var bg = '';
          try { bg = getComputedStyle(kids[j]).backgroundColor || ''; } catch (e) { }
          var m = bg.match(/rgba?\(([^)]+)\)/);
          if (!m) continue;
          var p = m[1].split(',').map(function (s) { return parseFloat(s); });
          var alpha = p.length > 3 ? p[3] : 1;
          if (alpha > 0.15) { activeIdx = j; break; }
        }
      }
      if (activeIdx < 0) activeIdx = 0;
      for (var k = 0; k < kids.length; k++) {
        var b = kids[k], on = k === activeIdx;
        b.setAttribute('data-ps-on', on ? '1' : '0');
        b.style.setProperty('box-shadow', 'none', 'important');
        if (on) {
          b.style.setProperty('background', '#5B2BD6', 'important');
          b.style.setProperty('border', '1px solid #5B2BD6', 'important');
          b.style.setProperty('color', '#FFFFFF', 'important');
          b.style.setProperty('font-weight', '800', 'important');
        } else {
          b.style.setProperty('background', day ? '#FFFFFF' : '#1B1233', 'important');
          b.style.setProperty('color', day ? '#3B2A63' : '#D7CCF5', 'important');
          b.style.setProperty('border', '1px solid ' + (day ? 'rgba(91,43,214,.28)' : 'rgba(169,139,255,.34)'), 'important');
          b.style.setProperty('font-weight', '600', 'important');
        }
      }
      try {
        if (/auto|scroll/.test(getComputedStyle(row).overflowX)) {
          row.style.setProperty('padding-inline-end', '20px', 'important');
          row.style.setProperty('-webkit-mask-image', 'linear-gradient(to right, transparent 0, #000 18px)', 'important');
          row.style.setProperty('mask-image', 'linear-gradient(to right, transparent 0, #000 18px)', 'important');
        }
      } catch (e) { }
    }
  }

  /* card actions: keep the delete button off the watch link */
  function cardActions() {
    var links = document.querySelectorAll('.item a[href*="youtube"], .item a[href*="youtu.be"]');
    for (var i = 0; i < links.length; i++) {
      links[i].style.setProperty('display', 'inline-flex', 'important');
      links[i].style.setProperty('align-items', 'center', 'important');
      links[i].style.setProperty('max-width', '100%', 'important');
      links[i].style.setProperty('margin', '0 0 8px', 'important');
    }
    var btns = document.querySelectorAll('.item .btn.danger, .item .btn.ghost');
    for (var j = 0; j < btns.length; j++) {
      btns[j].style.setProperty('display', 'inline-flex', 'important');
      btns[j].style.setProperty('position', 'static', 'important');
      btns[j].style.setProperty('margin-top', '8px', 'important');
      btns[j].style.setProperty('clear', 'both', 'important');
    }
  }

  /* card media: a real thumbnail for videos, a clean placeholder for exams */
  function cleanEmpty(e) {
    var txt = (e.textContent || '').replace(/\s+/g, '');
    var hh = 0;
    try { hh = e.getBoundingClientRect().height; } catch (x) { }
    if (!e.querySelector('.item') && txt.length === 0 && hh < 170) {
      e.style.setProperty('display', 'none', 'important');
      return;
    }
    e.style.setProperty('border', '0', 'important');
    e.style.setProperty('background', 'transparent', 'important');
    e.style.setProperty('box-shadow', 'none', 'important');
    var hasItems = !!e.querySelector('.item');
    if (hasItems) e.setAttribute('data-ps-list', '1');
    var kids = e.children;
    for (var i = 0; i < kids.length; i++) {
      var c = kids[i];
      if (c.classList && c.classList.contains('item')) continue;
      var h = 0;
      try { h = c.getBoundingClientRect().height; } catch (x) { }
      if (hasItems && h < 170) {
        c.style.setProperty('display', 'none', 'important');
        continue;
      }
      var inner = c.querySelectorAll('*');
      for (var r = 0; r < inner.length; r++) {
        try {
          var bg = getComputedStyle(inner[r]).backgroundColor || '';
          var m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
          if (m && +m[1] > 150 && +m[2] < 90 && +m[3] < 90) inner[r].style.setProperty('display', 'none', 'important');
        } catch (x) { }
      }
      var svg = c.querySelector('svg');
      if (svg) { svg.style.setProperty('color', '#5B2BD6', 'important'); svg.style.setProperty('stroke', 'currentColor', 'important'); }
    }
  }
  function hideStrayIcons() {
    var items = document.querySelectorAll('.item');
    var seen = [];
    for (var i = 0; i < items.length; i++) {
      var p = items[i].parentElement;
      if (!p || seen.indexOf(p) >= 0) continue;
      seen.push(p);
      var kids = p.children;
      for (var k = 0; k < kids.length; k++) {
        var c = kids[k];
        if (c.classList && c.classList.contains('item')) continue;
        var h = 0;
        try { h = c.getBoundingClientRect().height; } catch (x) { }
        var t = (c.textContent || '').trim();
        var deco = !!c.querySelector('svg,img') && !c.querySelector('button,a') && t.length < 3;
        if (h > 0 && h < 170 && deco) c.style.setProperty('display', 'none', 'important');
      }
    }
  }
  function mediaFix() {
    try { hideStrayIcons(); } catch (x) { }
    var es = document.querySelectorAll('.empty');
    for (var i = 0; i < es.length; i++) cleanEmpty(es[i]);
    var links = document.querySelectorAll('a[href*="youtube.com/watch"], a[href*="youtu.be/"]');
    for (var j = 0; j < links.length; j++) {
      var a = links[j];
      var mm = (a.href || '').match(/[?&]v=([\w-]{6,})/) || (a.href || '').match(/youtu\.be\/([\w-]{6,})/);
      if (!mm) continue;
      var host = a.closest ? (a.closest('.item') || a.parentElement) : a.parentElement;
      if (!host || host.querySelector('img[data-ps-thumb]')) continue;
      var ph = host.querySelector('.empty');
      var img = document.createElement('img');
      img.src = 'https://i.ytimg.com/vi/' + mm[1] + '/hqdefault.jpg';
      img.loading = 'lazy';
      img.alt = '';
      img.setAttribute('data-ps-thumb', '1');
      img.style.cssText = 'display:block;width:100%;max-width:320px;aspect-ratio:16/9;object-fit:cover;border-radius:14px;margin:0 0 10px;background:rgba(0,0,0,.06)';
      if (ph) { ph.replaceWith(img); } else { host.insertBefore(img, host.firstChild); }
    }
  }


  function adminEntryFix() {
    try {
      var adm = false;
      try { adm = adminNow(); } catch (e) { }
      var bs = document.querySelectorAll('button,a,[onclick]');
      for (var i = 0; i < bs.length; i++) {
        var b = bs[i], oc = b.getAttribute('onclick') || '';
        if (oc.indexOf("go('admin')") >= 0 && (b.textContent || '').indexOf('لوحة الإدارة') >= 0) {
          if (!adm) { b.style.display = 'none'; b.setAttribute('data-ps-admh','1'); }
          else if (b.getAttribute('data-ps-admh')) { b.style.display = ''; b.removeAttribute('data-ps-admh'); }
        }
      }
    } catch (e) { }
  }

  var _arWas = false, _fHome = null;
  function arenaFix() {
    try {
      var ar = document.getElementById('arena');
      if (!ar) return;
      var vis = getComputedStyle(ar).display !== 'none';
      var f = document.querySelector('.footer');
      if (vis) {
        if (f && !ar.contains(f)) {
          if (!_fHome) { _fHome = { p: f.parentNode, n: f.nextSibling }; }
          ar.appendChild(f);
        }
        if (!_arWas) {
          _arWas = true;
          [600, 1800, 3600, 6000].forEach(function (d) {
            setTimeout(function () {
              try { if (typeof window.arenaLoad === 'function') window.arenaLoad(); } catch (e) { }
            }, d);
          });
        }
      } else {
        _arWas = false;
        if (f && _fHome && ar.contains(f)) { try { _fHome.p.insertBefore(f, _fHome.n); } catch (e) { } }
      }
    } catch (e) { }
  }

  function extraCss() {
    try {
      if (document.getElementById('ps-extra-css')) return;
      var st = document.createElement('style');
      st.id = 'ps-extra-css';
      st.textContent = [
        '.footer .dev-link{color:#5B2BD6!important;border-color:#5B2BD6!important;background:transparent!important}',
        '.footer .dev-link svg{fill:#5B2BD6!important}',
        'body:not(.day-theme) .footer .dev-link{color:#C9B6FF!important;border-color:#5B2BD6!important}',
        'body:not(.day-theme) .footer .dev-link svg{fill:#C9B6FF!important}',
        'body:not(.day-theme) #arena .ar-hero{background:#1B1233!important;border-color:#3B2A63!important}',
        'body:not(.day-theme) #backlog .card.msv,body:not(.day-theme) #backlog .card{background:#1B1233!important;border-color:#3B2A63!important}',
        'body.day-theme #arena .ar-hero{background:#F3EEFF!important;border-color:#D9C9FF!important}',
        '@media (max-width:430px){#backlogDays,#dailyCapacity,#backlogInput{display:block!important;width:100%!important;box-sizing:border-box!important;margin-top:6px!important}',
        '@media (max-width:430px){#backlog .formgrid{grid-template-columns:1fr!important;gap:10px!important}}',
        'header{background:#100D1C!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}',
        'body.day-theme header{background:#ffffff!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}',
        'body:not(.day-theme) .modebtn{background:#2A1B45!important;border-color:#5B2BD6!important;color:#E9DEFF!important}',
        'body.day-theme .modebtn{background:#F1EAFF!important;border-color:#D9C9FF!important;color:#5B2BD6!important}',
        '#v3top{background:#5B2BD6!important;color:#fff!important;border:1px solid #5B2BD6!important;box-shadow:0 10px 24px rgba(91,43,214,.35)!important;font-weight:800!important}',
        '#arena{padding-bottom:8px}'
      ].join('\n');
      document.head.appendChild(st);
    } catch (e) { }
  }


  function examPadFix() {
    try {
      var subs = [];
      var all = document.querySelectorAll('button');
      for (var i = 0; i < all.length; i++) {
        if (/تسليم/.test(all[i].textContent || '') && all[i].offsetParent !== null) subs.push(all[i]);
      }
      if (!subs.length) return;
      var navH = 0;
      var fx = [];
      var els = document.querySelectorAll('body *');
      for (var j = 0; j < els.length; j++) {
        var c = getComputedStyle(els[j]), r = els[j].getBoundingClientRect();
        if (c.position === 'fixed' && r.height > 40 && r.height < 130 && r.width > innerWidth * 0.6 && r.bottom > innerHeight - 8) fx.push(r.height);
      }
      if (fx.length) navH = Math.round(fx[0]);
      if (!navH) navH = 66;
      var pad = (navH + 36) + 'px';
      var host = subs[0];
      for (var k = 0; k < 8 && host.parentElement; k++) {
        host = host.parentElement;
        if (host.getBoundingClientRect().height > innerHeight * 0.5) break;
      }
      if (host && host.style.paddingBottom !== pad) host.style.paddingBottom = pad;
      var sec = null;
      try { sec = subs[0].closest('section.page'); } catch (e) { sec = null; }
      if (sec && sec.style.paddingBottom !== pad) sec.style.paddingBottom = pad;
    } catch (e) { }
  }

  function topBtnFix() {
    try {
      var t = document.getElementById('v3top');
      if (!t) return;
      var want = 'rgb(91, 43, 214)';
      var c = getComputedStyle(t);
      if (c.backgroundColor !== want) t.style.setProperty('background', '#5B2BD6', 'important');
      if (c.color !== 'rgb(255, 255, 255)') t.style.setProperty('color', '#fff', 'important');
      t.style.setProperty('border', '1px solid #5B2BD6', 'important');
      t.style.setProperty('box-shadow', '0 10px 24px rgba(91,43,214,.35)', 'important');
      t.style.setProperty('font-weight', '800', 'important');
    } catch (e) { }
  }


  function headerFix() {
    try {
      var h = document.querySelector('header');
      if (!h) return;
      var day = document.body.classList.contains('day-theme');
      h.style.setProperty('background', day ? '#ffffff' : '#100D1C', 'important');
      h.style.setProperty('backdrop-filter', 'none', 'important');
      h.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
    } catch (e) { }
  }


  function toggleFix() {
    try {
      var ids = ['dayNightToggle', 'notifBtn'];
      for (var i = 0; i < ids.length; i++) {
        var t = document.getElementById(ids[i]);
        if (!t) continue;
        t.style.setProperty('background', '#5B2BD6', 'important');
        t.style.setProperty('color', '#ffffff', 'important');
        t.style.setProperty('border', '1px solid #5B2BD6', 'important');
        t.style.setProperty('box-shadow', '0 6px 16px rgba(91,43,214,.28)', 'important');
      }
    } catch (e) { }
  }


  function exBarFix() {
    try {
      var e = document.querySelector('.exBar');
      if (!e) return;
      var day = document.body.classList.contains('day-theme');
      e.style.setProperty('background', day ? '#ffffff' : '#1B1233', 'important');
      e.style.setProperty('backdrop-filter', 'none', 'important');
      var col = day ? '#3B2A63' : '#F3EEFF';
      e.style.setProperty('color', col, 'important');
      var kids = e.querySelectorAll('*');
      for (var i = 0; i < kids.length; i++) {
        if (kids[i].classList && (kids[i].classList.contains('exC') || kids[i].classList.contains('exT') || kids[i].classList.contains('exRow'))) {
          kids[i].style.setProperty('color', col, 'important');
        }
      }
    } catch (e2) { }
  }


  function examMode() {
    try {
      var t = document.getElementById('dayNightToggle');
      if (!t) return;
      var inExam = !!document.querySelector('.exBar');
      if (inExam) t.style.setProperty('display', 'none', 'important');
      else t.style.removeProperty('display');
      var top = document.getElementById('v3top');
      if (top) {
        if (inExam) top.style.setProperty('display', 'none', 'important');
        else top.style.removeProperty('display');
      }
    } catch (e) { }
  }

  function chipsFix() {
    try {
      var ch = document.getElementById('msChips');
      if (!ch) return;
      if (window.scrollY > 40) ch.style.setProperty('display', 'none', 'important');
      else ch.style.removeProperty('display');
    } catch (e) { }
  }

  function brandFix() {
    try {
      if (window.innerWidth > 430) return;
      var d = document.querySelector('header .brand > div');
      if (!d) return;
      d.style.setProperty('overflow', 'hidden', 'important');
      d.style.setProperty('white-space', 'nowrap', 'important');
      var sm = d.querySelector('small');
      if (sm) sm.style.setProperty('display', 'none', 'important');
      var st = document.querySelectorAll('header .status');
      for (var j = 0; j < st.length; j++) st[j].style.setProperty('display', 'none', 'important');
    } catch (e) { }
  }

  function chrome() { try { injectCss(); } catch (e) { } try { navFix(); } catch (e) { } try { chipFix(); } catch (e) { } try { chipFix2(); } catch (e) { } try { cardActions(); } catch (e) { } try { mediaFix(); } catch (e) { } try { focusLabel(); } catch (e) { } try { greetName(); } catch (e) { } try { extraCss(); } catch (e) { } try { adminEntryFix(); } catch (e) { } try { arenaFix(); } catch (e) { } try { examPadFix(); } catch (e) { } try { topBtnFix(); } catch (e) { } try { headerFix(); } catch (e) { } try { toggleFix(); } catch (e) { } try { exBarFix(); } catch (e) { } try { brandFix(); } catch (e) { } try { chipsFix(); } catch (e) { } try { examMode(); } catch (e) { } }

  function boot() {
    chrome();
    if (!token()) return;
    buildLive();
    buildComp();
    buildNewExam();
    teamPicker();
  }
  function later(fn) { setTimeout(function () { try { fn(); } catch (e) { } }, 900); }

  if (document.readyState === 'complete' || document.readyState === 'interactive') later(boot);
  else document.addEventListener('DOMContentLoaded', function () { later(boot); });
  setTimeout(chrome, 1200); setTimeout(chrome, 3000); setTimeout(chrome, 6000);
  var _psTicks = 0;
  var _psIv = setInterval(function () {
    try { navFix(); } catch (e) { }
    try { chipFix(); } catch (e) { } try { chipFix2(); } catch (e) { }
    try { cardActions(); } catch (e) { }
    try { mediaFix(); } catch (e) { }
    try { adminGateFix(); } catch (e) { }
    try { adminEntryFix(); } catch (e) { }
    try { arenaFix(); } catch (e) { }
    try { examPadFix(); } catch (e) { }
    try { topBtnFix(); } catch (e) { }
    try { headerFix(); } catch (e) { }
    try { toggleFix(); } catch (e) { }
    try { exBarFix(); } catch (e) { }
    try { brandFix(); } catch (e) { }
    try { chipsFix(); } catch (e) { }
    try { examMode(); } catch (e) { }
    if (++_psTicks > 400) clearInterval(_psIv);
  }, 1500);
  try { window.__psFix = function () { chrome(); navFix(); chipFix(); chipFix2(); cardActions(); mediaFix(); return window.__PS_VER; }; } catch (e) { }
  try { watchGreeting(); } catch (e) { }
  try { watchChrome(); } catch (e) { }
  try { navObserve(); } catch (e) { }
  try { adminGateFix(); } catch (e) { }
  try { extraCss(); } catch (e) { }
  try { adminEntryFix(); } catch (e) { }
  try { arenaFix(); } catch (e) { }
  try { examPadFix(); } catch (e) { }
  try { topBtnFix(); } catch (e) { }
  try { headerFix(); } catch (e) { }
  try { toggleFix(); } catch (e) { }
  try { exBarFix(); } catch (e) { }
  try { brandFix(); } catch (e) { }
  try { chipsFix(); } catch (e) { }
  try { examMode(); } catch (e) { }

  document.addEventListener('click', function () { setTimeout(function () { try { chrome(); navFix(); chipFix(); cardActions(); mediaFix(); greetName(); extraCss(); adminEntryFix(); arenaFix(); examPadFix(); topBtnFix(); headerFix(); toggleFix(); exBarFix(); brandFix(); chipsFix(); examMode(); buildLive(); buildComp(); buildNewExam(); teamPicker(); } catch (e) { } }, 700); }, true);
} catch (_psErr) { try { window.__PS_ERR = String((_psErr && _psErr.message) || _psErr); } catch (x) { } }
})();
/* --- MSX SERVER GRADING (phase B1: one exam graded on the server, old grading as fallback) --- */
(function () {
  'use strict';
  var FN = 'https://zxlcseftismsoztaadiw.supabase.co/functions/v1/grade-exam';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';
  var TARGET = 'rb8D07XVEp1yWhRT1Tct';
  var orig = window.fetch;
  if (!orig || orig.__msxG) return;

  function token() { try { return JSON.parse(localStorage.getItem('ms_sess') || '{}').a || ''; } catch (e) { return ''; } }
  function findSubmission(node, depth) {
    if (!node || depth > 5 || typeof node !== 'object') return null;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) { var r = findSubmission(node[i], depth + 1); if (r) return r; }
      return null;
    }
    var d = node.data && typeof node.data === 'object' ? node.data : node;
    if (d && typeof d.examId === 'string' && Array.isArray(d.answers)) {
      return { row: node, data: d };
    }
    for (var k in node) { if (Object.prototype.hasOwnProperty.call(node, k)) { var x = findSubmission(node[k], depth + 1); if (x) return x; } }
    return null;
  }
  function apply(sub, res) {
    var byI = {};
    (res.perQuestion || []).forEach(function (p) { byI[Number(p.index)] = p; });
    sub.score = res.score;
    sub.total = res.total;
    sub.status = 'تم التصحيح تلقائياً';
    sub.answers.forEach(function (a) {
      var p = byI[Number(a.questionIndex)];
      if (!p) return;
      a.isCorrect = !!p.isCorrect;
      a.earned = p.isCorrect ? (Number(p.points) || 0) : 0;
    });
    return sub;
  }
  var patched = function (input, init) {
    try {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      if (/\/rest\/v1\//.test(url) && (method === 'POST' || method === 'PATCH' || method === 'PUT') && init && typeof init.body === 'string') {
        var payload = JSON.parse(init.body);
        var found = findSubmission(payload, 0);
        var sub = found ? found.data : null;
        var t = token();
        if (sub && sub.examId === TARGET && t) {
          var body = {
            examId: sub.examId,
            answers: sub.answers.map(function (a) { return { questionIndex: Number(a.questionIndex), choice: String(a.studentChoice != null ? a.studentChoice : '') }; }),
            doc: { coll: found.row.coll || 'examSubmissions', path: found.row.path || '', id: found.row.id || '', data: sub }
          };
          return orig.call(window, FN, {
            method: 'POST',
            headers: { 'content-type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + t },
            body: JSON.stringify(body)
          }).then(function (r) { return r.ok ? r.json() : null; })
            .then(function (res) {
              if (res && typeof res.score === 'number') {
                if (res.saved === true) {
                  return new Response(JSON.stringify([{ ok: true, serverGraded: true }]), { status: 201, headers: { 'content-type': 'application/json' } });
                }
                apply(sub, res);
                return orig.call(window, input, { method: init.method, headers: init.headers, body: JSON.stringify(payload) });
              }
              return orig.call(window, input, init);
            })
            .catch(function () { return orig.call(window, input, init); });
        }
      }
    } catch (e) { }
    return orig.apply(window, arguments);
  };
  patched.__msxG = 1;
  window.fetch = patched;
})();
/* --- MSX NET LOG (temporary: record how the app really writes submissions) --- */
(function () {
  'use strict';
  if (window.__msxNet) return;
  var log = window.__msxNet = [];
  function push(o) { try { log.push(o); if (log.length > 40) log.shift(); } catch (e) { } }
  function peek(body) {
    if (typeof body !== 'string') return { type: typeof body, len: 0 };
    var o = { type: 'string', len: body.length, hasExamSub: body.indexOf('examSubmissions') > -1, hasExamId: body.indexOf('examId') > -1, hasAnswers: body.indexOf('answers') > -1 };
    try { var j = JSON.parse(body); o.keys = Array.isArray(j) ? 'array[' + j.length + ']' : Object.keys(j).join(','); if (j && j.coll) o.coll = j.coll; if (j && j.data && j.data.examId) o.examId = String(j.data.examId).slice(0, 12); } catch (e) { o.parse = false; }
    return o;
  }
  var XO = XMLHttpRequest.prototype.open, XS = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this.__msx = { m: String(m).toUpperCase(), u: String(u).slice(0, 90) }; return XO.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (b) {
    try { if (this.__msx) { var p = peek(b); if (/rest\/v1|functions\/v1/.test(this.__msx.u)) push({ via: 'xhr', m: this.__msx.m, u: this.__msx.u, body: p }); } } catch (e) { }
    return XS.apply(this, arguments);
  };
  if (navigator.sendBeacon) {
    var SB = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = function (u, d) { try { push({ via: 'beacon', u: String(u).slice(0, 90), body: peek(d) }); } catch (e) { } return SB(u, d); };
  }
  var OF = window.fetch;
  window.fetch = function (input, init) {
    try {
      var u = typeof input === 'string' ? input : (input && input.url) || '';
      var m = String((init && init.method) || 'GET').toUpperCase();
      if (/rest\/v1|functions\/v1/.test(u) && m !== 'GET') push({ via: 'fetch', m: m, u: u.slice(0, 90), body: peek(init && init.body) });
    } catch (e) { }
    return OF.apply(this, arguments);
  };
})();


/* msx-resultfix: شاشة نتيجة الامتحان تقرا من الصف المحفوظ (مصحح على السيرفر) */
(function () {
  if (window.__msxRF) return; window.__msxRF = 1;
  var SB = 'https://zxlcseftismsoztaadiw.supabase.co';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';           /* بيتحط من إعداد polish.js */
  var JWT = null;                /* لو موجود بنستخدمه، وإلا KEY */
  function sess() { try { return JSON.parse(localStorage.getItem('ms_sess') || '{}'); } catch (e) { return {}; } }
  function examId() { var m = location.search.match(/[?&]exam=([^&]+)/); return m ? decodeURIComponent(m[1]) : null; }
  function tier(p) {
    if (p < 50) return ['rv-sum low', 'محتاج مراجعة أكتر، جرّب تاني وهتتحسن 🌱'];
    if (p < 75) return ['rv-sum mid', 'جيد، وفي مجال للتحسين 💪'];
    if (p < 100) return ['rv-sum ', 'جيد جداً، كمّل كده 👏'];
    return ['rv-sum ', 'ممتاز! أداء رائع 🏆'];
  }
  function setText(el, v) { if (el && el.textContent !== String(v)) el.textContent = v; }
  /* أي طابع زمني: نص ISO، رقم، أو {__ts} */
  function num(v) {
    if (v === null || v === undefined) return 0;
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (typeof v === 'string') { var t = Date.parse(v); if (isFinite(t)) return t; var n = Number(v); return isFinite(n) ? n : 0; }
    if (typeof v === 'object') { if (v.__ts !== undefined) return num(v.__ts); if (v.seconds !== undefined) return num(v.seconds) * 1000; }
    return 0;
  }
  function tsOf(d) {
    d = d || {};
    return Math.max(num(d.submittedAt), num(d.createdAt), num(d.updatedAt), num(d.gradedAtMs), num(d.gradedAt));
  }
  function newest(rows) {
    var best = null, bestTs = -1, bestServer = false;
    rows.forEach(function (r) {
      var d = r.data || {}, ts = tsOf(d), srv = d.gradedBy === 'server';
      if (ts > bestTs || (ts === bestTs && srv && !bestServer)) { best = r; bestTs = ts; bestServer = srv; }
    });
    return best;
  }
  function choices(root) {
    var names = {};
    root.querySelectorAll('input[type=radio]').forEach(function (r) { names[r.name] = 1; });
    return Object.keys(names).sort(function (a, b) {
      return (Number(String(a).replace(/\D/g, '')) || 0) - (Number(String(b).replace(/\D/g, '')) || 0);
    }).map(function (n) {
      var c = root.querySelector('input[name="' + n + '"]:checked');
      return c ? String(c.value) : null;   /* سؤال فاضي = null مش 0 */
    });
  }
  function seqMatch(rows, ch) {
    if (!ch.length) return null;
    for (var i = 0; i < rows.length; i++) {
      var a = (rows[i].data && rows[i].data.answers) || [];
      if (a.length !== ch.length) continue;
      var same = true;
      for (var j = 0; j < a.length; j++) {
        var v = (a[j].studentChoice === undefined || a[j].studentChoice === null || a[j].studentChoice === '') ? null : String(a[j].studentChoice);
        if (v !== ch[j]) { same = false; break; }
      }
      if (same) return rows[i];
    }
    return null;
  }
  function applyRow(root, row) {
    var d = row.data || {}, ans = Array.isArray(d.answers) ? d.answers : [];
    var n = ans.length || 20, correct = 0, earned = 0, total = 0, essay = 0, answered = 0;
    ans.forEach(function (a) {
      total += Number(a.points || 0); earned += Number(a.earned || 0);
      if (a.isCorrect) correct++;
      if ((a.type || 'mcq') !== 'mcq') { essay++; return; }
      var ch = a.studentChoice;
      if (ch !== undefined && ch !== null && ch !== '') answered++;
    });
    var wrong = Math.max(0, answered - correct), blank = Math.max(0, n - essay - answered);
    var pct = Number(d.percent);
    if (!isFinite(pct)) pct = total > 0 ? Math.round(earned * 100 / total) : Math.round(correct * 100 / n);
    var t = tier(pct);
    var sum = root.querySelector('.rv-sum'); if (sum) sum.className = t[0];
    setText(root.querySelector('.rv-verdict'), t[1]);
    setText(root.querySelector('#rvPct'), pct + '%');
    setText(root.querySelector('.rv-pct small'), earned + ' من ' + (total || n));
    var fg = root.querySelector('.rv-ring circle.fg');
    if (fg) { var C = 2 * Math.PI * 52; fg.setAttribute('data-pct', pct); fg.style.strokeDashoffset = (C * (1 - pct / 100)).toFixed(3); }
    var chips = root.querySelectorAll('.rv-chip'), vals = [correct, wrong, blank, essay];
    chips.forEach(function (c, i) { setText(c.querySelector('b'), vals[i] || 0); });
    var fl = root.querySelector('.rv-filters');
    if (fl) {
      var onBtn = fl.querySelector('.rv-f.on'), active = onBtn ? onBtn.getAttribute('data-f') : 'all';
      fl.innerHTML = '';
      [['all', 'الكل (' + n + ')'], ['ok', 'الصحيحة (' + correct + ')'], ['bad', 'الخاطئة (' + (n - correct) + ')']].forEach(function (p) {
        var b = document.createElement('button');
        b.className = 'rv-f' + (p[0] === active ? ' on' : '');
        b.setAttribute('data-f', p[0]);
        b.setAttribute('onclick', "UX.filter('" + p[0] + "')");
        b.textContent = p[1];
        fl.appendChild(b);
      });
    }
    root.querySelectorAll('#rvList .rv-q').forEach(function (card, i) {
      var a = ans[i]; if (!a) return;
      var ok = !!a.isCorrect;
      card.classList.toggle('ok', ok); card.classList.toggle('bad', !ok);
      card.setAttribute('data-st', ok ? 'ok' : 'bad');
      setText(card.querySelector('.rv-badge'), ok ? 'إجابة صحيحة ✓' : 'إجابة خاطئة ✗');
      setText(card.querySelector('.rv-pts'), Number(a.earned || 0) + '/' + Number(a.points || 0));
    });
  }
  function neutralize(root) {
    setText(root.querySelector('#rvPct'), '—');
    setText(root.querySelector('.rv-pct small'), 'النتيجة هتظهر في صفحتك');
    setText(root.querySelector('.rv-verdict'), 'تم تسليم إجاباتك، والنتيجة هتظهر في صفحتك.');
    root.querySelectorAll('.rv-chip b').forEach(function (b) { setText(b, '—'); });
    root.querySelectorAll('#rvList .rv-q .rv-badge').forEach(function (b) { setText(b, '—'); });
    root.querySelectorAll('#rvList .rv-q .rv-pts').forEach(function (b) { setText(b, '—'); });
    var acts = root.querySelector('.rv-actions');
    if (acts && !acts.querySelector('[data-msx-refresh]')) {
      var btn = document.createElement('button');
      btn.className = 'btn greenbtn'; btn.setAttribute('data-msx-refresh', '1');
      btn.textContent = '🔄 تحديث النتيجة';
      btn.onclick = function () { location.reload(); };
      acts.insertBefore(btn, acts.firstChild);
    }
  }
  function fetchRows(ex, uid, cb) {
    var url = SB + '/rest/v1/docs?coll=eq.examSubmissions&select=id,data'
      + '&data->>examId=eq.' + encodeURIComponent(ex)
      + '&data->>studentUid=eq.' + encodeURIComponent(uid)
      + '&limit=40';
    var s = sess(), hdr = { apikey: KEY };
    hdr.Authorization = 'Bearer ' + (s.a || JWT || KEY);
    fetch(url, { headers: hdr }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) { cb(Array.isArray(rows) ? rows : []); })
      .catch(function () { cb(null); });
  }
  var seen = new WeakMap();   /* كل شاشة نتيجة جديدة = patch جديد */
  function run() {
    var root = document.getElementById('examTaking');
    var wrap = root && root.querySelector('.rv-wrap');
    if (!wrap) return;
    if (seen.has(wrap)) return;
    var ex = examId(), s = sess(), uid = s.u && s.u.id;
    if (!ex || !uid) return;
    seen.set(wrap, 'pending');
    root.setAttribute('data-msx-graded', 'pending');
    var tries = 0, done = false;
    function poll() {
      if (done) return;
      tries++;
      fetchRows(ex, uid, function (rows) {
        if (done) return;
        if (rows) {
          /* بس الصفوف اللي الـtrigger ختمها بـgradedAtMs = كتابة جديدة فعلًا */
          var c = rows.filter(function (r) { return Number((r.data || {}).gradedAtMs || 0) > 0; });
          if (c.length) {
            c.sort(function (a, b) { return Number(b.data.gradedAtMs) - Number(a.data.gradedAtMs); });
            var row = c[0];
            done = true;
            applyRow(root, row);
            seen.set(wrap, 'server');
            root.setAttribute('data-msx-graded', 'server');
            var n = 0, iv = setInterval(function () { applyRow(root, row); if (++n > 12) clearInterval(iv); }, 800);
            return;
          }
        }
        if (tries > 20) { done = true; neutralize(root); seen.set(wrap, 'fallback'); root.setAttribute('data-msx-graded', 'fallback'); return; }
        setTimeout(poll, 900);
      });
    }
    poll();
  }
  setInterval(run, 1000);
})();
