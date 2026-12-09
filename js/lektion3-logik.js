/* KI-Labor – Lektion 3 (bestärkendes Lernen): Begrüßung lernen. Daten, Bewertung, Epsilon-Greedy. */
(function (K) {
  'use strict';

  const FARBEN = ['rot', 'blau', 'gelb'];
  const GESTEN = ['winken', 'verbeugen', 'huepfen'];
  // Willkürlich: je Farbe eine beste, eine gute und eine schlechte Geste
  const REAKTION = {
    rot: { winken: 'begeistert', verbeugen: 'freundlich', huepfen: 'beleidigt' },
    blau: { huepfen: 'begeistert', winken: 'freundlich', verbeugen: 'beleidigt' },
    gelb: { verbeugen: 'begeistert', huepfen: 'freundlich', winken: 'beleidigt' }
  };
  const PUNKTE = { begeistert: 2, freundlich: 1, beleidigt: -1 };

  /** 15 Begegnungen: jede Farbe 5-mal, gemischt. */
  function folge(rng) {
    return K.mischen(FARBEN.flatMap((f) => Array(5).fill(f)), rng);
  }

  /** Gewertet werden die letzten 5 Begegnungen; bestanden ab 4-mal „begeistert“. */
  function bewerte(reaktionen) {
    const begeistertLetzte5 = reaktionen.slice(-5).filter((r) => r === 'begeistert').length;
    return { bestanden: begeistertLetzte5 >= 4, begeistertLetzte5 };
  }

  const leereWerte = () => Object.fromEntries(FARBEN.map((f) => [f, Object.fromEntries(GESTEN.map((g) => [g, 0]))]));
  const kopie = (w) => Object.fromEntries(FARBEN.map((f) => [f, { ...w[f] }]));

  /**
   * Epsilon-Greedy: Mit Wahrscheinlichkeit ε eine zufällige Geste (erkunden), sonst die bisher beste (nutzen).
   * ε fällt je Farbe mit der Zahl ihrer bisherigen Begegnungen von 1 auf 0,05 (ε = max(0,05; 1 − Begegnungen/11)).
   * Erfahrungswert = Durchschnitt der bisher erhaltenen Punkte.
   */
  function kiSpiel(rng, runden = 50) {
    const werte = leereWerte();
    const anzahl = leereWerte();
    const verlauf = [];
    let block = [];
    for (let t = 0; t < runden; t++) {
      if (block.length === 0) block = K.mischen(FARBEN, rng);
      const farbe = block.shift();
      const begegnungen = GESTEN.reduce((s, g) => s + anzahl[farbe][g], 0);
      const epsilon = Math.max(0.05, 1 - begegnungen / 11);
      const erkunden = rng() < epsilon;
      let geste;
      if (erkunden) {
        geste = GESTEN[Math.floor(rng() * GESTEN.length)];
      } else {
        const bester = Math.max(...GESTEN.map((g) => werte[farbe][g]));
        const kandidaten = GESTEN.filter((g) => werte[farbe][g] === bester);
        geste = kandidaten.length === 1 ? kandidaten[0] : kandidaten[Math.floor(rng() * kandidaten.length)];
      }
      const reaktion = REAKTION[farbe][geste];
      anzahl[farbe][geste]++;
      werte[farbe][geste] += (PUNKTE[reaktion] - werte[farbe][geste]) / anzahl[farbe][geste];
      verlauf.push({ farbe, geste, reaktion, erkunden, werte: kopie(werte) });
    }
    return verlauf;
  }

  K.l3 = { FARBEN, GESTEN, REAKTION, PUNKTE, folge, bewerte, kiSpiel };
})(globalThis.KILabor = globalThis.KILabor || {});
