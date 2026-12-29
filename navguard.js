/* MAHMOUD STUDY — صفحات الامتحانات تفتح في نفس التاب بدل تاب جديد */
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
