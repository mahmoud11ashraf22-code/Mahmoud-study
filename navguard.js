/* MAHMOUD STUDY — فتح صفحات الامتحانات مهما كان معالج التطبيق */
(function () {
  if (window.__MSNG) return;
  window.__MSNG = 1;
  function anchorOf(e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return null;
    var href = a.getAttribute('href') || '';
    if (!/\.html(\?|#|$)/i.test(href)) return null;
    if (a.target === '_blank') return null;
    return a;
  }
  function go(to) {
    setTimeout(function () {
      try { location.assign(to); } catch (e1) { }
      setTimeout(function () {
        try { if (location.href.indexOf(to.split('/').pop().split('.')[0]) === -1) location.href = to; } catch (e2) { }
      }, 450);
    }, 260);
  }
  window.addEventListener('click', function (e) {
    var a = anchorOf(e);
    if (a) go(a.href);
  }, true);
})();
