'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../../js/kern.js');
require('../../js/aliens.js');
const K = globalThis.KILabor;

const n = (s, cls) => (s.match(new RegExp(`class="${cls}"`, 'g')) || []).length;

test('svgA zeichnet Augen, Finger, Farbe, Muster und optionale Antenne', () => {
  const a = K.aliens.svgA({ augen: 3, finger: 4, farbe: 'gruen', muster: 'streifen' });
  assert.equal(n(a, 'auge'), 3);
  assert.equal(n(a, 'finger'), 8);
  assert.ok(a.includes('#4ADE80') && a.includes('muster-streifen') && a.includes('data-augen="3"'));
  assert.ok(!a.includes('antenne') && !a.includes('xmlns') && !a.includes('http'));
  const k = K.aliens.svgA({ augen: 1, finger: 2, farbe: 'orange', muster: 'keins', antenne: 'blau' });
  assert.ok(!k.includes('muster-') && k.includes('class="antenne"') && k.includes('#60A5FA'));
  assert.equal(n(k, 'auge'), 1);
  assert.equal(n(k, 'finger'), 4);
});

test('svgB zeichnet Körperform und Beine', () => {
  const b = K.aliens.svgB({ form: 'eckig', beine: 6, farbe: '#38BDF8' });
  assert.equal(n(b, 'bein'), 6);
  assert.ok(b.includes('data-form="eckig"'));
  assert.ok(!b.includes('xmlns') && !b.includes('http'));
});

test('svgA ist deterministisch und hat Farben und Antennen wie festgelegt', () => {
  assert.equal(K.aliens.svgA({ augen: 2, finger: 3, farbe: 'violett', muster: 'punkte' }),
    K.aliens.svgA({ augen: 2, finger: 3, farbe: 'violett', muster: 'punkte' }));
  assert.deepEqual(K.aliens.FARBEN_A, { gruen: '#4ADE80', violett: '#C084FC', orange: '#FB923C' });
  assert.deepEqual(K.aliens.ANTENNE, { rot: '#F87171', blau: '#60A5FA', gelb: '#FACC15' });
});

test('svgA zeigt auf Wunsch eine Stimmung (begeistert, freundlich, beleidigt)', () => {
  const basis = { augen: 2, finger: 3, farbe: 'violett', muster: 'keins', antenne: 'rot' };
  assert.ok(!K.aliens.svgA(basis).includes('stimmung'));
  for (const s of ['begeistert', 'freundlich', 'beleidigt']) {
    const svg = K.aliens.svgA({ ...basis, stimmung: s });
    assert.ok(svg.includes(`data-stimmung="${s}"`) && svg.includes(`class="mund-${s}"`), s);
  }
  assert.notEqual(K.aliens.svgA({ ...basis, stimmung: 'begeistert' }), K.aliens.svgA({ ...basis, stimmung: 'beleidigt' }));
});
