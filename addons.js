/* MAHMOUD STUDY - addons (v1)
   Adds: prayer times + check-in, daily wird, study duas, focus mode,
   a weekly report, and the student's track/subject profile.
   Original code. Reads and writes only this browser's localStorage.
   No network calls, no database tables, no changes to existing data. */
(function () {
  'use strict';
  var V = 'addons-v1';
  try { window.__MSX_VER = V; } catch (e) { }

  var CITIES = [
    ['القاهرة', 30.0444, 31.2357], ['الجيزة', 30.0131, 31.2089], ['الإسكندرية', 31.2001, 29.9187],
    ['أسيوط', 27.1809, 31.1837], ['المنيا', 28.1099, 30.7503], ['بني سويف', 29.0661, 31.0994],
    ['الفيوم', 29.3084, 30.8428], ['سوهاج', 26.5591, 31.6957], ['قنا', 26.1551, 32.7160],
    ['الأقصر', 25.6872, 32.6396], ['أسوان', 24.0889, 32.8998], ['طنطا', 30.7885, 31.0019],
    ['المنصورة', 31.0409, 31.3785], ['الزقازيق', 30.5877, 31.5020], ['دمياط', 31.4165, 31.8133],
    ['بورسعيد', 31.2653, 32.3019], ['الإسماعيلية', 30.5965, 32.2715], ['مرسى مطروح', 31.3543, 27.2373]
  ];
  var PRAYERS = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
  var PATHS = {
    'الطب وعلوم الحياة': ['الفيزياء', 'الكيمياء', 'الأحياء', 'الرياضيات'],
    'الهندسة وعلوم الحاسب': ['الرياضيات', 'الفيزياء', 'الكيمياء', 'البرمجة'],
    'إدارة الأعمال': ['المحاسبة', 'الاقتصاد', 'إدارة الأعمال', 'الإحصاء'],
    'الآداب والفنون': ['علم النفس', 'التاريخ', 'الجغرافيا', 'الفلسفة']
  };
  var LANGS = ['الفرنسية', 'الألمانية', 'الإيطالية', 'الإسبانية'];
  var DUAS = [
    ['قبل المذاكرة', 'اللهم انفعني بما علمتني، وعلمني ما ينفعني، وزدني علمًا.'],
    ['عند صعوبة الفهم', 'اللهم لا سهل إلا ما جعلته سهلًا، وأنت تجعل الحزن إذا شئت سهلًا.'],
    ['قبل الامتحان', 'اللهم إني توكلت عليك، وفوضت أمري إليك، لا ملجأ ولا منجى منك إلا إليك.'],
    ['عند النسيان', 'ربنا لا تؤاخذنا إن نسينا أو أخطأنا، ربنا وآتنا من لدنك رحمة وهيئ لنا من أمرنا رشدًا.'],
    ['عند التعب', 'اللهم أعني ولا تعن علي، وانصرني ولا تنصر علي، وامكر لي ولا تمكر علي.'],
    ['بعد المذاكرة', 'اللهم إني أستودعك ما قرأت وما حفظت، فرده إلي عند حاجتي إليه.']
  ];

  function sess() {
    try { var s = JSON.parse(localStorage.getItem('ms_sess') || 'null'); return s || null; } catch (e) { return null; }
  }
  function uid() {
    var s = sess();
    if (!s) return '';
    var u = s.u || {};
    var id = u.id || u.phone || u.email || '';
    if (!id && s.a) {
      try {
        var p = JSON.parse(atob(String(s.a).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        id = p.sub || p.phone || '';
      } catch (e) { }
    }
    return String(id || '');
  }
  function skey() { return 'msx1:' + (uid() || 'anon'); }
  function db() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(skey()) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object') d = {};
    if (!d.prayers) d.prayers = {};
    if (!d.wird) d.wird = {};
    if (!d.focus) d.focus = {};
    if (!d.track) d.track = {};
    if (!d.city) d.city = 'القاهرة';
    if (!d.goalPages) d.goalPages = 4;
    if (!d.hw) d.hw = [];
    if (!d.words) d.words = [];
    if (!d.exams) d.exams = [];
    if (!d.partner) d.partner = {};
    return d;
  }
  function save(d) { try { localStorage.setItem(skey(), JSON.stringify(d)); } catch (e) { } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dkey(dt) { dt = dt || new Date(); return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
  function shift(days) { var d = new Date(); d.setDate(d.getDate() + days); return d; }

  /* ---------- sun / prayer times ---------- */
  function rad(x) { return x * Math.PI / 180; }
  function deg(x) { return x * 180 / Math.PI; }
  function jdOf(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function sunPos(jd) {
    var D = jd - 2451545.0;
    var g = (357.529 + 0.98560028 * D) % 360;
    var q = (280.459 + 0.98564736 * D) % 360;
    var L = (q + 1.915 * Math.sin(rad(g)) + 0.020 * Math.sin(rad(2 * g))) % 360;
    var e = 23.439 - 0.00000036 * D;
    var dec = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L))));
    var ra = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15;
    ra = (ra + 24) % 24;
    var eqt = q / 15 - ra;
    if (eqt > 12) eqt -= 24;
    if (eqt < -12) eqt += 24;
    return { dec: dec, eqt: eqt };
  }
  function egyptTz(dt) {
    // Egypt: UTC+2, plus DST (UTC+3) from the last Friday of April to the last Thursday of October.
    var y = dt.getFullYear();
    function lastDow(year, month, dow) {
      var d = new Date(year, month + 1, 0);
      while (d.getDay() !== dow) d.setDate(d.getDate() - 1);
      return d;
    }
    var start = lastDow(y, 3, 5); start.setHours(0, 0, 0, 0);
    var end = lastDow(y, 9, 4); end.setHours(23, 59, 59, 999);
    return (dt >= start && dt <= end) ? 3 : 2;
  }
  function prayerTimes(lat, lon, dt) {
    dt = dt || new Date();
    var tz = egyptTz(dt);
    var jd = jdOf(dt.getFullYear(), dt.getMonth() + 1, dt.getDate()) - lon / (15 * 24);
    var sp = sunPos(jd), dec = sp.dec;
    var noon = 12 + tz - lon / 15 - sp.eqt;
    function hourAngle(alt) {
      var c = (Math.sin(rad(alt)) - Math.sin(rad(lat)) * Math.sin(rad(dec))) / (Math.cos(rad(lat)) * Math.cos(rad(dec)));
      if (c > 1) c = 1; if (c < -1) c = -1;
      return deg(Math.acos(c)) / 15;
    }
    var asrAlt = deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(lat - dec))))));
    var t = {};
    t.fajr = noon - hourAngle(-18);
    t.dhuhr = noon + 1 / 60;
    t.asr = noon + hourAngle(asrAlt);
    t.maghrib = noon + hourAngle(-0.833);
    t.isha = noon + hourAngle(-17);
    var out = {};
    for (var k in t) {
      var h = Math.floor(t[k]), mi = Math.round((t[k] - h) * 60);
      if (mi === 60) { h += 1; mi = 0; }
      out[k] = pad((h + 24) % 24) + ':' + pad(mi);
    }
    return out;
  }
  function cityOf(name) {
    for (var i = 0; i < CITIES.length; i++) if (CITIES[i][0] === name) return CITIES[i];
    return CITIES[0];
  }

  /* ---------- small ui helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function card(inner) { return '<div class="card" style="margin-bottom:12px">' + inner + '</div>'; }
  function bar(pct) {
    pct = Math.max(0, Math.min(100, pct));
    return '<div style="height:10px;border-radius:99px;background:rgba(127,127,127,.22);overflow:hidden"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#0b6b48,#22c07d)"></div></div>';
  }
  function btn(label, fn, extra) {
    return '<button type="button" onclick="' + fn + '" style="border:0;border-radius:14px;padding:10px 14px;font-family:inherit;font-weight:700;font-size:14px;cursor:pointer;background:#0b6b48 !important;color:#fff !important;border:0 !important;box-shadow:none !important;' + (extra || '') + '">' + label + '</button>';
  }
  function ghost(label, fn) {
    return '<button type="button" onclick="' + fn + '" style="border:1px solid rgba(127,127,127,.4);border-radius:14px;padding:10px 14px;font-family:inherit;font-weight:700;font-size:14px;cursor:pointer;background:transparent !important;color:inherit !important;border:1px solid rgba(127,127,127,.45) !important">' + label + '</button>';
  }
  function h1(t, s) { return '<h1>' + t + '</h1><p class="sub">' + s + '</p>'; }

  /* ---------- pages ---------- */
  var SECTIONS = {};

  SECTIONS['msx-prayers'] = function (d) {
    var city = d.city || 'القاهرة', c = cityOf(city);
    var times = prayerTimes(c[1], c[2], new Date());
    var today = d.prayers[dkey()] || {};
    var done = PRAYERS.filter(function (p) { return today[p[0]]; }).length;
    var nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    var next = null;
    PRAYERS.forEach(function (p) {
      var hm = times[p[0]].split(':'), m = (+hm[0]) * 60 + (+hm[1]);
      if (m >= nowMin && (!next || m < next.m)) next = { name: p[1], t: times[p[0]], m: m };
    });
    var streak = 0;
    for (var i = 0; i < 400; i++) {
      var k = dkey(shift(-i)), row = d.prayers[k] || {};
      var n = PRAYERS.filter(function (p) { return row[p[0]]; }).length;
      if (n === 5) streak++; else if (i > 0) break; else if (n < 5) break;
    }
    var rows = PRAYERS.map(function (p) {
      var on = !!today[p[0]];
      return '<div class="row" style="align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(127,127,127,.18)">' +
        '<div style="flex:1;font-weight:700">' + p[1] + '</div>' +
        '<div style="font-variant-numeric:tabular-nums;opacity:.85">' + times[p[0]] + '</div>' +
        '<button type="button" onclick="MSX.togglePrayer(\'' + p[0] + '\')" style="border:0;border-radius:12px;padding:7px 12px;font-family:inherit;font-weight:700;cursor:pointer;background:' + (on ? '#0b6b48' : 'rgba(127,127,127,.18)') + ' !important;color:' + (on ? '#fff' : 'inherit') + ' !important;border:0 !important">' + (on ? 'صلّيت ✓' : 'تسجيل') + '</button></div>';
    }).join('');
    return h1('🕌 الصلوات', 'مواقيت اليوم وصلواتك. المواقيت محسوبة على الجهاز بتقويم الهيئة المصرية العامة للمساحة (فجر ١٨° وعشاء ١٧°)، والفرق دقيقة أو دقيقتين عن المسجد.') +
      card('<div class="row" style="align-items:center"><div style="flex:1"><b>المدينة</b></div><select onchange="MSX.setCity(this.value)" style="font-family:inherit;padding:8px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit">' +
        CITIES.map(function (x) { return '<option' + (x[0] === city ? ' selected' : '') + '>' + x[0] + '</option>'; }).join('') + '</select></div>') +
      card('<div style="display:flex;justify-content:space-between;align-items:baseline"><b>النهاردة</b><span style="opacity:.8">' + done + ' من 5</span></div>' +
        '<div style="margin:8px 0 12px">' + bar(done / 5 * 100) + '</div>' + rows +
        '<div style="margin-top:12px;opacity:.85;font-size:14px">' + (next ? ('الصلاة الجاية: <b>' + next.name + '</b> الساعة ' + next.t) : 'خلصت صلوات النهاردة 🌙') + '</div>' +
        (streak > 0 ? '<div style="margin-top:6px;font-size:14px">سلسلة أيام كاملة: <b>' + streak + '</b></div>' : '')) +
      card('<b>ليه بتسجّل؟</b><p style="margin:6px 0 0;opacity:.85;line-height:1.9">التسجيل ليك أنت بس، بيتحفظ على جهازك ومحدش تاني بيشوفه، ومش بيتحسب في نقاط المنصة.</p>');
  };

  SECTIONS['msx-wird'] = function (d) {
    var k = dkey(), w = d.wird[k] || { pages: 0, adh: {} };
    var goal = d.goalPages || 4, pct = Math.min(100, (w.pages / goal) * 100);
    var streak = 0;
    for (var i = 0; i < 400; i++) {
      var row = d.wird[dkey(shift(-i))];
      if (row && row.pages > 0) streak++; else if (i > 0) break; else if (!row || !row.pages) break;
    }
    var adh = [['m1', 'أذكار الصباح'], ['m2', 'أذكار المساء'], ['m3', 'سورة الملك قبل النوم']];
    return h1('📖 الورد اليومي', 'صفحتين قرآن في اليوم أرحم من عشرة كل أسبوع. حدّد هدفك وسجّل اللي خلصته.') +
      card('<div class="row" style="align-items:center"><b style="flex:1">هدفك في اليوم</b><select onchange="MSX.setGoal(this.value)" style="font-family:inherit;padding:8px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit">' +
        [1, 2, 3, 4, 5, 6, 7, 8, 10, 15, 20].map(function (n) { return '<option value="' + n + '"' + (n === goal ? ' selected' : '') + '>' + n + ' صفحة</option>'; }).join('') + '</select></div>') +
      card('<div style="display:flex;justify-content:space-between"><b>النهاردة</b><span>' + w.pages + ' / ' + goal + '</span></div><div style="margin:8px 0 14px">' + bar(pct) + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' + btn('+ صفحة', 'MSX.addPage(1)') + ghost('− صفحة', 'MSX.addPage(-1)') + ghost('خلصت الهدف ✓', 'MSX.finishWird()') + '</div>' +
        (streak > 0 ? '<div style="margin-top:10px;font-size:14px">سلسلة الورد: <b>' + streak + '</b> يوم</div>' : '')) +
      card('<b>الأذكار</b>' + adh.map(function (a) {
        var on = !!(w.adh && w.adh[a[0]]);
        return '<div class="row" style="align-items:center;padding:9px 0;border-bottom:1px solid rgba(127,127,127,.18)"><div style="flex:1">' + a[1] + '</div>' +
          '<button type="button" onclick="MSX.toggleAdh(\'' + a[0] + '\')" style="border:0;border-radius:12px;padding:7px 12px;font-family:inherit;font-weight:700;cursor:pointer;background:' + (on ? '#0b6b48' : 'rgba(127,127,127,.18)') + ' !important;color:' + (on ? '#fff' : 'inherit') + ' !important;border:0 !important">' + (on ? 'خلص ✓' : 'تسجيل') + '</button></div>';
      }).join(''));
  };

  SECTIONS['msx-duas'] = function () {
    return h1('🤲 أدعية المذاكرة', 'ستة أدعية قصيرة، واحد لكل حالة بتقابلك وأنت بتذاكر.') +
      DUAS.map(function (x, i) {
        return card('<b>' + x[0] + '</b><p style="margin:8px 0 12px;line-height:2;font-size:17px">' + x[1] + '</p>' + ghost('انسخ الدعاء', 'MSX.copyDua(' + i + ')'));
      }).join('');
  };

  SECTIONS['msx-focus'] = function (d) {
    var k = dkey(), today = d.focus[k] || 0;
    var week = 0;
    for (var i = 0; i < 7; i++) week += (d.focus[dkey(shift(-i))] || 0);
    return h1('🎯 وضع التركيز', 'شاشة فاضية، مؤقت كبير، ومن غير أي حاجة تلهيك. الجلسة بتتسجل على جهازك.') +
      card('<div style="text-align:center;padding:8px 0 4px"><div style="font-size:15px;opacity:.8">اختار مدة الجلسة</div>' +
        '<div style="display:flex;gap:8px;justify-content:center;margin:12px 0">' + [15, 25, 45, 60].map(function (m) { return ghost(m + ' د', 'MSX.startFocus(' + m + ')'); }).join('') + '</div>' +
        '<div style="opacity:.85;font-size:14px">النهاردة: <b>' + today + '</b> دقيقة · آخر ٧ أيام: <b>' + week + '</b> دقيقة</div></div>') +
      card('<b>قبل ما تبدأ</b><p style="margin:6px 0 0;opacity:.85;line-height:1.9">اقفل الإشعارات، سيب الموبايل على وضع الصامت، وحدّد اللي هتخلصه في الجلسة. لو قمت من الجلسة بتتحسب الوقت اللي عدّى بس.</p>');
  };

  SECTIONS['msx-report'] = function (d) {
    var rows = '', tp = 0, tw = 0, tf = 0;
    for (var i = 6; i >= 0; i--) {
      var k = dkey(shift(-i));
      var pr = d.prayers[k] || {}, n = PRAYERS.filter(function (p) { return pr[p[0]]; }).length;
      var wd = (d.wird[k] || {}).pages || 0, fm = d.focus[k] || 0;
      tp += n; tw += wd; tf += fm;
      var dayName = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][shift(-i).getDay()];
      rows += '<div class="row" style="align-items:center;padding:9px 0;border-bottom:1px solid rgba(127,127,127,.18)">' +
        '<div style="flex:1;font-weight:700">' + dayName + '</div>' +
        '<div style="width:96px;text-align:center;font-size:14px">🕌 ' + n + '/5</div>' +
        '<div style="width:84px;text-align:center;font-size:14px">📖 ' + wd + '</div>' +
        '<div style="width:84px;text-align:center;font-size:14px">🎯 ' + fm + 'د</div></div>';
    }
    var t = d.track || {};
    return h1('📊 تقريرك الأسبوعي', 'آخر ٧ أيام: صلواتك، وردك، ودقايق تركيزك.') +
      card('<div style="display:flex;gap:10px;text-align:center">' +
        '<div style="flex:1"><div style="font-size:24px;font-weight:800">' + tp + '</div><div style="font-size:13px;opacity:.8">صلاة</div></div>' +
        '<div style="flex:1"><div style="font-size:24px;font-weight:800">' + tw + '</div><div style="font-size:13px;opacity:.8">صفحة ورد</div></div>' +
        '<div style="flex:1"><div style="font-size:24px;font-weight:800">' + tf + '</div><div style="font-size:13px;opacity:.8">دقيقة تركيز</div></div></div>') +
      card(rows) +
      card('<b>مسارك</b><p style="margin:6px 0 0;opacity:.85;line-height:1.9">' + (t.path ? (esc(t.path) + (t.spec ? ' — ' + esc(t.spec) : '') + (t.lang ? ' · لغة تانية: ' + esc(t.lang) : '') + (t.school ? ' · ' + esc(t.school) : '')) : 'لسه محددتش مسارك.') + '</p><div style="margin-top:10px">' + ghost('عدّل بياناتك', "MSX.go('msx-track')") + '</div>');
  };

  SECTIONS['msx-track'] = function (d) {
    var t = d.track || {};
    var specs = PATHS[t.path] || PATHS['الطب وعلوم الحياة'];
    return h1('🎓 بياناتك ومسارك', 'اختار مسارك في البكالوريا والمواد اللي بتدرسها، عشان المنصة تفكر معاك في اللي يهمك.') +
      card('<label style="font-weight:700;font-size:14px">المسار</label><select onchange="MSX.setTrack(\'path\',this.value)" style="width:100%;font-family:inherit;padding:10px;border-radius:12px;margin:6px 0 14px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit">' +
        Object.keys(PATHS).map(function (p) { return '<option' + (p === t.path ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select>' +
        '<label style="font-weight:700;font-size:14px">المادة التخصصية</label><select onchange="MSX.setTrack(\'spec\',this.value)" style="width:100%;font-family:inherit;padding:10px;border-radius:12px;margin:6px 0 14px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit">' +
        specs.map(function (s) { return '<option' + (s === t.spec ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
        '<label style="font-weight:700;font-size:14px">اللغة الأجنبية التانية</label><select onchange="MSX.setTrack(\'lang\',this.value)" style="width:100%;font-family:inherit;padding:10px;border-radius:12px;margin:6px 0 14px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit">' +
        LANGS.map(function (s) { return '<option' + (s === t.lang ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
        '<label style="font-weight:700;font-size:14px">المدرسة (اختياري)</label><input type="text" value="' + esc(t.school || '') + '" oninput="MSX.setTrack(\'school\',this.value)" placeholder="اسم مدرستك" style="width:100%;font-family:inherit;padding:10px;border-radius:12px;margin:6px 0 4px;box-sizing:border-box;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit">' +
        '<p style="opacity:.75;font-size:13px;margin:10px 0 0">البيانات دي بتتحفظ على جهازك بس، ومش بتتبعت لأي حد.</p>');
  };

  SECTIONS['msx-agenda'] = function (d) {
    var today = dkey();
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth();
    var first = new Date(y, m, 1);
    var startDow = first.getDay();
    var daysInMonth = new Date(y, m + 1, 0).getDate();
    var byDay = {};
    (d.hw || []).forEach(function (h) { if (h.due) { (byDay[h.due] = byDay[h.due] || []).push({ t: 'واجب: ' + h.title, k: 'hw', done: !!h.done }); } });
    var cells = '';
    for (var i = 0; i < startDow; i++) cells += '<div></div>';
    for (var day = 1; day <= daysInMonth; day++) {
      var k = y + '-' + pad(m + 1) + '-' + pad(day);
      var items = byDay[k] || [];
      var isToday = k === today;
      var dots = items.length ? '<div style="font-size:11px;margin-top:4px;line-height:1.6">' + items.slice(0, 2).map(function (x) {
        return '<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:' + (x.done ? '.5' : '1') + '">• ' + esc(x.t.slice(0, 18)) + '</div>';
      }).join('') + '</div>' : '';
      cells += '<div style="border:1px solid rgba(127,127,127,.22);border-radius:10px;padding:6px;min-height:56px;' + (isToday ? 'border-color:#22c07d;border-width:2px' : '') + '">' +
        '<div style="font-weight:800;font-size:13px;color:#f4b942 !important">' + day + '</div>' + dots + '</div>';
    }
    var up = (d.hw || []).filter(function (h) { return !h.done && h.due && h.due >= today; })
      .sort(function (a, b) { return a.due < b.due ? -1 : 1; }).slice(0, 6);
    var upList = up.length ? up.map(function (h) {
      return '<div class="row" style="align-items:center;padding:8px 0;border-bottom:1px solid rgba(127,127,127,.18)">' +
        '<div style="flex:1"><b>' + esc(h.title) + '</b>' + (h.subject ? '<div style="font-size:12px;opacity:.75">' + esc(h.subject) + '</div>' : '') + '</div>' +
        '<div style="font-size:13px;opacity:.85">' + esc(h.due) + '</div></div>';
    }).join('') : '<p style="opacity:.8;margin:6px 0 0">مفيش واجبات مستحقة. ضيف واجب من صفحة «واجباتي».</p>';
    var wd = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    return h1('🗓 الأجندة', 'شهر ' + (m + 1) + ' — واجباتك بمواعيدها في تقويم واحد.') +
      card('<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:11px;opacity:.7;margin-bottom:6px">' +
        wd.map(function (x) { return '<div>' + x.slice(0, 3) + '</div>'; }).join('') + '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px">' + cells + '</div>') +
      card('<b>اللي جاي</b>' + upList) +
      card('<div style="display:flex;gap:8px;flex-wrap:wrap">' + btn('ضيف واجب', "MSX.go('msx-hw')") + ghost('عرض الكل', "MSX.go('msx-hw')") + '</div>');
  };

  var HWST = ['لسه', 'شغال', 'سلّمت'];
  SECTIONS['msx-hw'] = function (d) {
    var list = (d.hw || []).slice().sort(function (a, b) { return String(a.due || '').localeCompare(String(b.due || '')); });
    var st = function (h) { return (h.st === 2 || h.done) ? 2 : (h.st || 0); };
    var open = list.filter(function (h) { return st(h) < 2; });
    var lateN = list.filter(function (h) { return st(h) < 2 && h.due && h.due < dkey(); }).length;
    var inp = 'style="width:100%;margin:0 0 8px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit"';
    var rows = list.length ? list.map(function (h) {
      var s2 = st(h);
      var late = s2 < 2 && h.due && h.due < dkey();
      var bg = s2 === 2 ? '#0b6b48' : (s2 === 1 ? 'rgba(244,185,66,.28)' : 'rgba(127,127,127,.18)');
      return '<div style="padding:10px 0;border-bottom:1px solid rgba(127,127,127,.18)">' +
        '<div class="row" style="align-items:center;gap:8px">' +
        '<div style="flex:1;min-width:0"><b style="text-decoration:' + (s2 === 2 ? 'line-through' : 'none') + '">' + esc(h.title) + '</b>' +
        '<div style="font-size:12px;opacity:.75">' + (h.subject ? esc(h.subject) + ' · ' : '') + (h.teacher ? 'أ. ' + esc(h.teacher) + ' · ' : '') +
        (h.due ? 'تسليم ' + esc(h.due) : 'من غير تاريخ') + (h.lecture ? ' · من محاضرة: ' + esc(h.lecture) : '') + (late ? ' · متأخر' : '') + '</div></div>' +
        '<button type="button" onclick="MSX.cycleHw(\'' + h.id + '\')" style="border:0 !important;border-radius:10px;padding:7px 11px;font-family:inherit;font-weight:800;font-size:13px;cursor:pointer;background:' + bg + ' !important;color:' + (s2 === 2 ? '#fff' : 'inherit') + ' !important">' + HWST[s2] + '</button>' +
        '<button type="button" onclick="MSX.delHw(\'' + h.id + '\')" style="border:0 !important;background:transparent !important;color:inherit !important;font-size:18px;cursor:pointer">×</button></div></div>';
    }).join('') : '<p style="opacity:.8;margin:6px 0 0">لسه مفيش تكليفات. ضيف أول واحد تحت.</p>';
    return h1('📝 تكليفات المدرس', 'التكليف بمواعيده وحالته: لسه، شغال عليه، أو سلّمته.') +
      card('<div style="font-size:14px;opacity:.85;margin-bottom:6px">مفتوح: <b>' + open.length + '</b> · الكل: <b>' + list.length + '</b>' + (lateN ? ' · متأخر: <b>' + lateN + '</b>' : '') + '</div>' + rows) +
      card('<b>ضيف تكليف</b>' +
        '<input id="msxHwT" placeholder="اسم التكليف" ' + inp + '>' +
        '<input id="msxHwS" placeholder="المادة" ' + inp + '>' +
        '<input id="msxHwTe" placeholder="اسم المدرس (اختياري)" ' + inp + '>' +
        '<input id="msxHwL" placeholder="من محاضرة (اختياري)" ' + inp + '>' +
        '<label style="font-size:13px;opacity:.85">تاريخ التسليم</label>' +
        '<input id="msxHwD" type="date" ' + inp + '>' +
        btn('ضيف', 'MSX.addHw()'));
  };

  var WSEARCH = { q: '' };
  function wrows(ws, q) {
    q = String(q || '').trim().toLowerCase();
    var shown = q ? ws.filter(function (w) {
      return String(w.en).toLowerCase().indexOf(q) >= 0 || String(w.ar).indexOf(q) >= 0;
    }) : ws;
    if (!shown.length) return '<p style="opacity:.8;margin:6px 0 0">مفيش كلمة بالبحث ده.</p>';
    return shown.map(function (w) {
      return '<div class="row" style="align-items:flex-start;padding:7px 0;border-bottom:1px solid rgba(127,127,127,.15)"><div style="flex:1;min-width:0"><b style="direction:ltr;display:block;text-align:left">' + esc(w.en) + '</b>' +
        (w.ex ? '<div style="font-size:12px;opacity:.7;direction:ltr;text-align:left">' + esc(w.ex) + '</div>' : '') + '</div><span style="opacity:.85">' + esc(w.ar) + '</span>' +
        (w.mine ? '<button type="button" onclick="MSX.delWord(\'' + w.id + '\')" style="border:0 !important;background:transparent !important;color:inherit !important;font-size:17px;cursor:pointer;margin-inline-start:8px">×</button>' : '') + '</div>';
    }).join('');
  }

  var SEED_WORDS = [
    ['achieve', 'يحقق'], ['approach', 'منهج / يقترب'], ['benefit', 'فائدة'], ['cause', 'سبب'],
    ['compare', 'يقارن'], ['conclude', 'يستنتج'], ['decline', 'ينخفض / يرفض'], ['demonstrate', 'يوضح'],
    ['efficient', 'فعّال'], ['estimate', 'يقدّر'], ['evidence', 'دليل'], ['factor', 'عامل'],
    ['impact', 'أثر'], ['increase', 'يزيد'], ['method', 'طريقة'], ['occur', 'يحدث'],
    ['previous', 'سابق'], ['require', 'يتطلب'], ['significant', 'مهم / دال'], ['tend', 'يميل']
  ];
  function wordsOf(d) {
    var w = (d.words && d.words.length) ? d.words : null;
    if (!w) {
      w = SEED_WORDS.map(function (x, i) { return { id: 'w' + i, en: x[0], ar: x[1], mine: 0 }; });
    }
    return w;
  }
  SECTIONS['msx-words'] = function (d) {
    var ws = wordsOf(d), q = d.quiz || null;
    if (q && q.state === 'run' && q.list && q.list.length) {
      var cur = null;
      for (var i = 0; i < ws.length; i++) if (ws[i].id === q.list[q.i]) { cur = ws[i]; break; }
      if (!cur) { q = null; }
      else {
        var opts = q.opts || [];
        return h1('🎯 اختبار الكلمات', 'سؤال ' + (q.i + 1) + ' من ' + q.list.length + ' — اختار المعنى الصح.') +
          card('<div style="font-size:26px;font-weight:800;text-align:center;margin:6px 0 16px;direction:ltr">' + esc(cur.en) + '</div>' +
            opts.map(function (o, k) {
              return '<button type="button" onclick="MSX.answerWord(' + k + ')" style="display:block;width:100%;text-align:right;margin-bottom:8px;padding:12px;border-radius:12px;border:1px solid rgba(127,127,127,.35) !important;background:transparent !important;color:inherit !important;font-family:inherit;font-size:15px;cursor:pointer">' + esc(o) + '</button>';
            }).join('')) +
          card('<div style="display:flex;gap:8px">' + ghost('إلغاء الاختبار', 'MSX.endQuiz()') + '</div>');
      }
    }
    var mine = ws.filter(function (w) { return w.mine; }).length;
    return h1('🔤 كلماتي', 'بنك كلماتك: ضيف الكلمات اللي بتقابلك، واختبر نفسك فيها اختيار من متعدد.') +
      (d.lastQuiz ? card('<div style="font-size:14px">آخر اختبار: <b>' + d.lastQuiz.score + ' من ' + d.lastQuiz.total + '</b></div>') : '') +
      card('<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b style="flex:1">' + ws.length + ' كلمة</b>' + (mine ? '<span style="font-size:13px;opacity:.8">منهم ' + mine + ' من عندك</span>' : '') + '</div>' +
        '<div style="margin-top:10px">' + btn('ابدأ اختبار 10 كلمات', 'MSX.startQuiz(10)') + '</div>') +
      card('<b>ضيف كلمة</b>' +
        '<input id="msxWen" placeholder="الكلمة بالإنجليزي" style="width:100%;margin:8px 0;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit;direction:ltr">' +
        '<input id="msxWar" placeholder="المعنى بالعربي" style="width:100%;margin:0 0 8px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit">' +
        '<input id="msxWex" placeholder="جملة مثال (اختياري)" style="width:100%;margin:0 0 10px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit">' +
        btn('ضيف الكلمة', 'MSX.addWord()')) +
      card('<b>الكلمات</b>' +
        '<input id="msxWq" value="' + esc(WSEARCH.q) + '" oninput="MSX.setWordSearch(this.value)" placeholder="دوّر على كلمة…" style="width:100%;margin:8px 0;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit">' +
        '<div id="msxWlist">' + wrows(ws, WSEARCH.q) + '</div>');
  };


  function daysLeft(dt) {
    if (!dt) return null;
    var a = new Date(dt + 'T00:00:00'), b = new Date(dkey() + 'T00:00:00');
    if (isNaN(a.getTime())) return null;
    return Math.round((a - b) / 86400000);
  }
  function leftChip(n) {
    if (n === null) return '';
    var txt, bg;
    if (n < 0) { txt = 'فات'; bg = 'rgba(255,107,129,.16)'; }
    else if (n === 0) { txt = 'النهاردة'; bg = 'rgba(244,185,66,.22)'; }
    else if (n === 1) { txt = 'باقي يوم'; bg = 'rgba(244,185,66,.18)'; }
    else { txt = 'باقي ' + n + ' يوم'; bg = 'rgba(108,59,219,.14)'; }
    return '<span style="font-size:12px;font-weight:800;padding:5px 10px;border-radius:99px;background:' + bg + ' !important;white-space:nowrap">' + txt + '</span>';
  }

  SECTIONS['msx-exdate'] = function (d) {
    var list = (d.exams || []).slice().sort(function (a, b) {
      return String(a.date || '9999').localeCompare(String(b.date || '9999'));
    });
    var upcoming = list.filter(function (x) { return (daysLeft(x.date) === null || daysLeft(x.date) >= 0); });
    var next = upcoming[0] || null;
    var head = next ? card(
      '<div style="font-size:13px;opacity:.8;margin-bottom:6px">أقرب امتحان</div>' +
      '<div class="row" style="align-items:center;gap:10px"><div style="flex:1">' +
      '<div style="font-size:20px;font-weight:800">' + esc(next.subject) + '</div>' +
      '<div style="font-size:13px;opacity:.8;margin-top:2px">' + esc(next.date) + (next.time ? ' · ' + esc(next.time) : '') + (next.note ? ' · ' + esc(next.note) : '') + '</div>' +
      '</div>' + leftChip(daysLeft(next.date)) + '</div>') : '';

    var rows = list.length ? list.map(function (x) {
      var n = daysLeft(x.date);
      return '<div class="row" style="align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid rgba(127,127,127,.18)">' +
        '<div style="flex:1;min-width:0"><b>' + esc(x.subject) + '</b>' +
        '<div style="font-size:12px;opacity:.75">' + esc(x.date || 'من غير تاريخ') + (x.time ? ' · ' + esc(x.time) : '') + (x.note ? ' · ' + esc(x.note) : '') + '</div></div>' +
        leftChip(n) +
        '<button type="button" onclick="MSX.delExam(\'' + x.id + '\')" style="border:0 !important;background:transparent !important;color:inherit !important;font-size:18px;cursor:pointer">×</button></div>';
    }).join('') : '<p style="opacity:.8;margin:6px 0 0">لسه مفيش امتحانات مسجلة. ضيف أول امتحان تحت.</p>';

    var inp = 'style="width:100%;margin:0 0 8px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit"';
    return h1('🗓️ أجندة الامتحانات', 'سجّل مواعيد امتحاناتك، والمنصة تحسبلك كام يوم باقي لكل واحد.') +
      head +
      card('<b>امتحاناتك</b><div style="margin-top:6px">' + rows + '</div>') +
      card('<b>ضيف امتحان</b>' +
        '<input id="msxExS" placeholder="المادة (مثال: فيزياء)" ' + inp + '>' +
        '<label style="font-size:13px;opacity:.85">تاريخ الامتحان</label>' +
        '<input id="msxExD" type="date" ' + inp + '>' +
        '<input id="msxExT" placeholder="الساعة (اختياري، مثال: 9:00)" ' + inp + '>' +
        '<input id="msxExN" placeholder="ملاحظة (اختياري، مثال: لجنة 4)" ' + inp + '>' +
        btn('ضيف الامتحان', 'MSX.addExam()'));
  };

  /* ---------- شريك مذاكرة (مزامنة حقيقية) ---------- */
  var P2 = { room: null, code: null, data: null, err: null, busy: false, timer: null, last: '' };
  function p2key() { return 'msx1:' + (uid() || 'anon') + '.p2'; }
  function p2saved() {
    try { return JSON.parse(localStorage.getItem(p2key()) || 'null') || {}; } catch (e) { return {}; }
  }
  function p2save(o) { try { localStorage.setItem(p2key(), JSON.stringify(o || {})); } catch (e) { } }
  function p2init() {
    if (P2.room) return;
    var s = p2saved();
    P2.room = s.room || null;
    P2.code = s.code || null;
  }
  function sbRpc(fn, body) {
    return arenaKey().then(function (k) {
      var tok = arenaToken();
      var h = { apikey: k, 'Content-Type': 'application/json' };
      if (tok) h.Authorization = 'Bearer ' + tok;
      return fetch('https://zxlcseftismsoztaadiw.supabase.co/rest/v1/rpc/' + fn, {
        method: 'POST', headers: h, body: JSON.stringify(body || {})
      }).then(function (r) { return r.text(); }).then(function (t) {
        try { return JSON.parse(t); } catch (e) { return null; }
      });
    }).catch(function () { return null; });
  }
  function p2load(cb) {
    p2init();
    if (!P2.room) { if (cb) cb(); return; }
    sbRpc('msx_state', { p_room: P2.room }).then(function (st) {
      if (st && st.room) { P2.data = st; P2.err = null; }
      else { P2.err = 'gone'; P2.data = null; }
      if (cb) cb();
      p2paint();
    });
  }
  function p2paint() {
    var box = document.getElementById('msxP2live');
    if (!box) return;
    var html = p2liveHtml();
    if (html === P2.last) return;
    P2.last = html;
    box.innerHTML = html;
  }
  function p2Start() {
    p2init();
    p2load();
    if (P2.timer) return;
    P2.timer = setInterval(function () {
      var el = document.getElementById('msx-partner');
      if (!el || !el.classList.contains('active')) { p2Stop(); return; }
      p2load();
    }, 12000);
  }
  function p2Stop() { if (P2.timer) { clearInterval(P2.timer); P2.timer = null; } }

  function p2liveHtml() {
    var d = P2.data;
    if (!d || !d.room) {
      if (P2.err === 'gone') return '<div class="card" style="margin-bottom:12px"><b>الغرفة مش موجودة</b><p class="sub" style="margin:6px 0 10px">يمكن الشريك مسحها. اعمل غرفة جديدة أو ادخل بكود تاني.</p>' + ghost('ابدأ من جديد', 'MSX.p2Forget()') + '</div>';
      return '<div class="card" style="margin-bottom:12px"><p class="sub" style="margin:0">بجيب بيانات الغرفة…</p></div>';
    }
    var me = uid();
    var mem = d.members || [], items = d.items || [], sess = d.sessions || [];
    var now = Date.now();
    var membersHtml = mem.map(function (m) {
      var studying = m.studying_until && new Date(m.studying_until).getTime() > now;
      var mine = m.uid === me;
      return '<div class="row" style="align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid rgba(127,127,127,.16)">' +
        '<div style="flex:1"><b>' + esc(m.name || 'طالب') + (mine ? ' (أنت)' : '') + '</b>' +
        '<div style="font-size:12px;opacity:.75">' + (studying ? '🟢 بذاكر دلوقتي' : '⚪ مش في جلسة') + '</div></div>' +
        (mine ? '' : '<button type="button" onclick="MSX.p2Ping(\'cheer\')" style="border:0 !important;border-radius:12px;padding:8px 12px;font-family:inherit;font-weight:800;cursor:pointer;background:rgba(108,59,219,.14) !important;color:inherit !important">شجّعه 💪</button>') +
        '</div>';
    }).join('') || '<p class="sub" style="margin:6px 0 0">لسه مفيش حد تاني في الغرفة. ابعت الكود لشريكك.</p>';

    var doneN = items.filter(function (x) { return x.done; }).length;
    var itemsHtml = items.length ? items.map(function (x) {
      return '<div class="row" style="align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid rgba(127,127,127,.16)">' +
        '<button type="button" onclick="MSX.p2Toggle(\'' + x.id + '\',' + (x.done ? 'false' : 'true') + ')" style="width:26px;height:26px;border-radius:9px;border:1px solid rgba(127,127,127,.45) !important;background:' + (x.done ? '#0b6b48' : 'transparent') + ' !important;color:#fff !important;font-weight:800;cursor:pointer">' + (x.done ? '✓' : '') + '</button>' +
        '<div style="flex:1;min-width:0;text-decoration:' + (x.done ? 'line-through' : 'none') + '">' + esc(x.text) +
        (x.by_name ? '<div style="font-size:11px;opacity:.65">' + esc(x.by_name) + '</div>' : '') + '</div>' +
        '<button type="button" onclick="MSX.p2Del(\'' + x.id + '\')" style="border:0 !important;background:transparent !important;color:inherit !important;font-size:17px;cursor:pointer">×</button></div>';
    }).join('') : '<p class="sub" style="margin:6px 0 0">مفيش خطوات لسه. ضيف أول خطوة.</p>';

    var weekStart = Date.now() - 7 * 86400000;
    var totals = {};
    sess.forEach(function (x) {
      if (new Date(x.at).getTime() < weekStart) return;
      var k = x.uid || 'x';
      totals[k] = (totals[k] || 0) + (parseInt(x.minutes, 10) || 0);
    });
    var cmp = mem.map(function (m) {
      return '<div class="row" style="align-items:center;padding:7px 0"><div style="flex:1">' + esc(m.name || 'طالب') + (m.uid === me ? ' (أنت)' : '') + '</div><b>' + (totals[m.uid] || 0) + ' د</b></div>';
    }).join('');

    var lastPing = (d.pings || [])[0];
    var pingHtml = (lastPing && (now - new Date(lastPing.at).getTime()) < 600000 && lastPing.from_name !== (mem.filter(function (m) { return m.uid === me; })[0] || {}).name)
      ? '<div class="card" style="margin-bottom:12px;border:1px solid rgba(108,59,219,.35)"><b>' + esc(lastPing.from_name || 'شريكك') + ' بيقولك: ' + (lastPing.kind === 'cheer' ? 'كمّل، إنت قريب 💪' : 'يلا نبدأ 🚀') + '</b></div>'
      : '';

    return pingHtml +
      '<div class="card" style="margin-bottom:12px"><div class="row" style="align-items:center"><b style="flex:1">' + esc((d.room.title || 'غرفة الشريك')) + '</b><span style="font-size:13px;opacity:.8">كود: <b style="direction:ltr;display:inline-block">' + esc(d.room.code) + '</b></span></div>' +
      '<div style="margin-top:8px">' + membersHtml + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">' + btn('بذاكر دلوقتي (٣٠ د)', "MSX.p2Study(30)") + ghost('سيب الغرفة', 'MSX.p2Forget()') + '</div></div>' +
      '<div class="card" style="margin-bottom:12px"><div class="row" style="align-items:center"><b style="flex:1">الخطة المشتركة</b><span style="font-size:13px;opacity:.8">' + doneN + ' من ' + items.length + '</span></div>' +
      '<div style="margin:10px 0 4px">' + bar(items.length ? Math.round(doneN / items.length * 100) : 0) + '</div>' + itemsHtml +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input id="msxP2t" placeholder="خطوة جديدة…" style="flex:1;min-width:170px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;font-family:inherit;box-sizing:border-box">' + btn('ضيف', 'MSX.p2Add()') + '</div></div>' +
      '<div class="card" style="margin-bottom:12px"><b>جلسات آخر ٧ أيام</b>' + (cmp || '<p class="sub" style="margin:6px 0 0">مفيش جلسات لسه.</p>') +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input id="msxP2m" type="number" min="5" step="5" placeholder="دقايق" style="width:110px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;font-family:inherit;box-sizing:border-box">' + btn('سجّل جلسة', 'MSX.p2Log()') + '</div></div>' +
      '<div class="card" style="margin-bottom:12px"><b>تشجيع سريع</b><div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">' + ghost('يلا نبدأ 🚀', "MSX.p2Ping('go')") + ghost('كمّل 💪', "MSX.p2Ping('cheer')") + '</div></div>';
  }

  SECTIONS['msx-partner'] = function (d) {
    p2init();
    var has = !!P2.room;
    var inp = 'style="width:100%;margin:0 0 8px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit"';
    var setup = has ? '' :
      card('<b>اعمل غرفة</b><p class="sub" style="margin:6px 0 10px">هتطلعلك غرفة بكود، تبعت الكود لشريكك ويدخل بيه.</p>' +
        '<input id="msxP2title" placeholder="اسم الغرفة (اختياري، مثال: فيزياء بكرة)" ' + inp + '>' +
        btn('اعمل غرفة', 'MSX.p2Create()')) +
      card('<b>عندك كود؟</b>' +
        '<input id="msxP2code" placeholder="اكتب الكود (٦ حروف)" style="width:100%;margin:8px 0 10px;padding:12px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit;text-align:center;letter-spacing:4px;text-transform:uppercase;direction:ltr" maxlength="6">' +
        btn('ادخل الغرفة', 'MSX.p2Join()'));
    return h1('🤝 شريك مذاكرة', 'خطة واحدة بينك وبين شريكك، بتتزامن بين الجهازين في نفس اللحظة.') + setup +
      '<div id="msxP2live">' + p2liveHtml() + '</div>';
  };

  var P2H = {};
  P2H.p2Create = function () {
    var t = ((document.getElementById('msxP2title') || {}).value || '').trim();
    if (P2.busy) return;
    P2.busy = true;
    sbRpc('msx_new_room', { p_title: t }).then(function (code) {
      P2.busy = false;
      if (!code || typeof code !== 'string') { if (window.toast) { try { toast('مقدرتش أعمل الغرفة، جرّب تاني'); } catch (e) { } } return; }
      P2.code = code; P2.room = null;
      sbRpc('msx_join', { p_code: code }).then(function (rid) {
        if (!rid) { if (window.toast) { try { toast('الغرفة اتعملت بس الدخول فشل'); } catch (e) { } } return; }
        P2.room = rid; P2.data = null; P2.last = '';
        p2save({ room: rid, code: code });
        p2load(function () { MSX.render('msx-partner'); });
      });
    });
  };
  P2H.p2Join = function () {
    var c = ((document.getElementById('msxP2code') || {}).value || '').trim();
    if (!c) { if (window.toast) { try { toast('اكتب الكود'); } catch (e) { } } return; }
    if (P2.busy) return;
    P2.busy = true;
    sbRpc('msx_join', { p_code: c }).then(function (rid) {
      P2.busy = false;
      if (!rid) { if (window.toast) { try { toast('الكود غلط أو الغرفة اتشالت'); } catch (e) { } } return; }
      P2.room = rid; P2.code = c.toUpperCase(); P2.data = null; P2.last = '';
      p2save({ room: rid, code: P2.code });
      p2load(function () { MSX.render('msx-partner'); });
    });
  };
  P2H.p2Forget = function () {
    P2.room = null; P2.code = null; P2.data = null; P2.last = ''; P2.err = null;
    p2save({});
    p2Stop();
    MSX.render('msx-partner');
  };
  P2H.p2Add = function () {
    var v = ((document.getElementById('msxP2t') || {}).value || '').trim();
    if (!v || !P2.room) return;
    var name = '';
    try { name = (P2.data && P2.data.members || []).filter(function (m) { return m.uid === uid(); })[0].name || ''; } catch (e) { }
    sbRpc('msx_add_item', { p_room: P2.room, p_text: v }).then(function () { p2load(); });
  };
  P2H.p2Toggle = function (id, done) {
    if (!P2.room) return;
    sbRpc('msx_toggle_item', { p_id: id, p_done: !!done }).then(function () { p2load(); });
  };
  P2H.p2Del = function (id) {
    if (!P2.room) return;
    sbRpc('msx_del_item', { p_id: id }).then(function () { p2load(); });
  };
  P2H.p2Log = function () {
    var m = parseInt(((document.getElementById('msxP2m') || {}).value || ''), 10);
    if (!m || m < 1 || !P2.room) { if (window.toast) { try { toast('اكتب عدد الدقايق'); } catch (e) { } } return; }
    sbRpc('msx_log_session', { p_room: P2.room, p_minutes: m }).then(function () {
      if (window.toast) { try { toast('اتسجلت ' + m + ' دقيقة'); } catch (e) { } }
      p2load();
    });
  };
  P2H.p2Study = function (min) {
    if (!P2.room) return;
    sbRpc('msx_set_studying', { p_room: P2.room, p_minutes: min }).then(function () {
      if (window.toggleFocus) { try { toggleFocus(); } catch (e) { } }
      p2load();
    });
  };
  P2H.p2Ping = function (kind) {
    if (!P2.room) return;
    sbRpc('msx_ping', { p_room: P2.room, p_kind: kind }).then(function () { p2load(); });
  };

  var ARENA = { exams: null, err: null, loading: false, open: {} };
  function arenaKey() {
    if (window.__msxKey) return Promise.resolve(window.__msxKey);
    return fetch('/polish.js', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
      var m = t.match(/sb_publishable_[A-Za-z0-9_-]+/);
      window.__msxKey = m ? m[0] : null;
      return window.__msxKey;
    }).catch(function () { return null; });
  }
  function arenaToken() {
    try { var s = JSON.parse(localStorage.getItem('ms_sess') || 'null'); return s && s.a ? s.a : null; } catch (e) { return null; }
  }
  function arenaLoad() {
    if (ARENA.loading || ARENA.exams) return;
    ARENA.loading = true;
    arenaKey().then(function (k) {
      if (!k) { ARENA.err = 'no_key'; ARENA.loading = false; MSX.render('msx-arena'); return; }
      var tok = arenaToken();
      var h = { apikey: k };
      if (tok) h.Authorization = 'Bearer ' + tok;
      return fetch('https://zxlcseftismsoztaadiw.supabase.co/rest/v1/docs?select=id,data&coll=eq.publicExams&limit=300', { headers: h })
        .then(function (r) { return r.json(); })
        .then(function (rows) {
          ARENA.exams = (rows || []).map(function (r) { return { id: r.id, title: (r.data || {}).title || 'امتحان', subject: (r.data || {}).subject || '', q: ((r.data || {}).questions || []).length }; })
            .filter(function (x) { return x.title; });
          ARENA.loading = false;
          MSX.render('msx-arena');
        });
    }).catch(function () { ARENA.err = 'net'; ARENA.loading = false; MSX.render('msx-arena'); });
  }
  function arenaDone(d) { return (d.arena && d.arena.done) || {}; }
  function stageOf(i, n) { var s = Math.ceil(n / 3); return Math.min(2, Math.floor(i / s)); }
  var STAGES = [
    ['المرحلة الأولى', 'التأسيس', '#22c07d', 'ابني أساسك: امتحانات قصيرة تفتح لك الطريق.'],
    ['المرحلة الثانية', 'الاحتراف', '#7c5cff', 'ارفع المستوى: امتحانات أطول وأسئلة أعمق.'],
    ['المرحلة الثالثة', 'الأسطورة', '#f4b942', 'التحدي الأخير: كل الامتحانات اللي فاضلة.']
  ];
  SECTIONS['msx-arena'] = function (d) {
    if (!ARENA.exams && !ARENA.loading) { setTimeout(arenaLoad, 0); }
    var done = arenaDone(d);
    var ex = ARENA.exams || [];
    var doneCount = ex.filter(function (x) { return done[x.id]; }).length;
    var pct = ex.length ? Math.round(doneCount / ex.length * 100) : 0;
    var name = '';
    try { var s = JSON.parse(localStorage.getItem('ms_sess') || 'null'); name = (s && s.u && (s.u.user_metadata && s.u.user_metadata.name)) || (JSON.parse(localStorage.getItem('ms_user') || '{}').name) || ''; } catch (e) { }
    var hero = '<div style="position:relative;overflow:hidden;border-radius:22px;padding:22px 18px;margin-bottom:14px;background:radial-gradient(120% 120% at 15% 0%,#2b1a5e 0%,#160d2b 55%,#0b0718 100%);color:#f3eeff;box-shadow:0 18px 40px rgba(20,8,50,.35)">' +
      '<div style="position:absolute;inset-inline-start:-30px;top:-40px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(244,185,66,.35),transparent 70%)"></div>' +
      '<div style="font-size:12px;letter-spacing:.18em;opacity:.8">MAHMOUD STUDY</div>' +
      '<div style="font-size:27px;font-weight:900;margin:6px 0 4px;color:#f4b942 !important">ملحمة الامتحانات</div>' +
      '<div style="font-size:14px;line-height:1.9;color:#e9e2ff !important">' + (name ? esc(name) + '، ' : '') + '3 مراحل، و' + (ex.length || '…') + ' امتحان. كل امتحان تخلصه بيقرّبك من المرحلة اللي بعدها.</div>' +
      '<div style="display:flex;gap:10px;margin-top:16px;align-items:center">' +
        '<div style="flex:1;height:12px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#22c07d,#f4b942)"></div></div>' +
        '<div style="font-weight:800;font-size:13px">' + doneCount + '/' + (ex.length || 0) + '</div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">' +
        '<button type="button" onclick="MSX.arenaStart()" style="border:0 !important;border-radius:14px;padding:12px 18px;font-family:inherit;font-weight:900;background:linear-gradient(90deg,#f4b942,#ffd166) !important;color:#241505 !important;cursor:pointer">ابدأ الملحمة ⚔️</button>' +
        '<button type="button" onclick="MSX.arenaRandom()" style="border:1px solid rgba(255,255,255,.35) !important;border-radius:14px;padding:12px 16px;font-family:inherit;font-weight:800;background:transparent !important;color:#f3eeff !important;cursor:pointer">تحدي سريع 🎲</button>' +
      '</div></div>';
    if (ARENA.err) {
      return h1('⚔️ ملحمة الامتحانات', 'محتاج تكون مسجل دخول عشان الملحمة تحمّل امتحاناتك.') + hero +
        card('<div style="opacity:.85;line-height:1.9">سجّل دخولك وبعدين ارجع للصفحة دي، وهتلاقي المراحل والامتحانات جاهزة.</div>');
    }
    if (!ex.length) {
      return h1('⚔️ ملحمة الامتحانات', 'بنجهّز مراحلك…') + hero + card('<div style="opacity:.85">بيحمّل الامتحانات…</div>');
    }
    var stagesHtml = STAGES.map(function (st, si) {
      var list = ex.filter(function (x, i) { return stageOf(i, ex.length) === si; });
      var dn = list.filter(function (x) { return done[x.id]; }).length;
      var p = list.length ? Math.round(dn / list.length * 100) : 0;
      var opened = ARENA.open[si];
      var rows = (opened ? list : list.slice(0, 4)).map(function (x) {
        var isDone = !!done[x.id];
        return '<div class="row" style="align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid rgba(127,127,127,.16)">' +
          '<div style="flex:1;min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(x.title) + '</b>' +
          '<div style="font-size:12px;opacity:.75">' + esc(x.subject) + (x.q ? ' · ' + x.q + ' سؤال' : '') + (isDone ? ' · خلصته ✓' : '') + '</div></div>' +
          '<button type="button" onclick="MSX.arenaPlay(\'' + x.id + '\')" style="border:0 !important;border-radius:12px;padding:8px 12px;font-family:inherit;font-weight:800;cursor:pointer;background:' + (isDone ? 'rgba(127,127,127,.2)' : '#0b6b48') + ' !important;color:' + (isDone ? 'inherit' : '#fff') + ' !important">' + (isDone ? 'تاني' : 'ابدأ') + '</button></div>';
      }).join('');
      return card('<div style="display:flex;align-items:center;gap:10px">' +
        '<div style="width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-weight:900;color:#0b0718;background:' + st[2] + '">' + (si + 1) + '</div>' +
        '<div style="flex:1"><div style="font-size:12px;opacity:.7">' + st[0] + '</div><b style="font-size:17px">' + st[1] + '</b></div>' +
        '<div style="font-size:12px;opacity:.8">' + dn + '/' + list.length + '</div></div>' +
        '<div style="margin:10px 0 6px;height:8px;border-radius:99px;background:rgba(127,127,127,.22);overflow:hidden"><div style="height:100%;width:' + p + '%;background:' + st[2] + '"></div></div>' +
        '<div style="font-size:13px;opacity:.8;margin-bottom:6px">' + st[3] + '</div>' + rows +
        (list.length > 4 ? '<div style="margin-top:10px"><button type="button" onclick="MSX.arenaToggle(' + si + ')" style="border:0 !important;background:transparent !important;color:inherit !important;font-family:inherit;font-weight:700;cursor:pointer;opacity:.85">' + (opened ? 'أقل' : 'كل امتحانات المرحلة (' + list.length + ')') + '</button></div>' : ''));
    }).join('');
    return h1('⚔️ ملحمة الامتحانات', 'اختار مرحلتك، ابدأ امتحان، وارجع تكمل. اللي تخلصه بيتعلم هنا على جهازك.') + hero + stagesHtml +
      card('<div style="font-size:12px;opacity:.7;line-height:1.9">الملحمة واجهة فوق امتحانات المنصة نفسها. درجاتك ونقاطك بتتسجل في المنصة زي أي امتحان عادي.</div>');
  };

  /* ---------- actions ---------- */
  var MSX = window.MSX = {};
  for (var _pk in P2H) MSX[_pk] = P2H[_pk];
  MSX.ver = V;
  MSX.uid = uid;
  var NOTE = '<p class="msx-note" style="margin:14px 0 0;font-size:12px;line-height:1.9;opacity:.72;text-align:center">' +
    'السجلات دي محفوظة في المتصفح ده على الحساب ده، ومش بتتزامن مع أي جهاز تاني.</p>';
  function paint(el, id) {
    el.innerHTML = SECTIONS[id](db()) + NOTE;
  }
  MSX.render = function (id) {
    var el = document.getElementById(id);
    if (!el || !SECTIONS[id]) return;
    paint(el, id);
    if (id === 'msx-partner') { try { p2Start(); } catch (e) { } } else { try { p2Stop(); } catch (e) { } }
  };
  MSX.__render = function (id, el) { if (SECTIONS[id] && el) paint(el, id); };
  MSX.togglePrayer = function (p) {
    var d = db(), k = dkey(); d.prayers[k] = d.prayers[k] || {};
    if (d.prayers[k][p]) delete d.prayers[k][p]; else d.prayers[k][p] = 1;
    save(d); MSX.render('msx-prayers');
  };
  MSX.setCity = function (c) { var d = db(); d.city = c; save(d); MSX.render('msx-prayers'); };
  MSX.setGoal = function (n) { var d = db(); d.goalPages = Math.max(1, parseInt(n, 10) || 4); save(d); MSX.render('msx-wird'); };
  MSX.addPage = function (n) {
    var d = db(), k = dkey(); d.wird[k] = d.wird[k] || { pages: 0, adh: {} };
    d.wird[k].pages = Math.max(0, (d.wird[k].pages || 0) + n);
    save(d); MSX.render('msx-wird');
  };
  MSX.finishWird = function () {
    var d = db(), k = dkey(); d.wird[k] = d.wird[k] || { pages: 0, adh: {} };
    d.wird[k].pages = Math.max(d.wird[k].pages || 0, d.goalPages || 4);
    save(d); MSX.render('msx-wird');
  };
  MSX.toggleAdh = function (a) {
    var d = db(), k = dkey(); d.wird[k] = d.wird[k] || { pages: 0, adh: {} };
    d.wird[k].adh = d.wird[k].adh || {};
    if (d.wird[k].adh[a]) delete d.wird[k].adh[a]; else d.wird[k].adh[a] = 1;
    save(d); MSX.render('msx-wird');
  };
  MSX.copyDua = function (i) {
    var txt = DUAS[i] ? DUAS[i][1] : '';
    try { navigator.clipboard.writeText(txt); } catch (e) { }
    if (window.toast) { try { toast('اتنسخ الدعاء'); } catch (e) { } }
  };
  MSX.setTrack = function (field, val) {
    var d = db(); d.track = d.track || {}; d.track[field] = val;
    if (field === 'path') { var list = PATHS[val] || []; if (list.length) d.track.spec = list[0]; }
    save(d);
    if (field !== 'school') MSX.render('msx-track');
  };
  MSX.startFocus = function (minutes) {
    var total = minutes * 60, left = total, run = true;
    var ov = document.createElement('div');
    ov.setAttribute('data-msx', 'focus');
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#08120d;color:#eaf6ef;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;font-family:inherit';
    ov.innerHTML = '<div style="font-size:15px;opacity:.75">وضع التركيز</div>' +
      '<div id="msxClock" style="font-size:64px;font-weight:800;font-variant-numeric:tabular-nums">' + pad(minutes) + ':00</div>' +
      '<div style="display:flex;gap:10px"><button id="msxPause" style="border:0;border-radius:14px;padding:12px 18px;font-family:inherit;font-weight:800;background:#22c07d;color:#04200f;cursor:pointer">إيقاف مؤقت</button>' +
      '<button id="msxStop" style="border:1px solid rgba(255,255,255,.35);border-radius:14px;padding:12px 18px;font-family:inherit;font-weight:800;background:transparent;color:#eaf6ef;cursor:pointer">إنهاء</button></div>' +
      '<div style="font-size:13px;opacity:.6">سيب الشاشة دي مفتوحة. الوقت بيتحسب على جهازك.</div>';
    document.body.appendChild(ov);
    var clock = ov.querySelector('#msxClock');
    var t = setInterval(function () {
      if (!run) return;
      left--;
      clock.textContent = pad(Math.floor(left / 60)) + ':' + pad(left % 60);
      if (left <= 0) { clearInterval(t); done(); }
    }, 1000);
    function done() {
      var spent = Math.round((total - left) / 60);
      var d = db(), k = dkey(); d.focus[k] = (d.focus[k] || 0) + spent; save(d);
      ov.remove();
      MSX.render('msx-focus');
      if (window.toast) { try { toast('خلصت ' + spent + ' دقيقة تركيز 🎯'); } catch (e) { } }
    }
    ov.querySelector('#msxPause').addEventListener('click', function () {
      run = !run; this.textContent = run ? 'إيقاف مؤقت' : 'كمّل';
    });
    ov.querySelector('#msxStop').addEventListener('click', function () { clearInterval(t); done(); });
  };
  MSX.times = function (city, dt) { var c = cityOf(city); return prayerTimes(c[1], c[2], dt || new Date()); };
  function nid2() { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  MSX.addHw = function () {
    var t = (document.getElementById('msxHwT') || {}).value || '';
    if (!t.trim()) { if (window.toast) { try { toast('اكتب اسم الواجب'); } catch (e) { } } return; }
    var d = db();
    d.hw = d.hw || [];
    d.hw.push({
      id: nid2(), title: t.trim(),
      subject: ((document.getElementById('msxHwS') || {}).value || '').trim(),
      teacher: ((document.getElementById('msxHwTe') || {}).value || '').trim(),
      lecture: ((document.getElementById('msxHwL') || {}).value || '').trim(),
      due: ((document.getElementById('msxHwD') || {}).value || ''),
      done: 0, at: Date.now()
    });
    save(d); MSX.render('msx-hw');
  };
  MSX.toggleHw = function (id) {
    var d = db(); d.hw = d.hw || [];
    d.hw.forEach(function (h) { if (h.id === id) h.done = h.done ? 0 : 1; });
    save(d); MSX.render('msx-hw');
  };
  MSX.delHw = function (id) {
    var d = db(); d.hw = (d.hw || []).filter(function (h) { return h.id !== id; });
    save(d); MSX.render('msx-hw');
  };
  MSX.cycleHw = function (id) {
    var d = db(); d.hw = d.hw || [];
    d.hw.forEach(function (h) {
      if (h.id !== id) return;
      var cur = (h.st === 2 || h.done) ? 2 : (h.st || 0);
      var nx = (cur + 1) % 3;
      h.st = nx; h.done = nx === 2 ? 1 : 0;
    });
    save(d); MSX.render('msx-hw');
  };
  MSX.setWordSearch = function (q) {
    WSEARCH.q = q || '';
    var el = document.getElementById('msxWlist');
    if (el) el.innerHTML = wrows(wordsOf(db()), WSEARCH.q);
  };
  MSX.addExam = function () {
    var subj = ((document.getElementById('msxExS') || {}).value || '').trim();
    var dt = ((document.getElementById('msxExD') || {}).value || '').trim();
    if (!subj || !dt) { if (window.toast) { try { toast('اكتب المادة والتاريخ'); } catch (e) { } } return; }
    var d = db();
    d.exams = d.exams || [];
    d.exams.push({
      id: nid2(), subject: subj, date: dt,
      time: ((document.getElementById('msxExT') || {}).value || '').trim(),
      note: ((document.getElementById('msxExN') || {}).value || '').trim()
    });
    save(d);
    if (window.toast) { try { toast('اتضاف: ' + subj); } catch (e) { } }
    MSX.render('msx-exdate');
  };
  MSX.delExam = function (id) {
    var d = db(); d.exams = (d.exams || []).filter(function (x) { return x.id !== id; });
    save(d); MSX.render('msx-exdate');
  };
  MSX.setPartner = function () {
    var n = ((document.getElementById('msxPaN') || {}).value || '').trim();
    if (!n) { if (window.toast) { try { toast('اكتب اسم الشريك'); } catch (e) { } } return; }
    var d = db();
    d.partner = d.partner || {};
    d.partner.name = n;
    d.partner.subject = ((document.getElementById('msxPaS') || {}).value || '').trim();
    d.partner.steps = d.partner.steps || [];
    d.partner.sessions = d.partner.sessions || [];
    save(d); MSX.render('msx-partner');
  };
  MSX.clearPartner = function () {
    var d = db();
    d.partner = { steps: (d.partner || {}).steps || [], sessions: (d.partner || {}).sessions || [] };
    save(d); MSX.render('msx-partner');
  };
  MSX.addPStep = function () {
    var v = ((document.getElementById('msxPsT') || {}).value || '').trim();
    if (!v) return;
    var d = db(); d.partner = d.partner || {};
    d.partner.steps = d.partner.steps || [];
    d.partner.steps.push({ t: v, done: 0 });
    save(d); MSX.render('msx-partner');
  };
  MSX.togglePStep = function (i) {
    var d = db(); d.partner = d.partner || {};
    var st = d.partner.steps || [];
    if (st[i]) st[i].done = st[i].done ? 0 : 1;
    save(d); MSX.render('msx-partner');
  };
  MSX.delPStep = function (i) {
    var d = db(); d.partner = d.partner || {};
    d.partner.steps = (d.partner.steps || []).filter(function (x, k) { return k !== i; });
    save(d); MSX.render('msx-partner');
  };
  MSX.addPSession = function () {
    var m = parseInt(((document.getElementById('msxPsm') || {}).value || ''), 10);
    if (!m || m < 1) { if (window.toast) { try { toast('اكتب عدد الدقايق'); } catch (e) { } } return; }
    var d = db(); d.partner = d.partner || {};
    d.partner.sessions = d.partner.sessions || [];
    d.partner.sessions.push({
      date: dkey(), min: m,
      note: ((document.getElementById('msxPsn') || {}).value || '').trim()
    });
    save(d);
    if (window.toast) { try { toast('اتسجلت جلسة ' + m + ' دقيقة'); } catch (e) { } }
    MSX.render('msx-partner');
  };
  MSX.addWord = function () {
    var en = ((document.getElementById('msxWen') || {}).value || '').trim();
    var ar = ((document.getElementById('msxWar') || {}).value || '').trim();
    if (!en || !ar) { if (window.toast) { try { toast('اكتب الكلمة والمعنى'); } catch (e) { } } return; }
    var d = db(), ws = wordsOf(d);
    if (d.words === undefined || !d.words || !d.words.length) d.words = ws.slice();
    var ex = ((document.getElementById('msxWex') || {}).value || '').trim();
    d.words.push({ id: 'u' + Date.now().toString(36), en: en, ar: ar, ex: ex, mine: 1 });
    save(d); MSX.render('msx-words');
  };
  MSX.delWord = function (id) {
    var d = db(); var ws = wordsOf(d);
    d.words = ws.filter(function (w) { return w.id !== id; });
    save(d); MSX.render('msx-words');
  };
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function buildQ(d) {
    var ws = wordsOf(d), q = d.quiz;
    var cur = null;
    for (var i = 0; i < ws.length; i++) if (ws[i].id === q.list[q.i]) { cur = ws[i]; break; }
    if (!cur) return;
    var opts = [cur.ar];
    var pool = shuffle(ws.filter(function (w) { return w.id !== cur.id; }));
    for (var k = 0; k < pool.length && opts.length < 4; k++) if (opts.indexOf(pool[k].ar) < 0) opts.push(pool[k].ar);
    q.opts = shuffle(opts.slice());
    q.correct = cur.ar;
    save(d);
  }
  MSX.startQuiz = function (n) {
    var d = db(), ws = wordsOf(d);
    if (ws.length < 4) { if (window.toast) { try { toast('محتاج 4 كلمات على الأقل'); } catch (e) { } } return; }
    var ids = shuffle(ws.slice()).slice(0, Math.min(n || 10, ws.length)).map(function (w) { return w.id; });
    d.quiz = { state: 'run', list: ids, i: 0, score: 0, opts: [], correct: '' };
    buildQ(d);
    save(d); MSX.render('msx-words');
  };
  MSX.answerWord = function (k) {
    var d = db(), q = d.quiz;
    if (!q || q.state !== 'run') return;
    if (q.opts && q.opts[k] === q.correct) q.score++;
    q.i++;
    if (q.i >= q.list.length) {
      d.lastQuiz = { score: q.score, total: q.list.length, at: Date.now() };
      d.quiz = null;
      save(d);
      if (window.toast) { try { toast('خلصت: ' + d.lastQuiz.score + ' من ' + d.lastQuiz.total); } catch (e) { } }
    } else {
      buildQ(d);
    }
    MSX.render('msx-words');
  };
  MSX.endQuiz = function () { var d = db(); d.quiz = null; save(d); MSX.render('msx-words'); };

  MSX.arenaPlay = function (id) {
    var d = db();
    d.arena = d.arena || { done: {} };
    d.arena.done[id] = 1;
    save(d);
    try {
      if (typeof window.startPlatformExam === 'function') window.startPlatformExam(id);
      else if (typeof window.openExam === 'function') window.openExam(id);
    } catch (e) { }
    setTimeout(function () { MSX.render('msx-arena'); }, 400);
  };
  MSX.arenaToggle = function (si) { ARENA.open[si] = !ARENA.open[si]; MSX.render('msx-arena'); };
  MSX.arenaRandom = function () {
    var ex = ARENA.exams || [];
    if (!ex.length) return;
    var x = ex[Math.floor(Math.random() * ex.length)];
    MSX.arenaPlay(x.id);
  };
  MSX.arenaStart = function () {
    var ex = ARENA.exams || [], d = db(), done = arenaDone(d);
    var next = null;
    for (var i = 0; i < ex.length; i++) { if (!done[ex[i].id]) { next = ex[i]; break; } }
    if (!next) next = ex[0];
    if (next) MSX.arenaPlay(next.id);
  };

  MSX.go = function (id) { if (typeof window.go === 'function') window.go(id); else location.hash = '#' + id; };

  /* ---------- batch 2: elite certificate, achievements, friend duel, level test,
     rescue plan, mistakes bank, daily surprise, shareable profile, Qur'an 90-day plan ---------- */

  var QP = { total: 604, juz: 30, days: 90 };

  function keyOf(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
  function dateOfKey(k) { var p = String(k || '').split('-'); return new Date(+p[0], (+p[1]) - 1, +p[2]); }
  function daysBetween(a, b) { return Math.round((dateOfKey(b) - dateOfKey(a)) / 86400000); }

  function statsOf(d) {
    var s = { pages: 0, minutes: 0, prayerDays: 0, focusDays: 0, hwDone: 0, words: 0, examsDone: 0, mistakes: 0, reviews: 0, streak: 0, best: 0 };
    var ks = Object.keys(d.wird || {});
    for (var i = 0; i < ks.length; i++) s.pages += ((d.wird[ks[i]] || {}).pages || 0);
    var fk = Object.keys(d.focus || {});
    for (var j = 0; j < fk.length; j++) { var m = d.focus[fk[j]] || 0; s.minutes += m; if (m > 0) s.focusDays++; }
    var pk = Object.keys(d.prayers || {});
    for (var p = 0; p < pk.length; p++) {
      var row = d.prayers[pk[p]] || {}, n = 0;
      for (var q = 0; q < PRAYERS.length; q++) if (row[PRAYERS[q][0]]) n++;
      if (n >= 5) s.prayerDays++;
    }
    (d.hw || []).forEach(function (h) { if (h.done || h.st === 2) s.hwDone++; });
    s.words = (d.words || []).length;
    s.examsDone = Object.keys(arenaDone(d)).length;
    s.mistakes = (d.mistakes || []).length;
    (d.mistakes || []).forEach(function (x) { if (x.ok > 0) s.reviews++; });
    var cur = 0;
    for (var k = 0; k < 400; k++) {
      var kk = dkey(shift(-k));
      var act = (((d.wird[kk] || {}).pages) || 0) > 0 || ((d.focus[kk] || 0) > 0);
      if (act) { cur++; if (cur > s.best) s.best = cur; } else if (k > 0) break;
    }
    s.streak = cur;
    return s;
  }

  function scoreOf(d) {
    var s = statsOf(d);
    return Math.round(s.pages * 2 + s.minutes * 1 + s.prayerDays * 3 + s.examsDone * 12 + s.words * 2 + s.hwDone * 3 + s.reviews * 4 + badgeCount(d) * 15);
  }
  function levelOf(score) {
    if (score >= 1500) return { n: 'ماسي', c: '#3fd0f5', i: '💎', need: 0 };
    if (score >= 700) return { n: 'ذهبي', c: '#f4b942', i: '🥇', need: 700 - score };
    if (score >= 300) return { n: 'فضي', c: '#c9d3dd', i: '🥈', need: 700 - score };
    return { n: 'برونزي', c: '#c88a4a', i: '🥉', need: 300 - score };
  }

  var BADGES = [
    { id: 'b1', t: 'أول خطوة', s: 'سجّلت أول صفحة ورد', goal: 1, v: function (d, s) { return s.pages; } },
    { id: 'b2', t: 'سبعة على التوالي', s: '٧ أيام مذاكرة ورا بعض', goal: 7, v: function (d, s) { return s.best; } },
    { id: 'b3', t: 'مئة صفحة', s: '١٠٠ صفحة قرآن', goal: 100, v: function (d, s) { return s.pages; } },
    { id: 'b4', t: 'ختمة كاملة', s: '٦٠٤ صفحة — ختمت المصحف', goal: 604, v: function (d, s) { return s.pages; } },
    { id: 'b5', t: 'ساعة تركيز', s: '٦٠ دقيقة تركيز في يوم واحد', goal: 60, v: function (d, s) { var mx = 0; var k = Object.keys(d.focus || {}); for (var i = 0; i < k.length; i++) if ((d.focus[k[i]] || 0) > mx) mx = d.focus[k[i]]; return mx; } },
    { id: 'b6', t: 'مئة دقيقة تركيز', s: '١٥٠ دقيقة تركيز في المجموع', goal: 150, v: function (d, s) { return s.minutes; } },
    { id: 'b7', t: 'صاحب الصلوات', s: '١٠ أيام صلّيت الخمس كاملين', goal: 10, v: function (d, s) { return s.prayerDays; } },
    { id: 'b8', t: 'بطل الملحمة', s: 'خلصت أول مرحلة في الملحمة', goal: 1, v: function (d, s) { return s.examsDone; } },
    { id: 'b9', t: 'فاتح الغرف', s: 'دخلت غرفة شريك مذاكرة', goal: 1, v: function () { var p = p2saved(); return (p && p.room) ? 1 : 0; } },
    { id: 'b10', t: 'بنك أخطائي', s: '٢٠ خطأ في البنك', goal: 20, v: function (d, s) { return s.mistakes; } },
    { id: 'b11', t: 'مراجع شاطر', s: 'راجعت ١٠ أخطاء صح', goal: 10, v: function (d, s) { return s.reviews; } },
    { id: 'b12', t: 'خمسين كلمة', s: '٥٠ كلمة في بنك الكلمات', goal: 50, v: function (d, s) { return s.words; } },
    { id: 'b13', t: 'منظّم', s: '١٠ واجبات خلصتها', goal: 10, v: function (d, s) { return s.hwDone; } },
    { id: 'b14', t: 'شهر كامل', s: '٣٠ يوم مذاكرة متواصلين', goal: 30, v: function (d, s) { return s.best; } },
    { id: 'b15', t: 'النخبة', s: '٧٠٠ نقطة من مجهودك', goal: 1, v: function (d, s) { return (s.pages * 2 + s.minutes + s.prayerDays * 3 + s.examsDone * 12 + s.words * 2 + s.hwDone * 3 + s.reviews * 4) >= 700 ? 1 : 0; } }
  ];
  function badgeState(d) {
    d.badges = d.badges || {};
    var s = statsOf(d), out = [];
    BADGES.forEach(function (b) {
      var v = 0;
      try { v = Math.max(0, b.v(d, s) || 0); } catch (e) { v = 0; }
      var on = v >= b.goal;
      if (on && !d.badges[b.id]) d.badges[b.id] = Date.now();
      out.push({ b: b, v: v, on: on, at: d.badges[b.id] || 0 });
    });
    return out;
  }
  function badgeCount(d) { return badgeState(d).filter(function (x) { return x.on; }).length; }

  function nameOf(d) {
    var u = (sess() || {}).u || {};
    return (d.track && d.track.name) || u.name || u.displayName || 'طالب';
  }

  /* ---------- Qur'an 90-day plan (overrides the simple wird page) ---------- */
  function qStats(d) {
    d.qplan = d.qplan || {};
    if (!d.qplan.start) d.qplan.start = dkey();
    var start = d.qplan.start;
    var raw = daysBetween(start, dkey()) + 1;
    if (raw < 1) raw = 1;
    var day = Math.min(raw, QP.days);
    var fromPage = Math.floor((day - 1) * QP.total / QP.days) + 1;
    var toPage = Math.floor(day * QP.total / QP.days);
    var juz = Math.min(QP.juz, Math.floor((day - 1) * QP.juz / QP.days) + 1);
    var jFrom = Math.floor((juz - 1) * QP.total / QP.juz) + 1;
    var jTo = Math.floor(juz * QP.total / QP.juz);
    var read = 0;
    for (var i = 0; i < day; i++) {
      var dt = dateOfKey(start); dt.setDate(dt.getDate() + i);
      read += ((d.wird[keyOf(dt)] || {}).pages || 0);
    }
    if (read > QP.total) read = QP.total;
    var expected = Math.floor((day - 1) * QP.total / QP.days);
    var behind = Math.max(0, expected - read);
    var todayBase = toPage - fromPage + 1;
    return {
      start: start, day: day, rawDay: raw, juz: juz, jFrom: jFrom, jTo: jTo,
      fromPage: fromPage, toPage: toPage, todayBase: todayBase,
      read: read, expected: expected, behind: behind,
      todayTarget: todayBase + behind, left: QP.total - read,
      pct: Math.round(read / QP.total * 100), daysLeft: Math.max(0, QP.days - raw),
      finished: read >= QP.total
    };
  }

  SECTIONS['msx-wird'] = function (d) {
    var k = dkey(), w = d.wird[k] || { pages: 0, adh: {} };
    var q = qStats(d);
    var adh = [['m1', 'أذكار الصباح'], ['m2', 'أذكار المساء'], ['m3', 'سورة الملك قبل النوم']];
    var head = card('<div style="display:flex;justify-content:space-between;align-items:baseline"><b>خطة الـ٩٠ يوم</b><span style="font-size:13px;opacity:.8">يوم ' + q.day + ' من ' + QP.days + '</span></div>' +
      '<div style="margin:10px 0 6px;font-size:14px;line-height:2">' +
      'النهاردة: <b>الجزء ' + q.juz + '</b> (صفحة ' + q.jFrom + ' لـ ' + q.jTo + ')<br>' +
      'وردك: <b>' + q.todayTarget + ' صفحة</b>' + (q.behind > 0 ? ' <span style="color:#e0562f">(منهم ' + q.behind + ' متأخرين)</span>' : '') + '<br>' +
      'خلّصت من الخطة: <b>' + q.read + '</b> من ' + QP.total + ' صفحة</div>' +
      '<div style="margin:8px 0 10px">' + bar(q.pct) + '</div>' +
      '<div style="font-size:13px;opacity:.85">فاضل <b>' + q.left + '</b> صفحة و<b>' + q.daysLeft + '</b> يوم — يعني ' + (q.daysLeft ? Math.ceil(q.left / q.daysLeft) : 0) + ' صفحة في اليوم لو مشيت على الخطة.</div>' +
      (q.behind > 0 ? '<div style="margin-top:8px;font-size:13px;background:rgba(224,86,47,.12);border-radius:12px;padding:10px">متأخر ' + q.behind + ' صفحة. خدها على ٣ أيام: ' + Math.ceil(q.behind / 3) + ' صفحة زيادة كل يوم وهتلحق.</div>' : '') +
      '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">' + btn('خلصت ورد النهاردة (' + q.todayTarget + ')', 'MSX.wirdDone(' + q.todayTarget + ')') + ghost('+ صفحة', 'MSX.addPage(1)') + '</div>' +
      '<div style="margin-top:10px;font-size:12.5px;opacity:.7">بدأت الخطة: ' + q.start + ' — تقدر تغيّر البداية من تحت.</div>');
    var settings = card('<div class="row" style="align-items:center;gap:10px"><b style="flex:1">تاريخ بداية الخطة</b>' +
      '<input type="date" value="' + q.start + '" onchange="MSX.setPlanStart(this.value)" style="font-family:inherit;padding:8px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit"></div>' +
      '<div style="margin-top:8px;font-size:12.5px;opacity:.7">الحساب: ٦٠٤ صفحة على ٩٠ يوم = ' + (QP.total / QP.days).toFixed(2) + ' صفحة في اليوم، و٣٠ جزء على ٩٠ يوم = جزء كل ٣ أيام.</div>');
    return h1('📖 الورد اليومي', 'خطة تخليك تخلص المصحف في ٩٠ يوم، والجزء اللي بتقراه النهاردة قدامك.') + head + settings +
      card('<div style="display:flex;justify-content:space-between"><b>النهاردة سجّلت</b><span>' + w.pages + ' صفحة</span></div><div style="margin:8px 0 12px">' + bar(Math.min(100, w.pages / Math.max(1, q.todayTarget) * 100)) + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' + ghost('− صفحة', 'MSX.addPage(-1)') + ghost('صفّر النهاردة', 'MSX.wirdReset()') + '</div>' +
        (statsOf(d).streak > 0 ? '<div style="margin-top:10px;font-size:14px">سلسلة الورد: <b>' + statsOf(d).streak + '</b> يوم</div>' : '')) +
      card('<b>الأذكار</b>' + adh.map(function (a) {
        var on = !!(w.adh && w.adh[a[0]]);
        return '<div class="row" style="align-items:center;padding:9px 0;border-bottom:1px solid rgba(127,127,127,.18)"><div style="flex:1">' + a[1] + '</div>' +
          '<button type="button" onclick="MSX.toggleAdh(\'' + a[0] + '\')" style="border:0;border-radius:12px;padding:7px 12px;font-family:inherit;font-weight:700;cursor:pointer;background:' + (on ? '#0b6b48' : 'rgba(127,127,127,.18)') + ' !important;color:' + (on ? '#fff' : 'inherit') + ' !important;border:0 !important">' + (on ? 'خلص ✓' : 'تسجيل') + '</button></div>';
      }).join(''));
  };

  MSX.setPlanStart = function (v) {
    var d = db();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v || ''))) return;
    d.qplan = d.qplan || {}; d.qplan.start = v;
    save(d); MSX.render('msx-wird');
  };
  MSX.wirdDone = function (n) {
    var d = db(), k = dkey();
    d.wird[k] = d.wird[k] || { pages: 0, adh: {} };
    var q = qStats(d);
    var cur = d.wird[k].pages || 0;
    if (cur < q.todayTarget) d.wird[k].pages = q.todayTarget;
    save(d); MSX.render('msx-wird');
    if (window.toast) { try { toast('تمام، ورد النهاردة خلص 📖'); } catch (e) { } }
  };
  MSX.wirdReset = function () {
    var d = db(), k = dkey();
    d.wird[k] = { pages: 0, adh: (d.wird[k] || {}).adh || {} };
    save(d); MSX.render('msx-wird');
  };

  /* ---------- elite certificate ---------- */
  SECTIONS['msx-cert'] = function (d) {
    var s = statsOf(d), sc = scoreOf(d), lv = levelOf(sc), nm = nameOf(d);
    var next = lv.need > 0 ? ('فاضل <b>' + lv.need + '</b> نقطة على المستوى الأعلى') : 'أنت في أعلى مستوى 🎉';
    return h1('🏅 شهادة النخبة', 'شهادة بتتجدد مع مجهودك: الورد، التركيز، الصلوات، الامتحانات والأوسمة.') +
      card('<div style="text-align:center;padding:16px 10px;border:2px solid ' + lv.c + ';border-radius:20px;background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(0,0,0,.06))">' +
        '<div style="font-size:34px">' + lv.i + '</div>' +
        '<div style="font-size:13px;opacity:.75;margin-top:4px">شهادة النخبة — مستوى ' + lv.n + '</div>' +
        '<div style="font-size:24px;font-weight:900;margin:8px 0">' + esc(nm) + '</div>' +
        '<div style="font-size:14px;opacity:.85">مجموع النقاط: <b>' + sc + '</b></div>' +
        '<div style="font-size:12.5px;opacity:.7;margin-top:6px">' + dkey() + '</div>' +
        '</div>') +
      card('<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:center">' +
        '<div><div style="font-size:20px;font-weight:800">' + s.pages + '</div><div style="font-size:12px;opacity:.75">صفحة قرآن</div></div>' +
        '<div><div style="font-size:20px;font-weight:800">' + s.minutes + '</div><div style="font-size:12px;opacity:.75">دقيقة تركيز</div></div>' +
        '<div><div style="font-size:20px;font-weight:800">' + badgeCount(d) + '/' + BADGES.length + '</div><div style="font-size:12px;opacity:.75">أوسمة</div></div>' +
        '<div><div style="font-size:20px;font-weight:800">' + s.streak + '</div><div style="font-size:12px;opacity:.75">يوم متواصل</div></div>' +
        '</div>') +
      card('<b>اللي جاي</b><p style="margin:6px 0 0;opacity:.85;line-height:1.9">' + next + '</p>' +
        '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">' + btn('شارك شهادتك', 'MSX.shareCert()') + ghost('كل الأوسمة', "MSX.go('msx-badges')") + '</div>');
  };
  MSX.certText = function () {
    var d = db(), s = statsOf(d), sc = scoreOf(d), lv = levelOf(sc);
    return 'شهادة النخبة في MAHMOUD STUDY\n' + nameOf(d) + ' — مستوى ' + lv.n + ' (' + sc + ' نقطة)\n' +
      s.pages + ' صفحة قرآن · ' + s.minutes + ' دقيقة تركيز · ' + badgeCount(d) + ' وسام · ' + s.streak + ' يوم متواصل';
  };
  MSX.shareCert = function () {
    var txt = MSX.certText();
    if (navigator.share) { navigator.share({ title: 'شهادة النخبة', text: txt }).catch(function () { }); return; }
    try { navigator.clipboard.writeText(txt); if (window.toast) toast('اتنسخت الشهادة'); } catch (e) { }
  };

  /* ---------- achievements log ---------- */
  SECTIONS['msx-badges'] = function (d) {
    var list = badgeState(d), on = list.filter(function (x) { return x.on; }).length;
    save(d);
    var rows = list.map(function (x) {
      var pct = Math.min(100, Math.round(x.v / x.b.goal * 100));
      return '<div style="padding:10px 0;border-bottom:1px solid rgba(127,127,127,.18)">' +
        '<div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:14px">' + (x.on ? '🏆 ' : '🔒 ') + x.b.t + '</b><span style="font-size:12px;opacity:.75">' + (x.on ? 'مفتوح' : x.v + '/' + x.b.goal) + '</span></div>' +
        '<div style="font-size:12.5px;opacity:.7;margin:2px 0 6px">' + x.b.s + '</div>' +
        (x.on ? '' : bar(pct)) + '</div>';
    }).join('');
    return h1('🏆 سجل الإنجازات', 'كل وسام ليه شرط واضح، والتقدم بيظهر أول بأول.') +
      card('<div style="display:flex;justify-content:space-between"><b>فتحت ' + on + ' من ' + BADGES.length + '</b><span>' + Math.round(on / BADGES.length * 100) + '%</span></div><div style="margin:8px 0 0">' + bar(on / BADGES.length * 100) + '</div>') +
      card(rows);
  };

  /* ---------- friends duel ---------- */
  function weekOf(d) {
    var min = 0, pages = 0;
    for (var i = 0; i < 7; i++) { min += (d.focus[dkey(shift(-i))] || 0); pages += (((d.wird[dkey(shift(-i))]) || {}).pages || 0); }
    return { min: min, pages: pages };
  }
  SECTIONS['msx-duel'] = function (d) {
    var p = p2saved() || {}, w = weekOf(d);
    var goal = d.duelGoal || 300;
    if (!p.room) {
      return h1('⚔️ تحدي الأصدقاء', 'التحدي بيشتغل جوه غرفة شريك مذاكرة — لأن ده المكان الوحيد اللي بيشوف فيه الطرفين أرقام بعض.') +
        card('<p style="margin:0 0 12px;opacity:.85;line-height:1.9">اعمل غرفة أو ادخل بكود صاحبك، وبعدين ابعتله تحدي الأسبوع من هنا.</p>' + btn('افتح شريك مذاكرة', "MSX.go('msx-partner')"));
    }
    var pct = Math.min(100, Math.round(w.min / Math.max(1, goal) * 100));
    return h1('⚔️ تحدي الأصدقاء', 'تحدي أسبوعي على دقايق المذاكرة — اللي يوصل الأول يكسب.') +
      card('<div style="display:flex;justify-content:space-between"><b>دقايقك آخر ٧ أيام</b><span>' + w.min + ' / ' + goal + '</span></div><div style="margin:8px 0 12px">' + bar(pct) + '</div>' +
        '<div style="font-size:14px;opacity:.85">صفحات الورد: <b>' + w.pages + '</b> · الغرفة: <b>' + esc(p.code || p.room) + '</b></div>' +
        '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">' + btn('ابعت التحدي لشريكك', 'MSX.duelPing()') + ghost('شوف الغرفة', "MSX.go('msx-partner')") + '</div>') +
      card('<b>هدفك الأسبوعي</b>' + [150, 300, 450, 600].map(function (n) {
        return '<button type="button" onclick="MSX.setDuelGoal(' + n + ')" style="margin:8px 6px 0 0;border:1px solid rgba(127,127,127,.4);border-radius:12px;padding:8px 12px;font-family:inherit;font-weight:700;background:' + (n === goal ? '#0b6b48' : 'transparent') + ' !important;color:' + (n === goal ? '#fff' : 'inherit') + ' !important;cursor:pointer">' + n + ' دقيقة</button>';
      }).join(''));
  };
  MSX.setDuelGoal = function (n) { var d = db(); d.duelGoal = n; save(d); MSX.render('msx-duel'); };
  MSX.duelPing = function () {
    var p = p2saved() || {};
    if (!p.room) { MSX.go('msx-partner'); return; }
    var d = db(), w = weekOf(d);
    sbRpc('msx_ping', { p_room: p.room, p_kind: 'duel' }).then(function () {
      if (window.toast) { try { toast('اتبعت التحدي (' + w.min + ' دقيقة)'); } catch (e) { } }
    }).catch(function () {
      if (window.toast) { try { toast('مقدرناش نبعت، جرّب تاني'); } catch (e) { } }
    });
  };

  /* ---------- level test ---------- */
  var LEVEL_Q = [
    { q: '٣/٤ + ١/٢ = كام؟', o: ['٥/٤', '٤/٦', '١', '٤/٥'], a: 0 },
    { q: 'لو ٢س + ٦ = ٢٠، يبقى س = ؟', o: ['٥', '٧', '١٠', '١٤'], a: 1 },
    { q: 'مساحة مستطيل طوله ٨ وعرضه ٥ = ؟', o: ['١٣', '٢٦', '٤٠', '٨٠'], a: 2 },
    { q: '٢٠٪ من ١٥٠ = ؟', o: ['٢٠', '٣٠', '٤٥', '٧٥'], a: 1 },
    { q: 'كمّل المتتابعة: ٣، ٦، ١٢، ٢٤، …', o: ['٣٦', '٤٨', '٣٠', '٤٢'], a: 1 },
    { q: 'متوسط ٤، ٦، ٨، ١٠ = ؟', o: ['٦', '٧', '٨', '٩'], a: 1 },
    { q: '٥! (خمسة فاكتوريل) = ؟', o: ['٢٥', '٦٠', '١٢٠', '٧٢٠'], a: 2 },
    { q: 'جذر ١٤٤ = ؟', o: ['١٠', '١٢', '١٤', '١٦'], a: 1 },
    { q: 'لو س² = ٤٩ وس عدد موجب، س = ؟', o: ['٧', '−٧', '٢٤.٥', '١٤'], a: 0 },
    { q: '١٥ من ٦٠ = كام في المية؟', o: ['١٥٪', '٢٠٪', '٢٥٪', '٤٠٪'], a: 2 }
  ];
  SECTIONS['msx-level'] = function (d) {
    var t = d.levelTest;
    if (!t || !t.on) {
      var res = d.levelResult;
      return h1('🎚️ امتحان تحديد المستوى', '١٠ أسئلة سريعة في الحساب والتفكير — بتحدد مستواك وخطة يومك.') +
        (res ? card('<b>نتيجتك السابقة</b><p style="margin:6px 0 0;opacity:.85;line-height:1.9">' + res.score + ' من ١٠ — مستوى <b>' + res.level + '</b> (' + res.at + ')</p>') : '') +
        card('<div style="line-height:1.9;opacity:.85">١٠ أسئلة · من غير وقت · تقدر تعيده في أي وقت.<br>النتيجة بتظبطلك هدف الورد وجلسات التركيز تلقائيًا.</div><div style="margin-top:12px">' + btn('ابدأ الامتحان', 'MSX.levelStart()') + '</div>');
    }
    var q = LEVEL_Q[t.i];
    if (!q) { return h1('🎚️ امتحان تحديد المستوى', 'خلاص خلصت.') + card(btn('شوف النتيجة', 'MSX.levelFinish()')); }
    return h1('🎚️ امتحان تحديد المستوى', 'سؤال ' + (t.i + 1) + ' من ' + LEVEL_Q.length) +
      card('<div style="font-size:17px;font-weight:800;line-height:1.9;margin-bottom:12px">' + q.q + '</div>' +
        q.o.map(function (o, k) {
          return '<button type="button" onclick="MSX.levelAnswer(' + k + ')" style="display:block;width:100%;text-align:right;margin:8px 0;border:1px solid rgba(127,127,127,.35);border-radius:14px;padding:12px 14px;font-family:inherit;font-weight:700;font-size:15px;background:transparent !important;color:inherit !important;cursor:pointer">' + o + '</button>';
        }).join(''));
  };
  MSX.levelStart = function () { var d = db(); d.levelTest = { on: 1, i: 0, score: 0 }; save(d); MSX.render('msx-level'); };
  MSX.levelAnswer = function (k) {
    var d = db(), t = d.levelTest;
    if (!t || !t.on) return;
    var q = LEVEL_Q[t.i];
    if (q && k === q.a) t.score++;
    t.i++;
    save(d);
    if (t.i >= LEVEL_Q.length) { MSX.levelFinish(); return; }
    MSX.render('msx-level');
  };
  MSX.levelFinish = function () {
    var d = db(), t = d.levelTest || { score: 0 };
    var sc = t.score || 0;
    var lvl = sc <= 3 ? 'مبتدئ' : (sc <= 7 ? 'متوسط' : 'متقدم');
    d.levelResult = { score: sc, level: lvl, at: dkey() };
    d.levelTest = { on: 0, i: 0, score: 0 };
    if (lvl === 'مبتدئ') { d.goalPages = 3; }
    else if (lvl === 'متوسط') { d.goalPages = 5; }
    else { d.goalPages = 7; }
    save(d); MSX.render('msx-level');
    if (window.toast) { try { toast('مستواك: ' + lvl); } catch (e) { } }
  };

  /* ---------- rescue plan for those behind ---------- */
  SECTIONS['msx-rescue'] = function (d) {
    var items = [];
    (d.exams || []).forEach(function (x) {
      var dl = daysBetween(dkey(), x.date);
      if (dl >= 0) items.push({ t: 'امتحان ' + x.subject, dl: dl, kind: 'امتحان' });
    });
    (d.hw || []).forEach(function (h) {
      if (h.done || h.st === 2) return;
      var dl = h.due ? daysBetween(dkey(), h.due) : 7;
      items.push({ t: h.title, dl: dl, kind: dl < 0 ? 'متأخر' : 'واجب' });
    });
    items.sort(function (a, b) { return a.dl - b.dl; });
    var late = items.filter(function (x) { return x.dl < 0; });
    var soon = items.filter(function (x) { return x.dl >= 0; });
    var span = soon.length ? soon[soon.length - 1].dl : 0;
    var perDay = soon.length ? Math.max(1, Math.ceil(soon.length / Math.max(1, span || 1))) : 0;
    var todayList = soon.slice(0, perDay);
    var rows = items.slice(0, 12).map(function (x) {
      var col = x.dl < 0 ? '#e0562f' : (x.dl <= 2 ? '#e0a02f' : 'inherit');
      return '<div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid rgba(127,127,127,.18)"><div style="flex:1;font-weight:700;font-size:14px">' + esc(x.t) + '</div><div style="font-size:13px;color:' + col + '">' + (x.dl < 0 ? ('متأخر ' + Math.abs(x.dl) + ' يوم') : ('باقي ' + x.dl + ' يوم')) + '</div></div>';
    }).join('');
    if (!items.length) {
      return h1('🛟 خطة الإنقاذ', 'مفيش حاجة متأخرة عليك.') +
        card('<p style="margin:0 0 12px;opacity:.85;line-height:1.9">ضيف امتحاناتك وواجباتك وأنا أقسّمها عليك يوم بيوم.</p>' + btn('ضيف امتحان', "MSX.go('msx-exdate')") + ' ' + ghost('ضيف واجب', "MSX.go('msx-hw')"));
    }
    return h1('🛟 خطة الإنقاذ', 'لو الدنيا بقت وراك، دي أسرع طريقة تلحق: اللي فاضل مقسوم على الأيام.') +
      card('<div style="display:flex;justify-content:space-between;text-align:center;gap:10px">' +
        '<div style="flex:1"><div style="font-size:22px;font-weight:800">' + items.length + '</div><div style="font-size:12px;opacity:.75">حاجة فاضلة</div></div>' +
        '<div style="flex:1"><div style="font-size:22px;font-weight:800;color:#e0562f">' + late.length + '</div><div style="font-size:12px;opacity:.75">متأخرة</div></div>' +
        '<div style="flex:1"><div style="font-size:22px;font-weight:800">' + perDay + '</div><div style="font-size:12px;opacity:.75">في اليوم</div></div>' +
        '</div>') +
      card('<b>ابدأ باللي دلوقتي</b>' + (todayList.length ? todayList.map(function (x) {
        return '<div style="padding:8px 0;border-bottom:1px solid rgba(127,127,127,.18)">• ' + esc(x.t) + ' <span style="opacity:.7;font-size:12.5px">(' + (x.dl === 0 ? 'النهاردة' : 'باقي ' + x.dl + ' يوم') + ')</span></div>';
      }).join('') : '<p style="margin:6px 0 0;opacity:.8">كل حاجة في ميعادها 👌</p>')) +
      card('<b>كل اللي فاضل</b>' + rows) +
      card('<div style="font-size:13px;opacity:.85;line-height:1.9">قاعدة الإنقاذ: ابدأ بالأقرب والأصعب، وكل حاجة تخلصها علّم عليها. لو حسّيت إنك مش هتلحق، اختار حاجة واحدة وشيل الباقي بدل ما تسيب كله.</div>');
  };

  /* ---------- mistakes bank ---------- */
  var BOXES = [1, 3, 7, 14, 30];
  SECTIONS['msx-mistakes'] = function (d) {
    d.mistakes = d.mistakes || [];
    var now = Date.now();
    var due = d.mistakes.filter(function (x) { return !x.next || x.next <= now; });
    var rows = d.mistakes.slice().sort(function (a, b) { return (a.next || 0) - (b.next || 0); }).map(function (x) {
      var dd = x.next ? Math.ceil((x.next - now) / 86400000) : 0;
      return '<div style="padding:10px 0;border-bottom:1px solid rgba(127,127,127,.18)">' +
        '<div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:14px;flex:1">' + esc(x.q) + '</b>' +
        '<button type="button" onclick="MSX.delMistake(\'' + x.id + '\')" style="border:0;background:transparent !important;color:#e0562f !important;font-family:inherit;cursor:pointer;font-size:13px">حذف</button></div>' +
        (x.why ? '<div style="font-size:12.5px;opacity:.75;margin-top:3px">' + esc(x.why) + '</div>' : '') +
        '<div style="font-size:12px;opacity:.7;margin-top:4px">' + (x.sub ? esc(x.sub) + ' · ' : '') + 'مراجعة ' + (x.box || 0) + ' · ' + (dd <= 0 ? 'مستنية تراجعها' : ('بعد ' + dd + ' يوم')) + '</div></div>';
    }).join('');
    return h1('🧾 بنك الأخطاء', 'كل غلطة بتتسجل هنا وبترجعلك في ميعادها لحد ما تثبت.') +
      card('<div style="display:flex;justify-content:space-between"><b>مستني مراجعة: ' + due.length + '</b><span style="opacity:.8;font-size:13px">الكل: ' + d.mistakes.length + '</span></div>' +
        (due.length ? '<div style="margin-top:10px">' + btn('راجع اللي مستني (' + due.length + ')', 'MSX.reviewNext()') + '</div>' : '<div style="margin-top:8px;font-size:13px;opacity:.8">مفيش حاجة مستنية 👌</div>')) +
      (d.review ? card('<b>مراجعة</b><div style="font-size:15px;font-weight:800;margin:8px 0 12px;line-height:1.9">' + esc(((d.mistakes || []).filter(function (x) { return x.id === d.review.id; })[0] || {}).q || '') + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' + btn('عرفتها ✓', 'MSX.reviewResult(true)') + ghost('لسه غلط', 'MSX.reviewResult(false)') + '</div>') : '') +
      card('<b>ضيف غلطة</b>' +
        '<input id="msxMq" placeholder="السؤال أو الغلطة" style="width:100%;font-family:inherit;padding:10px;border-radius:12px;margin:8px 0;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit">' +
        '<input id="msxMs" placeholder="المادة (اختياري)" style="width:100%;font-family:inherit;padding:10px;border-radius:12px;margin:0 0 8px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit">' +
        '<input id="msxMw" placeholder="غلطت ليه؟ (اختياري)" style="width:100%;font-family:inherit;padding:10px;border-radius:12px;margin:0 0 10px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit">' +
        btn('ضيف للبنك', 'MSX.addMistake()')) +
      (d.mistakes.length ? card('<b>البنك</b>' + rows) : '');
  };
  MSX.addMistake = function () {
    var q = ((document.getElementById('msxMq') || {}).value || '').trim();
    if (!q) { if (window.toast) { try { toast('اكتب الغلطة الأول'); } catch (e) { } } return; }
    var d = db();
    d.mistakes = d.mistakes || [];
    d.mistakes.push({
      id: nid2(), q: q,
      sub: ((document.getElementById('msxMs') || {}).value || '').trim(),
      why: ((document.getElementById('msxMw') || {}).value || '').trim(),
      box: 0, ok: 0, at: Date.now(), next: Date.now() + BOXES[0] * 86400000
    });
    save(d); MSX.render('msx-mistakes');
    if (window.toast) { try { toast('اتضافت للبنك'); } catch (e) { } }
  };
  MSX.delMistake = function (id) {
    var d = db(); d.mistakes = (d.mistakes || []).filter(function (x) { return x.id !== id; });
    save(d); MSX.render('msx-mistakes');
  };
  MSX.reviewNext = function () {
    var d = db(), now = Date.now();
    d.mistakes = d.mistakes || [];
    var nx = d.mistakes.filter(function (x) { return !x.next || x.next <= now; })[0];
    if (!nx) return;
    d.review = { id: nx.id, at: now };
    save(d);
    MSX.render('msx-mistakes');
    if (window.toast) { try { toast('راجع: ' + nx.q); } catch (e) { } }
  };
  MSX.reviewResult = function (ok) {
    var d = db(), r = d.review;
    if (!r) return;
    d.mistakes = d.mistakes || [];
    d.mistakes.forEach(function (x) {
      if (x.id !== r.id) return;
      if (ok) { x.box = Math.min(BOXES.length, (x.box || 0) + 1); x.ok = (x.ok || 0) + 1; }
      else { x.box = 0; }
      x.next = Date.now() + BOXES[Math.min(BOXES.length - 1, x.box || 0)] * 86400000;
    });
    d.review = null;
    save(d); MSX.render('msx-mistakes');
  };

  /* ---------- daily surprise ---------- */
  var TIPS = [
    'ذاكر ٢٥ دقيقة وبعدها ٥ دقايق راحة — المخ بيحفظ أحسن على جرعات.',
    'اكتب اللي فهمته بكلامك من غير ما تبص. اللي مش هتعرف تكتبه، ده اللي محتاج مراجعة.',
    'ابدأ بأصعب مادة وأنت فايق، وسيب السهل لآخر اليوم.',
    'راجع امبارح ١٠ دقايق قبل ما تبدأ النهاردة — المراجعة القصيرة بتثبت أكتر من القراءة الطويلة.',
    'حل امتحان قديم قبل ما تحس إنك جاهز. الامتحان نفسه أقوى مراجعة.',
    'قسم المادة الكبيرة لأجزاء صغيرة وعلّم على كل جزء تخلصه — الشوفان بيقلل الإحباط.',
    'نام ٧ ساعات. اللي بيسهر بيخسر أكتر مما بياخد.',
    'سيب الموبايل في أوضة تانية وقت التركيز. مش هتحتاج قوة إرادة لو مش قدامك.'
  ];
  SECTIONS['msx-surprise'] = function (d) {
    var k = dkey();
    d.surprise = d.surprise || {};
    if (d.surprise.day !== k) {
      var seed = 0;
      for (var i = 0; i < k.length; i++) seed = (seed * 31 + k.charCodeAt(i)) % 100000;
      d.surprise = { day: k, tip: TIPS[seed % TIPS.length], n: seed };
      save(d);
    }
    var s = d.surprise, w = weekOf(d);
    return h1('🎁 مفاجأة اليوم', 'حاجة صغيرة كل يوم — نصيحة، تحدٍّ سريع، أو بونص.' ) +
      card('<div style="font-size:15px;line-height:2;font-weight:700">' + esc(s.tip) + '</div>') +
      card('<b>تحدي النهاردة</b><p style="margin:6px 0 0;line-height:1.9;opacity:.88">خلّص ٣ جلسات تركيز النهاردة (٧٥ دقيقة). عملت لحد دلوقتي: <b>' + (d.focus[k] || 0) + '</b> دقيقة.</p>' +
        '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">' + btn('ابدأ جلسة ٢٥ د', 'MSX.startFocus(25)') + ghost('وضع التركيز', "MSX.go('msx-focus')") + '</div>') +
      card('<b>أرقامك الأسبوع ده</b><p style="margin:6px 0 0;line-height:1.9;opacity:.88">' + w.min + ' دقيقة تركيز · ' + w.pages + ' صفحة ورد · ' + statsOf(d).streak + ' يوم متواصل</p>');
  };

  /* ---------- shareable profile ---------- */
  function encProfile(o) {
    var b = btoa(unescape(encodeURIComponent(JSON.stringify(o))));
    return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decProfile(t) {
    try {
      var b = String(t).replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      return JSON.parse(decodeURIComponent(escape(atob(b))));
    } catch (e) { return null; }
  }
  function profileOf(d) {
    var s = statsOf(d), sc = scoreOf(d), lv = levelOf(sc);
    return {
      n: nameOf(d), lv: lv.n, sc: sc, p: s.pages, m: s.minutes,
      b: badgeCount(d), st: s.streak, d: dkey(), v: 1
    };
  }
  function profileUrl(d) {
    var base = location.origin + location.pathname;
    return base + '#msxp=' + encProfile(profileOf(d));
  }
  SECTIONS['msx-share'] = function (d) {
    var p = profileOf(d), url = profileUrl(d);
    return h1('🔗 ملف إنجازاتي', 'لينك واحد يفتح صفحة بسيطة فيها مستواك وأرقامك — تقدر تبعته لأي حد.') +
      card('<div style="text-align:center"><div style="font-size:28px">' + levelOf(p.sc).i + '</div>' +
        '<div style="font-size:20px;font-weight:900;margin:6px 0">' + esc(p.n) + '</div>' +
        '<div style="font-size:14px;opacity:.85">مستوى ' + p.lv + ' · ' + p.sc + ' نقطة</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:14px;text-align:center">' +
        '<div><div style="font-size:18px;font-weight:800">' + p.p + '</div><div style="font-size:11.5px;opacity:.75">صفحة</div></div>' +
        '<div><div style="font-size:18px;font-weight:800">' + p.m + '</div><div style="font-size:11.5px;opacity:.75">دقيقة</div></div>' +
        '<div><div style="font-size:18px;font-weight:800">' + p.b + '</div><div style="font-size:11.5px;opacity:.75">وسام</div></div>' +
        '</div></div>') +
      card('<b>اللينك</b><div style="direction:ltr;font-size:11.5px;word-break:break-all;opacity:.8;margin:8px 0;line-height:1.7">' + esc(url) + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' + btn('انسخ اللينك', 'MSX.copyProfile()') + ghost('شوف شكله', 'MSX.previewProfile()') + '</div>' +
        '<div style="margin-top:10px;font-size:12.5px;opacity:.7">اللينك بيحتوي على أرقامك بس (اسم، مستوى، صفحات، دقايق، أوسمة) — مفيش رقم موبايل ولا إيميل ولا أي بيانات تانية.</div>');
  };
  MSX.copyProfile = function () {
    var d = db(), url = profileUrl(d);
    try { navigator.clipboard.writeText(url); if (window.toast) toast('اتنسخ اللينك'); }
    catch (e) { if (window.toast) toast('مقدرناش ننسخ، اختار اللينك بإيدك'); }
  };
  MSX.previewProfile = function () { location.hash = '#msxp=' + encProfile(profileOf(db())); };
  function showPublicProfile() {
    var m = String(location.hash || '').match(/msxp=([^&]+)/);
    var ov = document.getElementById('msxPubOv');
    if (!m) { if (ov) ov.remove(); return; }
    if (ov) return;
    var p = decProfile(m[1]);
    if (!p || !p.n) return;
    var lv = levelOf(p.sc || 0);
    ov = document.createElement('div');
    ov.id = 'msxPubOv';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(8,10,14,.72);display:flex;align-items:center;justify-content:center;padding:18px;font-family:inherit';
    ov.innerHTML = '<div style="background:#141821;color:#f2f4f8;border-radius:22px;max-width:420px;width:100%;padding:22px;border:2px solid ' + lv.c + '">' +
      '<div style="text-align:center"><div style="font-size:30px">' + lv.i + '</div>' +
      '<div style="font-size:12px;opacity:.7;margin-top:4px">ملف إنجازات — MAHMOUD STUDY</div>' +
      '<div style="font-size:22px;font-weight:900;margin:8px 0">' + esc(p.n) + '</div>' +
      '<div style="font-size:14px;opacity:.85">مستوى ' + esc(p.lv) + ' · ' + (p.sc || 0) + ' نقطة</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:16px 0 6px">' +
      '<div><div style="font-size:18px;font-weight:800">' + (p.p || 0) + '</div><div style="font-size:11px;opacity:.7">صفحة</div></div>' +
      '<div><div style="font-size:18px;font-weight:800">' + (p.m || 0) + '</div><div style="font-size:11px;opacity:.7">دقيقة</div></div>' +
      '<div><div style="font-size:18px;font-weight:800">' + (p.b || 0) + '</div><div style="font-size:11px;opacity:.7">وسام</div></div>' +
      '</div><div style="font-size:11.5px;opacity:.6">آخر تحديث: ' + esc(p.d || '') + '</div>' +
      '<button type="button" onclick="location.hash=\'\';document.getElementById(\'msxPubOv\').remove()" style="margin-top:16px;width:100%;border:1px solid rgba(255,255,255,.25);border-radius:14px;padding:12px;font-family:inherit;font-weight:800;background:transparent;color:#f2f4f8;cursor:pointer">اقفل</button>' +
      '</div></div>';
    document.body.appendChild(ov);
  }
  setInterval(function () { try { showPublicProfile(); } catch (e) { } }, 1500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showPublicProfile);
  else setTimeout(showPublicProfile, 400);

  /* ---------- phone-only note: never show email wording to students ---------- */
  function phoneNote() {
    var els = document.querySelectorAll('.gate-note');
    for (var i = 0; i < els.length; i++) {
      var t = els[i].textContent || '';
      if (t.indexOf('\u0628\u0631\u064a\u062f') >= 0) {
        els[i].textContent = '\u0627\u0644\u062f\u062e\u0648\u0644 \u0628\u0631\u0642\u0645 \u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644 \u0648\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0628\u0633 \u2014 \u0645\u0646 \u063a\u064a\u0631 \u0631\u0633\u0627\u0626\u0644 SMS. \u0627\u0633\u062a\u062e\u062f\u0645 \u0646\u0641\u0633 \u0627\u0644\u0631\u0642\u0645 \u0648\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0641\u064a \u0643\u0644 \u0645\u0631\u0629.';
      }
    }
  }
  setInterval(function () { try { phoneNote(); } catch (e) { } }, 2000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', phoneNote);
  else setTimeout(phoneNote, 300);

  /* ---------- wiring ---------- */
  var PAGES = [
    ['msx-prayers', '🕌 الصلوات', 'مواقيت الصلاة وتسجيلها'],
    ['msx-wird', '📖 الورد اليومي', 'هدفك اليومي وأذكارك'],
    ['msx-duas', '🤲 أدعية المذاكرة', 'ستة أدعية قصيرة'],
    ['msx-focus', '🎯 وضع التركيز', 'جلسة من غير مشتتات'],
    ['msx-report', '📊 تقريرك الأسبوعي', 'آخر ٧ أيام في شاشة'],
    ['msx-track', '🎓 بياناتك ومسارك', 'مسارك وموادك'],
    ['msx-agenda', '🗓 الأجندة', 'واجباتك في تقويم'],
    ['msx-exdate', '🗓️ أجندة الامتحانات', 'مواعيد امتحاناتك والعدّاد'],
    ['msx-hw', '📝 تكليفات المدرس', 'تكليف بتاريخ تسليم وحالة'],
    ['msx-partner', '🤝 شريك مذاكرة', 'خطة مشتركة وسجل جلسات'],
    ['msx-words', '🔤 كلماتي', 'بنك كلماتك واختبار'],
    ['msx-arena', '⚔️ ملحمة الامتحانات', '3 مراحل وتحدي'],
    ['msx-cert', '🏅 شهادة النخبة', 'مستواك وشهادتك'],
    ['msx-badges', '🏆 سجل الإنجازات', 'الأوسمة اللي فتحتها'],
    ['msx-duel', '⚔️ تحدي الأصدقاء', 'سباق أسبوعي مع شريكك'],
    ['msx-level', '🎚️ امتحان تحديد المستوى', '١٠ أسئلة تحدد مستواك'],
    ['msx-rescue', '🛟 خطة الإنقاذ', 'اللي فاضل مقسوم على الأيام'],
    ['msx-mistakes', '🧾 بنك الأخطاء', 'أخطاءك بترجعلك في ميعادها'],
    ['msx-surprise', '🎁 مفاجأة اليوم', 'حاجة جديدة كل يوم'],
    ['msx-share', '🔗 ملف إنجازاتي', 'لينك تشاركه مع أي حد']
  ];
  function ensureSections() {
    var main = document.querySelector('main') || document.body;
    PAGES.forEach(function (p) {
      if (document.getElementById(p[0])) return;
      var s = document.createElement('section');
      s.className = 'page';
      s.id = p[0];
      main.appendChild(s);
    });
  }
  function ensureMore() {
    var more = document.getElementById('more');
    if (!more) return;
    if (more.querySelector('.msx-card')) return;
    var anchor = more.querySelector('.ar-entry');
    PAGES.forEach(function (p) {
      var d = document.createElement('div');
      d.className = 'card ar-entry msx-card';
      d.style.cursor = 'pointer';
      d.innerHTML = '<div class="row"><h2>' + p[1] + '</h2><b class="gold">\u203a</b></div>' +
        '<p class="sub" style="margin:2px 0 0">' + p[2] + '</p>';
      d.onclick = function () { MSX.go(p[0]); };
      if (anchor && anchor.parentNode === more) more.insertBefore(d, anchor);
      else more.appendChild(d);
    });
  }
  function injectStyle() {
    if (document.getElementById('msx-style')) return;
    var st = document.createElement('style');
    st.id = 'msx-style';
    st.textContent =
      'section.page[id^="msx-"]{color:var(--white,#1f1a14)}' +
      'section.page[id^="msx-"] h1,section.page[id^="msx-"] h2,section.page[id^="msx-"] h3,section.page[id^="msx-"] b,section.page[id^="msx-"] .card{color:var(--white,#1f1a14)}' +
      'section.page[id^="msx-"] p,section.page[id^="msx-"] .sub,section.page[id^="msx-"] .msx-note{color:var(--muted,#5b5b5b)}';
    (document.head || document.documentElement).appendChild(st);
  }
  function ensureStrips() {
    [['home', 'ادخل الملحمة'], ['exams', 'شوف المراحل']].forEach(function (t) {
      var sec = document.getElementById(t[0]);
      if (!sec) return;
      var host = sec;
      if (t[0] === 'home') host = document.getElementById('msBento') || sec;
      var have = sec.querySelector('.msx-strip');
      if (have) {
        if (have.classList.contains('pm-x')) have.classList.remove('pm-x');
        if (t[0] === 'home' && have.parentNode !== host) host.insertBefore(have, host.firstChild);
        return;
      }
      var d = document.createElement('div');
      d.className = 'msx-strip';
      d.style.cssText = 'margin:10px 0 14px;border-radius:18px;padding:14px 16px;cursor:pointer;color:#f3eeff;' +
        'background:radial-gradient(120% 140% at 10% 0%,#3a2472 0%,#1d1140 55%,#120a26 100%);' +
        'box-shadow:0 12px 26px rgba(24,10,60,.28);display:flex;align-items:center;gap:12px';
      d.innerHTML = '<div style="font-size:26px">\u2694\ufe0f</div>' +
        '<div style="flex:1;min-width:0"><div style="font-weight:900;font-size:16px;color:#f4b942 !important">\u0645\u0644\u062d\u0645\u0629 \u0627\u0644\u0627\u0645\u062a\u062d\u0627\u0646\u0627\u062a</div>' +
        '<div style="font-size:12.5px;margin-top:2px;color:#e9e2ff !important">3 \u0645\u0631\u0627\u062d\u0644 \u0648\u062a\u062d\u062f\u064a \u0648\u0627\u062d\u062f \u2014 \u0627\u0628\u062f\u0623 \u0645\u0646 \u0645\u0631\u062d\u0644\u062a\u0643</div></div>' +
        '<div style="font-size:13px;font-weight:800;background:#f4b942 !important;color:#241505 !important;border-radius:12px;padding:8px 12px;white-space:nowrap">' + t[1] + '</div>';
      d.onclick = function () { MSX.go('msx-arena'); };
      if (t[0] === 'home') { host.insertBefore(d, host.firstChild); return; }
      var h = sec.querySelector('h1');
      if (h && h.parentNode === sec && h.nextSibling) sec.insertBefore(d, h.nextSibling);
      else sec.insertBefore(d, sec.firstChild);
    });
  }

  function setDesign() {
    try {
      if (document.documentElement.getAttribute('data-ds') !== 'b') document.documentElement.setAttribute('data-ds', 'b');
    } catch (e) { }
  }

  function boot() {
    injectStyle();
    setDesign();
    ensureSections();
    ensureMore();
    var main = document.querySelector('main') || document.body;
    try {
      var mo = new MutationObserver(function () { ensureMore(); });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) { }
    setInterval(function(){ setDesign(); ensureMore(); ensureStrips(); }, 2500);
    // re-render one of our pages when the app shows it
    var _go = window.go;
    if (typeof _go === 'function' && !_go.__msx) {
      var wrapped = function (id) {
        var r = _go.apply(this, arguments);
        if (id && id.indexOf('msx-') === 0) { ensureSections(); MSX.render(id); }
        return r;
      };
      wrapped.__msx = true;
      window.go = wrapped;
    }
    document.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== document) {
        if (t.classList && t.classList.contains('page') && t.id.indexOf('msx-') === 0) return;
        t = t.parentNode;
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
