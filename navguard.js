/* MAHMOUD STUDY — فتح صفحات الامتحانات مهما كان معالج التطبيق */
(function () {
  if (window.__MSNG) return;
  window.__MSNG = 1;
  function anchorOf(e) {
    if (!e.target || !e.target.closest) return null;
    var a = e.target.closest('a[href*=".html"]');
    if (!a) return null;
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
