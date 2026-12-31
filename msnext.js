/* MAHMOUD STUDY - return to the page the student came from after signing in */
(function () {
  'use strict';
  var KEY = 'ms_next_v1';
  function getNext() {
    try { var p = new URLSearchParams(location.search).get('next'); if (p) { return p; } } catch (e) {}
    try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; }
  }
  var next = getNext();
  if (!next) { return; }
  function hasSession() {
    try { var s = JSON.parse(localStorage.getItem('ms_sess') || '{}'); return !!(s && s.a && s.r); } catch (e) { return false; }
  }
  var n = 0;
  var t = setInterval(function () {
    n++;
    if (hasSession()) {
      clearInterval(t);
      try { localStorage.removeItem(KEY); } catch (e) {}
      location.replace(next);
      return;
    }
    if (n > 600) { clearInterval(t); }
  }, 500);
})();
