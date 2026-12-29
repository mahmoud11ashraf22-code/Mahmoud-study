/* MAHMOUD STUDY - return to the requested page after login (2026-12-29) */
(function () {
  var m = /[?&]next=([^&]*)/.exec(location.search);
  if (!m) return;
  var next = '';
  try { next = decodeURIComponent(m[1]); } catch (e) { return; }
  if (!next || next.charAt(0) !== '/' || next.charAt(1) === '/' || next.indexOf('\\') > -1) return;
  function signed() {
    try {
      var s = JSON.parse(localStorage.getItem('ms_sess') || 'null');
      return !!(s && s.a && s.r);
    } catch (e) { return false; }
  }
  if (signed()) { location.replace(next); return; }
  var n = 0;
  var t = setInterval(function () {
    if (signed()) { clearInterval(t); location.replace(next); return; }
    if (++n > 900) clearInterval(t);
  }, 700);
})();
