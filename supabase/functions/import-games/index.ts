// Holt automatisch neue Spiele der verknüpften Spieler von AoE4 World, wertet sie aus und speichert sie.
// Aufruf: vom Zeitplan (Header x-cron-key) für alle Spieler, oder aus der App (angemeldeter Nutzer) nur für sich selbst.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { analyze } from './analyze.ts';

const UA = 'BuildOrderApp/1.0 (kleine Freundes-App, https://abdullahelmashharawi-bot.github.io/build-orders/)';
const API = 'https://aoe4world.com';
const MAX_SUMMARIES_PER_PLAYER = 4;
const PAUSE_MS = 5000; // Pause zwischen zwei Zusammenfassungen, um AoE4 World zu schonen
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-key, x-upload-key',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

async function getJSON(url: string) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
  if (!r.ok) { const t = (await r.text()).slice(0, 120).replace(/\s+/g, ' '); throw new Error(`HTTP ${r.status} bei ${url.replace(API, '')}: ${t}`); }
  return r.json();
}

async function buildRow(link: any, g: any, a: any) {
  // Passende abgehakte Runde in der App (gleiche Zeit) → Build übernehmen
  let buildId = null;
  if (g.started_at) {
    const start = new Date(g.started_at).getTime();
    const { data: runs } = await db.from('runs').select('build_id, played_at')
      .eq('user_id', link.user_id)
      .gte('played_at', new Date(start - 10 * 60e3).toISOString())
      .lte('played_at', new Date(start + ((g.duration || 0) + 3600) * 1000).toISOString())
      .not('build_id', 'is', null).order('played_at').limit(1);
    if (runs && runs[0]) buildId = runs[0].build_id;
  }
  const me = a.team.find((x: any) => x.me);
  return {
    user_id: link.user_id, profile_id: link.profile_id, game_id: g.game_id,
    started_at: g.started_at, duration: g.duration, map: g.map, kind: g.kind,
    civ: me?.civ || null, result: me?.result || null, team: a.team,
    data: a.data, metrics: a.metrics, tips: a.tips, build_id: buildId,
  };
}

