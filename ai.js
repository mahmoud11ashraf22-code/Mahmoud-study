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
  function call(q, tries) {
    var msgs = [{ role: 'system', content: SYS + ctx() }].concat(hist.slice(-6), [{ role: 'user', content: q }]);
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    return fetch(URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages: msgs, private: true }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(to); if (r.status === 429 || r.status >= 500) throw new Error('s' + r.status); return r.json(); })
      .then(function (j) { var t = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content; if (!t) throw new Error('empty'); return String(t).slice(0, 4000); })
      .catch(function (e) { clearTimeout(to); if (tries < 1) return new Promise(function (ok) { setTimeout(ok, 7000); }).then(function () { return call(q, tries + 1); }); throw e; });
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
  function ask(q, inp) {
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
      }).catch(function () {
        var r = null; try { r = window.tutor3Answer ? window.tutor3Answer(q) : null; } catch (e) { }
        t.querySelector('.t2-b').innerHTML = (r && r.a ? r.a : 'مش قادر أوصل للذكاء الاصطناعي دلوقتي.') + '<div style="font-size:11px;opacity:.7;margin-top:6px">📡 الذكاء الاصطناعي مش متاح لحظياً (زحمة أو النت)، جرب تاني بعد شوية.</div>';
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
