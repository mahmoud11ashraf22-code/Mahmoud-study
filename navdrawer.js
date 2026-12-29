/* MAHMOUD STUDY — التنقل في زر ٣ شرط على الجنب (بدل الشريط السفلي)
   كل تاب موجود في الشريط السفلي وكل حاجة جوه «المزيد» بقت هنا. مفيش ميزة اتشالت. */
(function () {
  'use strict';
  if (window.__MSNAV) return;
  window.__MSNAV = 1;

  /* تحميل ورقة تظبيط التصاميم */
  (function () {
    try {
      if (document.getElementById('msDesignCss')) return;
      var l = document.createElement('link');
      l.id = 'msDesignCss';
      l.rel = 'stylesheet';
      l.href = '/design.css?v=1';
      (document.head || document.documentElement).appendChild(l);
    } catch (e) { }
  })();

  var ITEMS = [
    { t: 'الرئيسية', i: '⌂', go: 'home' },
    { t: 'الامتحانات', i: '📝', go: 'exams' },
    { t: 'الفيديوهات', i: '🎬', go: 'videos' },
    { t: 'المنتدى', i: '💬', go: 'forum' },
    { t: 'تنظيم المذاكرة', i: '📚', go: 'planner' },
    { t: 'المدرّس', i: '🧑‍🏫', go: 'tutor' },
    { t: 'الملخصات', i: '📄', href: '/summaries.html' },
    { t: 'المصحف', i: '📖', quran: true },
    { t: 'المزيد', i: '🧩', go: 'more' },
    { t: 'دليل الاستخدام', i: '📖', go: 'guide', sub: true },
    { t: 'التراكم', i: '🔥', go: 'backlog', sub: true },
    { t: 'التركيز', i: '⏱', go: 'focus', sub: true },
    { t: 'المراجعات', i: '🔁', go: 'review', sub: true },
    { t: 'الإعدادات', i: '⚙️', go: 'settings', sub: true },
    { t: 'لوحة الإدارة', i: '🛡️', go: 'admin', sub: true }
  ];

  var css = [
    'body.msnav-ready .tabs{display:none !important}',
    '#msNavBtn{position:fixed;top:50%;right:0;transform:translateY(-50%);z-index:2147483400;',
    'width:46px;height:56px;border-radius:14px 0 0 14px;border:0;background:linear-gradient(135deg,#7c3aed,#a855f7);',
    'color:#fff;font-size:20px;line-height:1;display:flex;align-items:center;justify-content:center;',
    'box-shadow:0 6px 18px rgba(124,58,237,.45);cursor:pointer;padding:0}',
    '#msNavBtn:active{transform:translateY(-50%) scale(.96)}',
    '#msNavOv{position:fixed;inset:0;background:rgba(2,6,23,.55);z-index:2147483500;display:none}',
    '#msNavOv.on{display:block}',
    '#msNavP{position:fixed;top:0;right:0;height:100%;width:82%;max-width:330px;z-index:2147483600;',
    'background:#0b0f0c;border-left:1px solid #29332c;display:flex;flex-direction:column;',
    'transform:translateX(105%);transition:transform .22s ease;overflow-y:auto;direction:rtl}',
    '#msNavP.on{transform:translateX(0)}',
    '#msNavP .hd{display:flex;align-items:center;justify-content:space-between;padding:16px;border-bottom:1px solid #29332c;position:sticky;top:0;background:#0b0f0c;z-index:2}',
    '#msNavP .hd b{font-size:15px;color:#f4f7f4}',
    '#msNavP .hd #msNavX{border:0;background:#1b2320;color:#cfd8d1;border-radius:10px;padding:8px 12px;font-size:15px;cursor:pointer}',
    '#msNavP .it{display:flex;align-items:center;gap:12px;padding:15px 16px;border:0 !important;background:transparent !important;',
    'border-radius:0 !important;box-shadow:none !important;color:#e8efe9 !important;font-size:15px !important;',
    'text-align:right;width:100%;font-family:inherit;cursor:pointer;border-bottom:1px solid rgba(41,51,44,.55) !important;min-height:0}',
    '#msNavP .it .ic{font-size:19px;width:26px;text-align:center}',
    '#msNavP .it.sub{padding-right:30px;font-size:14px !important;color:#c3cdc6 !important}',
    '#msNavP .it:active{background:#151d18 !important}',
    '#msNavP .sp{flex:1}',
    '#msNavP .ft{padding:14px 16px;color:#6f7c74;font-size:12px;text-align:center}',
    'body.msnav-open{overflow:hidden}'
  ].join('');

  function inject() {
    if (document.getElementById('msNavStyle')) return;
    var st = document.createElement('style');
    st.id = 'msNavStyle';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  function close() {
    var p = document.getElementById('msNavP');
    var o = document.getElementById('msNavOv');
    if (p) p.classList.remove('on');
    if (o) o.classList.remove('on');
    document.body.classList.remove('msnav-open');
  }

  function run(it) {
    close();
    if (it.href) { window.location.href = it.href; return; }
    if (it.quran) {
      try {
        if (typeof window.msqOpen === 'function') return window.msqOpen();
        if (typeof window.msqOpenQuran === 'function') return window.msqOpenQuran();
      } catch (e) { }
      var f = document.getElementById('msqFab');
      if (f) { f.click(); return; }
      return;
    }
    try { if (typeof window.go === 'function') window.go(it.go); } catch (e) { }
  }

  function build() {
    if (document.getElementById('msNavBtn')) return;
    var btn = document.createElement('button');
    btn.id = 'msNavBtn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'القائمة');
    btn.innerHTML = '☰';
    btn.onclick = function () {
      var p = document.getElementById('msNavP');
      var o = document.getElementById('msNavOv');
      p.classList.add('on');
      o.classList.add('on');
      document.body.classList.add('msnav-open');
    };

    var ov = document.createElement('div');
    ov.id = 'msNavOv';
    ov.onclick = close;

    var panel = document.createElement('aside');
    panel.id = 'msNavP';
    var html = '<div class="hd"><b>MAHMOUD STUDY</b><div id="msNavX" role="button" tabindex="0" aria-label="إغلاق">✕</div></div>';
    ITEMS.forEach(function (it, k) {
      html += '<div class="it' + (it.sub ? ' sub' : '') + '" role="button" tabindex="0" data-k="' + k + '">' +
        '<span class="ic">' + it.i + '</span><span>' + it.t + '</span></div>';
    });
    html += '<div class="sp"></div><div class="ft">MAHMOUD STUDY · محمود أشرف</div>';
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

  function boot() {
    inject();
    build();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 1200);
  setTimeout(boot, 3500);
})();
