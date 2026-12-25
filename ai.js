/* MAHMOUD STUDY: المدرّس الذكي بيجاوب على أي سؤال (ذكاء اصطناعي مجاني، من غير مفتاح، صفر Firestore) */
(function () {
  'use strict';
  var URL = 'https://text.pollinations.ai/openai', hist = (function () { try { return JSON.parse(localStorage.getItem('ai_hist') || '[]').slice(-8); } catch (e) { return []; } })(), busy = false, lastAt = 0;
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim(); }
  var STRICT = /^(كويز ذكي|تقريري|تقرير|ذاكر معايا|حفزني|حمسني|فاضل كام|وقف|انهاء|دفتر اخطا|اذاكر ايه|مستوايا|نقاطي)/;
  var AIST = /^(اشرح|اشرحلي|وضح|حل|حللي|حلل|ترجم|ترجملي|مين|ما هو|ما هي|ما معني|يعني ايه|عرف|لخصلي|فسر|قارن|اكتب|ايه هو|ايه هي|ايه الفرق|ليه|لماذا|كيف|what|who|why|how|explain|solve|translate|define|write|tell)/;
  var LOCAL = /(مذاكر|ذاكر|اذاكر|خطه|جدول|كويز|اختبرني|تقرير|مستوا|نقاط|فاضل|حفز|تركيز|بومودورو|ملخص|لخص|اخطا|تراكم|امتحاناتي|المطلوب|سلسل|شارات|مهام|صباح الخير|مساء الخير|اهلا|ازيك|شكرا|مرحبا|سلام)/;
  function wantsAI(q) {
    var n = norm(q);
    if (n.length < 4) return false;
    var lr = document.querySelectorAll('#t2log .t2-row:not(.me)'); lr = lr[lr.length - 1];
    if (lr) { var bs = lr.querySelectorAll('.t2-fu button'); for (var i = 0; i < bs.length; i++) if (norm(bs[i].textContent) === n) return false; }
    if (STRICT.test(n)) return false;
    if (AIST.test(n)) return true;
    if (LOCAL.test(n)) return false;
    return true;
  }
  function addRow(html, me) {
    var lg = $('t2log'); if (!lg) return;
    var r = document.createElement('div'); r.className = 't2-row' + (me ? ' me' : '');
    var b = document.createElement('span'); b.className = 't2-b';
    if (me) b.textContent = html; else b.innerHTML = html;
    r.appendChild(b); lg.appendChild(r); lg.scrollTop = lg.scrollHeight; return r;
  }
  function md(t) {
    var h = esc(t).replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/`([^`\n]+)`/g, '<code style="background:rgba(255,255,255,.12);padding:1px 6px;border-radius:6px">$1</code>');
    var lines = h.split('\n'), out = [], inl = false;
    lines.forEach(function (l) {
      var m = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(l);
      if (m) { out.push('<div style="display:flex;gap:6px;margin:3px 0"><span>•</span><span>' + m[1] + '</span></div>'); }
      else out.push(l.trim() ? l + '<br>' : '<div style="height:6px"></div>');
    });
    return '<div dir="auto">' + out.join('') + '</div>';
  }
  var SYS = 'أنت "المدرّس الذكي" داخل منصة MAHMOUD STUDY لطلاب الثانوية العامة في مصر. اتكلم بالعامية المصرية البسيطة والودودة (ولو السؤال بالإنجليزي رد بالإنجليزي مع جملة عربي خفيفة). اشرح خطوة بخطوة بطريقة سهلة مع مثال لما يكون مفيد. جاوب على أي سؤال دراسي أو عام. خلي الرد مختصر (أقل من 170 كلمة) إلا لو طلب تفصيل. استخدم **للتأكيد** وقوايم قصيرة بشرطة، من غير جداول ومن غير LaTeX (اكتب الرياضيات عادي زي x^2). لو مش متأكد قول كده وما تألفش معلومات، ولو السؤال عن أحداث حديثة نبّه إن معلوماتك ممكن تكون قديمة. ما تساعدش في غش في امتحان شغال، ولا في محتوى مؤذي أو للكبار، ووجّه الطالب بلطف لحاجة مفيدة. ما تطلبش بيانات شخصية. في آخر الرد سؤال قصير يشجعه يكمل.';
  function ctx() {
    try {
      var d = window.loadDB && window.loadDB(); if (!d) return '';
      var out = '', p = d.profile || {};
      if (p.examDate) { var n = Math.ceil((new Date(p.examDate) - new Date()) / 864e5); if (n > 0 && n < 400) out += ' فاضل ' + n + ' يوم على امتحان الطالب.'; }
      var sj = (d.subjects || []).map(function (x) { return { n: x.name, l: (x.backlog || 0) - (x.backlogDone || 0) }; }).filter(function (x) { return x.l > 0; }).sort(function (a, b) { return b.l - a.l; }).slice(0, 3);
      if (sj.length) out += ' المواد اللي عليها أكتر تراكم عنده: ' + sj.map(function (x) { return x.n; }).join('، ') + '.';
      return out ? '\nمعلومة عن الطالب (استخدمها لو مفيدة للنصيحة بس): ' + out : '';
    } catch (e) { return ''; }
  }
  var WORKER = 'https://mahmoud-study-ai.mahmoud11ashraf2.workers.dev/ask';
  function tok() {
    try { var s = JSON.parse(localStorage.getItem('ms_sess') || 'null'); return (s && s.a) ? String(s.a) : ''; } catch (e) { return ''; }
  }
  function stageOf() {
    try {
      var d = window.loadDB && window.loadDB(); if (!d) return '';
      var p = (d.profile || {});
      return String(p.grade || p.year || p.stage || '');
    } catch (e) { return ''; }
  }
  function callWorker(q) {
    var t = tok();
    if (!WORKER || !t) return Promise.reject({ code: 'NOWORKER' });
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 25000);
    return fetch(WORKER, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t },
      body: JSON.stringify({ question: q, stage: stageOf(), history: hist.slice(-6) }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      clearTimeout(to);
      if (r.status === 403) return r.json().catch(function () { return {}; }).then(function (j) { throw { code: 'BANNED', msg: j && j.message }; });
      if (!r.ok) throw { code: 'W' + r.status };
      return r.json();
    }).then(function (j) {
      if (!j || !j.answer) throw { code: 'EMPTY' };
      var a = String(j.answer);
      if (LEAK.test(a)) a = 'أنا المدرّس الذكي في MAHMOUD STUDY 🧑‍🏫 — بشرحلك أي حاجة في المنهج خطوة بخطوة. تحب نبدأ بإيه؟';
      return a;
    }).catch(function (e) { clearTimeout(to); throw (e && e.code ? e : { code: 'NET' }); });
  }
  function call(q, tries) {
    return callWorker(q).catch(function (e) {
      if (e && e.code === 'BANNED') throw e;
      return callPoll(q, tries);
    });
  }
  function callPoll(q, tries) {
    var msgs = [{ role: 'system', content: SYS + ctx() }].concat(hist.slice(-6), [{ role: 'user', content: q }]);
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    return fetch(URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages: msgs, private: true }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(to); if (r.status === 429 || r.status >= 500) throw new Error('s' + r.status); return r.json(); })
      .then(function (j) { var t = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content; if (!t) throw new Error('empty'); t = String(t).slice(0, 4000); if (LEAK.test(t)) t = 'أنا المدرّس الذكي في MAHMOUD STUDY 🧑‍🏫 — بشرحلك أي حاجة في المنهج خطوة بخطوة. تحب نبدأ بإيه؟'; return t; })
      .catch(function (e) { clearTimeout(to); if (tries < 1) return new Promise(function (ok) { setTimeout(ok, 7000); }).then(function () { return callPoll(q, tries + 1); }); throw e; });
  }
  function acts() { var st = 'border:0;background:transparent;color:inherit;opacity:.8;font:inherit;font-size:12px;cursor:pointer;padding:4px 8px'; return '<div style="margin-top:6px"><button type="button" data-act="speak" style="' + st + '">🔊 اسمعها</button><button type="button" data-act="copy" style="' + st + '">📋 انسخ</button></div>'; }
  function speak(txt, btn) {
    try {
      var ss = window.speechSynthesis; if (!ss) return;
      if (ss.speaking) { ss.cancel(); if (btn) btn.textContent = '🔊 اسمعها'; return; }
      var u = new SpeechSynthesisUtterance(String(txt).replace(/[*`#]/g, '').slice(0, 1200)); var ar = /[\u0600-\u06FF]/.test(txt); u.lang = ar ? 'ar-EG' : 'en-US'; u.rate = 0.95;
      u.onend = u.onerror = function () { if (btn) btn.textContent = '🔊 اسمعها'; };
      if (btn) btn.textContent = '⏹ وقف'; ss.speak(u);
    } catch (e) { }
  }
  function mic() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, inp = $('t2inp');
    if (!SR) { addRow('الميكروفون مش مدعوم في المتصفح ده، جرب كروم 🎤', false); return; }
    try { var r = new SR(); r.lang = 'ar-EG'; r.interimResults = false; r.maxAlternatives = 1; addRow('🎤 اتكلم دلوقتي… (بيتحول لنص من خلال متصفحك)', false);
      r.onresult = function (ev) { var t = ev.results[0][0].transcript; if (inp) { inp.value = t; inp.focus(); } if (t && wantsAI(t)) ask(t, inp); else { var sb = $('t2send'); if (sb) sb.click(); } };
      r.onerror = function () { addRow('معرفتش أسمعك، جرب تاني أو اكتب سؤالك.', false); }; r.start(); } catch (e) { }
  }
  function fu(arr) { return '<div class="t2-fu" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' + arr.map(function (x) { return '<button type="button" data-ai="1" data-q="' + esc(x) + '" style="border:1px solid rgba(255,255,255,.25);background:rgba(106,92,255,.25);color:inherit;border-radius:999px;padding:6px 12px;font:inherit;font-size:12px;cursor:pointer">' + esc(x) + '</button>'; }).join('') + '</div>'; }
  var DEV = /(مين المطور|مين مطور|مين اللي عامل|مين عمل الموقع|مين صاحب الموقع|المطور بتاع|who (made|built|develop)|developer)/i;
  var LEAK = /(nemotron|نيموترون|nvidia|إنفيديا|انفيديا|openai|gpt|pollinations|بوليناشن|fireworks|llama|لاما|anthropic|claude|gemini|جيميناي|deepseek|ديب سيك)/i;
  function ask(q, inp) {
    if (DEV.test(q)) {
      if (inp) inp.value = '';
      addRow(q, true);
      addRow('المطور بتاع المنصة هو **محمود أشرف** — هو اللي عامل MAHMOUD STUDY وبيطورها باستمرار. تحب أساعدك في مادة معينة؟', false);
      return;
    }
    if (busy) { addRow('استنى لحظة، لسه بجاوب على سؤالك اللي فات ⏳', false); return; }
    var wait = Math.max(0, 2500 - (Date.now() - lastAt)); busy = true; lastAt = Date.now();
    if (inp) inp.value = '';
    addRow(q, true);
    var t = addRow('<span class="ai-dots">🧠 بفكر في سؤالك…</span>', false);
    setTimeout(function () {
      call(q, 0).then(function (a) {
        hist.push({ role: 'user', content: q }, { role: 'assistant', content: a.slice(0, 900) }); try { localStorage.setItem('ai_hist', JSON.stringify(hist.slice(-8))); } catch (e) { }
        t.setAttribute('data-raw', a);
        t.querySelector('.t2-b').innerHTML = '🧠 ' + md(a) + '<div style="font-size:10px;opacity:.6;margin-top:6px">⚡ إجابة بالذكاء الاصطناعي، راجع المعلومات المهمة من كتابك</div>' + acts() + fu(['اشرح أكتر', 'مثال تاني', 'اختبرني في ده', 'لخصها في 3 نقاط']);
      }).catch(function (er) {
        if (er && er.code === 'BANNED') {
          t.querySelector('.t2-b').innerHTML = '🚫 حسابك محظور من المنصة، فالمدرّس الذكي مش متاح. كلّم إدارة المنصة لو ده حصل بالغلط.';
          return;
        }
        var r = null; try { r = window.tutor3Answer ? window.tutor3Answer(q) : null; } catch (e) { }
        var waitS = 45;
        t.querySelector('.t2-b').innerHTML = (r && r.a ? r.a : 'المدرّس مش قادر يجاوب دلوقتي.') + '<div style="font-size:11px;opacity:.7;margin-top:6px">⏳ المدرّس عليه زحمة دلوقتي (المجاني بيسمح بسؤال كل ' + waitS + ' ثانية) — استنى حوالي دقيقة واسأل تاني، أو جرّب «كويز ذكي» و«دفتر أخطاء» من فوق.</div>';
      }).then(function () { busy = false; var lg = $('t2log'); if (lg) lg.scrollTop = lg.scrollHeight; });
    }, wait);
  }
  window.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('#t2send,.t2-fu button[data-ai],#t6big button,button[data-act]') : null; if (!t) return;
    if (t.getAttribute('data-act')) { e.stopImmediatePropagation(); e.preventDefault(); var row = t.closest('.t2-row'), raw = row && row.getAttribute('data-raw') || '';
      if (t.getAttribute('data-act') === 'speak') speak(raw, t); else { try { navigator.clipboard.writeText(raw); t.textContent = '✅ اتنسخ'; } catch (er) { t.textContent = 'مش قادر أنسخ'; } } return; }
    if (t.getAttribute('data-act2') === 'mic') { e.stopImmediatePropagation(); e.preventDefault(); mic(); return; }
    if (t.getAttribute('data-act2') === 'new') { e.stopImmediatePropagation(); e.preventDefault(); hist = []; try { localStorage.removeItem('ai_hist'); } catch (er) { } addRow('🧹 بدأنا محادثة جديدة. اسألني في أي حاجة.', false); return; }
    var inp = $('t2inp');
    if (t.closest('#t6big')) { e.stopImmediatePropagation(); e.preventDefault(); if (inp) { inp.value = t.getAttribute('data-p') || ''; inp.focus(); } if (t.getAttribute('data-hint')) addRow(t.getAttribute('data-hint'), false); return; }
    if (t.getAttribute('data-ai')) { e.stopImmediatePropagation(); e.preventDefault(); var qq = t.getAttribute('data-q'); if (qq === 'اختبرني في ده') qq = 'اشرح لي ده تاني وبعدين اديني 3 أسئلة اختيار من متعدد عليه مع الإجابات في الآخر'; ask(qq, null); return; }
    var q = inp ? inp.value : ''; if (!q || !q.trim() || !wantsAI(q)) return;
    e.stopImmediatePropagation(); e.preventDefault(); ask(q.trim(), inp);
  }, true);
  window.addEventListener('keydown', function (e) {
    if (!e.target || e.target.id !== 't2inp' || (e.key !== 'Enter' && e.keyCode !== 13)) return;
    var q = e.target.value; if (!q || !q.trim() || !wantsAI(q)) return;
    e.stopImmediatePropagation(); e.preventDefault(); ask(q.trim(), e.target);
  }, true);
  function init() {
    var card = $('t2'); if (!card || !$('t2log') || $('t6big')) return;
    var box = document.createElement('div'); box.id = 't6big'; box.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:6px 12px';
    [['🌍 اسأل أي حاجة', '', 'اسألني في أي حاجة: مواد، مسائل، ترجمة، معلومات عامة، أو حتى نصيحة. اكتب سؤالك تحت 👇'], ['🧮 حل مسألة', 'حل لي المسألة دي خطوة بخطوة: ', ''], ['🌐 ترجم', 'ترجم للإنجليزي: ', ''], ['💡 اشرحلي', 'اشرحلي ببساطة: ', ''], ['🎤 اتكلم', '', '', 'mic'], ['🧹 محادثة جديدة', '', '', 'new']].forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = p[0]; b.setAttribute('data-p', p[1]); b.setAttribute('data-hint', p[2]); if (p[3]) b.setAttribute('data-act2', p[3]);
      b.style.cssText = 'flex:1 1 30%;padding:10px 4px;font-size:13px;border:0;border-radius:12px;font:inherit;font-weight:800;color:#fff;background:linear-gradient(135deg,#6a5cff,#3a49ba);cursor:pointer;box-shadow:0 6px 16px rgba(91,75,255,.35)';
      box.appendChild(b);
    });
    var after = $('t5big') || $('t4big') || $('t3big') || card.querySelector('.t2-head');
    if (after && after.nextSibling) card.insertBefore(box, after.nextSibling); else card.appendChild(box);
  }
  setInterval(init, 1500);
})();

