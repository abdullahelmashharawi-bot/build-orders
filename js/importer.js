// Import von Build Orders aus AoE4 Guides / RTS Overlay / AoE4_Overlay (JSON) ins eigene Format v2
(function () {
  'use strict';
  var G = window.GAME;
  var RES = ['food', 'wood', 'gold', 'stone'];

  // Kürzel, die AoE4 Guides / Overlays für Zivilisationen benutzen
  var CIV_ALIAS = {
    abb: 'abbasid', ayy: 'ayyubids', byz: 'byzantines', chi: 'chinese', del: 'delhi', eng: 'english', fre: 'french',
    gol: 'goldenhorde', hol: 'lancaster', lan: 'lancaster', hre: 'hre', jap: 'japanese', jda: 'jeannedarc', jin: 'jindynasty',
    mac: 'macedonian', mal: 'malians', mon: 'mongols', dra: 'orderofthedragon', ood: 'orderofthedragon', ott: 'ottomans',
    rus: 'rus', sco: 'scots', sen: 'sengoku', kte: 'templar', tem: 'templar', tug: 'tughlaq', vik: 'vikings', zxl: 'zhuxi'
  };
  // Bilder, die keine Gebäude/Einheiten sind
  var WORDS = {
    food: 'Essen', wood: 'Holz', gold: 'Gold', stone: 'Stein', sheep: 'Schafe', deer: 'Hirsche', boar: 'Eber',
    berry: 'Beeren', berries: 'Beeren', berrybush: 'Beeren', bush: 'Beeren', fish: 'Fisch', shorefish: 'Uferfische',
    hunt: 'Jagd', relic: 'Reliquie', relics: 'Reliquie', olive: 'Oliven', time: 'Zeit', population: 'Bevölkerung',
    house: 'Haus', villager: 'Vill', villagers: 'Vills', worker: 'Vill', repair: 'Reparieren', rally: 'Sammelpunkt',
    'age-1': 'Dunkle Zeit', 'age-2': 'Feudalzeit', 'age-3': 'Ritterzeit', 'age-4': 'Imperialzeit',
    'dark-age': 'Dunkle Zeit', 'feudal-age': 'Feudalzeit', 'castle-age': 'Ritterzeit', 'imperial-age': 'Imperialzeit'
  };

  function slug(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/\.(png|webp|jpg|svg)$/, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function baseKey(path) {
    var b = String(path).split('/').pop();
    return slug(b);
  }
  function variants(k) {
    var out = [k];
    var a = k.replace(/-\d+$/, ''); if (a !== k) out.push(a);                // spearman-1 → spearman
    var b = a.replace(/^(resource|unit|building|technology|tech|landmark)-/, ''); if (b !== a) out.push(b);
    var c = b.replace(/-(icon|age-\d)$/, ''); if (c !== b) out.push(c);
    if (/s$/.test(c)) out.push(c.replace(/s$/, ''));
    return out;
  }

  function findCiv(raw, civs) {
    var list = Array.isArray(raw) ? raw : [raw];
    for (var i = 0; i < list.length; i++) {
      var k = slug(list[i]);
      if (!k) continue;
      if (CIV_ALIAS[k]) return CIV_ALIAS[k];
      for (var j = 0; j < civs.length; j++) {
        var c = civs[j];
        if (k === slug(c.en) || k === c.slug || k === slug(c.id) || k === slug(c.name)) return c.slug;
      }
      for (j = 0; j < civs.length; j++) {
        var e = slug(civs[j].en);
        if (e.indexOf(k) >= 0 || k.indexOf(e) >= 0) return civs[j].slug;
      }
    }
    return null;
  }

  function itemIndex(civ) {
    if (civ._imp) return civ._imp;
    var idx = {};
    civ.items.forEach(function (x) {
      [x.id, x.i ? baseKey(x.i) : '', x.i ? baseKey(x.i).replace(/-\d+$/, '') : '', slug(x.e)].forEach(function (k) {
        if (k && !idx[k]) idx[k] = x;
      });
    });
    civ._imp = idx;
    return idx;
  }
  function lookup(path, civ) {
    var idx = itemIndex(civ), v = variants(baseKey(path));
    for (var i = 0; i < v.length; i++) {
      if (/^(resource-)?(food|wood|gold|stone)$/.test(v[i]) || WORDS[v[i]] && !idx[v[i]]) return { word: WORDS[v[i].replace(/^resource-/, '')] || WORDS[v[i]] };
      if (idx[v[i]]) return { item: idx[v[i]] };
    }
    var m = baseKey(path).match(/age-?([1-4])|(dark|feudal|castle|imperial)-age/);
    if (m) return { word: WORDS['age-' + (m[1] || { dark: 1, feudal: 2, castle: 3, imperial: 4 }[m[2]])], age: true };
    return { word: v[v.length - 1].replace(/-/g, ' ') };
  }

  var SKIP_EN = { villager: 1, keep: 1 };
  function englishNames(civ) {
    if (civ._en) return civ._en;
    var seen = {};
    civ._en = civ.items.filter(function (x) {
      var k = String(x.e || '').toLowerCase();
      if (!k || k.length < 4 || SKIP_EN[x.id] || seen[k]) return false;
      seen[k] = 1; return true;
    }).sort(function (a, b) { return b.e.length - a.e.length; }).map(function (x) {
      var esc = x.e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
      var plural = /(s|x|ch|sh)$/i.test(x.e) ? '(?:es)?' : '(?:s|es)?';
      return { item: x, re: new RegExp('\\b' + esc + plural + '\\b', 'gi') };
    });
    return civ._en;
  }

  // Notiz-Zeile: @bild@ → deutscher Name, gefundene Objekte merken
  function convertNote(note, civ) {
    var found = [], ageIcon = false, names = [];
    var tokText = String(note).replace(/@([^@]+)@/g, function (_, p) {
      var r = lookup(p, civ), name;
      if (r.age) ageIcon = true;
      if (r.item) { found.push(r.item); name = r.item.n; } else name = r.word || '';
      names.push(name);
      return ' ⟦' + (names.length - 1) + '⟧ ';
    }).replace(/\s{2,}/g, ' ').trim();
    // englische Namen von Gebäuden/Einheiten/Techs im Fließtext → deutscher Name
    englishNames(civ).forEach(function (en) {
      tokText = tokText.replace(en.re, function () { names.push(en.item.n); return '⟦' + (names.length - 1) + '⟧'; });
    });
    function fill(s) { return s.replace(/⟦(\d+)⟧/g, function (_, i) { return names[+i]; }); }
    var de = window.TRANSLATE ? window.TRANSLATE.en2de(tokText) : tokText;
    var text = fill(de).replace(/\s+([.,;:!?])/g, '$1').replace(/\s{2,}/g, ' ').trim();
    var en = fill(tokText).replace(/\s+([.,;:!?])/g, '$1').replace(/\s{2,}/g, ' ').trim();
    return { text: text, en: en, items: found, ageIcon: ageIcon, raw: String(note) };
  }

  function num(v) {
    if (v === '' || v == null) return null;
    var n = +v;
    return isFinite(n) && n >= 0 ? n : null;
  }
  function resOf(st) {
    var r = st.resources || st;
    return { food: num(r.food), wood: num(r.wood), gold: num(r.gold), stone: num(r.stone), build: num(r.builder) };
  }

  // Schritt aus einer Notiz: „Build X“ → Bauen, „Train 2 X“ → Ausbilden, „Research X“ → Forschen, „Age up“ → Aufstieg
  function stepFromNote(c) {
    var first = c.items[0];
    var lm = c.items.filter(function (x) { return x.lm; })[0];
    if (/\b(age up|aging up|age-up|advance to|click up|go up)\b/i.test(c.raw) || (c.ageIcon && /\bup\b/i.test(c.raw))) {
      return { type: 'age', item: lm ? lm.id : undefined, text: c.text };
    }
    if (first) {
      var lead = c.raw.replace(/@[^@]+@/g, '@').trim();
      var m = lead.match(/^(build|place|make|construct|train|queue|produce|make|research|get|click)\s+(\d+)?\s*x?\s*@/i);
      if (m) {
        var verb = m[1].toLowerCase(), n = m[2] ? +m[2] : 1;
        var t = first.t === 'b' ? 'build' : first.t === 'u' ? 'train' : 'tech';
        if (/research|get|click/.test(verb) && first.t !== 't') t = first.t === 'u' ? 'train' : 'build';
        if (first.lm) return { type: 'age', item: first.id, text: c.text };
        var s = { type: t, item: first.id, text: c.text };
        if (n > 1 && t !== 'tech') s.count = n;
        return s;
      }
    }
    return { type: 'text', text: c.text };
  }

  // Vill-Verteilung von prev → cur in Schritte zerlegen
  function villSteps(prev, cur, newV) {
    var inc = {}, dec = {}, out = [];
    RES.concat('build').forEach(function (k) {
      var d = cur[k] - prev[k];
      if (d > 0) inc[k] = d; else if (d < 0) dec[k] = -d;
    });
    // neue Vills zuerst auf Ressourcen, dann auf Bauen
    RES.concat('build').forEach(function (k) {
      if (newV <= 0 || !inc[k]) return;
      var n = Math.min(newV, inc[k]);
      out.push({ type: 'vills', count: n, to: k === 'build' ? 'build' : k });
      inc[k] -= n; newV -= n;
    });
    // Rest: umsetzen
    var srcs = Object.keys(dec);
    Object.keys(inc).forEach(function (k) {
      while (inc[k] > 0 && srcs.length) {
        var f = srcs[0], n = Math.min(inc[k], dec[f]);
        out.push({ type: 'vills', count: n, from: f, to: k });
        inc[k] -= n; dec[f] -= n;
        if (!dec[f]) srcs.shift();
      }
    });
    // Vills, die laut Guide von einer Ressource weggehen, aber nirgends auftauchen → „Bauen“ (Bauarbeiter/unbekannt)
    var left = 0;
    RES.forEach(function (k) {
      if (dec[k] > 0) { out.push({ type: 'vills', count: dec[k], from: k, to: 'build' }); left += dec[k]; }
    });
    out.left = left;
    return out;
  }

  function parseInput(text) {
    var s = String(text || '').trim();
    if (!s) throw new Error('Nichts eingefügt.');
    if (/^https?:\/\//i.test(s)) throw new Error('Das ist ein Link. Bitte auf AoE4 Guides das Kopier-Symbol (zwei Kästchen) neben „Open in RTS Overlay“ drücken und den kopierten Text einfügen.');
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0 || b < a) throw new Error('Das sieht nicht nach einer Build Order aus. Bitte den Text vom Kopier-Symbol bei AoE4 Guides einfügen.');
    var j;
    try { j = JSON.parse(s.slice(a, b + 1)); } catch (e) { throw new Error('Text unvollständig – bitte nochmal komplett kopieren.'); }
    if (!j || !Array.isArray(j.build_order) || !j.build_order.length) throw new Error('Keine Schritte gefunden („build_order“ fehlt).');
    return j;
  }

  // j: Overlay-JSON, civ: geladene Civ-Daten → { title, goal, data }
  function convert(j, civ) {
    var steps = [], bo = j.build_order;
    var r0 = resOf(bo[0]);
    var start = RES.map(function (k) { return r0[k] || 0; });
    var startSum = start[0] + start[1] + start[2] + start[3];
    var vc0 = num(bo[0].villager_count);
    // Bauarbeiter am Start zählen wir zu Essen (gehen danach meist auf Schafe)
    if (r0.build) start[0] += r0.build;
    if (startSum + (r0.build || 0) === 0) start = [vc0 || 6, 0, 0, 0];
    var prev = { food: start[0], wood: start[1], gold: start[2], stone: start[3], build: 0 };
    var prevVc = start[0] + start[1] + start[2] + start[3];
    var age = 1, ageStepSinceSection = false;
    bo.forEach(function (st, i) {
      var a = num(st.age);
      if (a && a > age && a <= 4) {
        if (!ageStepSinceSection) steps.push({ type: 'age', text: 'Aufstieg in die ' + G.AGE_DE[a] });
        steps.push({ type: 'section', text: G.AGE_DE[a] });
        age = a; ageStepSinceSection = false;
      } else if (i === 0) {
        steps.push({ type: 'section', text: G.AGE_DE[1] });
      }
      var t = G.parseTime(st.time);
      var notes = (Array.isArray(st.notes) ? st.notes : st.notes ? [st.notes] : []).map(function (n) { return convertNote(n, civ); })
        .filter(function (c) { return c.text; });
      notes.forEach(function (c, k) {
        var s = stepFromNote(c);
        if (s.type === 'age') ageStepSinceSection = true;
        if (k === 0 && t != null) s.t = t;
        if (s.item === undefined) delete s.item;
        if (c.en && c.en !== c.text) s.en = c.en;
        steps.push(s);
      });
      if (!notes.length && t != null) steps.push({ type: 'text', t: t, text: 'Weiter so' });
      if (i === 0) return; // Startverteilung steckt schon in „start“
      var r = resOf(st), cur = {};
      RES.concat('build').forEach(function (k) { cur[k] = r[k] != null ? r[k] : (k === 'build' ? 0 : prev[k]); });
      var vc = num(st.villager_count), sumPrev = 0, sumCur = 0;
      RES.concat('build').forEach(function (k) { sumPrev += prev[k]; sumCur += cur[k]; });
      if (vc != null && vc < prevVc) vc = null; // Angabe passt nicht (z. B. Bevölkerung statt Vills) → ignorieren
      var newV = vc != null ? vc - prevVc : sumCur - sumPrev;
      if (newV < 0) newV = 0;
      var vs = villSteps(prev, cur, newV);
      vs.forEach(function (v) { steps.push(v); });
      cur.build += vs.left || 0;
      prev = cur;
      prevVc = vc != null ? vc : prevVc + newV;
    });
    var desc = String(j.description || '').replace(/\s+/g, ' ').trim();
    return {
      title: String(j.name || 'Importierter Build').slice(0, 80),
      goal: desc.length > 140 ? desc.slice(0, 137) + '…' : desc,
      data: {
        v: 2, start: start, rules: [], checks: [], steps: steps,
        meta: { source: j.source || '', by: j.author || '', import: 'overlay' }
      }
    };
  }

  window.IMPORTER = { parseInput: parseInput, findCiv: findCiv, convert: convert, _lookup: lookup };
})();
