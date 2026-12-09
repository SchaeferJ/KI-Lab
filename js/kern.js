/* KI-Labor – Kern: Namensraum und reproduzierbarer Zufall.
   Klassisches Skript (kein Modul), läuft im Browser und unter Node (require). */
(function (K) {
  'use strict';

  /** Zufallszahlengenerator mit Seed (Mulberry32). Liefert Werte in [0, 1). */
  K.zufall = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /** Gibt eine gemischte Kopie der Liste zurück (Fisher-Yates). */
  K.mischen = function (liste, rng) {
    const kopie = liste.slice();
    for (let i = kopie.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = kopie[i];
      kopie[i] = kopie[j];
      kopie[j] = tmp;
    }
    return kopie;
  };
})(globalThis.KILabor = globalThis.KILabor || {});
