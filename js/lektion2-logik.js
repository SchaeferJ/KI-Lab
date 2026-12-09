/* KI-Labor – Lektion 2 (unüberwachtes Lernen): Daten, Prüfung der Einteilung, k-Means. */
(function (K) {
  'use strict';

  /* Planet B: drei offensichtliche Gruppen (Körperform + Beine). Farben: vier ähnliche Blau-/Türkistöne,
     jede Gruppe hat jeden Ton genau einmal – die Farbe verrät die Gruppe nicht. x/y = feste Kartenpositionen,
     je Gruppe eine waagerechte Zickzack-Reihe, damit sich die Aliens auf der breiten Karte nicht überdecken. */
  const FARBEN_B = ['#38BDF8', '#2DD4BF', '#7DD3FC', '#5EEAD4'];
  const ART = { A: { form: 'rund', beine: 2 }, B: { form: 'eckig', beine: 4 }, C: { form: 'lang', beine: 6 } };
  const roh = [
    ['a1', 'A', 0, 0.145, 0.275], ['a2', 'B', 1, 0.675, 0.305], ['a3', 'C', 2, 0.425, 0.755],
    ['a4', 'A', 1, 0.195, 0.325], ['a5', 'C', 0, 0.475, 0.805], ['a6', 'B', 3, 0.725, 0.255],
    ['a7', 'A', 2, 0.245, 0.275], ['a8', 'B', 0, 0.775, 0.305], ['a9', 'C', 3, 0.525, 0.755],
    ['a10', 'B', 2, 0.825, 0.255], ['a11', 'A', 3, 0.295, 0.325], ['a12', 'C', 1, 0.575, 0.805]
  ];
  const ALIENS = roh.map(([id, gruppe, farbe, x, y]) => ({ id, gruppe, ...ART[gruppe], farbe: FARBEN_B[farbe], x, y }));

  const HINWEIS_ALLE = 'Ordne zuerst alle Aliens einer Gruppe zu.';
  const HINWEIS_ANZAHL = 'Schau noch einmal genau hin: Wie viele verschiedene Arten erkennst du?';
  const HINWEIS_MERKMAL = 'Achte auf Körperform und Beine.';

  /** gruppen: Listen von Alien-ids. Leere Gruppen werden ignoriert. */
  function pruefe(gruppen) {
    const belegt = gruppen.filter((g) => g.length > 0);
    const zugeordnet = new Set(belegt.flat());
    if (!ALIENS.every((a) => zugeordnet.has(a.id))) return { ok: false, hinweis: HINWEIS_ALLE };
    if (belegt.length !== 3) return { ok: false, hinweis: HINWEIS_ANZAHL };
    const gruppeVon = Object.fromEntries(ALIENS.map((a) => [a.id, a.gruppe]));
    const rein = belegt.every((g) => new Set(g.map((id) => gruppeVon[id])).size === 1);
    if (!rein) return { ok: false, hinweis: HINWEIS_MERKMAL };
    return { ok: true, hinweis: null };
  }

  const abstand2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  const r3 = (v) => Math.round(v * 1000) / 1000;

  function ordneZu(punkte, zentren) {
    const zuordnung = {};
    for (const p of punkte) {
      let beste = 0;
      for (let j = 1; j < zentren.length; j++) if (abstand2(p, zentren[j]) < abstand2(p, zentren[beste])) beste = j;
      zuordnung[p.id] = beste;
    }
    return zuordnung;
  }

  /**
   * k-Means (Lloyd). Startzentren: zufällige Orte auf der Karte (über rng), nicht zu dicht beieinander und
   * jedes mit mindestens einem nächstgelegenen Punkt (sonst neu ziehen). So sieht man in der Visualisierung,
   * wie die Zentren zu ihren Gruppen wandern.
   * Ergebnis: schritte[0] = Start, danach je Runde neue Zentren + Zuordnung, bis sich nichts mehr ändert.
   */
  function kMeans(punkte, k, rng) {
    const MIN_ABSTAND2 = 0.35 ** 2;
    let zentren = [];
    for (let versuch = 0; versuch < 500; versuch++) {
      zentren = Array.from({ length: k }, () => ({ x: r3(0.1 + rng() * 0.8), y: r3(0.1 + rng() * 0.8) }));
      const weit = zentren.every((a, i) => zentren.every((b, j) => i === j || abstand2(a, b) >= MIN_ABSTAND2));
      const belegt = new Set(Object.values(ordneZu(punkte, zentren))).size === k;
      if (weit && belegt) break;
    }
    let zuordnung = ordneZu(punkte, zentren);
    const schritte = [{ zentren, zuordnung }];
    for (let runde = 0; runde < 50; runde++) {
      const neu = zentren.map((z, j) => {
        const mitglieder = punkte.filter((p) => zuordnung[p.id] === j);
        if (mitglieder.length === 0) return z; // leeres Cluster bleibt stehen
        return {
          x: r3(mitglieder.reduce((s, p) => s + p.x, 0) / mitglieder.length),
          y: r3(mitglieder.reduce((s, p) => s + p.y, 0) / mitglieder.length)
        };
      });
      const neueZuordnung = ordneZu(punkte, neu);
      const geaendert = punkte.some((p) => neueZuordnung[p.id] !== zuordnung[p.id]);
      zentren = neu;
      zuordnung = neueZuordnung;
      schritte.push({ zentren, zuordnung });
      if (!geaendert) break;
    }
    return { schritte };
  }

  K.l2 = { ALIENS, FARBEN_B, pruefe, kMeans, HINWEIS_ALLE, HINWEIS_ANZAHL, HINWEIS_MERKMAL };
})(globalThis.KILabor = globalThis.KILabor || {});
