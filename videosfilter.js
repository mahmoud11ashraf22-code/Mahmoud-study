/* MAHMOUD STUDY - subject filter for the video library */
(function () {
  'use strict';
  var ALL = '__all__';
  var cur = ALL;
  var bar = null;

  function lib() { return document.getElementById('videoLibrary'); }
  function items() {
    var l = lib();
    return l ? Array.prototype.slice.call(l.querySelectorAll('.item')) : [];
  }
  function subjOf(el) {
    var p = el.querySelector('p');
    if (!p) return '';
    var t = (p.textContent || '').split('\u2022')[0];
    return t.trim();
  }

  function ensureStyle() {
    if (document.getElementById('msVidFilterCss')) return;
    var s = document.createElement('style');
    s.id = 'msVidFilterCss';
    s.textContent = '#videoLibrary .item{color:#eaf1ee}#videoLibrary .item b{color:#ffffff}';
    document.head.appendChild(s);
  }
  function ensureBar() {
    var l = lib();
    if (!l || !l.parentNode) return null;
    if (bar && bar.parentNode) return bar;
    bar = document.createElement('div');
    bar.id = 'msVidFilter';
    bar.setAttribute('dir', 'rtl');
    bar.style.cssText = 'display:flex;gap:8px;overflow-x:auto;padding:10px 2px;margin-bottom:8px;-webkit-overflow-scrolling:touch';
    l.parentNode.insertBefore(bar, l);
    return bar;
  }
  function chip(label, key, count) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-k', key);
    b.textContent = label + (count ? ' (' + count + ')' : '');
    var on = key === cur;
    b.style.cssText = 'flex:0 0 auto;border-radius:999px;padding:7px 14px;font-size:13px;font-family:inherit;cursor:pointer;' +
      'border:1px solid ' + (on ? '#1fc07f' : 'rgba(255,255,255,.18)') + ';' +
      'background:' + (on ? '#1fc07f' : 'transparent') + ';' +
      'color:' + (on ? '#04150e' : 'inherit') + ';font-weight:' + (on ? '700' : '500');
    b.onclick = function () { cur = key; apply(); };
    return b;
  }
  function apply() {
    var l = lib();
    if (!l) return;
    var m = {}, order = [];
    items().forEach(function (el) {
      var s = subjOf(el);
      if (!s) return;
      if (!(s in m)) { m[s] = 0; order.push(s); }
      m[s]++;
    });
    var b = ensureBar();
    if (!b) return;
    b.innerHTML = '';
    if (!order.length) { b.style.display = 'none'; return; }
    b.style.display = 'flex';
    if (cur !== ALL && !(cur in m)) cur = ALL;
    b.appendChild(chip('الكل', ALL, 0));
    order.forEach(function (s) { b.appendChild(chip(s, s, m[s])); });
    items().forEach(function (el) {
      var s = subjOf(el);
      el.style.display = (cur === ALL || s === cur) ? '' : 'none';
    });
  }
  function start() {
    ensureStyle();
    var l = lib();
    if (!l) return false;
    apply();
    try {
      new MutationObserver(function () { apply(); }).observe(l, { childList: true });
    } catch (e) {}
    return true;
  }
  var tries = 0;
  (function wait() {
    if (start()) return;
    if (++tries < 240) setTimeout(wait, 500);
  })();
})();
