// Verbindung zur Online-Datenbank (Supabase) – ohne Zusatz-Bibliotheken
(function () {
  'use strict';
  var URL_ = 'https://tdpuohctrcsvbafpixjp.supabase.co';
  var KEY = 'sb_publishable_y7lWvyeTfSGTtXk3aW3cAg_fyzBwAmJ';

  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var session = load('bo.session', null);

  function setSession(s) {
    if (s && s.access_token) {
      session = { access_token: s.access_token, refresh_token: s.refresh_token,
        expires_at: s.expires_at || (Math.floor(Date.now() / 1000) + (s.expires_in || 3600)), user: s.user };
    } else session = null;
    save('bo.session', session);
  }

  function errText(j, status) {
    var m = (j && (j.msg || j.message || j.error_description || j.error)) || ('Fehler ' + status);
    if (/invalid login credentials/i.test(m)) return 'E-Mail oder Passwort falsch.';
    if (/email not confirmed/i.test(m)) return 'Bitte zuerst den Link in der Bestätigungs-Mail antippen.';
    if (/already registered|already exists/i.test(m)) return 'Diese E-Mail ist schon registriert. Bitte anmelden.';
    if (/database error saving new user|einladungscode/i.test(m)) return 'Einladungscode falsch.';
    if (/password should be at least/i.test(m)) return 'Passwort muss mindestens 6 Zeichen haben.';
    if (/rate limit/i.test(m)) return 'Zu viele Versuche. Bitte kurz warten.';
    if (/jwt expired/i.test(m)) return 'Sitzung abgelaufen. Bitte neu anmelden.';
    return m;
  }

  function raw(path, opts) {
    opts = opts || {};
    var h = Object.assign({ apikey: KEY, 'Content-Type': 'application/json' }, opts.headers || {});
    if (opts.auth !== false && session) h.Authorization = 'Bearer ' + session.access_token;
    return fetch(URL_ + path, { method: opts.method || 'GET', headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) {
        return r.text().then(function (t) {
          var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
          if (!r.ok) { var err = new Error(errText(j, r.status)); err.status = r.status; throw err; }
          return j;
        });
      });
  }

  var refreshing = null;
  function ensureFresh() {
    if (!session) return Promise.resolve();
    if (session.expires_at - 60 > Date.now() / 1000) return Promise.resolve();
    if (!refreshing) {
      refreshing = raw('/auth/v1/token?grant_type=refresh_token', { method: 'POST', auth: false, body: { refresh_token: session.refresh_token } })
        .then(setSession)
        .catch(function (e) { if (e.status && e.status < 500) setSession(null); throw e; })
        .finally(function () { refreshing = null; });
    }
    return refreshing;
  }

  function db(path, opts) {
    return ensureFresh().then(function () { return raw('/rest/v1/' + path, opts); });
  }

  window.API = {
    get user() { return session && session.user; },
    loggedIn: function () { return !!session; },
    signIn: function (email, password) {
      return raw('/auth/v1/token?grant_type=password', { method: 'POST', auth: false, body: { email: email, password: password } })
        .then(function (s) { setSession(s); return s; });
    },
    signUp: function (email, password, name, invite) {
      return raw('/auth/v1/signup', { method: 'POST', auth: false,
        body: { email: email, password: password, data: { name: name, invite: invite } } })
        .then(function (s) {
          if (s && s.access_token) { setSession(s); return { session: true }; }
          return { session: false };
        });
    },
    resetPassword: function (email) {
      return raw('/auth/v1/recover', { method: 'POST', auth: false, body: { email: email } });
    },
    signOut: function () {
      var p = session ? raw('/auth/v1/logout', { method: 'POST' }).catch(function () {}) : Promise.resolve();
      setSession(null); return p;
    },
    // Tabellen
    me: function () {
      return db('profiles?select=id,name,is_host&id=eq.' + session.user.id).then(function (r) { return r[0]; });
    },
    setName: function (name) {
      return db('profiles?id=eq.' + session.user.id, { method: 'PATCH', body: { name: name } });
    },
    builds: function () {
      return db('builds?select=id,civ,title,goal,data,owner,updated_at,profiles(name)&order=updated_at.desc');
    },
    build: function (id) {
      return db('builds?select=id,civ,title,goal,data,owner,updated_at,profiles(name)&id=eq.' + id).then(function (r) { return r[0]; });
    },
    createBuild: function (b) {
      b = Object.assign({ owner: session.user.id }, b);
      return db('builds', { method: 'POST', headers: { Prefer: 'return=representation' }, body: b }).then(function (r) { return r[0]; });
    },
    updateBuild: function (id, b) {
      return db('builds?id=eq.' + id, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: b })
        .then(function (r) { if (!r || !r.length) throw new Error('Keine Berechtigung zum Ändern.'); return r[0]; });
    },
    deleteBuild: function (id) {
      return db('builds?id=eq.' + id, { method: 'DELETE', headers: { Prefer: 'return=representation' } })
        .then(function (r) { if (!r || !r.length) throw new Error('Keine Berechtigung zum Löschen.'); });
    },
    saveRun: function (run) {
      return db('runs', { method: 'POST', headers: { Prefer: 'return=representation' }, body: run }).then(function (r) { return r[0]; });
    },
    runs: function (buildId, all) {
      var q = 'runs?select=id,user_id,build_id,build_title,civ,played_at,duration,steps,note,profiles(name)&order=played_at.desc&limit=200';
      if (buildId) q += '&build_id=eq.' + buildId;
      if (!all) q += '&user_id=eq.' + session.user.id;
      return db(q);
    },
    run: function (id) {
      return db('runs?select=id,user_id,build_id,build_title,civ,played_at,duration,steps,note,profiles(name)&id=eq.' + id).then(function (r) { return r[0]; });
    },
    updatePassword: function (pw) {
      return ensureFresh().then(function () { return raw('/auth/v1/user', { method: 'PUT', body: { password: pw } }); });
    },
    // Rücksprung aus Bestätigungs- oder Passwort-Mail: #access_token=...&type=...
    fromUrlHash: function () {
      var h = location.hash;
      if (h.indexOf('access_token=') < 0) return Promise.resolve(null);
      var p = {};
      h.replace(/^#/, '').split('&').forEach(function (kv) { var a = kv.split('='); p[a[0]] = decodeURIComponent(a[1] || ''); });
      history.replaceState(null, '', location.pathname + location.search);
      var s = { access_token: p.access_token, refresh_token: p.refresh_token, expires_in: +p.expires_in || 3600 };
      setSession(s);
      return raw('/auth/v1/user').then(function (u) { session.user = u; setSession(session); return p.type || 'login'; });
    },
    // AoE4-Account + Spiele
    aoeLink: function () {
      return db('aoe_links?select=profile_id,aoe_name,last_game_at,last_error&user_id=eq.' + session.user.id).then(function (r) { return r[0] || null; });
    },
    setAoeLink: function (pid, name) {
      return db('aoe_links', { method: 'POST', headers: { Prefer: 'return=representation' }, body: { user_id: session.user.id, profile_id: pid, aoe_name: name } })
        .then(function (r) { return r[0]; })
        .catch(function (e) { if (/duplicate|unique/i.test(e.message)) throw new Error('Dieser AoE4-Account ist schon mit einem anderen App-Konto verknüpft.'); throw e; });
    },
    deleteAoeLink: function () { return db('aoe_links?user_id=eq.' + session.user.id, { method: 'DELETE' }); },
    uploadKey: function () {
      return db('upload_keys?select=key&user_id=eq.' + session.user.id).then(function (r) {
        if (r[0]) return r[0].key;
        return db('upload_keys', { method: 'POST', headers: { Prefer: 'return=representation' }, body: { user_id: session.user.id } }).then(function (x) { return x[0].key; });
      });
    },
    resetUploadKey: function () {
      return db('upload_keys?user_id=eq.' + session.user.id, { method: 'DELETE' });
    },
    matches: function (all) {
      var q = 'matches?select=id,user_id,game_id,started_at,duration,map,kind,civ,result,metrics,tips,build_id,profiles(name)&order=started_at.desc&limit=100';
      if (!all) q += '&user_id=eq.' + session.user.id;
      return db(q);
    },
    match: function (id) {
      return db('matches?select=*,profiles(name)&id=eq.' + id).then(function (r) { return r[0]; });
    },
    setMatchBuild: function (id, buildId) {
      return db('matches?id=eq.' + id, { method: 'PATCH', body: { build_id: buildId } });
    },
    deleteMatch: function (id) { return db('matches?id=eq.' + id, { method: 'DELETE' }); },
    searchPlayers: function (q) {
      return fetch('https://aoe4world.com/api/v0/players/search?query=' + encodeURIComponent(q))
        .then(function (r) { if (!r.ok) throw new Error('Suche bei AoE4 World fehlgeschlagen'); return r.json(); })
        .then(function (j) { return j.players || []; });
    },
    FN_URL: URL_ + '/functions/v1/import-games',
    deleteRun: function (id) { return db('runs?id=eq.' + id, { method: 'DELETE' }); },
    inviteCode: function () {
      return db('app_settings?select=value&key=eq.invite_code').then(function (r) { return r[0] && r[0].value; });
    },
    setInviteCode: function (v) {
      return db('app_settings?key=eq.invite_code', { method: 'PATCH', body: { value: v } });
    }
  };
})();
