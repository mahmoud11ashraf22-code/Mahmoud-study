/* MAHMOUD STUDY - night is deep purple (v2)
   The header moon cycles auto / light / dark. Light keeps the cream design,
   dark always uses the deep purple night palette, so night is never cream. */
(function () {
  'use strict';
  function isDay() { return !!(document.body && document.body.classList.contains('day-theme')); }
  function sync() {
    if (!document.body) return;
    var want = isDay() ? 'a' : 'b';
    if (document.documentElement.getAttribute('data-ds') !== want) {
      document.documentElement.setAttribute('data-ds', want);
      try { localStorage.setItem('msds2', want); } catch (e) {}
    }
  }
  function init() {
    sync();
    try {
      new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    document.addEventListener('click', function (e) {
      var t = e.target;
      try { if (t && t.closest && t.closest('#dayNightToggle')) { setTimeout(sync, 150); setTimeout(sync, 600); } } catch (x) {}
    }, true);
    setTimeout(sync, 400); setTimeout(sync, 1200); setTimeout(sync, 2500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', function () { setTimeout(sync, 200); });
})();
/* --- MSX BOOT SKIN (shape only: nothing here touches app logic) --- */
(function () {
  "use strict";
  var CSS = ":root{--bg:#080c0e;--panel:#101619;--panel2:#161f23;--line:#22333a;--line2:#2b4249;--white:#f1fbf8;--muted:#a7bfc4;--primary:#2ee6c8;--primary2:#7ef7e0;--green:#34d995;--violet:#7ef7e0;--cyan:#7ef7e0}html{background:#080c0e !important}html.msxday{background:#f4f8f6 !important}html:not(.msxday) body{background-color:#080c0e !important;background-image:radial-gradient(760px 460px at 88% -8%,rgba(46,230,200,.10),transparent 62%),radial-gradient(620px 420px at 6% 2%,rgba(46,230,200,.07),transparent 60%) !important;color:#f1fbf8}html.msxday body{background-color:#f4f8f6 !important;background-image:radial-gradient(700px 420px at 88% -8%,rgba(20,150,130,.08),transparent 62%) !important}#authGate{background:radial-gradient(700px 420px at 50% 0%,rgba(46,230,200,.10),transparent 60%),#080c0e !important}html body .bn-hero .bn-orb{background:radial-gradient(circle,rgba(46,230,200,.42),transparent 70%) !important;opacity:.5 !important}html body .bn-ex::after{background:radial-gradient(circle,rgba(46,230,200,.20),transparent 70%) !important}html body .bn-sh h3{color:#eaf9f6 !important}html body .bn-sh button{color:#7ef7e0 !important}html body nav.tabs .tab{color:#9db4b8 !important}html:not(.msxday) #exams .card{background-image:linear-gradient(160deg,rgba(22,31,35,.97),rgba(11,16,19,.99)) !important;border-color:rgba(126,247,224,.17) !important;box-shadow:0 10px 26px rgba(0,0,0,.42) !important}html:not(.msxday) #exams .qb-item{background:#101619 !important;border-color:rgba(126,247,224,.16) !important;color:#eefaf7 !important}html:not(.msxday) #exams .qb-choice{background:rgba(18,26,30,.92) !important;border-color:rgba(126,247,224,.16) !important}html:not(.msxday) #exams .exBar{background:#0d1417 !important;border-color:rgba(126,247,224,.16) !important}html:not(.msxday) #exams .exFill{background-image:linear-gradient(90deg,#2ee6c8,#7ef7e0) !important}html.msxday #exams .card{border-color:rgba(20,150,130,.30) !important}html.msxday #exams .qb-item{border-color:rgba(20,150,130,.22) !important}html.msxday #exams .exFill{background-image:linear-gradient(90deg,#2ec4a6,#12a894) !important}#msxHdrBot{display:inline-flex;flex-direction:column;align-items:center;width:30px;margin:0 4px;pointer-events:none;flex:0 0 auto}#msxHdrBot .h{width:26px;height:22px;border-radius:8px;background:linear-gradient(180deg,#1b2a2e,#121a1e);border:1px solid rgba(126,247,224,.45);position:relative;display:block}#msxHdrBot .h:before{content:\"\";position:absolute;top:7px;left:0;right:0;height:6px;background:radial-gradient(circle 2.6px at 32% 50%,#8dffe9 98%,transparent),radial-gradient(circle 2.6px at 68% 50%,#8dffe9 98%,transparent)}#msxHdrBot .b{width:18px;height:7px;border-radius:0 0 5px 5px;background:linear-gradient(180deg,#1c2a2e,#0e1417);border:1px solid rgba(126,247,224,.35);border-top:0;margin-top:-1px;display:block}html body:before,html body:after{background-image:radial-gradient(760px 460px at 88% -8%,rgba(46,230,200,.12),transparent 62%) !important}html body .page.active,html body .page.active>*,html body .bn-hero,html body .bn-hero *,html body .msx-strip,html body .ps-comp,html body .bn-sh,html body .bn-row,html body .bn-mission,html body .bn-orb,html body .bn-orb *,html body .ps-team,html body .bn-ex,html body .bn-ex *,html body .bn-t,html body .bn-t *,html body .bn-go,html body .bn-stats,html body .bn-stats>*,html body .card,html body .item,html body #msBento *{animation:none !important}html body .bn-orb{transition:none !important}html body .app{animation:msxOnce .3s ease-out 1 both}@keyframes msxOnce{from{opacity:.55}to{opacity:1}}@media (max-width:520px){.msq-fab{width:44px !important;height:44px !important;padding:0 !important;border-radius:50% !important;bottom:82px !important;left:10px !important;font-size:0 !important;line-height:0 !important;overflow:hidden !important;background:#1faa55 !important;color:#fff !important;box-shadow:0 6px 14px rgba(0,0,0,.35) !important}.msq-fab>*{display:none !important}.msq-fab:before{content:\"📖\";font-size:20px !important;line-height:46px !important;display:block}}\nhtml:root:not(.msxday) body .bn-hero{background:linear-gradient(155deg,rgba(21,29,34,.97),rgba(11,16,19,.99)) !important;border:1px solid rgba(126,247,224,.20) !important;box-shadow:0 18px 44px rgba(0,0,0,.45),0 0 26px rgba(46,230,200,.10) !important}\nhtml:root:not(.msxday) body .bn-ex{background:linear-gradient(160deg,rgba(22,31,35,.97),rgba(11,16,19,.99)) !important;border:1px solid rgba(126,247,224,.17) !important;box-shadow:0 10px 26px rgba(0,0,0,.42),0 0 22px rgba(46,230,200,.07) !important}\nhtml:root:not(.msxday) body .bn-t{background:linear-gradient(160deg,rgba(22,31,35,.97),rgba(11,16,19,.99)) !important;border:1px solid rgba(126,247,224,.17) !important;box-shadow:0 10px 26px rgba(0,0,0,.42),0 0 22px rgba(46,230,200,.07) !important}\nhtml:root:not(.msxday) body .ps-comp{background:linear-gradient(160deg,rgba(22,31,35,.97),rgba(11,16,19,.99)) !important;border:1px solid rgba(126,247,224,.17) !important;box-shadow:0 10px 26px rgba(0,0,0,.42),0 0 22px rgba(46,230,200,.07) !important}\nhtml:root:not(.msxday) body .v3-cc{background:linear-gradient(160deg,rgba(22,31,35,.97),rgba(11,16,19,.99)) !important;border:1px solid rgba(126,247,224,.17) !important}\nhtml:root:not(.msxday) body nav.tabs{background:linear-gradient(180deg,rgba(10,15,18,.94),rgba(8,12,14,.99)) !important;border-top:1px solid rgba(126,247,224,.16) !important;box-shadow:0 -10px 26px rgba(0,0,0,.5) !important}\nhtml:root:not(.msxday) body .modebtn{background:rgba(20,28,33,.92) !important;color:#eafaf7 !important;border:1px solid rgba(126,247,224,.28) !important;box-shadow:0 6px 18px rgba(0,0,0,.35) !important}\nhtml:root:not(.msxday) body .msnavbar{background:linear-gradient(90deg,#12a894,#2ee6c8,#7ef7e0,#2ee6c8) !important}\nhtml:root:not(.msxday) body .bn-stats > div{background:rgba(17,24,28,.9) !important;border:1px solid rgba(126,247,224,.13) !important;box-shadow:0 6px 16px rgba(0,0,0,.3) !important}\nhtml:root:not(.msxday) body .msx-strip{background:linear-gradient(160deg,rgba(22,31,35,.97),rgba(11,16,19,.99)) !important;border:1px solid rgba(126,247,224,.17) !important;box-shadow:0 10px 26px rgba(0,0,0,.42),0 0 22px rgba(46,230,200,.07) !important}\nhtml:root:not(.msxday) body .msx-strip > div:nth-child(1){background:transparent !important}\nhtml:root:not(.msxday) body .msx-strip > div:nth-child(2){background:transparent !important}\nhtml:root:not(.msxday) body .msx-strip > div:nth-child(3){background:linear-gradient(160deg,#f7d07a,#e3b44b) !important;color:#231a00 !important}\nhtml:root:not(.msxday) body #exams .card{background:linear-gradient(160deg,rgba(22,31,35,.97),rgba(11,16,19,.99)) !important;border:1px solid rgba(126,247,224,.17) !important;box-shadow:0 10px 26px rgba(0,0,0,.42) !important}\nhtml:root:not(.msxday) body #exams .item{background:rgba(16,22,25,.96) !important;border:1px solid rgba(126,247,224,.15) !important;box-shadow:0 8px 20px rgba(0,0,0,.35) !important}\nhtml:root:not(.msxday) body #exams .qb-choice{background:rgba(18,26,30,.92) !important;border:1px solid rgba(126,247,224,.16) !important}\nhtml:root:not(.msxday) body #exams .exBar{background:#0d1417 !important;border:1px solid rgba(126,247,224,.16) !important}\nhtml:root:not(.msxday) body .msx-strip > div:nth-child(2){color:#eafaf7 !important}\nhtml:root:not(.msxday) body .msx-strip > div:nth-child(2) *{color:#eafaf7 !important}\nhtml:root:not(.msxday) body .bn-stats small{color:#d9e8e5 !important}\nhtml:root:not(.msxday) body #exams .item p{color:#d9e8e5 !important}\nhtml:root:not(.msxday) body #exams .item small{color:#d9e8e5 !important}\nhtml:root.msxday body .bn-stats > div{background:#ffffff !important;border:1px solid rgba(20,150,130,.18) !important;box-shadow:0 4px 12px rgba(20,40,36,.08) !important}\nhtml:root.msxday body .bn-hero{background:linear-gradient(155deg,#ffffff,#eef7f4) !important;border:1px solid rgba(20,150,130,.28) !important;box-shadow:0 14px 30px rgba(20,40,36,.10) !important}\nhtml:root.msxday body .msx-strip{background:linear-gradient(160deg,#ffffff,#eff8f5) !important;border:1px solid rgba(20,150,130,.24) !important;box-shadow:0 8px 20px rgba(20,40,36,.08) !important}\nhtml:root.msxday body .msx-strip > div:nth-child(1){background:transparent !important}\nhtml:root.msxday body .msx-strip > div:nth-child(2){background:transparent !important}\nhtml:root.msxday body .msx-strip > div:nth-child(3){background:linear-gradient(160deg,#f7d07a,#e3b44b) !important;color:#231a00 !important}\nhtml:root.msxday body .msx-strip > div:nth-child(2) *{color:#12332d !important}\nhtml:root.msxday body #exams .card{background:#ffffff !important;border:1px solid rgba(20,150,130,.26) !important;box-shadow:0 8px 20px rgba(20,40,36,.10) !important}\nhtml:root.msxday body #exams .item{background:#ffffff !important;border:1px solid rgba(20,150,130,.20) !important;box-shadow:0 6px 16px rgba(20,40,36,.08) !important}\nhtml:root.msxday body #exams .qb-choice{background:#f7fbfa !important;border:1px solid rgba(20,150,130,.18) !important}\nhtml:root.msxday body #exams .exBar{background:#ffffff !important;border:1px solid rgba(20,150,130,.18) !important}\nhtml:root.msxday body nav.tabs{background:rgba(255,255,255,.96) !important;border-top:1px solid rgba(20,150,130,.18) !important;box-shadow:0 -6px 18px rgba(20,40,36,.10) !important}\nhtml:root.msxday body .modebtn{background:#ffffff !important;color:#0d3a33 !important;border:1px solid rgba(20,150,130,.28) !important;box-shadow:0 4px 12px rgba(20,40,36,.10) !important}\nhtml:root.msxday body .msnavbar{background:linear-gradient(90deg,#12a894,#2ee6c8,#7ef7e0,#2ee6c8) !important}\nhtml:root.msxday body .bn-stats small{color:#3f544f !important}\nhtml:root.msxday body #exams .item p{color:#3f544f !important}\nhtml:root.msxday body #exams .item small{color:#3f544f !important}\nhtml:root body:not(.msxready) #authGate .auth-gate-card,html:root body:not(.msxready) .app{opacity:0 !important}\nhtml:root body #authGate .auth-gate-card{transition:opacity .18s linear}\nhtml:root:not(.msxday) body header{background:rgba(9,14,16,.97) !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;border-bottom:1px solid rgba(126,247,224,.16) !important}\nhtml:root.msxday body header{background:rgba(255,255,255,.98) !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;border-bottom:1px solid rgba(20,150,130,.20) !important}\nhtml:root body .tabs{backdrop-filter:none !important;-webkit-backdrop-filter:none !important}\nhtml:root body header .top > div:last-child::before{content:\"\";flex:0 0 auto;width:27px;height:23px;margin:0 3px;border-radius:8px;border:1px solid rgba(126,247,224,.45);background:radial-gradient(circle 2.6px at 32% 52%,#8dffe9 98%,transparent 100%),radial-gradient(circle 2.6px at 68% 52%,#8dffe9 98%,transparent 100%),linear-gradient(180deg,#1b2a2e,#121a1e);box-shadow:0 3px 0 -1px #0e1417,0 0 0 1px rgba(126,247,224,.12),0 4px 10px rgba(0,0,0,.35)}\nhtml:root body #msxHdrBot{display:none !important}\nhtml:root body #home .hero{display:none !important}\nhtml:root body #home .hero.pm-x{display:none !important}\nhtml:root.msxday body.auth-locked{background-color:#080c0e !important;background-image:radial-gradient(760px 460px at 88% -8%,rgba(46,230,200,.10),transparent 62%) !important}";
  try {
    if (!document.getElementById("msxBoot")) {
      var st = document.createElement("style");
      st.id = "msxBoot";
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }
  } catch (e) {}
  try { if (localStorage.getItem("mahmoud_day_theme") === "day") document.documentElement.className += " msxday"; } catch (e) {}
  function ready() { try { if (document.body) document.body.classList.add("msxready"); } catch (e) {} }
  document.addEventListener("DOMContentLoaded", function () { setTimeout(ready, 800); });
  window.addEventListener("load", function () { setTimeout(ready, 300); });
})();
/* --- MSX GATE GUARD (password rule + temporary lock) --- */
(function () {
  'use strict';
  var LK = 'msx_lock_v1', MAX = 5, MS = 5 * 60 * 1000, tries = {};
  try { tries = JSON.parse(localStorage.getItem(LK) || '{}') || {}; } catch (e) { tries = {}; }
  function save() { try { localStorage.setItem(LK, JSON.stringify(tries)); } catch (e) { } }
  function phone() { var p = document.getElementById('authPhone'); return p ? String(p.value || '').trim() : ''; }
  function isReg() { var r = document.getElementById('authRegisterTab'); return !!(r && /active/.test(r.className)); }
  function msg(t) { var s = document.getElementById('authStatus'); if (s) s.textContent = t; }
  function left(k) { var e = tries[k]; if (!e || !e.until) return 0; var d = e.until - Date.now(); return d > 0 ? Math.ceil(d / 60000) : 0; }
  function good(pw) { return pw.length >= 8 && /[A-Za-z\u0621-\u064A]/.test(pw) && /[0-9]/.test(pw); }
  var RD = 'msx_reg_day_v1';
  function today() { return new Date().toISOString().slice(0, 10); }
  function regDay() { try { var o = JSON.parse(localStorage.getItem(RD) || '{}') || {}; if (o.d !== today()) return { d: today(), count: 0 }; return o; } catch (e) { return { d: today(), count: 0 }; } }
  function bumpReg() { var o = regDay(); o.count = (o.count || 0) + 1; o.d = today(); try { localStorage.setItem(RD, JSON.stringify(o)); } catch (e) { } }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('#authSubmit') : null;
    if (!t) return;
    var k = phone();
    if (!k) return;
    var m = left(k);
    if (m) { e.preventDefault(); e.stopPropagation(); msg('الحساب مقفول مؤقتًا — جرّب تاني بعد ' + m + ' دقيقة.'); return; }
    if (isReg()) {
      var p = document.getElementById('authPassword');
      if (p && !good(String(p.value || ''))) {
        e.preventDefault(); e.stopPropagation();
        msg('كلمة السر لازم ٨ حروف على الأقل وفيها حرف ورقم.');
        return;
      }
      if (regDay().count >= 2) {
        e.preventDefault(); e.stopPropagation();
        msg('من الجهاز ده اتعمل حسابين النهاردة — جرّب تاني بكرة أو كلّم المطور.');
      }
    }
  }, true);
  function watch() {
    var s = document.getElementById('authStatus');
    if (!s || s.__msxW) return;
    s.__msxW = 1;
    new MutationObserver(function () {
      var txt = s.textContent || '', k = phone();
      if (!k) return;
      if (/غير صحيحة|غير صحيح|مش موجود/.test(txt)) {
        var e = tries[k] || { n: 0, until: 0 };
        e.n = (e.n || 0) + 1;
        if (e.n >= MAX) { e.until = Date.now() + MS; e.n = 0; }
        tries[k] = e; save();
        if (e.until && left(k)) { s.textContent = 'محاولات كتير غلط — الحساب مقفول ٥ دقايق.'; }
      } else if (/تم إنشاء الحساب/.test(txt)) {
        delete tries[k]; save(); bumpReg();
      } else if (/تم تسجيل الدخول/.test(txt)) {
        delete tries[k]; save();
      } else if (/مسجل|موجود بالفعل|already/i.test(txt)) {
        s.textContent = 'الرقم ده عليه حساب بالفعل — سجّل دخول بدل ما تعمل حساب جديد.';
      }
    }).observe(s, { childList: true, characterData: true, subtree: true });
  }
  setInterval(watch, 800);
})();
/* --- MSX EARLY SUBMIT GUARD (server grading for ONE exam; every other request untouched) --- */
(function () {
  'use strict';
  var FN = 'https://zxlcseftismsoztaadiw.supabase.co/functions/v1/grade-exam';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';
  var TARGET = 'rb8D07XVEp1yWhRT1Tct';
  var orig = window.fetch;
  if (!orig || orig.__msxSG) return;
  function token() { try { return JSON.parse(localStorage.getItem('ms_sess') || '{}').a || ''; } catch (e) { return ''; } }
  function patched(input, init) {
    try {
      var url = String(typeof input === 'string' ? input : (input && input.url) || '');
      var method = String((init && init.method) || 'GET').toUpperCase();
      if (init && typeof init.body === 'string' && method === 'POST' && /\/rest\/v1\/docs(\?|$)/.test(url)) {
        var p = JSON.parse(init.body);
        var d = p && p.data && typeof p.data === 'object' ? p.data : null;
        if (d && p.coll === 'examSubmissions' && d.examId === TARGET && Array.isArray(d.answers)) {
          var t = token();
          if (t) {
            var body = {
              examId: d.examId,
              answers: d.answers.map(function (a) { return { questionIndex: Number(a.questionIndex), choice: String(a.studentChoice != null ? a.studentChoice : '') }; }),
              doc: { coll: 'examSubmissions', path: p.path || '', id: p.id || '', data: d }
            };
            return orig.call(window, FN, { method: 'POST', headers: { 'content-type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + t }, body: JSON.stringify(body) })
              .then(function (r) { return r.ok ? r.json() : null; })
              .then(function (res) {
                if (res && res.saved === true) return new Response(JSON.stringify([{ ok: true }]), { status: 201, headers: { 'content-type': 'application/json' } });
                return orig.call(window, input, init);
              })
              .catch(function () { return orig.call(window, input, init); });
          }
        }
      }
    } catch (e) { }
    return orig.apply(window, arguments);
  }
  patched.__msxSG = 1;
  window.fetch = patched;
})();

/* msx-passhint: البلاسهولدر القديم كان بيقول 6 — القاعدة ٨ حروف + حرف ورقم */
(function () {
  function fixPass() {
    var p = document.getElementById('authPassword');
    if (!p) return;
    var want = '٨ أحرف أو أكثر — حرف ورقم';
    var hint = 'كلمة السر لازم ٨ حروف على الأقل وفيها حرف ورقم';
    if (p.getAttribute('placeholder') !== want) p.setAttribute('placeholder', want);
    if (p.getAttribute('minlength') !== '8') p.setAttribute('minlength', '8');
    if (p.getAttribute('title') !== hint) p.setAttribute('title', hint);
  }
  fixPass();
  document.addEventListener('DOMContentLoaded', fixPass);
  setInterval(fixPass, 1500);
})();


/* MAHMOUD STUDY — forum skin (shape only: no logic, no DOM structure changes) */
(function () {
  if (window.__msxFsk) return; window.__msxFsk = 1;
  var CSS = `
#forum.page{padding-bottom:170px!important}
#forum h1{font-size:clamp(21px,4.2vw,27px)!important;line-height:1.2!important;margin:10px 4px 4px!important;font-weight:900!important}
#forum p.sub{color:var(--v-mut,#aeb4dc)!important;font-size:13.5px!important;margin:0 4px 10px!important;line-height:1.6!important}
#forum .card.chat-card{margin-bottom:24px!important;border-radius:20px!important;border:1px solid var(--v-line,#2e3470)!important;background:var(--v-card,#15183a)!important;overflow:hidden!important;box-shadow:none!important}
#forum .chat-top{display:flex!important;align-items:center!important;gap:10px!important;padding:13px 14px!important;
  border-bottom:1px solid var(--v-line,#2e3470)!important;background:linear-gradient(180deg,#1a1e46,#15183a)!important}
#forum .chat-top>div:first-child{flex:1!important;min-width:0!important}
#forum .chat-top b{display:block!important;font-size:14.5px!important;font-weight:900!important;color:var(--v-text,#f3f2ff)!important}
#forum .chat-top small{display:block!important;color:var(--v-mut,#aeb4dc)!important;font-size:12px!important;margin-top:2px!important;line-height:1.5!important}
#forumState.tag{background:var(--v-card2,#1c2050)!important;border:1px solid var(--v-line,#2e3470)!important;
  color:#2ee6a6!important;border-radius:999px!important;padding:5px 11px!important;font-size:12px!important;font-weight:800!important}
#forum .fx-bar{display:flex!important;align-items:center!important;gap:8px!important;padding:10px 14px!important;
  border-bottom:1px solid var(--v-line,#2e3470)!important}
#forum .fx-count{background:var(--v-card2,#1c2050)!important;border:1px solid var(--v-line,#2e3470)!important;
  color:var(--v-mut,#aeb4dc)!important;border-radius:999px!important;padding:5px 11px!important;font-size:12px!important;font-weight:700!important}
#forum .fx-icobtn{width:34px!important;height:34px!important;border-radius:12px!important;background:var(--v-card2,#1c2050)!important;
  border:1px solid var(--v-line,#2e3470)!important;color:var(--v-text,#f3f2ff)!important;display:inline-flex!important;
  align-items:center!important;justify-content:center!important;padding:0!important}
#forum .fx-icobtn svg{width:17px!important;height:17px!important;stroke:var(--v-text,#f3f2ff)!important;fill:none!important}
#forum .fx-searchwrap{padding:0 14px 10px!important}
#forum .fx-search{width:100%!important;background:#0f1230!important;border:1px solid var(--v-line,#2e3470)!important;
  border-radius:14px!important;color:var(--v-text,#f3f2ff)!important;padding:11px 14px!important;font-size:14px!important;outline:none!important}
#forum .chat-messages{padding:14px!important;display:flex!important;flex-direction:column!important;gap:12px!important;
  max-height:calc(100vh - 560px)!important;min-height:160px!important;overflow:auto!important;background:transparent!important}
#forum .fx-day{display:flex!important;justify-content:center!important;margin:6px 0 4px!important;position:static!important;top:auto!important;z-index:auto!important}
#forum .fx-day span{background:#10132c!important;border:1px solid var(--v-line,#2e3470)!important;color:var(--v-mut,#aeb4dc)!important;
  border-radius:999px!important;padding:4px 12px!important;font-size:11.5px!important;font-weight:700!important}
#forum .chat-message{display:flex!important;align-items:flex-start!important;gap:9px!important;max-width:92%!important;margin:0!important}
#forum .chat-message .v3-av{width:30px!important;height:30px!important;min-width:30px!important;border-radius:10px!important;
  background:#252a5e!important;border:0!important;color:var(--v-text,#f3f2ff)!important;font-size:12.5px!important;font-weight:900!important;
  display:inline-flex!important;align-items:center!important;justify-content:center!important}
#forum .fx-bubble{background:var(--v-card2,#1c2050)!important;border:1px solid var(--v-line,#2e3470)!important;
  border-radius:16px!important;padding:9px 12px!important;min-width:0!important}
#forum .chat-message-head{display:flex!important;gap:8px!important;align-items:baseline!important;margin-bottom:3px!important}
#forum .chat-message-title{font-size:12.5px!important;font-weight:900!important;color:var(--v-text,#f3f2ff)!important}
#forum .chat-message-head,.chat-message-title span{font-size:12px!important;color:var(--v-mut,#aeb4dc)!important}
#forum .chat-message-body{font-size:14px!important;line-height:1.65!important;color:var(--v-text,#f3f2ff)!important;word-break:break-word!important}
#forum .chat-message-tools{margin-top:4px!important;display:flex!important;gap:6px!important}
#forum .fx-rep{background:transparent!important;border:1px solid var(--v-line,#2e3470)!important;color:var(--v-mut,#aeb4dc)!important;
  border-radius:999px!important;padding:3px 10px!important;font-size:11.5px!important;font-weight:700!important}
#forum .chat-compose{display:flex!important;gap:8px!important;align-items:flex-end!important;padding:11px 14px!important;
  border-top:1px solid var(--v-line,#2e3470)!important;background:#141735!important}
#forum .fx-ta{flex:1!important;min-width:0!important}
#forum #forumBody{width:100%!important;background:#0f1230!important;border:1px solid var(--v-line,#2e3470)!important;
  border-radius:14px!important;color:var(--v-text,#f3f2ff)!important;padding:12px 14px!important;font-size:14px!important;
  line-height:1.6!important;outline:none!important;resize:none!important;min-height:46px!important}
#forum #forumBody::placeholder{color:#8b91bd!important}
#forum #forumSendBtn{border:0!important;border-radius:14px!important;padding:12px 18px!important;font-size:14px!important;
  font-weight:900!important;color:#fff!important;background:linear-gradient(135deg,#6a5cff 0%,#4a42e0 60%,#2f3aa8 120%)!important}
#forum #forumHint{color:var(--v-mut,#aeb4dc)!important;font-size:12px!important;padding:0 14px 18px!important;margin:0!important}
#forum .chat-message.mine{flex-direction:row-reverse!important;margin-inline-start:auto!important}
#forum .chat-message.mine .fx-bubble{background:#1f2a63!important;border-color:#38418f!important}
#forum .fx-replybar{margin:0 14px 8px!important;padding:9px 12px!important;background:#141735!important;
  border:1px solid var(--v-line,#2e3470)!important;border-inline-start:3px solid #6a5cff!important;
  border-radius:12px!important;display:flex!important;align-items:center!important;gap:10px!important}
#forum .fx-rb-t{flex:1!important;font-size:12.5px!important;color:var(--v-mut,#aeb4dc)!important;line-height:1.5!important}
#forum .fx-replybar button{background:transparent!important;border:0!important;color:var(--v-mut,#aeb4dc)!important;
  font-size:14px!important;padding:2px 6px!important;border-radius:8px!important}
@media (max-width:560px){
  #forum .v3-emo{flex-wrap:nowrap!important;overflow-x:auto!important;height:auto!important;padding-bottom:4px!important}
  #forum .v3-emo button{flex:none!important}
  #forum .chat-messages{max-height:calc(100vh - 660px)!important;min-height:140px!important;padding:12px!important}
  #forum .chat-message{max-width:96%!important}
  #forum .chat-top{padding:11px 12px!important}
  #forum .chat-compose{padding:10px 12px!important}
  #forum #forumSendBtn{padding:12px 14px!important}
}`;
  function inject() {
    var s = document.getElementById('msxForumSkin');
    if (s) { if (s.textContent !== CSS) s.textContent = CSS; return; }
    s = document.createElement('style');
    s.id = 'msxForumSkin';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  inject();
  setInterval(inject, 1500);
})();

/* ===== physics exams 11-13 added to the exam catalog (2027) ===== */
(function(){
  if (window.__msPhyCards) return; window.__msPhyCards = 1;
  var CARDS = [
    {href:'phy11-oscillations-waves-2027.html', title:'⚛️ امتحان الفيزياء (11) — الحركة الاهتزازية والموجات', note:'تانية بكالوريا 2027 • اختياري ومقالي • تصحيح فوري مع الإجابات النموذجية.'},
    {href:'phy12-gases-heat-electrostatics-2027.html', title:'⚛️ امتحان الفيزياء (12) — الغازات والحرارة والكهرباء الساكنة', note:'تانية بكالوريا 2027 • اختياري ومقالي • تصحيح فوري مع الإجابات النموذجية.'},
    {href:'phy13-current-magnetism-quantum-2027.html', title:'⚛️ امتحان الفيزياء (13) — التيار والمغناطيسية والطبيعة الكمية', note:'تانية بكالوريا 2027 • اختياري ومقالي • تصحيح فوري مع الإجابات النموذجية.'}
  ];
  function add(){
    var anchor = document.querySelector('a[href="physics-2027.html"]');
    if (!anchor) return false;
    var card = anchor.closest ? anchor.closest('.card') : null;
    if (!card || !card.parentNode) return false;
    for (var i = 0; i < CARDS.length; i++) {
      var c = CARDS[i];
      if (document.querySelector('a[href="' + c.href + '"]')) continue;
      var d = document.createElement('div');
      d.className = 'card';
      d.setAttribute('data-msphy', '1');
      d.style.borderColor = '#1f6b43';
      d.innerHTML = '<div class="row"><h2>' + c.title + '</h2><span class="tag">جديد</span></div>' +
        '<p class="smallnote">' + c.note + '</p>' +
        '<a class="btn greenbtn full" href="' + c.href + '" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none">ابدأ الامتحان ›</a>';
      card.parentNode.insertBefore(d, card);
    }
    return true;
  }
  if (!add()) {
    var n = 0, t = setInterval(function(){ if (add() || ++n > 40) clearInterval(t); }, 500);
  }
})();



/* ===== المدرّس (tutor, #t5) skin — CSS only ===== */
(function(){
  if (document.getElementById('msxTutorSkin')) return;
  var st = document.createElement('style');
  st.id = 'msxTutorSkin';
  st.textContent = [
  '#tutor.page{padding-bottom:150px!important}',
  /* hero */
  '#t5 .t5-hero{background:linear-gradient(150deg,#171b40 0%,#1b1f4d 55%,#12303a 100%)!important;border:1px solid #2e3470!important;border-radius:22px!important;box-shadow:none!important}',
  '#t5 .t5-hi b{color:#f3f2ff!important}',
  '#t5 .t5-hi small{color:#aeb4dc!important}',
  '#t5 .t5-st{background:#12152f!important;border:1px solid #2e3470!important;border-radius:14px!important}',
  '#t5 .t5-st b{color:#f3f2ff!important}',
  '#t5 .t5-st span{color:#aeb4dc!important}',
  /* cards */
  '#t5 .t5-card{background:#15183a!important;border:1px solid #2e3470!important;border-radius:20px!important;box-shadow:none!important}',
  '#t5 .t5-card.t5-pri{border-color:#235a4a!important;background:linear-gradient(120deg,#12233a 0%,#15183a 60%)!important}',
  '#t5 .t5-pri small{color:#2ee6a6!important}',
  '#t5 .t5-pri b{color:#f3f2ff!important}',
  '#t5 .t5-go{background:#2ee6a6!important;color:#06251c!important;border:none!important;border-radius:12px!important;font-weight:800!important}',
  /* ask box */
  '#t5 .t5-ask{background:#0f1230!important;border:1px solid #2e3470!important;border-radius:16px!important}',
  '#t5 #t5q{color:#f3f2ff!important;background:transparent!important}',
  '#t5 #t5q::placeholder{color:#8b91bd!important}',
  '#t5 #t5send{background:#2ee6a6!important;color:#06251c!important;border:none!important;border-radius:12px!important}',
  '#t5 #t5mic{background:#1c2050!important;color:#dfe3ff!important;border:1px solid #2e3470!important;border-radius:12px!important}',
  /* chips */
  '#t5 .t5-chips button{background:#1c2050!important;color:#dfe3ff!important;border:1px solid #2e3470!important;border-radius:999px!important;font-size:12px!important}',
  '#t5 .t5-chips button:active{background:#2ee6a6!important;color:#06251c!important}',
  /* tiles */
  '#t5 .t5-tile{background:#15183a!important;border:1px solid #2e3470!important;border-radius:16px!important;box-shadow:none!important}',
  '#t5 .t5-tile b{color:#f3f2ff!important}',
  '#t5 .t5-tile small{color:#aeb4dc!important}',
  '#t5 .t5-tile .e{filter:none!important}',
  '@media (max-width:560px){',
  '  #t5 .t5-hero{border-radius:18px!important}',
  '  #t5 .t5-chips{flex-wrap:nowrap!important;overflow-x:auto!important;padding-bottom:6px!important}',
  '  #t5 .t5-chips button{flex:none!important}',
  '}'
  ].join('\n');
  document.head.appendChild(st);
})();

/* ===== أدواتي (#tools) skin — CSS only ===== */
(function(){
  if (document.getElementById('msxToolsSkin')) return;
  var st = document.createElement('style');
  st.id = 'msxToolsSkin';
  st.textContent = [
  '#tools.page{padding-bottom:150px!important}',
  '#tools h1{color:#f3f2ff!important}',
  '#tools p.sub{color:#aeb4dc!important}',
  '#tools .card{background:#15183a!important;border:1px solid #2e3470!important;border-radius:20px!important;box-shadow:none!important}',
  '#tools .card h2{color:#f3f2ff!important;font-size:16px!important}',
  '#tools .card .smallnote{color:#aeb4dc!important}',
  '#pxQuote{background:linear-gradient(120deg,#12233a 0%,#15183a 65%)!important;border-color:#235a4a!important}',
  '#pxQuote h2{color:#2ee6a6!important}',
  '#pxQuote p{color:#f3f2ff!important;font-size:15px!important;line-height:1.9!important}',
  '#pxTasks input{background:#0f1230!important;border:1px solid #2e3470!important;border-radius:14px!important;color:#f3f2ff!important;padding:12px 14px!important}',
  '#pxTasks input::placeholder{color:#8b91bd!important}',
  '#pxTasks .btn,#pxTasks button{background:#2ee6a6!important;color:#06251c!important;border:none!important;border-radius:12px!important;font-weight:800!important}',
  '#pxShare{background:#2ee6a6!important;color:#06251c!important;border:none!important;border-radius:12px!important;font-weight:800!important}',
  '#pxHeat i{border-radius:3px!important}',
  '@media (max-width:560px){',
  '  #tools .card{border-radius:18px!important}',
  '  #pxTasks input{font-size:14px!important}',
  '}'
  ].join('\n');
  document.head.appendChild(st);
})();



/* ===== entry point for the tools page inside «المزيد» ===== */
(function(){
  if (window.__msToolsEntry) return; window.__msToolsEntry = 1;
  function add(){
    var more = document.getElementById('more');
    if (!more) return false;
    if (more.querySelector('[data-mstools]')) return true;
    var anchor = null, list = more.querySelectorAll('.ar-entry');
    for (var i = 0; i < list.length; i++) {
      if (/الصلوات/.test(list[i].textContent || '')) { anchor = list[i]; break; }
    }
    if (!anchor || !anchor.parentNode) return false;
    var d = document.createElement('div');
    d.className = 'card ar-entry msx-card msv';
    d.setAttribute('data-mstools', '1');
    d.style.cursor = 'pointer';
    d.innerHTML = '<div class="row"><h2>🧮 أدواتي</h2><b class="gold">›</b></div>' +
      '<p class="sub" style="margin:2px 0 0">حاسبة وملاحظات ومهام النهارده</p>';
    d.addEventListener('click', function(){
      if (typeof window.go === 'function') window.go('tools');
      else if (window._go) window._go('tools');
    });
    anchor.parentNode.insertBefore(d, anchor.nextSibling);
    return true;
  }
  if (!add()) { var n = 0, t = setInterval(function(){ if (add() || ++n > 60) clearInterval(t); }, 500); }
})();



/* ===== المدرّس: رد AI من الـWorker، والرد المحلي بيفضل شغال زي ما هو ===== */
(function(){
  if (window.__msTutorAI) return; window.__msTutorAI = 1;
  var ENDPOINT = 'https://mahmoud-study-ai.mahmoud11ashraf2.workers.dev/';
  var tries = 0;
  function token(){
    try {
      var o = JSON.parse(localStorage.getItem('ms_sess') || '{}');
      return o.a || (o.session && o.session.access_token) || '';
    } catch (e) { return ''; }
  }
  function esc(s){ return String(s).replace(/[&<>]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]; }); }
  function box(){
    var host = document.querySelector('#t5 .t5-card');
    var ask = document.querySelector('#t5 .t5-ask');
    if (!ask) return null;
    var card = document.getElementById('t5ai');
    if (!card) {
      card = document.createElement('div');
      card.className = 't5-card';
      card.id = 't5ai';
      card.style.cssText = 'margin-top:10px;background:#15183a;border:1px solid #235a4a;border-radius:20px;padding:12px 14px';
      var anchor = ask.closest('.t5-card');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(card, anchor.nextSibling);
      else if (host && host.parentNode) host.parentNode.appendChild(card);
      else return null;
    }
    return card;
  }
  function ask(q){
    var card = box();
    if (!card) return;
    var tk = token();
    card.innerHTML = '<div style="color:#2ee6a6;font-weight:800;font-size:13px;margin-bottom:6px">المدرّس الذكي</div>' +
      '<div style="color:#aeb4dc;font-size:13px">بيفكر…</div>';
    if (!tk) {
      card.innerHTML = '<div style="color:#2ee6a6;font-weight:800;font-size:13px;margin-bottom:6px">المدرّس الذكي</div>' +
        '<div style="color:#aeb4dc;font-size:13px">سجّل دخولك الأول عشان أقدر أرد عليك.</div>';
      return;
    }
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: String(q).slice(0, 2000), token: tk })
    }).then(function(r){ return r.json().then(function(j){ return { ok: r.ok, j: j }; }); })
      .then(function(res){
        var j = res.j || {};
        if (res.ok && j.reply) {
          card.innerHTML = '<div style="color:#2ee6a6;font-weight:800;font-size:13px;margin-bottom:6px">المدرّس الذكي</div>' +
            '<div style="color:#f3f2ff;font-size:14px;line-height:1.95;white-space:pre-wrap">' + esc(j.reply) + '</div>' +
            (typeof j.left === 'number' ? '<div style="color:#8b91bd;font-size:11px;margin-top:8px">فاضل ' + j.left + ' رسالة النهارده</div>' : '');
        } else if (j.error === 'daily_limit') {
          card.innerHTML = '<div style="color:#2ee6a6;font-weight:800;font-size:13px;margin-bottom:6px">المدرّس الذكي</div>' +
            '<div style="color:#f3f2ff;font-size:13px">وصلت لحد رسايل النهارده — نكمّل بكرة بإذن الله.</div>';
        } else {
          card.remove();
        }
      })
      .catch(function(){ card.remove(); });
  }
  function wire(){
    var send = document.getElementById('t5send');
    var input = document.getElementById('t5q');
    if (!send || !input) return false;
    if (send.dataset.msai) return true;
    send.dataset.msai = '1';
    send.addEventListener('click', function(){
      var q = String(input.value || '').trim();
      if (q) ask(q);
    }, true);
    input.addEventListener('keydown', function(e){
      if (e.key === 'Enter') { var q = String(input.value || '').trim(); if (q) ask(q); }
    }, true);
    return true;
  }
  if (!wire()) { var t = setInterval(function(){ if (wire() || ++tries > 120) clearInterval(t); }, 500); }
})();






