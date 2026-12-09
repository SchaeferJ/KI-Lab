/* KI-Labor – Lektion 4: Wortvektoren nachschlagen und mit ihnen rechnen. */
(function (K) {
  'use strict';

  function dekodiere(b64) {
    if (typeof atob === 'function') {
      const s = atob(b64);
      const bytes = new Int8Array(s.length);
      for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i) << 24 >> 24;
      return bytes;
    }
    const buf = Buffer.from(b64, 'base64');
    return new Int8Array(buf.buffer, buf.byteOffset, buf.length);
  }

  /** Baut aus den Rohdaten (daten/woerter.js) ein Modell mit normalisierten Vektoren. */
  function lade(daten = globalThis.KILaborWoerter) {
    if (!daten) throw new Error('Wortdaten fehlen');
    const { anzahl, dim } = daten;
    const woerter = daten.woerter.split('\n');
    const anzeige = daten.anzeige.split('\n').map((a, i) => a || woerter[i]);
    const roh = dekodiere(daten.vektoren);
    const vek = new Float32Array(anzahl * dim);
    const index = new Map();
    const klein = new Map(); // kleingeschriebenes Wort → häufigste Schreibweise (Rückfall in finde)
    for (let i = 0; i < anzahl; i++) {
      const off = i * dim;
      let n = 0;
      for (let d = 0; d < dim; d++) n += roh[off + d] * roh[off + d];
      n = Math.sqrt(n) || 1;
      for (let d = 0; d < dim; d++) vek[off + d] = roh[off + d] / n;
      if (!index.has(woerter[i])) index.set(woerter[i], i);
      const kl = woerter[i].toLowerCase();
      if (!klein.has(kl)) klein.set(kl, i);
    }
    return { anzahl, dim, woerter, anzeige, vek, index, klein };
  }

  let ladend = null;
  /** Nur im Browser: lädt QUELLE per <script> nach (funktioniert auch über file://). */
  function laden() {
    if (ladend) return ladend;
    ladend = new Promise((aufloesen, ablehnen) => {
      const s = document.createElement('script');
      s.src = K.woerter.QUELLE;
      s.onload = () => { try { aufloesen(lade()); } catch (e) { ablehnen(e); } };
      s.onerror = () => ablehnen(new Error('Wortdaten konnten nicht geladen werden'));
      document.head.appendChild(s);
    });
    return ladend;
  }

  function transliteriere(s) {
    return String(s).trim().replace(/\s+/g, '_')
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
      .replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss');
  }

  const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /** Index des Wortes oder −1. Kandidaten wie in werkzeuge/auszug-erzeugen.cjs; der kleinste Index gewinnt. */
  function finde(modell, eingabe) {
    const roh = String(eingabe).trim().replace(/\s+/g, '_');
    if (!roh) return -1;
    const t = transliteriere(eingabe);
    let bester = -1;
    for (const k of [roh, t, gross(t), t.toLowerCase(), gross(t.toLowerCase())]) {
      const i = modell.index.get(k);
      if (i !== undefined && (bester < 0 || i < bester)) bester = i;
    }
    if (bester < 0 && modell.klein) {
      // Rückfall für klein Getipptes wie „usa“, „new york“, „e-mail“: häufigste Schreibweise ohne Rücksicht auf Groß/klein.
      for (const k of [roh.toLowerCase(), t.toLowerCase()]) {
        const i = modell.klein.get(k);
        if (i !== undefined && (bester < 0 || i < bester)) bester = i;
      }
    }
    return bester;
  }

  /** Summe der Vektoren mit Vorzeichen, dann die k ähnlichsten Wörter (Kosinus), ohne die Eingabewörter. */
  function rechne(modell, terme, k = 5) {
    const { dim, vek } = modell;
    const gueltig = terme.filter((t) => String(t.wort).trim() !== '');
    const unbekannt = [];
    const gefunden = [];
    for (const t of gueltig) {
      const i = finde(modell, t.wort);
      if (i < 0) unbekannt.push(t.wort); else gefunden.push({ i, vorzeichen: t.vorzeichen });
    }
    if (unbekannt.length || !gefunden.length) return { ergebnisse: [], unbekannt };

    const q = new Float64Array(dim);
    for (const { i, vorzeichen } of gefunden) {
      const off = i * dim;
      for (let d = 0; d < dim; d++) q[d] += vorzeichen * vek[off + d];
    }
    let n = 0;
    for (let d = 0; d < dim; d++) n += q[d] * q[d];
    n = Math.sqrt(n) || 1;

    const aus = new Set(gefunden.map((g) => g.i));
    const beste = [];
    for (let i = 0; i < modell.anzahl; i++) {
      if (aus.has(i)) continue;
      const off = i * dim;
      let s = 0;
      for (let d = 0; d < dim; d++) s += vek[off + d] * q[d];
      s /= n;
      if (beste.length < k || s > beste[beste.length - 1].s) {
        beste.push({ i, s });
        beste.sort((a, b) => b.s - a.s);
        if (beste.length > k) beste.pop();
      }
    }
    return {
      ergebnisse: beste.map(({ i, s }) => ({ wort: modell.woerter[i], anzeige: modell.anzeige[i] || modell.woerter[i], aehnlichkeit: s })),
      unbekannt,
    };
  }

  K.woerter = { QUELLE: 'daten/woerter.js', lade, laden, transliteriere, finde, rechne };
})(globalThis.KILabor = globalThis.KILabor || {});
