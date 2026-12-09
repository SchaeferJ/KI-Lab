'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../../daten/woerter.js');
const W = globalThis.KILaborWoerter;

test('woerter.js: Anzahl, Zeilen und Vektorlänge passen zusammen', () => {
  assert.ok(W.anzahl >= 50000, `anzahl ${W.anzahl}`);
  assert.equal(W.dim, 300);
  assert.equal(W.woerter.split('\n').length, W.anzahl);
  assert.equal(W.anzeige.split('\n').length, W.anzahl);
  assert.equal(Buffer.from(W.vektoren, 'base64').length, W.anzahl * 300);
});

test('woerter.js: enthält die Wörter der Lektion, Anzeige mit Umlauten', () => {
  const woerter = W.woerter.split('\n');
  const anzeige = W.anzeige.split('\n');
  for (const w of ['Reinigungskraft', 'Kombinationsgabe', 'Feinfuehligkeit', 'Prag', 'Mailand', 'Koenigin', 'Bundesrepublik_Deutschland']) {
    assert.ok(woerter.includes(w), w);
  }
  assert.equal(anzeige[woerter.indexOf('Koenigin')], 'Königin');
});
