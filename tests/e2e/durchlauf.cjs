'use strict';
/* Helfer: spielt Lektionen im Browser durch (für E2E-Tests). */

const LANG = 30000; // Wartezeit für Animationen der KI

async function starte(page, id) {
  await page.evaluate(() => KILabor.zeigeLernpfad());
  await page.locator(`[data-knoten="${id}"]`).click();
}

async function warteSchritt(page, nr, gesamt) {
  await page.locator('#schritt-anzeige', { hasText: `Schritt ${nr} / ${gesamt}` }).waitFor();
}

/**
 * Spielt Lektion 1 bis zum Abschluss.
 * fehlerBei: Test-Aliens, die absichtlich falsch zugeordnet werden. Aufgaben werden immer richtig gelöst.
 * beiSchritt(nr, phase): optionaler Haken, phase 'start' (Schritt gerade gezeigt) oder 'ende' (vor dem Weiter-Klick).
 */
async function spieleL1(page, { fehlerBei = [], beiSchritt } = {}) {
  const haken = async (nr, phase) => { if (beiSchritt) await beiSchritt(nr, phase); };
  const N = 8;
  await starte(page, 'l1');
  for (let nr = 1; nr <= N; nr++) {
    await warteSchritt(page, nr, N);
    await haken(nr, 'start');
    if (nr === 3) {
      const { test, spezies } = await page.evaluate(() => ({
        test: KILabor.l1.TEST.map((t) => ({ id: t.id, spezies: t.spezies })),
        spezies: KILabor.l1.SPEZIES
      }));
      for (const t of test) {
        const wahl = fehlerBei.includes(t.id) ? spezies.find((s) => s !== t.spezies) : t.spezies;
        await page.locator(`[data-test-alien="${t.id}"] [data-spezies="${wahl}"]`).click();
      }
      await page.locator('#pruefen').click();
    }
    if (nr >= 6) await page.locator('[data-richtig="ja"]').click();
    await page.locator('#weiter:not([disabled])').waitFor({ timeout: LANG });
    await haken(nr, 'ende');
    await page.locator('#weiter').click();
  }
  await page.locator('#abschluss').waitFor();
}

module.exports = { LANG, starte, warteSchritt, spieleL1 };
