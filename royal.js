/* MAHMOUD STUDY — Royal Purple theme controller
   Keeps the app's existing day/night switch, makes its label explicit,
   and remembers the choice across reloads. No other behaviour touched. */
(function () {
  'use strict';
  var KEY = 'mahmoud_day_theme';

  function isDay() {
    return document.body.classList.contains('day-theme');
  }

  function syncLabel() {
    var b = document.getElementById('dayNightToggle');
    if (!b) return;
    var day = isDay();
    b.textContent = day ? '🌙 وضع داكن' : '☀️ وضع فاتح';
    b.setAttribute('aria-label', day ? 'التبديل إلى الوضع الداكن' : 'التبديل إلى الوضع الفاتح');
    b.setAttribute('title', b.getAttribute('aria-label'));
    document.documentElement.style.colorScheme = day ? 'light' : 'dark';
  }

  function save(day) {
    try { localStorage.setItem(KEY, day ? 'day' : 'night'); } catch (e) {}
  }

  function init() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === 'day') document.body.classList.add('day-theme');
    else if (saved === 'night') document.body.classList.remove('day-theme');

    syncLabel();

    var b = document.getElementById('dayNightToggle');
    if (b && !b.__rpBound) {
      b.__rpBound = true;
      b.addEventListener('click', function () {
        setTimeout(function () {
          save(isDay());
          syncLabel();
        }, 0);
      });
    }

    try {
      new MutationObserver(function () {
        save(isDay());
        syncLabel();
      }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
