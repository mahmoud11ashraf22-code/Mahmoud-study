/* MAHMOUD STUDY: exam search box actually filters the exam list */
(function () {
  'use strict';
  function apply() {
    var q = document.getElementById('v3q2');
    var ex = document.getElementById('exams');
    if (!q || !ex) return;
    var v = (q.value || '').trim().toLowerCase();
    var cards = ex.querySelectorAll('.card.msx');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (!c.__msT) c.__msT = (c.innerText || '').toLowerCase();
      var ok = !v || c.__msT.indexOf(v) > -1;
      c.style.display = ok ? '' : 'none';
    }
  }
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'v3q2') apply();
  }, true);
  document.addEventListener('keyup', function (e) {
    if (e.target && e.target.id === 'v3q2') apply();
  }, true);
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('#msChips')) setTimeout(apply, 250);
  }, true);
  setInterval(function () {
    var q = document.getElementById('v3q2');
    if (q && (q.value || '').trim()) apply();
  }, 2000);
})();
