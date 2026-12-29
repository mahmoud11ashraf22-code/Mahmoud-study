/* MAHMOUD STUDY â ØµÙØ­Ø§Øª Ø§ÙØ§ÙØªØ­Ø§ÙØ§Øª ØªÙØªØ­ ÙÙ ÙÙØ³ Ø§ÙØªØ§Ø¨ Ø¨Ø¯Ù ØªØ§Ø¨ Ø¬Ø¯ÙØ¯ */
(function () {
  if (window.__MSNG) return;
  window.__MSNG = 1;
  function fix() {
    try {
      var as = document.querySelectorAll('a[href*=".html"][target="_blank"]');
      for (var i = 0; i < as.length; i++) {
        as[i].setAttribute('target', '_self');
        as[i].setAttribute('rel', 'noopener');
      }
    } catch (e) { }
  }
  fix();
  setTimeout(fix, 800);
  setTimeout(fix, 2500);
  setTimeout(fix, 5000);
  try {
    new MutationObserver(function () { fix(); }).observe(document.body, { childList: true, subtree: true });
  } catch (e) { }
})();

/* ÙØ§Ø¹Ø¨ Ø§ÙØªØ­Ø§ÙØ§Øª Ø§ÙØ³Ø­Ø§Ø¨Ø© */
(function () {
  if (window.__MSPL || document.getElementById('msPlayerTag')) { return; }
  window.__MSPL = 1;
  var t = document.createElement('script');
  t.id = 'msPlayerTag';
  t.src = '/exam-player.js?v=1';
  (document.body || document.head || document.documentElement).appendChild(t);
})();
