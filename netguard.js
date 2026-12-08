/* MAHMOUD STUDY - network guard (v1)
   No data loads for scores, exams or announcements before a session exists,
   and no retry storm after a 401. Read-only wrapper: a request that has a
   session passes through untouched. */
(function () {
  'use strict';
  var GATED = ['publicScores', 'publicExams', 'publicAnnouncements'];
  var dead = {};
  function hasSession() {
    try { var s = JSON.parse(localStorage.getItem('ms_sess') || 'null'); return !!(s && s.a); } catch (e) { return false; }
  }
  function gated(u) {
    for (var i = 0; i < GATED.length; i++) { if (u.indexOf('coll=eq.' + GATED[i]) >= 0) return true; }
    return false;
  }
  function blank() { return new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }); }
  var orig = window.fetch;
  if (!orig) return;
  window.fetch = function (input, init) {
    var url = '';
    try { url = (typeof input === 'string') ? input : (input && input.url) || ''; } catch (e) {}
    try {
      if (url.indexOf('/rest/v1/docs') >= 0 && gated(url) && (!hasSession() || dead[url])) {
        return Promise.resolve(blank());
      }
    } catch (e) {}
    var p = orig.apply(this, arguments);
    try {
      p = p.then(function (res) {
        try { if (res && res.status === 401 && gated(url)) dead[url] = true; } catch (e) {}
        return res;
      });
    } catch (e) {}
    return p;
  };
})();
