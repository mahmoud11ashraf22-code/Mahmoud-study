/* MAHMOUD STUDY — لاعب امتحانات السحابة (publicExams) */
(function () {
  if (window.__MSPLAY) { return; }
  window.__MSPLAY = 1;

  var SB = 'https://zxlcseftismsoztaadiw.supabase.co';
  var KEY = null;

  function sess() { try { return JSON.parse(localStorage.getItem('ms_sess') || '{}'); } catch (e) { return {}; } }

  async function pubKey() {
    if (KEY) { return KEY; }
    try {
      var r = await fetch('lib.js?v=5');
      var t = await r.text();
      var m = t.match(/sb_publishable_[A-Za-z0-9_-]+/);
      KEY = m ? m[0] : '';
    } catch (e) { KEY = ''; }
    return KEY;
  }

  async function headers() {
    var k = await pubKey();
    var tok = sess().a || '';
    return { apikey: k, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
  }

  async function loadExam(id) {
    var h = await headers();
    var u = SB + '/rest/v1/docs?select=id,data&coll=eq.publicExams&id=eq.' + encodeURIComponent(id) + '&limit=1';
    var ac = new AbortController();
    var tm = setTimeout(function () { try { ac.abort(); } catch (e0) { } }, 12000);
    var r = await fetch(u, { headers: h, signal: ac.signal });
    clearTimeout(tm);
    if (r.status === 401 || r.status === 403) { var eu = new Error('unauthorized'); eu.unauthorized = true; throw eu; }
    var j = await r.json();
    if (!Array.isArray(j) || !j[0]) { return null; }
    return { id: j[0].id, data: j[0].data || {} };
  }

  function answerOf(q) {
    if (!q) { return null; }
    if (typeof q.answer === 'number') { return q.answer; }
    if (typeof q.correct === 'number') { return q.correct; }
    if (typeof q.key === 'number') { return q.key; }
    if (typeof q.answerIndex === 'number') { return q.answerIndex; }
    if (typeof q.correctIndex === 'number') { return q.correctIndex; }
    if (typeof q.answer === 'string' && q.answer) { return q.answer; }
    if (typeof q.correct === 'string' && q.correct) { return q.correct; }
    if (typeof q.key === 'string' && q.key) { return q.key; }
    return null;
  }

  var CSS = ''
    + '#mspWrap{position:fixed;inset:0;z-index:99990;background:#f7f4ec;color:#1c1b2a;overflow:auto;direction:rtl;font-family:Cairo,system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif}'
    + '#mspWrap *{box-sizing:border-box}'
    + '#mspBar{position:sticky;top:0;z-index:5;background:#fffdf7;border-bottom:1px solid #e8e2d2;padding:10px 14px;display:flex;align-items:center;gap:10px}'
    + '#mspBar b{font-size:15px}'
    + '#mspBar .sub{font-size:12px;opacity:.65}'
    + '#mspTime{margin-inline-start:auto;font-weight:700;background:#efe8ff;color:#5b3fd0;border-radius:999px;padding:6px 12px;font-size:13px}'
    + '#mspX{border:0;background:#f0ece0;border-radius:10px;padding:7px 11px;font-size:13px;cursor:pointer}'
    + '#mspProg{height:6px;background:#e9e3d3}#mspProgIn{height:6px;width:0;background:#6c4bd8;transition:width .2s}'
    + '#mspBody{max-width:760px;margin:0 auto;padding:14px 12px 120px}'
    + '.mspQ{background:#fff;border:1px solid #ece6d6;border-radius:16px;padding:14px;margin:0 0 12px}'
    + '.mspQ .num{font-size:11px;font-weight:700;color:#6c4bd8;background:#f2ecff;border-radius:8px;padding:3px 8px;display:inline-block;margin-bottom:8px}'
    + '.mspQ .txt{font-size:15px;line-height:1.8;margin-bottom:10px}'
    + '.mspOpt{display:block;width:100%;text-align:right;border:1px solid #e3ddcc;background:#fff;border-radius:12px;padding:11px 12px;margin:0 0 8px;font-size:14px;line-height:1.7;cursor:pointer;font-family:inherit}'
    + '.mspOpt.on{border-color:#6c4bd8;background:#f4efff}'
    + '.mspOpt.ok{border-color:#25a35a;background:#eafaf0}'
    + '.mspOpt.bad{border-color:#e08b2f;background:#fff5e6}'
    + '.mspQ textarea{width:100%;min-height:90px;border:1px solid #e3ddcc;border-radius:12px;padding:10px;font-family:inherit;font-size:14px}'
    + '.mspNote{font-size:12px;color:#8a6d2f;background:#fff8e6;border:1px dashed #e5cf94;border-radius:10px;padding:8px 10px;margin:6px 0 0}'
    + '#mspFoot{position:fixed;inset-inline:0;bottom:0;background:#fffdf7;border-top:1px solid #e8e2d2;padding:10px 12px;display:flex;gap:8px;justify-content:center}'
    + '#mspGo{background:#6c4bd8;color:#fff;border:0;border-radius:12px;padding:12px 22px;font-size:15px;font-weight:700;font-family:inherit;cursor:pointer}'
    + '#mspGo[disabled]{opacity:.5}'
    + '.mspRes{text-align:center;padding:18px 6px}'
    + '.mspRes .big{font-size:34px;font-weight:700;color:#6c4bd8}'

    + '#mspWrap,#mspWrap *{color:#1c1b2a!important;text-shadow:none!important;-webkit-text-stroke:0!important;letter-spacing:normal!important;font-weight:500;background-image:none!important;box-shadow:none!important}'
    + '#mspWrap{background:#f7f4ec!important}'
    + '#mspWrap .mspQ,#mspWrap .mspOpt,#mspWrap textarea,#mspBar,#mspFoot{background-color:#fff!important}'
    + '#mspWrap .mspOpt{color:#1c1b2a!important;border:1px solid #e3ddcc!important;font-weight:600!important}'
    + '#mspWrap .mspOpt.on{background-color:#f4efff!important;border-color:#6c4bd8!important}'
    + '#mspWrap .mspOpt.ok{background-color:#eafaf0!important;border-color:#25a35a!important}'
    + '#mspWrap .mspOpt.bad{background-color:#fff5e6!important;border-color:#e08b2f!important}'
    + '#mspWrap .mspQ .num{background-color:#f2ecff!important;color:#6c4bd8!important}'
    + '#mspTime{background-color:#efe8ff!important;color:#5b3fd0!important}'
    + '#mspGo{background-color:#6c4bd8!important;color:#fff!important;border:0!important}'
    + '#mspX{background-color:#f0ece0!important}'
    + '#mspBar{border-bottom:1px solid #e8e2d2!important}#mspFoot{border-top:1px solid #e8e2d2!important}'
    + '.mspRes .big{color:#6c4bd8!important}'
    + '#mspWrap .mspNote{background-color:#fff8e6!important;color:#8a6d2f!important}'
    + '.mspRes .lbl{font-size:13px;opacity:.7}'
    + '#mspRelogin{background:#6c4bd8!important;color:#fff!important;border:0!important;display:block!important;width:100%!important;border-radius:12px!important;padding:12px 16px!important;font-size:15px!important;font-weight:700!important;font-family:inherit!important;cursor:pointer!important;margin-top:4px}';

  function injectCss() {
    if (document.getElementById('mspCss')) { return; }
    var s = document.createElement('style');
    s.id = 'mspCss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var state = null;

  function close() {
    var w = document.getElementById('mspWrap');
    if (w) { w.remove(); }
    state = null;
  }

  function render(exam) {
    injectCss();
    var d = exam.data || {};
    var qs = (d.questions || []).filter(function (q) { return q && (q.text || q.q); });
    state = { id: exam.id, title: d.title || 'امتحان', subject: d.subject || '', qs: qs, picks: {}, i: 0, done: false, started: Date.now(), dur: Number(d.duration || 0) };
    var w = document.getElementById('mspWrap') || document.createElement('div');
    w.id = 'mspWrap';
    w.innerHTML = ''
      + '<div id="mspBar"><div><b>' + esc(state.title) + '</b><div class="sub">' + esc(state.subject) + ' • ' + qs.length + ' سؤال</div></div>'
      + '<div id="mspTime">00:00</div><button id="mspX" type="button">إغلاق</button></div>'
      + '<div id="mspProg"><div id="mspProgIn"></div></div>'
      + '<div id="mspBody"></div>'
      + '<div id="mspFoot"><button id="mspGo" type="button">تصحيح الامتحان</button></div>';
    if (!w.parentNode) { document.body.appendChild(w); }
    document.getElementById('mspX').onclick = close;
    document.getElementById('mspGo').onclick = submit;
    draw();
    tick();
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  var timer = null;
  function tick() {
    if (timer) { clearInterval(timer); }
    timer = setInterval(function () {
      if (!state) { clearInterval(timer); timer = null; return; }
      var el = document.getElementById('mspTime');
      if (!el) { return; }
      var sec = state.dur ? Math.max(0, state.dur * 60 - Math.floor((Date.now() - state.started) / 1000)) : Math.floor((Date.now() - state.started) / 1000);
      var m = Math.floor(sec / 60), s = sec % 60;
      el.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      if (state.dur && sec === 0) { submit(); }
    }, 1000);
  }

  function draw() {
    var body = document.getElementById('mspBody');
    if (!body || !state) { return; }
    var html = '';
    state.qs.forEach(function (q, i) {
      var t = q.text || q.q || '';
      var isEssay = String(q.type || '').toLowerCase() === 'essay' || !Array.isArray(q.choices) || !q.choices.length;
      html += '<div class="mspQ" id="mspQ' + i + '"><div class="num">السؤال ' + (i + 1) + (q.points ? ' • ' + q.points + ' درجة' : '') + '</div><div class="txt">' + esc(t) + '</div>';
      if (isEssay) {
        html += '<textarea data-i="' + i + '" placeholder="اكتب إجابتك هنا...">' + esc(state.picks[i] || '') + '</textarea>';
        html += '<div class="mspNote">سؤال مقالي — بيتحفظ للمراجعة.</div>';
      } else {
        (q.choices || []).forEach(function (c, ci) {
          if (c === '' || c == null) { return; }
          html += '<button type="button" class="mspOpt' + (state.picks[i] === ci ? ' on' : '') + '" data-i="' + i + '" data-c="' + ci + '">' + esc(c) + '</button>';
        });
      }
      html += '</div>';
    });
    body.innerHTML = html;
    body.querySelectorAll('.mspOpt').forEach(function (b) {
      b.onclick = function () {
        if (state.done) { return; }
        var i = Number(b.getAttribute('data-i')), c = Number(b.getAttribute('data-c'));
        state.picks[i] = c;
        body.querySelectorAll('.mspOpt[data-i="' + i + '"]').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        progress();
      };
    });
    body.querySelectorAll('textarea').forEach(function (ta) {
      ta.oninput = function () { state.picks[Number(ta.getAttribute('data-i'))] = ta.value; progress(); };
    });
    progress();
  }

  function progress() {
    var bar = document.getElementById('mspProgIn');
    if (!bar || !state) { return; }
    var answered = 0;
    state.qs.forEach(function (q, i) { var v = state.picks[i]; if (v !== undefined && v !== '' && v !== null) { answered++; } });
    bar.style.width = Math.round((answered / Math.max(1, state.qs.length)) * 100) + '%';
  }

  async function submit() {
    if (!state || state.done) { return; }
    state.done = true;
    if (timer) { clearInterval(timer); timer = null; }
    var graded = 0, correct = 0, unkeyed = 0;
    state.qs.forEach(function (q, i) {
      var isEssay = String(q.type || '').toLowerCase() === 'essay' || !Array.isArray(q.choices) || !q.choices.length;
      if (isEssay) { return; }
      var key = answerOf(q);
      var pick = state.picks[i];
      var box = document.getElementById('mspQ' + i);
      if (!box) { return; }
      var opts = box.querySelectorAll('.mspOpt');
      if (key === null) {
        unkeyed++;
        opts.forEach(function (o) { if (Number(o.getAttribute('data-c')) === pick) { o.classList.add('on'); } });
        return;
      }
      graded++;
      var ok = (typeof key === 'number') ? pick === key : (q.choices[pick] === key);
      if (ok) { correct++; }
      opts.forEach(function (o) {
        var ci = Number(o.getAttribute('data-c'));
        if (typeof key === 'number' ? ci === key : q.choices[ci] === key) { o.classList.add('ok'); }
        else if (ci === pick) { o.classList.add('bad'); }
      });
    });
    var foot = document.getElementById('mspFoot');
    if (foot) { foot.remove(); }
    var body = document.getElementById('mspBody');
    if (body) {
      var box = document.createElement('div');
      box.className = 'mspQ mspRes';
      var html = '';
      if (graded === 0) {
        html += '<div class="lbl">مراجعة إجاباتك</div>'
          + '<div class="big" style="font-size:20px">' + state.qs.length + ' سؤال</div>'
          + '<div class="mspNote" style="margin:10px auto 0;max-width:520px">الامتحان ده للتدريب — مفتاح الإجابة مش متسجل.</div>';
      } else {
        var pct = Math.round((correct / graded) * 100);
        html += '<div class="lbl">نتيجتك</div><div class="big">' + correct + ' / ' + graded + '</div>'
          + '<div class="lbl">' + pct + '% من الأسئلة المصححة</div>';
        if (unkeyed) {
          html += '<div class="mspNote" style="margin:10px auto 0;max-width:520px">' + unkeyed + ' سؤال في الامتحان ده للتدريب — مفتاح الإجابة مش متسجل.</div>';
        }
      }
      box.innerHTML = html;
      body.insertBefore(box, body.firstChild);
      var rev = document.createElement('div');
      rev.className = 'mspQ';
      var rh = '<div class="num">مراجعة</div>';
      state.qs.forEach(function (q, i) {
        var isEssay = String(q.type || '').toLowerCase() === 'essay' || !Array.isArray(q.choices) || !q.choices.length;
        var pick = state.picks[i];
        var mine = isEssay ? (pick ? String(pick) : '') : (pick !== undefined && q.choices && q.choices[pick] != null ? q.choices[pick] : '');
        rh += '<div style="border-top:1px solid #eee6d6;padding:10px 0">'
          + '<div style="font-weight:700;margin-bottom:4px">' + (i + 1) + '. ' + esc(q.text || q.q || '') + '</div>'
          + '<div style="font-size:13px;color:#5b3fd0">إجابتك: ' + (mine ? esc(mine) : 'لم تجب') + '</div>'
          + '</div>';
      });
      rev.innerHTML = rh;
      body.appendChild(rev);
      body.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    try {
      var h = await headers();
      var uid = (sess().u || {}).id;
      if (uid) {
        var coll = 'users/' + uid + '/learning';
        var docId = 'examres-' + String(state.id).replace(/[^A-Za-z0-9_-]/g, '') + '-' + Date.now();
        await fetch(SB + '/rest/v1/docs', {
          method: 'POST',
          headers: Object.assign({ Prefer: 'return=minimal' }, h),
          body: JSON.stringify([{
            id: docId,
            path: coll + '/' + docId,
            coll: coll,
            data: { examId: state.id, title: state.title, subject: state.subject, score: correct, graded: graded, total: state.qs.length, unkeyed: unkeyed, picks: state.picks, at: new Date().toISOString() }
          }])
        });
      }
    } catch (e) {}
  }

  function showFail() {
    var w = document.getElementById('mspWrap') || document.createElement('div');
    w.id = 'mspWrap';
    w.innerHTML = '<div id="mspBar"><b>مش قادرين نفتح الامتحان</b><button id="mspX" type="button">إغلاق</button></div>'
      + '<div id="mspBody"><div class="mspQ">'
      + '<div class="txt">مش قادرين نحمّل أسئلة الامتحان دلوقتي. أغلب السبب إن جلستك على الموقع بايظة أو انتهت صلاحيتها، ومحتاجة تسجيل دخول تاني.</div>'
      + '<button id="mspRelogin" type="button" style="display:block;width:100%;border:0;border-radius:12px;padding:12px 16px;font-size:15px;font-weight:700;font-family:inherit;cursor:pointer;background:#6c4bd8;color:#fff">سجّل الدخول من جديد</button>'
      + '<div class="mspNote">بعد تسجيل الدخول هترجع لنفس الامتحان تلقائيًا. لو الرسالة رجعت تاني، كلّم المطور من صفحة الرئيسية.</div>'
      + '</div></div>';
    if (!w.parentNode) { document.body.appendChild(w); }
    document.getElementById('mspX').onclick = close;
    var rl = document.getElementById('mspRelogin');
    if (rl) {
      rl.onclick = function () {
        var back = location.pathname + location.search;
        try { localStorage.setItem('ms_next_v1', back); localStorage.removeItem('ms_sess'); } catch (e3) {}
        location.href = '/?next=' + encodeURIComponent(back);
      };
    }
  }

  async function open(id) {
    if (!id) { return; }
    injectCss();
    var w = document.getElementById('mspWrap') || document.createElement('div');
    w.id = 'mspWrap';
    w.innerHTML = '<div id="mspBar"><b>جاري تحميل الامتحان...</b><button id="mspX" type="button">إغلاق</button></div>';
    if (!w.parentNode) { document.body.appendChild(w); }
    document.getElementById('mspX').onclick = close;
    var exam = null, unauth = false;
    var wid = 'm' + Date.now();
    try { w.setAttribute('data-msp', wid); } catch (e4) {}
    setTimeout(function () {
      var cur = document.getElementById('mspWrap');
      if (cur && cur.getAttribute('data-msp') === wid) { showFail(); }
    }, 9000);
    await ensureFresh();
    try { exam = await loadExam(id); }
    catch (e) { if (e && e.unauthorized) { unauth = true; } }
    if (!exam || !(exam.data.questions || []).length) {
      var refreshed = await refreshTok();
      if (refreshed) {
        unauth = false;
        try { exam = await loadExam(id); }
        catch (e2) { if (e2 && e2.unauthorized) { unauth = true; } }
      }
    }
    if (!exam || !(exam.data.questions || []).length) {
      w.innerHTML = '<div id="mspBar"><b>مش قادرين نفتح الامتحان</b><button id="mspX" type="button">إغلاق</button></div>'
        + '<div id="mspBody"><div class="mspQ">'
        + '<div class="txt">مش قادرين نحمّل أسئلة الامتحان دلوقتي. أغلب السبب إن جلستك على الموقع بايظة أو انتهت صلاحيتها، ومحتاجة تسجيل دخول تاني.</div>'
        + '<button id="mspRelogin" type="button" style="display:block;width:100%;border:0;border-radius:12px;padding:12px 16px;font-size:15px;font-weight:700;font-family:inherit;cursor:pointer;background:#6c4bd8;color:#fff">سجّل الدخول من جديد</button>'
        + '<div class="mspNote">بعد تسجيل الدخول هترجع لنفس الامتحان تلقائيًا. لو الرسالة رجعت تاني، كلّم المطور من صفحة الرئيسية.</div>'
        + '</div></div>';
      document.getElementById('mspX').onclick = close;
      var rl = document.getElementById('mspRelogin');
      if (rl) {
        rl.onclick = function () {
          var back = location.pathname + location.search;
          try { localStorage.setItem('ms_next_v1', back); localStorage.removeItem('ms_sess'); } catch (e3) {}
          location.href = '/?next=' + encodeURIComponent(back);
        };
      }
      return;
    }
    render(exam);
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[onclick*="startPlatformExam("]') : null;
    if (!b) { return; }
    var m = /startPlatformExam\(\s*['"]([^'"]+)/.exec(b.getAttribute('onclick') || '');
    if (!m) { return; }
    e.preventDefault();
    e.stopPropagation();
    open(m[1]);
  }, true);

  function fromUrl() {
    try {
      var p = new URLSearchParams(location.search).get('exam');
      if (p) { open(p); }
    } catch (e) {}
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fromUrl); } else { fromUrl(); }
  setTimeout(fromUrl, 1500);
})();
