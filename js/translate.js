// Kleines AoE4-Spielwörterbuch: übersetzt typische englische Build-Order-Notizen ins Deutsche (ohne KI, offline).
// Platzhalter ⟦0⟧, ⟦1⟧ … stehen für Icons (Gebäude, Einheiten, Ressourcen) und bleiben unangetastet.
(function () {
  'use strict';
  var T = '(?:⟦\\d+⟧)';
  var RESW = '(?:food|wood|gold|stone|sheep|deer|boar|berries|berry|fish|farms?|' + T + ')';

  // Verben am Satzanfang → deutsche Infinitiv-Form am Satzende
  var VERBS = {
    build: 'bauen', construct: 'bauen', place: 'platzieren', train: 'ausbilden', queue: 'in Auftrag geben', produce: 'produzieren',
    make: 'bauen', research: 'erforschen', get: 'holen', gather: 'sammeln', collect: 'sammeln', destroy: 'zerstören', kill: 'töten',
    protect: 'schützen', defend: 'verteidigen', secure: 'sichern', retreat: 'zurückziehen', heal: 'heilen', restore: 'wiederherstellen',
    establish: 'errichten', group: 'gruppieren', set: 'setzen', start: 'starten', use: 'nutzen', attack: 'angreifen', raid: 'raiden',
    harass: 'stören', preserve: 'schonen', scout: 'aufklären', find: 'suchen', look: 'suchen', wall: 'abmauern', save: 'sparen', leave: 'lassen',
    keep: 'behalten', send: 'schicken', move: 'setzen', put: 'setzen', shift: 'setzen', transfer: 'setzen', switch: 'umstellen',
    upgrade: 'verbessern', delete: 'löschen', capture: 'erobern', claim: 'einnehmen', pick: 'aufsammeln', hunt: 'jagen',
    push: 'pushen', expand: 'expandieren', farm: 'farmen', boom: 'boomen', mass: 'massenhaft bauen', spam: 'massenhaft bauen',
    continue: 'weitermachen mit', prepare: 'vorbereiten', unlock: 'freischalten', complete: 'abschließen', finish: 'fertigstellen',
    avoid: 'vermeiden', watch: 'beobachten', check: 'prüfen', lure: 'locken', bring: 'bringen', escort: 'begleiten', deliver: 'abgeben',
    drop: 'abgeben', repair: 'reparieren', garrison: 'besetzen', ungarrison: 'räumen', fill: 'auffüllen', replace: 'ersetzen',
    swap: 'tauschen', convert: 'bekehren', sell: 'verkaufen', buy: 'kaufen', trade: 'handeln', add: 'dazu', aim: 'anpeilen'
  };
  var GERUND = {
    training: 'Vills bauen', harassing: 'stören', raiding: 'raiden', producing: 'produzieren', scouting: 'aufklären',
    making: 'bauen', building: 'bauen', booming: 'boomen', pushing: 'pushen', attacking: 'angreifen', farming: 'farmen',
    adding: 'dazubauen', queuing: 'in Auftrag geben', queueing: 'in Auftrag geben', walling: 'abmauern'
  };
  var WORDS = {
    // Füllwörter
    the: '', a: '', an: '', some: '', your: '', you: '', 'it\'s': '', its: '',
    and: 'und', or: 'oder', with: 'mit', without: 'ohne', for: 'für', on: 'auf', at: 'bei', in: 'in', into: 'in', from: 'von', of: 'von',
    by: 'bis', to: 'zu', until: 'bis', till: 'bis', then: 'dann', first: 'zuerst', after: 'nach', afterwards: 'danach', before: 'vor',
    while: 'während', when: 'wenn', once: 'sobald', if: 'wenn', as: 'als', but: 'aber', so: 'damit', also: 'auch', only: 'nur',
    just: 'nur', still: 'noch', again: 'wieder', now: 'jetzt', immediately: 'sofort', asap: 'so früh wie möglich', soon: 'bald',
    always: 'immer', never: 'nie', constantly: 'dauerhaft', constant: 'dauerhaft', continuous: 'durchgehend', nonstop: 'nonstop',
    all: 'alle', every: 'jede', each: 'jede', both: 'beide', more: 'mehr', less: 'weniger', most: 'meiste', other: 'andere',
    another: 'noch ein', new: 'neue', next: 'nächste', second: 'zweite', third: 'dritte', fourth: 'vierte', last: 'letzte',
    extra: 'extra', additional: 'weitere', spare: 'übrige', remaining: 'restliche', rest: 'Rest', idle: 'untätige', free: 'gratis',
    cheap: 'günstig', fast: 'schnell', quickly: 'schnell', quick: 'schnell', early: 'früh', late: 'spät', safe: 'sicher', safely: 'sicher',
    around: 'ca.', about: 'ca.', approx: 'ca.', approximately: 'ca.', roughly: 'ca.', 'in-game': 'Spielzeit', ingame: 'Spielzeit',
    near: 'nahe', close: 'nahe', next_to: 'neben', behind: 'hinter', inside: 'in', outside: 'außerhalb', under: 'unter', over: 'über',
    vs: 'gegen', 'vs.': 'gegen', versus: 'gegen', against: 'gegen', is: 'ist', are: 'sind', be: 'sein', has: 'hat', have: 'haben',
    will: 'wird', can: 'kann', should: 'sollte', need: 'brauchst', needs: 'braucht', needed: 'nötig', enough: 'genug', it: 'es',
    them: 'sie', they: 'sie', this: 'dies', that: 'das', these: 'diese', those: 'diese', there: 'dort', here: 'hier', up: 'hoch',
    effective: 'wirksam', important: 'wichtig', optional: 'optional', instead: 'stattdessen', same: 'gleiche', time: 'Zeit',
    queued: 'in Auftrag', done: 'fertig', ready: 'bereit', finished: 'fertig', complete: 'fertig', completed: 'fertig', started: 'gestartet',
    wounded: 'verwundete', damaged: 'beschädigte', full: 'voll', empty: 'leer', open: 'offen', no: 'keine', not: 'nicht', any: 'irgendwelche',
    // Spielbegriffe
    villager: 'Dorfbewohner', villagers: 'Dorfbewohner', vill: 'Dorfbewohner', vills: 'Dorfbewohner', vil: 'Dorfbewohner', vils: 'Dorfbewohner', worker: 'Dorfbewohner', workers: 'Dorfbewohner',
    tc: 'DZ', 'town center': 'DZ', builder: 'Bauarbeiter', builders: 'Bauarbeiter',
    food: 'Nahrung', wood: 'Holz', gold: 'Gold', stone: 'Stein', sheep: 'Schafe', deer: 'Hirsche', boar: 'Eber', boars: 'Eber',
    berries: 'Beeren', berry: 'Beeren', bushes: 'Büsche', fish: 'Fisch', shore: 'Ufer', hunt: 'Jagd', relic: 'Reliquie', relics: 'Reliquien',
    farm: 'Feld', farms: 'Felder', house: 'Haus', houses: 'Häuser', tree: 'Baum', trees: 'Bäume', forest: 'Wald', woodline: 'Waldrand',
    straggler: 'Einzelbaum', stragglers: 'Einzelbäume', resources: 'Rohstoffe', resource: 'Rohstoff', res: 'Rohstoffe', bank: 'Lager',
    scout: 'Späher', scouts: 'Späher', unit: 'Einheit', units: 'Einheiten', army: 'Armee', troops: 'Truppen', military: 'Militär',
    cavalry: 'Kavallerie', cav: 'Kavallerie', infantry: 'Infanterie', archers: 'Bogenschützen', archer: 'Bogenschütze', ranged: 'Fernkämpfer',
    melee: 'Nahkämpfer', spearmen: 'Speerkämpfer', spears: 'Speerkämpfer', knights: 'Ritter', knight: 'Ritter', horsemen: 'Reiter',
    horseman: 'Reiter', siege: 'Belagerung', rams: 'Rammen', ram: 'Ramme', monks: 'Mönche', monk: 'Mönch', traders: 'Händler', trade: 'Handel',
    enemy: 'Gegner', enemies: 'Gegner', opponent: 'Gegner', opponents: 'Gegner', ally: 'Verbündeter', allies: 'Verbündete', team: 'Team',
    base: 'Basis', home: 'daheim', map: 'Karte', side: 'Seite', position: 'Position', gate: 'Tor', walls: 'Mauern', palisade: 'Palisade',
    tower: 'Turm', towers: 'Türme', building: 'Gebäude', buildings: 'Gebäude', landmark: 'Wahrzeichen', landmarks: 'Wahrzeichen',
    production: 'Produktion', economy: 'Wirtschaft', eco: 'Eco', economic: 'Wirtschafts-', technology: 'Technologie', tech: 'Tech',
    techs: 'Techs', upgrades: 'Upgrades', upgrade: 'Upgrade', blacksmith: 'Schmiede', discount: 'Rabatt', bonus: 'Bonus',
    saga: 'Saga', sagas: 'Sagas', age: 'Zeitalter', feudal: 'Feudal', castle: 'Ritter', imperial: 'Imperial', dark: 'Dunkle',
    hp: 'LP', health: 'Leben', damage: 'Schaden', armor: 'Rüstung', speed: 'Tempo', range: 'Reichweite', vision: 'Sicht',
    minute: 'Minute', minutes: 'Minuten', min: 'Min.', seconds: 'Sekunden', sec: 'Sek.', pop: 'Bevölkerung', population: 'Bevölkerung',
    rally: 'Sammelpunkt', point: 'Punkt', points: 'Punkte', 'rally point': 'Sammelpunkt', 'rally points': 'Sammelpunkte',
    attack: 'Angriff', push: 'Push', timing: 'Timing', aggression: 'Aggression', pressure: 'Druck', boom: 'Boom', ahead: 'voraus',
    preserve: 'schonen', looks: 'sucht', hits: 'da ist', arrives: 'da ist'
  };
  var MULTI = [
    [/\bdark age\b/gi, 'Dunkle Zeit'], [/\bfeudal age\b/gi, 'Feudalzeit'], [/\bcastle age\b/gi, 'Ritterzeit'], [/\bimperial age\b/gi, 'Imperialzeit'],
    [/\btown cent(?:er|re)s?\b/gi, 'DZ'], [/\brally points\b/gi, 'Sammelpunkte'], [/\brally point\b/gi, 'Sammelpunkt'],
    [/\bshore ?fish\b/gi, 'Uferfische'], [/\bdeep ?water fish\b/gi, 'Hochseefische'], [/\bberry bush(?:es)?\b/gi, 'Beeren'],
    [/\bnext to\b/gi, 'neben'], [/\bclose to\b/gi, 'nahe'], [/\bin front of\b/gi, 'vor'], [/\bas soon as\b/gi, 'sobald'],
    [/\bas well\b/gi, 'auch'], [/\bat least\b/gi, 'mindestens'], [/\bat most\b/gi, 'höchstens'], [/\bup to\b/gi, 'bis zu'],
    [/\bon the way\b/gi, 'unterwegs'], [/\bin order to\b/gi, 'um'], [/\bif needed\b/gi, 'falls nötig'], [/\bif possible\b/gi, 'wenn möglich'],
    [/\bif necessary\b/gi, 'falls nötig'], [/\bdon'?t\b/gi, 'nicht'], [/\bdo not\b/gi, 'nicht'], [/\bfor free\b/gi, 'gratis'],
    [/\bbuild order\b/gi, 'Build Order'], [/\bage up\b/gi, 'Aufstieg'],
    [/\bis (?:being )?queued\b/gi, 'in Auftrag ist'], [/\bis (?:done|finished|complete|completed)\b/gi, 'fertig ist'],
    [/\bis (?:up|out)\b/gi, 'da ist'], [/\b(?:hits|arrives|starts|begins)\b/gi, 'da ist'], [/\blooks? for\b/gi, 'sucht']
  ];

  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  // Wort für Wort (Rest, den keine Satzregel abdeckt)
  function words(s) {
    MULTI.forEach(function (m) { s = s.replace(m[0], m[1]); });
    // „wood villagers“ → „Holz-Vills“
    s = s.replace(new RegExp('\\b(' + RESW + ')\\s+(?:villagers|vills|workers)\\b', 'gi'), function (_, r) { return (WORDS[r.toLowerCase()] || r) + '-Vills'; });
    // „to ⟦Ressource⟧“ / „to food“ → „auf …“
    s = s.replace(new RegExp('\\b(?:to|on|onto)\\s+(' + RESW + ')', 'gi'), 'auf $1');
    s = s.replace(/(\d+(?:st|nd|rd|th))\b/gi, function (m) { return parseInt(m, 10) + '.'; });
    return s.replace(/[A-Za-z][A-Za-z'’.-]*/g, function (w) {
      var lw = w.toLowerCase().replace(/’/g, '\'');
      var trail = '';
      if (/\.$/.test(lw) && !WORDS.hasOwnProperty(lw)) { trail = '.'; lw = lw.slice(0, -1); w = w.slice(0, -1); }
      if (WORDS.hasOwnProperty(lw)) return WORDS[lw] + trail;
      if (/^(?:ii|iii|iv|dz|lp|vill|vills)$/i.test(lw)) return w + trail;
      return w + trail;
    }).replace(/\s{2,}/g, ' ').replace(/\s+([,.:;!?])/g, '$1').replace(/\(\s+/g, '(').trim();
  }

  // Einzelne Satzteile mit festen Mustern
  function clause(c) {
    c = c.trim();
    if (!c) return c;
    var m, low = c.toLowerCase();
    // Bedingung vorne: „Once X is queued: …“, „When … , …“, „At 10 food / 6 wood, …“
    if ((m = c.match(/^(once|when|after|as soon as|at|around|by|before|if)\s+(.+?)\s*[:,]\s+(.+)$/i))) {
      var head = { once: 'Sobald', when: 'Wenn', after: 'Nach', 'as soon as': 'Sobald', at: 'Bei', around: 'Ca.', by: 'Bis', before: 'Vor', 'if': 'Wenn' }[m[1].toLowerCase()];
      return head + ' ' + words(m[2]) + ': ' + clause(m[3]);
    }
    if ((m = c.match(/^then\s+(.+)$/i))) return 'dann ' + clause(m[1]);
    if ((m = c.match(/^(.+?),?\s+then\s+(.+)$/i)) && !/^\d/.test(m[2])) return clause(m[1].replace(/,\s*$/, '')) + ', dann ' + clause(m[2]);
    if ((m = c.match(/^(?:start|begin)\s+(\w+ing)\s+(.+)$/i)) && GERUND[m[1].toLowerCase()])
      return words(m[2]) + ' ' + GERUND[m[1].toLowerCase()].replace('Vills bauen', 'ausbilden');
    // „Keep training villagers“, „Keep harassing“
    if ((m = c.match(/^(?:keep|continue|always keep)\s+(\w+ing)\b\s*(.*)$/i)) && GERUND[m[1].toLowerCase()]) {
      var g = m[1].toLowerCase();
      if (g === 'training' || g === 'making' || g === 'producing') {
        if (/^(villagers|vills|workers)?\s*$/i.test(m[2])) return 'Weiter Vills bauen';
        return 'Weiter ' + words(m[2]) + ' ' + GERUND[g].replace('Vills bauen', 'ausbilden');
      }
      return 'Weiter ' + (m[2] ? words(m[2]) + ' ' : '') + GERUND[g];
    }
    if (/^(?:constant|continuous|nonstop|non-stop)\s+(?:villager|vill)s?\s+production$/i.test(c)) return 'Dauerhaft Vills bauen';
    // Vills verteilen
    if ((m = c.match(/^(?:send|put|move|shift|transfer|rally)\s+(.*?)\s*(?:villagers|vills|workers)?\s*from\s+(.+?)\s+(?:to|on|onto)\s+(.+)$/i)))
      return words((m[1] || 'alle') + ' Vills') + ' von ' + words(m[2]) + ' auf ' + words(m[3]);
    if ((m = c.match(/^(?:send|put|move|shift|transfer)\s+(.+?)\s+(?:to|on|onto)\s+(.+)$/i)))
      return words(m[1]) + ' auf ' + words(m[2]) + ' setzen';
    if ((m = c.match(/^rally\s+(?:(.+?)\s+)?(?:to|on)\s+(.+)$/i)))
      return (m[1] ? words(m[1]) + ': ' : '') + 'Sammelpunkt auf ' + words(m[2]);
    if ((m = c.match(/^(\d+|all|new)\s+(?:(?:new\s+)?(?:villagers|vills|workers)\s+)?(?:to|on|onto)\s+(.+)$/i)))
      return words(m[1]) + ' Vills auf ' + words(m[2]);
    // Aufstieg
    if ((m = c.match(/^(?:age up|aging up|age-up|click up|go up|advance)\s*(?:to\s+(.+?))?\s*(?:(?:with|using|via|by building)\s+(.+))?$/i)))
      return 'Aufstieg' + (m[1] ? ' in ' + words(m[1]) : '') + (m[2] ? ' mit ' + words(m[2]) : '');
    // Ziel/Checkpoint
    if ((m = c.match(/^(?:aim for|reach|target|goal:?|you should have|have)\s+(.+)$/i))) return 'Ziel: ' + words(m[1]);
    if ((m = c.match(/^open\s+(?:with\s+)?(.+)$/i))) return 'Erst ' + words(m[1]);
    if ((m = c.match(/^add\s+(.+)$/i))) return words(m[1]) + ' dazu';
    if ((m = c.match(/^save\s+(.+?)\s+for\s+(.+)$/i))) return words(m[1]) + ' für ' + words(m[2]) + ' sparen';
    if ((m = c.match(/^harass\s+(?:the\s+)?enemy\s+(.+)$/i))) return 'Gegner an ' + words(m[1]) + ' stören';
    if ((m = c.match(/^(?:research|get|click)\s+(.+)$/i))) return words(m[1]) + ' ' + (/^get/i.test(low) ? 'holen' : 'erforschen');
    // „X and <Verb> Y“ → zwei Satzteile
    if ((m = c.match(/^(.+?)\s+and\s+(\w+)\b(.*)$/i)) && VERBS[m[2].toLowerCase()] && VERBS[c.split(/\s+/)[0].toLowerCase()])
      return clause(m[1]) + ' und ' + clause(m[2] + m[3]);
    // allgemeines Verb am Anfang → ans Ende
    var first = c.split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, '');
    if (VERBS[first]) {
      var rest = c.replace(/^\S+\s*/, '');
      if (first === 'add' || first === 'aim') return words(rest) + ' ' + VERBS[first];
      return rest ? words(rest) + ' ' + VERBS[first] : cap(VERBS[first]);
    }
    return words(c);
  }

  function en2de(text) {
    if (!text) return text;
    var s = String(text).replace(/\s+/g, ' ').trim();
    // in Sätze/Satzteile aufteilen, Trennzeichen behalten
    var parts = s.split(/(\.\s+|;\s*|!\s+|\?\s+|\.$)/);
    var out = '', start = true;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (i % 2 === 1) { out += p; start = !/^;/.test(p); continue; }
      if (!p.trim()) continue;
      var de = clause(p).replace(/\s{2,}/g, ' ').trim();
      out += start ? cap(de) : de;
    }
    return out.replace(/\s+([,.:;!?])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  }

  // ---------- Online-Übersetzung (MyMemory, kostenlos, ohne Konto) mit Spielbegriffen ----------
  var MM = 'https://api.mymemory.translated.net/get?langpair=en|de&q=';
  var cache = {};
  try { cache = JSON.parse(localStorage.getItem('bo.tr') || '{}'); } catch (e) { cache = {}; }
  function saveCache() {
    try {
      var keys = Object.keys(cache);
      if (keys.length > 600) keys.slice(0, keys.length - 600).forEach(function (k) { delete cache[k]; });
      localStorage.setItem('bo.tr', JSON.stringify(cache));
    } catch (e) {}
  }

  // Spieler-Slang → normales Englisch, damit die Übersetzung es versteht
  function preEN(s) {
    return s
      .replace(/\bage[- ]?up (?:villagers?|vills?)\b/gi, 'villagers that built the landmark')
      .replace(/\b(?:age[- ]?up|aging up|click up)\b/gi, 'advance to the next age')
      .replace(/\bvills?\b/gi, function (m) { return /s$/i.test(m) ? 'villagers' : 'villager'; })
      .replace(/\bTCs?\b/g, 'town center').replace(/\beco\b/gi, 'economy').replace(/\bpop\b(?=\s*["“'])/gi, 'use').replace(/\bpop\b/gi, 'population')
      .replace(/\bstarting\s+(\[\d+\])/gi, 'the first $1').replace(/\bmatch-?ups?\b/gi, 'opponent')
      .replace(/\bQueue\b/g, 'Train').replace(/\bqueue\b/g, 'train')
      .replace(/(\d)\s*f\s*\/\s*(\d+)\s*w\s*\/\s*(\d+)\s*g\b/gi, '$1 food / $2 wood / $3 gold')
      .replace(/\bremacro\b/gi, 'redistribute villagers').replace(/\bdrop[- ]off\b/gi, 'drop-off point');
  }
  // Nachbearbeitung: Begriffe wie im Spiel, Du statt Sie
  var POST = [
    [/\bRallye(?:punkt)?s?\b/g, 'Sammelpunkt'], [/\bKundgebung(?:spunkt)?\b/g, 'Sammelpunkt'], [/\bStadtzentr(?:um|en)\b/g, 'Dorfzentrum'],
    [/\bRathaus\b/g, 'Dorfzentrum'], [/\bLebensmittel\b/g, 'Nahrung'], [/\bEssen\b/g, 'Nahrung'],
    [/\bHolzfäller-?Dorfbewohner\b/g, 'Holz-Dorfbewohner'], [/\bHolzdorfbewohner\b/g, 'Holz-Dorfbewohner'], [/\bGolddorfbewohner\b/g, 'Gold-Dorfbewohner'],
    [/\bSchafdorfbewohner\b/g, 'Schaf-Dorfbewohner'], [/\bAbgabestelle\b/g, 'Abgabestelle'], [/\bMakro\b/g, 'Verteilung'],
    [/\bfeudale(?:n|s)? Zeitalter\b/gi, 'Feudalzeit'], [/\bFeudalzeitalter\b/g, 'Feudalzeit'], [/\bBurgzeit(?:alter)?\b/g, 'Ritterzeit'],
    [/\bSchlosszeit(?:alter)?\b/g, 'Ritterzeit'], [/\bkaiserliche(?:n|s)? Zeitalter\b/gi, 'Imperialzeit'], [/\bdunkle(?:n|s)? Zeitalter\b/gi, 'Dunkle Zeit'],
    [/\bBogenschießstand\b/g, 'Schießstand'], [/\bBogenschiessstand\b/g, 'Schießstand'], [/\bStallungen\b/g, 'Ställe'],
    [/\bsollten Sie\b/g, 'solltest du'], [/\bSie sollten\b/g, 'Du solltest'], [/\bwenn Sie\b/g, 'wenn du'], [/\bWenn Sie\b/g, 'Wenn du'],
    [/\bkönnen Sie\b/g, 'kannst du'], [/\bSie können\b/g, 'Du kannst'], [/\bmüssen Sie\b/g, 'musst du'],
    [/\b(?:Gegner)?[Pp]aarung\b/g, 'Gegner'], [/\bStartwert\b/g, 'ersten'],
    [/\bIhr\b/g, 'Dein'], [/\bIhre\b/g, 'Deine'], [/\bIhren\b/g, 'Deinen'], [/\bIhrem\b/g, 'Deinem'], [/\bIhrer\b/g, 'Deiner'],
    [/\b([A-ZÄÖÜa-zäöüß][a-zäöüß]+?)e?n Sie\b/g, function (_, v) { return v + 'e'; }]
  ];
  function postDE(s) {
    POST.forEach(function (p) { s = s.replace(p[0], p[1]); });
    return s.replace(/\s{2,}/g, ' ').trim();
  }
  function bad(t) { return !t || /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID|PLEASE SELECT/i.test(t); }

  function chunks(s) {
    if (s.length <= 450) return [s];
    var out = [], cur = '';
    s.split(/(?<=[.;!?])\s+/).forEach(function (p) {
      if ((cur + ' ' + p).length > 450 && cur) { out.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p;
    });
    if (cur) out.push(cur);
    return out;
  }
  function mm(q) {
    if (cache[q]) return Promise.resolve(cache[q]);
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 9000);
    return fetch(MM + encodeURIComponent(q), ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.json(); }).then(function (j) {
      clearTimeout(to);
      var t = j && j.responseData && j.responseData.translatedText;
      if (j.responseStatus != 200 || bad(t)) throw new Error('quota');
      // Platzhalter müssen erhalten bleiben
      var need = q.match(/\[\d+\]/g) || [], got = t.match(/\[\s*\d+\s*\]/g) || [];
      if (got.length < need.length) throw new Error('placeholder');
      cache[q] = t; return t;
    });
  }
  function offline(s) {
    var tok = s.replace(/\[(\d+)\]/g, '⟦$1⟧');
    return en2de(tok).replace(/⟦(\d+)⟧/g, '[$1]');
  }
  function one(s) {
    var pre = preEN(s), parts = chunks(pre);
    return Promise.all(parts.map(mm)).then(function (r) { return { t: postDE(r.join(' ')), on: true }; })
      .catch(function () { return { t: postDE(offline(s)), on: false }; });
  }
  // Liste übersetzen, max. 3 gleichzeitig
  function translateMany(list, onProgress) {
    var res = new Array(list.length), i = 0, done = 0, online = 0, off = 0, failRun = 0;
    function next() {
      if (i >= list.length) return Promise.resolve();
      var k = i++;
      var p = failRun >= 3 ? Promise.resolve({ t: postDE(offline(list[k])), on: false }) : one(list[k]);
      return p.then(function (r) {
        res[k] = r.t; if (r.on) { online++; failRun = 0; } else { off++; failRun++; }
        done++; if (onProgress) onProgress(done, list.length);
        return next();
      });
    }
    return Promise.all([next(), next(), next()]).then(function () { saveCache(); return { texts: res, online: online, offline: off }; });
  }

  window.TRANSLATE = { en2de: en2de, translateMany: translateMany, _pre: preEN, _post: postDE };
})();
