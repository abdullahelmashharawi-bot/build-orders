(function () {
  'use strict';

  // ------------------------------------------------------------------
  //  Speicher (localStorage, abgesichert)
  // ------------------------------------------------------------------
  var store = {
    get: function (k, def) {
      try { var v = localStorage.getItem('bo.' + k); return v == null ? def : JSON.parse(v); }
      catch (e) { return def; }
    },
    set: function (k, v) {
      try { localStorage.setItem('bo.' + k, JSON.stringify(v)); } catch (e) {}
    },
    del: function (k) { try { localStorage.removeItem('bo.' + k); } catch (e) {} }
  };

  // ------------------------------------------------------------------
  //  Icons (einfache Linien-Icons)
  // ------------------------------------------------------------------
  var P = {
    play: '<polygon points="7 4 19 12 7 20 7 4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    house: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    gold: '<circle cx="9" cy="9" r="5"/><path d="M14.5 6.5a5 5 0 1 1-6 9"/>',
    coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v5c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 11v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
    wood: '<path d="M12 3v18"/><path d="M8 7l4-4 4 4"/><path d="M8 17l4 4 4-4"/>',
    moon: '<path d="M20 13A8 8 0 1 1 11 4a6.5 6.5 0 0 0 9 9z"/>',
    up: '<path d="M12 20V5"/><path d="M5 12l7-7 7 7"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    sprout: '<path d="M12 21v-9"/><path d="M12 12C12 8 9 6 5 6c0 4 3 6 7 6z"/><path d="M12 10c0-3 2-5 6-5 0 3-2 5-6 5z"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9"/><path d="M12 8v13"/><path d="M12 8C10 4 7 4 7 6s3 2 5 2c2 0 5 0 5-2s-3-2-5 2z"/>',
    hammer: '<path d="M14 10l-9 9a2 2 0 0 1-3-3l9-9"/><path d="M11 6l4-4 6 6-4 4z"/>',
    swords: '<path d="M4 4l10 10"/><path d="M20 4L10 14"/><path d="M4 4h4M4 4v4M20 4h-4M20 4v4"/><path d="M12 16l-4 4M12 16l4 4M8 12l-4 4M16 12l4 4"/>',
    flag: '<path d="M5 22V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
    castle: '<path d="M4 21V9h3V6h3v3h4V6h3v3h3v12z"/><path d="M10 21v-5h4v5"/>',
    food: '<path d="M7 3v8a3 3 0 0 0 3 3v7"/><path d="M10 3v6M4 3v6a3 3 0 0 0 3 3"/><path d="M17 21V3c-2 1-3 4-3 8h3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v5h5"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'
  };
  function ic(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      (P[name] || P.user) + '</svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 2200);
  }

  // ------------------------------------------------------------------
  //  Builds laden (feste aus builds.js + eigene aus dem Handy-Speicher)
  // ------------------------------------------------------------------
  function customBuilds() { return store.get('custom', []); }
  function allBuilds() {
    var fixed = (window.BUILDS || []).map(function (b) { return Object.assign({ _fixed: true }, b); });
    var own = customBuilds();
    var ids = {};
    own.forEach(function (b) { ids[b.id] = 1; });
    // eigene Version überschreibt feste mit gleicher id
    return fixed.filter(function (b) { return !ids[b.id]; }).concat(own);
  }
  function findBuild(id) {
    var list = allBuilds();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function flatSteps(b) {
    var out = [];
    (b.sections || []).forEach(function (s, si) {
      (s.steps || []).forEach(function (st, i) { out.push({ key: si + '-' + i, step: st }); });
    });
    return out;
  }
  function settings() { return Object.assign({ autoscroll: true, wake: true }, store.get('settings', {})); }

  // m:ss → Sekunden ("~3:50" → 230)
  function parseTime(t) {
    if (!t) return null;
    var m = String(t).match(/(\d+):(\d{2})/);
    return m ? (+m[1]) * 60 + (+m[2]) : null;
  }
  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec));
    return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2);
  }

  // ------------------------------------------------------------------
  //  Prüfen eines eingefügten Builds
  // ------------------------------------------------------------------
  function slug(s) {
    return String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'build';
  }
  function parseBuildText(txt) {
    txt = txt.trim();
    // Codeblock-Zäune von Claude entfernen
    txt = txt.replace(/^```[a-z]*\s*/i, '').replace(/```\s*$/, '');
    var b;
    try { b = JSON.parse(txt); }
    catch (e) { throw new Error('Das ist kein gültiges JSON.\n' + e.message + '\nTipp: Claude bitten „nur das JSON, ohne Text drumherum".'); }
    if (Array.isArray(b)) throw new Error('Bitte nur EINEN Build auf einmal einfügen.');
    if (!b.title) throw new Error('Feld "title" fehlt.');
    if (!b.civ) throw new Error('Feld "civ" (Zivilisation) fehlt.');
    if (!Array.isArray(b.sections) || !b.sections.length) throw new Error('Feld "sections" fehlt oder ist leer.');
    b.sections.forEach(function (s, i) {
      if (!Array.isArray(s.steps)) throw new Error('Abschnitt ' + (i + 1) + ' hat keine "steps".');
      s.steps.forEach(function (st, j) {
        if (!st.text) throw new Error('Abschnitt ' + (i + 1) + ', Schritt ' + (j + 1) + ': "text" fehlt.');
        if (st.res && (!Array.isArray(st.res) || st.res.length !== 3))
          throw new Error('Abschnitt ' + (i + 1) + ', Schritt ' + (j + 1) + ': "res" muss [Essen, Holz, Gold] sein.');
      });
    });
    if (!b.id) b.id = slug(b.civ + '-' + b.title);
    return b;
  }

  var CLAUDE_PROMPT =
    'Gib mir diesen Build Order bitte als JSON für meine Build-Order-App. Nur das JSON, kein Text drumherum. Format:\n' +
    '{\n' +
    '  "civ": "Zivilisation",\n' +
    '  "title": "Kurzer Name",\n' +
    '  "goal": "Ziel in einem Satz",\n' +
    '  "rules": [{"icon":"house","title":"Regel 1","text":"..."}],\n' +
    '  "sections": [\n' +
    '    {"title":"Dunkle Zeit","time":"0:00 – 3:00","icon":"moon","steps":[\n' +
    '      {"label":"Vill 7","time":"","icon":"user","text":"Schafe","res":[7,0,0],"key":false}\n' +
    '    ]}\n' +
    '  ],\n' +
    '  "checks": [{"time":"5:00","text":"~21 Vills"}]\n' +
    '}\n' +
    'res = Verteilung der Vills NACH dem Schritt als [Essen, Holz, Gold]. key=true für die wichtigsten Momente. ' +
    'time im Format "~3:50" nur wo es eine Zeit gibt. ' +
    'Erlaubte Icons: play, user, house, gold, wood, moon, up, shield, target, sprout, gift, hammer, swords, flag, coins, castle, food, clock.';

  // ------------------------------------------------------------------
  //  Bildschirm wach halten
  // ------------------------------------------------------------------
  var wakeLock = null;
  function wantWake(on) {
    if (!('wakeLock' in navigator)) return;
    if (on && settings().wake) {
      if (!wakeLock) navigator.wakeLock.request('screen').then(function (l) {
        wakeLock = l; l.addEventListener('release', function () { wakeLock = null; });
      }).catch(function () {});
    } else if (wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && current.view === 'build') wantWake(true);
  });

  // ------------------------------------------------------------------
  //  Timer (läuft über Zeitstempel → überlebt Bildschirmsperre)
  // ------------------------------------------------------------------
  function timerState(id) { return store.get('timer.' + id, { start: null, acc: 0 }); }
  function timerElapsed(t) { return t.acc + (t.start ? (Date.now() - t.start) / 1000 : 0); }

  // ------------------------------------------------------------------
  //  Ansichten
  // ------------------------------------------------------------------
  var app = document.getElementById('app');
  var current = { view: null, id: null };
  var tick = null;

  function topbar(title, sub, left, right) {
    return '<div class="top"><div class="top-in">' + (left || '') +
      '<h1>' + esc(title) + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</h1>' +
      (right || '') + '</div></div>';
  }
  function backBtn() { return '<button class="icon-btn" data-go="#/" aria-label="Zurück">' + ic('back') + '</button>'; }

  // ---------- Startseite ----------
  function viewHome() {
    var list = allBuilds();
    var byCiv = {};
    list.forEach(function (b) { (byCiv[b.civ] = byCiv[b.civ] || []).push(b); });
    var civs = Object.keys(byCiv).sort(function (a, b) { return a.localeCompare(b, 'de'); });

    var h = topbar('Build Orders', list.length + ' Builds', '',
      '<button class="icon-btn" data-go="#/einstellungen" aria-label="Einstellungen">' + ic('gear') + '</button>' +
      '<button class="icon-btn" data-go="#/neu" aria-label="Build hinzufügen">' + ic('plus') + '</button>');
    h += '<div class="wrap">';
    if (!civs.length) h += '<div class="empty">Noch keine Builds. Tipp oben auf +</div>';
    civs.forEach(function (c) {
      h += '<div class="civ-head">' + esc(c) + '</div>';
      byCiv[c].forEach(function (b) {
        var steps = flatSteps(b), done = store.get('done.' + b.id, {});
        var n = steps.filter(function (s) { return done[s.key]; }).length;
        h += '<button class="build-card" data-go="#/b/' + encodeURIComponent(b.id) + '"><div>' +
          '<div class="t">' + esc(b.title) + (b._fixed ? '' : '<span class="tag">eigener</span>') + '</div>' +
          (b.goal ? '<div class="g">' + esc(b.goal) + '</div>' : '') +
          '</div><div class="p">' + n + '/' + steps.length + '</div></button>';
      });
    });
    h += '<div class="btn-row"><button class="btn primary" data-go="#/neu">' + '+ Build hinzufügen</button></div>';
    h += '</div>';
    app.innerHTML = h;
  }

  // ---------- Build-Ansicht ----------
  function resBlock(r) {
    if (!r) return '';
    var sum = (r[0] || 0) + (r[1] || 0) + (r[2] || 0) || 1;
    return '<div class="res"><div class="chips"><span class="chip f">' + r[0] + '</span><span class="chip w">' + r[1] +
      '</span><span class="chip g">' + r[2] + '</span></div><div class="bar">' +
      '<i style="width:' + (r[0] / sum * 100) + '%;background:var(--food)"></i>' +
      '<i style="width:' + (r[1] / sum * 100) + '%;background:var(--wood)"></i>' +
      '<i style="width:' + (r[2] / sum * 100) + '%;background:var(--gold)"></i></div></div>';
  }

  function viewBuild(id) {
    var b = findBuild(id);
    if (!b) { location.hash = '#/'; return; }
    var right = (b._fixed ? '' : '<button class="icon-btn" data-go="#/edit/' + encodeURIComponent(b.id) + '" aria-label="Bearbeiten">' + ic('edit') + '</button>');
    var h = topbar(b.title, b.civ, backBtn(), right);
    h += '<div class="wrap">';
    if (b.rules && b.rules.length) {
      h += '<div class="rules">' + b.rules.map(function (r) {
        return '<div class="rule"><div class="rt">' + ic(r.icon || 'house') + esc(r.title) + '</div><div class="rx">' + esc(r.text) + '</div></div>';
      }).join('') + '</div>';
    }
    h += '<div class="legend"><span><span class="chip f">E</span>Essen</span><span><span class="chip w">H</span>Holz</span>' +
      '<span><span class="chip g">G</span>Gold</span><span>Zeile antippen = abhaken</span></div>';

    (b.sections || []).forEach(function (s, si) {
      h += '<div class="sec-head">' + ic(s.icon || 'clock') + '<b>' + esc(s.title) + '</b><span>' + esc(s.time || '') + '</span></div>';
      (s.steps || []).forEach(function (st, i) {
        var k = si + '-' + i;
        h += '<button class="step' + (st.key ? ' key' : '') + '" data-step="' + k + '"' +
          (parseTime(st.time) != null ? ' data-t="' + parseTime(st.time) + '"' : '') + '>' +
          '<span class="box">' + ic('check') + '</span>' +
          '<span class="lab">' + esc(st.label || '') + (st.time ? '<small>' + esc(st.time) + '</small>' : '') + '</span>' +
          '<span class="txt">' + ic(st.icon || 'user') + '<span>' + esc(st.text) + '</span></span>' +
          resBlock(st.res) + '</button>';
      });
    });

    if (b.checks && b.checks.length) {
      h += '<div class="checks">' + b.checks.map(function (c) {
        return '<div class="check" data-t="' + (parseTime(c.time) || '') + '"><div class="ct">Check ' + esc(c.time) + '</div><div>' + esc(c.text) + '</div></div>';
      }).join('') + '</div>';
    }
    h += '<div class="btn-row"><button class="btn" id="resetAll">' + 'Alles zurücksetzen</button></div>';
    h += '</div>';

    h += '<div class="dock"><div class="dock-in">' +
      '<div class="prog"><div class="pt" id="pt"></div><div class="pb"><i id="pb"></i></div></div>' +
      '<div class="timer" id="timer"><span class="tv" id="tv">0:00</span>' +
      '<button id="tPlay" aria-label="Start/Pause"></button>' +
      '<button id="tStop" aria-label="Timer zurück">' + ic('stop') + '</button></div>' +
      '<button class="icon-btn" id="resetBtn" aria-label="Zurücksetzen" style="height:42px;width:42px">' + ic('reset') + '</button>' +
      '</div></div>';
    app.innerHTML = h;

    var steps = flatSteps(b);
    var done = store.get('done.' + b.id, {});

    function refresh(scroll) {
      var els = app.querySelectorAll('.step');
      var nextEl = null, n = 0;
      els.forEach(function (el) {
        var d = !!done[el.dataset.step];
        el.classList.toggle('done', d);
        el.classList.remove('next');
        if (d) n++; else if (!nextEl) nextEl = el;
      });
      if (nextEl) nextEl.classList.add('next');
      document.getElementById('pt').textContent = n + ' von ' + steps.length + ' Schritten' + (n === steps.length && n ? ' – fertig 💪' : '');
      document.getElementById('pb').style.width = (steps.length ? n / steps.length * 100 : 0) + '%';
      if (scroll && nextEl && settings().autoscroll) {
        var r = nextEl.getBoundingClientRect();
        if (r.top < 90 || r.bottom > window.innerHeight - 110)
          window.scrollTo({ top: window.scrollY + r.top - window.innerHeight * 0.35, behavior: 'smooth' });
      }
      updateTimer();
    }

    app.querySelectorAll('.step').forEach(function (el) {
      el.addEventListener('click', function () {
        var k = el.dataset.step;
        if (done[k]) delete done[k]; else done[k] = 1;
        store.set('done.' + b.id, done);
        if (navigator.vibrate) navigator.vibrate(12);
        refresh(!!done[k]);
      });
    });
    function resetAll() {
      if (!Object.keys(done).length && !timerElapsed(timerState(b.id))) return;
      if (!confirm('Alle Haken und den Timer zurücksetzen?')) return;
      done = {}; store.set('done.' + b.id, done);
      store.set('timer.' + b.id, { start: null, acc: 0 });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      refresh(false);
    }
    document.getElementById('resetAll').onclick = resetAll;
    document.getElementById('resetBtn').onclick = resetAll;

    // Timer
    function updateTimer() {
      var t = timerState(b.id), sec = timerElapsed(t);
      var tv = document.getElementById('tv'); if (!tv) return;
      tv.textContent = fmt(sec);
      document.getElementById('timer').classList.toggle('run', !!t.start);
      document.getElementById('tPlay').innerHTML = ic(t.start ? 'pause' : 'play');
      var active = sec > 0;
      app.querySelectorAll('.step[data-t]').forEach(function (el) {
        var old = el.querySelector('.due'); if (old) old.remove();
        if (!active || done[el.dataset.step]) return;
        var due = +el.dataset.t;
        if (sec >= due + 45) el.insertAdjacentHTML('beforeend', '<span class="due late">spät</span>');
        else if (sec >= due - 15) el.insertAdjacentHTML('beforeend', '<span class="due">jetzt</span>');
      });
      app.querySelectorAll('.check[data-t]').forEach(function (el) {
        var c = +el.dataset.t;
        el.classList.toggle('hit', active && el.dataset.t !== '' && Math.abs(sec - c) <= 30);
      });
    }
    document.getElementById('tPlay').onclick = function () {
      var t = timerState(b.id);
      if (t.start) { t.acc = timerElapsed(t); t.start = null; }
      else t.start = Date.now();
      store.set('timer.' + b.id, t); updateTimer();
    };
    document.getElementById('tStop').onclick = function () {
      store.set('timer.' + b.id, { start: null, acc: 0 }); updateTimer();
    };
    document.getElementById('tv').onclick = function () {
      var v = prompt('Spielzeit setzen (z. B. 3:45):', fmt(timerElapsed(timerState(b.id))));
      var s = parseTime(v); if (s == null) return;
      var t = timerState(b.id);
      t.acc = s; t.start = t.start ? Date.now() : null;
      store.set('timer.' + b.id, t); updateTimer();
    };
    tick = setInterval(updateTimer, 500);
    wantWake(true);
    refresh(false);
  }

  // ---------- Build hinzufügen / bearbeiten ----------
  function viewEdit(id) {
    var b = id ? findBuild(id) : null;
    var h = topbar(b ? 'Build bearbeiten' : 'Build hinzufügen', b ? b.title : '', backBtn(), '');
    h += '<div class="wrap">';
    h += '<div class="panel"><h3>So geht\'s</h3><div class="hint">1. Unten auf „Vorlage für Claude kopieren" tippen.<br>' +
      '2. Im Chat bei Claude einfügen und den Build dazuschreiben (Text, Screenshot oder Video-Link).<br>' +
      '3. Claudes Antwort (das JSON) hier reinkopieren und speichern.</div>' +
      '<div class="btn-row"><button class="btn" id="copyPrompt">Vorlage für Claude kopieren</button></div></div>';
    h += '<div class="panel"><h3>Build (JSON)</h3><textarea id="json" spellcheck="false" autocapitalize="off" autocomplete="off">' +
      (b ? esc(JSON.stringify(strip(b), null, 2)) : '') + '</textarea><div class="err" id="err"></div>' +
      '<div class="btn-row"><button class="btn primary" id="save">Speichern</button>' +
      (b ? '<button class="btn danger" id="del">Löschen</button>' : '') + '</div></div>';
    h += '</div>';
    app.innerHTML = h;

    document.getElementById('copyPrompt').onclick = function () { copy(CLAUDE_PROMPT); };
    document.getElementById('save').onclick = function () {
      var err = document.getElementById('err');
      try {
        var nb = parseBuildText(document.getElementById('json').value);
        var own = customBuilds().filter(function (x) { return x.id !== nb.id && (!b || x.id !== b.id); });
        own.push(nb); store.set('custom', own);
        toast('Gespeichert ✔');
        location.hash = '#/b/' + encodeURIComponent(nb.id);
      } catch (e) { err.textContent = e.message; }
    };
    if (b) document.getElementById('del').onclick = function () {
      if (!confirm('„' + b.title + '" wirklich löschen?')) return;
      store.set('custom', customBuilds().filter(function (x) { return x.id !== b.id; }));
      store.del('done.' + b.id); store.del('timer.' + b.id);
      toast('Gelöscht'); location.hash = '#/';
    };
  }
  function strip(b) { var o = Object.assign({}, b); delete o._fixed; return o; }
  function copy(text) {
    var ok = function () { toast('Kopiert ✔'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, fallback);
    else fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta);
      ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Kopieren ging nicht'); }
      ta.remove();
    }
  }

  // ---------- Einstellungen + Sicherung ----------
  function viewSettings() {
    var s = settings();
    var h = topbar('Einstellungen', '', backBtn(), '');
    h += '<div class="wrap">';
    h += '<div class="panel"><h3>Beim Spielen</h3>' +
      '<label class="switch">Nach dem Abhaken zum nächsten Schritt scrollen<input type="checkbox" id="sAuto"' + (s.autoscroll ? ' checked' : '') + '></label>' +
      '<label class="switch">Bildschirm anlassen, solange ein Build offen ist<input type="checkbox" id="sWake"' + (s.wake ? ' checked' : '') + '></label></div>';
    h += '<div class="panel"><h3>Sicherung der eigenen Builds</h3><div class="hint">Eigene Builds liegen nur auf diesem Handy. ' +
      'Ab und zu sichern, damit beim Browser-Aufräumen nichts verloren geht.</div>' +
      '<div class="btn-row"><button class="btn" id="exp">Sicherung kopieren</button><button class="btn" id="imp">Sicherung einfügen</button></div>' +
      '<textarea id="bk" style="min-height:120px;margin-top:10px" placeholder="Hier Sicherung einfügen…" hidden></textarea>' +
      '<div class="err" id="err"></div></div>';
    h += '</div>';
    app.innerHTML = h;

    document.getElementById('sAuto').onchange = function (e) { s.autoscroll = e.target.checked; store.set('settings', s); };
    document.getElementById('sWake').onchange = function (e) { s.wake = e.target.checked; store.set('settings', s); };
    document.getElementById('exp').onclick = function () {
      var own = customBuilds();
      if (!own.length) { toast('Keine eigenen Builds'); return; }
      copy(JSON.stringify({ app: 'build-orders', builds: own }));
    };
    document.getElementById('imp').onclick = function () {
      var bk = document.getElementById('bk'), err = document.getElementById('err');
      if (bk.hidden) { bk.hidden = false; bk.focus(); return; }
      try {
        var data = JSON.parse(bk.value.trim());
        if (!data || !Array.isArray(data.builds)) throw new Error('Das ist keine Sicherung aus dieser App.');
        var own = customBuilds(), n = 0;
        data.builds.forEach(function (nb) {
          own = own.filter(function (x) { return x.id !== nb.id; }); own.push(nb); n++;
        });
        store.set('custom', own); toast(n + ' Builds übernommen ✔'); bk.value = ''; bk.hidden = true; err.textContent = '';
      } catch (e) { err.textContent = e.message; }
    };
  }

  // ------------------------------------------------------------------
  //  Navigation
  // ------------------------------------------------------------------
  function route() {
    clearInterval(tick); tick = null;
    var h = location.hash || '#/';
    var m;
    if ((m = h.match(/^#\/b\/(.+)$/))) { current = { view: 'build', id: decodeURIComponent(m[1]) }; viewBuild(current.id); }
    else {
      wantWake(false);
      if (h === '#/neu') { current = { view: 'edit' }; viewEdit(null); }
      else if ((m = h.match(/^#\/edit\/(.+)$/))) { current = { view: 'edit' }; viewEdit(decodeURIComponent(m[1])); }
      else if (h === '#/einstellungen') { current = { view: 'settings' }; viewSettings(); }
      else { current = { view: 'home' }; viewHome(); }
    }
    window.scrollTo(0, 0);
  }
  app.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); location.hash = g.getAttribute('data-go'); }
  });
  window.addEventListener('hashchange', route);
  route();
})();
