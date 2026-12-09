// Patchnotes (deutsche Zusammenfassung). Neuester Patch zuerst.
// builds: interne Build-Nummern, wie AoE4 World sie meldet – daran erkennt die App einen neuen Patch.
window.PATCHES = [
  {
    id: '17.1.12388',
    builds: [12388, 12465],
    date: '2026-12-01',
    title: 'Patch 17.1 – neue Civ-Auswahl, Karten, viel Balance',
    url: 'https://www.ageofempires.com/news/age-of-empires-iv-17-1-12388/',
    hotfix: { id: '17.1.12465', date: '2026-12-08', items: [
      'Absturz in der neuen Civ-Auswahl behoben',
      'Jeanne d’Arc: alte Rohstoff-Schalter bei Händlern entfernt'
    ] },
    highlights: [
      'Neue Civ-Auswahl statt Dropdown – mehr Infos, nicht gekaufte Civs stehen unten',
      'Crucible-Mission „Forest Lords“ jetzt für alle kostenlos (solo oder koop)',
      'Neue Anti-Cheat-Maßnahmen',
      'Pause im Einzelspieler: Welt ansehen und Befehle geben während Pause',
      'Ritter zeigen ihren Sturmangriff nur noch, wenn er bereit ist, plus Abklingzeit-Anzeige'
    ],
    maps: [
      'Alle Karten: Schafe gleichmäßiger in Startnähe, keine Wölfe mehr auf der Karte',
      'Wolfshöhlen neu auf Ascension, Cliffside, Danube River, Golden Pit, Hideout – Gold pro Wolf 15 → 20',
      'Altai: jeder Spieler hat ein großes + ein kleines Start-Holz',
      'Hidden Valley: dritter Beerenstrauch pro Spieler',
      'Wasteland: Start-Goldmine 8000 → 4000 (dafür extra Goldmine), Start-Wald weiter weg vom DZ'
    ],
    general: [
      'Hirschfleisch verdirbt langsamer beim Tragen (1,5 → 1,2 Essen/Sek.)',
      'Pfeilschiffe: Geschosse 15 % schneller',
      'Steintürme erkennen jetzt getarnte Einheiten'
    ],
    civs: {
      abbasid_dynasty: ['Kamel-Bogenschützen machen jetzt richtig Bonusschaden gegen Border Reiver'],
      byzantines: ['Start-Holz 150 → 200', 'Triumph auch von Kavallerie auslösbar'],
      chinese: ['DZ erzeugt Steuern beim Ausbilden, Forschen und beim Abladen der Vills', 'Beamten-Rabatt 30 % → 15 %, Abladesteuer 100 % → 50 %', 'Grenadier-Schaden 12 → 13'],
      delhi_sultanate: ['Infanterie baut Mauern 50 % langsamer', 'Steinrabatt im Verteidiger-Komplex 25 % → 35 %'],
      english: ['Ratshalle: Rabatt 5 % → 10 % auf alle Einheiten', 'Lagerfeuer-Jagdbonus 10 % → 15 %'],
      french: ['Handels-Schalter jetzt an Markt/Hafen statt an Händlern', 'Alle Rohstoff-Schalter gleichzeitig aktiv möglich (Ertrag wird aufgeteilt)'],
      holy_roman_empire: ['Neue Technologie „Forlorn Hope“ (Ritterzeit, Kaserne, 150 E / 350 G): Landsknecht-Flächenschaden +25 %', 'Inspirierte Krieger auch über Aachener Kapelle und Kloster'],
      japanese: ['Atakebune: Leben 650 → 700'],
      jin_dynasty: ['Grasland nicht mehr von Wahrzeichen, sondern frei baubar ab Feudalzeit', 'Berittener Vill 65 E/50 G → 70 E/50 G', 'Drachen-Pavillon: kein gratis Gesandter mehr', 'Bergtempel: mehrere Boni gesenkt (Feld-Bonus 75 % → 65 %, Reliquien-Gold 300 % → 250 %)'],
      knights_templar: ['Pilgerschiff langsamer (1 → 0,75)', 'Hafen-Heilaura 15 % → 10 %'],
      macedonian_dynasty: ['Schmiede-Upgrades teurer (200 / 400 / 800 Silber)'],
      malians: ['Gift wirkt 8 statt 6 Sek. (gleicher Schaden)', 'Grubenmine Leben 1600 → 1750'],
      mongols: ['Steppenlanzenreiter schon in der Feudalzeit, günstiger: 100 E / 250 G', 'Verbesserte Steppenlanzenreiter 500 → 350 Stein'],
      order_of_the_dragon: ['Steintürme profitieren jetzt von Siedendem Öl (Fehlerbehebung)'],
      ottomans: ['Militärschule mehr Rohstoffe (65,5 → 72/Min.)', 'Mehter: mehr Leben (180), billiger (60 G), schneller gebaut (25 Sek.)'],
      rus: ['Kreml-Aufgebot zeigt jetzt den Gesamt-Essensbedarf'],
      scots: ['Border-Reiver-Aufgebot 12 → 10 Einheiten, Fernkampfrüstung in Ritterzeit 4 → 3', 'Vieh billiger (70 E / 25 G), Vieh-Sammelbonus 20 % → 33 %', 'Kirkman 150 G → 50 E / 100 G', 'Korbschwert-Upgrade teurer (150 E / 350 G)'],
      sengoku_daimyo: ['Atakebune Leben 650 → 700', 'Daimyo-Anwesen billiger (100 / 200 / 400 Holz+Stein)', 'Tempel der Gleichheit: Ikko-Ikki schneller (25 Sek.), Techs 300 → 150 Gold', 'Shinobi-Späher Abklingzeit 120 → 90 Sek.'],
      tughlaq_dynasty: ['Plünder-Elefant schwächer (Leben + Schaden runter)', 'Heil-Elefant 150 → 120 Essen', 'Wirtschafts-Upgrades für Elefanten billiger', 'Ballisten-Elefant: Bevölkerung 4 → 3, mehr Rüstung'],
      vikings: ['Start-Schafe 5 → 3', 'Langhaus-Hof Sammelbonus 50 % → 45 %', 'Bondi 75 E/25 H → 85 E/15 H', 'Hirdman (Feudal) Nahkampfrüstung 4 → 3', 'Schildmaiden: Fernkampfrüstung 2 → 3', 'Sonnensteine teurer (75 H / 125 G)'],
      zhu_xis_legacy: ['DZ erzeugt Steuern wie bei den Chinesen', 'Meditationsgarten schneller und stärker', 'Grenadier-Schaden 12 → 13']
    }
  }
];
