/* MAHMOUD STUDY — الملخصات متظهرش ككارت/قايمة في الرئيسية (تفضل في قسمها بس) */
(function () {
  if (window.__MSHC) { return; }
  window.__MSHC = 1;
  function clean() {
    try {
      var card = document.getElementById('smHomeCard');
      if (card) { card.remove(); }
      var home = document.getElementById('home');
      if (home) {
        var nodes = home.querySelectorAll('[onclick*="summaries"], a[href*="summaries"]');
        for (var i = 0; i < nodes.length; i++) {
          var n = nodes[i];
          if (n.closest && n.closest('.v3-tiles')) { continue; }
          n.remove();
        }
      }
    } catch (e) {}
  }
  clean();
  setTimeout(clean, 800);
  setTimeout(clean, 2500);
  try {
    new MutationObserver(function () { clean(); }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
