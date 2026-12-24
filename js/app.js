(function () {
  'use strict';
  var G = window.GAME, A = window.API;

  // ------------------------------------------------------------------
  //  Hilfen
  // ------------------------------------------------------------------
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('bo.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('bo.' + k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem('bo.' + k); } catch (e) {} }
  };
  var P = {
    play: '<polygon points="7 4 19 12 7 20 7 4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    house: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    moon: '<path d="M20 13A8 8 0 1 1 11 4a6.5 6.5 0 0 0 9 9z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    swords: '<path d="M4 4l10 10"/><path d="M20 4L10 14"/><path d="M4 4h4M4 4v4M20 4h-4M20 4v4"/><path d="M12 16l-4 4M12 16l4 4M8 12l-4 4M16 12l4 4"/>',
    up: '<path d="M12 20V5"/><path d="M5 12l7-7 7 7"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v5h5"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><path d="M5 19h14"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    wand: '<path d="M4 20L16 8M14 4v3M18 6h3M19 10v2M12 2h0"/>'
  };
  function ic(n) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (P[n] || P.info) + '</svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function $(id) { return document.getElementById(id); }
  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function settings() {
    return Object.assign({ autoscroll: true, wake: true, tts: true, lead: 5, ttsNext: false }, store.get('settings', {}));
  }
  var app = $('app');
  var me = store.get('me', null);
  var cleanup = [];
  function onLeave(fn) { cleanup.push(fn); }

  function topbar(title, sub, left, right) {
    return '<div class="top"><div class="top-in">' + (left || '') +
      '<h1>' + esc(title) + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</h1>' + (right || '') + '</div></div>';
  }
  function backBtn(to) { return '<button class="icon-btn" data-go="' + (to || '#/') + '" aria-label="Zurück">' + ic('back') + '</button>'; }
  function canEdit(b) { return me && b && (b.owner === me.id || me.is_host); }
  function ownerName(b) { return b.owner ? (b.profiles && b.profiles.name) || '?' : 'Vorlage'; }

  function resChips(d, stone) {
    var h = '<div class="chips"><span class="chip f">' + d[0] + '</span><span class="chip w">' + d[1] + '</span><span class="chip g">' + d[2] + '</span>' +
      (stone ? '<span class="chip s">' + d[3] + '</span>' : '') + '</div>';
    var sum = d[0] + d[1] + d[2] + (stone ? d[3] : 0) || 1;
    h += '<div class="bar"><i style="width:' + d[0] / sum * 100 + '%;background:var(--food)"></i><i style="width:' + d[1] / sum * 100 +
      '%;background:var(--wood)"></i><i style="width:' + d[2] / sum * 100 + '%;background:var(--gold)"></i>' +
      (stone ? '<i style="width:' + d[3] / sum * 100 + '%;background:var(--stone)"></i>' : '') + '</div>';
    return h;
  }
  function itemImg(it) { return it && it.i ? '<img class="item-ic" loading="lazy" alt="" src="' + G.icon(it) + '">' : ''; }
  function typeIcon(r) {
    if (r.item) return itemImg(r.item);
    var s = r.step;
    return ic(s.type === 'vills' ? 'user' : s.type === 'age' ? 'up' : 'info');
  }

  // ------------------------------------------------------------------
  //  Builds-Liste (mit Offline-Kopie)
  // ------------------------------------------------------------------
  var buildsCache = store.get('builds', []);
  function loadBuilds() {
    return A.builds().then(function (list) { buildsCache = list; store.set('builds', list); return list; });
  }
  function getBuild(id) {
    return A.build(id).then(function (b) {
      if (!b) throw new Error('Build nicht gefunden (evtl. gelöscht).');
      return b;
    }).catch(function (e) {
      var c = buildsCache.filter(function (x) { return x.id === id; })[0];
      if (c && !e.status) return c;
      throw e;
    });
  }

  // Runden, die offline beendet wurden, später hochladen
  function syncPending() {
    var p = store.get('pendingRuns', []);
    if (!p.length || !A.loggedIn()) return;
    var next = p[0];
    A.saveRun(next).then(function () {
      store.set('pendingRuns', store.get('pendingRuns', []).slice(1)); syncPending();
    }).catch(function () {});
  }

  // ------------------------------------------------------------------
  //  Anmeldung
  // ------------------------------------------------------------------
  function viewLogin(mode) {
    mode = mode || 'login';
    var reg = mode === 'register';
    var h = '<div class="auth"><h1>Build Orders</h1><div class="hint">AoE4-Build-Orders zum Abhaken – zusammen mit deinen Kollegen.</div>' +
      '<div class="tabs"><button data-mode="login" class="' + (reg ? '' : 'on') + '">Anmelden</button>' +
      '<button data-mode="register" class="' + (reg ? 'on' : '') + '">Registrieren</button></div>' +
      '<form id="f">' +
      (reg ? '<label class="field"><span>Dein Name (sehen die anderen)</span><input type="text" id="name" maxlength="40" required autocomplete="nickname"></label>' : '') +
      '<label class="field"><span>E-Mail</span><input type="email" id="email" required autocomplete="email"></label>' +
      '<label class="field"><span>Passwort' + (reg ? ' (mind. 6 Zeichen)' : '') + '</span><input type="password" id="pw" required minlength="6" autocomplete="' + (reg ? 'new-password' : 'current-password') + '"></label>' +
      (reg ? '<label class="field"><span>Einladungscode (bekommst du vom Host)</span><input type="text" id="inv" required autocapitalize="characters"></label>' : '') +
      '<div class="err" id="err"></div>' +
      '<div class="btn-row"><button class="btn primary" style="flex:1" id="go">' + (reg ? 'Konto anlegen' : 'Anmelden') + '</button></div>' +
      '</form>' + (reg ? '' : '<button class="link" id="forgot">Passwort vergessen?</button>') +
      '<div class="credit">Spieldaten: AoE4 World · Age of Empires IV © Microsoft</div></div>';
    app.innerHTML = h;
    app.querySelectorAll('[data-mode]').forEach(function (b) { b.onclick = function () { viewLogin(b.dataset.mode); }; });
    $('f').onsubmit = function (e) {
      e.preventDefault();
      var err = $('err'), btn = $('go'); err.textContent = ''; btn.disabled = true;
      var email = $('email').value.trim(), pw = $('pw').value;
      var p = reg ? A.signUp(email, pw, $('name').value.trim(), $('inv').value.trim().toUpperCase())
        : A.signIn(email, pw).then(function () { return { session: true }; });
      p.then(function (r) {
        if (!r.session) {
          app.innerHTML = '<div class="auth"><h1>Fast geschafft</h1><p>Wir haben dir eine Mail an <b>' + esc(email) +
            '</b> geschickt. Tipp auf den Link darin, dann kannst du dich anmelden.</p><button class="btn primary" id="ok">Zur Anmeldung</button></div>';
          $('ok').onclick = function () { viewLogin('login'); };
          return;
        }
        return afterLogin();
      }).catch(function (e2) { err.textContent = e2.message; btn.disabled = false; });
    };
    if (!reg) $('forgot').onclick = function () {
      $('err').textContent = 'Sag dem Host Bescheid – er kann dein Passwort zurücksetzen lassen.';
    };
  }
  function viewNewPassword() {
    app.innerHTML = '<div class="auth"><h1>Neues Passwort</h1><label class="field"><span>Neues Passwort (mind. 6 Zeichen)</span>' +
      '<input type="password" id="pw" minlength="6" autocomplete="new-password"></label><div class="err" id="err"></div>' +
      '<div class="btn-row"><button class="btn primary" id="go">Speichern</button></div></div>';
    $('go').onclick = function () {
      A.updatePassword($('pw').value).then(function () { toast('Passwort geändert ✔'); location.hash = '#/'; route(); })
        .catch(function (e) { $('err').textContent = e.message; });
    };
  }
  function afterLogin() {
    return A.me().then(function (p) {
      me = p; store.set('me', p);
      syncPending();
      location.hash = '#/'; route();
    });
  }

  // ------------------------------------------------------------------
  //  Startseite
  // ------------------------------------------------------------------
  var homeFilter = 'alle', homeSearch = '';
  function viewHome() {
    var h = topbar('Build Orders', me ? 'Hallo ' + me.name : '', '',
      '<button class="icon-btn" data-go="#/meta" aria-label="Patch und Meta">' + ic('crown') + '</button>' +
      '<button class="icon-btn" data-go="#/fortschritt" aria-label="Meine Spiele und Fortschritt">' + ic('chart') + '</button>' +
      '<button class="icon-btn" data-go="#/einstellungen" aria-label="Einstellungen">' + ic('gear') + '</button>' +
      '<button class="icon-btn" data-go="#/neu" aria-label="Build erstellen">' + ic('plus') + '</button>');
    h += '<div class="wrap"><input type="text" class="search" id="q" placeholder="Suchen…" value="' + esc(homeSearch) + '">' +
      '<div class="filters" id="fl"></div><div id="list"><div class="loading">Lade Builds…</div></div>' +
      '<div class="btn-row"><button class="btn primary" data-go="#/neu">+ Build erstellen</button></div>' +
      '<div class="credit">Spieldaten: AoE4 World · Age of Empires IV © Microsoft</div></div>';
    app.innerHTML = h;

    function render(list) {
      var civsIn = {};
      list.forEach(function (b) { civsIn[b.civ] = 1; });
      var f = '<button class="fchip' + (homeFilter === 'alle' ? ' on' : '') + '" data-f="alle">Alle</button>' +
        '<button class="fchip' + (homeFilter === 'meine' ? ' on' : '') + '" data-f="meine">Meine</button>';
      Object.keys(civsIn).sort(function (a, b) { return G.civName(a).localeCompare(G.civName(b), 'de'); }).forEach(function (c) {
        f += '<button class="fchip' + (homeFilter === c ? ' on' : '') + '" data-f="' + esc(c) + '">' + esc(G.civName(c)) + '</button>';
      });
      $('fl').innerHTML = f;
      $('fl').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { homeFilter = b.dataset.f; render(list); }; });

      var q = G.norm(homeSearch);
      var shown = list.filter(function (b) {
        if (homeFilter === 'meine' && b.owner !== (me && me.id)) return false;
        if (homeFilter !== 'alle' && homeFilter !== 'meine' && b.civ !== homeFilter) return false;
        if (q && G.norm(b.title + ' ' + (b.goal || '') + ' ' + G.civName(b.civ) + ' ' + ownerName(b)).indexOf(q) < 0) return false;
        return true;
      });
      var byCiv = {};
      shown.forEach(function (b) { (byCiv[b.civ] = byCiv[b.civ] || []).push(b); });
      var out = '';
      Object.keys(byCiv).sort(function (a, b) { return G.civName(a).localeCompare(G.civName(b), 'de'); }).forEach(function (c) {
        out += '<div class="civ-head">' + esc(G.civName(c)) + '</div>';
        byCiv[c].forEach(function (b) {
          var ps = store.get('play.' + b.id, null);
          var n = ps ? Object.keys(ps.done || {}).length : 0;
          out += '<button class="build-card" data-go="#/b/' + b.id + '"><div style="min-width:0">' +
            '<div class="t">' + esc(b.title) + (b.owner === (me && me.id) ? '<span class="tag me">meins</span>' : '') + '</div>' +
            (b.goal ? '<div class="g">' + esc(b.goal) + '</div>' : '') +
            '<div class="by">von ' + esc(ownerName(b)) + '</div></div>' +
            (n ? '<div class="p">' + n + ' ✔</div>' : '') + '</button>';
        });
      });
      $('list').innerHTML = out || '<div class="empty">Keine Builds gefunden.</div>';
    }
    $('q').oninput = function (e) { homeSearch = e.target.value; render(buildsCache); };
    G.loadCivs().then(function () {
      if (buildsCache.length) render(buildsCache);
      return loadBuilds().then(render);
    }).catch(function (e) {
      if (e.status === 401) return logout();
      if (buildsCache.length) { render(buildsCache); toast('Offline – zeige gespeicherte Builds'); }
      else $('list').innerHTML = '<div class="empty">Keine Verbindung. ' + esc(e.message) + '</div>';
    });
  }

  // ------------------------------------------------------------------
  //  Sprachansage
  // ------------------------------------------------------------------
  var voice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    var vs = speechSynthesis.getVoices().filter(function (v) { return /^de/i.test(v.lang); });
    voice = vs.filter(function (v) { return /google|neural|natural|anna|helena|katja/i.test(v.name); })[0] || vs[0] || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function say(text) {
    if (!('speechSynthesis' in window) || !text) return;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; if (voice) u.voice = voice; u.rate = 1.05;
    speechSynthesis.speak(u);
  }

  // Bildschirm anlassen
  var wakeLock = null;
  function wantWake(on) {
    if (!('wakeLock' in navigator)) return;
    if (on && settings().wake) {
      if (!wakeLock) navigator.wakeLock.request('screen').then(function (l) {
        wakeLock = l; l.addEventListener('release', function () { wakeLock = null; });
      }).catch(function () {});
    } else if (wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
  }

  // ------------------------------------------------------------------
  //  Spielansicht
  // ------------------------------------------------------------------
  function viewPlay(id) {
    app.innerHTML = topbar('Lade…', '', backBtn()) + '<div class="loading">Lade Build…</div>';
    Promise.all([getBuild(id), G.loadCivs()]).then(function (r) {
      var b = r[0];
      return G.loadCiv(b.civ).then(function (civ) { renderPlay(b, civ); });
    }).catch(function (e) {
      app.innerHTML = topbar('Fehler', '', backBtn()) + '<div class="wrap"><div class="empty">' + esc(e.message) + '</div></div>';
    });
  }

  function renderPlay(b, civ) {
    var calc = G.compute(b, civ), rows = calc.rows, stone = calc.usesStone;
    var d = b.data || {};
    var key = 'play.' + b.id;
    var st = store.get(key, { done: {}, start: null, acc: 0 });
    function saveSt() { store.set(key, st); }
    function elapsed() { return st.acc + (st.start ? (Date.now() - st.start) / 1000 : 0); }

    var right = '<button class="icon-btn" data-go="#/runden/' + b.id + '" aria-label="Meine Runden">' + ic('chart') + '</button>' +
      (canEdit(b) ? '<button class="icon-btn" data-go="#/edit/' + b.id + '" aria-label="Bearbeiten">' + ic('edit') + '</button>'
        : '<button class="icon-btn" data-go="#/kopie/' + b.id + '" aria-label="Kopieren">' + ic('copy') + '</button>');
    var h = topbar(b.title, G.civName(b.civ) + ' · von ' + ownerName(b), backBtn(), right);
    h += '<div class="wrap">';
    h += '<div id="hero"></div><div id="nextUp"></div>';
    var rules = (d.rules || []).filter(Boolean);
    if (rules.length || b.goal) {
      h += '<div class="rules">' + rules.map(function (t, i) {
        return '<div class="rule"><div class="rt">' + ic('house') + 'Regel ' + (i + 1) + '</div><div class="rx">' + esc(t) + '</div></div>';
      }).join('') + (b.goal ? '<div class="rule"><div class="rt">' + ic('target') + 'Ziel</div><div class="rx">' + esc(b.goal) + '</div></div>' : '') + '</div>';
    }
    h += '<div class="legend"><span><span class="chip f">N</span>Nahrung</span><span><span class="chip w">H</span>Holz</span><span><span class="chip g">G</span>Gold</span>' +
      (stone ? '<span><span class="chip s">S</span>Stein</span>' : '') + '<span>Zeile antippen = abhaken · ▶ startet die Runde</span></div>';

    h += '<div class="civ-head">Alle Schritte</div>';
    if (!rows.length || !rows[0].section) h += '<div class="sec-head">' + ic('moon') + '<b>Dunkle Zeit</b></div>';
    rows.forEach(function (r) {
      if (r.section) { h += '<div class="sec-head">' + ic(/angriff|push|attack/i.test(r.step.text) ? 'swords' : r.age > 1 ? 'up' : 'moon') + '<b>' + esc(r.step.text) + '</b></div>'; return; }
      var s = r.step;
      h += '<button class="step' + (s.key ? ' key' : '') + '" data-n="' + r.n + '">' +
        '<span class="box">' + ic('check') + '</span>' +
        '<span class="lab">' + esc(r.label || '') + (r.t != null ? '<small>~' + G.fmt(r.t) + '</small>' : '') + '</span>' +
        '<span class="txt">' + typeIcon(r) + '<span class="tx"><span>' + esc(r.main) + '</span>' + (r.note ? '<span class="nt">' + esc(r.note) + '</span>' : '') + '</span></span>' +
        '<div class="res">' + resChips(r.dist, stone) + '</div></button>';
    });
    var checks = d.checks || [];
    if (checks.length) {
      h += '<div class="checks">' + checks.map(function (c, i) {
        return '<div class="check" data-ci="' + i + '"><div class="ct">Check ' + G.fmt(c.t) + '</div><div>' + esc(c.text) + '</div></div>';
      }).join('') + '</div>';
    }
    h += '<div class="actions"><button class="btn small" id="resetAll">' + 'Alles zurücksetzen</button>' +
      '<button class="btn small" id="ttsBtn">' + (settings().tts ? '🔊 Ansage an' : '🔇 Ansage aus') + '</button></div></div>';
    h += '<div class="dock"><div class="dock-in">' +
      '<div class="prog"><div class="pt" id="pt"></div><div class="pb"><i id="pb"></i></div></div>' +
      '<div class="timer" id="timer"><span class="tv" id="tv">0:00</span><button id="tPlay" aria-label="Start/Pause"></button></div>' +
      '<button class="end-btn" id="endBtn" hidden>Fertig</button>' +
      '</div></div>';
    app.innerHTML = h;

    var stepEls = app.querySelectorAll('.step');
    var byN = {}; rows.forEach(function (r) { if (!r.section) byN[r.n] = r; });
    var announced = {}, lastSec = 0;

    function nextRow() {
      for (var i = 0; i < calc.count; i++) if (st.done[i] == null) return byN[i];
      return null;
    }
    function refresh(scroll) {
      var n = 0, nextEl = null;
      stepEls.forEach(function (el) {
        var dn = st.done[el.dataset.n] != null;
        el.classList.toggle('done', dn); el.classList.remove('next');
        if (dn) n++; else if (!nextEl) nextEl = el;
      });
      if (nextEl) nextEl.classList.add('next');
      drawHero();
      $('pt').textContent = n + ' von ' + calc.count + ' Schritten' + (n === calc.count && n ? ' – fertig 💪' : '');
      $('pb').style.width = (calc.count ? n / calc.count * 100 : 0) + '%';
      if (scroll && nextEl && settings().autoscroll) {
        var rc = nextEl.getBoundingClientRect();
        if (rc.top < 90 || rc.bottom > window.innerHeight - 110)
          window.scrollTo({ top: window.scrollY + rc.top - window.innerHeight * 0.35, behavior: 'smooth' });
      }
      tick();
    }
    function toggle(k, fromHero) {
      if (st.done[k] != null) delete st.done[k];
      else st.done[k] = (st.start || st.acc) ? Math.round(elapsed()) : -1;
      saveSt();
      if (navigator.vibrate) navigator.vibrate(fromHero ? 25 : 12);
      var nowDone = st.done[k] != null;
      refresh(nowDone && !fromHero);
      if (nowDone && settings().tts && settings().ttsNext) { var nx = nextRow(); if (nx) say('Als nächstes: ' + G.speechText(nx)); }
    }
    stepEls.forEach(function (el) {
      el.addEventListener('click', function () { toggle(el.dataset.n, false); });
    });

    // ---------- große Karte „Jetzt“ ----------
    var RCOL = { food: ['#3a1e1e', '#f07272'], wood: ['#1d3320', '#5ac85a'], gold: ['#3a2c12', '#f0a81c'], stone: ['#2c2c34', '#b9b9c8'] };
    function heroTitle(r) {
      var s = r.step;
      if (s.type === 'vills' && !s.from) return s.item ? r.label + ' ' + r.main.replace(/^Baut /, 'baut ').replace(/^\d+ bauen /, 'bauen ') : r.label + ' → ' + r.main;
      return r.main;
    }
    function bigIcon(r, small) {
      var cls = 'hero-ic' + (small ? ' sm' : '');
      if (r.item && r.item.i) return '<div class="' + cls + '"><img alt="" src="' + G.icon(r.item) + '" onerror="this.remove()"></div>';
      var s = r.step, col = s.type === 'vills' ? RCOL[s.to] || RCOL.wood : ['#2d3a4f', '#9cc4ff'];
      return '<div class="' + cls + '" style="background:' + col[0] + ';color:' + col[1] + '">' +
        ic(s.type === 'vills' ? 'user' : s.type === 'age' ? 'up' : 'info') + '</div>';
    }
    function lastDone() {
      var best = null;
      Object.keys(st.done).forEach(function (k) { if (best == null || +k > best) best = +k; });
      return best;
    }
    function drawHero() {
      var r = nextRow(), hero = $('hero');
      if (!r) {
        hero.innerHTML = '<div class="hero done-all"><div class="hero-main">Build fertig 💪</div>' +
          '<div class="hero-note">Tipp unten auf „Fertig“, dann bekommst du die Auswertung.</div>' +
          (lastDone() != null ? '<div class="hero-btns"><button class="btn" id="hUndo">↶ Rückgängig</button></div>' : '') + '</div>';
        $('nextUp').innerHTML = '';
        if ($('hUndo')) $('hUndo').onclick = function () { toggle(String(lastDone()), true); };
        return;
      }
      var d = r.dist, h2 = '<div class="hero"><div class="hero-top"><span class="hero-badge" id="hBadge"></span>' +
        (elapsed() === 0 && !st.start ? '<button class="hero-start" id="hStart">▶ Spiel starten</button>' : '') +
        '<span class="hero-when">' + (r.t != null ? 'geplant ~' + G.fmt(r.t) : r.ideal != null ? 'ideal ~' + G.fmt(r.ideal) : 'ohne feste Zeit') + '</span></div>' +
        '<div class="hero-body">' + bigIcon(r) + '<div style="min-width:0"><div class="hero-main">' + esc(heroTitle(r)) + '</div>' +
        (r.note ? '<div class="hero-note">' + esc(r.note) + '</div>' : '') + '</div></div>' +
        (settings().tts && G.speechText(r) !== heroTitle(r) && G.speechText(r) !== r.main ? '<div class="hero-say">' + ic('sound') + '<span>' + esc(G.speechText(r)) + '</span></div>' : '') +
        '<div class="hero-btns">' + (lastDone() != null ? '<button class="btn" id="hUndo" aria-label="Rückgängig">↶</button>' : '') +
        '<button class="hero-ok" id="hOk">Erledigt ✓</button></div></div>';
      h2 += '<div class="res-tiles">' + ['food', 'wood', 'gold'].concat(stone ? ['stone'] : []).map(function (k, i) {
        return '<div class="rtile ' + k + '"><b>' + d[i] + '</b><span>' + G.RES_DE[k] + '</span></div>';
      }).join('') + '</div>';
      hero.innerHTML = h2;
      $('hOk').onclick = function () { toggle(String(r.n), true); };
      if ($('hStart')) $('hStart').onclick = function () { $('tPlay').click(); drawHero(); };
      if ($('hUndo')) $('hUndo').onclick = function () { toggle(String(lastDone()), true); };
      // Danach
      var nx = [], i;
      for (i = r.n + 1; i < calc.count && nx.length < 2; i++) if (st.done[i] == null) nx.push(byN[i]);
      $('nextUp').innerHTML = nx.length ? '<div class="lb-small">Danach</div>' + nx.map(function (x) {
        return '<div class="next-row">' + bigIcon(x, true) + '<div style="flex:1;min-width:0"><div>' + esc(heroTitle(x)) + '</div>' +
          '<div class="hero-note">' + esc(x.t != null ? '~' + G.fmt(x.t) : (x.note || '')) + '</div></div></div>';
      }).join('') : '';
      heroBadge();
    }
    function heroBadge() {
      var b = $('hBadge'); if (!b) return;
      var r = nextRow(), sec = elapsed();
      if (!r) return;
      var cls = 'now', txt = 'Bereit';
      if (sec > 0 && r.target != null) {
        if (sec > r.target + 45) { cls = 'late'; txt = 'Spät · +' + G.fmt(sec - r.target); }
        else if (sec >= r.target - 15) { cls = 'now'; txt = 'Jetzt'; }
        else { cls = 'soon'; txt = 'In ' + G.fmt(r.target - sec); }
      } else if (sec > 0) txt = 'Jetzt';
      b.className = 'hero-badge ' + cls; b.textContent = txt;
    }

    function tick() {
      var sec = elapsed(), running = !!st.start, active = sec > 0;
      $('tv').textContent = G.fmt(sec);
      $('timer').classList.toggle('run', running);
      $('tPlay').innerHTML = ic(running ? 'pause' : 'play');
      $('endBtn').hidden = !active;
      heroBadge();
      stepEls.forEach(function (el) {
        var r = byN[el.dataset.n], old = el.querySelector('.due');
        if (old) old.remove();
        if (!active || st.done[r.n] != null || r.t == null) return;
        if (sec >= r.t + 45) el.insertAdjacentHTML('beforeend', '<span class="due late">spät</span>');
        else if (sec >= r.t - 15) el.insertAdjacentHTML('beforeend', '<span class="due">jetzt</span>');
      });
      app.querySelectorAll('.check').forEach(function (el) {
        var c = checks[el.dataset.ci]; el.classList.toggle('hit', active && Math.abs(sec - c.t) <= 30);
      });
      // Ansagen
      if (sec < lastSec - 2) announced = {};
      if (running && settings().tts) {
        var lead = +settings().lead || 0;
        rows.forEach(function (r) {
          if (r.section || r.t == null || announced['s' + r.n] || st.done[r.n] != null) return;
          if (sec >= r.t - lead && sec < r.t + 20) { announced['s' + r.n] = 1; say(G.speechText(r)); }
          else if (sec >= r.t + 20) announced['s' + r.n] = 1;
        });
        checks.forEach(function (c, i) {
          if (announced['c' + i]) return;
          if (sec >= c.t && sec < c.t + 20) { announced['c' + i] = 1; say('Check: ' + c.text); }
          else if (sec >= c.t + 20) announced['c' + i] = 1;
        });
      }
      lastSec = sec;
    }
    // Bereits vergangene Ansagen nicht nachholen
    (function () { var sec = elapsed(); rows.forEach(function (r) { if (r.t != null && sec > r.t - (+settings().lead || 0)) announced['s' + r.n] = 1; });
      checks.forEach(function (c, i) { if (sec > c.t) announced['c' + i] = 1; }); lastSec = sec; })();

    $('tPlay').onclick = function () {
      if (st.start) { st.acc = elapsed(); st.start = null; }
      else { st.start = Date.now(); if (settings().tts) say(st.acc ? 'Weiter' : 'Los geht\'s'); }
      saveSt(); tick();
    };
    $('tv').onclick = function () {
      var v = prompt('Spielzeit setzen (z. B. 3:45):', G.fmt(elapsed()));
      var s = G.parseTime(v); if (s == null) return;
      st.acc = s; if (st.start) st.start = Date.now();
      announced = {}; rows.forEach(function (r) { if (r.t != null && s > r.t) announced['s' + r.n] = 1; });
      saveSt(); tick();
    };
    function resetAll(ask) {
      if (ask && !confirm('Alle Haken und den Timer zurücksetzen? (Nicht gespeicherte Runde geht verloren)')) return;
      st = { done: {}, start: null, acc: 0 }; saveSt(); announced = {};
      window.scrollTo({ top: 0, behavior: 'smooth' }); refresh(false);
    }
    $('resetAll').onclick = function () { resetAll(true); };
    $('ttsBtn').onclick = function () {
      var s = settings(); s.tts = !s.tts; store.set('settings', s);
      $('ttsBtn').textContent = s.tts ? '🔊 Ansage an' : '🔇 Ansage aus';
      if (s.tts) say('Ansage an');
      drawHero();
    };
    $('endBtn').onclick = function () {
      if (st.start) { st.acc = elapsed(); st.start = null; saveSt(); tick(); }
      openSheet('<h3>Runde beenden</h3><div class="hint">Die Runde wird gespeichert und ausgewertet: was war pünktlich, was zu spät.</div>' +
        '<label class="field"><span>Notiz (optional), z. B. „Gegner hat früh angegriffen“</span><textarea id="rnote" style="min-height:80px"></textarea></label>' +
        '<div class="btn-row"><button class="btn primary" id="rsave">Speichern & auswerten</button><button class="btn" id="rdrop">Verwerfen</button><button class="btn" data-close>Weiterspielen</button></div>',
        function (sh) {
          sh.querySelector('#rsave').onclick = function () {
            var run = {
              build_id: b.id, build_title: b.title, civ: b.civ, duration: Math.round(elapsed()),
              note: sh.querySelector('#rnote').value.trim() || null,
              steps: rows.filter(function (r) { return !r.section; }).map(function (r) {
                var dn = st.done[r.n];
                return { n: r.n, label: r.label || '', text: r.main + (r.note ? ' – ' + r.note : ''), type: r.step.type,
                  key: !!r.step.key, planned: r.t, ideal: r.ideal == null ? null : r.ideal, done_at: dn == null || dn < 0 ? null : dn, checked: dn != null };
              })
            };
            this.disabled = true;
            A.saveRun(run).then(function (saved) {
              closeSheet(); resetAll(false); location.hash = '#/run/' + saved.id;
            }).catch(function (e) {
              if (!e.status) {
                var pend = store.get('pendingRuns', []); pend.push(run); store.set('pendingRuns', pend);
                closeSheet(); resetAll(false); toast('Offline – Runde wird später hochgeladen');
              } else { toast(e.message); }
            });
          };
          sh.querySelector('#rdrop').onclick = function () { if (confirm('Runde wirklich verwerfen?')) { closeSheet(); resetAll(false); } };
        });
    };

    var iv = setInterval(tick, 500);
    onLeave(function () { clearInterval(iv); wantWake(false); });
    function vis() { if (document.visibilityState === 'visible') wantWake(true); }
    document.addEventListener('visibilitychange', vis);
    onLeave(function () { document.removeEventListener('visibilitychange', vis); });
    wantWake(true);
    refresh(false);
  }

  // ------------------------------------------------------------------
  //  Unteres Fenster (Sheet)
  // ------------------------------------------------------------------
  function openSheet(html, init) {
    closeSheet();
    var bg = document.createElement('div');
    bg.className = 'sheet-bg'; bg.id = 'sheet';
    bg.innerHTML = '<div class="sheet">' + html + '</div>';
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('[data-close]')) closeSheet(); });
    document.body.appendChild(bg);
    document.body.style.overflow = 'hidden';
    if (init) init(bg.querySelector('.sheet'));
  }
  function closeSheet() {
    var s = $('sheet'); if (s) s.remove();
    document.body.style.overflow = '';
  }

  // ------------------------------------------------------------------
  //  Editor
  // ------------------------------------------------------------------
  function viewEditor(mode, id) {
    app.innerHTML = topbar('Lade…', '', backBtn()) + '<div class="loading">Lade…</div>';
    var p = id ? getBuild(id) : Promise.resolve(null);
    Promise.all([p, G.loadCivs()]).then(function (r) {
      var src = r[0], civs = r[1];
      var w;
      if (src) {
        w = JSON.parse(JSON.stringify({ civ: src.civ, title: src.title, goal: src.goal || '', data: src.data || {} }));
        if (mode === 'copy') w.title = (w.title + ' (Kopie)').slice(0, 80);
      } else {
        var last = store.get('lastCiv', civs[0].slug);
        w = { civ: last, title: '', goal: '', data: { v: 2, start: [6, 0, 0, 0], rules: [], checks: [], steps: [] } };
      }
      w.data.v = 2; w.data.steps = w.data.steps || []; w.data.start = w.data.start || [6, 0, 0, 0];
      var draftKey = 'draft.' + (mode === 'edit' ? id : 'neu');
      var draft = store.get(draftKey, null);
      if (draft && mode !== 'copy' && confirm('Es gibt einen nicht gespeicherten Entwurf. Weitermachen?')) w = draft;
      else store.del(draftKey);
      G.loadCiv(w.civ).then(function (civ) { renderEditor(mode, id, src, w, civ, civs, draftKey); });
    }).catch(function (e) {
      app.innerHTML = topbar('Fehler', '', backBtn()) + '<div class="wrap"><div class="empty">' + esc(e.message) + '</div></div>';
    });
  }

  function renderEditor(mode, id, src, w, civ, civs, draftKey) {
    var title = mode === 'edit' ? 'Build bearbeiten' : mode === 'copy' ? 'Build kopieren' : 'Neuer Build';
    var h = topbar(title, '', backBtn(mode === 'edit' ? '#/b/' + id : '#/'), '');
    h += '<div class="wrap">';
    h += '<label class="field"><span>Zivilisation</span><select id="civ">' + civs.map(function (c) {
      return '<option value="' + c.slug + '"' + (c.slug === w.civ ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('') + '</select></label>';
    h += '<label class="field"><span>Name des Builds</span><input type="text" id="title" maxlength="80" value="' + esc(w.title) + '" placeholder="z. B. Fast Castle Boom"></label>';
    h += '<label class="field"><span>Ziel (optional)</span><input type="text" id="goal" value="' + esc(w.goal) + '" placeholder="z. B. ~9:30: 25 Einheiten + 3 Rammen"></label>';
    h += '<div class="field"><span>Start-Vills (Nahrung / Holz / Gold / Stein)</span><div class="start4">' +
      ['Nahrung', 'Holz', 'Gold', 'Stein'].map(function (n, i) {
        return '<input type="number" min="0" max="20" inputmode="numeric" data-start="' + i + '" value="' + (w.data.start[i] || 0) + '" aria-label="' + n + '">';
      }).join('') + '</div></div>';
    h += '<div class="civ-head" style="display:flex;align-items:center;justify-content:space-between">Schritte <span id="cnt"></span></div>';
    h += '<div class="btn-row" style="margin-top:0"><button class="btn primary" id="addStep">+ Schritt</button>' +
      '<button class="btn" id="quick">' + '🎤 Schnelleingabe / Sprechen</button></div>' +
      '<div class="btn-row" style="margin-top:8px"><button class="btn" id="impBtn">📋 Von AoE4 Guides einfügen</button></div>';
    h += '<div id="steps"></div>';
    h += '<div class="btn-row"><button class="btn" id="addStep2">+ Schritt</button><button class="btn" id="addSec">+ Abschnitt</button></div>';
    h += '<label class="field"><span>Regeln, eine pro Zeile (optional)</span><textarea id="rules" style="min-height:80px" placeholder="DZ baut immer Vills&#10;3 unter Limit = Haus">' +
      esc((w.data.rules || []).join('\n')) + '</textarea></label>';
    h += '<label class="field"><span>Kontrollpunkte, pro Zeile „Zeit Text“ (optional)</span><textarea id="checks" style="min-height:80px" placeholder="5:00 ~21 Vills, 2 Schießstände&#10;7:00 ~28 Vills">' +
      esc((w.data.checks || []).map(function (c) { return G.fmt(c.t) + ' ' + c.text; }).join('\n')) + '</textarea></label>';
    h += '<div class="err" id="err"></div><div class="btn-row"><button class="btn primary" id="save">Speichern</button>' +
      (mode === 'edit' && src && canEdit(src) ? '<button class="btn danger" id="del">Build löschen</button>' : '') + '</div></div>';
    app.innerHTML = h;

    function sync() {
      w.civ = $('civ').value; w.title = $('title').value; w.goal = $('goal').value;
      app.querySelectorAll('[data-start]').forEach(function (inp) { w.data.start[+inp.dataset.start] = Math.max(0, parseInt(inp.value, 10) || 0); });
      w.data.rules = $('rules').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      w.data.checks = $('checks').value.split('\n').map(function (l) {
        var m = l.trim().match(/^(\d{1,2}:\d{2})\s+(.+)$/); return m ? { t: G.parseTime(m[1]), text: m[2] } : null;
      }).filter(Boolean);
      store.set(draftKey, w);
    }
    ['title', 'goal', 'rules', 'checks'].forEach(function (k) { $(k).addEventListener('input', sync); });
    app.querySelectorAll('[data-start]').forEach(function (i) { i.addEventListener('input', function () { sync(); renderSteps(); }); });
    $('civ').onchange = function () {
      sync(); store.set('lastCiv', w.civ);
      G.loadCiv(w.civ).then(function (c) {
        civ = c;
        var missing = w.data.steps.filter(function (s) { return s.item && !c.byId[s.item]; }).length;
        if (missing) toast(missing + ' Schritte passen nicht zu dieser Zivilisation – bitte prüfen');
        renderSteps();
      });
    };

    function renderSteps() {
      var calc = G.compute(w, civ), html = '';
      calc.rows.forEach(function (r) {
        var s = r.step;
        if (r.section) {
          html += '<button class="estep sec" data-i="' + r.i + '"><span class="em"><b>' + esc(s.text || 'Abschnitt') + '</b><small>Abschnitt</small></span></button>';
          return;
        }
        var bad = s.item && !civ.byId[s.item];
        html += '<button class="estep' + (s.key ? ' key' : '') + '" data-i="' + r.i + '"><span class="et">' + (r.t != null ? G.fmt(r.t) : '–') + '</span>' +
          typeIcon(r) + '<span class="em">' + (s.key ? '⭐ ' : '') + esc(r.main || '(leer)') + (bad ? ' ⚠️' : '') +
          '<small>' + esc([r.label, r.note].filter(Boolean).join(' · ')) + '</small></span>' +
          '<span class="chips"><span class="chip f">' + r.dist[0] + '</span><span class="chip w">' + r.dist[1] + '</span><span class="chip g">' + r.dist[2] + '</span></span></button>';
      });
      $('steps').innerHTML = html || '<div class="empty">Noch keine Schritte. Tipp auf „+ Schritt“ oder sprich sie ein.</div>';
      $('cnt').textContent = calc.count ? calc.count + ' Schritte' : '';
      $('steps').querySelectorAll('[data-i]').forEach(function (el) {
        el.onclick = function () { editStep(+el.dataset.i); };
      });
    }
    function lastTime(before) {
      var t = null;
      for (var i = 0; i < Math.min(before, w.data.steps.length); i++) if (typeof w.data.steps[i].t === 'number') t = w.data.steps[i].t;
      return t;
    }

    // ---------- einen Schritt bearbeiten ----------
    function editStep(i, isNew) {
      var s = JSON.parse(JSON.stringify(w.data.steps[i]));
      function body() {
        var types = [['vills', 'Vills'], ['build', 'Bauen'], ['train', 'Ausbilden'], ['tech', 'Forschen'], ['age', 'Aufstieg'], ['text', 'Text'], ['section', 'Abschnitt']];
        var hh = '<h3>' + (isNew ? 'Neuer Schritt' : 'Schritt bearbeiten') + '</h3>';
        hh += '<div class="seg" id="types">' + types.map(function (t) {
          return '<button data-t="' + t[0] + '" class="' + (s.type === t[0] ? 'on' : '') + '">' + t[1] + '</button>';
        }).join('') + '</div>';
        if (s.type === 'section') {
          hh += '<label class="field"><span>Überschrift</span><input type="text" id="stext" value="' + esc(s.text || '') + '" placeholder="z. B. Feudalzeit, Angriff"></label>';
        } else {
          hh += '<div class="field"><span>Ab wann? (Spielzeit, leer = keine feste Zeit)</span><div class="timebox">' +
            '<button class="btn" data-dt="-10">−10</button><input type="text" inputmode="numeric" id="stime" placeholder="m:ss" value="' + (typeof s.t === 'number' ? G.fmt(s.t) : '') + '">' +
            '<button class="btn" data-dt="10">+10</button><button class="btn small" id="noTime" style="width:auto">keine</button></div></div>';
          if (s.type === 'vills') {
            hh += '<div class="field"><span>Was?</span><div class="seg" id="vmode"><button data-m="new" class="' + (!s.from ? 'on' : '') + '">Neue Vills</button>' +
              '<button data-m="move" class="' + (s.from ? 'on' : '') + '">Vills umsetzen</button></div></div>';
            hh += '<div class="field"><span>Wie viele?</span><div class="counter"><button class="btn" data-c="-1">−</button><b id="cval">' + (s.count || 1) + '</b><button class="btn" data-c="1">+</button></div></div>';
            if (s.from) hh += '<div class="field"><span>Von</span>' + resSeg('from', s.from) + '</div>';
            hh += '<div class="field"><span>' + (s.from ? 'Nach' : 'Auf') + '</span>' + resSeg('to', s.to) + '</div>';
            if (!s.from) hh += '<div class="field"><span>Baut vorher ein Gebäude? (optional)</span>' + pickerHtml('b', true) + '</div>';
          } else if (s.type === 'text') {
            hh += '<label class="field"><span>Was ist zu tun?</span><textarea id="stext" style="min-height:80px">' + esc(s.text || '') + '</textarea></label>';
          } else {
            if (s.type === 'build' || s.type === 'train')
              hh += '<div class="field"><span>Anzahl</span><div class="counter"><button class="btn" data-c="-1">−</button><b id="cval">' + (s.count || 1) + '</b><button class="btn" data-c="1">+</button></div></div>';
            hh += '<div class="field"><span>' + ({ build: 'Gebäude', train: 'Einheit', tech: 'Technologie', age: 'Wahrzeichen / Flügel (optional)' }[s.type]) + '</span>' +
              pickerHtml(s.type === 'build' ? 'b' : s.type === 'train' ? 'u' : s.type === 'tech' ? 't' : 'age', s.type === 'age') + '</div>';
          }
          if (s.type !== 'text') hh += '<label class="field"><span>Hinweis (optional)</span><input type="text" id="stext" value="' + esc(s.text || '') + '" placeholder="z. B. 1 Holz-Vill baut sie"></label>';
          hh += '<label class="switch">⭐ Wichtiger Moment (grau hinterlegt)<input type="checkbox" id="skey"' + (s.key ? ' checked' : '') + '></label>';
        }
        hh += '<div class="btn-row"><button class="btn primary" id="sok">Fertig</button>' +
          (isNew ? '' : '<button class="btn" id="sup">↑</button><button class="btn" id="sdown">↓</button><button class="btn" id="sdup">Doppeln</button>') +
          '<button class="btn danger" id="sdel">' + (isNew ? 'Abbrechen' : 'Löschen') + '</button></div>';
        return hh;
      }
      function resSeg(field, val) {
        return '<div class="seg res" data-res="' + field + '">' + G.RES.map(function (r) {
          return '<button data-r="' + r + '" class="' + r + (val === r ? ' on' : '') + '">' + G.RES_DE[r] + '</button>';
        }).join('') + '</div>';
      }
      function pickerHtml(kind, optional) {
        var sel = s.item ? civ.byId[s.item] : null;
        return '<input type="text" class="inp" id="psearch" placeholder="Suchen…" autocomplete="off">' +
          (sel ? '<div class="hint" style="margin-top:6px">Gewählt: <b>' + esc(sel.n) + '</b>' + (optional ? ' <button class="link" id="pclear">entfernen</button>' : '') + '</div>' : '') +
          '<div class="picker" id="plist" data-kind="' + kind + '"></div>';
      }
      function fillPicker(sh) {
        var pl = sh.querySelector('#plist'); if (!pl) return;
        var kind = pl.dataset.kind, q = G.norm((sh.querySelector('#psearch') || {}).value || '');
        var items = civ.items.filter(function (it) {
          if (q) return G.norm(it.n + ' ' + it.e).indexOf(q) >= 0 && (kind === 'age' || it.t === kind);
          if (kind === 'age') return it.lm || (it.t === 't' && /wing|age-up|aufstieg/i.test(it.id));
          return it.t === kind;
        });
        var html = '', lastAge = 0;
        items.slice().sort(function (a, b) { return a.a - b.a || a.n.localeCompare(b.n, 'de'); }).forEach(function (it) {
          if (it.a !== lastAge) { lastAge = it.a; html += '<div class="agehead">' + (G.AGE_DE[it.a] || 'Zeitalter ' + it.a) + '</div>'; }
          var c = it.c, cost = [c[0] && c[0] + ' E', c[1] && c[1] + ' H', c[2] && c[2] + ' G', c[3] && c[3] + ' S'].filter(Boolean).join(' · ');
          html += '<button class="pick' + (s.item === it.id ? ' on' : '') + '" data-id="' + it.id + '">' + itemImg(it) +
            '<span class="pm">' + esc(it.n) + '<div class="pc">' + esc(cost || '—') + (it.tm ? ' · ' + Math.round(it.tm) + ' s' : '') + '</div></span></button>';
        });
        pl.innerHTML = html || '<div class="empty">Nichts gefunden</div>';
        pl.querySelectorAll('[data-id]').forEach(function (bt) {
          bt.onclick = function () { s.item = bt.dataset.id; readFields(sh); redraw(sh); };
        });
        var on = pl.querySelector('.pick.on'); if (on && !q) pl.scrollTop = on.offsetTop - 40;
      }
      function readFields(sh) {
        var t = sh.querySelector('#stime'); if (t) { var v = G.parseTime(t.value); if (v == null) delete s.t; else s.t = v; }
        var tx = sh.querySelector('#stext'); if (tx) { if (tx.value.trim()) s.text = tx.value.trim(); else delete s.text; }
        var k = sh.querySelector('#skey'); if (k) { if (k.checked) s.key = true; else delete s.key; }
      }
      function redraw(sh) {
        var top = sh.scrollTop;
        sh.innerHTML = body(); wire(sh); sh.scrollTop = top;
      }
      function wire(sh) {
        sh.querySelectorAll('#types [data-t]').forEach(function (bt) {
          bt.onclick = function () {
            readFields(sh); var nt = bt.dataset.t;
            if (nt !== s.type) {
              var keep = { type: nt, t: s.t, text: s.text, key: s.key };
              if (nt === 'vills') { keep.count = 1; keep.to = 'wood'; }
              if (nt === 'text' || nt === 'section') delete keep.t;
              if (nt === 'section') delete keep.key;
              s = JSON.parse(JSON.stringify(keep));
            }
            redraw(sh);
          };
        });
        sh.querySelectorAll('[data-dt]').forEach(function (bt) {
          bt.onclick = function () {
            var inp = sh.querySelector('#stime'), v = G.parseTime(inp.value);
            if (v == null) v = lastTime(i) || 0;
            inp.value = G.fmt(Math.max(0, v + (+bt.dataset.dt)));
          };
        });
        var nt = sh.querySelector('#noTime'); if (nt) nt.onclick = function () { sh.querySelector('#stime').value = ''; };
        sh.querySelectorAll('[data-c]').forEach(function (bt) {
          bt.onclick = function () { s.count = Math.max(1, Math.min(60, (s.count || 1) + (+bt.dataset.c))); sh.querySelector('#cval').textContent = s.count; };
        });
        sh.querySelectorAll('#vmode [data-m]').forEach(function (bt) {
          bt.onclick = function () {
            readFields(sh);
            if (bt.dataset.m === 'move') { s.from = s.to === 'food' ? 'wood' : 'food'; delete s.item; } else delete s.from;
            redraw(sh);
          };
        });
        sh.querySelectorAll('[data-res]').forEach(function (seg) {
          seg.querySelectorAll('[data-r]').forEach(function (bt) {
            bt.onclick = function () {
              s[seg.dataset.res] = bt.dataset.r;
              seg.querySelectorAll('[data-r]').forEach(function (x) { x.classList.toggle('on', x === bt); });
            };
          });
        });
        var ps = sh.querySelector('#psearch'); if (ps) ps.oninput = function () { fillPicker(sh); };
        var pc = sh.querySelector('#pclear'); if (pc) pc.onclick = function () { readFields(sh); delete s.item; redraw(sh); };
        fillPicker(sh);
        sh.querySelector('#sok').onclick = function () {
          readFields(sh);
          if ((s.type === 'build' || s.type === 'train' || s.type === 'tech') && !s.item) { toast('Bitte etwas aus der Liste wählen'); return; }
          if (s.type === 'vills' && !s.to) { toast('Bitte Rohstoff wählen'); return; }
          if ((s.type === 'text' || s.type === 'section') && !s.text) { toast('Bitte Text eingeben'); return; }
          if (s.count === 1 && s.type !== 'vills') delete s.count;
          delete s._new;
          w.data.steps[i] = s; store.set(draftKey, w); closeSheet(); renderSteps();
        };
        sh.querySelector('#sdel').onclick = function () {
          if (!isNew && !confirm('Schritt löschen?')) return;
          w.data.steps.splice(i, 1); store.set(draftKey, w); closeSheet(); renderSteps();
        };
        if (!isNew) {
          sh.querySelector('#sup').onclick = function () { move(-1); };
          sh.querySelector('#sdown').onclick = function () { move(1); };
          sh.querySelector('#sdup').onclick = function () {
            readFields(sh); w.data.steps[i] = s; w.data.steps.splice(i + 1, 0, JSON.parse(JSON.stringify(s)));
            store.set(draftKey, w); closeSheet(); renderSteps(); toast('Verdoppelt');
          };
        }
        function move(dir) {
          readFields(sh); var j = i + dir;
          if (j < 0 || j >= w.data.steps.length) return;
          w.data.steps[i] = w.data.steps[j]; w.data.steps[j] = s; store.set(draftKey, w); closeSheet(); renderSteps();
        }
      }
      openSheet(body(), wire);
      if (isNew) {
        var sh = document.querySelector('.sheet'); var origDel = sh.querySelector('#sdel');
        // Abbrechen bei neuem Schritt: Platzhalter wieder entfernen
        origDel.onclick = function () { w.data.steps.splice(i, 1); closeSheet(); renderSteps(); };
        document.getElementById('sheet').addEventListener('click', function (e) {
          if (e.target.id === 'sheet' && w.data.steps[i] && w.data.steps[i]._new) { w.data.steps.splice(i, 1); renderSteps(); }
        });
      }
    }
    function addStep(type) {
      sync();
      var t = lastTime(w.data.steps.length);
      var s = type === 'section' ? { type: 'section', text: '' } : { type: 'vills', count: 1, to: 'wood' };
      if (type !== 'section' && t != null) s.t = t;
      s._new = true;
      w.data.steps.push(s);
      editStep(w.data.steps.length - 1, true);
    }
    $('addStep').onclick = function () { addStep(); };
    $('addStep2').onclick = function () { addStep(); };
    $('addSec').onclick = function () { addStep('section'); };

    // ---------- Schnelleingabe + Mikrofon ----------
    $('quick').onclick = function () {
      sync();
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      openSheet('<h3>Schnelleingabe</h3><div class="hint">Schreib oder sprich, eine Anweisung pro Zeile bzw. mit „dann“ getrennt. Beispiele:<br>' +
        '<i>„nach 10 Sekunden 2 Vills auf Holz“, „bei 1:00 Haus bauen“, „bei Minute 3 Aufstieg“, „3 Vills von Nahrung auf Gold“, „Schmiede bauen dann Pfeil mit Stahlspitze“</i></div>' +
        '<div style="display:flex;gap:10px;align-items:flex-start;margin-top:10px"><textarea id="qtext" style="min-height:140px;flex:1" placeholder="Hier schreiben oder 🎤 drücken"></textarea>' +
        (SR ? '<button class="mic" id="micBtn" aria-label="Sprechen">' + ic('mic') + '</button>' : '') + '</div>' +
        (SR ? '' : '<div class="hint" style="margin-top:6px">Tipp: Dein Browser kann hier nicht direkt zuhören – nimm das Mikrofon auf der Handy-Tastatur.</div>') +
        '<div class="btn-row"><button class="btn" id="qparse">Erkennen</button><button class="btn" data-close>Abbrechen</button></div>' +
        '<div class="preview" id="qprev"></div>',
        function (sh) {
          var rec = null, parsed = [];
          function stopRec() { if (rec) { try { rec.stop(); } catch (e) {} } }
          if (SR) {
            sh.querySelector('#micBtn').onclick = function () {
              var btn = this;
              if (rec) { stopRec(); return; }
              rec = new SR(); rec.lang = 'de-DE'; rec.continuous = true; rec.interimResults = false;
              rec.onresult = function (e) {
                var ta = sh.querySelector('#qtext');
                for (var k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) {
                  ta.value += (ta.value && !/\n$/.test(ta.value) ? '\n' : '') + e.results[k][0].transcript.trim();
                }
              };
              rec.onerror = function (e) { if (e.error === 'not-allowed') toast('Mikrofon nicht erlaubt – in den Browser-Einstellungen freigeben'); };
              rec.onend = function () { rec = null; btn.classList.remove('on'); };
              try { rec.start(); btn.classList.add('on'); } catch (e) { rec = null; }
            };
          }
          sh.querySelector('#qparse').onclick = function () {
            stopRec();
            parsed = G.parseText(sh.querySelector('#qtext').value, civ);
            if (!parsed.length) { sh.querySelector('#qprev').innerHTML = '<div class="empty">Nichts erkannt.</div>'; return; }
            var tmp = { data: { start: w.data.start, steps: w.data.steps.concat(parsed) } };
            var rows = G.compute(tmp, civ).rows.slice(w.data.steps.length);
            sh.querySelector('#qprev').innerHTML = '<div class="hint">Erkannt – bitte prüfen. Feinheiten kannst du danach pro Schritt anpassen:</div>' +
              rows.map(function (r) {
                return '<div class="estep"><span class="et">' + (r.t != null ? G.fmt(r.t) : '–') + '</span>' + typeIcon(r) +
                  '<span class="em">' + esc(r.main) + '<small>' + esc((G.TYPE_DE[r.step.type] || '') + (r.label && r.label !== G.TYPE_DE[r.step.type] ? ' · ' + r.label : '')) + '</small></span></div>';
              }).join('') +
              '<div class="btn-row"><button class="btn primary" id="qtake">' + parsed.length + ' Schritte übernehmen</button></div>';
            sh.querySelector('#qtake').onclick = function () {
              w.data.steps = w.data.steps.concat(parsed); store.set(draftKey, w); closeSheet(); renderSteps();
              toast(parsed.length + ' Schritte hinzugefügt');
            };
          };
        });
    };

    // ---------- Import von AoE4 Guides / RTS Overlay ----------
    $('impBtn').onclick = function () {
      sync();
      var canRead = navigator.clipboard && navigator.clipboard.readText;
      openSheet('<h3>Von AoE4 Guides einfügen</h3><div class="hint">So geht\'s: Auf <b>aoe4guides.com</b> den Build öffnen und oben rechts auf das ' +
        '<b>Kopier-Symbol (zwei Kästchen)</b> neben „Open in RTS Overlay“ tippen. Dann hier einfügen.<br>' +
        'Geht auch mit dem Text aus dem „Raw editor“ bei RTS Overlay oder einer heruntergeladenen Datei.</div>' +
        '<div class="btn-row">' + (canRead ? '<button class="btn primary" id="impClip">📋 Aus Zwischenablage holen</button>' : '') +
        '<label class="btn" style="cursor:pointer">📄 Datei wählen<input type="file" id="impFile" accept=".json,.txt,.bo,application/json,text/plain" style="display:none"></label></div>' +
        '<textarea id="impText" style="min-height:110px;margin-top:10px" placeholder="…oder hier lange drücken und einfügen"></textarea>' +
        '<div class="btn-row"><button class="btn" id="impGo">Umwandeln</button><button class="btn" data-close>Abbrechen</button></div>' +
        '<div class="err" id="impErr"></div><div class="preview" id="impPrev"></div>',
        function (sh) {
          var ta = sh.querySelector('#impText'), errEl = sh.querySelector('#impErr'), prev = sh.querySelector('#impPrev');
          function fail(e) { errEl.textContent = e.message || String(e); prev.innerHTML = ''; }
          function run() {
            errEl.textContent = ''; prev.innerHTML = '<div class="loading">Wandle um…</div>';
            var j;
            try { j = IMPORTER.parseInput(ta.value); } catch (e) { fail(e); return; }
            var slugGuess = IMPORTER.findCiv(j.civilization || j.civ, civs);
            var chosen = slugGuess || w.civ;
            function show(slugNow) {
              prev.innerHTML = '<div class="loading" id="impProg">Übersetze ins Deutsche…</div>';
              var cc;
              G.loadCiv(slugNow).then(function (c) {
                cc = c;
                return IMPORTER.convert(j, c, function (d, n) { var el = sh.querySelector('#impProg'); if (el) el.textContent = 'Übersetze ins Deutsche… ' + d + ' / ' + n; });
              }).then(function (res) {
                var c = cc;
                var tmp = { data: res.data };
                var calc = G.compute(tmp, c);
                var unknown = res.data.steps.filter(function (s) { return s.item && !c.byId[s.item]; }).length;
                prev.innerHTML = '<label class="field"><span>Zivilisation' + (slugGuess ? '' : ' – bitte auswählen, nicht erkannt: „' + esc(String(j.civilization || '?')) + '“') + '</span><select id="impCiv">' +
                  civs.map(function (x) { return '<option value="' + x.slug + '"' + (x.slug === slugNow ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label>' +
                  '<div class="hint"><b>' + esc(res.title) + '</b>' + (j.author ? ' · von ' + esc(String(j.author)) : '') + '<br>' + calc.count + ' Schritte erkannt' +
                  (unknown ? ' · ' + unknown + ' ⚠️ unbekannt' : '') + '. ' + (res.offline ? (res.online ? 'Ein Teil' : 'Alles') + ' wurde nur mit dem Offline-Wörterbuch übersetzt (keine Verbindung oder Tageslimit erreicht) – später nochmal einfügen für eine bessere Übersetzung.' : 'Texte sind ins Deutsche übersetzt, Namen wie im Spiel.') + '</div>' +
                  calc.rows.slice(0, 8).map(function (r) {
                    if (r.section) return '<div class="estep sec"><span class="em"><b>' + esc(r.step.text) + '</b></span></div>';
                    return '<div class="estep"><span class="et">' + (r.t != null ? G.fmt(r.t) : '–') + '</span>' + typeIcon(r) +
                      '<span class="em">' + esc(r.main) + '<small>' + esc([r.label, r.note].filter(Boolean).join(' · ')) + '</small></span></div>';
                  }).join('') + (calc.rows.length > 8 ? '<div class="hint">… und ' + (calc.rows.length - 8) + ' weitere</div>' : '') +
                  '<div class="btn-row"><button class="btn primary" id="impTake">Übernehmen</button></div>';
                sh.querySelector('#impCiv').onchange = function () { show(this.value); };
                sh.querySelector('#impTake').onclick = function () {
                  if (w.data.steps.length && !confirm('Die bisherigen Schritte werden ersetzt. Weiter?')) return;
                  w.civ = slugNow; store.set('lastCiv', slugNow);
                  if (!w.title.trim()) w.title = res.title;
                  if (!w.goal.trim()) w.goal = res.goal;
                  w.data = res.data;
                  store.set(draftKey, w); closeSheet();
                  renderEditor(mode, id, src, w, c, civs, draftKey);
                  toast('Übernommen – bitte kurz prüfen und speichern');
                };
              }).catch(fail);
            }
            show(chosen);
          }
          sh.querySelector('#impGo').onclick = run;
          ta.addEventListener('paste', function () { setTimeout(run, 50); });
          if (canRead) sh.querySelector('#impClip').onclick = function () {
            navigator.clipboard.readText().then(function (t) { ta.value = t; run(); })
              .catch(function () { errEl.textContent = 'Zugriff auf die Zwischenablage nicht erlaubt – bitte ins Textfeld lange drücken und „Einfügen“.'; });
          };
          sh.querySelector('#impFile').onchange = function () {
            var f = this.files && this.files[0]; if (!f) return;
            var rd = new FileReader(); rd.onload = function () { ta.value = rd.result; run(); }; rd.readAsText(f);
          };
        });
    };

    // ---------- Speichern / Löschen ----------
    $('save').onclick = function () {
      sync();
      var err = $('err'); err.textContent = '';
      w.data.steps = w.data.steps.filter(function (s) { delete s._new; return true; });
      if (!w.title.trim()) { err.textContent = 'Bitte einen Namen eingeben.'; $('title').focus(); return; }
      if (!w.data.steps.some(function (s) { return s.type !== 'section'; })) { err.textContent = 'Bitte mindestens einen Schritt anlegen.'; return; }
      var bad = w.data.steps.filter(function (s) { return s.item && !civ.byId[s.item]; }).length;
      if (bad && !confirm(bad + ' Schritte passen nicht zur gewählten Zivilisation (⚠️). Trotzdem speichern?')) return;
      var body = { civ: w.civ, title: w.title.trim(), goal: w.goal.trim() || null, data: w.data };
      var btn = this; btn.disabled = true;
      var p = mode === 'edit' ? A.updateBuild(id, body) : A.createBuild(body);
      p.then(function (saved) {
        store.del(draftKey); toast('Gespeichert ✔');
        location.hash = '#/b/' + saved.id;
      }).catch(function (e) { err.textContent = e.status ? e.message : 'Keine Verbindung – Entwurf ist gespeichert, später nochmal versuchen.'; btn.disabled = false; });
    };
    if ($('del')) $('del').onclick = function () {
      if (!confirm('„' + (src.title) + '“ wirklich für alle löschen?')) return;
      A.deleteBuild(id).then(function () { store.del(draftKey); store.del('play.' + id); toast('Gelöscht'); location.hash = '#/'; })
        .catch(function (e) { toast(e.message); });
    };
    renderSteps();
  }

  // ------------------------------------------------------------------
  //  Auswertung einer Runde
  // ------------------------------------------------------------------
  function deltaClass(dl) { return dl == null ? 'miss' : dl <= 15 ? 'ok' : dl <= 45 ? 'warn' : 'bad'; }
  function deltaText(dl) { if (dl == null) return ''; var a = Math.abs(Math.round(dl)); return (dl > 0 ? '+' : dl < 0 ? '−' : '±') + (a < 60 ? a + ' s' : G.fmt(a)); }
  function stepDelta(s) {
    if (s.done_at == null) return null;
    var tgt = s.planned != null ? s.planned : s.ideal;
    return tgt == null ? null : s.done_at - tgt;
  }

  function viewRun(id) {
    app.innerHTML = topbar('Auswertung', '', backBtn()) + '<div class="loading">Lade…</div>';
    A.run(id).then(function (run) {
      if (!run) throw new Error('Runde nicht gefunden');
      return (run.build_id ? A.runs(run.build_id, false) : Promise.resolve([])).then(function (hist) { renderRun(run, hist); });
    }).catch(function (e) {
      app.innerHTML = topbar('Auswertung', '', backBtn()) + '<div class="wrap"><div class="empty">' + esc(e.message) + '</div></div>';
    });
  }

  function renderRun(run, hist) {
    var steps = run.steps || [];
    var others = hist.filter(function (r) { return r.id !== run.id && r.user_id === run.user_id; });
    // Durchschnitt pro Schritt aus früheren Runden (gleicher Spieler, gleicher Build)
    var avg = {};
    others.forEach(function (r) { (r.steps || []).forEach(function (s) {
      if (s.done_at == null) return; (avg[s.n] = avg[s.n] || []).push(s.done_at);
    }); });
    Object.keys(avg).forEach(function (k) { var a = avg[k]; avg[k] = a.reduce(function (x, y) { return x + y; }, 0) / a.length; });

    var checked = steps.filter(function (s) { return s.checked; }).length;
    var timed = steps.filter(function (s) { return stepDelta(s) != null; });
    var lates = timed.map(function (s) { return { s: s, d: stepDelta(s) }; });
    var avgLate = lates.length ? lates.reduce(function (a, x) { return a + Math.max(0, x.d); }, 0) / lates.length : null;
    var onTime = lates.filter(function (x) { return x.d <= 15; }).length;

    var h = topbar('Auswertung', run.build_title + ' · ' + new Date(run.played_at).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) +
      (run.profiles && run.user_id !== (me && me.id) ? ' · ' + run.profiles.name : ''), backBtn(run.build_id ? '#/runden/' + run.build_id : '#/runden'), '');
    h += '<div class="wrap">';
    h += '<div class="stat-row"><div class="stat"><b>' + checked + '/' + steps.length + '</b><span>abgehakt</span></div>' +
      '<div class="stat"><b>' + (lates.length ? onTime + '/' + lates.length : '–') + '</b><span>pünktlich</span></div>' +
      '<div class="stat"><b>' + (avgLate != null ? '+' + Math.round(avgLate) + ' s' : '–') + '</b><span>Ø zu spät</span></div></div>';
    if (run.note) h += '<div class="panel"><div class="hint">Notiz</div>' + esc(run.note) + '</div>';

    // Tipps
    var tips = [];
    var villRows = lates.filter(function (x) { return x.s.type === 'vills' && x.s.planned == null; });
    if (villRows.length) {
      var lastV = villRows[villRows.length - 1];
      if (lastV.d > 30) tips.push('<b>Vill-Produktion:</b> Bei „' + esc(lastV.s.label) + '“ warst du ' + Math.round(lastV.d) + ' Sek. hinter einem DZ, das ohne Pause Vills baut. ' +
        'Das heißt, dein DZ stand zwischendurch still. Tipp: 2 Vills in die Warteschlange legen und Nahrung im Blick behalten.');
    }
    lates.filter(function (x) { return x.s.type === 'age' && x.d > 20; }).forEach(function (x) {
      tips.push('<b>Aufstieg ' + Math.round(x.d) + ' Sek. zu spät.</b> Meistens fehlt Nahrung oder Gold – früher Vills dorthin schicken.');
    });
    var worst = lates.filter(function (x) { return x.d > 45 && x.s.type !== 'vills'; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 3);
    worst.forEach(function (x) { tips.push('<b>' + esc(x.s.text) + ':</b> ' + Math.round(x.d) + ' Sek. zu spät.'); });
    var missedKey = steps.filter(function (s) { return !s.checked && s.key; });
    if (missedKey.length) tips.push('<b>Nicht abgehakt (wichtig):</b> ' + missedKey.map(function (s) { return esc(s.text); }).join(', '));
    var better = lates.filter(function (x) { return avg[x.s.n] != null && avg[x.s.n] - x.s.done_at >= 15; }).length;
    if (better) tips.push('👍 Bei ' + better + ' Schritten warst du schneller als in deinen bisherigen Runden.');
    if (!tips.length && lates.length) tips.push('Sauber gespielt – alles im grünen Bereich 💪');
    if (!lates.length) tips.push('Für eine Auswertung den Timer mit ▶ starten, sobald das Spiel beginnt. Dann wird beim Abhaken die Zeit mitgeschrieben.');
    h += '<div class="tipbox"><b>Was du verbessern kannst</b><ul>' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>';

    h += '<div class="civ-head">Alle Schritte</div><div class="hint" style="margin:0 4px 6px">Grün ≤ 15 s · Gelb ≤ 45 s · Rot darüber. „Ideal“ = DZ baut ohne Pause Vills.</div>';
    steps.forEach(function (s) {
      var dl = stepDelta(s), tgt = s.planned != null ? s.planned : s.ideal;
      var info = [];
      if (s.done_at != null) info.push('abgehakt ' + G.fmt(s.done_at));
      if (tgt != null) info.push((s.planned != null ? 'Plan ' : 'Ideal ') + G.fmt(tgt));
      if (avg[s.n] != null) info.push('dein Ø ' + G.fmt(avg[s.n]));
      h += '<div class="ev"><div class="el">' + (s.key ? '⭐ ' : '') + (s.label ? '<b>' + esc(s.label) + '</b> · ' : '') + esc(s.text) +
        '<small>' + esc(info.join(' · ') || (s.checked ? 'abgehakt (ohne Timer)' : 'nicht abgehakt')) + '</small></div>' +
        '<div class="delta ' + (s.checked ? deltaClass(dl) : 'miss') + '">' + (s.checked ? (dl != null ? deltaText(dl) : '✔') : '✗') + '</div></div>';
    });
    if (run.user_id === (me && me.id) || (me && me.is_host)) h += '<div class="btn-row"><button class="btn danger small" id="delRun">Runde löschen</button></div>';
    h += '</div>';
    app.innerHTML = h;
    var dr = $('delRun');
    if (dr) dr.onclick = function () {
      if (!confirm('Diese Runde löschen?')) return;
      A.deleteRun(run.id).then(function () { toast('Gelöscht'); history.back(); }).catch(function (e) { toast(e.message); });
    };
  }

  // ------------------------------------------------------------------
  //  Runden-Verlauf
  // ------------------------------------------------------------------
  var showAllRuns = false;
  function viewRuns(buildId) {
    var h = topbar(buildId ? 'Runden zu diesem Build' : 'Abhak-Runden', '', backBtn(buildId ? '#/b/' + buildId : '#/'),
      '');
    h += '<div class="wrap">' + (buildId ? '' : tabsHtml('r')) + (me && me.is_host ? '<div class="filters" style="margin-top:10px"><button class="fchip' + (!showAllRuns ? ' on' : '') + '" data-a="0">Meine</button>' +
      '<button class="fchip' + (showAllRuns ? ' on' : '') + '" data-a="1">Alle Spieler</button></div>' : '') +
      '<div id="rl"><div class="loading">Lade…</div></div></div>';
    app.innerHTML = h;
    app.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { showAllRuns = b.dataset.a === '1'; viewRuns(buildId); }; });
    var pend = store.get('pendingRuns', []).length;
    A.runs(buildId, showAllRuns).then(function (list) {
      var out = pend ? '<div class="tipbox">' + pend + ' Runde(n) warten noch auf Internet und werden automatisch hochgeladen.</div>' : '';
      if (!list.length) out += '<div class="empty">Noch keine Runden. Starte in einem Build den Timer ▶ und tipp am Ende auf „Fertig“.</div>';
      // Entwicklung: Ø Verspätung je Runde
      list.forEach(function (r) {
        var ds = (r.steps || []).map(stepDelta).filter(function (x) { return x != null; });
        var av = ds.length ? Math.round(ds.reduce(function (a, x) { return a + Math.max(0, x); }, 0) / ds.length) : null;
        var ck = (r.steps || []).filter(function (s) { return s.checked; }).length;
        out += '<button class="run-card" data-go="#/run/' + r.id + '"><div><b>' + esc(r.build_title || 'Build') + '</b>' +
          (showAllRuns && r.profiles ? ' · ' + esc(r.profiles.name) : '') + '</div><div class="rm">' +
          new Date(r.played_at).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) + ' · ' + ck + '/' + (r.steps || []).length + ' abgehakt' +
          (av != null ? ' · Ø <span class="delta ' + deltaClass(av) + '">+' + av + ' s</span>' : '') + (r.note ? ' · „' + esc(r.note) + '“' : '') + '</div></button>';
      });
      $('rl').innerHTML = out;
    }).catch(function (e) { $('rl').innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }

  // ------------------------------------------------------------------
  //  Einstellungen
  // ------------------------------------------------------------------
  function viewSettings() {
    var s = settings();
    var h = topbar('Einstellungen', '', backBtn(), '') + '<div class="wrap">';
    h += '<div class="panel"><h3>Profil</h3><label class="field"><span>Dein Name</span><input type="text" id="pname" maxlength="40" value="' + esc(me ? me.name : '') + '"></label>' +
      '<div class="hint" style="margin-top:6px">' + esc(A.user && A.user.email || '') + (me && me.is_host ? ' · <b>Host</b>' : '') + '</div>' +
      '<div class="btn-row"><button class="btn small" id="saveName">Name speichern</button><button class="btn small danger" id="logout">Abmelden</button></div></div>';
    h += '<div class="panel"><h3>AoE4-Account</h3><div id="aoeSec"></div></div>';
    h += '<div class="panel"><h3>Sprachansage</h3>' +
      '<label class="switch">Ansage zur richtigen Spielzeit<input type="checkbox" id="sTts"' + (s.tts ? ' checked' : '') + '></label>' +
      '<label class="switch">Nach dem Abhaken den nächsten Schritt ansagen<input type="checkbox" id="sNext"' + (s.ttsNext ? ' checked' : '') + '></label>' +
      '<label class="switch">Wie viele Sekunden vorher ansagen?<input type="number" id="sLead" min="0" max="30" value="' + s.lead + '" style="width:70px"></label>' +
      '<div class="btn-row"><button class="btn small" id="test">🔊 Probe hören</button></div>' +
      '<div class="hint">Tipp: Handy-Lautstärke für Medien hochdrehen. Auf dem iPhone den Stumm-Schalter ausmachen.</div></div>';
    h += '<div class="panel"><h3>Beim Spielen</h3>' +
      '<label class="switch">Nach dem Abhaken zum nächsten Schritt scrollen<input type="checkbox" id="sAuto"' + (s.autoscroll ? ' checked' : '') + '></label>' +
      '<label class="switch">Bildschirm anlassen, solange ein Build offen ist<input type="checkbox" id="sWake"' + (s.wake ? ' checked' : '') + '></label></div>';
    if (me && me.is_host) {
      h += '<div class="panel"><h3>Host</h3><div class="hint">Diesen Code brauchen deine Kollegen zum Registrieren. Ändern sperrt neue Anmeldungen mit dem alten Code (bestehende Konten bleiben).</div>' +
        '<div style="display:flex;gap:8px;margin-top:8px"><input type="text" id="inv" autocapitalize="characters"><button class="btn small" id="saveInv">Ändern</button></div>' +
        '<div class="btn-row"><button class="btn small" id="share">Einladung teilen</button></div></div>';
    }
    h += '<div class="credit">Spieldaten: AoE4 World · Age of Empires IV © Microsoft. Inoffiziell, nicht von Microsoft unterstützt.</div></div>';
    app.innerHTML = h;

    function setS(k, v) { var x = settings(); x[k] = v; store.set('settings', x); }
    $('sTts').onchange = function (e) { setS('tts', e.target.checked); };
    $('sNext').onchange = function (e) { setS('ttsNext', e.target.checked); };
    $('sLead').onchange = function (e) { setS('lead', Math.max(0, Math.min(30, +e.target.value || 0))); };
    $('sAuto').onchange = function (e) { setS('autoscroll', e.target.checked); };
    $('sWake').onchange = function (e) { setS('wake', e.target.checked); };
    $('test').onclick = function () { say('Drei Vills auf Holz. Dann Haus bauen.'); };
    settingsAoeSection($('aoeSec'));
    $('saveName').onclick = function () {
      var n = $('pname').value.trim(); if (!n) return;
      A.setName(n).then(function () { me.name = n; store.set('me', me); toast('Gespeichert ✔'); }).catch(function (e) { toast(e.message); });
    };
    $('logout').onclick = function () { if (confirm('Abmelden?')) logout(); };
    if (me && me.is_host) {
      A.inviteCode().then(function (c) { $('inv').value = c || ''; }).catch(function () {});
      $('saveInv').onclick = function () {
        var v = $('inv').value.trim().toUpperCase(); if (v.length < 4) { toast('Mindestens 4 Zeichen'); return; }
        A.setInviteCode(v).then(function () { toast('Code geändert ✔'); }).catch(function (e) { toast(e.message); });
      };
      $('share').onclick = function () {
        var url = location.origin + location.pathname;
        var txt = 'Hol dir unsere Build-Order-App: ' + url + '\nEinladungscode: ' + $('inv').value;
        if (navigator.share) navigator.share({ title: 'Build Orders', text: txt }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('Kopiert ✔'); });
      };
    }
  }

  function logout() {
    A.signOut(); me = null; store.del('me'); store.del('builds'); buildsCache = [];
    location.hash = '#/login'; route();
  }

  // ------------------------------------------------------------------
  //  Echte Spiele (von AoE4 World): Lesezeichen, Liste, Auswertung, Fortschritt
  // ------------------------------------------------------------------
  function bookmarkletCode(key) {
    var code = "(async()=>{const K='" + key + "',U='" + A.FN_URL + "';" +
      "const b=document.createElement('div');b.style.cssText='position:fixed;z-index:2147483647;left:50%;top:16px;transform:translateX(-50%);background:#1b2533;color:#fff;border:2px solid #6aa9ff;border-radius:12px;padding:12px 16px;font:15px sans-serif;max-width:90vw';document.body.appendChild(b);" +
      "const say=t=>b.textContent=t;const post=x=>fetch(U,{method:'POST',headers:{'Content-Type':'application/json','x-upload-key':K},body:JSON.stringify(x)}).then(r=>r.json());" +
      "try{if(location.hostname.indexOf('aoe4world.com')<0)throw new Error('Bitte zuerst aoe4world.com öffnen (dein Profil oder ein Spiel).');" +
      "const m=location.pathname.match(/\\/players\\/(\\d+)[^/]*(?:\\/games\\/(\\d+))?/);if(!m)throw new Error('Bitte dein Profil oder ein Spiel bei AoE4 World öffnen.');" +
      "const pid=+m[1];let ids;if(m[2])ids=[+m[2]];else{say('Suche neue Spiele…');const l=await fetch('/api/v0/players/'+pid+'/games?limit=10').then(r=>r.json());ids=(l.games||[]).filter(g=>!g.ongoing&&g.duration).map(g=>g.game_id);}" +
      "const c=await post({check:{profile_id:pid,game_ids:ids}});if(c.error)throw new Error(c.error);" +
      "if(!c.missing.length){say('✔ Alles schon in der App.');}else{let ok=0,last='';for(let i=0;i<c.missing.length;i++){const id=c.missing[i];say('Lade Spiel '+(i+1)+' von '+c.missing.length+'…');" +
      "const s=await fetch('/players/'+pid+'/games/'+id+'/summary?camelize=true').then(r=>r.ok?r.json():null);if(s){const r=await post({submit:{profile_id:pid,game_id:id,summary:s}});if(r.ok){ok++;last=r.message}else last=r.error||''}" +
      "if(i<c.missing.length-1)await new Promise(r=>setTimeout(r,1500));}say('✔ '+ok+' Spiel(e) an die App geschickt. '+(c.missing.length===1?last:''));}" +
      "}catch(e){say('⚠ '+e.message)}setTimeout(()=>b.remove(),7000);})();";
    return 'javascript:' + encodeURIComponent(code);
  }

  var civBySummaryId = {};
  function civSlug(summaryCiv) {
    if (!summaryCiv) return null;
    if (civBySummaryId[summaryCiv]) return civBySummaryId[summaryCiv];
    return null;
  }
  function loadCivMap() {
    return G.loadCivs().then(function (cs) { cs.forEach(function (c) { civBySummaryId[c.id] = c.slug; civBySummaryId[c.slug] = c.slug; }); return cs; });
  }
  function resultTxt(r) { return r === 'win' ? 'Sieg' : r === 'loss' ? 'Niederlage' : (r || ''); }
  function dateTxt(d) { return d ? new Date(d).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : ''; }
  var NICE = [
    [/^ram(_\d)?$/, 'Rammbock'], [/^siege_tower/, 'Belagerungsturm'], [/^tree_fell_rate/, 'Schneller Bäume fällen'],
    [/^wood_gather_(\d)/, 'Holz-Upgrade $1'], [/^gold_gather_(\d)/, 'Gold-Upgrade $1'], [/^stone_gather_(\d)/, 'Stein-Upgrade $1'],
    [/^food_gather_(\d)|^farm_gather_(\d)/, 'Nahrungs-Upgrade'], [/^hunt/, 'Jagd-Upgrade'], [/^wheelbarrow/, 'Schubkarre'],
    [/^ranged_damage/, 'Fernkampf-Schaden'], [/^ranged_armor/, 'Fernkampf-Rüstung'], [/^melee_damage/, 'Nahkampf-Schaden'], [/^melee_armor/, 'Nahkampf-Rüstung'],
    [/landmark_?(.*)/, 'Wahrzeichen $1']
  ];
  function nice(ic) {
    var x = String(ic || '').replace(/^(building_|upgrade_|unit_)/, '');
    for (var i = 0; i < NICE.length; i++) if (NICE[i][0].test(x)) return x.replace(NICE[i][0], NICE[i][1]).replace(/_/g, ' ').trim();
    return x.replace(/_/g, ' ');
  }
  function tf(v) { return v == null ? '–' : G.fmt(v); }

  function tabsHtml(active) {
    return '<div class="tabs" style="margin-top:4px">' +
      '<button data-go="#/fortschritt" class="' + (active === 'f' ? 'on' : '') + '">Wo hakt\'s?</button>' +
      '<button data-go="#/spiele" class="' + (active === 's' ? 'on' : '') + '">Spiele</button>' +
      '<button data-go="#/runden" class="' + (active === 'r' ? 'on' : '') + '">Abhak-Runden</button></div>';
  }

  // Hinweis, wenn noch nichts verknüpft / importiert ist
  function setupHint(link) {
    if (!link) return '<div class="panel"><h3>AoE4-Account verknüpfen</h3><div class="hint">Damit die App deine echten Spiele auswerten kann, verknüpfe zuerst deinen Spielernamen.</div>' +
      '<div class="btn-row"><button class="btn primary" data-go="#/einstellungen">Zu den Einstellungen</button></div></div>';
    return '<div class="panel"><h3>Spiele an die App senden</h3><div class="hint">Nach dem Spielen: dein Profil bei AoE4 World öffnen und auf das Lesezeichen <b>„AoE4 → App“</b> tippen. Neue Spiele werden dann geholt und ausgewertet.</div>' +
      '<div class="btn-row"><a class="btn primary" href="https://aoe4world.com/players/' + link.profile_id + '" target="_blank" rel="noopener">Mein Profil bei AoE4 World</a>' +
      '<button class="btn" data-go="#/einstellungen">Lesezeichen einrichten</button></div></div>';
  }

  // ---------- Liste ----------
  var showAllMatches = false;
  function viewMatches() {
    var h = topbar('Meine Spiele', '', backBtn(), '') + '<div class="wrap">' + tabsHtml('s') +
      (me && me.is_host ? '<div class="filters" style="margin-top:10px"><button class="fchip' + (!showAllMatches ? ' on' : '') + '" data-a="0">Meine</button><button class="fchip' + (showAllMatches ? ' on' : '') + '" data-a="1">Alle Spieler</button></div>' : '') +
      '<div id="ml"><div class="loading">Lade…</div></div></div>';
    app.innerHTML = h;
    app.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { showAllMatches = b.dataset.a === '1'; viewMatches(); }; });
    Promise.all([A.aoeLink(), A.matches(showAllMatches), loadCivMap()]).then(function (r) {
      var link = r[0], list = r[1];
      var out = '';
      if (!list.length) out += setupHint(link);
      list.forEach(function (m) {
        var mt = m.metrics || {}, bad = (m.tips || []).filter(function (t) { return t.level !== 'good'; }).length;
        out += '<button class="run-card" data-go="#/spiel/' + m.id + '"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(m.map || 'Spiel') + '</b>' +
          '<span class="delta ' + (m.result === 'win' ? 'ok' : m.result === 'loss' ? 'bad' : 'miss') + '">' + resultTxt(m.result) + '</span></div>' +
          '<div class="rm">' + dateTxt(m.started_at) + ' · ' + esc(G.civName(civSlug(m.civ) || m.civ)) + (showAllMatches && m.profiles ? ' · ' + esc(m.profiles.name) : '') + '</div>' +
          '<div class="rm">Feudal ' + tf(mt.feudal) + ' · Vills@10 ' + (mt.vills && mt.vills['10'] != null ? mt.vills['10'] : '–') + ' · DZ still ' + tf(mt.idle10) +
          (bad ? ' · <span class="delta warn">' + bad + ' Punkte</span>' : ' · <span class="delta ok">sauber</span>') + '</div></button>';
      });
      if (list.length) out += setupHint(link);
      $('ml').innerHTML = out;
    }).catch(function (e) { $('ml').innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }

  // ---------- Ein Spiel ----------
  function viewMatch(id) {
    app.innerHTML = topbar('Spiel', '', backBtn('#/spiele')) + '<div class="loading">Lade…</div>';
    loadCivMap().then(function () { return A.match(id); }).then(function (m) {
      if (!m) throw new Error('Spiel nicht gefunden');
      var slug = civSlug(m.civ);
      return (slug ? G.loadCiv(slug) : Promise.resolve(null)).then(function (civ) { renderMatch(m, civ, slug); });
    }).catch(function (e) {
      app.innerHTML = topbar('Spiel', '', backBtn('#/spiele')) + '<div class="wrap"><div class="empty">' + esc(e.message) + '</div></div>';
    });
  }

  function itemNameFromBO(b, civ) {
    var base = civ && civ.pb && civ.pb[String(b.pb)];
    var it = base && civ.byId[base];
    return { name: it ? it.n : nice(b.ic), item: it || null, base: base || null };
  }

  function compareWithBuild(build, civ, m) {
    var calc = G.compute(build, civ), d = m.data || {}, bo = d.bo || [];
    var vT = [];
    bo.forEach(function (b) { if (b.ty === 'Unit' && /villager/.test(b.ic)) vT = vT.concat(b.t || []); });
    vT.sort(function (a, b) { return a - b; });
    var byBase = {};
    bo.forEach(function (b) {
      var base = civ && civ.pb && civ.pb[String(b.pb)];
      if (!base) return;
      byBase[base] = (byBase[base] || []).concat((b.t || []).filter(function (x) { return x > 0; }));
    });
    Object.keys(byBase).forEach(function (k) { byBase[k].sort(function (a, b) { return a - b; }); });
    var used = {}, ageKey = { 2: 'feudalAge', 3: 'castleAge', 4: 'imperialAge' };
    return calc.rows.filter(function (r) { return !r.section; }).map(function (r) {
      var s = r.step, actual = null;
      if (s.type === 'vills' && !s.from && r.villTo) actual = vT[r.villTo - 1] != null ? vT[r.villTo - 1] : null;
      else if (s.type === 'age') { var k = ageKey[r.age]; actual = d.actions && d.actions[k] ? Math.min.apply(null, d.actions[k]) : null; }
      else if (s.item && byBase[s.item]) {
        var n = (s.type === 'build' || s.type === 'train') ? (s.count || 1) : 1;
        used[s.item] = (used[s.item] || 0) + n;
        var arr = byBase[s.item]; actual = arr[used[s.item] - 1] != null ? arr[used[s.item] - 1] : null;
      }
      var target = r.t != null ? r.t : r.ideal;
      return { r: r, actual: actual, target: target, delta: actual != null && target != null ? actual - target : null,
        measurable: s.type === 'vills' && !s.from || s.type === 'age' || !!s.item };
    });
  }

  function renderMatch(m, civ, slug) {
    var mt = m.metrics || {}, tips = m.tips || [];
    var sub = dateTxt(m.started_at) + ' · ' + G.civName(slug || m.civ) + (m.profiles && m.user_id !== (me && me.id) ? ' · ' + m.profiles.name : '');
    var h = topbar((m.map || 'Spiel') + ' – ' + resultTxt(m.result), sub, backBtn('#/spiele'), '');
    h += '<div class="wrap">';
    var tiles = [
      ['Feudalzeit', tf(mt.feudal)], ['Vills bei 5:00', mt.vills ? mt.vills['5'] : '–'], ['Vills bei 10:00', mt.vills && mt.vills['10'] != null ? mt.vills['10'] : '–'],
      ['DZ still (bis 10:00)', tf(mt.idle10)], ['Lager bei 10:00', mt.bank && mt.bank['10'] != null ? mt.bank['10'] : '–'], ['Tote Vills', mt.villsDied != null ? mt.villsDied : '–'],
      ['1. Militärgebäude', tf(mt.firstProd)], ['Militär bis 10:00', mt.mil ? mt.mil['10'] : '–'], ['APM', mt.apm != null ? mt.apm : '–']
    ];
    h += '<div class="stat-grid">' + tiles.map(function (t) { return '<div class="stat"><b>' + esc(t[1]) + '</b><span>' + esc(t[0]) + '</span></div>'; }).join('') + '</div>';

    var bad = tips.filter(function (t) { return t.level !== 'good'; }), good = tips.filter(function (t) { return t.level === 'good'; });
    h += '<div class="civ-head">Was du verbessern kannst</div>';
    if (!bad.length) h += '<div class="tip good"><b>Sauber gespielt 💪</b><div>Keine großen Fehler gefunden.</div></div>';
    bad.forEach(function (t) { h += '<div class="tip ' + t.level + '"><b>' + esc(t.what) + '</b><div><span class="how">So geht\'s besser:</span> ' + esc(t.how) + '</div></div>'; });
    good.forEach(function (t) { h += '<div class="tip good"><b>👍 ' + esc(t.what) + '</b></div>'; });

    // Vergleich mit Build
    var builds = buildsCache.filter(function (b) { return b.civ === slug; });
    h += '<div class="civ-head">Vergleich mit deinem Build</div>';
    if (!builds.length) h += '<div class="hint" style="margin:0 4px">Für ' + esc(G.civName(slug || m.civ)) + ' gibt es noch keinen Build in der App.</div>';
    else {
      h += '<select id="bsel"><option value="">– Build wählen –</option>' + builds.map(function (b) {
        return '<option value="' + b.id + '"' + (b.id === m.build_id ? ' selected' : '') + '>' + esc(b.title) + '</option>';
      }).join('') + '</select><div id="cmp"></div>';
    }

    // Ablauf
    var d = m.data || {}, ev = [];
    (d.bo || []).forEach(function (b) {
      if (/villager|scout|age_display/.test(b.ic) || b.ty === 'Animal' || b.ty === 'Age') return;
      var t0 = (b.t || []).filter(function (x) { return x > 0; });
      if (!t0.length) return;
      var nm = itemNameFromBO(b, civ);
      ev.push({ t: t0[0], name: nm.name, item: nm.item, n: t0.length, ty: b.ty });
    });
    ev.sort(function (a, b) { return a.t - b.t; });
    h += '<div class="civ-head">Dein Ablauf (erstes Mal)</div>' + ev.slice(0, 40).map(function (e) {
      return '<div class="next-row"><span class="et" style="width:44px;color:var(--muted);font-variant-numeric:tabular-nums">' + G.fmt(e.t) + '</span>' +
        (e.item ? itemImg(e.item) : '<span class="item-ic"></span>') + '<div style="flex:1">' + esc(e.name) + (e.n > 1 ? ' <span class="hint">×' + e.n + '</span>' : '') + '</div></div>';
    }).join('');
    // Mitspieler
    if (m.team && m.team.length) {
      h += '<div class="civ-head">Spieler</div><div class="hint" style="margin:0 4px">' + m.team.map(function (p) {
        return (p.me ? '<b>' : '') + esc(p.name) + ' (' + esc(G.civName(civSlug(p.civ) || p.civ)) + ', Team ' + esc(p.team) + ')' + (p.me ? '</b>' : '');
      }).join(' · ') + '</div>';
    }
    h += '<div class="btn-row"><a class="btn small" target="_blank" rel="noopener" href="https://aoe4world.com/players/' + m.profile_id + '/games/' + m.game_id + '">Bei AoE4 World ansehen</a>' +
      ((m.user_id === (me && me.id) || (me && me.is_host)) ? '<button class="btn small danger" id="mdel">Spiel löschen</button>' : '') + '</div>';
    h += '</div>';
    app.innerHTML = h;

    function drawCmp() {
      var sel = $('bsel'); if (!sel) return;
      var b = builds.filter(function (x) { return x.id === sel.value; })[0];
      if (!b) { $('cmp').innerHTML = '<div class="hint" style="margin:6px 4px">Wähle den Build, den du gespielt hast – dann siehst du für jeden Schritt, wann du ihn wirklich gemacht hast.</div>'; return; }
      var rows = compareWithBuild(b, civ, m);
      var meas = rows.filter(function (x) { return x.delta != null; });
      var ontime = meas.filter(function (x) { return x.delta <= 15; }).length;
      $('cmp').innerHTML = '<div class="hint" style="margin:8px 4px">' + ontime + ' von ' + meas.length + ' messbaren Schritten pünktlich (≤ 15 s). „Ideal“ = DZ baut ohne Pause Vills.</div>' +
        rows.map(function (x) {
          var r = x.r, info = [];
          if (x.target != null) info.push((r.t != null ? 'Plan ' : 'Ideal ') + G.fmt(x.target));
          if (x.actual != null) info.push('im Spiel ' + G.fmt(x.actual));
          else if (x.measurable) info.push('im Spiel nicht gefunden');
          else info.push('nicht messbar');
          return '<div class="ev"><div class="el">' + (r.step.key ? '⭐ ' : '') + (r.label ? '<b>' + esc(r.label) + '</b> · ' : '') + esc(r.main) +
            '<small>' + esc(info.join(' · ')) + '</small></div><div class="delta ' + (x.delta == null ? 'miss' : deltaClass(x.delta)) + '">' +
            (x.delta != null ? deltaText(x.delta) : (x.measurable && x.actual == null ? '✗' : '')) + '</div></div>';
        }).join('');
    }
    if ($('bsel')) $('bsel').onchange = function () {
      drawCmp();
      if (m.user_id === (me && me.id)) A.setMatchBuild(m.id, this.value || null).catch(function () {});
    };
    drawCmp();
    if ($('mdel')) $('mdel').onclick = function () {
      if (!confirm('Dieses Spiel aus der App löschen? (Bei AoE4 World bleibt es.)')) return;
      A.deleteMatch(m.id).then(function () { toast('Gelöscht'); location.hash = '#/spiele'; }).catch(function (e) { toast(e.message); });
    };
  }

  // ---------- Wo hakt's? ----------
  var METRICS = [
    { k: 'feudal', label: 'Feudalzeit', get: function (m) { return m.feudal; }, fmt: tf, lower: true },
    { k: 'v10', label: 'Vills bei 10:00', get: function (m) { return m.vills && m.vills['10']; }, fmt: function (v) { return v == null ? '–' : Math.round(v); }, lower: false },
    { k: 'idle', label: 'DZ still bis 10:00', get: function (m) { return m.idle10; }, fmt: tf, lower: true },
    { k: 'bank', label: 'Lager bei 10:00', get: function (m) { return m.bank && m.bank['10']; }, fmt: function (v) { return v == null ? '–' : Math.round(v); }, lower: true },
    { k: 'dead', label: 'Tote Vills', get: function (m) { return m.villsDied; }, fmt: function (v) { return v == null ? '–' : (Math.round(v * 10) / 10).toString().replace('.', ','); }, lower: true },
    { k: 'prod', label: '1. Militärgebäude nach Feudal', get: function (m) { return m.firstProd != null && m.feudal != null ? m.firstProd - m.feudal : null; }, fmt: tf, lower: true }
  ];
  var TIP_TITLES = { tc_idle: 'DZ steht still', vill_pause: 'Lange Pausen ohne neue Vills', float: 'Zu viele ungenutzte Rohstoffe',
    late_military: 'Militär kommt zu spät', raided: 'Viele Vills bei Überfällen verloren', low_vills: 'Zu wenige Vills bei 10:00', no_castle: 'Kein Aufstieg zur Ritterzeit' };

  function avg(arr) { var a = arr.filter(function (x) { return x != null; }); return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : null; }

  function viewProgress() {
    var h = topbar('Wo hakt\'s bei mir?', '', backBtn(), '') + '<div class="wrap">' + tabsHtml('f') + '<div id="pg"><div class="loading">Lade…</div></div></div>';
    app.innerHTML = h;
    Promise.all([A.aoeLink(), A.matches(false)]).then(function (r) {
      var link = r[0], list = r[1];
      if (list.length < 1) { $('pg').innerHTML = setupHint(link); return; }
      var recent = list.slice(0, 10), last5 = list.slice(0, 5), prev5 = list.slice(5, 10);
      var out = '<div class="hint" style="margin:12px 4px 0">Ausgewertet: deine letzten ' + recent.length + ' Spiele' + (link ? ' (' + esc(link.aoe_name) + ')' : '') + '.</div>';

      // Wiederkehrende Probleme
      var count = {}, example = {};
      recent.forEach(function (m) { (m.tips || []).forEach(function (t) {
        if (t.level === 'good') return;
        count[t.key] = (count[t.key] || 0) + (t.level === 'bad' ? 1.5 : 1);
        if (!example[t.key]) example[t.key] = { t: t, n: 0, m: m };
        example[t.key].n++;
      }); });
      var keys = Object.keys(count).sort(function (a, b) { return count[b] - count[a]; });
      if (keys.length) {
        var top = keys[0];
        out += '<div class="focus"><div class="hint">Dein Fokus für die nächsten Spiele</div><div class="focus-t">' + esc(TIP_TITLES[top] || example[top].t.what) + '</div>' +
          '<div>' + esc(example[top].t.how) + '</div><div class="hint" style="margin-top:6px">Kam in ' + example[top].n + ' von ' + recent.length + ' Spielen vor.</div></div>';
        out += '<div class="civ-head">Was immer wieder passiert</div>';
        keys.forEach(function (k) {
          var e = example[k];
          out += '<div class="tip ' + (e.n / recent.length >= 0.5 ? 'bad' : 'warn') + '"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(TIP_TITLES[k] || k) + '</b><span class="hint">' + e.n + '× von ' + recent.length + '</span></div>' +
            '<div class="hint" style="margin:3px 0">Zuletzt: ' + esc(e.t.what) + '</div><div><span class="how">So geht\'s besser:</span> ' + esc(e.t.how) + '</div></div>';
        });
      } else out += '<div class="tip good"><b>Keine wiederkehrenden Fehler gefunden 💪</b></div>';

      // Kennzahlen mit Entwicklung
      out += '<div class="civ-head">Deine Werte im Verlauf</div><div class="hint" style="margin:0 4px 6px">Ø letzte 5 Spiele' + (prev5.length ? ', Pfeil = Vergleich mit den 5 davor' : '') + '. Balken = jedes Spiel (rechts = neuestes).</div>';
      METRICS.forEach(function (M) {
        var a = avg(last5.map(function (m) { return M.get(m.metrics || {}); })), b = avg(prev5.map(function (m) { return M.get(m.metrics || {}); }));
        var trend = '', cls = 'miss';
        if (a != null && b != null && Math.abs(a - b) >= (M.k === 'dead' ? 1 : M.k === 'v10' ? 1 : 5)) {
          var better = M.lower ? a < b : a > b; cls = better ? 'ok' : 'bad'; trend = better ? '▲ besser' : '▼ schlechter';
        }
        var vals = recent.slice().reverse().map(function (m) { return M.get(m.metrics || {}); });
        var mx = Math.max.apply(null, vals.filter(function (v) { return v != null; }).concat([1]));
        out += '<div class="mrow"><div class="ml"><div>' + esc(M.label) + '</div><div class="mv">' + M.fmt(a) + ' <span class="delta ' + cls + '" style="font-size:12px">' + trend + '</span></div></div>' +
          '<div class="spark">' + vals.map(function (v) { return '<i style="height:' + (v == null ? 2 : Math.max(4, v / mx * 100)) + '%"' + (v == null ? ' class="na"' : '') + '></i>'; }).join('') + '</div></div>';
      });
      out += '<div class="hint" style="margin:14px 4px">Richtwerte für deinen Rang: Feudal ~4:30–5:00, 30–35 Vills bei 10:00, DZ-Stillstand unter 0:30, Lager unter 500.</div>';
      $('pg').innerHTML = out;
    }).catch(function (e) { $('pg').innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }

  // ---------- Einstellungen: Account + Lesezeichen ----------
  function settingsAoeSection(container) {
    container.innerHTML = '<div class="loading" style="padding:10px">Lade…</div>';
    Promise.all([A.aoeLink(), A.uploadKey().catch(function () { return null; })]).then(function (r) {
      var link = r[0], key = r[1];
      var h = '';
      if (!link) {
        h += '<div class="hint">Gib deinen Spielernamen aus AoE4 ein (so wie er im Spiel steht).</div>' +
          '<div style="display:flex;gap:8px;margin-top:8px"><input type="text" id="aoeq" placeholder="z. B. AboAntar"><button class="btn small" id="aoes">Suchen</button></div><div id="aoer"></div>';
      } else {
        h += '<div>Verknüpft mit <b>' + esc(link.aoe_name) + '</b></div>' +
          '<div class="btn-row"><a class="btn small" target="_blank" rel="noopener" href="https://aoe4world.com/players/' + link.profile_id + '">Profil bei AoE4 World</a><button class="btn small danger" id="aoeu">Trennen</button></div>';
        if (key) {
          var bm = bookmarkletCode(key);
          h += '<h3 style="margin-top:16px">Lesezeichen „AoE4 → App“</h3>' +
            '<div class="hint">Damit schickst du deine Spiele mit einem Tipp an die App. Auf deinem Profil holt es alle neuen Spiele, auf einer Spielseite genau dieses Spiel. Damit es klappt, muss dein Spielverlauf im Spiel auf „Öffentlich“ stehen.</div>' +
            '<div class="hint" style="margin-top:8px"><b>Am PC:</b> Den blauen Knopf mit der Maus in die Lesezeichenleiste ziehen.</div>' +
            '<div class="btn-row"><a class="btn primary" id="bmlink" href="' + bm + '" onclick="return false">AoE4 → App</a></div>' +
            '<div class="hint" style="margin-top:8px"><b>Am Handy:</b> 1. „Code kopieren“ tippen. 2. Irgendeine Seite als Lesezeichen speichern. 3. Das Lesezeichen bearbeiten: Name „AoE4 → App“, bei Adresse/URL den kopierten Code einfügen. 4. Später auf AoE4 World oben in die Adresszeile „AoE4“ tippen und das Lesezeichen antippen.</div>' +
            '<div class="btn-row"><button class="btn small" id="bmcopy">Code kopieren</button><button class="btn small" id="bmreset">Neuen Code erzeugen</button></div>' +
            '<div class="hint">Der Code ist wie ein Schlüssel nur für dich – nicht weitergeben. Wenn doch passiert: „Neuen Code erzeugen“, dann ist der alte ungültig.</div>';
        }
      }
      container.innerHTML = h;
      if ($('aoes')) {
        var go = function () {
          var q = $('aoeq').value.trim(); if (q.length < 2) return;
          $('aoer').innerHTML = '<div class="loading" style="padding:10px">Suche…</div>';
          A.searchPlayers(q).then(function (ps) {
            if (!ps.length) { $('aoer').innerHTML = '<div class="hint" style="margin-top:8px">Niemand gefunden. Genau so schreiben wie im Spiel.</div>'; return; }
            $('aoer').innerHTML = ps.slice(0, 8).map(function (p, i) {
              var lb = p.leaderboards || {}, best = null;
              Object.keys(lb).forEach(function (k) { if (lb[k] && lb[k].rating && (!best || lb[k].games_count > best.games_count)) best = lb[k]; });
              return '<button class="pick" data-i="' + i + '"><span class="pm"><b>' + esc(p.name) + '</b><div class="pc">' +
                (best ? 'Wertung ' + best.rating + ' · ' : '') + (p.last_game_at ? 'zuletzt ' + new Date(p.last_game_at).toLocaleDateString('de-DE') : '') + (p.country ? ' · ' + esc(p.country.toUpperCase()) : '') + '</div></span></button>';
            }).join('');
            $('aoer').querySelectorAll('[data-i]').forEach(function (b) {
              b.onclick = function () {
                var p = ps[+b.dataset.i];
                if (!confirm('„' + p.name + '“ mit deinem App-Konto verknüpfen?')) return;
                A.setAoeLink(p.profile_id, p.name).then(function () { toast('Verknüpft ✔'); settingsAoeSection(container); })
                  .catch(function (e) { toast(e.message); });
              };
            });
          }).catch(function (e) { $('aoer').innerHTML = '<div class="err">' + esc(e.message) + '</div>'; });
        };
        $('aoes').onclick = go;
        $('aoeq').onkeydown = function (e) { if (e.key === 'Enter') go(); };
      }
      if ($('aoeu')) $('aoeu').onclick = function () {
        if (!confirm('Verknüpfung trennen? Bereits importierte Spiele bleiben.')) return;
        A.deleteAoeLink().then(function () { toast('Getrennt'); settingsAoeSection(container); });
      };
      if ($('bmcopy')) $('bmcopy').onclick = function () {
        var t = bookmarkletCode(key);
        var show = function () {
          var ta = $('bmtxt');
          if (!ta) { container.insertAdjacentHTML('beforeend', '<textarea id="bmtxt" readonly style="min-height:90px;margin-top:8px"></textarea><div class="hint">Automatisches Kopieren ging nicht – Text antippen, „Alles auswählen“ und kopieren.</div>'); ta = $('bmtxt'); }
          ta.value = t; ta.focus(); ta.select();
        };
        try { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('Code kopiert ✔'); }, show); } catch (e) { show(); }
      };
      if ($('bmreset')) $('bmreset').onclick = function () {
        if (!confirm('Neuen Code erzeugen? Das alte Lesezeichen funktioniert dann nicht mehr.')) return;
        A.resetUploadKey().then(function () { settingsAoeSection(container); toast('Neuer Code – Lesezeichen neu einrichten'); });
      };
    }).catch(function (e) { container.innerHTML = '<div class="err">' + esc(e.message) + '</div>'; });
  }

  // ------------------------------------------------------------------
  //  Patch & Meta
  // ------------------------------------------------------------------
  var metaTab = 'patch', metaMode = 'rm_3v3', metaRank = '';
  var MODES = [['rm_solo', '1v1'], ['rm_2v2', '2v2'], ['rm_3v3', '3v3'], ['rm_4v4', '4v4']];
  var RANKS = [['', 'Alle'], ['silver', 'Silber'], ['gold', 'Gold'], ['platinum', 'Platin'], ['diamond', 'Diamant'], ['conqueror', 'Eroberer']];
  var civById = {};
  function civNameById(id) { return civById[id] ? civById[id].name : String(id || '').replace(/_/g, ' '); }
  function loadCivIds() { return G.loadCivs().then(function (cs) { cs.forEach(function (c) { civById[c.id] = c; }); }); }
  function myCivs() {
    // Civs, die du zuletzt gespielt hast (aus den importierten Spielen)
    return A.matches(false).then(function (list) {
      var cnt = {}; list.slice(0, 20).forEach(function (m) { if (m.civ) cnt[m.civ] = (cnt[m.civ] || 0) + 1; });
      return cnt;
    }).catch(function () { return {}; });
  }
  function fetchStats(mode, rank) {
    return fetch('https://aoe4world.com/api/v0/stats/' + mode + '/civilizations' + (rank ? '?rank_level=' + rank : ''))
      .then(function (r) { if (!r.ok) throw new Error('AoE4 World antwortet nicht (' + r.status + ')'); return r.json(); });
  }

  function viewMeta() {
    var h = topbar('Patch & Meta', '', backBtn(), '') + '<div class="wrap">' +
      '<div class="tabs" style="margin-top:4px">' +
      '<button data-mt="patch" class="' + (metaTab === 'patch' ? 'on' : '') + '">Patch</button>' +
      '<button data-mt="civs" class="' + (metaTab === 'civs' ? 'on' : '') + '">Meta-Civs</button>' +
      '<button data-mt="builds" class="' + (metaTab === 'builds' ? 'on' : '') + '">Meta-Builds</button></div>' +
      '<div id="mc"><div class="loading">Lade…</div></div></div>';
    app.innerHTML = h;
    app.querySelectorAll('[data-mt]').forEach(function (b) { b.onclick = function () { metaTab = b.dataset.mt; viewMeta(); }; });
    Promise.all([loadCivIds(), myCivs()]).then(function (r) {
      var mine = r[1];
      if (metaTab === 'patch') renderPatch(mine);
      else if (metaTab === 'civs') renderMetaCivs(mine);
      else renderMetaBuilds(mine);
    });
  }

  function renderPatch(mine) {
    var P0 = (window.PATCHES || [])[0];
    var out = '<div id="newPatch"></div>';
    if (!P0) { $('mc').innerHTML = '<div class="empty">Noch keine Patchnotes.</div>'; return; }
    out += '<div class="panel"><div class="patch-head"><b>' + esc(P0.id) + '</b><span class="hint">' + new Date(P0.date).toLocaleDateString('de-DE') + '</span></div>' +
      '<div style="margin-top:4px">' + esc(P0.title) + '</div>' +
      (P0.hotfix ? '<div class="hint" style="margin-top:8px"><b>Hotfix ' + esc(P0.hotfix.id) + '</b> (' + new Date(P0.hotfix.date).toLocaleDateString('de-DE') + '): ' + P0.hotfix.items.map(esc).join(' · ') + '</div>' : '') +
      '<div class="btn-row"><a class="btn small" href="' + P0.url + '" target="_blank" rel="noopener">Offizielle Patchnotes (englisch)</a></div></div>';
    // Deine Civs zuerst
    var mineKeys = Object.keys(mine).sort(function (a, b) { return mine[b] - mine[a]; });
    var mineChanged = mineKeys.filter(function (k) { return P0.civs[k]; });
    out += '<div class="civ-head">Das betrifft dich</div>';
    if (mineKeys.length) {
      out += mineKeys.map(function (k) {
        return '<div class="civ-change mine"><b>' + esc(civNameById(k)) + '</b> <span class="hint">(' + mine[k] + ' deiner letzten Spiele)</span>' +
          (P0.civs[k] ? '<ul class="patch-list">' + P0.civs[k].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<div class="hint">Keine Änderungen in diesem Patch.</div>') + '</div>';
      }).join('');
    } else out += '<div class="hint" style="margin:0 4px">Sobald deine Spiele importiert sind, siehst du hier zuerst die Änderungen an deinen Civs.</div>';
    out += '<div class="civ-head">Highlights</div><ul class="patch-list">' + P0.highlights.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    out += '<div class="civ-head">Karten</div><ul class="patch-list">' + P0.maps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    out += '<div class="civ-head">Allgemein</div><ul class="patch-list">' + P0.general.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    out += '<div class="civ-head">Alle Civs</div>' + Object.keys(P0.civs).filter(function (k) { return mineChanged.indexOf(k) < 0; })
      .sort(function (a, b) { return civNameById(a).localeCompare(civNameById(b), 'de'); }).map(function (k) {
        return '<div class="civ-change"><b>' + esc(civNameById(k)) + '</b><ul class="patch-list">' + P0.civs[k].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
      }).join('');
    $('mc').innerHTML = out;
    // Neuer Patch erkannt?
    fetchStats('rm_solo', '').then(function (j) {
      var builds = String(j.patch || '').split(',').map(Number).filter(Boolean);
      var known = []; (window.PATCHES || []).forEach(function (p) { known = known.concat(p.builds || []); });
      var unknown = builds.filter(function (b) { return known.indexOf(b) < 0; });
      if (unknown.length && $('newPatch')) $('newPatch').innerHTML = '<div class="banner-new"><b>Neuer Patch erkannt</b> (Build ' + unknown.join(', ') + ').<div class="hint">Die Zusammenfassung unten ist noch vom letzten Patch. Sag Claude Bescheid, dann wird sie aktualisiert.</div></div>';
    }).catch(function () {});
  }

  function tierOf(wr) { return wr >= 53 ? 'S' : wr >= 51 ? 'A' : wr >= 49 ? 'B' : 'C'; }
  function renderMetaCivs(mine) {
    var out = '<div class="filters" style="margin-top:10px">' + MODES.map(function (m) { return '<button class="fchip' + (metaMode === m[0] ? ' on' : '') + '" data-mm="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<div class="filters">' + RANKS.map(function (r) { return '<button class="fchip' + (metaRank === r[0] ? ' on' : '') + '" data-mr="' + r[0] + '">' + r[1] + '</button>'; }).join('') + '</div>' +
      '<div id="ml2"><div class="loading">Lade Statistik…</div></div>';
    $('mc').innerHTML = out;
    $('mc').querySelectorAll('[data-mm]').forEach(function (b) { b.onclick = function () { metaMode = b.dataset.mm; renderMetaCivs(mine); }; });
    $('mc').querySelectorAll('[data-mr]').forEach(function (b) { b.onclick = function () { metaRank = b.dataset.mr; renderMetaCivs(mine); }; });
    fetchStats(metaMode, metaRank).then(function (j) {
      var rows = (j.data || []).filter(function (c) { return c.games_count >= 200; }).sort(function (a, b) { return b.win_rate - a.win_rate; });
      var maxPick = Math.max.apply(null, rows.map(function (c) { return c.pick_rate; }).concat([1]));
      var html = '<div class="hint" style="margin:8px 4px">Live von AoE4 World · aktueller Patch · ' + rows.reduce(function (s, c) { return s + c.games_count; }, 0).toLocaleString('de-DE') +
        ' Spiele. Stufe: S ≥ 53 %, A ≥ 51 %, B ≥ 49 %, C darunter. Gold markiert = von dir gespielt.</div>';
      html += rows.map(function (c, i) {
        var t = tierOf(c.win_rate);
        return '<div class="meta-row' + (mine[c.civilization] ? ' mine' : '') + '"><span class="tier ' + t + '">' + t + '</span>' +
          '<span class="nm">' + (i + 1) + '. ' + esc(civNameById(c.civilization)) + '<small>Pickrate ' + c.pick_rate.toFixed(1).replace('.', ',') + ' % · ' + c.games_count.toLocaleString('de-DE') + ' Spiele · Ø ' + G.fmt(c.duration_median || c.duration_average) + ' Min.</small></span>' +
          '<span class="wr" style="color:' + (c.win_rate >= 50 ? 'var(--ok)' : 'var(--food)') + '">' + c.win_rate.toFixed(1).replace('.', ',') + ' %</span>' +
          '<span class="wbar"><i style="width:' + (c.pick_rate / maxPick * 100) + '%"></i></span></div>';
      }).join('');
      $('ml2').innerHTML = html || '<div class="empty">Keine Daten.</div>';
    }).catch(function (e) { $('ml2').innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }

  function renderMetaBuilds(mine) {
    var mineKeys = Object.keys(mine).sort(function (a, b) { return mine[b] - mine[a]; });
    var out = '<div class="hint" style="margin:12px 4px">Die stärksten Civs im aktuellen Patch (3v3, alle Ränge) – mit den Builds, die es dafür in der App gibt, und den beliebtesten Builds der Community.</div><div id="mb"><div class="loading">Lade…</div></div>';
    $('mc').innerHTML = out;
    Promise.all([fetchStats(metaMode, metaRank), (buildsCache.length ? Promise.resolve(buildsCache) : loadBuilds())]).then(function (r) {
      var rows = (r[0].data || []).filter(function (c) { return c.games_count >= 200; }).sort(function (a, b) { return b.win_rate - a.win_rate; });
      var order = mineKeys.concat(rows.slice(0, 6).map(function (c) { return c.civilization; }).filter(function (k) { return mineKeys.indexOf(k) < 0; }));
      var html = order.map(function (k) {
        var c = civById[k], st = rows.filter(function (x) { return x.civilization === k; })[0];
        var bs = r[1].filter(function (b) { return c && b.civ === c.slug; });
        return '<div class="panel"><div class="patch-head"><b>' + esc(civNameById(k)) + '</b>' +
          (st ? '<span class="tier ' + tierOf(st.win_rate) + '" style="padding:1px 8px;border-radius:4px;font-family:var(--font-head);font-weight:700">' + tierOf(st.win_rate) + ' · ' + st.win_rate.toFixed(1).replace('.', ',') + ' %</span>' : '') + '</div>' +
          (mine[k] ? '<div class="hint">Von dir gespielt (' + mine[k] + '× zuletzt)</div>' : '') +
          (bs.length ? bs.map(function (b) { return '<button class="build-card" style="margin-top:8px" data-go="#/b/' + b.id + '"><div><div class="t">' + esc(b.title) + '</div><div class="by">von ' + esc(ownerName(b)) + '</div></div></button>'; }).join('')
            : '<div class="hint" style="margin-top:6px">Noch kein Build in der App.</div>') +
          '<div class="btn-row"><a class="btn small" target="_blank" rel="noopener" href="https://aoe4guides.com/builds">Beliebte Builds bei AoE4 Guides</a>' +
          (c ? '<button class="btn small" data-go="#/neu">+ Eigenen Build</button>' : '') + '</div></div>';
      }).join('');
      html += '<div class="hint" style="margin:12px 4px">Tipp: Einen guten Build bei AoE4 Guides gefunden? Schick den Link an Claude – der trägt ihn dir fertig in die App ein.</div>';
      $('mb').innerHTML = html;
    }).catch(function (e) { $('mb').innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }

  // ------------------------------------------------------------------
  //  Navigation
  // ------------------------------------------------------------------
  function route() {
    closeSheet();
    while (cleanup.length) { try { cleanup.pop()(); } catch (e) {} }
    var h = location.hash || '#/', m;
    if (!A.loggedIn()) { viewLogin(); return; }
    if (!me) { A.me().then(function (p) { me = p; store.set('me', p); route(); }).catch(function (e) { if (e.status === 401 || e.status === 400) logout(); else viewHome(); }); return; }
    if ((m = h.match(/^#\/b\/([\w-]+)$/))) viewPlay(m[1]);
    else if (h === '#/neu') viewEditor('new');
    else if ((m = h.match(/^#\/edit\/([\w-]+)$/))) viewEditor('edit', m[1]);
    else if ((m = h.match(/^#\/kopie\/([\w-]+)$/))) viewEditor('copy', m[1]);
    else if ((m = h.match(/^#\/run\/([\w-]+)$/))) viewRun(m[1]);
    else if ((m = h.match(/^#\/runden\/([\w-]+)$/))) viewRuns(m[1]);
    else if (h === '#/runden') viewRuns(null);
    else if (h === '#/spiele') viewMatches();
    else if ((m = h.match(/^#\/spiel\/(\d+)$/))) viewMatch(m[1]);
    else if (h === '#/fortschritt') viewProgress();
    else if (h === '#/meta') viewMeta();
    else if (h === '#/einstellungen') viewSettings();
    else viewHome();
    window.scrollTo(0, 0);
  }
  app.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); if (location.hash === g.getAttribute('data-go')) route(); else location.hash = g.getAttribute('data-go'); }
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('online', syncPending);

  A.fromUrlHash().then(function (type) {
    if (type === 'recovery') { A.me().then(function (p) { me = p; store.set('me', p); }); viewNewPassword(); return; }
    if (type) return afterLogin();
    route(); syncPending();
  }).catch(function () { route(); });
})();
