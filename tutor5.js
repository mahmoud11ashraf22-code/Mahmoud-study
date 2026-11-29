/* المدرّس الذكي 5: شاشة افتتاحية جديدة (جاهزيتك + أولويتك + اسأل بصوتك + اختصارات). مجاني، على الجهاز، صفر Firestore */
(function () {
  'use strict';
  var BUILD = 1;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(x) { x = Number(x); return isFinite(x) ? x : 0; }
  function DB() { try { return loadDB() || {}; } catch (e) { return {}; } }
  function AR() { try { var a = arenaGet(); return (a && a.st) || {}; } catch (e) { return {}; } }

  var css = '' +
    '#tutor>h1,#tutor>.sub,#t3big,#t4big{display:none!important}' +
    '#t5{margin:0 0 14px;direction:rtl}' +
    '.t5-hero{position:relative;overflow:hidden;border-radius:24px;padding:18px 16px 16px;color:#fff;background:linear-gradient(135deg,#6a5cff 0%,#4a42e0 55%,#2f3aa8 110%);box-shadow:0 14px 34px rgba(60,50,200,.38)}' +
    '.t5-hero:before,.t5-hero:after{content:"";position:absolute;border-radius:50%;pointer-events:none}' +
    '.t5-hero:before{width:190px;height:190px;left:-60px;top:-70px;background:radial-gradient(circle,rgba(255,176,32,.35),transparent 65%);animation:t5f 7s ease-in-out infinite}' +
    '.t5-hero:after{width:160px;height:160px;right:-40px;bottom:-60px;background:radial-gradient(circle,rgba(255,255,255,.18),transparent 65%);animation:t5f 9s ease-in-out infinite reverse}' +
    '@keyframes t5f{0%,100%{transform:translate(0,0)}50%{transform:translate(14px,10px)}}' +
    '@keyframes t5in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
    '@keyframes t5p{0%{box-shadow:0 0 0 0 rgba(255,176,32,.55)}100%{box-shadow:0 0 0 16px rgba(255,176,32,0)}}' +
    '.t5-top{position:relative;z-index:1;display:flex;align-items:center;gap:12px}' +
    '.t5-av{width:54px;height:54px;border-radius:18px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font-size:30px;flex:none;animation:t5p 2.4s infinite;border:1px solid rgba(255,255,255,.3)}' +
    '.t5-hi{flex:1;min-width:0}.t5-hi b{display:block;font-size:19px;font-weight:800;line-height:1.3}' +
    '.t5-hi small{display:block;font-size:12.5px;opacity:.9;margin-top:3px;line-height:1.5}' +
    '.t5-ring{position:relative;width:78px;height:78px;flex:none}' +
    '.t5-ring svg{width:78px;height:78px;transform:rotate(-90deg)}' +
    '.t5-ring .bg{stroke:rgba(255,255,255,.22)}.t5-ring .fg{stroke:#ffc857;stroke-linecap:round;transition:stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)}' +
    '.t5-ring div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}' +
    '.t5-ring div b{font-size:21px;font-weight:800}.t5-ring div i{font-style:normal;font-size:9.5px;opacity:.9;margin-top:3px}' +
    '.t5-stats{position:relative;z-index:1;display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:14px}' +
    '.t5-st{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.2);border-radius:14px;padding:8px 4px;text-align:center;backdrop-filter:blur(4px)}' +
    '.t5-st b{display:block;font-size:17px;font-weight:800}.t5-st span{display:block;font-size:10.5px;opacity:.88;margin-top:2px}' +
    '.t5-card{margin-top:12px;border-radius:20px;padding:14px;background:var(--v-card,#15183a);border:1px solid var(--v-line,#2e3470);animation:t5in .5s both}' +
    '.t5-pri{display:flex;gap:12px;align-items:center;border-color:#ffb020;background:linear-gradient(135deg,rgba(255,176,32,.14),rgba(91,75,255,.12)),var(--v-card,#15183a)}' +
    '.t5-pri .ic{font-size:30px;flex:none}.t5-pri div{flex:1;min-width:0}.t5-pri small{color:#ffc857;font-weight:800;font-size:11px;letter-spacing:.3px}' +
    '.t5-pri b{display:block;color:var(--v-text,#f3f2ff);font-size:15px;line-height:1.5;margin-top:2px}' +
    '.t5-go{border:0;border-radius:13px;padding:11px 14px;font:inherit;font-weight:800;font-size:13px;color:#fff;background:linear-gradient(135deg,#6a5cff,#3a49ba);cursor:pointer;flex:none;box-shadow:0 6px 16px rgba(91,75,255,.4)}' +
    '.t5-ask{display:flex;gap:8px;align-items:center;background:var(--v-card2,#1c2050);border:1.5px solid var(--v-line,#2e3470);border-radius:18px;padding:6px 6px 6px 8px;transition:.2s}' +
    '.t5-ask:focus-within{border-color:#6a5cff;box-shadow:0 0 0 4px rgba(106,92,255,.2)}' +
    '.t5-ask input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:var(--v-text,#f3f2ff);font:inherit;font-size:14.5px;padding:10px 8px}' +
    '.t5-ask input::placeholder{color:var(--v-mut,#aeb4dc)}' +
    '.t5-ask button{border:0;border-radius:13px;width:42px;height:42px;font-size:18px;cursor:pointer;flex:none;color:#fff;background:linear-gradient(135deg,#6a5cff,#3a49ba)}' +
    '.t5-ask button.mic{background:rgba(255,255,255,.08)}.t5-ask button.mic.on{background:#ff6b81;animation:t5p 1s infinite}' +
    '.t5-chips{display:flex;gap:7px;overflow-x:auto;margin-top:10px;padding-bottom:4px;scrollbar-width:none}.t5-chips::-webkit-scrollbar{display:none}' +
    '.t5-chips button{flex:none;border:1px solid var(--v-line,#2e3470);background:rgba(106,92,255,.12);color:var(--v-text,#f3f2ff);border-radius:999px;padding:7px 13px;font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap}' +
    '.t5-chips button:active{transform:scale(.96)}' +
    '.t5-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:9px;margin-top:12px}' +
    '.t5-tile{border:1px solid var(--v-line,#2e3470);border-radius:18px;padding:13px 12px;background:var(--v-card,#15183a);color:var(--v-text,#f3f2ff);text-align:right;font:inherit;cursor:pointer;display:flex;gap:10px;align-items:center;animation:t5in .5s both;transition:.15s}' +
    '.t5-tile:active{transform:scale(.97)}.t5-tile:hover{border-color:#6a5cff}' +
    '.t5-tile .e{width:40px;height:40px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:21px;flex:none}' +
    '.t5-tile b{display:block;font-size:13.5px;font-weight:800}.t5-tile small{display:block;font-size:11px;color:var(--v-mut,#aeb4dc);margin-top:2px;line-height:1.4}' +
    '.t5-tip{margin-top:12px;font-size:12.5px;line-height:1.7;color:var(--v-mut,#aeb4dc);text-align:center;padding:2px 10px}' +
    '.t5-tip b{color:#ffc857}';

  var TILES = [
    ['🧠', 'أذاكر إيه؟', 'خطة سريعة من بياناتك', 'ask', 'أذاكر إيه؟', '#6a5cff'],
    ['🎯', 'كويز ذكي', '5 أسئلة على مقاسك', 'ask', 'كويز ذكي', '#ffb020'],
    ['📅', 'جدول مذاكرة', 'يتعمل في دقيقة', 'ask', 'اعملي جدول مذاكرة', '#2ee6a6'],
    ['🔁', 'راجع أخطائي', 'مراجعة متباعدة', 'ask', 'راجع أخطائي في الكويز', '#ff6b81'],
    ['⏱️', 'جلسة تركيز', 'بومودورو 25 دقيقة', 'go', 'focus', '#55d9ff'],
    ['📚', 'التراكم', 'خلّص المتأخر', 'go', 'backlog', '#9a72ff'],
    ['📝', 'امتحان', 'اختبر نفسك دلوقتي', 'go', 'exams', '#ff9f43'],
    ['📈', 'مستواي', 'نقاطك ومستواك', 'ask', 'مستواي ايه', '#35e0a1']
  ];
  var SUGG = ['أذاكر إيه النهاردة؟', 'اختبرني في الفيزياء', 'اختبرني في الإنجليزي', 'عندي كام يوم للامتحان؟', 'اعملي جدول مذاكرة', 'إزاي أركز أكتر؟', 'نصيحة قبل الامتحان', 'قولي نقاطي'];
  var TIPS = ['<b>نصيحة اليوم:</b> ذاكر 25 دقيقة وارتاح 5. المخ بيركّز أكتر بالدفعات القصيرة.', '<b>نصيحة اليوم:</b> راجع أخطاءك قبل ما تنام. اللي بتراجعه آخر اليوم بيثبت أسرع.', '<b>نصيحة اليوم:</b> ابدأ بأصعب مادة وانت لسه صاحي ومركّز.', '<b>نصيحة اليوم:</b> اشرح الدرس بصوت عالي كأنك بتدّيه لزميلك. لو عرفت تشرحه يبقى فهمته.', '<b>نصيحة اليوم:</b> ثبّت مواعيدك: نفس الوقت كل يوم بيخلّي المذاكرة عادة مش مجهود.', '<b>نصيحة اليوم:</b> الامتحانات الكتير أحسن من القراءة الكتير. حل واتصحح.'];
  var LINES = ['خلّينا نخلّي النهاردة يوم يتحسب.', 'خطوة صغيرة النهاردة أحسن من خطة كبيرة بكرة.', 'أنا معاك، قولي عايز إيه وأنا أظبطه.', 'كل نقطة بتجمعها بتقرّبك من هدفك.', 'ركّز على الأهم الأول وخلّي الباقي يمشي.'];

  function daysTo(d) { if (!d) return null; var t = new Date(d + 'T00:00:00'); if (isNaN(t)) return null; return Math.ceil((t - new Date()) / 86400000); }
  function snap() {
    var d = DB(), a = AR(), s = {};
    s.name = (d.profile && d.profile.name) || '';
    s.points = num(a.points); s.streak = num(a.streak); s.exams = num(a.exams);
    s.subjects = d.subjects || [];
    var left = 0, topSub = null, topW = -1;
    s.subjects.forEach(function (x) { var l = Math.max(0, num(x.backlog) - num(x.backlogDone)); left += l; var w = l * (1 + num(x.difficulty) * 0.3); if (l > 0 && w > topW) { topW = w; topSub = x.name; } });
    s.backlogLeft = Math.max(left, Math.max(0, num(d.backlogTotal) - num(d.backlogDone))); s.topSub = topSub;
    s.backlogTotal = num(d.backlogTotal) || s.subjects.reduce(function (t, x) { return t + num(x.backlog); }, 0);
    s.backlogDone = Math.max(0, s.backlogTotal - s.backlogLeft);
    var tasks = d.tasks || []; s.openTasks = tasks.filter(function (t) { return !t.done; }).length; s.doneTasks = tasks.length - s.openTasks;
    var mist = 0; try { if (Array.isArray(d.mistakes)) mist += d.mistakes.length; (d.localSubmissions || []).forEach(function (m) { var w = m.wrong || m.mistakes || m.wrongs; if (Array.isArray(w)) mist += w.length; }); } catch (e) { }
    s.mist = mist;
    s.days = daysTo(d.profile && d.profile.examDate);
    s.focus = d.focus ? num(d.focus.minutes) : 0;
    s.todayItems = []; try { var ti = todayPlanItems(); if (Array.isArray(ti)) s.todayItems = ti; } catch (e) { }
    return s;
  }
  function readiness(s) {
    var p = 0;
    p += Math.min(s.streak, 7) / 7 * 20;
    p += Math.min(s.exams, 8) / 8 * 25;
    p += (s.backlogTotal > 0 ? s.backlogDone / s.backlogTotal : 0) * 25;
    p += Math.min(s.focus, 300) / 300 * 15;
    p += (s.openTasks + s.doneTasks > 0 ? s.doneTasks / (s.openTasks + s.doneTasks) : 0) * 15;
    return Math.round(Math.max(0, Math.min(100, p)));
  }
  function level(p) { return p >= 80 ? 'جاهز تماماً 🔥' : p >= 55 ? 'ماشي تمام 💪' : p >= 25 ? 'بتبدأ تمسك' : 'لسه في البداية'; }
  function priority(s) {
    if (s.days === null && !s.name) return { i: '⚙️', t: 'ابدأ بالأساس: حط اسمك وتاريخ امتحانك عشان أظبطلك الخطة.', b: 'الإعدادات', go: 'settings' };
    if (s.days === null) return { i: '📆', t: 'حط تاريخ امتحانك وأنا أحسبلك كل يوم لحد الامتحان.', b: 'الإعدادات', go: 'settings' };
    if (s.exams === 0) return { i: '📝', t: 'لسه ما حليتش امتحان. حل أول واحد وأنا أعرفلك مستواك.', b: 'ابدأ', go: 'exams' };
    if (s.mist >= 3) return { i: '🔁', t: 'عندك ' + s.mist + ' سؤال غلط. مراجعتهم النهاردة أسرع طريق للدرجة.', b: 'راجع', ask: 'راجع أخطائي في الكويز' };
    if (s.todayItems.length) { var f = s.todayItems[0]; return { i: '🎯', t: 'مهمتك دلوقتي: ' + (f.name || f.title || f) + (f.duration ? ' (' + f.duration + ' د)' : ''), b: 'جدول اليوم', ask: 'مهامي النهاردة' }; }
    if (s.topSub) return { i: '📚', t: 'أكتر مادة متراكمة عليك: ' + s.topSub + '. خد منها جلسة قصيرة.', b: 'جلسة تركيز', go: 'focus' };
    if (s.openTasks) return { i: '✅', t: 'عندك ' + s.openTasks + ' مهمة مفتوحة. خلّص أسهل واحدة الأول.', b: 'المهام', go: 'planner' };
    return { i: '🎯', t: 'كل حاجة ماشية. اختبر نفسك بكويز سريع تثبّت اللي ذاكرته.', b: 'كويز', ask: 'كويز ذكي' };
  }
  function greet() { var h = new Date().getHours(); return h < 5 ? 'سهران؟ 🌙' : h < 12 ? 'صباح الخير ☀️' : h < 17 ? 'نهارك سعيد 👋' : h < 21 ? 'مساء الخير 🌇' : 'مساء النور 🌙'; }
  function dayIdx() { return Math.floor(Date.now() / 86400000); }

  function ask(q) {
    var inp = $('t2inp'), btn = $('t2send');
    if (!inp || !btn) { try { if (typeof tutor2Ask === 'function') tutor2Ask(q); } catch (e) { } return; }
    inp.value = q; btn.click();
    var c = $('t2'); if (c && c.scrollIntoView) setTimeout(function () { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  }
  function doGo(p) { try { go(p); } catch (e) { } }

  var sig = '', pri = null;
  function render() {
    var host = $('t5'); if (!host) return;
    var s = snap(), p = readiness(s);
    var nm = s.name ? s.name.split(' ')[0] : '';
    var sg = [s.name, s.points, s.streak, s.exams, s.mist, s.days, s.openTasks, s.backlogLeft, s.focus, s.todayItems.length].join('|');
    if (sg === sig && host.firstChild) return; sig = sg;
    var C = 2 * Math.PI * 33, off = C * (1 - p / 100);
    pri = priority(s);
    var days = s.days === null ? '—' : (s.days < 0 ? 'خلص' : s.days);
    host.innerHTML =
      '<div class="t5-hero"><div class="t5-top"><div class="t5-av">🧑‍🏫</div><div class="t5-hi"><b>' + greet() + (nm ? ' يا ' + esc(nm) : ' يا بطل') + '</b><small>' + LINES[dayIdx() % LINES.length] + '</small></div>' +
      '<div class="t5-ring"><svg viewBox="0 0 78 78"><circle class="bg" cx="39" cy="39" r="33" fill="none" stroke-width="7"/><circle class="fg" cx="39" cy="39" r="33" fill="none" stroke-width="7" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + C.toFixed(1) + '" data-off="' + off.toFixed(1) + '"/></svg><div><b>' + p + '%</b><i>جاهزيتك</i></div></div></div>' +
      '<div class="t5-stats"><div class="t5-st"><b>🔥 ' + s.streak + '</b><span>أيام متواصلة</span></div><div class="t5-st"><b>⭐ ' + s.points + '</b><span>نقطة</span></div><div class="t5-st"><b>📅 ' + days + '</b><span>يوم للامتحان</span></div><div class="t5-st"><b>⚠️ ' + s.mist + '</b><span>أسئلة للمراجعة</span></div></div>' +
      '<div style="position:relative;z-index:1;margin-top:10px;font-size:12px;opacity:.92;text-align:center">مستواك: <b>' + level(p) + '</b></div></div>' +
      '<div class="t5-card t5-pri"><div class="ic">' + pri.i + '</div><div><small>الأولوية دلوقتي</small><b>' + esc(pri.t) + '</b></div><button class="t5-go" id="t5pri">' + esc(pri.b) + '</button></div>' +
      '<div class="t5-card"><div class="t5-ask"><button class="mic" id="t5mic" title="اتكلم">🎤</button><input id="t5q" placeholder="' + esc(SUGG[dayIdx() % SUGG.length]) + '" autocomplete="off"><button id="t5send" title="إرسال">➤</button></div>' +
      '<div class="t5-chips">' + SUGG.map(function (x) { return '<button data-ask="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div></div>' +
      '<div class="t5-grid">' + TILES.map(function (t, i) { return '<button class="t5-tile" style="animation-delay:' + (i * 50) + 'ms" data-k="' + t[3] + '" data-v="' + esc(t[4]) + '"><span class="e" style="background:' + t[5] + '26;border:1px solid ' + t[5] + '66">' + t[0] + '</span><span><b>' + t[1] + '</b><small>' + t[2] + '</small></span></button>'; }).join('') + '</div>' +
      '<div class="t5-tip">' + TIPS[dayIdx() % TIPS.length] + '</div>';
    setTimeout(function () { var fg = host.querySelector('.fg'); if (fg) fg.style.strokeDashoffset = fg.getAttribute('data-off'); }, 80);
  }

  var rec = null;
  function mic() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, b = $('t5mic');
    if (!SR) { alert('الميكروفون مش مدعوم في المتصفح ده. اكتب سؤالك.'); return; }
    if (rec) { try { rec.stop(); } catch (e) { } return; }
    rec = new SR(); rec.lang = 'ar-EG'; rec.interimResults = false; rec.maxAlternatives = 1;
    if (b) b.classList.add('on');
    rec.onresult = function (e) { var t = e.results[0][0].transcript; var i = $('t5q'); if (i) i.value = t; if (t) { ask(t); if (i) i.value = ''; } };
    rec.onend = rec.onerror = function () { rec = null; var m = $('t5mic'); if (m) m.classList.remove('on'); };
    try { rec.start(); } catch (e) { rec = null; if (b) b.classList.remove('on'); }
  }

  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest || !t.closest('#t5')) return;
    var b;
    if ((b = t.closest('#t5pri'))) { if (pri && pri.go) doGo(pri.go); else if (pri && pri.ask) ask(pri.ask); return; }
    if ((b = t.closest('#t5send'))) { var i = $('t5q'); var q = i ? i.value.trim() : ''; if (q) { ask(q); i.value = ''; } return; }
    if ((b = t.closest('#t5mic'))) { mic(); return; }
    if ((b = t.closest('[data-ask]'))) { ask(b.getAttribute('data-ask')); return; }
    if ((b = t.closest('.t5-tile'))) { var k = b.getAttribute('data-k'), v = b.getAttribute('data-v'); if (k === 'go') doGo(v); else ask(v); return; }
  });
  document.addEventListener('keydown', function (e) {
    if (e.target && e.target.id === 't5q' && (e.key === 'Enter' || e.keyCode === 13)) { var q = e.target.value.trim(); if (q) { ask(q); e.target.value = ''; } }
  });

  function ensure() {
    var sec = $('tutor'); if (!sec) return;
    if (!$('t5')) {
      if (!document.getElementById('t5css')) { var st = document.createElement('style'); st.id = 't5css'; st.textContent = css; document.head.appendChild(st); }
      var h = document.createElement('div'); h.id = 't5';
      var first = sec.querySelector('.sub'); if (first && first.parentNode === sec) sec.insertBefore(h, first.nextSibling); else sec.insertBefore(h, sec.firstChild);
      sig = '';
    }
    if (sec.classList.contains('active')) render();
  }
  function init() { ensure(); setInterval(ensure, 1500); document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('[data-page="tutor"]')) { sig = ''; setTimeout(ensure, 50); } }, true); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.tutor5Build = BUILD;
})();
