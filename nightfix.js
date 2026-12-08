/* MAHMOUD STUDY - night is deep purple (v1)
   The header moon switches between the cream day theme and a dark purple
   night theme. It keeps the design flag in sync so night is never cream. */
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
  function bind() {
    var b = document.getElementById('dayNightToggle');
    if (b && !b.__nf) {
      b.__nf = 1;
      b.addEventListener('click', function () { setTimeout(sync, 120); setTimeout(sync, 500); });
    }
  }
  function init() { sync(); bind(); setTimeout(sync, 400); setTimeout(sync, 1500); setTimeout(bind, 1200); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', function () { setTimeout(sync, 200); bind(); });
})();
