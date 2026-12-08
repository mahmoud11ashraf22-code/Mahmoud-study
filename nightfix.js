/* MAHMOUD STUDY - night is deep purple (v2)
   The header moon cycles auto / light / dark. Light keeps the cream design,
   dark always uses the deep purple night palette, so night is never cream. */
(function () {
  'use strict';
  function isDay() { return !!(document.body && document.body.classList.contains('day-theme')); }
  function sync() {
    if (!document.body) return;
    var want = isDay() ? 'a' : 'b';
    if (document.documentElement.getAttribute('data-ds') !== want) {
      document.documentElement.setAttribute('data-ds', want);
      try { localStorage.setItem('msds2', want); } catch (e) {}
    }
  }
  function init() {
    sync();
    try {
      new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    document.addEventListener('click', function (e) {
      var t = e.target;
      try { if (t && t.closest && t.closest('#dayNightToggle')) { setTimeout(sync, 150); setTimeout(sync, 600); } } catch (x) {}
    }, true);
    setTimeout(sync, 400); setTimeout(sync, 1200); setTimeout(sync, 2500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', function () { setTimeout(sync, 200); });
})();
