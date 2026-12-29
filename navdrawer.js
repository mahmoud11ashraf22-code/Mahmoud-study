/* MAHMOUD STUDY — قائمة جانبية زجاجية + مركز تحكم في الرئيسية
   كل الأقسام موجودة زي ما هي. مفيش وظيفة اتشالت: كل عنصر بينفّذ نفس اللي كان بينفّذه التاب القديم. */
(function () {
  'use strict';
  if (window.__MSNAV) return;
  window.__MSNAV = 1;

  /* ---------- ورقة التصميم ---------- */
  (function () {
    try {
      if (document.getElementById('msDesignCss')) return;
      var l = document.createElement('link');
      l.id = 'msDesignCss'; l.rel = 'stylesheet'; l.href = '/design.css?v=2';
      (document.head || document.documentElement).appendChild(l);
    } catch (e) { }
  })();

  /* ---------- أيقونات موحدة (SVG خطوط) ---------- */
  function ic(name) {
    var p = {
      home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
      exam: '<path d="M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
      video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3Z"/>',
      summary: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5Z"/><path d="M8 7h8M8 11h8M8 15h5"/>',
      quran: '<path d="M12 5c-2-1.4-4-2-6.5-2H4v16h1.5C8 19 10 19.6 12 21c2-1.4 4-2 6.5-2H20V3h-1.5C16 3 14 3.6 12 5Z"/><path d="M12 5v16"/>',
      tutor: '<circle cx="12" cy="8" r="3.2"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/>',
      forum: '<path d="M21 12a8 8 0 0 1-8 8H7l-4 3v-6.5A8 8 0 0 1 11 4h2a8 8 0 0 1 8 8Z"/>',
      sheet: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
      planner: '<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
      focus: '<circle cx="12" cy="13" r="7"/><path d="M12 10v3.5l2.5 1.5M9 2h6"/>',
      backlog: '<path d="M12 3c3 3.2 5.5 6 5.5 9.2A5.5 5.5 0 0 1 12 18a5.5 5.5 0 0 1-5.5-5.8C6.5 9 9 6.2 12 3Z"/><path d="M12 21v-3"/>',
      review: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>',
      guide: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.2"/>',
      more: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M4.5 12H2.1M21.9 12h-2.4M6.7 6.7 5 5M19 19l-1.7-1.7M6.7 17.3 5 19M19 5l-1.7 1.7"/>',
      admin: '<path d="M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6Z"/><path d="m9.2 12 2 2 3.6-3.6"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (p[name] || p.more) + '</svg>';
  }

  /* ---------- المجموعات (بالترتيب حسب أهمية الطالب) ---------- */
  var GROUPS = [
    { h: 'التعلم والدراسة', s: 'الامتحانات والشرح والمراجعة', items: [
      { t: 'الرئيسية', i: 'home', go: 'home' },
      { t: 'الامتحانات', i: 'exam', go: 'exams' },
      { t: 'تقييمات الترم الأول', i: 'sheet', href: '/taqyeemat.html' },
      { t: 'الفيديوهات', i: 'video', go: 'videos' },
      { t: 'الملخصات', i: 'summary', href: '/summaries.html' },
      { t: 'المصحف', i: 'quran', quran: true },
      { t: 'المدرّس', i: 'tutor', go: 'tutor' }
    ] },
    { h: 'التنظيم والإنتاجية', s: 'خططك ومهامك وتركيزك', items: [
      { t: 'تنظيم المذاكرة', i: 'planner', go: 'planner' },
      { t: 'التركيز', i: 'focus', go: 'focus' },
      { t: 'التراكم', i: 'backlog', go: 'backlog' },
      { t: 'المراجعات', i: 'review', go: 'review' }
    ] },
    { h: 'التواصل والمساعدة', s: 'اسأل وشارك واتعلم', items: [
      { t: 'المنتدى', i: 'forum', go: 'forum' },
      { t: 'دليل الاستخدام', i: 'guide', go: 'guide' },
      { t: 'المزيد', i: 'more', go: 'more' }
    ] },
    { h: 'الحساب والإدارة', s: 'بياناتك وإعداداتك', items: [
      { t: 'الإعدادات', i: 'settings', go: 'settings' },
      { t: 'لوحة الإدارة', i: 'admin', go: 'admin', adminOnly: true }
    ] }
  ];

  var ITEMS = [];
  GROUPS.forEach(function (g) { g.items.forEach(function (it) { ITEMS.push(it); }); });

  /* ---------- مركز التحكم في الرئيسية ---------- */
  var SECTIONS = [
    { t: 'الامتحانات', d: 'تصحيح فوري وشرح', i: 'exam', go: 'exams' },
    { t: 'تقييمات الترم الأول', d: 'حلول كاملة', i: 'sheet', href: '/taqyeemat.html' },
    { t: 'الفيديوهات', d: 'شرح لكل درس', i: 'video', go: 'videos' },
    { t: 'الملخصات', d: 'مراجعة سريعة', i: 'summary', href: '/summaries.html' },
    { t: 'المصحف', d: 'قراءة وورد يومي', i: 'quran', quran: true },
    { t: 'المدرّس', d: 'اسأل وذاكر', i: 'tutor', go: 'tutor' },
    { t: 'المنتدى', d: 'ناقش زمايلك', i: 'forum', go: 'forum' },
    { t: 'تنظيم المذاكرة', d: 'خطة ومهام', i: 'planner', go: 'planner' },
    { t: 'الأدوات', d: 'تركيز · تراكم · مراجعات', i: 'more', go: 'more' }
  ];

  var css = [
    'body.msnav-ready .tabs{display:none !important}',
    /* زر الفتح */
    '#msNavBtn{position:fixed;right:14px;bottom:18px;z-index:2147483400;',
    'width:48px;height:48px;border-radius:50%;border:1px solid rgba(168,132,255,.45);',
    'background:linear-gradient(150deg,rgba(124,58,237,.92),rgba(37,99,235,.88));',
    'backdrop-filter:blur(10px);color:#fff;display:flex;align-items:center;justify-content:center;',
    'box-shadow:0 8px 22px rgba(76,29,149,.45),0 0 0 6px rgba(124,58,237,.10);cursor:pointer;padding:0;',
    'transition:transform .2s ease,box-shadow .2s ease}',
    '#msNavBtn svg{width:22px;height:22px;display:block}',
    '#msNavBtn:active{transform:scale(.94)}',
    '#msNavBtn.open{transform:rotate(90deg)}',
    /* الخلفية */
    '#msNavOv{position:fixed;inset:0;background:rgba(6,8,12,.62);backdrop-filter:blur(3px);z-index:2147483500;display:none}',
    '#msNavOv.on{display:block;animation:msfade .18s ease}',
    '@keyframes msfade{from{opacity:0}to{opacity:1}}',
    /* اللوحة الزجاجية */
    '#msNavP{position:fixed;top:0;right:0;height:100%;width:84%;max-width:320px;z-index:2147483600;',
    'background:linear-gradient(160deg,rgba(20,17,36,.985),rgba(10,13,19,.99));',
    'backdrop-filter:blur(22px) saturate(140%);-webkit-backdrop-filter:blur(22px) saturate(140%);',
    'border-left:1px solid rgba(168,132,255,.16);box-shadow:-18px 0 50px rgba(0,0,0,.55);',
    'display:flex;flex-direction:column;transform:translateX(105%);transition:transform .26s cubic-bezier(.4,.1,.2,1);',
    'overflow-y:auto;direction:rtl;padding-bottom:14px}',
    '#msNavP.on{transform:translateX(0)}',
    '#msNavP .hd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 16px 14px;',
    'position:sticky;top:0;z-index:3;background:linear-gradient(160deg,rgba(24,20,42,.99),rgba(13,17,23,.99));',
    'border-bottom:1px solid rgba(168,132,255,.16)}',
    '#msNavP{scrollbar-width:none}',
    '#msNavP::-webkit-scrollbar{display:none !important;width:0 !important}',
    '#msNavP .hd .bd{display:flex;flex-direction:column;gap:2px}',
    '#msNavP .hd b{font-size:14.5px;color:#f6f2ff;letter-spacing:.3px}',
    '#msNavP .hd small{font-size:11px;color:#9d94b8}',
    '#msNavP .hd #msNavX{width:34px;height:34px;border-radius:11px;background:rgba(255,255,255,.07);',
    'border:1px solid rgba(255,255,255,.10);color:#e9e2ff;display:flex;align-items:center;justify-content:center;cursor:pointer}',
    '#msNavP .hd #msNavX svg{width:17px;height:17px}',
    /* مجموعات */
    '#msNavP .gh{padding:16px 16px 6px;font-size:11px;letter-spacing:.7px;color:#a48ff0;font-weight:800}',
    '#msNavP .gs{padding:0 16px 4px;font-size:10.5px;color:#7c8698;line-height:1.5}',
    '#msNavP .it{display:flex;align-items:center;gap:11px;padding:11px 14px;margin:2px 8px;border-radius:12px;',
    'border:1px solid transparent;background:transparent !important;color:#dfe5ea !important;font-size:14px !important;',
    'font-family:inherit;cursor:pointer;text-align:right;transition:background .16s ease,color .16s ease,border-color .16s ease}',
    '#msNavP .it .ic{width:22px;height:22px;display:flex;align-items:center;justify-content:center;color:#a8b3c4}',
    '#msNavP .it .ic svg{width:19px;height:19px}',
    '#msNavP .it:active{background:rgba(124,58,237,.16) !important}',
    '#msNavP .it.on{background:linear-gradient(120deg,rgba(124,58,237,.28),rgba(37,99,235,.22)) !important;',
    'border-color:rgba(168,132,255,.42) !important;color:#fff !important;box-shadow:0 4px 16px rgba(76,29,149,.25)}',
    '#msNavP .it.on .ic{color:#d9c9ff}',
    '#msNavP .sp{flex:1}',
    '#msNavP .ft{padding:16px 16px 6px;color:#6f7889;font-size:11px;text-align:center;line-height:1.7;border-top:1px solid rgba(255,255,255,.06);margin-top:10px}',
    '#msNavP .ft b{color:#c9b8ff;font-weight:700}',
    /* مركز التحكم في الرئيسية */
    'body.day-theme #msSections{background:linear-gradient(150deg,rgba(255,255,255,.95),rgba(246,244,255,.92));border-color:rgba(124,58,237,.16);box-shadow:0 10px 30px rgba(30,20,70,.08)}',
    'body.day-theme #msSections h2{color:#1b1730 !important}',
    'body.day-theme #msSections .sh span{color:#5b6675}',
    'body.day-theme #msSections .st{background:rgba(255,255,255,.85);border-color:rgba(20,16,40,.07)}',
    'body.day-theme #msSections .st b{color:#1b1730}',
    'body.day-theme #msSections .st small{color:#5b6675}',
    'body.day-theme #msSections .st i{color:#6d4bd8}',
    'body.day-theme #msCC{background:linear-gradient(160deg,rgba(255,255,255,.92),rgba(244,241,255,.88));border-color:rgba(124,58,237,.18)}',
    'body.day-theme #msCC h2,body.day-theme #msCC .cs b{color:#1b1730}',
    'body.day-theme #msCC li{color:#2a2438;border-color:rgba(20,16,40,.08)}',
    'body.day-theme #msCC .cs div{background:rgba(255,255,255,.75);border-color:rgba(20,16,40,.08)}',
    'body.day-theme #msCC .qc button{background:#fff;color:#2a2438;border-color:rgba(124,58,237,.25)}',
    /* مركز التحكم */
    '#msCC{margin:16px 0 8px;border-radius:18px;padding:16px 14px;background:linear-gradient(160deg,rgba(124,58,237,.14),rgba(37,99,235,.10));border:1px solid rgba(168,132,255,.22);backdrop-filter:blur(14px)}',
    '#msCC .sh{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:12px}',
    '#msCC h2{font-size:15px !important;margin:0 !important;color:#f6f2ff}',
    '#msCC .sh span{font-size:11px;color:#8b93a6}',
    '#msCC .cs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:11px}',
    '#msCC .cs div{border-radius:13px;padding:9px 6px;text-align:center;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.07)}',
    '#msCC .cs b{display:block;font-size:17px;color:#f6f2ff;line-height:1.25}',
    '#msCC .cs .gd b{color:#f5c451}',
    '#msCC .cs small{display:block;font-size:10.5px;color:#8b93a6;margin-top:2px}',
    '#msCC .bar{height:7px;border-radius:99px;background:rgba(255,255,255,.09);overflow:hidden;margin:2px 0 6px}',
    '#msCC .bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#7c3aed,#2563eb)}',
    '#msCC .gl{font-size:11.5px;color:#a7b0c0;margin-bottom:12px}',
    '#msCC .nx{display:flex;align-items:center;gap:10px;border-radius:14px;padding:11px 12px;background:linear-gradient(120deg,rgba(124,58,237,.30),rgba(37,99,235,.24));border:1px solid rgba(168,132,255,.4);cursor:pointer;margin-bottom:12px}',
    '#msCC .nx b{font-size:13px;color:#fff;flex:1;font-weight:700}',
    '#msCC .nx span{font-size:11px;color:#cfc2ff}',
    '#msCC .qc{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;margin-bottom:12px}',
    '#msCC .qc button{flex:0 0 auto;font-family:inherit;font-size:12px;padding:9px 13px;border-radius:12px;border:1px solid rgba(168,132,255,.3);background:rgba(255,255,255,.06);color:#e6e1f5;cursor:pointer}',
    '#msCC h3{font-size:12px;color:#9d94b8;margin:0 0 6px;font-weight:700}',
    '#msCC ul{list-style:none;margin:0 0 10px;padding:0}',
    '#msCC li{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#dfe5ea;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05)}',
    '#msCC li:last-child{border-bottom:0}',
    '#msCC li small{color:#7c8698;font-size:10.5px;white-space:nowrap}',
    '#msCC .al li{color:#ffd9a8}',
    '#msSections{margin:16px 0 8px;border-radius:18px;padding:16px 14px;',
    'background:linear-gradient(150deg,rgba(30,24,54,.85),rgba(14,18,24,.9));',
    'border:1px solid rgba(168,132,255,.18);box-shadow:0 10px 30px rgba(0,0,0,.3)}',
    '#msSections .sh{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:12px}',
    '#msSections h2{font-size:15px !important;margin:0 !important;color:#f6f2ff}',
    '#msSections .sh span{font-size:11px;color:#8b93a6}',
    '#msSections .sg{display:grid;grid-template-columns:1fr 1fr;gap:9px}',
    '#msSections .st{display:flex;align-items:center;gap:10px;border-radius:14px;padding:11px 12px;cursor:pointer;',
    'background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07);transition:background .16s ease,transform .16s ease}',
    '#msSections .st:active{background:rgba(124,58,237,.22);transform:scale(.985)}',
    '#msSections .st i{font-style:normal;width:20px;height:20px;color:#b9a6ff;display:flex;align-items:center;justify-content:center}',
    '#msSections .st i svg{width:19px;height:19px}',
    '#msSections .st b{display:block;font-size:13px;color:#eef2f6;font-weight:700;line-height:1.3}',
    '#msSections .st small{display:block;font-size:10.5px;color:#8b93a6;line-height:1.4;margin-top:1px}',
    'body.msnav-open{overflow:hidden}'
  ].join('');

  function inject() {
    if (document.getElementById('msNavStyle')) return;
    var st = document.createElement('style');
    st.id = 'msNavStyle';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  function isAdmin() {
    try { return typeof adminUnlocked !== 'undefined' && adminUnlocked; } catch (e) { return false; }
  }

  function close() {
    var p = document.getElementById('msNavP');
    var o = document.getElementById('msNavOv');
    var b = document.getElementById('msNavBtn');
    if (p) p.classList.remove('on');
    if (o) o.classList.remove('on');
    if (b) b.classList.remove('open');
    document.body.classList.remove('msnav-open');
  }

  function run(it) {
    close();
    try { if (it && it.t) logAct('فتحت ' + it.t); } catch (e) { }
    if (it.href) { window.location.href = it.href; return; }
    if (it.quran) {
      try {
        if (typeof window.msqOpen === 'function') return window.msqOpen();
        if (typeof window.msqOpenQuran === 'function') return window.msqOpenQuran();
      } catch (e) { }
      var f = document.getElementById('msqFab');
      if (f) f.click();
      return;
    }
    try { if (typeof window.go === 'function') window.go(it.go); } catch (e) { }
    setTimeout(markActive, 60);
  }

  function currentPage() {
    try {
      var a = document.querySelector('section.page.active') || document.querySelector('section.page[style*="block"]');
      if (a && a.id) return a.id;
    } catch (e) { }
    return 'home';
  }

  function markActive() {
    var cur = currentPage();
    var nodes = document.querySelectorAll('#msNavP .it');
    for (var i = 0; i < nodes.length; i++) {
      var it = ITEMS[parseInt(nodes[i].getAttribute('data-k'), 10)];
      if (it && it.go && it.go === cur) nodes[i].classList.add('on');
      else nodes[i].classList.remove('on');
    }
  }

  function build() {
    if (document.getElementById('msNavBtn')) { return; }
    var btn = document.createElement('button');
    btn.id = 'msNavBtn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'القائمة');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    btn.onclick = function () {
      var p = document.getElementById('msNavP');
      var o = document.getElementById('msNavOv');
      var open = p.classList.contains('on');
      if (open) { close(); return; }
      p.classList.add('on'); o.classList.add('on'); btn.classList.add('open');
      document.body.classList.add('msnav-open');
      markActive();
    };

    var ov = document.createElement('div');
    ov.id = 'msNavOv';
    ov.onclick = close;

    var panel = document.createElement('aside');
    panel.id = 'msNavP';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'أقسام المنصة');
    var html = '<div class="hd"><div class="bd"><b>MAHMOUD STUDY</b><small>الأقسام والتنقل</small></div>' +
      '<div id="msNavX" role="button" tabindex="0" aria-label="إغلاق">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></div></div>';
    var k = 0;
    GROUPS.forEach(function (g) {
      html += '<div class="gh">' + g.h + '</div><div class="gs">' + g.s + '</div>';
      g.items.forEach(function (it) {
        if (it.adminOnly && !isAdmin()) return;
        html += '<div class="it" role="button" tabindex="0" data-k="' + (k++) + '">' +
          '<span class="ic">' + ic(it.i) + '</span><span>' + it.t + '</span></div>';
      });
    });
    html += '<div class="sp"></div><div class="ft"><b>MAHMOUD STUDY</b><br>محمود أشرف · المطور</div>';
    panel.innerHTML = html;

    document.body.appendChild(ov);
    document.body.appendChild(panel);
    document.body.appendChild(btn);
    document.body.classList.add('msnav-ready');

    panel.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.it') : null;
      if (!b) return;
      var it = ITEMS[parseInt(b.getAttribute('data-k'), 10)];
      if (it) run(it);
    });
    document.getElementById('msNavX').onclick = close;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  function homeGrid() {
    var home = document.getElementById('home');
    if (!home || document.getElementById('msSections')) return;
    var hero = home.querySelector('.hero');
    if (!hero) { return; }
    var box = document.createElement('div');
    box.id = 'msSections';
    var h = '<div class="sh"><h2>كل حاجة موجودة هنا</h2><span>ابدأ من اللي محتاجه</span></div><div class="sg">';
    SECTIONS.forEach(function (x, k) {
      h += '<div class="st" role="button" tabindex="0" data-s="' + k + '"><i>' + ic(x.i) + '</i>' +
        '<span><b>' + x.t + '</b><small>' + x.d + '</small></span></div>';
    });
    h += '</div>';
    box.innerHTML = h;
    try { box.style.setProperty('display', 'block', 'important'); } catch (e) { }
    box.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('.st') : null;
      if (!t) return;
      var x = SECTIONS[parseInt(t.getAttribute('data-s'), 10)];
      if (x) run(x);
    });
    home.insertBefore(box, home.firstChild);
    try { controlCenter(); } catch (e) { }
  }


  /* ---------- مركز التحكم ---------- */
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function relTime(ts) {
    var m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return 'دلوقتي';
    if (m < 60) return 'من ' + m + ' دقيقة';
    var h = Math.round(m / 60);
    if (h < 24) return 'من ' + h + ' ساعة';
    var d = Math.round(h / 24);
    if (d === 1) return 'امبارح';
    if (d < 7) return 'من ' + d + ' أيام';
    var dt = new Date(ts);
    return dt.getDate() + '/' + (dt.getMonth() + 1);
  }
  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || ''); return v || d; } catch (e) { return d; } }
  function logAct(t) {
    try {
      var k = 'ms_recent_act', a = store(k, []);
      if (!(a instanceof Array)) a = [];
      a = a.filter(function (x) { return x && x.t !== t; });
      a.unshift({ t: t, ts: Date.now() });
      localStorage.setItem(k, JSON.stringify(a.slice(0, 8)));
    } catch (e) { }
  }
  function ccData() {
    var s = store('ms_sess', {}), uid = (s && s.u && s.u.id) || '';
    var pl = store('mahmoud_study_v2_' + uid, {});
    var ar = store('arena_v1_' + uid, {});
    if (!pl || typeof pl !== 'object') pl = {};
    if (!ar || typeof ar !== 'object') ar = {};
    var mins = 0, fl = pl.focusLog, tk = todayKey();
    if (fl instanceof Array) {
      fl.forEach(function (e) {
        if (!e || typeof e !== 'object') return;
        var day = String(e.d || e.day || e.date || '').slice(0, 10);
        if (day !== tk) return;
        mins += Number(e.min || e.mins || e.minutes || e.m || 0) || 0;
      });
    }
    return {
      pl: pl, ar: ar, mins: mins,
      goal: (pl.dailyGoal && Number(pl.dailyGoal.target)) || 60,
      exams: Number(ar.exams || 0) || 0,
      points: Number(ar.points || 0) || 0,
      streak: Number(ar.streak || 0) || 0
    };
  }
  function ccNext(d) {
    var pr = d.pl.profile || {};
    if (!pr.examDate) return { t: 'حدّد تاريخ امتحانك', a: 'settings' };
    if (!d.exams) return { t: 'ابدأ أول امتحان واعرف مستواك', a: 'exams' };
    if (!d.mins) return { t: 'خد جلسة تركيز ٢٥ دقيقة', a: 'focus' };
    return { t: 'راجع اللي غلطت فيه', a: 'review' };
  }
  function ccActivity(d) {
    var out = [], recent = store('ms_recent_act', []);
    if (recent instanceof Array) recent.forEach(function (x) { if (x && x.t && x.ts) out.push({ t: x.t, ts: x.ts }); });
    var el = d.ar.examLog || {};
    if (el && typeof el === 'object') Object.keys(el).forEach(function (k) {
      var ts = Date.parse(String(el[k]).slice(0, 10) + 'T12:00:00');
      if (ts) out.push({ t: 'حليت امتحان', ts: ts, g: 1 });
    });
    out.sort(function (a, b) { return b.ts - a.ts; });
    return out.slice(0, 3);
  }
  function ccAlerts(d) {
    var al = [], pr = d.pl.profile || {};
    if (!pr.examDate) al.push('مفيش تاريخ امتحان محدد — حدده من الإعدادات');
    var last = d.ar.lastDay || '';
    if (!last) al.push('لسه مفيش يوم مذاكرة مسجل');
    else if (last < todayKey()) al.push('سلسلتك هتتكسر — ذاكر النهاردة');
    if (!d.exams) al.push('لسه محلتش أول امتحان');
    return al.slice(0, 2);
  }
  function controlCenter() {
    var home = document.getElementById('home');
    if (!home || document.getElementById('msCC')) return;
    var d = ccData(), nx = ccNext(d), acts = ccActivity(d), al = ccAlerts(d);
    var pct = Math.min(100, Math.round(d.mins / (d.goal || 60) * 100));
    var h = '<div class="sh"><h2>مركز التحكم</h2><span>نظرة سريعة</span></div>' +
      '<div class="cs">' +
      '<div><b>' + d.exams + '</b><small>امتحان محلول</small></div>' +
      '<div class="gd"><b>' + d.points + '</b><small>نقطة</small></div>' +
      '<div><b>' + d.streak + '</b><small>يوم متواصل</small></div>' +
      '</div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="gl">هدف النهاردة: ' + d.mins + ' من ' + d.goal + ' دقيقة</div>' +
      '<div class="nx" role="button" tabindex="0"><b>الخطوة الجاية: ' + nx.t + '</b><span>يلا ›</span></div>' +
      '<div class="qc"><button data-go="focus">جلسة تركيز</button><button data-go="review">المراجعات</button><button data-go="backlog">التراكم</button></div>' +
      '<h3>أحدث نشاط</h3><ul class="ac">';
    if (!acts.length) h += '<li><span>لسه مفيش نشاط — ابدأ بأول امتحان</span><small>—</small></li>';
    else acts.forEach(function (x) {
      h += '<li><span>' + x.t + '</span><small>' + relTime(x.ts) + '</small></li>';
    });
    h += '</ul>';
    if (al.length) {
      h += '<h3>تنبيهات</h3><ul class="al">';
      al.forEach(function (x) { h += '<li><span>' + x + '</span><small></small></li>'; });
      h += '</ul>';
    }
    var box = document.createElement('div');
    box.id = 'msCC';
    box.innerHTML = h;
    try { box.style.setProperty('display', 'block', 'important'); } catch (e) { }
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-go]') : null;
      if (b) { run({ go: b.getAttribute('data-go') }); return; }
      var n = e.target.closest ? e.target.closest('.nx') : null;
      if (n) run({ go: nx.a });
    });
    var grid = document.getElementById('msSections');
    if (grid && grid.parentNode === home) home.insertBefore(box, grid);
    else home.insertBefore(box, home.firstChild);
  }

  function watchHome() {
    try {
      var home = document.getElementById('home');
      if (!home || home.__msWatch) return;
      home.__msWatch = 1;
      var mo = new MutationObserver(function () {
        if (!document.getElementById('msSections')) { try { homeGrid(); } catch (e) { } }
        if (!document.getElementById('msCC')) { try { controlCenter(); } catch (e) { } }
      });
      mo.observe(home, { childList: true });
    } catch (e) { }
  }


  /* ---------- شبكة أمان: صفحات الامتحانات (روابط .html) تفتح مهما كان ---------- */
  function navGuard() {
    if (window.__MSNAVG) return;
    window.__MSNAVG = 1;
    var down = null;
    function target(e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return null;
      var href = a.getAttribute('href') || '';
      if (!/\.html(\?|#|$)/i.test(href)) return null;
      if (a.target === '_blank') return null;
      return a;
    }
    window.addEventListener('pointerdown', function (e) {
      var a = target(e);
      if (a) down = { x: e.clientX, y: e.clientY, t: Date.now() };
    }, true);
    window.addEventListener('pointerup', function (e) {
      var a = target(e);
      if (!a) return;
      if (down) {
        var moved = Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y);
        if (moved > 14 || Date.now() - down.t > 1200) { down = null; return; }
      }
      down = null;
      try { e.preventDefault(); e.stopImmediatePropagation(); } catch (err) { }
      go(a.href);
    }, true);
    function go(to) {
      /* بنأجّل التنقّل شوية عشان معالج التطبيق بيلغي أي تنقّل بيبدأ جوه الحدث */
      setTimeout(function () {
        try { location.assign(to); } catch (e1) { }
        setTimeout(function () { try { if (location.href.indexOf(to.split('/').pop()) === -1) location.href = to; } catch (e2) { } }, 400);
      }, 250);
    }
    window.addEventListener('click', function (e) {
      var a = target(e);
      if (!a) return;
      try { e.preventDefault(); e.stopImmediatePropagation(); } catch (err) { }
      go(a.href);
    }, true);
  }

  /* ---------- بوب-أب اختيار الفريق: ميفضلش قافل الشاشة كل مرة ---------- */
  function teamPopFix() {
    var KEY = 'ms_tm_skip_v1';
    if (!window.__MSTMP) {
      window.__MSTMP = 1;
      document.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('#tmPop button, #tmPop .btn, #tmPop [onclick]') : null;
        if (!b) return;
        if (!/بعدين/.test(b.innerText || '')) return;
        try { localStorage.setItem(KEY, String(Date.now())); } catch (err) { }
      }, true);
    }
    function tick() {
      try {
        var p = document.getElementById('tmPop');
        if (!p) return;
        var v = 0;
        try { v = parseInt(localStorage.getItem(KEY) || '0', 10) || 0; } catch (e) { }
        if (v && Date.now() - v < 30 * 864e5) p.remove();
      } catch (e) { }
    }
    tick();
    setTimeout(tick, 800);
    setTimeout(tick, 2000);
  }

  function boot() {
    inject();
    try { navGuard(); } catch (e) { }
    try { teamPopFix(); } catch (e) { }
    build();
    try { homeGrid(); } catch (e) { }
    try { controlCenter(); } catch (e) { }
    try { watchHome(); } catch (e) { }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 1200);
  setTimeout(boot, 3500);
  var _n = 0, _t = setInterval(function () { try { homeGrid(); } catch (e) { } if (++_n > 12) clearInterval(_t); }, 1500);
})();