async function importFor(link: any, opts: { initial?: boolean; debugGame?: number } = {}) {
  const pid = link.profile_id;
  const report = { profile_id: pid, name: link.aoe_name, new: 0, skipped: 0, waiting: 0, error: null as string | null, waitInfo: '' };
  try {
    // Spiele seit dem letzten Stand (beim ersten Mal: die letzten 10)
    const since = link.last_game_at && !opts.initial ? `&since=${encodeURIComponent(new Date(new Date(link.last_game_at).getTime() - 3600e3).toISOString())}` : '';
    const list = await getJSON(`${API}/api/v0/players/${pid}/games?limit=${since ? 20 : 10}${since}`);
    const games = (list.games || []).filter((g: any) => /^(rm_|qm_)/.test(g.kind || g.leaderboard || '') && !g.ongoing && g.duration);
    const { data: have } = await db.from('matches').select('game_id').eq('user_id', link.user_id).in('game_id', games.map((g: any) => g.game_id));
    const known = new Set((have || []).map((x: any) => Number(x.game_id)));
    let newest = link.last_game_at ? new Date(link.last_game_at).getTime() : 0;
    let fetched = 0, blocked = false;
    // älteste zuerst, damit der Stand sauber weiterwandert
    for (const g of games.sort((a: any, b: any) => +new Date(a.started_at) - +new Date(b.started_at))) {
      if (known.has(Number(g.game_id))) { report.skipped++; continue; }
      if (fetched >= MAX_SUMMARIES_PER_PLAYER) break;
      if (fetched > 0) await sleep(PAUSE_MS);
      fetched++;
      let summary: any;
      try { summary = await getJSON(`${API}/players/${pid}/games/${g.game_id}/summary?camelize=true`); }
      catch (e) {
        report.waiting++; blocked = true; report.waitInfo = String((e as Error).message || e).slice(0, 200);
        if (/HTTP 429/.test(report.waitInfo)) break; // gebremst → beim nächsten Durchlauf weiter
        continue;
      } // Zusammenfassung noch nicht fertig → beim nächsten Mal
      const a = analyze(summary, pid);
      if (!a) { report.waiting++; blocked = true; continue; }
      const row = await buildRow(link, g, a);
      if (opts.debugGame) return { row };
      const { error } = await db.from('matches').upsert(row, { onConflict: 'user_id,game_id', ignoreDuplicates: true });
      if (error) throw new Error(error.message);
      report.new++;
      if (!blocked) newest = Math.max(newest, new Date(g.started_at).getTime());
    }
    await db.from('aoe_links').update({
      last_checked: new Date().toISOString(), last_error: null,
      last_game_at: newest ? new Date(newest).toISOString() : link.last_game_at,
    }).eq('user_id', link.user_id);
  } catch (e) {
    report.error = String((e as Error).message || e);
    await db.from('aoe_links').update({ last_checked: new Date().toISOString(), last_error: report.error }).eq('user_id', link.user_id);
  }
  return report;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  let body: any = {};
  try { body = await req.json(); } catch (_e) { /* leer */ }

  // 0) Lesezeichen „An App senden“ (läuft im Browser des Spielers auf aoe4world.com)
  const upKey = req.headers.get('x-upload-key');
  if (upKey) {
    const { data: k } = await db.from('upload_keys').select('user_id').eq('key', upKey).single();
    if (!k) return json({ error: 'Lesezeichen ungültig – bitte in der App neu einrichten.' }, 401);
    const { data: link } = await db.from('aoe_links').select('*').eq('user_id', k.user_id).single();
    if (!link) return json({ error: 'In der App ist noch kein AoE4-Account verknüpft.' }, 400);
    // a) Welche Spiele fehlen noch?
    if (body.check) {
      if (Number(body.check.profile_id) !== Number(link.profile_id)) return json({ error: `Das ist nicht dein verknüpfter Account (${link.aoe_name}).` }, 403);
      const ids = (body.check.game_ids || []).map(Number).slice(0, 30);
      const { data: have } = await db.from('matches').select('game_id').eq('user_id', k.user_id).in('game_id', ids);
      const known = new Set((have || []).map((x: any) => Number(x.game_id)));
      return json({ missing: ids.filter((id: number) => !known.has(id)) });
    }
    // b) Ein Spiel übernehmen
    if (body.submit) {
      const { profile_id, game_id, summary } = body.submit;
      if (Number(profile_id) !== Number(link.profile_id)) return json({ error: `Das ist nicht dein verknüpfter Account (${link.aoe_name}).` }, 403);
      if (!summary || Number(summary.gameId) !== Number(game_id)) return json({ error: 'Spieldaten unvollständig.' }, 400);
      const a = analyze(summary, link.profile_id);
      if (!a) return json({ error: 'Du bist in diesem Spiel nicht dabei.' }, 400);
      const g = { game_id, started_at: summary.startedAt ? new Date(summary.startedAt * (summary.startedAt < 1e12 ? 1000 : 1)).toISOString() : null,
        duration: summary.duration, map: summary.mapName, kind: summary.leaderboard };
      const row = await buildRow(link, g, a);
      const { error } = await db.from('matches').upsert(row, { onConflict: 'user_id,game_id' });
      if (error) return json({ error: error.message }, 500);
      if (g.started_at && (!link.last_game_at || new Date(g.started_at) > new Date(link.last_game_at)))
        await db.from('aoe_links').update({ last_game_at: g.started_at }).eq('user_id', k.user_id);
      const res = row.result === 'win' ? 'Sieg' : row.result === 'loss' ? 'Niederlage' : '';
      return json({ ok: true, message: `Importiert: ${g.map || 'Spiel'}${res ? ', ' + res : ''} – ${a.tips.filter((t: any) => t.level !== 'good').length} Verbesserungspunkte` });
    }
    return json({ error: 'Unbekannte Anfrage' }, 400);
  }

  // 1) Zeitplan
  const cronKey = req.headers.get('x-cron-key');
  if (cronKey) {
    const { data: s } = await db.from('app_settings').select('value').eq('key', 'cron_key').single();
    if (!s || s.value !== cronKey) return json({ error: 'nicht erlaubt' }, 401);
    if (body.debugUser && body.debugGame) {
      const { data: link } = await db.from('aoe_links').select('*').eq('user_id', body.debugUser).single();
      return json(await importFor({ ...link, last_game_at: null }, { initial: true, debugGame: body.debugGame }));
    }
    const cutoff = new Date(Date.now() - 8 * 60e3).toISOString();
    const { data: links } = await db.from('aoe_links').select('*').or(`last_checked.is.null,last_checked.lt.${cutoff}`);
    const out = [];
    for (const l of links || []) { if (out.length) await sleep(PAUSE_MS); out.push(await importFor(l, { initial: !l.last_checked })); }
    return json({ checked: out.length, results: out });
  }

  // 2) Angemeldeter Nutzer: „Jetzt nach neuen Spielen schauen“
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const { data: u } = await db.auth.getUser(token);
  if (!u?.user) return json({ error: 'Bitte anmelden' }, 401);
  const { data: link } = await db.from('aoe_links').select('*').eq('user_id', u.user.id).single();
  if (!link) return json({ error: 'Kein AoE4-Spieler verknüpft' }, 400);
  if (link.last_checked && Date.now() - new Date(link.last_checked).getTime() < 60e3) return json({ wait: true, message: 'Gerade erst geprüft – in einer Minute nochmal.' });
  return json(await importFor(link, { initial: !link.last_checked }));
});
