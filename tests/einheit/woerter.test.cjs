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

test('rechne: unbekannte Wörter und leere Felder', () => {
  assert.deepEqual(K.woerter.rechne(M, [{vorzeichen:1,wort:'Xyzzyq'}]), { ergebnisse: [], unbekannt: ['Xyzzyq'] });
  assert.equal(top([['+','Berlin'],['-',''],['+','']]).length, 5); // leere Felder werden ignoriert, Berlin allein ergibt Nachbarn
});

test('transliteriere: Umlaute, ß und Leerzeichen', () => {
  assert.equal(K.woerter.transliteriere('  Übergröße  Straße '), 'Uebergroesse_Strasse');
  assert.equal(K.woerter.QUELLE, 'daten/woerter.js');
});
