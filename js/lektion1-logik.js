/* KI-Labor – Lektion 1 (überwachtes Lernen): Daten und Lernverfahren.
   Entscheidend sind Augen und Finger; Farbe und Muster sind Ablenker (Lateinisches Quadrat). */
(function (K) {
  'use strict';

  const SPEZIES = ['Zorb', 'Quib', 'Flink'];
  const REGELN = { Zorb: { augen: 1, finger: 4 }, Quib: { augen: 2, finger: 2 }, Flink: { augen: 3, finger: 3 } };
  const MERKMALE = ['augen', 'finger', 'farbe', 'muster'];

  const alien = (id, spezies, farbe, muster, extra) => Object.assign({ id, spezies, ...REGELN[spezies], farbe, muster }, extra);

  const TRAINING = [
    alien('z1', 'Zorb', 'gruen', 'punkte'), alien('z2', 'Zorb', 'violett', 'streifen'), alien('z3', 'Zorb', 'orange', 'keins'),
    alien('q1', 'Quib', 'gruen', 'streifen'), alien('q2', 'Quib', 'violett', 'keins'), alien('q3', 'Quib', 'orange', 'punkte'),
    alien('f1', 'Flink', 'gruen', 'keins'), alien('f2', 'Flink', 'violett', 'punkte'), alien('f3', 'Flink', 'orange', 'streifen')
  ];

  const TEST = [
    alien('t1', 'Zorb', 'gruen', 'punkte'),
    alien('t2', 'Zorb', 'violett', 'keins', { taeuscht: 'Quib' }),
    alien('t3', 'Quib', 'orange', 'punkte'),
    alien('t4', 'Quib', 'gruen', 'keins', { taeuscht: 'Flink' }),
    alien('t5', 'Flink', 'violett', 'punkte'),
    alien('t6', 'Flink', 'orange', 'streifen')
  ];

  const KI_REIHENFOLGE = ['z1', 'q1', 'f1', 'z2', 'q2', 'f2', 'z3', 'q3', 'f3'];

  /**
   * Wie gut sagt jedes Merkmal allein die Spezies der gesehenen Beispiele voraus?
   * treffer = Σ_wert max_spezies anzahl(wert, spezies) / n; wichtigkeit = (treffer − 1/3) / (2/3), auf [0,1] begrenzt.
   * Ganzzahlig gerechnet: (3·summe − n) / (2·n), damit 1 und 0 exakt herauskommen.
   */
  function wichtigkeit(beispiele) {
    const n = beispiele.length;
    const w = {};
    for (const f of MERKMALE) {
      if (n === 0) { w[f] = 0; continue; }
      const zaehler = new Map(); // wert → Map(spezies → anzahl)
      for (const b of beispiele) {
        if (!zaehler.has(b[f])) zaehler.set(b[f], new Map());
        const proSpezies = zaehler.get(b[f]);
        proSpezies.set(b.spezies, (proSpezies.get(b.spezies) || 0) + 1);
      }
      let summe = 0;
      for (const proSpezies of zaehler.values()) summe += Math.max(...proSpezies.values());
      w[f] = Math.min(1, Math.max(0, (3 * summe - n) / (2 * n)));
    }
    return w;
  }

  /** Ähnlichstes Beispiel nach gewichteter Übereinstimmung (Gleichstand: das erste); Ergebnis ist dessen Spezies. */
  function klassifiziere(a, beispiele) {
    const w = wichtigkeit(beispiele);
    let beste = null, besterWert = -1;
    for (const b of beispiele) {
      let wert = 0;
      for (const f of MERKMALE) if (a[f] === b[f]) wert += w[f];
      if (wert > besterWert) { besterWert = wert; beste = b; }
    }
    return beste ? beste.spezies : null;
  }

  K.l1 = { SPEZIES, REGELN, MERKMALE, TRAINING, TEST, KI_REIHENFOLGE, wichtigkeit, klassifiziere };
})(globalThis.KILabor = globalThis.KILabor || {});