/* ===== فرق المذاكرة: فريق بكود + هدف أسبوعي + ترتيب الفرق ===== */
(function(){
  if (window.__msTeams) return; window.__msTeams = 1;
  var SB = 'https://zxlcseftismsoztaadiw.supabase.co';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';
  var tries = 0;

  function tok(){ try { var o = JSON.parse(localStorage.getItem('ms_sess')||'{}'); return o.a || ''; } catch(e){ return ''; } }
  function me(){ try { return JSON.parse(localStorage.getItem('ms_user')||'{}'); } catch(e){ return {}; } }
  function hdr(){ var t = tok(); return { apikey: KEY, Authorization: 'Bearer ' + (t || KEY), 'content-type': 'application/json', Prefer: 'return=representation' }; }
  function api(path, opts){ return fetch(SB + '/rest/v1/' + path, Object.assign({ headers: hdr() }, opts||{})); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  var PTS = 0;
  function loadPoints(){
    var u = me();
    if (!u.uid) return Promise.resolve(0);
    return fetch(SB + '/rest/v1/docs?select=data&coll=eq.publicScores&data->>uid=eq.' + u.uid, { headers: hdr() })
      .then(function(r){ return r.ok ? r.json() : []; })
      .then(function(rows){
        var v = 0;
        (rows||[]).forEach(function(row){ var d = row.data || {}; if (typeof d.points === 'number') v = d.points; });
        PTS = v; return v;
      }).catch(function(){ return PTS; });
  }

  /* ---------- styles ---------- */
  var css = '#msxTeamsOv{position:fixed;inset:0;z-index:99999;background:rgba(5,6,20,.72);display:none;align-items:flex-end;justify-content:center}' +
    '#msxTeamsOv.on{display:flex}' +
    '#msxTeams{width:100%;max-width:520px;max-height:86vh;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#15183a;border:1px solid #2e3470;border-radius:22px 22px 0 0;padding:16px 16px 26px;color:#f3f2ff;font-family:inherit;direction:rtl}' +
    '#msxTeams h3{margin:0 0 4px;font-size:17px;color:#f3f2ff}' +
    '#msxTeams .sub{color:#aeb4dc;font-size:12.5px;margin:0 0 12px}' +
    '#msxTeams .row{display:flex;gap:8px;align-items:center}' +
    '#msxTeams input{flex:1;background:#0f1230;border:1px solid #2e3470;border-radius:12px;color:#f3f2ff;padding:11px 12px;font-size:14px;font-family:inherit}' +
    '#msxTeams input::placeholder{color:#8b91bd}' +
    '#msxTeams button{border:none;border-radius:12px;padding:11px 14px;font-weight:800;font-family:inherit;font-size:13.5px;cursor:pointer}' +
    '#msxTeams .go{background:#2ee6a6;color:#06251c}' +
    '#msxTeams .gh{background:#1c2050;color:#dfe3ff;border:1px solid #2e3470}' +
    '#msxTeams .card{background:#12152f;border:1px solid #2e3470;border-radius:16px;padding:12px;margin-top:10px}' +
    '#msxTeams .code{font-family:monospace;font-size:20px;letter-spacing:3px;color:#2ee6a6;font-weight:800}' +
    '#msxTeams .bar{height:9px;border-radius:99px;background:#0f1230;overflow:hidden;margin:8px 0 4px}' +
    '#msxTeams .bar>i{display:block;height:100%;background:#2ee6a6}' +
    '#msxTeams .mem{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px dashed #232752;font-size:13.5px}' +
    '#msxTeams .mem:last-child{border:none}' +
    '#msxTeams .rk{display:flex;justify-content:space-between;padding:8px 0;font-size:13.5px;border-bottom:1px dashed #232752}' +
    '#msxTeams .err{color:#ffb4b4;font-size:12.5px;margin-top:8px}' +
    '#msxTeams .x{background:transparent;color:#aeb4dc;font-size:20px;padding:0 6px}';
  var st = document.createElement('style'); st.id = 'msxTeamsCss'; st.textContent = css;
  if (!document.getElementById('msxTeamsCss')) document.head.appendChild(st);

  /* ---------- panel ---------- */
  function panel(){
    var ov = document.getElementById('msxTeamsOv');
    if (ov) return ov;
    ov = document.createElement('div'); ov.id = 'msxTeamsOv';
    ov.innerHTML = '<div id="msxTeams"></div>';
    ov.addEventListener('click', function(e){ if (e.target === ov) close(); });
    document.body.appendChild(ov);
    return ov;
  }
  function close(){ var ov = document.getElementById('msxTeamsOv'); if (ov) ov.classList.remove('on'); }
  function box(){ return document.getElementById('msxTeams'); }

  function imp(el, prop, val){ if (el) el.style.setProperty(prop, val, 'important'); }
  function paint(){
    var b = box(); if (!b) return;
    imp(b,'background','#15183a'); imp(b,'color','#f3f2ff'); imp(b,'border','1px solid #2e3470');
    imp(b,'border-radius','22px 22px 0 0'); imp(b,'padding','16px 16px 108px'); imp(b,'direction','rtl');
    Array.prototype.forEach.call(b.querySelectorAll('button'), function(x){
      if (x.classList.contains('go')) { imp(x,'background','#2ee6a6'); imp(x,'color','#06251c'); }
      else if (x.classList.contains('gh')) { imp(x,'background','#1c2050'); imp(x,'color','#dfe3ff'); imp(x,'border','1px solid #2e3470'); }
      else { imp(x,'background','transparent'); imp(x,'color','#aeb4dc'); }
      imp(x,'border-radius','12px'); imp(x,'padding','11px 14px'); imp(x,'font-weight','800');
    });
    Array.prototype.forEach.call(b.querySelectorAll('.card'), function(x){
      imp(x,'background','#12152f'); imp(x,'border','1px solid #2e3470'); imp(x,'border-radius','16px'); imp(x,'padding','12px'); imp(x,'margin-top','10px');
    });
    Array.prototype.forEach.call(b.querySelectorAll('input'), function(x){
      imp(x,'background','#0f1230'); imp(x,'border','1px solid #2e3470'); imp(x,'color','#f3f2ff'); imp(x,'border-radius','12px'); imp(x,'padding','11px 12px');
    });
    Array.prototype.forEach.call(b.querySelectorAll('.sub'), function(x){ imp(x,'color','#aeb4dc'); });
    Array.prototype.forEach.call(b.querySelectorAll('.code'), function(x){ imp(x,'color','#2ee6a6'); });
    Array.prototype.forEach.call(b.querySelectorAll('.bar'), function(x){ imp(x,'background','#0f1230'); imp(x,'height','9px'); imp(x,'border-radius','99px'); });
    Array.prototype.forEach.call(b.querySelectorAll('.bar>i'), function(x){ imp(x,'background','#2ee6a6'); imp(x,'display','block'); imp(x,'height','100%'); });
  }
  function render(html){ box().innerHTML = html; paint(); }

  function load(){
    var u = me();
    if (!u.uid) { render('<h3>فرق المذاكرة</h3><p class="sub">سجّل دخولك الأول.</p>'); return; }
    render('<h3>فرق المذاكرة</h3><p class="sub">بتحميل بياناتك…</p>');
    loadPoints().then(function(){
      return api('msx_team_members?select=team_id,points,name&uid=eq.' + u.uid)
        .then(function(r){ return r.ok ? r.json() : []; })
        .then(function(rows){
          if (rows && rows.length) return showTeam(rows[0].team_id);
          return showJoin();
        });
    }).catch(function(){ showJoin(); });
  }

  function showJoin(err){
    var u = me();
    render('<div class="row" style="justify-content:space-between"><h3>فرق المذاكرة</h3><button class="x" id="msxX">✕</button></div>' +
      '<p class="sub">فريق بكود، وهدف أسبوعي مشترك، وترتيب بين الفرق.</p>' +
      '<div class="card"><b>انضم بكود</b><div class="row" style="margin-top:8px"><input id="msxCode" placeholder="اكتب الكود" maxlength="6"><button class="go" id="msxJoin">انضم</button></div></div>' +
      '<div class="card"><b>اعمل فريق جديد</b><div class="row" style="margin-top:8px"><input id="msxName" placeholder="اسم الفريق" maxlength="24"></div>' +
      '<div class="row" style="margin-top:8px"><input id="msxGoal" type="number" placeholder="الهدف الأسبوعي (نقطة)" value="300"><button class="go" id="msxCreate">اعمل</button></div></div>' +
      (err ? '<div class="err">' + esc(err) + '</div>' : '') +
      '<div class="card"><b>ترتيب الفرق</b><div id="msxRank"><p class="sub" style="margin:6px 0 0">…</p></div></div>');
    bind();
    rank();
  }

  function bind(){
    var x = document.getElementById('msxX'); if (x) x.onclick = close;
    var j = document.getElementById('msxJoin');
    if (j) j.onclick = function(){
      var c = (document.getElementById('msxCode').value || '').trim().toUpperCase();
      if (c.length < 4) return showJoin('الكود قصير.');
      joinByCode(c);
    };
    var c = document.getElementById('msxCreate');
    if (c) c.onclick = function(){
      var n = (document.getElementById('msxName').value || '').trim();
      var g = parseInt(document.getElementById('msxGoal').value, 10) || 300;
      if (n.length < 2) return showJoin('اكتب اسم الفريق.');
      createTeam(n, g);
    };
  }

  function joinByCode(code){
    var u = me();
    api('msx_teams?select=id,name,goal,code&code=eq.' + encodeURIComponent(code)).then(function(r){ return r.ok ? r.json() : []; }).then(function(rows){
      if (!rows || !rows.length) return showJoin('مفيش فريق بالكود ده.');
      var t = rows[0];
      api('msx_team_members', { method: 'POST', body: JSON.stringify({ team_id: t.id, uid: u.uid, name: u.name || '', points: PTS }) })
        .then(function(r){ if (r.ok || r.status === 409) return showTeam(t.id); return showJoin('مش قادر أنضم دلوقتي.'); })
        .catch(function(){ showJoin('مشكلة في الاتصال.'); });
    }).catch(function(){ showJoin('مشكلة في الاتصال.'); });
  }

  function createTeam(name, goal){
    var u = me();
    var code = Math.random().toString(36).slice(2, 8).toUpperCase();
    api('msx_teams', { method: 'POST', body: JSON.stringify({ code: code, name: name, goal: goal, owner: u.uid }) })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(rows){
        if (!rows || !rows.length) return showJoin('مش قادر أعمل الفريق.');
        var t = rows[0];
        api('msx_team_members', { method: 'POST', body: JSON.stringify({ team_id: t.id, uid: u.uid, name: u.name || '', points: PTS }) })
          .then(function(){ showTeam(t.id); });
      }).catch(function(){ showJoin('مشكلة في الاتصال.'); });
  }

  function showTeam(teamId){
    var u = me();
    api('msx_teams?select=id,name,goal,code,owner&id=eq.' + teamId).then(function(r){ return r.ok ? r.json() : []; }).then(function(rows){
      if (!rows || !rows.length) return showJoin('الفريق مش موجود.');
      var t = rows[0];
      api('msx_team_members?select=uid,name,points&team_id=eq.' + teamId + '&order=points.desc').then(function(r){ return r.ok ? r.json() : []; }).then(function(mems){
        mems = mems || [];
        var total = mems.reduce(function(a,m){ return a + (m.points||0); }, 0);
        var pct = Math.min(100, Math.round(total / (t.goal||300) * 100));
        var mine = mems.filter(function(m){ return m.uid === u.uid; })[0];
        var html = '<div class="row" style="justify-content:space-between"><h3>👥 ' + esc(t.name) + '</h3><button class="x" id="msxX">✕</button></div>' +
          '<p class="sub">كود الفريق: <span class="code">' + esc(t.code) + '</span></p>' +
          '<div class="card"><div class="row" style="justify-content:space-between"><b>هدف الأسبوع</b><span>' + total + ' / ' + (t.goal||300) + '</span></div>' +
          '<div class="bar"><i style="width:' + pct + '%"></i></div><p class="sub" style="margin:4px 0 0">' + pct + '% من الهدف</p></div>' +
          '<div class="card"><b>الأعضاء (' + mems.length + ')</b>' +
          mems.map(function(m){ return '<div class="mem"><span>' + esc(m.name || 'طالب') + (m.uid === u.uid ? ' (انت)' : '') + '</span><b>' + (m.points||0) + '</b></div>'; }).join('') +
          '</div>' +
          '<div class="row" style="margin-top:10px"><button class="gh" id="msxSync">حدّث نقاطي</button><button class="gh" id="msxLeave">اسيب الفريق</button></div>' +
          '<div class="card"><b>ترتيب الفرق</b><div id="msxRank"><p class="sub" style="margin:6px 0 0">…</p></div></div>';
        render(html);
        document.getElementById('msxX').onclick = close;
        document.getElementById('msxSync').onclick = function(){
          api('msx_team_members?team_id=eq.' + teamId + '&uid=eq.' + u.uid, { method: 'PATCH', body: JSON.stringify({ points: PTS, name: u.name || '' }) })
            .then(function(){ showTeam(teamId); });
        };
        document.getElementById('msxLeave').onclick = function(){
          api('msx_team_members?team_id=eq.' + teamId + '&uid=eq.' + u.uid, { method: 'DELETE' })
            .then(function(){ load(); });
        };
        rank();
      });
    }).catch(function(){ showJoin('مشكلة في الاتصال.'); });
  }

  function rank(){
    api('msx_teams?select=id,name,goal,code').then(function(r){ return r.ok ? r.json() : []; }).then(function(teams){
      teams = teams || [];
      if (!teams.length) { var el0 = document.getElementById('msxRank'); if (el0) el0.innerHTML = '<p class="sub" style="margin:6px 0 0">مفيش فرق لسه.</p>'; return; }
      api('msx_team_members?select=team_id,points').then(function(r){ return r.ok ? r.json() : []; }).then(function(mems){
        mems = mems || [];
        var sums = {};
        mems.forEach(function(m){ sums[m.team_id] = (sums[m.team_id]||0) + (m.points||0); });
        var list = teams.map(function(t){ return { name: t.name, total: sums[t.id]||0, goal: t.goal||300 }; })
          .sort(function(a,b){ return b.total - a.total; }).slice(0, 8);
        var el = document.getElementById('msxRank');
        if (!el) return;
        el.innerHTML = list.map(function(t, i){
          var medal = i===0?'🥇':i===1?'🥈':i===2?'🥉':(i+1)+'.';
          return '<div class="rk"><span>' + medal + ' ' + esc(t.name) + '</span><b>' + t.total + '</b></div>';
        }).join('');
      });
    }).catch(function(){});
  }

  /* ---------- entry in «المزيد» ---------- */
  function addEntry(){
    var more = document.getElementById('more');
    if (!more) return false;
    if (more.querySelector('[data-msteams]')) return true;
    var anchor = null, list = more.querySelectorAll('.ar-entry');
    for (var i=0;i<list.length;i++){ if (/أدواتي/.test(list[i].textContent||'')) { anchor = list[i]; break; } }
    if (!anchor) for (var k=0;k<list.length;k++){ if (/الصلوات/.test(list[k].textContent||'')) { anchor = list[k]; break; } }
    if (!anchor || !anchor.parentNode) return false;
    var d = document.createElement('div');
    d.className = 'card ar-entry msx-card msv';
    d.setAttribute('data-msteams','1');
    d.style.cursor = 'pointer';
    d.innerHTML = '<div class="row"><h2>👥 فرق المذاكرة</h2><b class="gold">›</b></div><p class="sub" style="margin:2px 0 0">فريق بكود وهدف أسبوعي وترتيب بين الفرق</p>';
    d.addEventListener('click', function(){
      panel().classList.add('on');
      load();
    });
    anchor.parentNode.insertBefore(d, anchor.nextSibling);
    return true;
  }
  if (!addEntry()) { var t = setInterval(function(){ if (addEntry() || ++tries > 120) clearInterval(t); }, 500); }
})();









