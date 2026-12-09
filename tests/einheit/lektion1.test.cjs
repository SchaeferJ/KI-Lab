'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../../js/kern.js');
require('../../js/lektion1-logik.js');
const { SPEZIES, REGELN, TRAINING, TEST, KI_REIHENFOLGE, wichtigkeit, klassifiziere } = globalThis.KILabor.l1;

const FARBEN = ['gruen', 'orange', 'violett'];
const MUSTER = ['keins', 'punkte', 'streifen'];

test('Trainingsdaten: Lateinisches Quadrat aus Farbe und Muster, Augen und Finger nach Regel', () => {
  assert.deepEqual(SPEZIES, ['Zorb', 'Quib', 'Flink']);
  assert.deepEqual(REGELN, { Zorb: { augen: 1, finger: 4 }, Quib: { augen: 2, finger: 2 }, Flink: { augen: 3, finger: 3 } });
  assert.equal(TRAINING.length, 9);
  for (const s of SPEZIES) {
    const eigene = TRAINING.filter((a) => a.spezies === s);
    assert.equal(eigene.length, 3);
    for (const a of eigene) {
      assert.equal(a.augen, REGELN[s].augen);
      assert.equal(a.finger, REGELN[s].finger);
    }
    assert.deepEqual(eigene.map((a) => a.farbe).sort(), FARBEN);
    assert.deepEqual(eigene.map((a) => a.muster).sort(), MUSTER);
  }
  assert.equal(new Set(TRAINING.map((a) => a.farbe + '/' + a.muster)).size, 9);
  assert.deepEqual(TRAINING.map((a) => a.id).sort(), ['f1', 'f2', 'f3', 'q1', 'q2', 'q3', 'z1', 'z2', 'z3']);
  assert.deepEqual(KI_REIHENFOLGE, ['z1', 'q1', 'f1', 'z2', 'q2', 'f2', 'z3', 'q3', 'f3']);
});

test('Testdaten: zwei je Spezies, genau t2 und t4 täuschen', () => {
  assert.equal(TEST.length, 6);
  for (const s of SPEZIES) assert.equal(TEST.filter((a) => a.spezies === s).length, 2);
  for (const a of TEST) {
    assert.equal(a.augen, REGELN[a.spezies].augen);
    assert.equal(a.finger, REGELN[a.spezies].finger);
  }
  const taeuschend = TEST.filter((t) => TRAINING.some((b) =>
    b.spezies !== t.spezies && b.farbe === t.farbe && b.muster === t.muster)).map((t) => t.id);
  assert.deepEqual(taeuschend, ['t2', 't4']);
  assert.equal(TEST.find((t) => t.id === 't2').taeuscht, 'Quib');
  assert.equal(TEST.find((t) => t.id === 't4').taeuscht, 'Flink');
});

test('wichtigkeit: Augen und Finger zählen, Farbe und Muster nicht', () => {
  assert.deepEqual(wichtigkeit(TRAINING), { augen: 1, finger: 1, farbe: 0, muster: 0 });
  assert.deepEqual(wichtigkeit([TRAINING[0]]), { augen: 1, finger: 1, farbe: 1, muster: 1 });
  assert.deepEqual(wichtigkeit([]), { augen: 0, finger: 0, farbe: 0, muster: 0 });
  for (const w of Object.values(wichtigkeit(TRAINING.slice(0, 4)))) assert.ok(w >= 0 && w <= 1);
});

test('klassifiziere ordnet alle Test-Aliens richtig zu', () => {
  for (const t of TEST) assert.equal(klassifiziere(t, TRAINING), t.spezies, t.id);
});
