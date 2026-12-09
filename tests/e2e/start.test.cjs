'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { mitBrowser, BROWSER } = require('./hilfe.cjs');

for (const name of BROWSER) {
  test(`Startseite lädt ohne Fehler (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      assert.equal(await page.title(), 'KI-Labor');
      assert.equal(await page.locator('#app').count(), 1);
      assert.deepEqual(fehler, []);
    });
  });
}
