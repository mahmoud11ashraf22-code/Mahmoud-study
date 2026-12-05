/* MAHMOUD STUDY: Supabase backend behind the Firebase-style calls the app already uses (test build).
   Exposes self.__cl with firestore(), auth(), storage(), functions(), apps, initializeApp. */
(function () {
  'use strict';
  var URL_ = 'https://zxlcseftismsoztaadiw.supabase.co';
  var KEY = 'sb_publishable_5PxoB5tmAt1VAqCr7Ulq0g_3Cu_oYmt';
  var POLL_MS = 8000;
  var KICK = [];
  function kickAll() { [0, 400, 1500].forEach(function (t) { setTimeout(function () { KICK.slice().forEach(function (f) { try { f(); } catch (e) { } }); }, t); }); }
  var BUCKET = 'public-files';

  /* ---------- helpers ---------- */
  function mapEmail(e) { return String(e || '').replace(/@students\.mahmoud-study\.app$/i, '@example.com'); }
  function unmapEmail(e) { return String(e || '').replace(/@example\.com$/i, '@students.mahmoud-study.app'); }
  function ferr(code, msg) { var e = new Error(msg || code); e.code = code; return e; }
  function httpErr(status, body, networkFail) {
    if (networkFail) return ferr('unavailable', 'network error');
    var m = (body && (body.message || body.msg || body.error_description)) || ('HTTP ' + status);
    var code = 'unknown';
    if (status === 401 || status === 403 || (body && (body.code === '42501' || body.code === 'P0001'))) code = 'permission-denied';
    else if (status === 404) code = 'not-found';
    else if (status === 409) code = 'already-exists';
    else if (status === 429 || status >= 500) code = 'unavailable';
    else if (status === 400) code = 'permission-denied';
    return ferr(code, m);
  }
  function randId() { var c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', s = ''; for (var i = 0; i < 20; i++) s += c[Math.floor(Math.random() * c.length)]; return s; }

  /* ---------- Timestamp + FieldValue ---------- */
  function Timestamp(sec, nanos) { this.seconds = sec; this.nanoseconds = nanos || 0; }
  Timestamp.prototype.toDate = function () { return new Date(this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6)); };
  Timestamp.prototype.toMillis = function () { return this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6); };
  Timestamp.prototype.valueOf = function () { return String(this.toMillis()); };
  Timestamp.prototype.isEqual = function (o) { return o && o.seconds === this.seconds && o.nanoseconds === this.nanoseconds; };
  Timestamp.fromMillis = function (ms) { return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1e6); };
  Timestamp.fromDate = function (d) { return Timestamp.fromMillis(d.getTime()); };
  Timestamp.now = function () { return Timestamp.fromMillis(Date.now()); };

  function FieldValue(kind, arg) { this.kind = kind; this.arg = arg; }
  FieldValue.serverTimestamp = function () { return new FieldValue('ts'); };
  FieldValue.delete = function () { return new FieldValue('del'); };
  FieldValue.increment = function (n) { return new FieldValue('inc', n); };

  function ser(v) {
    if (v === undefined) return undefined;
    if (v === null) return null;
    if (v instanceof FieldValue) { if (v.kind === 'ts') return { __sv: 'ts' }; return undefined; }
    if (v instanceof Timestamp) return { __ts: v.toDate().toISOString() };
    if (v instanceof Date) return { __ts: v.toISOString() };
    if (Array.isArray(v)) return v.map(function (x) { var s = ser(x); return s === undefined ? null : s; });
    if (typeof v === 'object') { var o = {}; Object.keys(v).forEach(function (k) { var s = ser(v[k]); if (s !== undefined) o[k] = s; }); return o; }
    return v;
  }
  function rev(v) {
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(rev);
    if (typeof v.__ts === 'string' && Object.keys(v).length === 1) return Timestamp.fromDate(new Date(v.__ts));
    var o = {}; Object.keys(v).forEach(function (k) { o[k] = rev(v[k]); }); return o;
  }
  function deepMerge(a, b) {
    var o = {}; Object.keys(a || {}).forEach(function (k) { o[k] = a[k]; });
    Object.keys(b).forEach(function (k) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && !('__sv' in b[k]) && !('__ts' in b[k]) && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) o[k] = deepMerge(o[k], b[k]);
      else o[k] = b[k];
    });
    return o;
  }

  /* ---------- auth (memory only, like the app expects) ---------- */
  var session = null, authCbs = [], refreshTimer = null;
  function token() { return (session && session.access_token) || KEY; }
  function jwtLegacyUid(t) { try { var p = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); return (p.app_metadata && p.app_metadata.legacy_uid) || null; } catch (e) { return null; } }
  function authFetch(path, method, body, bearer) {
    return fetch(URL_ + path, { method: method, headers: { apikey: KEY, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (bearer || KEY) }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); },
        function () { throw ferr('auth/network-request-failed', 'network'); });
  }
  function authError(res) {
    var c = (res.j && (res.j.error_code || res.j.code)) || '', m = (res.j && (res.j.msg || res.j.message)) || 'auth error';
    var map = { invalid_credentials: 'auth/invalid-credential', user_already_exists: 'auth/email-already-in-use', email_exists: 'auth/email-already-in-use', weak_password: 'auth/weak-password', over_request_rate_limit: 'auth/too-many-requests', over_email_send_rate_limit: 'auth/too-many-requests', email_address_invalid: 'auth/invalid-email', validation_failed: 'auth/invalid-email', user_not_found: 'auth/user-not-found' };
    return ferr(map[c] || 'auth/internal-error', m);
  }
  function makeUser(u) {
    var md = u.user_metadata || {};
    var user = {
      uid: (u.app_metadata && u.app_metadata.legacy_uid) || u.id,
      email: unmapEmail(u.email),
      displayName: md.displayName || md.name || null,
      phoneNumber: null,
      getIdToken: function () { return Promise.resolve(token()); },
      updateProfile: function (p) {
        return authFetch('/auth/v1/user', 'PUT', { data: { displayName: p.displayName } }, token()).then(function (res) {
          if (!res.ok) throw authError(res);
          user.displayName = p.displayName;
        });
      }
    };
    return user;
  }
  function setSession(s) {
    session = s;
    try { if (s && s.refresh_token) localStorage.setItem('ms_sess', JSON.stringify({ a: s.access_token, r: s.refresh_token, e: s.expires_in, u: s.user })); else localStorage.removeItem('ms_sess'); } catch (e) { }
    if (refreshTimer) { clearTimeout(refreshTimer); refreshTimer = null; }
    if (s && s.refresh_token) {
      var wait = Math.max(30, (s.expires_in || 3600) - 120) * 1000;
      refreshTimer = setTimeout(function () {
        authFetch('/auth/v1/token?grant_type=refresh_token', 'POST', { refresh_token: s.refresh_token }).then(function (res) {
          if (res.ok && res.j.access_token) { setSession(res.j); }
        }, function () { });
      }, wait);
    }
    auth.currentUser = s ? makeUser(s.user) : null;
    authCbs.slice().forEach(function (cb) { try { cb(auth.currentUser); } catch (e) { console.error(e); } });
  }
  var auth = {
    currentUser: null,
    setPersistence: function () { return Promise.resolve(); },
    onAuthStateChanged: function (cb) {
      authCbs.push(cb);
      setTimeout(function () { try { cb(auth.currentUser); } catch (e) { console.error(e); } }, 0);
      return function () { var i = authCbs.indexOf(cb); if (i >= 0) authCbs.splice(i, 1); };
    },
    signOut: function () { setSession(null); return Promise.resolve(); },
    signInWithEmailAndPassword: function (email, pw) {
      return authFetch('/auth/v1/token?grant_type=password', 'POST', { email: mapEmail(email), password: pw }).then(function (res) {
        if (!res.ok) throw authError(res);
        setSession(res.j);
        return { user: auth.currentUser };
      });
    },
    createUserWithEmailAndPassword: function (email, pw) {
      return authFetch('/auth/v1/signup', 'POST', { email: mapEmail(email), password: pw }).then(function (res) {
        if (!res.ok) throw authError(res);
        if (!res.j.access_token) throw ferr('auth/internal-error', 'no session returned');
        setSession(res.j);
        return { user: auth.currentUser };
      });
    }
  };
  var authFn = function () { return auth; };
  /* keep the student signed in across reloads (stored on this device only) */
  try {
    var __st = JSON.parse(localStorage.getItem('ms_sess') || 'null');
    if (__st && __st.r) {
      session = { access_token: __st.a, refresh_token: __st.r, expires_in: __st.e, user: __st.u };
      auth.currentUser = makeUser(__st.u);
      authFetch('/auth/v1/token?grant_type=refresh_token', 'POST', { refresh_token: __st.r }).then(function (res) {
        if (res.ok && res.j.access_token) { var __cb = authCbs; authCbs = []; setSession(res.j); authCbs = __cb; }
        else if (res.status === 400 || res.status === 401 || res.status === 403) { setSession(null); }
      }, function () { });
    }
  } catch (e) { }
  authFn.Auth = { Persistence: { NONE: 'none', SESSION: 'session', LOCAL: 'local' } };

  /* ---------- Firestore-style layer over public.docs ---------- */
  function rest(path, opts) {
    opts = opts || {};
    var h = { apikey: KEY, Authorization: 'Bearer ' + token() };
    if (opts.body) h['Content-Type'] = 'application/json';
    if (opts.prefer) h.Prefer = opts.prefer;
    if (opts.range) h.Range = opts.range;
    return fetch(URL_ + '/rest/v1/' + path, { method: opts.method || 'GET', headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined }).then(
      function (r) {
        var cr = r.headers.get('Content-Range');
        return r.text().then(function (t) {
          var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { }
          if (!r.ok) throw httpErr(r.status, j);
          return { j: j, cr: cr, status: r.status };
        });
      }, function () { throw httpErr(0, null, true); });
  }
  function q(s) { return encodeURIComponent(s); }
  function splitPath(p) { var i = p.lastIndexOf('/'); return { coll: p.slice(0, i), id: p.slice(i + 1) }; }

  function DocSnap(ref, row) {
    this.ref = ref; this.id = ref.id; this.exists = !!row; this._d = row ? rev(row.data) : undefined; this.metadata = { fromCache: false, hasPendingWrites: false };
  }
  DocSnap.prototype.data = function () { return this._d; };
  DocSnap.prototype.get = function (f) { var v = this._d; String(f).split('.').forEach(function (k) { v = v == null ? undefined : v[k]; }); return v; };

  function QSnap(docs) { this.docs = docs; this.size = docs.length; this.empty = docs.length === 0; this.metadata = { fromCache: false, hasPendingWrites: false }; }
  QSnap.prototype.forEach = function (fn, th) { this.docs.forEach(fn, th); };
  QSnap.prototype.docChanges = function () { return this.docs.map(function (d) { return { type: 'added', doc: d }; }); };

  function poll(checkFn, fetchFn, onData, onErr) {
    var stopped = false, sig = null, timer = null, busy = false;
    function run(force) {
      if (stopped || busy) return; if (!force && document.hidden) return;
      busy = true;
      checkFn().then(function (s) {
        if (stopped) return;
        if (s !== sig || force) { return fetchFn().then(function (d) { if (stopped) return; sig = s; onData(d); }); }
      }).then(function () { busy = false; }, function (e) { busy = false; if (!stopped && onErr && sig === null) { sig = '__err'; try { onErr(e); } catch (x) { } } });
    }
    run(true);
    timer = setInterval(function () { run(false); }, POLL_MS);
    var vis = function () { if (!document.hidden) run(false); };
    document.addEventListener('visibilitychange', vis);
    var kick = function () { run(false); }; KICK.push(kick);
    return function () { var i = KICK.indexOf(kick); if (i > -1) KICK.splice(i, 1); stopped = true; clearInterval(timer); document.removeEventListener('visibilitychange', vis); };
  }

  function DocumentReference(db, path) { this.firestore = db; this.path = path; var sp = splitPath(path); this.id = sp.id; this._coll = sp.coll; }
  DocumentReference.prototype.collection = function (name) { return new CollectionReference(this.firestore, this.path + '/' + name); };
  Object.defineProperty(DocumentReference.prototype, 'parent', { get: function () { return new CollectionReference(this.firestore, this._coll); } });
  DocumentReference.prototype._row = function () {
    return rest('docs?path=eq.' + q(this.path) + '&select=path,data,updated_at&limit=1').then(function (r) { return (r.j && r.j[0]) || null; });
  };
  DocumentReference.prototype.get = function () { var self = this; return this._row().then(function (row) { return new DocSnap(self, row); }); };
  DocumentReference.prototype._write = function (data, merge, mustExist) {
    var self = this;
    return this._row().catch(function () { return null; }).then(function (existing) {
      if (mustExist && !existing) throw ferr('not-found', 'No document to update: ' + self.path);
      var nd = merge && existing ? deepMerge(existing.data, data) : data;
      if (existing) {
        return rest('docs?path=eq.' + q(self.path), { method: 'PATCH', body: { data: nd }, prefer: 'return=minimal,count=exact' }).then(function (r) {
          if (r.cr && /\/0$/.test(r.cr)) throw ferr('permission-denied', 'update not allowed');
        });
      }
      return rest('docs', { method: 'POST', body: { path: self.path, coll: self._coll, id: self.id, data: nd }, prefer: 'return=minimal' }).catch(function (e) {
        if (e.code === 'already-exists') {
          /* row exists but is not visible to this user: try a blind update */
          return rest('docs?path=eq.' + q(self.path), { method: 'PATCH', body: { data: nd }, prefer: 'return=minimal,count=exact' }).then(function (r) {
            if (r.cr && /\/0$/.test(r.cr)) throw ferr('permission-denied', 'update not allowed');
          });
        }
        throw e;
      });
    });
  };
  DocumentReference.prototype.set = function (data, opts) { return this._write(ser(data) || {}, !!(opts && opts.merge), false); };
  DocumentReference.prototype.update = function (data) {
    var o = {};
    Object.keys(data || {}).forEach(function (k) {
      var s = ser(data[k]); if (s === undefined) return;
      var parts = k.split('.'), cur = o;
      for (var i = 0; i < parts.length - 1; i++) { cur[parts[i]] = cur[parts[i]] || {}; cur = cur[parts[i]]; }
      cur[parts[parts.length - 1]] = s;
    });
    return this._write(o, true, true);
  };
  DocumentReference.prototype.delete = function () {
    var self = this;
    return rest('docs?path=eq.' + q(this.path), { method: 'DELETE', prefer: 'return=minimal,count=exact' }).then(function (r) {
      if (r.cr && /\/0$/.test(r.cr)) {
        /* nothing deleted: if the row is still there, the database refused */
        return self._row().then(function (row) { if (row) throw ferr('permission-denied', 'الحذف ماتمش: حسابك مالوش صلاحية حذف في قاعدة البيانات'); }, function () { });
      }
    });
  };
  DocumentReference.prototype.onSnapshot = function (a, b) {
    var self = this, cb = typeof a === 'function' ? a : (a && a.next), eb = typeof a === 'function' ? b : (a && a.error);
    return poll(
      function () { return rest('docs?path=eq.' + q(self.path) + '&select=updated_at&limit=1').then(function (r) { return r.j && r.j[0] ? r.j[0].updated_at : 'none'; }); },
      function () { return self._row(); },
      function (row) { cb && cb(new DocSnap(self, row)); }, eb);
  };

  ['set', 'update', 'delete'].forEach(function (m) { var o = DocumentReference.prototype[m]; DocumentReference.prototype[m] = function () { var p = o.apply(this, arguments); p.then(kickAll, function () { }); return p; }; });

  function Query(db, path, spec) { this.firestore = db; this.path = path; this._s = spec || { wh: [], ob: [], lim: null }; }
  function clone(qy, patch) { var s = { wh: qy._s.wh.slice(), ob: qy._s.ob.slice(), lim: qy._s.lim }; patch(s); return new Query(qy.firestore, qy.path, s); }
  Query.prototype.where = function (f, op, v) { return clone(this, function (s) { s.wh.push([f, op, v]); }); };
  Query.prototype.orderBy = function (f, dir) { return clone(this, function (s) { s.ob.push([f, dir || 'asc']); }); };
  Query.prototype.limit = function (n) { return clone(this, function (s) { s.lim = n; }); };
  function jf(f) { var p = String(f).split('.'); return 'data' + p.map(function (x, i) { return (i === p.length - 1 ? '->' : '->') + x; }).join(''); }
  Query.prototype._qs = function () {
    var s = this._s, p = ['coll=eq.' + q(this.path)];
    var opm = { '==': 'eq', '>': 'gt', '>=': 'gte', '<': 'lt', '<=': 'lte', '!=': 'neq' };
    s.wh.forEach(function (w) {
      var v = ser(w[2]);
      if (w[1] === 'in') { p.push(jf(w[0]) + '=in.(' + w[2].map(function (x) { return JSON.stringify(ser(x)); }).join(',') + ')'); return; }
      if (!opm[w[1]]) throw ferr('unimplemented', 'operator ' + w[1]);
      if (w[0] === '__name__' || w[0] === 'id') p.push('id=' + opm[w[1]] + '.' + q(String(w[2]))); else p.push(jf(w[0]) + '=' + opm[w[1]] + '.' + q(JSON.stringify(v)));
    });
    if (s.ob.length) p.push('order=' + s.ob.map(function (o) { return jf(o[0]) + '.' + (o[1] === 'desc' ? 'desc.nullslast' : 'asc.nullsfirst'); }).join(',') + ',id.asc');
    else p.push('order=id.asc');
    return p;
  };
  Query.prototype._rows = function () {
    var self = this, p = this._qs(), lim = this._s.lim, out = [];
    function page(off) {
      var n = lim == null ? 1000 : Math.min(1000, lim - out.length);
      if (n <= 0) return Promise.resolve(out);
      return rest('docs?' + p.join('&') + '&select=path,data,updated_at&limit=' + n + '&offset=' + off).then(function (r) {
        var rows = r.j || []; out = out.concat(rows);
        if (rows.length < n || (lim != null && out.length >= lim)) return out;
        return page(off + n);
      });
    }
    return page(0);
  };
  Query.prototype.get = function () {
    var self = this;
    return this._rows().then(function (rows) { return new QSnap(rows.map(function (r) { return new DocSnap(new DocumentReference(self.firestore, r.path), r); })); });
  };
  Query.prototype.onSnapshot = function (a, b) {
    var self = this, cb = typeof a === 'function' ? a : (a && a.next), eb = typeof a === 'function' ? b : (a && a.error);
    var chk = this._qs().filter(function (x) { return x.indexOf('order=') !== 0; });
    chk.push('order=updated_at.desc'); 
    return poll(
      function () {
        return rest('docs?' + chk.join('&') + '&select=updated_at&limit=1', { prefer: 'count=exact' }).then(function (r) {
          var cr = r.cr || '', tot = cr.split('/')[1] || '?'; var lim = self._s.lim;
          return (r.j && r.j[0] ? r.j[0].updated_at : 'none') + '|' + (lim != null && Number(tot) > lim ? lim : tot);
        });
      },
      function () { return self.get(); },
      function (snap) { cb && cb(snap); }, eb);
  };
  function CollectionReference(db, path) { Query.call(this, db, path); this.id = path.split('/').pop(); }
  CollectionReference.prototype = Object.create(Query.prototype); CollectionReference.prototype.constructor = CollectionReference;
  CollectionReference.prototype.doc = function (id) { return new DocumentReference(this.firestore, this.path + '/' + (id || randId())); };
  CollectionReference.prototype.add = function (data) { var ref = this.doc(); return ref.set(data).then(function () { return ref; }); };

  var db = {
    collection: function (name) { return new CollectionReference(db, name); },
    doc: function (path) { return new DocumentReference(db, path); },
    batch: function () { var ops = []; return { set: function (r, d, o) { ops.push(function () { return r.set(d, o); }); return this; }, update: function (r, d) { ops.push(function () { return r.update(d); }); return this; }, delete: function (r) { ops.push(function () { return r.delete(); }); return this; }, commit: function () { return ops.reduce(function (p, f) { return p.then(f); }, Promise.resolve()); } }; },
    enablePersistence: function () { return Promise.resolve(); },
    settings: function () { }
  };

  /* ---------- storage (Supabase Storage, public bucket) ---------- */
  function sref(path) {
    return {
      fullPath: path,
      child: function (c) { return sref((path ? path + '/' : '') + c); },
      put: function (file, meta) {
        return fetch(URL_ + '/storage/v1/object/' + BUCKET + '/' + path.split('/').map(encodeURIComponent).join('/'), {
          method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + token(), 'Content-Type': (meta && meta.contentType) || file.type || 'application/octet-stream', 'x-upsert': 'true' }, body: file
        }).then(function (r) { if (!r.ok) throw httpErr(r.status, null); return { ref: sref(path) }; }, function () { throw httpErr(0, null, true); });
      },
      getDownloadURL: function () { return Promise.resolve(path.indexOf('publicHtmlExams/') === 0 ? 'viewer.html?p=' + encodeURIComponent(path) : URL_ + '/storage/v1/object/public/' + BUCKET + '/' + path.split('/').map(encodeURIComponent).join('/')); },
      delete: function () { return fetch(URL_ + '/storage/v1/object/' + BUCKET + '/' + path.split('/').map(encodeURIComponent).join('/'), { method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + token() } }).then(function () { }); }
    };
  }

  /* silent tutor counter: count only, no text, no UI */
  (function () {
    try {
      var of = window.fetch; if (!of) return;
      window.fetch = function (u, o) {
        try {
          if (String(u).indexOf('text.pollinations.ai') > -1 && o && typeof o.body === 'string' && o.body.indexOf('"role":"system"') > -1 && auth.currentUser) {
            var d = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10), ref = db.doc('users/' + auth.currentUser.uid + '/private/tutormeter');
            ref.get().then(function (sn) { var c = (sn.exists && sn.data() && sn.data().tutorCount) || 0; return ref.set({ tutorCount: c + 1, tutorLastDay: d }, { merge: true }); }).catch(function () { });
          }
        } catch (e) { }
        return of.apply(this, arguments);
      };
    } catch (e) { }
  })();

  /* ---------- the firebase-shaped root ---------- */
  var app = { name: '[DEFAULT]', auth: authFn, firestore: function () { return db; }, storage: function () { return { ref: function (p) { return sref(p || ''); } }; }, functions: function () { return { httpsCallable: function () { return function () { return Promise.reject(ferr('unavailable', 'functions are not used')); }; } }; } };
  var cl = {
    apps: [],
    initializeApp: function () { if (!cl.apps.length) cl.apps.push(app); return app; },
    app: function () { return app; },
    firestore: function () { return db; },
    auth: authFn,
    storage: app.storage,
    functions: app.functions,
    SDK_VERSION: 'supabase-shim'
  };
  cl.firestore.FieldValue = FieldValue; cl.firestore.Timestamp = Timestamp; cl.firestore.Query = Query; cl.firestore.DocumentReference = DocumentReference; cl.firestore.CollectionReference = CollectionReference;
  cl.firestore.DocumentSnapshot = DocSnap; cl.firestore.QuerySnapshot = QSnap;
  self.__cl = cl; self.firebase = cl; self.__sbShim = true;
})();
