'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { mitBrowser, BROWSER, PROJEKT } = require('./hilfe.cjs');

const FIXTURE = path.join(PROJEKT, 'tests', 'fixtures', 'testlektion.js');
const text = async (page, sel) => ((await page.locator(sel).textContent()) || '').trim();
const anzeige = (page) => text(page, '#schritt-anzeige');
const weiter = (page) => page.locator('#weiter').click();

async function starte(page) {
  await page.evaluate(() => KILabor.starteLektion('test'));
  await page.locator('#schritt-anzeige').waitFor();
}
async function bisSchritt(page, n) {
  while (true) {
    const ist = Number((await anzeige(page)).match(/Schritt (\d+)/)[1]);
    if (ist >= n) return;
    if (ist === 3) await page.locator('#frei').click();
    if (ist === 4) await page.locator('[data-richtig="ja"]').click();
    await weiter(page);
  }
}

for (const name of BROWSER) {
  test(`Lektionsrahmen: Schritte, Sperren, Aufgabe, Abschluss, Abbruch (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      await page.addScriptTag({ path: FIXTURE });
      await starte(page);

      // Schritt 1
      assert.equal(await anzeige(page), 'Schritt 1 / 5');
      assert.equal(await page.locator('#fortschritt').evaluate((e) => e.style.width), '20%');
      assert.equal(await text(page, '#besuche'), '1');
      const rngErst = await text(page, '#rng');
      assert.equal(await page.locator('#rolle-banner').isVisible(), false);

      // Doppelklick → genau ein Schritt
      await page.locator('#weiter').dblclick();
      await page.waitForTimeout(400);
      assert.equal(await anzeige(page), 'Schritt 2 / 5');
      assert.equal(await page.locator('#rolle-banner').isVisible(), true);
      assert.match(await text(page, '#rolle-banner'), /Du bist jetzt die KI/);

      // Schritt 3: gesperrt bis #frei
      await weiter(page);
      assert.equal(await anzeige(page), 'Schritt 3 / 5');
      assert.equal(await page.locator('#rolle-banner').isVisible(), false);
      await page.waitForTimeout(400);
      assert.equal(await page.locator('#weiter').isDisabled(), true);
      await page.locator('#frei').click();
      await page.locator('#weiter:not([disabled])').waitFor();

      // Schritt 4: falsche, dann richtige Antwort
      await weiter(page);
      assert.equal(await anzeige(page), 'Schritt 4 / 5');
      const falsch = page.locator('[data-richtig="nein"]');
      await falsch.click();
      assert.match(await text(page, '.hinweis'), /Nein, weil A falsch ist\./);
      assert.equal(await falsch.isDisabled(), true);
      await page.waitForTimeout(400);
      assert.equal(await page.locator('#weiter').isDisabled(), true);
      await page.locator('[data-richtig="ja"]').click();
      await page.locator('#weiter:not([disabled])').waitFor();

      // Schritt 5 → Abschluss
      await weiter(page);
      assert.equal(await anzeige(page), 'Schritt 5 / 5');
      assert.equal(await page.locator('#fortschritt').evaluate((e) => e.style.width), '100%');
      await weiter(page);
      const abschluss = await text(page, '#abschluss');
      assert.match(abschluss, /0 von 1 Aufgaben gelöst/);
      assert.match(abschluss, /Merksatz/);
      await page.locator('#zurueck-lernpfad').click();
      await page.locator('.lernpfad').waitFor();
      assert.equal(await page.evaluate(() => KILabor.erledigt.has('test')), true);

      // Neuer Start, Frage gleich richtig
      await starte(page);
      await bisSchritt(page, 5);
      await weiter(page);
      assert.match(await text(page, '#abschluss'), /1 von 1 Aufgaben gelöst/);
      await page.locator('#zurueck-lernpfad').click();
      await page.locator('.lernpfad').waitFor();

      // Abbruch mitten in Schritt 5: Timer stoppt
      await starte(page);
      await bisSchritt(page, 5);
      await page.waitForTimeout(60);
      await page.locator('#schliessen').click();
      assert.equal(await page.locator('.lernpfad').isVisible(), true);
      assert.equal(await page.locator('#schritt-anzeige').count(), 0);
      const t1 = await page.evaluate(() => window.__ticks || 0);
      assert.ok(t1 > 0, 'Timer lief vor dem Abbruch');
      await page.waitForTimeout(100);
      assert.equal(await page.evaluate(() => window.__ticks || 0), t1);

      // Neustart: frischer Zustand, gleicher Zufall
      await starte(page);
      assert.equal(await anzeige(page), 'Schritt 1 / 5');
      assert.equal(await text(page, '#besuche'), '1');
      assert.equal(await text(page, '#rng'), rngErst);

      assert.deepEqual(fehler, []);
    });
  });

  test(`Lektionsrahmen: langsamer Doppelklick (400 ms) auf „Weiter“ → genau ein Schritt (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      await page.addScriptTag({ path: FIXTURE });
      await starte(page);
      await page.waitForTimeout(400);
      const box = await page.locator('#weiter').boundingBox();
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      // Windows wertet zwei Klicks bis 500 ms Abstand als Doppelklick: der zweite Klick hat detail = 2.
      await page.mouse.click(x, y);
      await page.waitForTimeout(400);
      await page.mouse.down({ clickCount: 2 }); // genau ein Klick mit detail = 2
      await page.mouse.up({ clickCount: 2 });
      await page.waitForTimeout(400);
      assert.equal(await anzeige(page), 'Schritt 2 / 5');
      // Ein bewusster zweiter Einzelklick geht weiterhin.
      await page.mouse.click(x, y);
      assert.equal(await anzeige(page), 'Schritt 3 / 5');
      assert.deepEqual(fehler, []);
    });
  });
}
