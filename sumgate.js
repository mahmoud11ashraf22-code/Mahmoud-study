/* MAHMOUD STUDY - summaries login gate (2026-12-29)
   أي صفحة ملخصات لازم يكون فيه جلسة دخول محفوظة على الجهاز. غير كده يروح شاشة الدخول
   ويرجع لنفس الصفحة بعد الدخول عبر ?next= */
(function () {
  function signed() {
    try {
      var s = JSON.parse(localStorage.getItem('ms_sess') || 'null');
      return !!(s && s.a && s.r);
    } catch (e) { return false; }
  }
  if (signed()) return;
  var here = location.pathname + location.search;
  location.replace('/?next=' + encodeURIComponent(here));
})();
