/* MAHMOUD STUDY: badge celebration guard. Never over the login screen, and each badge celebrates once per student. */
(function () {
  function gateVisible() {
    var g = document.getElementById('authGate');
    if (!g) return false;
    var cs = getComputedStyle(g);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && g.getClientRects().length > 0;
  }
  function uid() {
    try { var a = window.arenaGet && window.arenaGet(); return a && a.uid ? String(a.uid) : ''; } catch (e) { return ''; }
  }
  function check(pop) {
    try {
      var u = uid();
      if (!u || gateVisible()) { pop.remove(); return; }
      var key = 'ms_bd_seen_' + u, seen = [];
      try { seen = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { seen = []; }
      var nm = pop.querySelector('.bdname');
      var names = nm ? nm.textContent.split(' \u2022 ').map(function (s) { return s.trim(); }).filter(Boolean) : [];
      var fresh = names.filter(function (n) { return seen.indexOf(n) < 0; });
      if (!fresh.length) { pop.remove(); return; }
      try { localStorage.setItem(key, JSON.stringify(seen.concat(fresh))); } catch (e) { }
    } catch (e) { }
  }
  function start() {
    var old = document.getElementById('bdPop');
    if (old) check(old);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType === 1 && n.id === 'bdPop') check(n);
        });
      });
    }).observe(document.body, { childList: true });
    /* also drop it if the login screen comes back while it is open */
    setInterval(function () {
      var p = document.getElementById('bdPop');
      if (p && gateVisible()) p.remove();
    }, 500);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
