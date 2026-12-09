# Build Orders

Handy-App (PWA) für Age-of-Empires-IV-Build-Orders: abhaken, Timer, Sprachansage,
Auswertung pro Runde. Gemeinsame Build-Liste für alle mit Einladungscode.

## Aufbau
- `index.html`, `style.css`, `js/` – die App (ohne Zusatz-Bibliotheken)
- `data/` – Spieldaten pro Zivilisation (deutsche Namen, Kosten) aus [aoe4world/data](https://github.com/aoe4world/data)
- `seed/` – Beispiel-Build (Ayyubiden)
- `sw.js` – Offline-Speicher. **Bei jeder Änderung Version hochzählen** (`bo-v2` → `bo-v3`)
- Datenbank: Supabase-Projekt `build-orders` (Tabellen `profiles`, `builds`, `runs`, `app_settings`)

## Rechte (in der Datenbank festgelegt)
- Alle Angemeldeten sehen alle Builds
- Ändern/Löschen: nur wer den Build erstellt hat – und der Host
- Runden (Auswertungen): jeder sieht nur seine eigenen, der Host alle
- Registrieren nur mit Einladungscode (Host sieht/ändert ihn in den Einstellungen)
- Wer sich als Erster registriert, wird Host

## Spieldaten aktualisieren (nach einem Patch)
```
git clone --depth 1 https://github.com/aoe4world/data /tmp/aoe4data
python3 tools/extract.py /tmp/aoe4data data
```

Spieldaten: AoE4 World. Age of Empires IV © Microsoft Corporation. Inoffiziell, nicht von Microsoft unterstützt.
