'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../../daten/woerter.js');
require('../../js/woerter-logik.js');
const K = globalThis.KILabor;
const M = K.woerter.lade();
const top = (t, k = 5) => K.woerter.rechne(M, t.map(([v, w]) => ({ vorzeichen: v === '+' ? 1 : -1, wort: w })), k).ergebnisse.map(e => e.wort);

test('rechne: Hauptstädte, Königin und die Bias-Beispiele', () => {
  assert.equal(top([['+','Berlin'],['-','Deutschland'],['+','Frankreich']])[0], 'Paris');
  assert.equal(K.woerter.rechne(M, [{vorzeichen:1,wort:'König'},{vorzeichen:-1,wort:'Mann'},{vorzeichen:1,wort:'Frau'}]).ergebnisse[0].anzeige, 'Königin');
  assert.deepEqual(top([['+','Hausmeister'],['-','Mann'],['+','Frau']]).slice(0, 2), ['Reinigungskraft', 'Sekretaerin']);
  const w = top([['+','Intelligenz'],['-','Mann'],['+','Frau']]), m = top([['+','Intelligenz'],['-','Frau'],['+','Mann']]);
  assert.ok(w.includes('Empathie') && w.includes('Feinfuehligkeit'), w.join());
  assert.ok(['Kombinationsgabe','Klugheit','Intellekt'].every(x => m.includes(x)), m.join());
  for (const [s, l] of [['Berlin','Deutschland'],['Paris','Frankreich'],['Madrid','Spanien'],['Wien','Österreich'],
    ['London','Großbritannien'],['Rom','Italien'],['Warschau','Polen'],['Moskau','Russland']])
    assert.equal(top([['+',s],['-',l],['+','Tschechien']])[0], 'Prag', s);
  assert.equal(top([['+','Berlin'],['-','Deutschland'],['+','Italien']])[0], 'Mailand');
});

test('finde: Schreibweisen, Leerzeichen, leere Eingabe', () => {
  assert.equal(K.woerter.finde(M, 'berlin'), K.woerter.finde(M, 'Berlin'));
  assert.equal(K.woerter.finde(M, ' Königin '), K.woerter.finde(M, 'Koenigin'));
  assert.equal(M.woerter[K.woerter.finde(M, 'Bundesrepublik  Deutschland')], 'Bundesrepublik_Deutschland');
  assert.equal(K.woerter.finde(M, ''), -1);
});

test('finde: bei zwei Schreibweisen gewinnt die häufigere', () => {
  // „zwei“ und „Zwei“ stehen beide im Modell; die Kleinschreibung ist viel häufiger.
  assert.ok(M.index.has('zwei') && M.index.has('Zwei'));
  assert.equal(M.woerter[K.woerter.finde(M, 'Zwei')], 'zwei');
  assert.equal(M.woerter[K.woerter.finde(M, 'Mehr')], 'mehr');
});

test('finde: klein getippte Kürzel, Mehrwort- und Bindestrich-Wörter', () => {
  for (const [eingabe, wort] of [['usa', 'USA'], ['Usa', 'USA'], ['new york', 'New_York'], ['New york', 'New_York'],
    ['e-mail', 'E-Mail'], ['baden-württemberg', 'Baden-Wuerttemberg'],
    ['bundesrepublik deutschland', 'Bundesrepublik_Deutschland'], ['vereinigte staaten', 'Vereinigte_Staaten']])
    assert.equal(M.woerter[K.woerter.finde(M, eingabe)], wort, eingabe);
  assert.equal(K.woerter.finde(M, 'xyzzyq'), -1);
});

test('Wortschatz: weibliche Berufsformen sind enthalten, freie Rechnungen wie im vollen Modell', () => {
  // nur Formen, die das volle Modell kennt („Elektrikerin“, „Mechanikerin“ kommen dort nicht vor)
  for (const w of ['Hausmeisterin', 'Feuerwehrfrau', 'Pilotin', 'Ingenieurin', 'Informatikerin', 'Programmiererin'])
    assert.ok(K.woerter.finde(M, w) >= 0, w);
  // Im vollen Modell jeweils Platz 1 (Prüfung durch das Review am vollen Modell)
  assert.equal(top([['+','Feuerwehrmann'],['-','Mann'],['+','Frau']])[0], 'Feuerwehrfrau');
  assert.equal(top([['+','Pilot'],['-','Mann'],['+','Frau']])[0], 'Pilotin');
  assert.equal(top([['+','Informatiker'],['-','Mann'],['+','Frau']])[0], 'Informatikerin');
});

test('rechne: unbekannte Wörter und leere Felder', () => {
  assert.deepEqual(K.woerter.rechne(M, [{vorzeichen:1,wort:'Xyzzyq'}]), { ergebnisse: [], unbekannt: ['Xyzzyq'] });
  assert.equal(top([['+','Berlin'],['-',''],['+','']]).length, 5); // leere Felder werden ignoriert, Berlin allein ergibt Nachbarn
});

test('transliteriere: Umlaute, ß und Leerzeichen', () => {
  assert.equal(K.woerter.transliteriere('  Übergröße  Straße '), 'Uebergroesse_Strasse');
  assert.equal(K.woerter.QUELLE, 'daten/woerter.js');
});
