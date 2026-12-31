/* MAHMOUD STUDY - developer ban notice bar (2026-12-31)
   Shows a dismissible notice at the top of the home page only.
   Dismissal is remembered per device (localStorage: ms_devban_hide_v1). */
(function () {
  'use strict';
  var TEXT = 'حساب المطور اتحظر من منصة Study Zone لمدة ١٣ يوم، وهيرجع قريبًا';
  var KEY = 'ms_devban_hide_v1';

  function onHome() {
    var p = location.pathname;
    return (p === '/' || p === '' || /\/index\.html$/i.test(p));
  }

  function build() {
    if (!onHome()) { return; }
    if (document.getElementById('msDevBan')) { return; }
    try { if (localStorage.getItem(KEY) === '1') { return; } } catch (e) { }

    var bar = document.createElement('div');
    bar.id = 'msDevBan';
    bar.setAttribute('dir', 'rtl');
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:relative;z-index:2147483000;display:flex;align-items:center;gap:10px;'
      + 'padding:10px 12px;background:#2b2416;color:#ffd88a;border-bottom:1px solid #5a4a22;'
      + 'font-family:Cairo,system-ui,Tahoma,Arial,sans-serif;font-size:13px;font-weight:600;line-height:1.6;'
      + 'text-align:right;box-sizing:border-box;width:100%';

    var txt = document.createElement('span');
    txt.style.cssText = 'flex:1 1 auto;min-width:0';
    txt.textContent = TEXT;

    var x = document.createElement('button');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق');
    x.textContent = '×';
    x.style.cssText = 'flex:0 0 auto;border:0;background:#3b3220;color:#ffd88a;width:26px;height:26px;'
      + 'border-radius:8px;font-size:16px;line-height:1;cursor:pointer;padding:0';
    x.onclick = function () {
      try { localStorage.setItem(KEY, '1'); } catch (e) { }
      bar.parentNode && bar.parentNode.removeChild(bar);
    };

    bar.appendChild(txt);
    bar.appendChild(x);
    document.body.insertBefore(bar, document.body.firstChild);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
