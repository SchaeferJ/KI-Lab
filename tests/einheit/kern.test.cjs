'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../../js/kern.js');
const K = globalThis.KILabor;

test('zufall ist reproduzierbar und liegt in [0,1)', () => {
  const a = K.zufall(42), b = K.zufall(42);
  const xs = [a(), a(), a(), a(), a()];
  assert.deepEqual(xs, [b(), b(), b(), b(), b()]);
  xs.forEach((x) => assert.ok(x >= 0 && x < 1));
  assert.notEqual(K.zufall(43)(), K.zufall(42)());
});

test('mischen ist eine reproduzierbare Permutation', () => {
  const ein = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const m1 = K.mischen(ein, K.zufall(7)), m2 = K.mischen(ein, K.zufall(7));
  assert.deepEqual(m1, m2);
  assert.deepEqual([...m1].sort((x, y) => x - y), ein);
  assert.deepEqual(ein, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});