/* ===== new exams (arabic/en/history 20-22) added to the exam catalog ===== */
(function(){
  if (window.__msExamCards) return; window.__msExamCards = 1;
  var GROUPS = [
    { after:'ar4-review-2027.html', attr:'data-msar', list:[
      {href:'ar20-reading-units1-2-2027.html', title:'📖 امتحان العربي (20): قراءة وتحليل — الوحدة الأولى والثانية'},
      {href:'ar21-reading-units3-4-2027.html', title:'📖 امتحان العربي (21): قراءة وتحليل — الوحدة الثالثة والرابعة'},
      {href:'ar22-reading-units5-6-2027.html', title:'📖 امتحان العربي (22): قراءة وتحليل — الوحدة الخامسة والسادسة'}
    ]},
    { after:'ar22-reading-units5-6-2027.html', fallback:'ar4-review-2027.html', attr:'data-msen', list:[
      {href:'en20-units6-7-2027.html', title:'🇬🇧 امتحان الإنجليزي (20): الوحدة السادسة والسابعة'},
      {href:'en21-units8-9-2027.html', title:'🇬🇧 امتحان الإنجليزي (21): الوحدة الثامنة والتاسعة'},
      {href:'en22-unit10-review-2027.html', title:'🇬🇧 امتحان الإنجليزي (22): الوحدة العاشرة ومراجعة 6-10'}
    ]},
    { after:'en22-unit10-review-2027.html', fallback:'ar4-review-2027.html', attr:'data-mshi', list:[
      {href:'hi20-ww-coldwar-2027.html', title:'📜 امتحان التاريخ (20): الحروب العالمية والنظام الدولي'},
      {href:'hi21-egypt-palestine-2027.html', title:'📜 امتحان التاريخ (21): مصر والقضية الفلسطينية'},
      {href:'hi22-world-peace-2027.html', title:'📜 امتحان التاريخ (22): السلام العالمي بين الواقع والمأمول'}
    ]},
    { after:'ps13-social-psychology-2027.html', fallback:'chem4-review-2027.html', attr:'data-msacc', list:[
      {href:'acc11-trial-balance-statements-2027.html', title:'📊 امتحان المحاسبة (11): ميزان المراجعة والقوائم المالية'},
      {href:'acc12-incomplete-records-depreciation-2027.html', title:'📊 امتحان المحاسبة (12): الدفاتر الناقصة والإهلاك'},
      {href:'acc13-partnerships-companies-analysis-2027.html', title:'📊 امتحان المحاسبة (13): الشركات والأوراق المالية'}
    ]},
    { after:'acc13-partnerships-companies-analysis-2027.html', fallback:'chem4-review-2027.html', attr:'data-msbiz', list:[
      {href:'biz11-intro-environment-2027.html', title:'💼 امتحان إدارة الأعمال (11): مقدمة وبيئة الأعمال'},
      {href:'biz12-management-marketing-operations-2027.html', title:'💼 امتحان إدارة الأعمال (12): الإدارة والتسويق والعمليات'},
      {href:'biz13-hr-finance-strategy-2027.html', title:'💼 امتحان إدارة الأعمال (13): الموارد البشرية والتمويل والاستراتيجية'}
    ]},
    { after:'math4-review-2027.html', fallback:'math-2027.html', attr:'data-msmath2', list:[
      {href:'math11-algebra-2027.html', title:'📐 امتحان الرياضيات (11): الجبر'},
      {href:'math12-analytic-geometry-2027.html', title:'📐 امتحان الرياضيات (12): الهندسة التحليلية'},
      {href:'math13-exponents-logarithms-2027.html', title:'📐 امتحان الرياضيات (13): الأسس واللوغاريتمات'},
      {href:'math14-trigonometry-2027.html', title:'📐 امتحان الرياضيات (14): الدوال المثلثية'},
      {href:'math15-calculus-2027.html', title:'📐 امتحان الرياضيات (15): التفاضل والتكامل'},
      {href:'math16-random-variables-2027.html', title:'📐 امتحان الرياضيات (16): المتغيرات العشوائية والتوزيعات'}
    ]},
    { after:'fr4-review-2027.html', attr:'data-msfr2', list:[
      {href:'fr11-repas-2027.html', title:'🇫🇷 امتحان الفرنسية (11): Unité 1 — Les repas'},
      {href:'fr12-loisirs-saisons-2027.html', title:'🇫🇷 امتحان الفرنسية (12): Unité 3 + 5 — Loisirs et saisons'},
      {href:'fr13-pays-technologie-2027.html', title:'🇫🇷 امتحان الفرنسية (13): Unité 4 + 6 — Pays et technologie'}
    ]},
    { after:'fr13-pays-technologie-2027.html', fallback:'fr4-review-2027.html', attr:'data-msprg', list:[
      {href:'prg11-it-ai-ethics-2027.html', title:'💻 امتحان البرمجة والذكاء الاصطناعي (11): الفصل الأول والرابع'},
      {href:'prg12-data-analysis-2027.html', title:'💻 امتحان البرمجة والذكاء الاصطناعي (12): الفصل الخامس والسادس'},
      {href:'prg13-machine-learning-2027.html', title:'💻 امتحان البرمجة والذكاء الاصطناعي (13): الفصل السابع'}
    ]}
  ];
  var NOTE = 'تانية بكالوريا 2027 • اختياري ومقالي • تصحيح فوري مع الإجابات النموذجية.';

  function cardFor(href){
    var scope = document.getElementById('exams') || document;
    var links = scope.querySelectorAll('a[href="' + href + '"]');
    for (var i = 0; i < links.length; i++) {
      var c = links[i].closest ? links[i].closest('.card') : null;
      if (c) return c;
    }
    return null;
  }

  function add(){
    var any = false;
    for (var g = 0; g < GROUPS.length; g++) {
      var G = GROUPS[g];
      var prev = cardFor(G.after) || (G.fallback ? cardFor(G.fallback) : null);
      if (!prev || !prev.parentNode) continue;
      any = true;
      for (var i = 0; i < G.list.length; i++) {
        var c = G.list[i];
        if (document.querySelector('a[href="' + c.href + '"]')) continue;
        var d = document.createElement('div');
        d.className = 'card';
        d.setAttribute(G.attr, '1');
        d.style.borderColor = '#1f6b43';
        d.innerHTML = '<div class="row"><h2>' + c.title + '</h2><span class="tag">جديد</span></div>' +
          '<p class="smallnote">' + NOTE + '</p>' +
          '<a class="btn greenbtn full" href="' + c.href + '" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none">ابدأ الامتحان ›</a>';
        prev.parentNode.insertBefore(d, prev.nextSibling);
        prev = d;
      }
    }
    return any;
  }
  var _n=0, _iv=setInterval(function(){ add(); if(++_n>40) clearInterval(_iv); }, 1500); add(); setTimeout(add, 900);
})();

