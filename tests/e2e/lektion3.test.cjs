'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { mitBrowser, BROWSER } = require('./hilfe.cjs');
const { starte, warteSchritt, weiter, begruessen, begruesseOptimal, spieleL3 } = require('./durchlauf.cjs');

const text = async (loc) => ((await loc.textContent()) || '').trim();

for (const name of BROWSER) {
  test(`Lektion 3: Immer winken fällt durch, Nochmal, Doppelklick, Abbruch im Zeitraffer (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      await starte(page, 'l3');
      await warteSchritt(page, 1, 7);
      assert.match(await text(page.locator('.schritt')), /Eine KI lernt durch Ausprobieren: Gute Entscheidungen werden belohnt, schlechte nicht\./);
      await weiter(page);
      await warteSchritt(page, 2, 7);
      assert.equal(await text(page.locator('#begegnung')), 'Begegnung 1 / 15');

      // Immer winken → nicht bestanden
      await begruessen(page, () => 'winken');
      assert.match(await text(page.locator('#ergebnis-l3 .hinweis')), /alle Gesten ausprobiert/);
      assert.equal(await page.locator('#weiter').isDisabled(), true);
      await page.locator('#nochmal').click();
      assert.equal(await text(page.locator('#begegnung')), 'Begegnung 1 / 15');
      assert.match(await text(page.locator('#punkte')), /0/);

      // Doppelklick auf eine Geste → genau eine Begegnung weiter
      await page.locator('[data-geste="verbeugen"]').dblclick();
      await page.waitForTimeout(1300);
      assert.equal(await text(page.locator('#begegnung')), 'Begegnung 2 / 15');

      // Neuer Start, bis in den Zeitraffer, dann abbrechen und sofort neu starten
      await starte(page, 'l3');
      await warteSchritt(page, 1, 7);
      await weiter(page);
      await warteSchritt(page, 2, 7);
      await begruesseOptimal(page);
      await weiter(page);
      await warteSchritt(page, 3, 7);
      await page.waitForTimeout(1500);
      assert.equal(await page.locator('#weiter').isDisabled(), true, 'Zeitraffer läuft noch');
      // Griff auf den Zähler behalten: Laufen alte Zeitgeber weiter, ändern sie ihn auch nach dem Abbruch.
      const zaehler = await page.locator('.ki-zaehler').elementHandle();
      await page.locator('#schliessen').click(); // räumt synchron auf
      const zaehlerVorher = await zaehler.evaluate((e) => e.textContent);
      await page.evaluate(() => KILabor.starteLektion('l3'));
      await warteSchritt(page, 1, 7);
      await page.waitForTimeout(1200); // alte Zeitgeber dürften hier feuern
      assert.equal(await zaehler.evaluate((e) => e.textContent), zaehlerVorher, 'Zeitraffer läuft nach dem Abbruch weiter');
      assert.equal(await page.locator('[data-zelle]').count(), 0);
      await weiter(page);
      await warteSchritt(page, 2, 7);
      assert.equal(await text(page.locator('#begegnung')), 'Begegnung 1 / 15');
      assert.deepEqual(fehler, []);
    });
  });

  test(`Lektion 3 bei 1280×650: nach dem Scheitern sind Hinweis und „Noch einmal versuchen“ im Bild (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      await starte(page, 'l3');
      await warteSchritt(page, 1, 7);
      await weiter(page);
      await warteSchritt(page, 2, 7);
      await begruessen(page, () => 'winken');
      await page.waitForTimeout(800); // sanftes Scrollen abwarten
      const lage = await page.evaluate(() => {
        const s = document.querySelector('.schritt').getBoundingClientRect();
        const unten = Math.min(window.innerHeight, s.bottom), oben = Math.max(0, s.top);
        return ['#ergebnis-l3 .hinweis', '#nochmal'].map((sel) => {
          const r = document.querySelector(sel).getBoundingClientRect();
          return { sel, imBild: r.top >= oben - 1 && r.bottom <= unten + 1, oben: r.top, unten: r.bottom, bereich: [oben, unten] };
        });
      });
      for (const l of lage) assert.ok(l.imBild, JSON.stringify(l));
      assert.deepEqual(fehler, []);
    }, { width: 1280, height: 650 });
  });

  test(`Lektion 3 komplett: Erfahrungstafel, Lernkurven, 3 von 3 Aufgaben (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      let zellen = null, kurven = null, hell = null, beste = null;
      await spieleL3(page, {
        beiSchritt: async (nr, phase) => {
          if (nr === 3 && phase === 'start') zellen = await page.locator('[data-zelle]').count();
          if (nr === 3 && phase === 'ende') {
            kurven = [await page.locator('#kurve-du').isVisible(), await page.locator('#kurve-ki').isVisible()];
            ({ hell, beste } = await page.evaluate(() => ({
              hell: Object.fromEntries(KILabor.l3.FARBEN.map((f) => [f, KILabor.l3.GESTEN.map((g) =>
                Number(document.querySelector(`[data-zelle="${f}-${g}"]`).dataset.leuchten))])),
              beste: Object.fromEntries(KILabor.l3.FARBEN.map((f) => [f,
                KILabor.l3.GESTEN.findIndex((g) => KILabor.l3.REAKTION[f][g] === 'begeistert')]))
            })));
          }
        }
      });
      assert.equal(zellen, 9);
      assert.deepEqual(kurven, [true, true]);
      for (const [f, werte] of Object.entries(hell)) {
        assert.equal(werte.indexOf(Math.max(...werte)), beste[f], `${f}: am Ende leuchtet die beste Geste am hellsten (${werte})`);
      }
      assert.match(await text(page.locator('#abschluss')), /3 von 3 Aufgaben gelöst/);
      assert.deepEqual(fehler, []);
    });
  });
}
