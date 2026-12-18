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
        '<div style="font-weight:800;font-size:13px">' + day + '</div>' + dots + '</div>';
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

  SECTIONS['msx-hw'] = function (d) {
    var list = (d.hw || []).slice().sort(function (a, b) { return String(a.due || '').localeCompare(String(b.due || '')); });
    var open = list.filter(function (h) { return !h.done; });
    var rows = list.length ? list.map(function (h) {
      var late = !h.done && h.due && h.due < dkey();
      return '<div style="padding:10px 0;border-bottom:1px solid rgba(127,127,127,.18)">' +
        '<div class="row" style="align-items:center;gap:8px">' +
        '<div style="flex:1"><b style="text-decoration:' + (h.done ? 'line-through' : 'none') + '">' + esc(h.title) + '</b>' +
        '<div style="font-size:12px;opacity:.75">' + (h.subject ? esc(h.subject) + ' · ' : '') + (h.due ? 'تسليم ' + esc(h.due) : 'من غير تاريخ') + (h.lecture ? ' · من محاضرة: ' + esc(h.lecture) : '') + (late ? ' · متأخر' : '') + '</div></div>' +
        '<button type="button" onclick="MSX.toggleHw(\'' + h.id + '\')" style="border:0 !important;border-radius:10px;padding:6px 10px;font-family:inherit;font-weight:700;cursor:pointer;background:' + (h.done ? '#0b6b48' : 'rgba(127,127,127,.18)') + ' !important;color:' + (h.done ? '#fff' : 'inherit') + ' !important">' + (h.done ? 'خلص ✓' : 'تم') + '</button>' +
        '<button type="button" onclick="MSX.delHw(\'' + h.id + '\')" style="border:0 !important;background:transparent !important;color:inherit !important;font-size:18px;cursor:pointer">×</button></div></div>';
    }).join('') : '<p style="opacity:.8;margin:6px 0 0">لسه مفيش واجبات. ضيف أول واحد تحت.</p>';
    return h1('📝 واجباتي', 'الواجب بتاريخ تسليم، وتقدر تربطه بالمحاضرة اللي جه منها.') +
      card('<div style="font-size:14px;opacity:.85;margin-bottom:6px">مفتوح: <b>' + open.length + '</b> · الكل: <b>' + list.length + '</b></div>' + rows) +
      card('<b>ضيف واجب</b>' +
        '<input id="msxHwT" placeholder="اسم الواجب" style="width:100%;margin:8px 0;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit">' +
        '<input id="msxHwS" placeholder="المادة" style="width:100%;margin:0 0 8px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit">' +
        '<input id="msxHwL" placeholder="من محاضرة (اختياري)" style="width:100%;margin:0 0 8px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit">' +
        '<label style="font-size:13px;opacity:.85">تاريخ التسليم</label>' +
        '<input id="msxHwD" type="date" style="width:100%;margin:6px 0 12px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit">' +
        btn('ضيف', 'MSX.addHw()'));
  };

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
        '<input id="msxWar" placeholder="المعنى بالعربي" style="width:100%;margin:0 0 10px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;box-sizing:border-box;font-family:inherit">' +
        btn('ضيف الكلمة', 'MSX.addWord()')) +
      card('<b>الكلمات</b>' + ws.map(function (w) {
        return '<div class="row" style="align-items:center;padding:7px 0;border-bottom:1px solid rgba(127,127,127,.15)"><b style="flex:1;direction:ltr;text-align:left">' + esc(w.en) + '</b><span style="opacity:.85">' + esc(w.ar) + '</span>' +
          (w.mine ? '<button type="button" onclick="MSX.delWord(\'' + w.id + '\')" style="border:0 !important;background:transparent !important;color:inherit !important;font-size:17px;cursor:pointer;margin-inline-start:8px">×</button>' : '') + '</div>';
      }).join(''));
  };

  /* ---------- actions ---------- */
  var MSX = window.MSX = {};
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
  MSX.addWord = function () {
    var en = ((document.getElementById('msxWen') || {}).value || '').trim();
    var ar = ((document.getElementById('msxWar') || {}).value || '').trim();
    if (!en || !ar) { if (window.toast) { try { toast('اكتب الكلمة والمعنى'); } catch (e) { } } return; }
    var d = db(), ws = wordsOf(d);
    if (d.words === undefined || !d.words || !d.words.length) d.words = ws.slice();
    d.words.push({ id: 'u' + Date.now().toString(36), en: en, ar: ar, mine: 1 });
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

  MSX.go = function (id) { if (typeof window.go === 'function') window.go(id); else location.hash = '#' + id; };

  /* ---------- wiring ---------- */
  var PAGES = [
    ['msx-prayers', '🕌 الصلوات', 'مواقيت الصلاة وتسجيلها'],
    ['msx-wird', '📖 الورد اليومي', 'هدفك اليومي وأذكارك'],
    ['msx-duas', '🤲 أدعية المذاكرة', 'ستة أدعية قصيرة'],
    ['msx-focus', '🎯 وضع التركيز', 'جلسة من غير مشتتات'],
    ['msx-report', '📊 تقريرك الأسبوعي', 'آخر ٧ أيام في شاشة'],
    ['msx-track', '🎓 بياناتك ومسارك', 'مسارك وموادك'],
    ['msx-agenda', '🗓 الأجندة', 'واجباتك في تقويم'],
    ['msx-hw', '📝 واجباتي', 'واجب بتاريخ تسليم ومحاضرة'],
    ['msx-words', '🔤 كلماتي', 'بنك كلماتك واختبار']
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
    if (!more || more.querySelector('.msx-entry')) return;
    var box = document.createElement('div');
    box.className = 'msx-entry';
    box.innerHTML = PAGES.map(function (p) {
      return '<div class="card" onclick="MSX.go(\'' + p[0] + '\')" style="cursor:pointer"><div class="row"><h2>' + p[1] + '</h2><b class="gold">›</b></div><p class="sub" style="margin:2px 0 0">' + p[2] + '</p></div>';
    }).join('');
    var anchor = more.querySelector('.ar-entry');
    if (anchor && anchor.parentNode === more) more.insertBefore(box, anchor);
    else more.appendChild(box);
  }
  function injectStyle() {
    if (document.getElementById('msx-style')) return;
    var st = document.createElement('style');
    st.id = 'msx-style';
    st.textContent =
      'section.page[id^="msx-"]{color:#f3eeff}' +
      'body.day-theme section.page[id^="msx-"]{color:#1f1a14}' +
      'body.dark-theme section.page[id^="msx-"]{color:#f3eeff}' +
      'section.page[id^="msx-"] h1,section.page[id^="msx-"] h2,section.page[id^="msx-"] h3{color:inherit}' +
      'section.page[id^="msx-"] p,section.page[id^="msx-"] .sub{color:inherit}' +
      'section.page[id^="msx-"] .card{color:inherit}';
    (document.head || document.documentElement).appendChild(st);
  }
  function boot() {
    injectStyle();
    ensureSections();
    ensureMore();
    var main = document.querySelector('main') || document.body;
    try {
      var mo = new MutationObserver(function () { ensureMore(); });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) { }
    setInterval(ensureMore, 2500);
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
