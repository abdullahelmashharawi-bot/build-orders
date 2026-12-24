import json, os, sys
SRC = sys.argv[1]; OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
de = json.load(open(f'{SRC}/locales/de.json'))
idx = json.load(open(f'{SRC}/civilizations/civs-index.json'))

NAME_FIX = {'keshik': 'Keshig'}  # Grundname statt Stufen-Name

def dn(sec, it):
    s = de.get(sec, {})
    for k in ((it.get('baseId'), it['id']) if sec == 'units' else (it['id'], it.get('baseId'))):
        if k and k in s and s[k].get('name'):
            return s[k]['name']
    return it['name']

civs = []
for abbr, c in idx.items():
    slug = c['slug']
    if not os.path.exists(f'{SRC}/buildings/{slug}.json'):
        continue
    cde = de['civilizations'].get(c['id'], {}).get('name') or de['civilizations'].get(slug, {}).get('name') or c['name']
    items = []
    pb = {}
    for sec, t in (('buildings', 'b'), ('units', 'u'), ('technologies', 't')):
        data = json.load(open(f'{SRC}/{sec}/{slug}.json'))['data']
        best = {}
        for it in data:
            if it.get('pbgid'): pb[str(it['pbgid'])] = it.get('baseId') or it['id']
            k = it.get('baseId') or it['id']
            if k not in best or it.get('age', 9) < best[k].get('age', 9):
                best[k] = it
        for k, it in best.items():
            co = it.get('costs') or {}
            cls = it.get('classes') or []
            icon = (it.get('icon') or '').replace('https://data.aoe4world.com/images/', '')
            e = {'id': k, 't': t, 'n': dn(sec, it).replace('\n', ' '), 'e': it['name'], 'a': it.get('age', 1),
                 'c': [co.get('food', 0), co.get('wood', 0), co.get('gold', 0), co.get('stone', 0)],
                 'tm': co.get('time', 0), 'i': icon}
            if t == 'b' and ('landmark' in cls or any('wonder' in x for x in cls)): e['lm'] = 1
            if 'oliveoil' in co and co.get('oliveoil'): e['o'] = co['oliveoil']
            items.append(e)
    for x in items:
        if x['id'] in NAME_FIX: x['n'] = NAME_FIX[x['id']]
    items.sort(key=lambda x: (x['t'], x['a'], x['n']))
    json.dump({'slug': slug, 'id': c['id'], 'name': cde, 'en': c['name'], 'items': items, 'pb': pb},
              open(f'{OUT}/{slug}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    civs.append({'slug': slug, 'id': c['id'], 'name': cde, 'en': c['name'], 'n': len(items)})
civs.sort(key=lambda x: x['name'])
json.dump(civs, open(f'{OUT}/civs.json', 'w'), ensure_ascii=False, indent=1)
print(len(civs), 'civs'); print([c['name'] for c in civs])