/* ===== chemistry 11-13 + psychology 11-13 cards ===== */
(function(){
  if (window.__msExamCards2) return; window.__msExamCards2 = 1;
  var GROUPS = [
    { after:'chem4-review-2027.html', attr:'data-msch', list:[
      {href:'ch11-nonmetals-2027.html', title:'⚗️ امتحان الكيمياء (11): الفصل الثالث — اللافلزات ومركباتها'},
      {href:'ch12-metals-2027.html', title:'⚗️ امتحان الكيمياء (12): الفصل الثالث — الفلزات ومركباتها'},
      {href:'ch13-organic-2027.html', title:'⚗️ امتحان الكيمياء (13): الفصل الرابع — المركبات العضوية'}
    ]},
    { after:'ch13-organic-2027.html', fallback:'chem4-review-2027.html', attr:'data-msps', list:[
      {href:'ps11-individual-differences-2027.html', title:'🧠 امتحان علم النفس (11): الفروق الفردية والذكاءات'},
      {href:'ps12-mental-health-2027.html', title:'🧠 امتحان علم النفس (12): الصحة النفسية وجودة الحياة'},
      {href:'ps13-social-psychology-2027.html', title:'🧠 امتحان علم النفس (13): نحن والمجتمع'}
    ]}
  ];
  var NOTE = 'تانية بكالوريا 2027 • اختياري ومقالي • تصحيح فوري مع الإجابات النموذجية.';
  function cardFor(href){
    var scope = document.getElementById('exams') || document;
    var links = scope.querySelectorAll('a[href="' + href + '"]');
    for (var i = 0; i < links.length; i++) {
      var c = links[i].closest ? links[i].closest('.card') : null;
      if (c) return c;
    }
    return null;
  }
  function add(){
    for (var g = 0; g < GROUPS.length; g++) {
      var G = GROUPS[g];
      var prev = cardFor(G.after) || (G.fallback ? cardFor(G.fallback) : null);
      if (!prev || !prev.parentNode) continue;
      for (var i = 0; i < G.list.length; i++) {
        var c = G.list[i];
        if (document.querySelector('a[href="' + c.href + '"]')) { prev = cardFor(c.href) || prev; continue; }
        var d = document.createElement('div');
        d.className = 'card';
        d.setAttribute(G.attr, '1');
        d.style.borderColor = '#1f6b43';
        d.innerHTML = '<div class="row"><h2>' + c.title + '</h2><span class="tag">جديد</span></div>' +
          '<p class="smallnote">' + NOTE + '</p>' +
          '<a class="btn greenbtn full" href="' + c.href + '" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none">ابدأ الامتحان ›</a>';
        prev.parentNode.insertBefore(d, prev.nextSibling);
        prev = d;
      }
    }
  }
  var _n=0, _iv=setInterval(function(){ add(); if(++_n>40) clearInterval(_iv); }, 1500); add(); setTimeout(add, 900);
})();

