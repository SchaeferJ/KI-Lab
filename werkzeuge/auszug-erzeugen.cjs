'use strict';
/* Erzeugt daten/woerter.js: einen Auszug aus den German Word Embeddings (word2vec-Binärformat).
   Aufruf: node werkzeuge/auszug-erzeugen.cjs [--anzahl 50000]
   Wortschatz = die häufigsten Wörter ∪ Eingabewörter der Rechnungen ∪ Top-10 jeder Rechnung im vollen Modell
   ∪ weibliche/männliche Gegenformen dieser Wörter, sofern im vollen Modell (gegenformen).
   Vektoren: normalisiert, dann als Int8 (round(v · 127 / max|v|)), Base64.
   Selbstprüfung: Top-5 jeder Rechnung im quantisierten Auszug = Top-5 im vollen Modell. */
const fs = require('fs');
const path = require('path');
const { zurueck, hin } = require('./umlaute.cjs');

const WURZEL = path.resolve(__dirname, '..');
const MODELL = path.join(__dirname, 'modell', 'german.model');
const RECHNUNGEN = path.join(__dirname, 'rechnungen.json');
const ZIEL = path.join(WURZEL, 'daten', 'woerter.js');
const TOLERANZ = 0.001;

function argAnzahl() {
  const i = process.argv.indexOf('--anzahl');
  return i > 0 ? Number(process.argv[i + 1]) : 50000;
}

/** Lädt das Modell; Vektoren werden normalisiert. index: Wort → erster Index. */
function lade(pfad) {
  const buf = fs.readFileSync(pfad);
  let pos = buf.indexOf(0x0a);
  const [N, D] = buf.toString('utf8', 0, pos).trim().split(/\s+/).map(Number);
  pos += 1;
  const woerter = new Array(N);
  const vek = new Float32Array(N * D);
  const index = new Map();
  for (let i = 0; i < N; i++) {
    while (buf[pos] === 0x0a) pos++;
    const leer = buf.indexOf(0x20, pos);
    const w = buf.toString('utf8', pos, leer);
    pos = leer + 1;
    const off = i * D;
    let norm = 0;
    for (let d = 0; d < D; d++) {
      const v = buf.readFloatLE(pos + d * 4);
      vek[off + d] = v;
      norm += v * v;
    }
    norm = Math.sqrt(norm) || 1;
    for (let d = 0; d < D; d++) vek[off + d] /= norm;
    pos += D * 4;
    woerter[i] = w;
    if (!index.has(w)) index.set(w, i);
  }
  return { N, D, woerter, vek, index };
}

/** Kandidaten einer Eingabe – dieselbe Regel nutzt KILabor.woerter.finde im Browser. Kleinster Index gewinnt. */
function kandidaten(eingabe) {
  const roh = eingabe.trim().replace(/\s+/g, '_');
  const t = hin(eingabe);
  const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  return [roh, t, gross(t), t.toLowerCase(), gross(t.toLowerCase())];
}
function finde(index, eingabe) {
  let bester = -1;
  for (const k of kandidaten(eingabe)) {
    const i = index.get(k);
    if (i !== undefined && (bester < 0 || i < bester)) bester = i;
  }
  return bester;
}

/**
 * Weibliche bzw. männliche Gegenformen eines großgeschriebenen Wortes in Modellschreibweise (ä = ae usw.):
 * Pilot → Pilotin, Pilotinnen; Arzt → Aerztin; Kollege → Kollegin; Feuerwehrmann → Feuerwehrfrau; und zurück.
 * Liefert nur Kandidaten – ob es sie gibt, entscheidet das volle Modell.
 */
