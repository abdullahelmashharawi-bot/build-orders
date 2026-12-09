// Auswertung einer AoE4-World-Spielzusammenfassung für einen Spieler.
// Liefert: kompakte Rohdaten (für den Build-Vergleich in der App), Kennzahlen und Tipps.

const PROD_BUILDINGS = ['archery_range', 'barracks', 'stable', 'siege_workshop', 'military_school', 'dojo'];
const NOT_MILITARY = /villager|scout|trade|fishing|sheep|cattle|pig|camel_|monk|imam|shinto|prelate|scholar|priest|khan_|transport|kipchak_.*_villager|ozeki|daimyo/;

const short = (icon: string) => (icon || '').split('/').pop() || '';
const fmt = (s: number) => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');

export function analyze(summary: any, profileId: number) {
  const p = (summary.players || []).find((x: any) => Number(x.profileId) === Number(profileId));
  if (!p) return null;
  const bo: any[] = p.buildOrder || [];
  const R = p.resources || {};
  const ts: number[] = R.timestamps || [];
  const dur: number = summary.duration || 0;

  // ---------- kompakte Rohdaten ----------
  const compactBO = bo
    .filter((b) => b.type !== 'Animal')
    .map((b) => ({
      pb: b.pbgid, ty: b.type, ic: short(b.icon),
      t: (b.finished && b.finished.length ? b.finished : b.constructed || []),
      d: b.destroyed || [],
    }));
  const pick = (k: string) => (R[k] || []).map((v: number) => Math.round(v));
  const data = {
    bo: compactBO,
    res: { t: ts, food: pick('food'), wood: pick('wood'), gold: pick('gold'), stone: pick('stone'),
      fpm: pick('foodPerMin'), wpm: pick('woodPerMin'), gpm: pick('goldPerMin'), spm: pick('stonePerMin'),
      mil: pick('military'), eco: pick('economy') },
    actions: p.actions || {},
    apm: p.apm ?? null,
  };

  // ---------- Vills ----------
  const vEntries = bo.filter((b) => b.type === 'Unit' && /villager/.test(short(b.icon)));
  const vFin: number[] = vEntries.flatMap((b) => b.finished || []).sort((a: number, b: number) => a - b);
  const vDead: number[] = vEntries.flatMap((b) => b.destroyed || []).sort((a: number, b: number) => a - b);
  const startVills = vFin.filter((t) => t === 0).length || 6;
  const villsAt = (T: number) => (T > dur + 5 ? null : vFin.filter((t) => t <= T).length - vDead.filter((t) => t <= T).length);

  // DZ-Stillstand bis 10:00 (Lücken zwischen fertigen Vills über 20 s Bauzeit hinaus)
  const produced = vFin.filter((t) => t > 0);
  let idle10 = 0, prev = 0;
  const idleParts: string[] = [];
  for (const t of produced) {
    if (t > 600) break;
    const gap = t - prev - 20;
    if (gap > 3) { idle10 += gap; if (gap >= 15) idleParts.push(fmt(prev) + '–' + fmt(t)); }
    prev = t;
  }
  // längste Pause zwischen 5:00 und 15:00
  let longest = { from: 0, to: 0, len: 0 };
  let p2 = 0;
  for (const t of produced) {
    if (p2 >= 300 && p2 <= 900 && t - p2 > longest.len) longest = { from: p2, to: t, len: t - p2 };
    p2 = t;
  }
  if (p2 >= 300 && p2 < Math.min(900, dur - 60) && dur - p2 > longest.len && dur > 600) longest = { from: p2, to: Math.min(dur, 900), len: Math.min(dur, 900) - p2 };

  // Überfälle: Häufungen toter Vills (mind. 3 in 60 s)
  const raids: { from: number; to: number; n: number }[] = [];
  for (let i = 0; i < vDead.length;) {
    let j = i;
    while (j + 1 < vDead.length && vDead[j + 1] - vDead[i] <= 90) j++;
    if (j - i + 1 >= 3) raids.push({ from: vDead[i], to: vDead[j], n: j - i + 1 });
    i = j + 1;
  }

  // ---------- Zeitalter ----------
  const A = p.actions || {};
  const age = (k: string) => (A[k] && A[k].length ? Math.min(...A[k]) : null);
  const feudal = age('feudalAge'), castle = age('castleAge'), imperial = age('imperialAge');

  // ---------- Rohstoffe ----------
  const idxAt = (T: number) => { let i = -1; for (let k = 0; k < ts.length; k++) if (ts[k] <= T) i = k; return T > dur + 5 ? -1 : i; };
  const bankAt = (T: number) => { const i = idxAt(T); return i < 0 ? null : Math.round((R.food?.[i] || 0) + (R.wood?.[i] || 0) + (R.gold?.[i] || 0) + (R.stone?.[i] || 0)); };
  const incomeAt = (T: number) => { const i = idxAt(T); return i < 0 ? null : Math.round((R.foodPerMin?.[i] || 0) + (R.woodPerMin?.[i] || 0) + (R.goldPerMin?.[i] || 0) + (R.stonePerMin?.[i] || 0)); };

  // ---------- Militär ----------
  const firstOf = (b: any) => { const a = (b.finished && b.finished.length ? b.finished : b.constructed || []).filter((x: number) => x >= 0); return a.length ? Math.min(...a) : null; };
  let firstProd: number | null = null, firstProdName = '';
  for (const b of bo) if (b.type === 'Building' && PROD_BUILDINGS.some((n) => short(b.icon).includes(n))) {
    const t = firstOf(b); if (t != null && (firstProd == null || t < firstProd)) { firstProd = t; firstProdName = short(b.icon); }
  }
  const milUnits = bo.filter((b) => b.type === 'Unit' && !NOT_MILITARY.test(short(b.icon)));
  const milAt = (T: number) => milUnits.reduce((a, b) => a + (b.finished || []).filter((t: number) => t > 0 && t <= T).length, 0);
  let firstMil: number | null = null;
  for (const b of milUnits) for (const t of b.finished || []) if (t > 0 && (firstMil == null || t < firstMil)) firstMil = t;

  const metrics = {
    duration: dur, apm: p.apm ?? null, startVills,
    vills: { '3': villsAt(180), '5': villsAt(300), '7': villsAt(420), '10': villsAt(600), '12': villsAt(720), '15': villsAt(900) },
    villsBuilt: produced.length, villsDied: vDead.length,
    idle10: Math.round(idle10), idleParts: idleParts.slice(0, 6),
    longestPause: longest.len >= 45 ? longest : null,
    raids,
    feudal, castle, imperial,
    bank: { '5': bankAt(300), '8': bankAt(480), '10': bankAt(600), '12': bankAt(720), '15': bankAt(900) },
    income: { '5': incomeAt(300), '10': incomeAt(600) },
    firstProd, firstProdName, firstMil,
    mil: { '8': milAt(480), '10': milAt(600), '12': milAt(720) },
    scores: p.scores || null,
    gathered: p.totalResourcesGathered || null,
  };

  // ---------- Tipps ----------
  const tips: any[] = [];
  const add = (key: string, level: 'bad' | 'warn' | 'good', what: string, how: string) => tips.push({ key, level, what, how });

  if (metrics.idle10 > 30) add('tc_idle', metrics.idle10 > 60 ? 'bad' : 'warn',
    `Dein DZ hat bis Minute 10 insgesamt ${fmt(metrics.idle10)} keine Vills gebaut` + (idleParts.length ? ` (u. a. ${idleParts.slice(0, 3).join(', ')}).` : '.'),
    'Immer 1–2 Vills in der Warteschlange lassen und das DZ zwischendurch per Hotkey anwählen – auch beim Bauen oder Kämpfen.');
  if (metrics.longestPause && metrics.longestPause.len >= 60) {
    const lp = metrics.longestPause;
    const duringRaid = raids.some((r) => r.from <= lp.to && r.to + 60 >= lp.from);
    add('vill_pause', lp.len >= 120 ? 'bad' : 'warn',
      `Von ${fmt(lp.from)} bis ${fmt(lp.to)} kam kein einziger neuer Vill (${fmt(lp.len)} Pause)` + (duringRaid ? ' – genau während du angegriffen wurdest.' : '.'),
      duringRaid ? 'Bei einem Überfall Vills kurz ins DZ (Glocke), aber die Vill-Produktion sofort weiterlaufen lassen. Tote Vills schnell ersetzen.'
        : 'Vill-Produktion nicht vergessen, bis mindestens 60–80 Vills. Erinnerung: jede Minute ein Blick aufs DZ.');
  }
  const b10 = metrics.bank['10'], b12 = metrics.bank['12'];
  if ((b10 != null && b10 > 800) || (b12 != null && b12 > 1500)) add('float', ((b12 || 0) > 2000 || (b10 || 0) > 1200) ? 'bad' : 'warn',
    `Zu viele ungenutzte Rohstoffe: ${b10 ?? '–'} bei 10:00, ${b12 ?? '–'} bei 12:00.`,
    'Rohstoffe ausgeben: weitere Produktionsgebäude bauen, Upgrades erforschen oder früher aufsteigen. Faustregel: unter 500 auf Lager halten.');
  if (feudal != null && firstProd != null && firstProd - feudal > 90) add('late_military', firstProd - feudal > 150 ? 'bad' : 'warn',
    `Erstes Militärgebäude erst ${fmt(firstProd - feudal)} nach der Feudalzeit (${fmt(firstProd)}).`,
    'Schon während des Aufstiegs Holz für das Militärgebäude sparen und einen Vill bereitstellen, damit es direkt nach dem Aufstieg steht.');
  if (vDead.length >= 5) add('raided', vDead.length >= 10 ? 'bad' : 'warn',
    `${vDead.length} Vills verloren` + (raids.length ? ` (größter Überfall ${fmt(raids[0].from)}–${fmt(raids[0].to)}: ${raids[0].n} Vills).` : '.'),
    'Gegner früh scouten, ein paar Speerkämpfer oder einen Turm an Holz und Gold, bei Angriff sofort Glocke läuten.');
  if (metrics.vills['10'] != null && metrics.vills['10']! < 30) add('low_vills', metrics.vills['10']! < 25 ? 'bad' : 'warn',
    `Nur ${metrics.vills['10']} Vills bei 10:00 (Richtwert: 30–35).`,
    'Durchgehend Vills bauen und Verluste sofort ersetzen. Wenn möglich ein zweites DZ oder Wirtschafts-Upgrades nutzen.');
  if (dur > 960 && castle == null && (metrics.bank['12'] || 0) > 1000) add('no_castle', 'warn',
    'Kein Aufstieg zur Ritterzeit, obwohl genug Rohstoffe da waren.',
    'Mit vollem Lager lohnt sich der Aufstieg: stärkere Einheiten und Upgrades. Plane einen festen Zeitpunkt (z. B. 12–14 Min.).');
  if (metrics.idle10 <= 15 && produced.length > 10) add('tc_good', 'good', 'Dein DZ hat bis Minute 10 fast durchgehend Vills gebaut.', 'Weiter so!');
  if ((metrics.vills['5'] || 0) >= 20) add('dark_good', 'good', `Starke Dunkle Zeit: ${metrics.vills['5']} Vills bei 5:00.`, 'Weiter so!');

  // Mitspieler / Gegner
  const team = (summary.players || []).map((x: any) => ({ name: x.name, civ: x.civilization, team: x.team, result: x.result, me: Number(x.profileId) === Number(profileId) }));

  return { player: p, data, metrics, tips, team };
}