/* ===== المدرّس: رسالة نفاد الميزانية بشكل صريح ===== */
(function(){
  if (window.__msTutorBudgetMsg) return; window.__msTutorBudgetMsg = 1;
  var of = window.fetch;
  if (typeof of !== 'function') return;
  function paint(why){
    var n = 0;
    var t = setInterval(function(){
      var c = document.getElementById('t5ai');
      if (c) {
        c.innerHTML = '<div style="color:#2ee6a6;font-weight:800;font-size:13px;margin-bottom:6px">المدرّس الذكي</div>' +
          '<div style="color:#f3f2ff;font-size:13.5px;line-height:1.9">' + why + ' جرّب تاني بكرة بإذن الله.</div>' +
          '<div style="color:#aeb4dc;font-size:12px;margin-top:6px">المدرّس العادي والامتحانات شغالين عادي.</div>';
      }
      if (++n > 25) clearInterval(t);
    }, 120);
  }
  window.fetch = function(u, o){
    var p = of.apply(this, arguments);
    try {
      var url = String(u && u.url ? u.url : u);
      if (url.indexOf('mahmoud-study-ai') < 0) return p;
      return p.then(function(r){
        if (!r || r.status !== 429) return r;
        try {
          r.clone().json().then(function(j){
            var err = (j && j.error) || '';
            if (err !== 'daily_limit' && err !== 'busy_today') return;
            var why = err === 'daily_limit'
              ? 'وصلت لحد رسايلك النهاردة (' + ((j && j.limit) || 20) + ' رسالة).'
              : 'الخدمة وصلت حدها النهاردة.';
            paint(why);
          }).catch(function(){});
        } catch (e) {}
        return r;
      });
    } catch (e) { return p; }
  };
})();

