'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../../js/kern.js');
require('../../js/lektion3-logik.js');
const K = globalThis.KILabor;
const { FARBEN, GESTEN, REAKTION, PUNKTE, folge, bewerte, kiSpiel } = K.l3;

test('Reaktionstabelle: je Farbe jede Reaktion einmal, jede Geste genau einmal „begeistert“', () => {
  assert.deepEqual(FARBEN, ['rot', 'blau', 'gelb']);
  assert.deepEqual(GESTEN, ['winken', 'verbeugen', 'huepfen']);
  assert.deepEqual(PUNKTE, { begeistert: 2, freundlich: 1, beleidigt: -1 });
  for (const f of FARBEN) {
    assert.deepEqual(GESTEN.map((g) => REAKTION[f][g]).sort(), ['begeistert', 'beleidigt', 'freundlich']);
  }
  for (const g of GESTEN) assert.equal(FARBEN.filter((f) => REAKTION[f][g] === 'begeistert').length, 1);
  assert.equal(REAKTION.rot.winken, 'begeistert');
  assert.equal(REAKTION.blau.huepfen, 'begeistert');
  assert.equal(REAKTION.gelb.verbeugen, 'begeistert');
});

test('folge: 15 Begegnungen, jede Farbe 5-mal, reproduzierbar', () => {
  const a = folge(K.zufall(303)), b = folge(K.zufall(303));
  assert.equal(a.length, 15);
  for (const f of FARBEN) assert.equal(a.filter((x) => x === f).length, 5);
  assert.deepEqual(a, b);
});

test('bewerte: bestanden ab 4 „begeistert“ in den letzten 5', () => {
  const gut = [...Array(11).fill('beleidigt'), ...Array(4).fill('begeistert'), 'freundlich'];
  assert.deepEqual(bewerte(gut), { bestanden: true, begeistertLetzte5: 4 });
  const knapp = [...Array(10).fill('begeistert'), 'beleidigt', 'begeistert', 'freundlich', 'begeistert', 'begeistert'];
  assert.deepEqual(bewerte(knapp), { bestanden: false, begeistertLetzte5: 3 });
});

test('kiSpiel: Epsilon-Greedy erkundet erst und findet dann die beste Geste je Farbe', () => {
  const a = kiSpiel(K.zufall(303)), b = kiSpiel(K.zufall(303));
  assert.deepEqual(a, b);
  assert.equal(a.length, 50);
  assert.ok(a.slice(0, 10).filter((r) => r.erkunden).length >= 5, 'erkundet am Anfang');
  assert.ok(a.slice(-10).filter((r) => r.reaktion === 'begeistert').length >= 8, 'am Ende meist begeistert');
  for (const r of a) assert.equal(r.reaktion, REAKTION[r.farbe][r.geste]);
  const werte = a[a.length - 1].werte;
  for (const f of FARBEN) {
    const beste = GESTEN.find((g) => REAKTION[f][g] === 'begeistert');
    for (const g of GESTEN) if (g !== beste) assert.ok(werte[f][beste] > werte[f][g], `${f}: ${beste} vor ${g}`);
  }
  // werte ist eine Kopie je Runde
  assert.notEqual(a[0].werte, a[1].werte);
  assert.notEqual(a[0].werte.rot, a[1].werte.rot);
});
