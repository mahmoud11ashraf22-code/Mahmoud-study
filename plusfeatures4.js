/* MAHMOUD STUDY — بلس: الإشعارات · رسايل الإدارة · فرق المذاكرة
   يعتمد على نفس باك-إند الموقع (Supabase docs: coll + data) وبنفس جلسة الطالب. */
(function () {
  'use strict';
  var SB = 'https://zxlcseftismsoztaadiw.supabase.co';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';
  var SEEN = 'ms_notif_seen_v2';
  var OPEN = false;

  function sess() { try { return JSON.parse(localStorage.getItem('ms_sess') || 'null'); } catch (e) { return null; } }
  function token() { var s = sess(); return s && s.a ? s.a : null; }
  function user() {
    try { return JSON.parse(localStorage.getItem('ms_user') || 'null') || {}; } catch (e) { return {}; }
  }
  function uid() { var u = user(); return u.uid || u.id || ''; }
  function uname() { var u = user(); return u.name || u.displayName || u.email || 'طالب'; }
  function isAdmin() {
    try { if (window.isAdminUid && uid()) return !!window.isAdminUid(uid()); } catch (e) { }
    var u = user();
    return !!(u.admin || u.isAdmin || u.role === 'admin');
  }
  function hdr(extra) {
    var h = { apikey: KEY, 'Content-Type': 'application/json' };
    var t = token();
    if (t) h.Authorization = 'Bearer ' + t;
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }
  function get(q) {
    return fetch(SB + '/rest/v1/docs?' + q, { headers: hdr() })
      .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
  }
  function post(row) {
    if (!row.id) row.id = 'msf-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    if (!row.path) row.path = 'plus/' + row.coll + '/' + row.id;
    return fetch(SB + '/rest/v1/docs', {
      method: 'POST', headers: hdr({ Prefer: 'return=representation' }), body: JSON.stringify(row)
    }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function patch(id, data) {
    return fetch(SB + '/rest/v1/docs?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH', headers: hdr({ Prefer: 'return=minimal' }), body: JSON.stringify({ data: data })
    }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }

  /* ---------- styles ---------- */
  function css() {
    if (document.getElementById('msf-css')) return;
    var s = document.createElement('style');
    s.id = 'msf-css';
    s.textContent = [
      '#msf-fab{position:fixed;bottom:86px;left:12px;z-index:99990;width:52px;height:52px;border-radius:50%;',
      'border:0;background:linear-gradient(135deg,#0f766e,#155e75);color:#fff;font-size:22px;box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer}',
      '#msf-fab .b{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:#dc2626;color:#fff;',
      'font-size:12px;line-height:20px;padding:0 5px;font-family:system-ui,sans-serif}',
      '#msf-ov{position:fixed;inset:0;background:rgba(2,6,23,.62);z-index:99995;display:none;align-items:flex-end;justify-content:center}',
      '#msf-ov.on{display:flex!important}',
      '#msf-box{background:#0f172a;color:#e2e8f0;width:100%;max-width:560px;max-height:86vh;border-radius:18px 18px 0 0;',
      'padding:14px 14px 22px;overflow:auto;font-family:system-ui,"Segoe UI",Tahoma,sans-serif;direction:rtl}',
      '#msf-box h3{margin:0 0 10px;font-size:17px;color:#5eead4}',
      '#msf-tabs{display:flex;gap:8px;margin-bottom:12px}',
      '#msf-tabs button{flex:1;padding:9px 6px;border-radius:11px;border:1px solid #1e293b;background:#111c33;color:#cbd5e1;font-size:13px;cursor:pointer}',
      '#msf-tabs button.on{background:#0f766e;color:#fff;border-color:#0f766e}',
      '.msf-card{background:#111c33;border:1px solid #1e293b;border-radius:13px;padding:11px 12px;margin-bottom:9px}',
      '.msf-card b{display:block;font-size:14px;margin-bottom:4px;color:#f1f5f9}',
      '.msf-card small{color:#94a3b8;font-size:11px}',
      '.msf-card p{margin:6px 0 0;font-size:13px;line-height:1.65;color:#cbd5e1;white-space:pre-wrap}',
      '.msf-in,.msf-ta{width:100%;box-sizing:border-box;background:#0b1424;border:1px solid #1e293b;color:#e2e8f0;',
      'border-radius:10px;padding:9px 11px;font-size:13px;margin-bottom:8px;font-family:inherit}',
      '.msf-b{border:0;border-radius:10px;padding:9px 14px;background:#0f766e;color:#fff;font-size:13px;cursor:pointer}',
      '.msf-b.alt{background:#1e293b;color:#cbd5e1}',
      '.msf-code{font-family:ui-monospace,monospace;font-size:15px;letter-spacing:2px;color:#fbbf24}',
      '.msf-empty{color:#94a3b8;font-size:13px;text-align:center;padding:18px 0}'
    ].join('').replace(/;/g,'!important;');
    document.head.appendChild(s);
  }

  /* ---------- data ---------- */
  var state = { msgs: [], groups: [], tab: 'n' };

  function loadMsgs() {
    return get('coll=eq.adminMsgs&select=id,data&limit=60').then(function (rows) {
      state.msgs = (rows || []).map(function (r) {
        var d = r.data || {};
        return { id: r.id, title: d.title || 'رسالة إدارة', text: d.text || '', at: d.at || 0, by: d.byName || 'الإدارة' };
      }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
      return state.msgs;
    });
  }
  function loadGroups() {
    return get('coll=eq.studyGroups&select=id,data&limit=300').then(function (rows) {
      state.groups = (rows || []).map(function (r) {
        var d = r.data || {};
        return { id: r.id, code: d.code || '', name: d.name || 'فريق', owner: d.owner || '', members: d.members || [], at: d.at || 0 };
      });
      return state.groups;
    });
  }
  function seenAt() { return parseInt(localStorage.getItem(SEEN) || '0', 10) || 0; }
  function unread() { return state.msgs.filter(function (m) { return (m.at || 0) > seenAt(); }).length; }

  /* ---------- ui ---------- */
  function badge() {
    var b = document.querySelector('#msf-fab .b');
    if (!b) return;
    var n = unread();
    b.textContent = n > 9 ? '9+' : String(n);
    b.style.display = n ? 'block' : 'none';
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  function render() {
    var box = document.getElementById('msf-body');
    if (!box) return;
    var tabs = document.getElementById('msf-tabs');
    if (tabs) {
      Array.prototype.forEach.call(tabs.children, function (b) {
        b.className = (b.getAttribute('data-t') === state.tab) ? 'on' : '';
      });
    }
    if (state.tab === 'n') {
      var h = '';
      if (!state.msgs.length) h = '<div class="msf-empty">مفيش إشعارات لسه</div>';
      state.msgs.forEach(function (m) {
        var d = new Date(m.at || Date.now());
        h += '<div class="msf-card"><b>' + esc(m.title) + '</b><small>' + esc(m.by) + ' · ' +
          d.toLocaleDateString('ar-EG') + ' ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) +
          '</small><p>' + esc(m.text) + '</p></div>';
      });
      box.innerHTML = h;
    } else if (state.tab === 'g') {
      var mine = state.groups.filter(function (g) { return g.members.indexOf(uid()) >= 0; });
      var h2 = '<input class="msf-in" id="msf-gname" placeholder="اسم الفريق الجديد">' +
        '<button class="msf-b" id="msf-gcreate">أنشئ فريق</button>' +
        '<div style="height:10px"></div>' +
        '<input class="msf-in" id="msf-gcode" placeholder="كود الفريق للانضمام">' +
        '<button class="msf-b alt" id="msf-gjoin">انضم بكود</button>' +
        '<div style="height:14px"></div>';
      if (!mine.length) h2 += '<div class="msf-empty">مش في أي فريق — أنشئ واحد وابعت الكود لأصحابك</div>';
      mine.forEach(function (g) {
        h2 += '<div class="msf-card"><b>' + esc(g.name) + '</b><small>كود: <span class="msf-code">' +
          esc(g.code) + '</span> · ' + g.members.length + ' عضو' +
          (g.owner === uid() ? ' · أنت المسؤول' : '') + '</small>' +
          '<p><button class="msf-b alt" data-copy="' + esc(g.code) + '" style="margin-top:8px">انسخ الكود</button> ' +
          '<button class="msf-b alt" data-leave="' + esc(g.id) + '">خروج من الفريق</button></p></div>';
      });
      box.innerHTML = h2;
      wireGroup(box);
    } else {
      if (!isAdmin()) { box.innerHTML = '<div class="msf-empty">الصفحة دي للإدارة بس</div>'; return; }
      box.innerHTML = '<input class="msf-in" id="msf-mtitle" placeholder="عنوان الرسالة">' +
        '<textarea class="msf-ta" id="msf-mtext" rows="5" placeholder="نص الرسالة اللي هيشوفها كل الطلبة"></textarea>' +
        '<button class="msf-b" id="msf-send">ابعت لكل الطلبة</button>';
      var btn = document.getElementById('msf-send');
      if (btn) btn.onclick = function () {
        var t = (document.getElementById('msf-mtitle').value || '').trim();
        var x = (document.getElementById('msf-mtext').value || '').trim();
        if (!t || !x) { alert('اكتب العنوان والنص'); return; }
        btn.disabled = true; btn.textContent = 'جاري الإرسال…';
        post({ coll: 'adminMsgs', data: { title: t, text: x, at: Date.now(), by: uid(), byName: uname() } })
          .then(function (r) {
            btn.disabled = false; btn.textContent = 'ابعت لكل الطلبة';
            if (!r) { alert('الإرسال فشل — اتأكد إنك مسجل دخول'); return; }
            document.getElementById('msf-mtitle').value = '';
            document.getElementById('msf-mtext').value = '';
            state.tab = 'n';
            loadMsgs().then(function () { render(); badge(); });
          });
      };
    }
  }

  function wireGroup(box) {
    var c = document.getElementById('msf-gcreate');
    if (c) c.onclick = function () {
      var n = (document.getElementById('msf-gname').value || '').trim();
      if (!n) { alert('اكتب اسم الفريق'); return; }
      if (!token()) { alert('سجّل دخول الأول عشان تعمل فريق'); return; }
      c.disabled = true;
      var code = '';
      var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      for (var i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
      post({ coll: 'studyGroups', data: { code: code, name: n, owner: uid(), ownerName: uname(), members: [uid()], at: Date.now() } })
        .then(function (r) {
          c.disabled = false;
          if (!r) { alert('مقدرناش نعمل الفريق — جرّب تاني'); return; }
          loadGroups().then(function () { render(); });
        });
    };
    var j = document.getElementById('msf-gjoin');
    if (j) j.onclick = function () {
      var code = (document.getElementById('msf-gcode').value || '').trim().toUpperCase();
      if (!code) return;
      var g = state.groups.filter(function (x) { return x.code === code; })[0];
      if (!g) { alert('مفيش فريق بالكود ده'); return; }
      if (g.members.indexOf(uid()) >= 0) { alert('أنت عضو بالفعل'); return; }
      var m = g.members.concat([uid()]);
      j.disabled = true;
      patch(g.id, { code: g.code, name: g.name, owner: g.owner, ownerName: g.ownerName || '', members: m, at: g.at })
        .then(function (ok) {
          j.disabled = false;
          if (!ok) { alert('الانضمام فشل — جرّب تاني'); return; }
          loadGroups().then(function () { render(); });
        });
    };
    Array.prototype.forEach.call(box.querySelectorAll('[data-copy]'), function (b) {
      b.onclick = function () {
        var v = b.getAttribute('data-copy');
        try { navigator.clipboard.writeText(v); b.textContent = 'اتنسخ ✓'; } catch (e) { prompt('كود الفريق:', v); }
      };
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-leave]'), function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-leave');
        var g = state.groups.filter(function (x) { return x.id === id; })[0];
        if (!g || !confirm('تخرج من ' + g.name + '؟')) return;
        patch(id, { code: g.code, name: g.name, owner: g.owner, members: g.members.filter(function (u) { return u !== uid(); }), at: g.at })
          .then(function () { loadGroups().then(function () { render(); }); });
      };
    });
  }

  function open() {
    css();
    var ov = document.getElementById('msf-ov');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'msf-ov';
      ov.innerHTML = '<div id="msf-box"><h3>الإشعارات وفرق المذاكرة</h3>' +
        '<div id="msf-tabs"><button data-t="n">الإشعارات</button><button data-t="g">فرق المذاكرة</button>' +
        (isAdmin() ? '<button data-t="a">رسالة إدارة</button>' : '') + '</div>' +
        '<div id="msf-body"><div class="msf-empty">بتحميل…</div></div>' +
        '<div style="text-align:center;margin-top:12px"><button class="msf-b alt" id="msf-close">إغلاق</button></div></div>';
      document.body.appendChild(ov);
      ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
      document.getElementById('msf-close').onclick = close;
      Array.prototype.forEach.call(document.querySelectorAll('#msf-tabs button'), function (b) {
        b.onclick = function () { state.tab = b.getAttribute('data-t'); render(); };
      });
    }
    ov.classList.add('on');
    OPEN = true;
    Promise.all([loadMsgs(), loadGroups()]).then(function () {
      localStorage.setItem(SEEN, String(Date.now()));
      render(); badge();
    });
  }
  function close() {
    var ov = document.getElementById('msf-ov');
    if (ov) ov.classList.remove('on');
    OPEN = false;
  }

  function mount() {
    if (document.getElementById('msf-fab')) return;
    css();
    var b = document.createElement('button');
    b.id = 'msf-fab';
    b.setAttribute('aria-label', 'الإشعارات وفرق المذاكرة');
    b.innerHTML = '🔔<span class="b" style="display:none">0</span>';
    b.onclick = open;
    document.body.appendChild(b);
    loadMsgs().then(function () { badge(); });
    setInterval(function () { loadMsgs().then(function () { if (!OPEN) badge(); }); }, 60000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  setTimeout(mount, 1800);
  setTimeout(mount, 4500);
})();
