// =====================================================================
//  BUILD ORDERS – hier kommen alle festen Builds rein.
//  Neuen Build einfach als weiteren Block { ... }, unten anhängen.
//  (Komma zwischen den Blöcken nicht vergessen!)
//
//  res: [Essen, Holz, Gold]  → Verteilung der Vills NACH dem Schritt
//  key: true                 → wichtiger Moment (grau hinterlegt)
//  Icons: play, user, house, gold, wood, moon, up, shield, target,
//         sprout, gift, hammer, swords, flag, coins, castle, food, clock
// =====================================================================

window.BUILDS = [
  {
    id: "ayyubiden-bogen-raider-rammen",
    civ: "Ayyubiden",
    title: "Bogen + Raider → 3 Rammen Push",
    goal: "~9:30: 25 Einheiten + 3 Rammen",
    rules: [
      { icon: "house", title: "Regel 1", text: "DZ baut immer Vills" },
      { icon: "house", title: "Regel 2", text: "3 unter Limit = Haus" },
      { icon: "target", title: "Ziel ~9:30", text: "25 Einheiten + 3 Rammen" }
    ],
    sections: [
      {
        title: "Dunkle Zeit", time: "0:00 – 3:00", icon: "moon",
        steps: [
          { label: "Start 6", time: "0:00", icon: "play", text: "4 bauen Mühle an Beeren → Beeren, 2 auf Schafe. Scout treibt Schafe zum DZ", res: [6, 0, 0] },
          { label: "Vill 7", icon: "user", text: "Schafe", res: [7, 0, 0] },
          { label: "Vill 8", icon: "gold", text: "Baut Goldlager → Gold", res: [7, 0, 1] },
          { label: "Vill 9", icon: "user", text: "Gold", res: [7, 0, 2] },
          { label: "Vill 10", icon: "house", text: "Baut Haus 1 → Gold", res: [7, 0, 3] },
          { label: "Vill 11", icon: "wood", text: "Baut Holzlager → Holz", res: [7, 1, 3] },
          { label: "Vill 12–15", icon: "user", text: "Holz", res: [7, 5, 3] },
          { label: "Vill 16", icon: "house", text: "Baut Haus 2 → Holz", res: [7, 6, 3] },
          { label: "Vill 17", icon: "user", text: "Holz", res: [7, 7, 3] }
        ]
      },
      {
        title: "Aufstieg", time: "ca. 3:00", icon: "up",
        steps: [
          { label: "400 E + 200 G", time: "~3:00", icon: "castle", text: "Military Wing → Reinforcement. 3 Holz-Vills bauen ihn. DZ baut weiter Vills!", res: [7, 7, 3], key: true }
        ]
      },
      {
        title: "Feudalzeit", time: "ab ca. 3:50", icon: "shield",
        steps: [
          { label: "Feudal", time: "~3:50", icon: "target", text: "Flügel-Bauer bauen Schießanlage 1 + 2 → zurück ins Holz. Ab jetzt Bogenschützen nonstop", res: [7, 7, 3], key: true },
          { label: "sofort", icon: "wood", text: "Holz-Upgrade im Holzlager", res: [7, 7, 3] },
          { label: "+15 Sek.", icon: "gift", text: "1. gratis Desert Raider (dann alle 2 Min. einer)", res: [7, 7, 3] },
          { label: "Vill 18–20", icon: "user", text: "Holz", res: [7, 10, 3] },
          { label: "Vill 21–22", icon: "user", text: "Gold", res: [7, 10, 5] },
          { label: "Vill 23–25", icon: "user", text: "Essen (Beeren oder Mühle an Hirschen)", res: [10, 10, 5] },
          { label: "Schmiede", time: "~5:45", icon: "hammer", text: "1 Holz-Vill baut Schmiede → Steeled Arrow", res: [10, 10, 5], key: true },
          { label: "Vill 26–29", icon: "user", text: "Holz", res: [10, 14, 5] },
          { label: "Vill 30", icon: "user", text: "Gold", res: [10, 14, 6] },
          { label: "Anlage 3", time: "~6:30", icon: "target", text: "1 Holz-Vill baut Schießanlage 3 → Desert Raider", res: [10, 14, 6] },
          { label: "Beeren leer", icon: "sprout", text: "Beeren-Vills bauen Farmen (je 75 Holz)", res: [10, 14, 6] },
          { label: "Upgrade 2", time: "~7:30", icon: "shield", text: "Iron Undermesh (vs. Bogen) oder Fitted Leatherwork (vs. Reiter/MaA)", res: [10, 14, 6] },
          { label: "Vill 31–33", icon: "user", text: "2 Essen, 1 Holz", res: [12, 15, 6] },
          { label: "Holz sparen", time: "~8:00", icon: "coins", text: "600 Holz für 3 Rammen zurücklegen", res: [12, 15, 6], key: true }
        ]
      },
      {
        title: "Angriff", time: "ca. 9:00 – 9:30", icon: "swords",
        steps: [
          { label: "Sammeln", time: "~9:00", icon: "flag", text: "Alle Sammelpunkte auf einen Ort, Push mit Freunden zeitgleich", res: [12, 15, 6] },
          { label: "Vor der Basis", icon: "swords", text: "3 Raider/Bogenschützen markieren → 3 Rammen bauen", res: [12, 15, 6], key: true },
          { label: "Angriff", icon: "swords", text: "Rammen aufs DZ, Bogenschützen schießen alles ab, was die Rammen angreift", res: [12, 15, 6] },
          { label: "Daheim", icon: "house", text: "Vills bis ~40, Häuser, Sammelpunkt auf Armee. Castle erst danach", res: [12, 15, 6] }
        ]
      }
    ],
    checks: [
      { time: "5:00", text: "~21 Vills, 2 Schießanlagen laufen" },
      { time: "7:00", text: "~28 Vills, ~10 Einheiten" },
      { time: "9:00", text: "~33 Vills, 22–25 Einheiten, 600 Holz" }
    ]
  }
];
