'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { mitBrowser, BROWSER } = require('./hilfe.cjs');

const SPIELBAR = ['Überwachtes Lernen', 'Unüberwachtes Lernen', 'Bestärkendes Lernen', 'Wenn KI Vorurteile lernt (Bias)'];
const DEMNAECHST = ['Auffälligkeiten finden', 'Wie ein neuronales Netz lernt', 'Wie Sprachmodelle Texte schreiben',
  'Wie KI Bilder erkennt', 'Sensible Daten in Prompts', 'Erfundene Antworten (Halluzinationen)'];
const texte = async (loc) => (await loc.allTextContents()).map((t) => t.trim());

for (const name of BROWSER) {
  test(`Lernpfad zeigt Kapitel, Lektionen und Ausblick (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      assert.equal((await page.locator('h1').textContent()).trim(), 'KI-Labor');
      assert.ok((await page.locator('.begruessung').textContent()).trim().length > 20);
      assert.deepEqual(await texte(page.locator('.kapitel h2')), ['Verfahren', 'Modelle', 'Risiken']);

      const ids = await page.locator('[data-knoten]').evaluateAll((els) => els.map((e) => e.dataset.knoten));
      assert.deepEqual(ids, ['l1', 'l2', 'l3', 'l4']);
      assert.deepEqual(await texte(page.locator('[data-knoten] .knoten-titel')), SPIELBAR);

      const demn = page.locator('[data-demnaechst]');
      assert.equal(await demn.count(), 6);
      assert.deepEqual(await texte(demn.locator('.knoten-titel')), DEMNAECHST);
      for (let i = 0; i < 6; i++) {
        const el = demn.nth(i);
        const sichtbar = (await el.textContent()) + ' ' + ((await el.getAttribute('title')) || '');
        assert.match(sichtbar, /demnächst/);
      }
      assert.deepEqual(fehler, []);
    });
  });

  test(`Lernpfad startet nur spielbare Lektionen und markiert erledigte (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      await page.evaluate(() => { window.__start = []; KILabor.starteLektion = (id) => window.__start.push(id); });
      await page.locator('[data-demnaechst]').first().click({ force: true });
      assert.deepEqual(await page.evaluate(() => window.__start), []);
      await page.locator('[data-knoten="l3"]').click();
      assert.deepEqual(await page.evaluate(() => window.__start), ['l3']);

      await page.evaluate(() => { KILabor.erledigt.add('l2'); KILabor.zeigeLernpfad(); });
      assert.match(await page.locator('[data-knoten="l2"]').getAttribute('class'), /\berledigt\b/);
      assert.doesNotMatch(await page.locator('[data-knoten="l1"]').getAttribute('class'), /\berledigt\b/);
      assert.deepEqual(fehler, []);
    });
  });
}
