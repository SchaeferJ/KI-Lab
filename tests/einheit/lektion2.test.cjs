'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../../js/kern.js');
require('../../js/lektion2-logik.js');
const K = globalThis.KILabor;
const { ALIENS, pruefe, kMeans } = K.l2;

const HINWEIS_ALLE = 'Ordne zuerst alle Aliens einer Gruppe zu.';
const HINWEIS_ANZAHL = 'Schau noch einmal genau hin: Wie viele verschiedene Arten erkennst du?';
const HINWEIS_MERKMAL = 'Achte auf Körperform und Beine.';
const ids = (g) => ALIENS.filter((a) => a.gruppe === g).map((a) => a.id);
const abstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ZENTRUM = { A: { x: 0.22, y: 0.30 }, B: { x: 0.75, y: 0.28 }, C: { x: 0.50, y: 0.78 } };

test('12 Aliens in drei klar getrennten Gruppen', () => {
  assert.equal(ALIENS.length, 12);
  assert.deepEqual(ALIENS.map((a) => a.id).sort(), Array.from({ length: 12 }, (_, i) => 'a' + (i + 1)).sort());
  const erwartet = { A: ['rund', 2], B: ['eckig', 4], C: ['lang', 6] };
  for (const [g, [form, beine]] of Object.entries(erwartet)) {
    const gruppe = ALIENS.filter((a) => a.gruppe === g);
    assert.equal(gruppe.length, 4);
    for (const a of gruppe) {
      assert.equal(a.form, form);
      assert.equal(a.beine, beine);
      assert.match(a.farbe, /^#[0-9A-F]{6}$/);
      assert.ok(a.x >= 0 && a.x <= 1 && a.y >= 0 && a.y <= 1);
      assert.ok(abstand(a, ZENTRUM[g]) <= 0.08 + 1e-9, `${a.id} liegt nah am Zentrum`);
    }
  }
  let innen = 0, zwischen = Infinity;
  for (const a of ALIENS) for (const b of ALIENS) {
    if (a === b) continue;
    if (a.gruppe === b.gruppe) innen = Math.max(innen, abstand(a, b));
    else zwischen = Math.min(zwischen, abstand(a, b));
  }
  assert.ok(innen < zwischen);
});

test('pruefe: richtige Einteilung in beliebiger Reihenfolge, leere Gruppen zählen nicht', () => {
  assert.deepEqual(pruefe([ids('C'), ids('A').reverse(), ids('B')]), { ok: true, hinweis: null });
  assert.deepEqual(pruefe([ids('B'), [], ids('C'), ids('A')]), { ok: true, hinweis: null });
});

test('pruefe: Hinweise in fester Reihenfolge', () => {
  assert.deepEqual(pruefe([[...ids('A'), ...ids('B')], ids('C')]), { ok: false, hinweis: HINWEIS_ANZAHL });
  const c = ids('C');
  assert.deepEqual(pruefe([ids('A'), ids('B'), c.slice(0, 2), c.slice(2)]), { ok: false, hinweis: HINWEIS_ANZAHL });
  assert.deepEqual(pruefe([ids('A').slice(1), ids('B'), ids('C')]), { ok: false, hinweis: HINWEIS_ALLE });
  assert.deepEqual(pruefe([ids('A').slice(1), [...ids('B'), ...ids('C')]]), { ok: false, hinweis: HINWEIS_ALLE });
  const a = ids('A'), b = ids('B');
  [a[0], b[0]] = [b[0], a[0]];
  assert.deepEqual(pruefe([a, b, ids('C')]), { ok: false, hinweis: HINWEIS_MERKMAL });
  assert.deepEqual(pruefe([]), { ok: false, hinweis: HINWEIS_ALLE });
});

test('kMeans findet mit festem Startwert reproduzierbar die drei Gruppen', () => {
  const r1 = kMeans(ALIENS, 3, K.zufall(202));
  const r2 = kMeans(ALIENS, 3, K.zufall(202));
  assert.deepEqual(r1, r2);
  assert.ok(r1.schritte.length >= 2);
  const erst = r1.schritte[0], letzt = r1.schritte[r1.schritte.length - 1];
  assert.notDeepEqual(erst.zentren, letzt.zentren);
  assert.equal(letzt.zentren.length, 3);
  // Einteilung des letzten Schritts = wahre Gruppen (Nummern egal)
  for (const g of ['A', 'B', 'C']) {
    const nummern = new Set(ids(g).map((id) => letzt.zuordnung[id]));
    assert.equal(nummern.size, 1, `Gruppe ${g} liegt in einem Cluster`);
  }
  assert.equal(new Set(Object.values(letzt.zuordnung)).size, 3);
});