/* ===== رسايل الإدارة: صندوق لكل طالب (مقروء/جديد) + إرسال من لوحة الإدارة ===== */
(function(){
  if (window.__msAdminMsgs) return; window.__msAdminMsgs = 1;
  var SB = 'https://zxlcseftismsoztaadiw.supabase.co';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';
  var tries = 0, MSGS = [], READS = {};

  function tok(){ try { var o = JSON.parse(localStorage.getItem('ms_sess')||'{}'); return o.a || ''; } catch(e){ return ''; } }
  function me(){ try { return JSON.parse(localStorage.getItem('ms_user')||'{}'); } catch(e){ return {}; } }
  function hdr(){ var t = tok(); return { apikey: KEY, Authorization: 'Bearer ' + (t || KEY), 'content-type': 'application/json', Prefer: 'return=representation' }; }
  function api(path, opts){ return fetch(SB + '/rest/v1/' + path, Object.assign({ headers: hdr() }, opts||{})); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  function dt(iso){ try { var d=new Date(iso); return d.toLocaleDateString('ar-EG',{day:'numeric',month:'short'}) + ' • ' + d.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}); } catch(e){ return ''; } }

  /* ---------- styles ---------- */
  var css = '#msxMsgOv{position:fixed;inset:0;z-index:99999;background:rgba(5,6,20,.72);display:none;align-items:flex-end;justify-content:center}' +
    '#msxMsgOv.on{display:flex}' +
    '#msxMsg{width:100%;max-width:520px;max-height:86vh;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#15183a;border:1px solid #2e3470;border-radius:22px 22px 0 0;padding:16px 16px 108px;color:#f3f2ff;font-family:inherit;direction:rtl}' +
    '#msxMsg h3{margin:0 0 4px;font-size:17px;color:#f3f2ff}' +
    '#msxMsg .sub{color:#aeb4dc;font-size:12.5px;margin:0 0 12px}' +
    '#msxMsg .card{background:#12152f;border:1px solid #2e3470;border-radius:16px;padding:12px;margin-top:10px}' +
    '#msxMsg button{border:none;border-radius:12px;padding:11px 14px;font-weight:800;font-family:inherit;font-size:13.5px;cursor:pointer}' +
    '#msxMsg .go{background:#2ee6a6;color:#06251c}' +
    '#msxMsg .x{background:transparent;color:#aeb4dc;font-size:20px;padding:0 6px}' +
    '#msxMsg .m{display:block;width:100%;text-align:right;background:#12152f;border:1px solid #2e3470;border-radius:16px;padding:12px;margin-top:10px;color:#f3f2ff}' +
    '#msxMsg .m b{font-size:14px}' +
    '#msxMsg .m .t{color:#aeb4dc;font-size:11.5px;margin-top:4px}' +
    '#msxMsg .dot{display:inline-block;width:9px;height:9px;border-radius:99px;background:#2ee6a6;margin-left:6px}' +
    '#msxMsg .body{color:#f3f2ff;font-size:14px;line-height:1.95;white-space:pre-wrap;margin-top:8px}' +
    '#msxMsg .back{background:#1c2050;color:#dfe3ff;border:1px solid #2e3470}' +
    '#msxMsg .err{color:#ffb4b4;font-size:12.5px;margin-top:8px}';
  if (!document.getElementById('msxMsgCss')) { var st = document.createElement('style'); st.id='msxMsgCss'; st.textContent=css; document.head.appendChild(st); }

  function imp(el,p,v){ if(el) el.style.setProperty(p,v,'important'); }
  function paint(){
    var b = document.getElementById('msxMsg'); if(!b) return;
    imp(b,'background','#15183a'); imp(b,'color','#f3f2ff'); imp(b,'border','1px solid #2e3470');
    imp(b,'border-radius','22px 22px 0 0'); imp(b,'padding','16px 16px 108px'); imp(b,'direction','rtl');
    Array.prototype.forEach.call(b.querySelectorAll('.m'), function(x){ imp(x,'background','#12152f'); imp(x,'border','1px solid #2e3470'); imp(x,'color','#f3f2ff'); imp(x,'border-radius','16px'); });
    Array.prototype.forEach.call(b.querySelectorAll('.card'), function(x){ imp(x,'background','#12152f'); imp(x,'border','1px solid #2e3470'); imp(x,'border-radius','16px'); });
    Array.prototype.forEach.call(b.querySelectorAll('button.go'), function(x){ imp(x,'background','#2ee6a6'); imp(x,'color','#06251c'); imp(x,'border-radius','12px'); });
    Array.prototype.forEach.call(b.querySelectorAll('button.back'), function(x){ imp(x,'background','#1c2050'); imp(x,'color','#dfe3ff'); imp(x,'border','1px solid #2e3470'); imp(x,'border-radius','12px'); });
    Array.prototype.forEach.call(b.querySelectorAll('.sub,.t'), function(x){ imp(x,'color','#aeb4dc'); });
    Array.prototype.forEach.call(b.querySelectorAll('.dot'), function(x){ imp(x,'background','#2ee6a6'); });
  }
  function ov(){
    var o = document.getElementById('msxMsgOv');
    if (o) return o;
    o = document.createElement('div'); o.id='msxMsgOv'; o.innerHTML='<div id="msxMsg"></div>';
    o.addEventListener('click', function(e){ if (e.target === o) close(); });
    document.body.appendChild(o); return o;
  }
  function close(){ var o=document.getElementById('msxMsgOv'); if(o) o.classList.remove('on'); }
  function render(html){ var b=document.getElementById('msxMsg'); if(b){ b.innerHTML=html; paint(); } }

  function load(){
    var u = me();
    if (!u.uid) return Promise.resolve();
    return Promise.all([
      api('msx_admin_msgs?select=id,title,body,created_at,target_uid&order=created_at.desc&limit=100').then(function(r){ return r.ok?r.json():[]; }).catch(function(){ return []; }),
      api('msx_admin_msg_reads?select=msg_id&uid=eq.' + encodeURIComponent(u.uid)).then(function(r){ return r.ok?r.json():[]; }).catch(function(){ return []; })
    ]).then(function(res){
      MSGS = (res[0]||[]).filter(function(m){ return !m.target_uid || m.target_uid === u.uid; });
      READS = {};
      (res[1]||[]).forEach(function(x){ READS[x.msg_id] = 1; });
    });
  }
  function unread(){ var u=me(); return MSGS.filter(function(m){ return !READS[m.id] && (!m.target_uid || m.target_uid===u.uid); }).length; }

  function markRead(id){
    var u = me(); if (!u.uid || READS[id]) return;
    READS[id] = 1;
    api('msx_admin_msg_reads', { method:'POST', body: JSON.stringify([{ msg_id:id, uid:u.uid }]) }).catch(function(){});
    badge();
  }

  function list(){
    ov().classList.add('on');
    render('<div class="row" style="display:flex;justify-content:space-between;align-items:center"><h3>📨 رسايل الإدارة</h3><button class="x" id="msxMsgX">✕</button></div>' +
      '<p class="sub">رسايل من إدارة المنصة. الجديد عليه نقطة خضرا.</p>' +
      '<div id="msxMsgList"><p class="sub">بتحميل…</p></div>');
    var x = document.getElementById('msxMsgX'); if (x) x.onclick = close;
    load().then(function(){
      var box = document.getElementById('msxMsgList'); if (!box) return;
      if (!MSGS.length) { box.innerHTML = '<div class="card"><b>مفيش رسايل لحد دلوقتي</b><p class="sub" style="margin:6px 0 0">أول ما الإدارة تبعت رسالة هتلاقيها هنا.</p></div>'; paint(); return; }
      var h = '';
      MSGS.forEach(function(m){
        h += '<button class="m" data-id="' + esc(m.id) + '"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center">' +
          '<b>' + (READS[m.id] ? '' : '<span class="dot"></span>') + esc(m.title || 'رسالة من الإدارة') + '</b>' +
          '<span class="t">' + esc(dt(m.created_at)) + '</span></div>' +
          '<div class="t" style="margin-top:6px">' + esc(String(m.body||'').slice(0,70)) + (String(m.body||'').length>70?'…':'') + '</div></button>';
      });
      box.innerHTML = h; paint();
      Array.prototype.forEach.call(box.querySelectorAll('.m'), function(el){
        el.onclick = function(){ detail(el.getAttribute('data-id')); };
      });
    });
  }
  function detail(id){
    var m = null;
    for (var i=0;i<MSGS.length;i++) if (MSGS[i].id===id) m=MSGS[i];
    if (!m) return;
    render('<div style="display:flex;justify-content:space-between;align-items:center"><h3>' + esc(m.title || 'رسالة من الإدارة') + '</h3><button class="x" id="msxMsgX">✕</button></div>' +
      '<p class="sub">' + esc(dt(m.created_at)) + '</p>' +
      '<div class="card"><div class="body">' + esc(m.body||'') + '</div></div>' +
      '<div style="margin-top:12px"><button class="back" id="msxMsgBack">‹ كل الرسايل</button></div>');
    var x = document.getElementById('msxMsgX'); if (x) x.onclick = close;
    var b = document.getElementById('msxMsgBack'); if (b) b.onclick = list;
    markRead(id);
  }

  /* ---------- entry card in «المزيد» ---------- */
  function badge(){
    var e = document.querySelector('[data-msmsgs]'); if (!e) return;
    var n = unread();
    var tag = e.querySelector('.msxmsg-badge');
    if (n > 0) {
      if (!tag) { tag = document.createElement('b'); tag.className='msxmsg-badge gold'; tag.style.marginInlineStart='6px'; var h=e.querySelector('h2'); if(h) h.appendChild(tag); }
      tag.textContent = ' (' + n + ')';
    } else if (tag) { tag.remove(); }
  }
  function entry(){
    var more = document.getElementById('more');
    if (!more) return false;
    var ex = more.querySelector('[data-msmsgs]');
    if (!ex) {
      var anchor = more.querySelector('[data-msteams]') || more.querySelector('[data-mstools]');
      if (!anchor) {
        var items = more.querySelectorAll('.ar-entry');
        for (var i=0;i<items.length;i++) { if (/الصلوات/.test(items[i].textContent||'')) { anchor = items[i]; break; } }
      }
      if (!anchor || !anchor.parentNode) return false;
      var d = document.createElement('div');
      d.className = 'card ar-entry msx-card msv';
      d.setAttribute('data-msmsgs','1');
      d.style.cursor = 'pointer';
      d.innerHTML = '<div class="row"><h2>📨 رسايل الإدارة</h2><b class="gold">›</b></div>' +
        '<p class="sub" style="margin:2px 0 0">رسايل وملاحظات من إدارة المنصة</p>';
      var open_ = function(ev){ try { if (ev) { ev.preventDefault(); ev.stopPropagation(); } } catch(e){} list(); };
      d.addEventListener('click', open_, true);
      d.addEventListener('pointerup', open_, true);
      anchor.parentNode.insertBefore(d, anchor.nextSibling);
    }
    load().then(badge);
    return true;
  }

  /* ---------- admin composer (inside لوحة الإدارة) ---------- */
  function composer(){
    var admin = document.getElementById('admin');
    if (!admin || admin.querySelector('[data-msmsgcompose]')) return !!admin;
    var anchorCard = null;
    var ta = document.getElementById('announcementText');
    if (ta) anchorCard = ta.closest('.card');
    if (!anchorCard) return false;
    var d = document.createElement('div');
    d.className = 'card';
    d.setAttribute('data-msmsgcompose','1');
    d.innerHTML = '<h2>📨 رسالة لصندوق الطالب</h2>' +
      '<p class="smallnote">بتوصل في «رسايل الإدارة» جوه «المزيد»، وبتتعلّم مقروءة لما الطالب يفتحها.</p>' +
      '<label>العنوان</label><input id="msxMsgTitle" placeholder="مثال: موعد امتحان الشهر" style="width:100%">' +
      '<label>نص الرسالة</label><textarea id="msxMsgBody" rows="3" placeholder="اكتب الرسالة…" style="width:100%"></textarea>' +
      '<label>لطالب معيّن؟ (سيبه فاضي = كل الطلاب)</label>' +
      '<div style="display:flex;gap:8px;margin-top:6px"><input id="msxMsgWho" placeholder="اسم الطالب" style="flex:1"><button class="btn ghost" id="msxMsgFind" type="button">ابحث</button></div>' +
      '<div id="msxMsgWhoList"></div>' +
      '<div style="margin-top:10px"><button class="btn full greenbtn" id="msxMsgSend" type="button">ابعت الرسالة</button></div>' +
      '<div id="msxMsgOut" class="smallnote" style="margin-top:8px"></div>';
    anchorCard.parentNode.insertBefore(d, anchorCard.nextSibling);

    var chosen = null;
    var out = function(t, ok){ var o=document.getElementById('msxMsgOut'); if(o){ o.textContent=t; o.style.color = ok? '#2ee6a6':'#ffb4b4'; } };

    document.getElementById('msxMsgFind').onclick = function(){
      var q = String(document.getElementById('msxMsgWho').value||'').trim();
      var box = document.getElementById('msxMsgWhoList');
      if (!q) { box.innerHTML=''; chosen=null; return; }
      box.innerHTML = '<p class="smallnote">بيدوّر…</p>';
      api('docs?select=id,data&coll=eq.publicScores&data->>name=ilike.*' + encodeURIComponent(q) + '*&limit=8')
        .then(function(r){ return r.ok?r.json():[]; })
        .then(function(rows){
          if (!rows.length) { box.innerHTML = '<p class="smallnote">مفيش طالب بالاسم ده.</p>'; return; }
          box.innerHTML = rows.map(function(r){
            var d2 = r.data||{}; var uid = d2.uid || r.id;
            return '<button type="button" class="btn ghost small msxpick" data-uid="' + esc(uid) + '" data-name="' + esc(d2.name||'') + '" style="margin-top:6px">' + esc(d2.name||uid) + '</button>';
          }).join(' ');
          Array.prototype.forEach.call(box.querySelectorAll('.msxpick'), function(b){
            b.onclick = function(){ chosen = { uid:b.getAttribute('data-uid'), name:b.getAttribute('data-name') }; out('هتتبعت لـ ' + chosen.name, true); };
          });
        }).catch(function(){ box.innerHTML = '<p class="smallnote">تعذر البحث.</p>'; });
    };

    document.getElementById('msxMsgSend').onclick = function(){
      var title = String(document.getElementById('msxMsgTitle').value||'').trim();
      var body = String(document.getElementById('msxMsgBody').value||'').trim();
      if (!title && !body) return out('اكتب عنوان أو نص الأول.');
      var u = me();
      out('بيبعت…', true);
      api('msx_admin_msgs', { method:'POST', body: JSON.stringify([{ title: title || 'رسالة من الإدارة', body: body, target_uid: chosen? chosen.uid : null, author_uid: u.uid || null }]) })
        .then(function(r){ if (!r.ok) return r.text().then(function(t){ throw new Error(t.slice(0,140)); }); return r.json(); })
        .then(function(){
          document.getElementById('msxMsgTitle').value=''; document.getElementById('msxMsgBody').value=''; document.getElementById('msxMsgWho').value='';
          document.getElementById('msxMsgWhoList').innerHTML=''; chosen=null;
          out('اتبعتت ✓', true);
        }).catch(function(e){ out('تعذر الإرسال: ' + (e && e.message ? e.message : e)); });
    };
    return true;
  }

  function tick(){
    var ok1 = entry();
    var ok2 = composer();
    if (ok1 && ok2 && ++tries > 3) { /* keep interval for admin panel lazily rendered */ }
    if (++tries > 400) clearInterval(iv);
  }
  window.__msxOpenMsgs = list;
  var iv = setInterval(function(){ tick(); if (tries > 40) clearInterval(iv); }, 1500);
  tick();
})();


