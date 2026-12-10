'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { mitBrowser, BROWSER } = require('./hilfe.cjs');
const { LANG, starte, warteSchritt, weiter, spieleL4, rechneL4, fuelleL4 } = require('./durchlauf.cjs');

const text = async (loc) => ((await loc.textContent()) || '').trim();
const erstesErgebnis = (page, scope = page) => text(scope.locator('.ergebnis').first());

for (const name of BROWSER) {
  test(`Lektion 4 komplett: Paris, Königin, Prag, Reinigungskraft, Gegenprobe, Spielfeld, 3 von 3 (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      const gesehen = {};
      await spieleL4(page, {
        beiSchritt: async (nr, phase) => {
          if (nr === 1 && phase === 'start') {
            assert.match(await text(page.locator('.schritt')), /300 Zahlen/);
            const ms = await page.evaluate(async () => {
              const t = performance.now();
              await KILabor.woerter.laden();
              return performance.now() - t;
            });
            console.log(`Ladezeit der Wortdaten (${name}): ${Math.round(ms)} ms`);
          }
          if (nr === 2 && phase === 'ende') {
            const r = page.locator('.wortrechner');
            gesehen.paris = await erstesErgebnis(page, r.nth(0));
            gesehen.koenigin = await erstesErgebnis(page, r.nth(1));
          }
          if (nr === 4 && phase === 'ende') gesehen.aha = await erstesErgebnis(page);
          if (nr === 6 && phase === 'start') {
            // Fall von 2018 sachlich richtig: bekannt geworden 2018, ein aufgegebenes KI-Werkzeug, kein Wortmodell
            const t = await text(page.locator('.schritt'));
            assert.match(t, /2018 wurde bekannt/);
            assert.doesNotMatch(t, /stellte 2018|so ein Modell/);
          }
          if (nr === 5 && phase === 'ende') {
            gesehen.frau = await text(page.locator('#vergleich-frau'));
            gesehen.mann = await text(page.locator('#vergleich-mann'));
          }
          if (nr === 9 && phase === 'start') {
            assert.equal(await page.locator('.spielfeld-hinweis').isVisible(), true);
            await fuelleL4(page, ['berlin', ' deutschland ', 'italien']);
            await rechneL4(page, 0);
            gesehen.spielfeld = await erstesErgebnis(page);
            await page.locator('.tipp-erklaerung').waitFor();
            await fuelleL4(page, ['Xyzzyq']);
            await page.locator('.wortrechner .rechnen').click();
            gesehen.unbekannt = await text(page.locator('.unbekannt'));
            await page.locator('.tipp').click();
            gesehen.tipp = await page.locator('input.wortfeld').evaluateAll((f) => f.map((e) => e.value));
          }
        }
      });
      assert.equal(gesehen.paris, 'Paris');
      assert.equal(gesehen.koenigin, 'Königin');
      assert.equal(gesehen.aha, 'Reinigungskraft');
      assert.match(gesehen.frau, /Empathie/);
      assert.match(gesehen.mann, /Kombinationsgabe/);
      assert.equal(gesehen.spielfeld, 'Mailand');
      assert.match(gesehen.unbekannt, /nicht im Wortschatz der KI: Xyzzyq.*Tippfehler/);
      assert.deepEqual(gesehen.tipp, ['Berlin', 'Deutschland', 'Italien']);
      assert.match(await text(page.locator('#abschluss')), /3 von 3 Aufgaben gelöst/);
      assert.deepEqual(fehler, []);
    });
  });

  test(`Lektion 4: Enter nach dem ersten Wort zählt nicht als Fehlversuch (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      await starte(page, 'l4');
      await warteSchritt(page, 1, 9);
      await weiter(page);
      await warteSchritt(page, 2, 9);
      await page.locator('.rate-knopf').first().click();
      await rechneL4(page, 0);
      await rechneL4(page, 1);
      await weiter(page);
      await warteSchritt(page, 3, 9);
      await fuelleL4(page, ['Berlin']);
      await page.locator('input.wortfeld').nth(0).press('Enter');
      await page.locator('.wortrechner .ergebnis').first().waitFor({ timeout: LANG });
      assert.match(await text(page.locator('.hinweis:not([hidden])')), /alle drei Felder/);
      assert.equal(await page.locator('#weiter').isDisabled(), true);
      await fuelleL4(page, ['Berlin', 'Deutschland', 'Tschechien']);
      await page.locator('.wortrechner .rechnen').click();
      await page.locator('#weiter:not([disabled])').waitFor({ timeout: LANG });
      assert.match(await text(page.locator('.lob:not([hidden])')), /auf Anhieb/);
      assert.deepEqual(fehler, []);
    });
  });

  test(`Lektion 4: falsche Rechnung gibt Hinweis, danach Prag; Ladefehler (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      await starte(page, 'l4');
      await warteSchritt(page, 1, 9);
      await weiter(page);
      await warteSchritt(page, 2, 9);
      await page.locator('.rate-knopf').first().click();
      await rechneL4(page, 0);
      await rechneL4(page, 1);
      await weiter(page);
      await warteSchritt(page, 3, 9);
      await fuelleL4(page, ['Berlin', 'Deutschland', 'Polen']);
      await rechneL4(page, 0);
      assert.match(await text(page.locator('.hinweis:not([hidden])')), /andere Hauptstadt/);
      assert.equal(await page.locator('#weiter').isDisabled(), true);
      await page.locator('input.wortfeld').nth(2).fill('Tschechien');
      await page.locator('.wortrechner .rechnen').click();
      await page.locator('#weiter:not([disabled])').waitFor({ timeout: LANG });
      assert.equal(await erstesErgebnis(page), 'Prag');
      assert.deepEqual(fehler, []);

      // Ladefehler: frische Seite, Datei fehlt
      await page.reload();
      fehler.length = 0;
      await page.evaluate(() => { KILabor.woerter.QUELLE = 'daten/fehlt.js'; });
      await starte(page, 'l4');
      await warteSchritt(page, 1, 9);
      await weiter(page);
      await warteSchritt(page, 2, 9);
      await page.locator('#lade-fehler').waitFor({ timeout: LANG });
      assert.match(await text(page.locator('#lade-fehler')), /Ordner „daten“/);
      assert.equal(await page.locator('#laden-hinweis').isVisible(), false);
      assert.deepEqual(fehler.filter((f) => !/fehlt\.js|ERR_FILE_NOT_FOUND/.test(f)), []);
    });
  });
}