function gegenformen(w) {
  if (!/^[A-ZÄÖÜ]/.test(w)) return [];
  const aus = new Set();
  if (w.endsWith('maenner')) aus.add(w.slice(0, -7) + 'frauen');
  else if (w.endsWith('mann')) aus.add(w.slice(0, -4) + 'frau');
  if (w.endsWith('frauen')) aus.add(w.slice(0, -6) + 'maenner');
  else if (w.endsWith('frau')) aus.add(w.slice(0, -4) + 'mann');
  if (/.innen$/.test(w) || /..in$/.test(w)) {
    const stamm = w.slice(0, w.endsWith('innen') ? -5 : -2);
    aus.add(stamm); aus.add(stamm + 'e');
  } else {
    const stamm = w.endsWith('e') ? w.slice(0, -1) : w;
    const varianten = [stamm];
    // Umlaut in Modellschreibweise: „e“ hinter a/o/u einfügen (Arzt → Aerzt, Bauer → Baeuer)
    for (let i = 0; i < stamm.length; i++)
      if (/[aouAOU]/.test(stamm[i]) && stamm[i + 1] !== 'e') varianten.push(stamm.slice(0, i + 1) + 'e' + stamm.slice(i + 1));
    for (const v of varianten) { aus.add(v + 'in'); aus.add(v + 'innen'); }
  }
  aus.delete(w);
  return [...aus];
}

/** Summe der (normalisierten) Vektoren mit Vorzeichen. holeVektor(i) liefert einen normalisierten Vektor. */
function anfrage(D, terme, holeVektor) {
  const q = new Float64Array(D);
  for (const { vorzeichen, i } of terme) {
    const v = holeVektor(i);
    for (let d = 0; d < D; d++) q[d] += vorzeichen * v[d];
  }
  let n = 0;
  for (let d = 0; d < D; d++) n += q[d] * q[d];
  n = Math.sqrt(n) || 1;
  for (let d = 0; d < D; d++) q[d] /= n;
  return q;
}

/** Top-k nach Kosinus über die ersten anzahl Vektoren (vek normalisiert), ohne die Indizes in aus. */
function topK(vek, D, anzahl, q, k, aus) {
  const beste = [];
  for (let i = 0; i < anzahl; i++) {
    if (aus.has(i)) continue;
    const off = i * D;
    let s = 0;
    for (let d = 0; d < D; d++) s += vek[off + d] * q[d];
    if (beste.length < k || s > beste[beste.length - 1].wert) {
      beste.push({ i, wert: s });
      beste.sort((a, b) => b.wert - a.wert);
      if (beste.length > k) beste.pop();
    }
  }
  return beste;
}

/** Vergleicht Top-5 (Auszug) mit Top-6 (voll); benachbarte Plätze dürfen bei Fast-Gleichstand (< TOLERANZ) tauschen. */
function gleich(auszug, voll) {
  const A = auszug.slice(0, 5).map((x) => x.wort), B = voll.map((x) => x.wort);
  for (let i = 0; i < 5; i++) {
    if (A[i] === B[i]) continue;
    const getauscht = A[i] === B[i + 1] && (i + 1 >= 5 || A[i + 1] === B[i]);
    if (getauscht && Math.abs(voll[i].wert - voll[i + 1].wert) < TOLERANZ) { i++; continue; }
    return false;
  }
  return true;
}

