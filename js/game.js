// Spieldaten (Zivilisationen, Gebäude, Einheiten, Technologien) + Build-Logik + Text-/Sprach-Erkennung
(function () {
  'use strict';
  var ICON_BASE = 'https://data.aoe4world.com/images/';
  var RES = ['food', 'wood', 'gold', 'stone'];
  var RES_DE = { food: 'Nahrung', wood: 'Holz', gold: 'Gold', stone: 'Stein' };
  var WHO_DE = { food: 'Nahrung', wood: 'Holz', gold: 'Gold', stone: 'Stein', build: 'Bauen' };
  var AGE_DE = { 1: 'Dunkle Zeit', 2: 'Feudalzeit', 3: 'Ritterzeit', 4: 'Imperialzeit' };
  var TYPE_DE = { vills: 'Vills', build: 'Bauen', train: 'Ausbilden', tech: 'Forschen', age: 'Aufstieg', text: 'Info', section: 'Abschnitt' };

  var civs = null, civCache = {};

  function getJSON(u) {
    return fetch(u).then(function (r) { if (!r.ok) throw new Error('Spieldaten nicht geladen'); return r.json(); });
  }
  function loadCivs() {
    if (civs) return Promise.resolve(civs);
    return getJSON('data/civs.json').then(function (c) { civs = c; return c; });
  }
  function loadCiv(slug) {
    if (civCache[slug]) return Promise.resolve(civCache[slug]);
    return getJSON('data/' + slug + '.json').then(function (d) {
      d.byId = {};
      d.items.forEach(function (x) { d.byId[x.id] = x; });
      civCache[slug] = d; return d;
    });
  }
  function civName(slug) {
    if (!civs) return slug;
    for (var i = 0; i < civs.length; i++) if (civs[i].slug === slug) return civs[i].name;
    return slug;
  }
  function icon(item) { return item && item.i ? ICON_BASE + item.i : ''; }

  // ---------- Text eines Schritts ----------
  function itemName(civ, id) {
    var it = civ && civ.byId[id];
    return it ? it.n : (id || '');
  }
  function mainText(s, civ) {
    var n = s.count || 1;
    switch (s.type) {
      case 'vills':
        var dest = WHO_DE[s.to] || s.to || '?';
        if (s.from) return n + (n === 1 ? ' Vill ' : ' Vills ') + (WHO_DE[s.from] || s.from) + ' → ' + dest;
        if (s.item) return (n === 1 ? 'Baut ' : n + ' bauen ') + itemName(civ, s.item) + ' → ' + dest;
        return dest;
      case 'build': return (n > 1 ? n + '× ' : '') + itemName(civ, s.item) + ' bauen';
      case 'train': return (n > 1 ? n + '× ' : '') + itemName(civ, s.item);
      case 'tech': return itemName(civ, s.item) + ' erforschen';
      case 'age': return 'Aufstieg' + (s.item ? ': ' + itemName(civ, s.item) : '');
      default: return s.text || '';
    }
  }
  function noteText(s) { return (s.type === 'text' || s.type === 'section') ? '' : (s.text || ''); }

  // ---------- Build durchrechnen: Vill-Zahlen, Verteilung, Ideal-Zeiten ----------
  function compute(build, civ) {
    var d = build.data || build;
    var dist = (d.start || [6, 0, 0, 0]).slice();
    while (dist.length < 4) dist.push(0);
    var total = dist[0] + dist[1] + dist[2] + dist[3];
    var startTotal = total;
    var villTime = (civ && civ.byId.villager && civ.byId.villager.tm) || 20;
    var usesStone = dist[3] > 0;
    var out = [], age = 1, idx = 0;
    (d.steps || []).forEach(function (s, i) {
      var r = { i: i, step: s, section: s.type === 'section' };
      if (s.type === 'vills') {
        var n = s.count || 1, to = RES.indexOf(s.to);
        if (s.from) {
          var f = RES.indexOf(s.from);
          if (f >= 0) dist[f] = Math.max(0, dist[f] - n);
          if (to >= 0) dist[to] += n;
          r.label = 'Umsetzen';
        } else {
          var a = total + 1; total += n;
          if (to >= 0) dist[to] += n;
          r.label = n === 1 ? 'Vill ' + a : 'Vill ' + a + '–' + total;
          r.villTo = total;
          // Ideal: DZ produziert ohne Pause ab 0:00
          r.ideal = (total - startTotal) * villTime;
        }
        if (s.to === 'stone') usesStone = true;
      }
      if (s.type === 'age') { age++; }
      r.age = age;
      r.dist = dist.slice();
      r.total = total;
      r.main = mainText(s, civ);
      r.note = noteText(s);
      if (!r.label) r.label = s.type === 'text' ? '' : TYPE_DE[s.type];
      r.t = (typeof s.t === 'number') ? s.t : null;
      r.target = r.t != null ? r.t : (r.ideal != null ? r.ideal : null);
      r.item = civ && s.item ? civ.byId[s.item] : null;
      if (!r.section) r.n = idx++;
      out.push(r);
    });
    return { rows: out, usesStone: usesStone, count: idx };
  }

  function speechText(r) {
    var s = r.step;
    if (s.type === 'vills' && !s.from) {
      var n = s.count || 1;
      return (n === 1 ? 'Ein Vill' : n + ' Vills') + (s.item ? ', baut ' + (r.item ? r.item.n : '') + ', dann' : '') + ' auf ' + (WHO_DE[s.to] || '');
    }
    var t = r.main;
    if (s.type === 'text') return t;
    return t.replace('→', 'auf');
  }

  // ---------- Zeit ----------
  function parseTime(v) {
    if (v == null || v === '') return null;
    var m = String(v).match(/(\d+)\s*:\s*(\d{1,2})/);
    if (m) return (+m[1]) * 60 + (+m[2]);
    m = String(v).match(/^\s*(\d+)\s*$/);
    if (m) return +m[1];
    return null;
  }
  function fmt(sec) {
    if (sec == null) return '';
    var neg = sec < 0; sec = Math.abs(Math.round(sec));
    return (neg ? '-' : '') + Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2);
  }

  // ---------- Schnelleingabe / Sprache → Schritte ----------
  var NUM = { ein: 1, eins: 1, eine: 1, einen: 1, einem: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, 'fünf': 5, sechs: 6, sieben: 7,
    acht: 8, neun: 9, zehn: 10, elf: 11, zwoelf: 12, 'zwölf': 12, zwanzig: 20, dreissig: 30, 'dreißig': 30, vierzig: 40, fuenfzig: 50, 'fünfzig': 50 };
  var RES_WORDS = [
    [/\b(holz|baeume|bäume|wald)\b/, 'wood'],
    [/\b(essen|nahrung|food|beeren|schafe?n?|farmen?|felder|feld|hirsche?n?|jagd|fisch|fischen|wildschwein)\b/, 'food'],
    [/\bgold\b/, 'gold'],
    [/\b(stein|steine)\b/, 'stone']
  ];
  var ALIASES = {
    house: ['haus', 'haeuser', 'häuser', 'house'],
    'lumber-camp': ['holzlager', 'holzfaellerlager', 'lumber camp'],
    'mining-camp': ['goldlager', 'steinlager', 'minenlager', 'mining camp', 'bergarbeiterlager'],
    mill: ['muehle', 'mühle', 'mill'],
    'archery-range': ['schiessanlage', 'schießanlage', 'schiessstand', 'schießstand', 'schiessstaende', 'schießstände', 'range', 'archery'],
    barracks: ['kaserne', 'barracks'],
    stable: ['stall', 'stable'],
    blacksmith: ['schmiede', 'blacksmith'],
    market: ['markt', 'marktplatz', 'market'],
    'siege-workshop': ['belagerungswerkstatt', 'werkstatt'],
    farm: ['feld bauen', 'farm bauen', 'farmen bauen', 'felder bauen'],
    'town-center': ['dorfzentrum', 'dz bauen', 'town center', 'zweites dz', '2. dz'],
    villager: ['dorfbewohner'],
    archer: ['bogenschuetze', 'bogenschütze', 'archer'],
    spearman: ['speer', 'speerkaempfer', 'speerkämpfer', 'spearman'],
    horseman: ['reiter', 'horseman'],
    'battering-ram': ['ramme', 'rammen', 'rammbock', 'ram'],
    scout: ['spaeher', 'späher', 'scout'],
    wheelbarrow: ['schubkarre', 'wheelbarrow'],
    'double-broadax': ['holz upgrade', 'holzupgrade', 'breitaxt']
  };
  function norm(s) {
    return String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9: ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function numFrom(s) {
    var m = s.match(/\b(\d+)\b/);
    if (m) return +m[1];
    var w = s.split(' ');
    for (var i = 0; i < w.length; i++) if (NUM[w[i]] != null) return NUM[w[i]];
    return null;
  }
  function wordNum(w) { return /^\d+$/.test(w) ? +w : (NUM[w] != null ? NUM[w] : null); }

  function findTime(s) {
    var m;
    if ((m = s.match(/\b(\d{1,2}):(\d{2})\b/))) return { t: (+m[1]) * 60 + (+m[2]), rest: s.replace(m[0], ' ') };
    // "minute 1 30", "1 minute 30", "bei 1 minute und 30 sekunden"
    if ((m = s.match(/\b(?:bei |nach |ab |um )?(?:minute (\w+)|(\w+) minuten?)\b/))) {
      var mi = wordNum(m[1] || m[2]);
      if (mi != null) {
        var after = s.slice(m.index + m[0].length), se = 0, used = '';
        var m2 = after.match(/^ (?:und )?(\d{1,2})(?: sekunden?| sek)?\b/) || after.match(/^ (?:und )?(\w+) (?:sekunden?|sek)\b/);
        if (m2 && wordNum(m2[1]) != null && wordNum(m2[1]) < 60) { se = wordNum(m2[1]); used = m2[0]; }
        return { t: mi * 60 + se, rest: s.slice(0, m.index) + ' ' + after.slice(used.length) };
      }
    }
    if ((m = s.match(/\b(?:bei |nach |ab |um )?(\w+) (?:sekunden?|sek)\b/))) {
      var sv = wordNum(m[1]);
      if (sv != null) return { t: sv, rest: s.replace(m[0], ' ') };
    }
    return { t: null, rest: s };
  }

  function buildIndex(civ) {
    if (civ._idx) return civ._idx;
    var idx = [];
    civ.items.forEach(function (it) {
      var names = [norm(it.n), norm(it.e)];
      // Namen ohne Klammerzusatz (z. B. Flügel)
      names.push(norm(it.n.replace(/\(.*\)/, '')));
      (ALIASES[it.id] || []).forEach(function (a) { names.push(norm(a)); });
      names.forEach(function (n) { if (n && n.length >= 3) idx.push({ name: n, item: it }); });
    });
    idx.sort(function (a, b) { return b.name.length - a.name.length; });
    civ._idx = idx;
    return idx;
  }
  function findItem(s, civ) {
    var idx = buildIndex(civ), padded = ' ' + s + ' ';
    for (var i = 0; i < idx.length; i++) {
      var n = idx[i].name;
      if (padded.indexOf(' ' + n) >= 0) return idx[i].item;
    }
    return null;
  }

  function parseLine(line, civ, lastT) {
    var raw = line.trim();
    if (!raw) return null;
    var s = norm(raw);
    var tm = findTime(s);
    s = tm.rest.replace(/\s+/g, ' ').trim();
    var step = { t: tm.t };
    var hasVill = /\b(vills?|villager|dorfbewohner|bauern?|arbeiter|leute|sammler)\b/.test(s);
    var res = [];
    RES_WORDS.forEach(function (rw) {
      var m = s.match(rw[0]);
      if (m) res.push({ r: rw[1], at: m.index });
    });
    res.sort(function (a, b) { return a.at - b.at; });
    var item = civ ? findItem(s, civ) : null;
    var count = numFrom(s.replace(/\b\d+:\d+\b/g, ''));

    if (/\b(aufstieg|aufsteigen|zeitalter|feudal|ritterzeit|imperial)\b/.test(s) && (!item || item.t !== 'u')) {
      step.type = 'age';
      if (item && (item.lm || item.t === 't')) step.item = item.id;
    } else if (hasVill && res.length) {
      step.type = 'vills';
      step.count = count || 1;
      if (/\b(von|vom)\b/.test(s) && res.length >= 2) { step.from = res[0].r; step.to = res[1].r; }
      else step.to = res[res.length - 1].r;
      if (item && item.t === 'b') step.item = item.id;
    } else if (item) {
      step.type = item.t === 'b' ? 'build' : item.t === 'u' ? 'train' : 'tech';
      step.item = item.id;
      if (count && count > 1 && step.type !== 'tech') step.count = count;
    } else if (!hasVill && res.length && count) {
      // "3 auf Holz"
      step.type = 'vills'; step.count = count; step.to = res[res.length - 1].r;
    } else {
      step.type = 'text';
      step.text = raw.replace(/^\s*\d{1,2}:\d{2}\s*/, '');
    }
    if (step.t == null) delete step.t;
    return step;
  }

  function parseText(text, civ) {
    var parts = String(text).split(/\n|;|\.\s+|,?\s+(?:dann|danach|und dann|anschliessend|anschließend)\s+/i);
    var out = [];
    parts.forEach(function (p) { var st = parseLine(p, civ); if (st) out.push(st); });
    return out;
  }

  window.GAME = {
    RES: RES, RES_DE: RES_DE, AGE_DE: AGE_DE, TYPE_DE: TYPE_DE,
    loadCivs: loadCivs, loadCiv: loadCiv, civName: civName, icon: icon,
    compute: compute, mainText: mainText, speechText: speechText,
    parseTime: parseTime, fmt: fmt, parseText: parseText, norm: norm
  };
})();