/* الرئيسية: شريط اسأل المدرس + سؤال اليوم (ذكاء اصطناعي، مرة في اليوم، محلي) */
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function ds(d) { var m = d.getMonth() + 1, x = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (x < 10 ? '0' : '') + x; }
  var today = function () { return ds(new Date()); }, fetching = false, fails = 0;
  function subj() {
    var out = [];
    try { var d = window.loadDB && window.loadDB(); (d.subjects || []).forEach(function (x) { if (x.name) out.push(x.name); }); } catch (e) { }
    if (!out.length) out = ['فيزياء', 'كيمياء', 'أحياء', 'رياضيات', 'إنجليزي', 'عربي'];
    return out;
  }
  function fetchDQ() {
    if (fetching || fails >= 2) return; fetching = true;
    var ss = subj(), s = ss[Math.floor(Math.random() * ss.length)];
    var P = 'اعمل سؤال اختيار من متعدد واحد فقط، مستوى ثانوية عامة مصرية، في مادة: ' + s + '. ارجع JSON فقط من غير أي كلام تاني بالشكل: {"s":"المادة","q":"نص السؤال","o":["اختيار 1","اختيار 2","اختيار 3"],"a":رقم الإجابة الصح من 0 لـ2,"e":"شرح قصير بالعامية المصرية"}. لازم الإجابة تكون صحيحة 100% والسؤال واضح.';
    fetch('https://text.pollinations.ai/openai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages: [{ role: 'user', content: P }], private: true }) })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) {
        var t = j.choices[0].message.content, m = /\{[\s\S]*\}/.exec(t); var o = JSON.parse(m[0]);
        if (!o.q || !Array.isArray(o.o) || o.o.length < 2 || typeof o.a !== 'number' || o.a < 0 || o.a >= o.o.length) throw 0;
        localStorage.setItem('ai_dq', JSON.stringify({ d: today(), q: o, done: -1 })); fetching = false; render();
      }).catch(function () { fails++; fetching = false; render(); });
  }
  function addPts(n) { try { var g = jget('sz_g', {}); g.pts = (g.pts || 0) + n; localStorage.setItem('sz_g', JSON.stringify(g)); } catch (e) { } }
  function openTutor(q) {
    try { if (typeof window.go === 'function') window.go('tutor'); else { var b = document.querySelector('.tab[data-page="tutor"]'); if (b) b.click(); } } catch (e) { }
    var n = 0, iv = setInterval(function () {
      var i = $('t2inp'), s = $('t2send'); n++;
      if (i && s && i.offsetParent !== null) { clearInterval(iv); i.value = q; s.click(); } else if (n > 20) clearInterval(iv);
    }, 250);
  }
  function render() {
    var home = $('home'); if (!home) return;
    var anchor = $('szGami') || home.querySelector('.hero'); if (!anchor) return;
    var el = $('szAsk');
    if (!el) {
      el = document.createElement('div'); el.id = 'szAsk'; el.className = 'card szg'; anchor.parentNode.insertBefore(el, anchor.nextSibling);
      el.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.id === 'szAskGo') { var i = $('szAskIn'), q = i.value.trim(); if (q) { i.value = ''; openTutor(q); } return; }
        var k = b.getAttribute('data-o'); if (k == null) return;
        var d = jget('ai_dq', null); if (!d || d.done >= 0) return; k = +k; d.done = k;
        if (k === d.q.a) addPts(15); localStorage.setItem('ai_dq', JSON.stringify(d)); sig = ''; render();
      });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'szAskIn') { e.preventDefault(); $('szAskGo').click(); } });
    }
    var d = jget('ai_dq', null), dq = '';
    if (!d || d.d !== today()) { fetchDQ(); dq = fails >= 2 ? '' : '<div class="szg-sub">🧠 المدرس بيجهزلك سؤال اليوم…</div>'; }
    else {
      var q = d.q, ans = d.done >= 0;
      dq = '<h3 class="szg-h">🎯 سؤال اليوم · ' + esc(q.s || '') + ' · +15 نقطة</h3><div dir="auto" style="font-weight:700;margin-bottom:8px">' + esc(q.q) + '</div>' +
        q.o.map(function (x, i) {
          var st = 'display:block;width:100%;text-align:right;margin:6px 0;padding:11px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.2);font:inherit;font-size:14px;color:inherit;background:rgba(255,255,255,.07);cursor:' + (ans ? 'default' : 'pointer');
          if (ans && i === q.a) st += ';background:rgba(46,230,166,.25);border-color:#2ee6a6'; else if (ans && i === d.done) st += ';background:rgba(255,90,82,.25);border-color:#ff5a52';
          return '<button type="button" data-o="' + i + '" style="' + st + '" dir="auto">' + esc(x) + '</button>';
        }).join('') + (ans ? '<div style="margin-top:8px;font-size:13px">' + (d.done === q.a ? '✅ صح! +15 نقطة 🔥' : '❌ الصح هو: ' + esc(q.o[q.a])) + '<br>💡 ' + esc(q.e || '') + '</div>' : '');
    }
    var html = '<h3 class="szg-h" style="margin-top:0!important">🧠 اسأل المدرس أي حاجة</h3><div style="display:flex;gap:8px"><input id="szAskIn" placeholder="اكتب سؤالك: مادة، مسألة، أي حاجة…" style="flex:1;min-width:0;padding:12px;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:inherit;font:inherit"><button id="szAskGo" type="button" style="border:0;border-radius:14px;padding:0 18px;font:inherit;font-weight:800;color:#3a49ba;background:#f4f3ff;cursor:pointer">اسأل</button></div>' + dq;
    var sg = html;
    if (el.getAttribute('data-s') !== sg) { var v = $('szAskIn') ? $('szAskIn').value : ''; el.setAttribute('data-s', sg); el.innerHTML = html; if (v && $('szAskIn')) $('szAskIn').value = v; }
  }
  var sig = '';
  setInterval(render, 2500); setTimeout(render, 900);
})();

