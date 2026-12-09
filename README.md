# Build Orders

Handy-App zum Abhaken von Build Orders während dem Spielen (Age of Empires IV).
Läuft im Browser, lässt sich aufs Handy installieren, funktioniert offline.

## Aufs Handy holen
1. Link der App öffnen (GitHub Pages, siehe unten).
2. **Android/Chrome:** Menü ⋮ → „Zum Startbildschirm hinzufügen“ / „App installieren“.
   **iPhone/Safari:** Teilen-Button → „Zum Home-Bildschirm“.

## Neue Builds
- **Schnell, nur auf dem Handy:** in der App auf **+** → „Vorlage für Claude kopieren“ →
  bei Claude einfügen + Build dazuschreiben → Antwort zurück in die App kopieren → Speichern.
- **Fest für immer (auf allen Geräten):** den Build in `builds.js` als weiteren Block anhängen
  (oder Claude machen lassen). Danach in `sw.js` die Version hochzählen (`bo-v1` → `bo-v2`).

## Funktionen
- Zeile antippen = abhaken, nächster Schritt wird blau markiert und automatisch angescrollt
- Spiel-Timer (Zeit antippen = Zeit setzen), „jetzt“/„spät“-Hinweis bei Schritten mit Uhrzeit
- Bildschirm bleibt an, solange ein Build offen ist
- Sicherung der eigenen Builds in den Einstellungen

## GitHub Pages einschalten
Repo → Settings → Pages → Source: „Deploy from a branch“ → Branch `main`, Ordner `/ (root)` → Save.
Nach ca. 1 Minute läuft die App unter `https://<name>.github.io/build-orders/`.