/* ===== الإشعارات: إضافة رسايل الإدارة + الامتحانات الجديدة جوه جرس الإشعارات ===== */
(function(){
  if (window.__msNotifPlus) return; window.__msNotifPlus = 1;
  var SB = 'https://zxlcseftismsoztaadiw.supabase.co';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';
  var SEEN_KEY = 'msx_exams_seen_v1';
  function tok(){ try { var o = JSON.parse(localStorage.getItem('ms_sess')||'{}'); return o.a || ''; } catch(e){ return ''; } }
  function hdr(){ var t = tok(); return { apikey: KEY, Authorization: 'Bearer ' + (t || KEY) }; }
  function get(path){ return fetch(SB + '/rest/v1/' + path, { headers: hdr() }).then(function(r){ return r.ok ? r.json() : []; }).catch(function(){ return []; }); }

  function augment(){
    var body = document.getElementById('modalBody');
    if (!body || body.querySelector('[data-msnotifplus]')) return;
    var sec = document.createElement('div');
    sec.setAttribute('data-msnotifplus','1');
    sec.style.cssText = 'margin-top:14px;border-top:1px solid rgba(255,255,255,.14);padding-top:10px;direction:rtl;text-align:right';
    sec.innerHTML = '<div style="font-weight:800;font-size:14px;margin-bottom:6px">📨 رسايل الإدارة</div>' +
      '<div id="msxNotifMsg" style="color:#c9cdea;font-size:12.5px">بيفحص…</div>' +
      '<button class="btn full" id="msxNotifOpen" type="button" style="margin-top:8px;background:#2ee6a6;color:#06251c;font-weight:800">افتح صندوق الرسايل</button>' +
      '<div id="msxNotifExams" style="color:#c9cdea;font-size:12.5px;margin-top:10px"></div>';
    body.appendChild(sec);
    var b = document.getElementById('msxNotifOpen');
    if (b) {
      var force = function(){
        b.style.setProperty('background','#2ee6a6','important');
        b.style.setProperty('color','#06251c','important');
        b.style.setProperty('font-weight','800','important');
        b.style.setProperty('border','1px solid #16a978','important');
        b.style.setProperty('border-radius','14px','important');
      };
      force();
      var fc = 0, ft = setInterval(function(){ force(); if (++fc > 20) clearInterval(ft); }, 150);
    }
    if (b) b.onclick = function(){ try { document.getElementById('modal').classList.remove('show'); } catch(e){} if (window.__msxOpenMsgs) window.__msxOpenMsgs(); };

    Promise.all([
      get('msx_admin_msgs?select=id,target_uid&limit=100'),
      get('msx_admin_msg_reads?select=msg_id&limit=500'),
      get('docs?select=id&coll=eq.publicHtmlExams&limit=1000')
    ]).then(function(res){
      var msgs = res[0]||[], reads = res[1]||[], exams = res[2]||[];
      var seen = {}; reads.forEach(function(r){ seen[r.msg_id]=1; });
      var me = {}; try { me = JSON.parse(localStorage.getItem('ms_user')||'{}'); } catch(e){}
      var unread = msgs.filter(function(m){ return !seen[m.id] && (!m.target_uid || m.target_uid === me.uid); }).length;
      var el = document.getElementById('msxNotifMsg');
      if (el) el.textContent = unread ? ('عندك ' + unread + ' رسالة جديدة من الإدارة') : 'مفيش رسايل جديدة';

      var lastSeen = 0;
      try { lastSeen = parseInt(localStorage.getItem(SEEN_KEY), 10) || 0; } catch(e){}
      var now = exams.length;
      var ex = document.getElementById('msxNotifExams');
      if (ex) {
        if (lastSeen && now > lastSeen) ex.textContent = '📚 اتضاف ' + (now - lastSeen) + ' امتحان جديد من آخر زيارة';
        else if (!lastSeen) ex.textContent = '📚 عندك ' + now + ' امتحان في المكتبة';
        else ex.textContent = '📚 مفيش امتحانات جديدة';
      }
      try { localStorage.setItem(SEEN_KEY, String(now)); } catch(e){}
    });
  }

  function wrap(){
    if (typeof window.openNotifications !== 'function' || window.openNotifications.__msPlus) return false;
    var orig = window.openNotifications;
    var w = function(){ var r = orig.apply(this, arguments); setTimeout(augment, 60); return r; };
    w.__msPlus = 1;
    window.openNotifications = w;
    return true;
  }
  var n = 0;
  if (!wrap()) { var t = setInterval(function(){ if (wrap() || ++n > 120) clearInterval(t); }, 500); }
})();

/* ===== اتساق بصري: توحيد الحواف والمقاسات بين الصفحات ===== */
(function(){
  if (window.__msConsist) return; window.__msConsist = 1;
  function set(el, prop, val){ try { el.style.setProperty(prop, val, 'important'); } catch(e){} }
  function norm(){
    ['forum','tools'].forEach(function(id){
      var p = document.getElementById(id);
      if (!p) return;
      Array.prototype.forEach.call(p.querySelectorAll('h1'), function(h){ set(h,'font-size','26px'); set(h,'font-weight','800'); set(h,'line-height','1.35'); });
      Array.prototype.forEach.call(p.querySelectorAll('h2'), function(h){ set(h,'font-size','16.5px'); set(h,'font-weight','800'); });
      Array.prototype.forEach.call(p.querySelectorAll('.card'), function(c){ set(c,'border-radius','22px'); set(c,'padding','16px'); });
      if (id === 'forum') {
        var card = p.querySelector('.chat-card');
        var list = document.getElementById('forumPosts');
        var emo = p.querySelector('.v3-emo');
        var comp = p.querySelector('.chat-compose');
        var bg = '#15183a';
        try {
          var e2 = card;
          while (e2 && e2 !== document.documentElement) {
            var c2 = getComputedStyle(e2).backgroundColor || '';
            var m2 = c2.match(/rgba?\(([^)]+)\)/);
            if (m2) { var q = m2[1].split(',').map(parseFloat); if (q.length === 3 || (q.length === 4 && q[3] > 0.85)) { bg = c2; break; } }
            e2 = e2.parentElement;
          }
        } catch (e) {}
        if (card) { set(card,'display','flex'); set(card,'flex-direction','column'); set(card,'max-height', (window.innerWidth >= 760 ? 'calc(100vh - 250px)' : 'calc(100vh - 350px)')); set(card,'min-height','320px'); }
        if (list) { set(list,'flex','1 1 auto'); set(list,'min-height','0'); set(list,'max-height','none'); set(list,'overflow-y','auto'); set(list,'overscroll-behavior','contain'); }
        if (emo) { set(emo,'background',bg); set(emo,'position','relative'); set(emo,'z-index','2'); set(emo,'flex','0 0 auto'); }
        if (comp) { set(comp,'background',bg); set(comp,'position','relative'); set(comp,'z-index','3'); set(comp,'flex','0 0 auto'); }
        if (list && !list.__msStick) {
          list.__msStick = 1;
          var nearBottom = function(){ return (list.scrollHeight - list.scrollTop - list.clientHeight) < 90; };
          var stick = true;
          list.addEventListener('scroll', function(){ stick = nearBottom(); }, { passive: true });
          var pin = function(){
            var k = 0;
            var t2 = setInterval(function(){ try { list.scrollTop = list.scrollHeight; } catch (e4) {} if (++k > 15) clearInterval(t2); }, 100);
          };
          try {
            new MutationObserver(function(){ if (stick) pin(); }).observe(list, { childList: true });
          } catch (e3) {}
          pin();
        }
      }
      Array.prototype.forEach.call(p.querySelectorAll('.btn'), function(b){
        var small = b.classList.contains('small');
        set(b,'border-radius','999px'); set(b,'padding', small ? '8px 14px' : '11px 16px');
        set(b,'font-size', small ? '12.5px' : '13.5px'); set(b,'font-weight','800');
      });
    });
  }
  var n = 0;
  var iv = setInterval(function(){ norm(); if (++n > 40) clearInterval(iv); }, 1500);
  norm();
})();