/* ---------- login gate skin (variant A: dark + turquoise, lamp + mascot) ----------
   شكل بس: مفيش أي لمس لمنطق الدخول أو الحقول أو الاستعلامات. */
(function () {
  'use strict';
  var CSS = ''
    + '#authGate{background:radial-gradient(120% 90% at 50% -10%,#0e1a1c 0%,#080c10 45%,#04060a 100%) !important;overflow:hidden}'
    + '#authGate:before{content:"";position:absolute;top:0;left:50%;width:2px;height:12%;transform:translateX(-50%);background:linear-gradient(#1d2429,#2b343b);z-index:0}'
    + '#authGate:after{content:"";position:absolute;top:11%;left:50%;width:240px;height:420px;transform:translateX(-50%);'
    + 'background:radial-gradient(60% 45% at 50% 0%,rgba(46,230,200,.30),rgba(46,230,200,.06) 55%,transparent 72%);'
    + 'clip-path:polygon(46% 0,54% 0,100% 100%,0 100%);opacity:0;animation:msxCone 1.6s .35s forwards;pointer-events:none;z-index:0}'
    + '@keyframes msxCone{to{opacity:1}}'
    + '#authGate .auth-gate-card{position:relative;z-index:2;background:linear-gradient(160deg,rgba(20,26,31,.97),rgba(11,15,19,.99)) !important;'
    + 'border:1px solid rgba(126,247,224,.18) !important;border-radius:28px !important;box-shadow:0 30px 70px rgba(0,0,0,.65) !important;'
    + 'color:#e9eef2 !important;animation:msxCardIn .7s .1s both}'
    + '@keyframes msxCardIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}'
    + '#authGate .auth-gate-card h1{color:#f3fbf9 !important;letter-spacing:.4px}'
    + '#authGate .gate-sub{color:#8ea3a8 !important}'
    + '#authGate .auth-gate-card label{color:#9fb3b8 !important;font-size:12px !important}'
    + '#authGate .auth-gate-card input{background:rgba(8,12,14,.92) !important;border:1px solid rgba(126,247,224,.22) !important;'
    + 'border-radius:14px !important;color:#eaf6f4 !important;padding:12px 14px !important;font-family:inherit !important}'
    + '#authGate .auth-gate-card input:focus{border-color:rgba(126,247,224,.6) !important;box-shadow:0 0 0 4px rgba(46,230,200,.12) !important;outline:0 !important}'
    + '#authSubmit{background:linear-gradient(135deg,rgba(46,230,200,.22),rgba(46,230,200,.08)) !important;'
    + 'border:1px solid rgba(126,247,224,.65) !important;color:#c9fff5 !important;border-radius:15px !important;'
    + 'box-shadow:0 0 18px rgba(46,230,200,.25) !important;position:relative;overflow:hidden}'
    + '#authSubmit:after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;'
    + 'background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);transform:skewX(-18deg);animation:msxShine 3.4s 1.9s infinite}'
    + '@keyframes msxShine{0%{left:-60%}55%{left:130%}100%{left:130%}}'
    + '#authGate .gate-tabs .btn{background:rgba(255,255,255,.03) !important;border:1px solid rgba(126,247,224,.16) !important;color:#9fb3b8 !important}'
    + '#authGate .gate-tabs .btn.active{background:rgba(46,230,200,.16) !important;border-color:rgba(126,247,224,.5) !important;color:#c9fff5 !important}'
    + '#authGate .btn.ghost{background:transparent !important;border:1px solid rgba(126,247,224,.18) !important;color:#9fb3b8 !important}'
    + '#authGate .gate-note,#authGate .gate-dev,#authGate .gate-status{color:#6f8388 !important}'
    + '#authGate .gate-status{background:rgba(46,230,200,.05) !important;border-color:rgba(126,247,224,.12) !important}'
    + '#authGate .divider{background:rgba(126,247,224,.12) !important}'
    + '#authGate .sz-chips span{background:rgba(46,230,200,.10) !important;color:#9ff5e5 !important;border:1px solid rgba(126,247,224,.2) !important}'
    + '#authGate .sz-feats div{color:#9fb3b8 !important}'
    + '#authGate .sz-feats b{color:#7ef7e0 !important}'
    + '#msxGateBot{position:absolute;z-index:1;top:50%;left:50%;margin-top:-30px;'
    + 'transform:translate(-50%,-50%) translateX(-310px);display:flex;flex-direction:column;align-items:center;'
    + 'opacity:0;animation:msxBotIn .7s .75s forwards;pointer-events:none}'
    + '@keyframes msxBotIn{to{opacity:1}}'
    + '#msxGateBot .head{position:relative;width:104px;height:88px;border-radius:26px;'
    + 'background:linear-gradient(180deg,#1b2a2e,#121a1e);border:1px solid rgba(126,247,224,.3);'
    + 'box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 22px rgba(46,230,200,.18) inset}'
    + '#msxGateBot .head:before{content:"";position:absolute;top:32px;left:0;right:0;height:16px;'
    + 'background:radial-gradient(circle 8px at 34% 50%,#8dffe9 98%,transparent 100%),radial-gradient(circle 8px at 66% 50%,#8dffe9 98%,transparent 100%);'
    + 'filter:drop-shadow(0 0 10px rgba(141,255,233,.9))}'
    + '#msxGateBot .head:after{content:"";position:absolute;top:-14px;left:50%;width:2px;height:12px;background:#2b3a3f;transform:translateX(-50%)}'
    + '#msxGateBot .body{position:relative;width:76px;height:34px;border-radius:0 0 16px 16px;margin-top:-4px;'
    + 'background:linear-gradient(180deg,#1c2a2e,#0e1417);border:1px solid rgba(126,247,224,.28);border-top:0}'
    + '#msxGateBot .body:after{content:"";position:absolute;left:50%;top:9px;width:10px;height:10px;border-radius:50%;'
    + 'background:#7ef7e0;box-shadow:0 0 12px 3px rgba(126,247,224,.65);transform:translateX(-50%)}'
    + '#msxGateBot small{margin-top:8px;font-size:10.5px;letter-spacing:.5px;color:#7ef7e0;opacity:.85;font-family:inherit}'
    + '@media (max-width:820px){#msxGateBot{top:10px;margin-top:0;transform:translateX(-50%)}'
    + '#msxGateBot .head{width:82px;height:70px;border-radius:22px}#msxGateBot .head:before{top:26px}'
    + '#msxGateBot .body{width:62px;height:28px}#authGate:after{top:7%;height:280px;width:180px}}'
    + '#authGate{overflow-y:auto !important;align-items:flex-start !important;padding-top:16px !important;padding-bottom:16px !important}'
    + '#authGate .auth-gate-card{margin:auto !important}'
    + '@media (max-width:820px){#authGate .auth-gate-card{border-radius:24px !important}}';
  function apply() {
    if (!document.getElementById('authGate')) return;
    if (!document.getElementById('msxGateSkin')) {
      var st = document.createElement('style'); st.id = 'msxGateSkin'; st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    if (!document.getElementById('msxGateBot')) {
      var b = document.createElement('div');
      b.id = 'msxGateBot';
      b.innerHTML = '<div class="head"></div><div class="body"></div><small>ZAKER SA7</small>';
      var g = document.getElementById('authGate');
      if (g) g.appendChild(b);
    }
  }
  apply();
  document.addEventListener('DOMContentLoaded', apply);
  setInterval(apply, 1500);
})();

/* ---------- app skin (variant A: dark + turquoise, glass) — شكل بس ---------- */
(function () {
  var G = 'linear-gradient(160deg,rgba(22,31,35,.97),rgba(11,16,19,.99))';
  var B = '1px solid rgba(126,247,224,.17)';
  var SH = '0 10px 26px rgba(0,0,0,.42),0 0 22px rgba(46,230,200,.07)';
  var RULES_DARK = [
    ['.bn-hero', { background: 'linear-gradient(155deg,rgba(21,29,34,.97),rgba(11,16,19,.99))', border: '1px solid rgba(126,247,224,.20)', 'box-shadow': '0 18px 44px rgba(0,0,0,.45),0 0 26px rgba(46,230,200,.10)' }],
    ['.bn-ex', { background: G, border: B, 'box-shadow': SH }],
    ['.bn-t', { background: G, border: B, 'box-shadow': SH }],
    ['.ps-comp', { background: G, border: B, 'box-shadow': SH }],
    ['.v3-cc', { background: G, border: B }],
    ['nav.tabs', { background: 'linear-gradient(180deg,rgba(10,15,18,.94),rgba(8,12,14,.99))', 'border-top': '1px solid rgba(126,247,224,.16)', 'box-shadow': '0 -10px 26px rgba(0,0,0,.5)' }],
    ['.modebtn', { background: 'rgba(20,28,33,.92)', color: '#eafaf7', border: '1px solid rgba(126,247,224,.28)', 'box-shadow': '0 6px 18px rgba(0,0,0,.35)' }],
    ['.msnavbar', { background: 'linear-gradient(90deg,#12a894,#2ee6c8,#7ef7e0,#2ee6c8)' }],
    ['.bn-stats > div', { background: 'rgba(17,24,28,.9)', border: '1px solid rgba(126,247,224,.13)', 'box-shadow': '0 6px 16px rgba(0,0,0,.3)' }],
    ['.msx-strip', { background: G, border: B, 'box-shadow': SH }],
    ['.msx-strip > div:nth-child(1)', { background: 'transparent' }],
    ['.msx-strip > div:nth-child(2)', { background: 'transparent' }],
    ['.msx-strip > div:nth-child(3)', { background: 'linear-gradient(160deg,#f7d07a,#e3b44b)', color: '#231a00' }],
    ['#exams .card', { background: 'linear-gradient(160deg,rgba(22,31,35,.97),rgba(11,16,19,.99))', border: '1px solid rgba(126,247,224,.17)', 'box-shadow': '0 10px 26px rgba(0,0,0,.42)' }],
    ['#exams .item', { background: 'rgba(16,22,25,.96)', border: '1px solid rgba(126,247,224,.15)', 'box-shadow': '0 8px 20px rgba(0,0,0,.35)' }],
    ['#exams .qb-choice', { background: 'rgba(18,26,30,.92)', border: '1px solid rgba(126,247,224,.16)' }],
    ['#exams .exBar', { background: '#0d1417', border: '1px solid rgba(126,247,224,.16)' }],
    ['.msx-strip > div:nth-child(2)', { color: '#eafaf7' }],
    ['.msx-strip > div:nth-child(2) *', { color: '#eafaf7' }],
    ['.bn-stats small', { color: '#d9e8e5' }],
    ['.bn-foc', { background: 'rgba(18,26,30,.94)', 'background-image': 'none', border: '1.5px solid rgba(126,247,224,.45)', color: '#eafaf7' }],
    ['.bn-foc *', { color: '#eafaf7' }],
    ['#exams .item p', { color: '#d9e8e5' }],
    ['#exams .item small', { color: '#d9e8e5' }]
  ];
  var RULES_LIGHT = [
    ['.bn-stats > div', { background: '#ffffff', border: '1px solid rgba(20,150,130,.18)', 'box-shadow': '0 4px 12px rgba(20,40,36,.08)' }],
    ['.bn-hero', { background: 'linear-gradient(155deg,#ffffff,#eef7f4)', border: '1px solid rgba(20,150,130,.28)', 'box-shadow': '0 14px 30px rgba(20,40,36,.10)' }],
    ['.msx-strip', { background: 'linear-gradient(160deg,#ffffff,#eff8f5)', border: '1px solid rgba(20,150,130,.24)', 'box-shadow': '0 8px 20px rgba(20,40,36,.08)' }],
    ['.msx-strip > div:nth-child(1)', { background: 'transparent' }],
    ['.msx-strip > div:nth-child(2)', { background: 'transparent' }],
    ['.msx-strip > div:nth-child(3)', { background: 'linear-gradient(160deg,#f7d07a,#e3b44b)', color: '#231a00' }],
    ['.msx-strip > div:nth-child(2) *', { color: '#12332d' }],
    ['#exams .card', { background: '#ffffff', border: '1px solid rgba(20,150,130,.26)', 'box-shadow': '0 8px 20px rgba(20,40,36,.10)' }],
    ['#exams .item', { background: '#ffffff', border: '1px solid rgba(20,150,130,.20)', 'box-shadow': '0 6px 16px rgba(20,40,36,.08)' }],
    ['#exams .qb-choice', { background: '#f7fbfa', border: '1px solid rgba(20,150,130,.18)' }],
    ['#exams .exBar', { background: '#ffffff', border: '1px solid rgba(20,150,130,.18)' }],
    ['nav.tabs', { background: 'rgba(255,255,255,.96)', 'border-top': '1px solid rgba(20,150,130,.18)', 'box-shadow': '0 -6px 18px rgba(20,40,36,.10)' }],
    ['.modebtn', { background: '#ffffff', color: '#0d3a33', border: '1px solid rgba(20,150,130,.28)', 'box-shadow': '0 4px 12px rgba(20,40,36,.10)' }],
    ['.msnavbar', { background: 'linear-gradient(90deg,#12a894,#2ee6c8,#7ef7e0,#2ee6c8)' }],
    ['.bn-stats small', { color: '#3f544f' }],
    ['.bn-foc', { background: '#ffffff', 'background-image': 'none', border: '1.5px solid rgba(20,150,130,.45)', color: '#0d3a33' }],
    ['.bn-foc *', { color: '#0d3a33' }],
    ['#exams .item p', { color: '#3f544f' }],
    ['#exams .item small', { color: '#3f544f' }]
  ];
  var CSS = [
    ':root{--bg:#080c0e;--panel:#101619;--panel2:#161f23;--line:#22333a;--line2:#2b4249;',
    '--white:#f1fbf8;--muted:#a7bfc4;--primary:#2ee6c8;--primary2:#7ef7e0;--green:#34d995;--violet:#7ef7e0;--cyan:#7ef7e0}',
    'html{background:#080c0e !important}',
    'html.msxday{background:#f4f8f6 !important}',
    'html:not(.msxday) body{background-color:#080c0e !important;background-image:radial-gradient(760px 460px at 88% -8%,rgba(46,230,200,.10),transparent 62%),radial-gradient(620px 420px at 6% 2%,rgba(46,230,200,.07),transparent 60%) !important;color:#f1fbf8}',
    'html.msxday body{background-color:#f4f8f6 !important;background-image:radial-gradient(700px 420px at 88% -8%,rgba(20,150,130,.08),transparent 62%) !important}',
    '#authGate{background:radial-gradient(700px 420px at 50% 0%,rgba(46,230,200,.10),transparent 60%),#080c0e !important}',
    'html body .bn-hero .bn-orb{background:radial-gradient(circle,rgba(46,230,200,.42),transparent 70%) !important;opacity:.5 !important}',
    'html body .bn-ex::after{background:radial-gradient(circle,rgba(46,230,200,.20),transparent 70%) !important}',
    'html body .bn-sh h3{color:#eaf9f6 !important}',
    'html body .bn-sh button{color:#7ef7e0 !important}',
    'html body nav.tabs .tab{color:#9db4b8 !important}',
    'html:not(.msxday) #exams .card{background-image:linear-gradient(160deg,rgba(22,31,35,.97),rgba(11,16,19,.99)) !important;border-color:rgba(126,247,224,.17) !important;box-shadow:0 10px 26px rgba(0,0,0,.42) !important}',
    'html:not(.msxday) #exams .qb-item{background:#101619 !important;border-color:rgba(126,247,224,.16) !important;color:#eefaf7 !important}',
    'html:not(.msxday) #exams .qb-choice{background:rgba(18,26,30,.92) !important;border-color:rgba(126,247,224,.16) !important}',
    'html:not(.msxday) #exams .exBar{background:#0d1417 !important;border-color:rgba(126,247,224,.16) !important}',
    'html:not(.msxday) #exams .exFill{background-image:linear-gradient(90deg,#2ee6c8,#7ef7e0) !important}',
    'html.msxday #exams .card{border-color:rgba(20,150,130,.30) !important}',
    'html.msxday #exams .qb-item{border-color:rgba(20,150,130,.22) !important}',
    'html.msxday #exams .exFill{background-image:linear-gradient(90deg,#2ec4a6,#12a894) !important}',
    '#msxHdrBot{display:inline-flex;flex-direction:column;align-items:center;width:30px;margin:0 4px;pointer-events:none;flex:0 0 auto}',
    '#msxHdrBot .h{width:26px;height:22px;border-radius:8px;background:linear-gradient(180deg,#1b2a2e,#121a1e);border:1px solid rgba(126,247,224,.45);position:relative;display:block}',
    '#msxHdrBot .h:before{content:"";position:absolute;top:7px;left:0;right:0;height:6px;background:radial-gradient(circle 2.6px at 32% 50%,#8dffe9 98%,transparent),radial-gradient(circle 2.6px at 68% 50%,#8dffe9 98%,transparent)}',
    '#msxHdrBot .b{width:18px;height:7px;border-radius:0 0 5px 5px;background:linear-gradient(180deg,#1c2a2e,#0e1417);border:1px solid rgba(126,247,224,.35);border-top:0;margin-top:-1px;display:block}',
    'html body:before,html body:after{background-image:radial-gradient(760px 460px at 88% -8%,rgba(46,230,200,.12),transparent 62%) !important}',
    'html body .page.active,html body .page.active>*,html body .bn-hero,html body .bn-hero *,html body .msx-strip,html body .ps-comp,html body .bn-sh,html body .bn-row,html body .bn-mission,html body .bn-orb,html body .bn-orb *,html body .ps-team,html body .bn-ex,html body .bn-ex *,html body .bn-t,html body .bn-t *,html body .bn-go,html body .bn-stats,html body .bn-stats>*,html body .card,html body .item,html body #msBento *{animation:none !important}',
    'html body .bn-orb{transition:none !important}',
    'html body .app{animation:msxOnce .3s ease-out 1 both}',
    '@keyframes msxOnce{from{opacity:.55}to{opacity:1}}',
    '@media (max-width:520px){.msq-fab{width:44px !important;height:44px !important;padding:0 !important;border-radius:50% !important;bottom:82px !important;left:10px !important;font-size:0 !important;line-height:0 !important;overflow:hidden !important;background:#1faa55 !important;color:#fff !important;box-shadow:0 6px 14px rgba(0,0,0,.35) !important}.msq-fab>*{display:none !important}.msq-fab:before{content:"📖";font-size:20px !important;line-height:46px !important;display:block}}'
  ].join('');
  function isDay() { return !!(document.body && document.body.classList.contains('day-theme')); }
  function paint() {
    var RULES = isDay() ? RULES_LIGHT : RULES_DARK;
    for (var i = 0; i < RULES.length; i++) {
      var els = document.querySelectorAll(RULES[i][0]);
      for (var j = 0; j < els.length; j++) {
        var s = els[j].style, o = RULES[i][1];
        for (var k in o) s.setProperty(k, o[k], 'important');
      }
    }
    var tabs = document.querySelectorAll('nav.tabs .tab');
    for (var t = 0; t < tabs.length; t++) {
      var el = tabs[t], act = el.classList.contains('active');
      if (act) {
        el.style.setProperty('color', '#04150e', 'important');
        el.style.setProperty('background', 'linear-gradient(160deg,#7ef7e0,#2ee6c8)', 'important');
        el.style.setProperty('box-shadow', '0 6px 18px rgba(46,230,200,.35)', 'important');
      } else {
        el.style.setProperty('color', isDay() ? '#5b6f6b' : '#9db4b8', 'important');
        el.style.setProperty('background', 'transparent', 'important');
        el.style.setProperty('box-shadow', 'none', 'important');
      }
    }
  }
  function apply() {
    try {
      var d = isDay();
      document.documentElement.classList.toggle('msxday', d);
      var st = document.getElementById('msxAppSkin');
      if (!st) { st = document.createElement('style'); st.id = 'msxAppSkin'; st.textContent = CSS; document.head.appendChild(st); }
      else if (st !== document.head.lastElementChild) document.head.appendChild(st);
      paint();
      if (document.body) document.body.classList.add('msxready');
    } catch (e) {}
  }
  apply();
  document.addEventListener('DOMContentLoaded', apply);
  setInterval(apply, 1200);
  try {
    var mo = new MutationObserver(function () { paint(); });
    document.addEventListener('DOMContentLoaded', function () {
      mo.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'], subtree: true });
    });
  } catch (e) {}
})();
