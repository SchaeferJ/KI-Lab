'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { mitBrowser, BROWSER } = require('./hilfe.cjs');
const { LANG, starte, warteSchritt, weiter, ziehe, gruppenL2, feldL2, NAMEN_L2, spieleL2 } = require('./durchlauf.cjs');

const text = async (loc) => ((await loc.textContent()) || '').trim();

for (const name of BROWSER) {
  test(`Lektion 2: Gruppen bilden mit Hinweisen, Drag-Ränder, KI-Ergebnis mit Namen (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      await starte(page, 'l2');
      await warteSchritt(page, 1, 7);
      assert.match(await text(page.locator('.schritt')), /Eine KI bekommt Daten ohne Lösungen und sucht selbst nach Gruppen, die sich ähneln\./);
      await weiter(page);
      await warteSchritt(page, 2, 7);
      const [A, B, C] = await gruppenL2(page);
      assert.equal(await page.locator('#vorrat [data-alien]').count(), 12);
      const alien = (id) => page.locator(`[data-alien="${id}"]`);
      const draussen = page.locator('.gruppen-leiste'); // freie Fläche neben den Knöpfen, kein Gruppenfeld

      // Außerhalb fallen gelassen → zurück in den Vorrat
      await page.locator('#neue-gruppe').click();
      await page.locator('#neue-gruppe').click();
      await ziehe(page, alien(A[0]), feldL2(page, 0));
      assert.equal(await page.locator(`.gruppe [data-alien="${A[0]}"]`).count(), 1);
      await ziehe(page, alien(A[0]), draussen);
      assert.equal(await page.locator(`#vorrat [data-alien="${A[0]}"]`).count(), 1);

      // Zwei Gruppen, alle zugeordnet → falsche Anzahl
      for (const id of [...A, ...B]) await ziehe(page, alien(id), feldL2(page, 0));
      for (const id of C) await ziehe(page, alien(id), feldL2(page, 1));
      assert.equal(await page.locator('#vorrat [data-alien]').count(), 0);
      await page.locator('#pruefen').click();
      assert.match(await text(page.locator('.hinweis')), /Wie viele verschiedene Arten/);

      // Dritte und (leere) vierte Gruppe; ein Alien noch im Vorrat → Hinweis
      await page.locator('#neue-gruppe').click();
      await page.locator('#neue-gruppe').click();
      for (const id of B.slice(0, 3)) await ziehe(page, alien(id), feldL2(page, 2));
      await ziehe(page, alien(B[3]), draussen);
      assert.equal(await page.locator(`#vorrat [data-alien="${B[3]}"]`).count(), 1);
      await page.locator('#pruefen').click();
      assert.match(await text(page.locator('.hinweis')), /Ordne zuerst alle Aliens einer Gruppe zu\./);
      assert.equal(await page.locator('#weiter').isDisabled(), true);

      // Richtig einteilen, Namen vergeben → ok
      await ziehe(page, alien(B[3]), feldL2(page, 2));
      const namen = { 0: NAMEN_L2[0], 1: NAMEN_L2[2], 2: NAMEN_L2[1] }; // A, C, B
      for (const [i, n] of Object.entries(namen)) await page.locator('.gruppe').nth(+i).locator('input.gruppenname').fill(n);
      assert.equal(await page.locator('.gruppe').count(), 4);
      await page.locator('#pruefen').click();
      await page.locator('#weiter:not([disabled])').waitFor();

      // Schritt 3: KI-Ergebnis mit den Namen des Nutzers
      await weiter(page);
      await warteSchritt(page, 3, 7);
      assert.equal(await page.locator('#karte [data-alien]').count(), 12);
      await page.waitForTimeout(800);
      assert.equal(await page.locator('#weiter').isDisabled(), true);
      await page.locator('#weiter:not([disabled])').waitFor({ timeout: LANG });
      assert.equal(await page.locator('.zentrum').count(), 3);
      const labels = page.locator('.gruppen-label');
      assert.equal(await labels.count(), 3);
      const alle = (await labels.allTextContents()).join(' | ');
      for (const n of NAMEN_L2) assert.ok(alle.includes(n), `${n} in ${alle}`);
      assert.match(await text(page.locator('.schritt')), /Was die Gruppen bedeuten, weiß nur der Mensch\./);
      assert.deepEqual(fehler, []);
    });
  });

  test(`Lektion 2 komplett: 3 von 3 Aufgaben (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      await spieleL2(page);
      assert.match(await text(page.locator('#abschluss')), /3 von 3 Aufgaben gelöst/);
      assert.deepEqual(fehler, []);
    });
  });
}
