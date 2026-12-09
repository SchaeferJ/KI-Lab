'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { mitBrowser, BROWSER } = require('./hilfe.cjs');
const { spieleL1 } = require('./durchlauf.cjs');

const text = async (loc) => ((await loc.textContent()) || '').trim();
const MERKMALE = ['augen', 'finger', 'farbe', 'muster'];

for (const name of BROWSER) {
  test(`Lektion 1 fehlerfrei: Vergleich 6/6, Balken, 3 von 3 Aufgaben (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      let vergleich = '', pruefenSichtbar = null, pruefenAnfangsGesperrt = null;
      const breiten = {}, weiterGesperrt = [];
      await spieleL1(page, {
        beiSchritt: async (nr, phase) => {
          if (nr === 3 && phase === 'start') {
            const p = await page.locator('#pruefen').boundingBox();
            const fuss = await page.locator('.lektion-fuss').boundingBox();
            pruefenSichtbar = p !== null && p.y >= 0 && p.y + p.height <= fuss.y;
            pruefenAnfangsGesperrt = await page.locator('#pruefen').isDisabled();
          }
          if (nr === 4 && phase === 'start') {
            weiterGesperrt.push(await page.locator('#weiter').isDisabled());
            await page.waitForTimeout(1500);
            weiterGesperrt.push(await page.locator('#weiter').isDisabled());
          }
          if (nr === 4 && phase === 'ende') {
            vergleich = await text(page.locator('#vergleich'));
            for (const m of MERKMALE) breiten[m] = await page.locator(`[data-merkmal="${m}"]`).evaluate((e) => e.style.width);
          }
        }
      });
      assert.equal(pruefenSichtbar, true, '#pruefen liegt ohne Scrollen im sichtbaren Bereich');
      assert.equal(pruefenAnfangsGesperrt, true, '#pruefen ist erst aktiv, wenn alle zugeordnet sind');
      assert.deepEqual(weiterGesperrt, [true, true], '#weiter bleibt während der KI-Animation gesperrt');
      assert.match(vergleich, /Du: 6\/6 · KI: 6\/6/);
      assert.deepEqual(breiten, { augen: '100%', finger: '100%', farbe: '0%', muster: '0%' });
      assert.match(await text(page.locator('#abschluss')), /3 von 3 Aufgaben gelöst/);
      assert.deepEqual(fehler, []);
    });
  });

  test(`Lektion 1 mit Fehler bei t2: Erklärung des entscheidenden Merkmals, Du: 5/6 (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      let ergebnis = null, entscheidend = '', anzahlFalsch = null, vergleich = '';
      await spieleL1(page, {
        fehlerBei: ['t2'],
        beiSchritt: async (nr, phase) => {
          if (nr === 3 && phase === 'ende') {
            const karte = page.locator('[data-test-alien="t2"]');
            ergebnis = await karte.locator('[data-ergebnis]').getAttribute('data-ergebnis');
            entscheidend = await text(karte.locator('.entscheidend'));
            anzahlFalsch = await page.locator('[data-ergebnis="falsch"]').count();
          }
          if (nr === 4 && phase === 'ende') vergleich = await text(page.locator('#vergleich'));
        }
      });
      assert.equal(ergebnis, 'falsch');
      assert.match(entscheidend, /1 Auge und 4 Finger → Zorb/);
      assert.equal(anzahlFalsch, 1);
      assert.match(vergleich, /Du: 5\/6/);
      assert.deepEqual(fehler, []);
    });
  });
}