/* ===== تسجيل الخروج: زر واضح + تأكيد قبل الخروج ===== */
(function(){
  if (window.__msLogoutFix) return; window.__msLogoutFix = 1;
  function styleBtn(){
    var btns = document.querySelectorAll('#settings button');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (!/تسجيل الخروج/.test(b.textContent || '')) continue;
      try {
        b.style.setProperty('background','#e5484d','important');
        b.style.setProperty('color','#ffffff','important');
        b.style.setProperty('border','1px solid #c93a3f','important');
        b.style.setProperty('border-radius','999px','important');
        b.style.setProperty('font-weight','800','important');
        b.style.setProperty('padding','13px 16px','important');
        var kids = b.querySelectorAll('*');
        for (var k = 0; k < kids.length; k++) { try { kids[k].style.setProperty('color','#ffffff','important'); } catch (e2) {} }
      } catch (e) {}
    }
  }
  function wrap(){
    if (typeof window.studentLogout !== 'function' || window.studentLogout.__msConfirm) return false;
    var orig = window.studentLogout;
    var w = function(){
      var ok = true;
      try { ok = window.confirm('تسجيل الخروج من الحساب؟ بياناتك ودرجاتك محفوظة وهتلاقيها لما تدخل تاني.'); } catch (e) { ok = true; }
      if (!ok) return;
      return orig.apply(this, arguments);
    };
    w.__msConfirm = 1;
    window.studentLogout = w;
    return true;
  }
  var n = 0;
  var iv = setInterval(function(){ styleBtn(); wrap(); if (++n > 60) clearInterval(iv); }, 1000);
  styleBtn(); wrap();
})();

/* ===== الفريق: قراءة من ملف الطالب + سطر «فريقي» في الإعدادات ===== */
(function(){
  if (window.__msTeamOnce) return; window.__msTeamOnce = 1;
  var SB = 'https://zxlcseftismsoztaadiw.supabase.co/rest/v1/docs';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';
  function uid(){
    try { var u = JSON.parse(localStorage.getItem('ms_user') || 'null'); if (u && (u.uid || u.id)) return String(u.uid || u.id); } catch (e) {}
    return null;
  }
  function tok(){ try { return (JSON.parse(localStorage.getItem('ms_sess') || 'null') || {}).a || null; } catch (e) { return null; } }
  function skipKey(u){ return 'msx_team_pick_v2:' + (u || 'anon'); }
  function skipped(u){ try { return localStorage.getItem(skipKey(u)); } catch (e) { return null; } }
  function markSkip(u){ try { localStorage.setItem(skipKey(u), 'skip'); } catch (e) {} }
  function label(t){ return t === 'boys' ? 'فريق الأولاد' : (t === 'girls' ? 'فريق البنات' : ''); }

  function readTeam(cb){
    var u = uid(), t = tok();
    if (!u || !t) { cb(null, false); return; }
    var url = SB + '?path=eq.' + encodeURIComponent('users/' + u + '/learning/gamify') + '&select=data&limit=1';
    fetch(url, { headers: { apikey: KEY, Authorization: 'Bearer ' + t } })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(rows){ var d = rows && rows[0] && rows[0].data; cb((d && d.team) || null, true); })
      .catch(function(){ cb(null, false); });
  }

  function findPicker(){
    var bs = document.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      if (!/فريق البنات/.test(bs[i].textContent || '')) continue;
      var el = bs[i], depth = 0;
      while (el && depth < 6) {
        if (/فريق الأولاد/.test(el.textContent || '')) return el;
        el = el.parentElement; depth++;
      }
    }
    return null;
  }
  function dismissBtn(p){
    var bs = p.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) { if (/بعدين|تعديل|لاحق/.test(bs[i].textContent || '')) return bs[i]; }
    return null;
  }
  function wire(p){
    var bs = p.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      if (b.__msW) continue;
      b.__msW = 1;
      (function(btn){
        btn.addEventListener('click', function(){
          var t = btn.textContent || '';
          if (/بعدين|تعديل|لاحق/.test(t)) { markSkip(uid()); }
          setTimeout(function(){ window.__msTeamRefresh = 1; }, 1500);
        }, true);
      })(b);
    }
  }
  function tick(){
    var p = findPicker(); if (!p) return;
    var team = window.__msTeamVal;
    if (team || skipped(uid())) {
      if (p.__msDismissed) return;
      var d = dismissBtn(p);
      if (d) { p.__msDismissed = 1; try { d.click(); } catch (e) {} }
      return;
    }
    wire(p);
  }

  function row(){
    var s = document.getElementById('settings'); if (!s) return;
    var exist = s.querySelector('[data-msteamrow]');
    var team = window.__msTeamVal;
    if (!team) { if (exist) exist.remove(); return; }
    if (exist) { var v = exist.querySelector('[data-msteamval]'); if (v && v.textContent !== label(team)) v.textContent = label(team); return; }
    var logout = null, bs = s.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) { if (/تسجيل الخروج/.test(bs[i].textContent || '')) { logout = bs[i]; break; } }
    if (!logout || !logout.parentNode) return;
    var el = document.createElement('div');
    el.setAttribute('data-msteamrow', '1');
    el.className = 'msv';
    el.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0 4px;padding:12px 14px;border-radius:16px;border:1px solid rgba(126,247,224,.28);background:transparent;color:inherit;font-weight:700';
    el.innerHTML = '<span>فريقي: <b data-msteamval>' + label(team) + '</b></span><button type="button" data-msteamchg style="border:1px solid rgba(126,247,224,.45);background:rgba(46,230,200,.16);color:#12a894;border-radius:999px;padding:8px 14px;font-weight:800;font-family:inherit;cursor:pointer">تغيير</button>';
    el.querySelector('[data-msteamchg]').addEventListener('click', function(){
      var ok = true;
      try { ok = window.confirm('تغيير الفريق؟ هتختار فريقك من جديد.'); } catch (e) { ok = true; }
      if (!ok) return;
      try { localStorage.removeItem(skipKey(uid())); } catch (e) {}
      if (typeof window.teamPicker === 'function') { try { window.teamPicker(); return; } catch (e) {} }
      try { location.reload(); } catch (e) {}
    });
    logout.parentNode.insertBefore(el, logout);
  }

  var last = 0;
  function refresh(force){
    var now = Date.now();
    if (!force && now - last < 15000) return;
    last = now;
    readTeam(function(t, ok){ window.__msTeamVal = t; window.__msTeamOk = ok; row(); tick(); });
  }
  var n = 0;
  var iv = setInterval(function(){
    if (window.__msTeamRefresh) { window.__msTeamRefresh = 0; refresh(true); }
    refresh(false); tick(); row();
    if (++n > 900) clearInterval(iv);
  }, 1500);
  refresh(true);
})();

/* ===== بحث المنتدي: تصفية الرسائل الظاهرة (واجهة بس) ===== */
(function(){
  if (window.__msForumSearch) return; window.__msForumSearch = 1;
  var q = '';
  function list(){ return document.getElementById('forumPosts'); }
  function apply(){
    var l = list(); if (!l) return;
    var msgs = l.querySelectorAll('.chat-message');
    var shown = 0;
    for (var i = 0; i < msgs.length; i++) {
      var m = msgs[i];
      var hit = !q || (m.textContent || '').indexOf(q) >= 0;
      m.style.display = hit ? '' : 'none';
      if (hit) shown++;
    }
    var note = l.querySelector('[data-msnores]');
    var appSays = (l.innerText || '').indexOf('لا توجد نتائج') >= 0;
    if (q && !shown && !appSays) {
      if (!note) { note = document.createElement('div'); note.setAttribute('data-msnores','1'); note.style.cssText = 'padding:18px 12px;text-align:center;opacity:.75;font-weight:700'; l.appendChild(note); }
      note.textContent = 'مفيش رسائل فيها «' + q + '»';
    } else if (note) { note.remove(); }
  }
  function wire(){
    var inp = document.querySelector('#forum input[placeholder*="ابحث"]');
    if (inp && !inp.__msQ) {
      inp.__msQ = 1;
      inp.addEventListener('input', function(){ q = (inp.value || '').trim(); apply(); });
    }
    if (q) apply();
  }
  var n = 0;
  var iv = setInterval(function(){ wire(); if (++n > 600) clearInterval(iv); }, 1500);
  wire();
})();

(function(){
  if (window.__msExamPaging) { try{ window.__msExamPagingRender(); }catch(e){} return 'already'; }
  window.__msExamPaging = 1;
  var STEP = 40, shown = STEP, sig = '';
  if (!document.getElementById('msPageCss')) {
    var st = document.createElement('style'); st.id = 'msPageCss';
    st.textContent = '.ms-hide{display:none !important}#msPageBar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:14px auto 4px;padding:12px 14px;border-radius:16px;border:1px solid rgba(126,247,224,.28);font-weight:700;max-width:1100px}#msPageBar button{border:1px solid rgba(126,247,224,.45);background:rgba(46,230,200,.16);color:#12a894;border-radius:999px;padding:10px 18px;font-weight:800;font-family:inherit;cursor:pointer}';
    document.head.appendChild(st);
  }
  function cards(){
    var p = document.getElementById('exams'); if (!p) return [];
    return Array.prototype.filter.call(p.children, function(el){ return el.classList && el.classList.contains('card'); });
  }
  function appHidden(c){
    if (c.style.display === 'none') return true;
    if (c.classList && c.classList.contains('msfx')) return true;
    if (c.classList && c.classList.contains('ms-hide')) return false;
    try { return getComputedStyle(c).display === 'none'; } catch (e) { return false; }
  }
  function render(){
    var p = document.getElementById('exams'); if (!p || !p.parentElement) return;
    var cs = cards(); if (!cs.length) return;
    var appVis = cs.filter(function(c){ return !appHidden(c); });
    var s = appVis.length + '|' + (appVis[0] ? (appVis[0].textContent || '').slice(0, 24) : '');
    if (s !== sig) { sig = s; shown = STEP; }
    var seen = 0;
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i];
      if (appHidden(c) && !c.classList.contains('ms-hide')) { c.classList.remove('ms-hide'); continue; }
      if (seen < shown) c.classList.remove('ms-hide'); else c.classList.add('ms-hide');
      seen++;
    }
    var bar = document.getElementById('msPageBar');
    if (appVis.length <= STEP) { if (bar) bar.remove(); return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'msPageBar'; }
    if (bar.parentElement !== p.parentElement) p.parentElement.insertBefore(bar, p.nextSibling);
    var shownNow = Math.min(shown, appVis.length);
    bar.innerHTML = '<span>بتشوف ' + shownNow + ' من ' + appVis.length + '</span>';
    if (shownNow < appVis.length) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = 'حمّل المزيد';
      b.addEventListener('click', function(){ shown = Math.min(shown + STEP, cards().length); render(); });
      bar.appendChild(b);
    }
  }
  window.__msExamPagingRender = render;
  var mo = new MutationObserver(function(){ clearTimeout(window.__msPageT); window.__msPageT = setTimeout(render, 150); });
  function attach(){
    var p = document.getElementById('exams');
    if (p && !p.__msObs) { p.__msObs = 1; mo.observe(p, { childList: true, attributes: true, attributeFilter: ['style','class'], subtree: true }); }
    render();
  }
  var n = 0; var iv = setInterval(function(){ attach(); if (++n > 400) clearInterval(iv); }, 1500);
  attach();
  return 'ok';
})()
