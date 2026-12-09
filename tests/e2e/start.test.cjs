'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { mitBrowser, BROWSER, PROJEKT } = require('./hilfe.cjs');

for (const name of BROWSER) {
  test(`Startseite lädt ohne Fehler (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      assert.equal(await page.title(), 'KI-Labor');
      assert.equal(await page.locator('#app').count(), 1);
      assert.equal(await page.locator('#ohne-dateien').count(), 0);
      assert.deepEqual(fehler, []);
    });
  });

  test(`Nur index.html ohne Ordner (z. B. aus der ZIP-Ansicht geöffnet): Hinweis statt leerer Seite (${name})`, async () => {
    const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'ki-labor-nur-index-'));
    fs.copyFileSync(path.join(PROJEKT, 'index.html'), path.join(ordner, 'index.html'));
    try {
      await mitBrowser(name, async (page) => {
        const hinweis = page.locator('#ohne-dateien');
        assert.equal(await hinweis.isVisible(), true);
        assert.match(await hinweis.textContent(), /ZIP-Datei zuerst entpacken/);
      }, undefined, path.join(ordner, 'index.html'));
    } finally {
      fs.rmSync(ordner, { recursive: true, force: true });
    }
  });
}
