/* MAHMOUD STUDY - student ban feature (admin ban panel + login block) */
(function () {
  'use strict';
  var CONTACT = '01558288143';
  var state = { bans: {}, students: [], loaded: false, q: '' };

  function fb() { return self.__cl; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function say(msg) {
    try { if (typeof toast === 'function') return toast(msg); } catch (e) {}
    alert(msg);
  }
  function ready() {
    try { return fb() && fb().apps && fb().apps.length && fb().auth && fb().firestore; } catch (e) { return false; }
  }

  /* ---------- enforcement: block banned students ---------- */
  var banUnsub = null, watchedUid = null;

  function showBanScreen(info) {
    var o = document.getElementById('msBanOverlay');
    if (!o) {
      o = document.createElement('div');
      o.id = 'msBanOverlay';
      o.setAttribute('dir', 'rtl');
      o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#0b1410;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:inherit';
      document.body.appendChild(o);
    }
    var reason = info && info.reason ? '<p style="margin:10px 0;color:#ffd0d0">السبب: ' + esc(info.reason) + '</p>' : '';
    o.innerHTML = '<div style="max-width:420px;border:1px solid #7a2b2b;background:#1a0f0f;border-radius:18px;padding:26px">' +
      '<div style="font-size:54px">🚫</div>' +
      '<h2 style="margin:10px 0;color:#fff">تم حظر حسابك</h2>' +
      '<p style="line-height:1.8;margin:8px 0">تم إيقاف حسابك من منصة MAHMOUD STUDY ولا يمكنك استخدام التطبيق.</p>' + reason +
      '<p style="line-height:1.8;margin:8px 0;color:#cfd8d3">لو شايف إن ده حصل بالغلط، تواصل مع الإدارة على واتساب:</p>' +
      '<a href="https://wa.me/2' + CONTACT + '" style="display:inline-block;margin-top:8px;padding:12px 22px;border-radius:12px;background:#1fc07f;color:#04150e;font-weight:700;text-decoration:none">' + CONTACT + '</a>' +
      '<div><button id="msBanClose" style="margin-top:16px;background:none;border:0;color:#9fb3a8;text-decoration:underline;font-size:14px;cursor:pointer">إغلاق</button></div></div>';
    o.style.display = 'flex';
    var b = document.getElementById('msBanClose');
    if (b) b.onclick = function () { o.style.display = 'none'; };
  }

  function enforce(info) {
    showBanScreen(info);
    try { fb().auth().signOut(); } catch (e) {}
  }

  function watchUser(u) {
    if (banUnsub) { try { banUnsub(); } catch (e) {} banUnsub = null; }
    watchedUid = null;
    if (!u) return;
    watchedUid = u.uid;
    try {
      banUnsub = fb().firestore().collection('bans').doc(u.uid).onSnapshot(function (snap) {
        if (snap.exists && (snap.data() || {}).banned !== false) enforce(snap.data());
      }, function () { /* offline or rules error: do not block */ });
    } catch (e) {}
  }

  function startEnforcement() {
    var tries = 0;
    (function wait() {
      if (ready()) {
        try { fb().auth().onAuthStateChanged(watchUser); } catch (e) {}
        return;
      }
      if (++tries < 120) setTimeout(wait, 500);
    })();
  }

  /* ---------- admin panel ---------- */
  function isAdminNow() {
    try { return !!adminUnlocked; } catch (e) { return false; }
  }
  function isAdminId(uid) {
    try { return typeof isAdminUid === 'function' && isAdminUid(uid); } catch (e) { return false; }
  }

  function card() {
    var c = document.getElementById('msBanCard');
    if (c) return c;
    var admin = document.getElementById('admin');
    if (!admin) return null;
    c = document.createElement('div');
    c.className = 'card';
    c.id = 'msBanCard';
    c.innerHTML =
      '<div class="row"><h2>🚫 حظر الطلبة</h2><button class="btn ghost small" id="msBanReload">تحميل / تحديث</button></div>' +
      '<p class="smallnote">الطالب المحظور لا يستطيع استخدام التطبيق ويظهر له رسالة حظر عند تسجيل الدخول. تقدر تفك الحظر في أي وقت. القائمة تعرض الطلبة اللي دخلوا المسابقات (لوحة الشرف) ويمكنك حظر أي حساب بالـ UID.</p>' +
      '<div class="row"><span class="muted" id="msBanStatus">لم يتم التحميل</span><span class="tag" id="msBanCount">0 محظور</span></div>' +
      '<div id="msBanList" class="empty"></div>' +
      '<label>بحث عن طالب بالاسم</label><input id="msBanSearch" placeholder="اكتب جزء من الاسم...">' +
      '<div id="msStudentList" class="empty">اضغط تحميل / تحديث لعرض الطلبة.</div>' +
      '<label>حظر بالـ UID (لو الطالب مش ظاهر فوق)</label>' +
      '<input id="msBanUid" placeholder="UID الطالب" dir="ltr"><input id="msBanName" placeholder="اسم الطالب (اختياري)"><input id="msBanReason" placeholder="سبب الحظر (اختياري)">' +
      '<button class="btn full danger" id="msBanManual">حظر هذا الحساب</button>';
    var anchor = document.getElementById('gradingQueue');
    var ref = anchor && anchor.closest ? anchor.closest('.card') : null;
    if (ref && ref.parentNode) ref.parentNode.insertBefore(c, ref); else admin.appendChild(c);
    document.getElementById('msBanReload').onclick = load;
    document.getElementById('msBanManual').onclick = function () {
      var uid = (document.getElementById('msBanUid').value || '').trim();
      if (!uid) return say('اكتب UID الطالب');
      ban(uid, document.getElementById('msBanName').value.trim(), document.getElementById('msBanReason').value.trim());
    };
    document.getElementById('msBanSearch').oninput = function () { state.q = this.value.trim().toLowerCase(); render(); };
    return c;
  }

  function load() {
    if (!isAdminNow()) return say('اللوحة للإدارة فقط');
    var st = document.getElementById('msBanStatus');
    if (st) st.textContent = 'جارٍ التحميل...';
    var db = fb().firestore();
    Promise.all([
      db.collection('bans').get(),
      db.collection('publicScores').limit(500).get()
    ]).then(function (r) {
      state.bans = {};
      r[0].forEach(function (d) { state.bans[d.id] = d.data() || {}; });
      state.students = [];
      r[1].forEach(function (d) {
        var v = d.data() || {};
        state.students.push({ uid: d.id, name: v.name || '(بدون اسم)', points: v.points || 0 });
      });
      state.loaded = true;
      if (st) st.textContent = 'تم التحميل';
      render();
    }).catch(function (e) {
      if (st) st.textContent = 'تعذر التحميل';
      console.warn('ban load', e);
      say('تعذر تحميل القائمة. تأكد إنك داخل بحساب الإدارة.');
    });
  }

  function row(uid, name, extra, banned) {
    return '<div class="row" style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,.08)">' +
      '<div style="flex:1;min-width:0"><b>' + esc(name) + '</b> <span class="muted" dir="ltr" style="font-size:11px">' + esc(uid.slice(0, 8)) + '…</span>' +
      (extra ? '<div class="muted" style="font-size:12px">' + esc(extra) + '</div>' : '') + '</div>' +
      (banned
        ? '<button class="btn ghost small" data-unban="' + esc(uid) + '">فك الحظر</button>'
        : '<button class="btn danger small" data-ban="' + esc(uid) + '">حظر</button>') + '</div>';
  }

  function render() {
    var bl = document.getElementById('msBanList'), sl = document.getElementById('msStudentList'), cnt = document.getElementById('msBanCount');
    if (!bl || !sl) return;
    var ids = Object.keys(state.bans);
    if (cnt) cnt.textContent = ids.length + ' محظور';
    bl.className = ids.length ? '' : 'empty';
    bl.innerHTML = ids.length
      ? '<h3 style="margin:10px 0 4px">المحظورون حالياً</h3>' + ids.map(function (u) {
        var b = state.bans[u];
        return row(u, b.name || 'حساب محظور', b.reason ? 'السبب: ' + b.reason : '', true);
      }).join('')
      : 'لا يوجد طلبة محظورين.';
    var q = state.q;
    var list = state.students.filter(function (s) { return !state.bans[s.uid] && (!q || s.name.toLowerCase().indexOf(q) >= 0); })
      .sort(function (a, b) { return b.points - a.points; }).slice(0, 80);
    sl.className = list.length ? '' : 'empty';
    sl.innerHTML = list.length
      ? list.map(function (s) { return row(s.uid, s.name, s.points + ' نقطة', false); }).join('')
      : (state.loaded ? 'لا توجد نتائج.' : 'اضغط تحميل / تحديث لعرض الطلبة.');
    var btns = document.getElementById('msBanCard').querySelectorAll('[data-ban],[data-unban]');
    Array.prototype.forEach.call(btns, function (b) {
      b.onclick = function () {
        var u = b.getAttribute('data-ban') || b.getAttribute('data-unban');
        if (b.hasAttribute('data-ban')) {
          var s = state.students.filter(function (x) { return x.uid === u; })[0];
          var reason = prompt('سبب الحظر (اختياري):', '') || '';
          ban(u, s ? s.name : '', reason.trim());
        } else unban(u);
      };
    });
  }

  function ban(uid, name, reason) {
    if (!isAdminNow()) return say('للإدارة فقط');
    if (isAdminId(uid)) return say('لا يمكن حظر حساب إدارة.');
    var me = fb().auth().currentUser;
    if (me && me.uid === uid) return say('لا يمكنك حظر حسابك.');
    if (!confirm('تأكيد حظر ' + (name || uid) + '؟ لن يستطيع دخول التطبيق.')) return;
    var doc = { banned: true, uid: uid, name: name || '', reason: reason || '', bannedAt: fb().firestore.FieldValue.serverTimestamp(), by: me ? me.uid : '' };
    fb().firestore().collection('bans').doc(uid).set(doc).then(function () {
      state.bans[uid] = { name: name, reason: reason };
      say('تم حظر الحساب');
      var u = document.getElementById('msBanUid'); if (u) u.value = '';
      render();
    }).catch(function (e) { console.warn('ban', e); say('فشل الحظر. تأكد إنك داخل بحساب الإدارة.'); });
  }

  function unban(uid) {
    if (!isAdminNow()) return say('للإدارة فقط');
    fb().firestore().collection('bans').doc(uid).delete().then(function () {
      delete state.bans[uid];
      say('تم فك الحظر');
      render();
    }).catch(function (e) { console.warn('unban', e); say('فشل فك الحظر'); });
  }

  function mountAdmin() {
    var tries = 0;
    (function wait() {
      if (document.getElementById('admin') && ready()) { card(); return; }
      if (++tries < 120) setTimeout(wait, 500);
    })();
  }

  function init() { startEnforcement(); mountAdmin(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* read-saver + score guard + submission retry (free, no extra Firestore reads) */
;(function () {
  try {
    var fb = self.__cl;
    if (!fb || !fb.firestore || !fb.firestore.Query || !fb.firestore.DocumentReference) return;
    var Q = fb.firestore.Query.prototype, D = fb.firestore.DocumentReference.prototype, C = fb.firestore.CollectionReference && fb.firestore.CollectionReference.prototype;
    var TS = fb.firestore.Timestamp;
    var PUB = { publicExams: 1, publicVideos: 1, publicHtmlExams: 1, publicAnnouncements: 1, forumPosts: 1 };
    var TTL = 15 * 60 * 1000, PFX = 'msPC1:';

    /* 1) never overwrite a public score with a capped one when the read of the old score failed */
    var oGet = D.get, oSet = D.set, SG = {};
    D.get = function () {
      var p = oGet.apply(this, arguments), path = this.path;
      if (path && path.indexOf('publicScores/') === 0) {
        var id = this.id;
        return p.then(function (s) { delete SG[id]; return s; }, function (e) { SG[id] = Date.now(); throw e; });
      }
      return p;
    };
    D.set = function () {
      var path = this.path;
      if (path && path.indexOf('publicScores/') === 0 && SG[this.id] && Date.now() - SG[this.id] < 15000) return Promise.resolve();
      return oSet.apply(this, arguments);
    };

    /* 2) public lists: use a 15-minute device cache instead of a fresh full read on every app open */
    var oSnap = Q.onSnapshot, oQGet = Q.get;
    function cname(q) {
      try {
        var k = q._delegate._query;
        if (k.filters.length || k.explicitOrderBy.length) return null;
        var p = k.path.canonicalString();
        return PUB[p] ? p : null;
      } catch (e) { return null; }
    }
    function ser(docs) {
      return JSON.stringify(docs.map(function (d) { return { i: d.id, d: d.data() }; }), function (k, v) {
        var o = this[k];
        if (o && TS && o instanceof TS) return { __ts: [o.seconds, o.nanoseconds] };
        return v;
      });
    }
    function rev(txt) {
      return JSON.parse(txt, function (k, v) {
        if (v && typeof v === 'object' && v.__ts && v.__ts.length === 2) return new TS(v.__ts[0], v.__ts[1]);
        return v;
      });
    }
    function mkSnap(arr) {
      var docs = arr.map(function (x) { return { id: x.i, exists: true, data: function () { return x.d; }, get: function (f) { return x.d[f]; } }; });
      return { docs: docs, size: docs.length, empty: !docs.length, forEach: function (f) { docs.forEach(f); }, docChanges: function () { return []; }, metadata: { fromCache: false, hasPendingWrites: false } };
    }
    Q.onSnapshot = function () {
      var args = arguments, q = this, name = cname(q);
      if (!name || typeof args[0] !== 'function') return oSnap.apply(this, args);
      var next = args[0], err = args[1];
      var key = PFX + name + ':' + (q._delegate._query.limit || 0);
      var dead = false, last = 0, timer = null;
      function readC() { try { var c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && c.t && c.x) return c; } catch (e) { } return null; }
      function emit(c) { try { next(mkSnap(rev(c.x))); } catch (e) { console.warn('cache emit', e); } }
      function pull() {
        oQGet.call(q).then(function (s) {
          if (dead) return;
          try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), x: ser(s.docs) })); } catch (e) { }
          last = Date.now();
          next(s);
        }, function (e) {
          if (dead) return;
          var c = readC();
          if (c) emit(c); else if (typeof err === 'function') err(e);
        });
      }
      function tick() { if (dead || document.hidden) return; if (Date.now() - last >= TTL) pull(); }
      var c0 = readC();
      if (c0 && Date.now() - c0.t < TTL) { last = c0.t; setTimeout(function () { if (!dead) emit(c0); }, 0); } else { pull(); }
      timer = setInterval(tick, 5 * 60 * 1000);
      document.addEventListener('visibilitychange', tick);
      return function () { dead = true; clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
    };

    /* 3) exam submissions: if the cloud save fails for a temporary reason, keep it on the device and retry */
    var QK = 'msQ1';
    function qread() { try { return JSON.parse(localStorage.getItem(QK) || '[]') || []; } catch (e) { return []; } }
    function qwrite(a) { try { localStorage.setItem(QK, JSON.stringify(a.slice(-30))); } catch (e) { } }
    var TRANS = { unavailable: 1, 'resource-exhausted': 1, 'deadline-exceeded': 1, 'failed-precondition': 1, aborted: 1, cancelled: 1 };
    var curUid = function () { try { for (var i = 0; i < fb.apps.length; i++) { var u = fb.apps[i].auth && fb.apps[i].auth().currentUser; if (u) return u.uid; } } catch (e) { } return null; };
    if (C && C.add) {
      var oAdd = C.add;
      C.add = function (data) {
        var coll = this, path = this.path;
        var p = oAdd.apply(this, arguments);
        if (path === 'examSubmissions' && data && data.studentUid) {
          p.then(null, function (e) {
            if (e && TRANS[e.code]) {
              var copy = {}; Object.keys(data).forEach(function (k) { copy[k] = data[k]; });
              copy.createdAt = new Date().toISOString();
              var a = qread(); a.push({ d: copy, n: 0 }); qwrite(a);
            }
          });
        }
        return p;
      };
      var flushing = false;
      var flush = function () {
        if (flushing) return; var a = qread(); if (!a.length) return;
        var uid = curUid(); if (!uid || document.hidden) return;
        var db; try { db = fb.apps[0].firestore(); for (var i = 0; i < fb.apps.length; i++) { if (fb.apps[i].auth && fb.apps[i].auth().currentUser) { db = fb.apps[i].firestore(); break; } } } catch (e) { return; }
        flushing = true;
        var rest = [], chain = Promise.resolve();
        a.forEach(function (it) {
          chain = chain.then(function () {
            if (it.d.studentUid !== uid) { rest.push(it); return; }
            return oAdd.call(db.collection('examSubmissions'), it.d).then(function () { }, function (e) { it.n++; if (it.n < 20) rest.push(it); });
          });
        });
        chain.then(function () { qwrite(rest); flushing = false; }, function () { flushing = false; });
      };
      setInterval(flush, 5 * 60 * 1000); setTimeout(flush, 20000); window.addEventListener('online', function () { setTimeout(flush, 3000); });
    }
  } catch (e) { try { console.warn('readsaver', e); } catch (_) { } }
})();