function main() {
  const anzahl = argAnzahl();
  if (!fs.existsSync(MODELL)) {
    console.error(`Modell fehlt: ${MODELL}\nHerunterladen: curl -L -o werkzeuge/modell/german.model https://cloud.devmount.de/d2bc5672c523b086/german.model`);
    process.exit(1);
  }
  const t0 = Date.now();
  const m = lade(MODELL);
  console.log(`Modell geladen: ${m.N} Wörter × ${m.D} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  const D = m.D;
  const rechnungen = JSON.parse(fs.readFileSync(RECHNUNGEN, 'utf8'));

  // 1) Eingaben auflösen und Top-10 im vollen Modell
  const wahl = new Set();
  for (let i = 0; i < Math.min(anzahl, m.N); i++) wahl.add(i);
  const vollErgebnisse = rechnungen.map((r) => {
    const terme = r.terme.map(([z, w]) => {
      const i = finde(m.index, w);
      if (i < 0) throw new Error(`Wort nicht im Modell: ${w}`);
      return { vorzeichen: z === '-' ? -1 : 1, i, wort: w };
    });
    terme.forEach((t) => wahl.add(t.i));
    const q = anfrage(D, terme, (i) => m.vek.subarray(i * D, (i + 1) * D));
    const top = topK(m.vek, D, m.N, q, 10, new Set(terme.map((t) => t.i)));
    top.forEach((t) => wahl.add(t.i));
    return { terme, top: top.map((t) => ({ wort: m.woerter[t.i], wert: t.wert })) };
  });

  // 1b) Gegenformen (v. a. Berufe: Pilot ↔ Pilotin) aus dem vollen Modell ergänzen. Sonst fehlen seltenere weibliche
  //     Formen, und freie Rechnungen im Spielfeld zeigen einen Bias, den das volle Modell nicht hat.
  let ergaenzt = 0;
  for (const i of [...wahl]) {
    for (const g of gegenformen(m.woerter[i])) {
      const j = m.index.get(g);
      if (j !== undefined && !wahl.has(j)) { wahl.add(j); ergaenzt++; }
    }
  }
  console.log(`Gegenformen ergänzt: ${ergaenzt}`);

  // 2) Auszug in Häufigkeitsreihenfolge, quantisieren
  const liste = [...wahl].sort((a, b) => a - b);
  const n = liste.length;
  const int8 = new Int8Array(n * D);
  const deq = new Float32Array(n * D); // wie im Browser: Int8 → Float → normalisieren
  liste.forEach((idx, j) => {
    const off = idx * D;
    let mx = 0;
    for (let d = 0; d < D; d++) mx = Math.max(mx, Math.abs(m.vek[off + d]));
    let norm = 0;
    for (let d = 0; d < D; d++) {
      const q = Math.round(m.vek[off + d] * 127 / mx);
      int8[j * D + d] = q;
      norm += q * q;
    }
    norm = Math.sqrt(norm) || 1;
    for (let d = 0; d < D; d++) deq[j * D + d] = int8[j * D + d] / norm;
  });
  const auszugWoerter = liste.map((i) => m.woerter[i]);
  const auszugIndex = new Map();
  auszugWoerter.forEach((w, j) => { if (!auszugIndex.has(w)) auszugIndex.set(w, j); });

  // 3) Selbstprüfung
  let fehler = 0;
  rechnungen.forEach((r, k) => {
    const name = r.terme.map(([z, w]) => `${z}${w}`).join(' ');
    const terme = r.terme.map(([z, w]) => ({ vorzeichen: z === '-' ? -1 : 1, i: finde(auszugIndex, w) }));
    if (terme.some((t) => t.i < 0)) { console.log(`FEHLT  ${name}`); fehler++; return; }
    const q = anfrage(D, terme, (i) => deq.subarray(i * D, (i + 1) * D));
    const top = topK(deq, D, n, q, 6, new Set(terme.map((t) => t.i))).map((t) => ({ wort: auszugWoerter[t.i], wert: t.wert }));
    const voll = vollErgebnisse[k].top.slice(0, 6);
    const ok = gleich(top, voll);
    if (!ok) fehler++;
    console.log(`${ok ? 'ok    ' : 'ABWEICHUNG'} ${name} → ${top.slice(0, 5).map((t) => t.wort).join(', ')}` +
      (ok ? '' : `\n         voll: ${voll.slice(0, 5).map((t) => `${t.wort} ${t.wert.toFixed(4)}`).join(', ')}`));
  });

  // 4) Datei schreiben
  const anzeige = auszugWoerter.map((w) => { const z = zurueck(w); return z === w ? '' : z; });
  const inhalt =
    '/* KI-Labor – Auszug aus den „German Word Embeddings“ (github.com/devmount/GermanWordEmbeddings),\n' +
    '   erzeugt von werkzeuge/auszug-erzeugen.cjs. Nicht von Hand bearbeiten. */\n' +
    'globalThis.KILaborWoerter = {\n' +
    `  anzahl: ${n},\n  dim: ${D},\n` +
    `  woerter: ${JSON.stringify(auszugWoerter.join('\n'))},\n` +
    `  anzeige: ${JSON.stringify(anzeige.join('\n'))},\n` +
    `  vektoren: "${Buffer.from(int8.buffer).toString('base64')}"\n};\n`;
  fs.mkdirSync(path.dirname(ZIEL), { recursive: true });
  fs.writeFileSync(ZIEL, inhalt);
  const mb = (fs.statSync(ZIEL).size / 1024 / 1024).toFixed(1);
  console.log(`\n${n} Wörter, ${mb} MB → ${path.relative(WURZEL, ZIEL)}`);
  if (fehler) { console.error(`${fehler} Rechnung(en) weichen ab.`); process.exit(1); }
  console.log('Selbstprüfung: alle Rechnungen ok.');
}

if (require.main === module) main();
module.exports = { kandidaten, finde, gegenformen };
