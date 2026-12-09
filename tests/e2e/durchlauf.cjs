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

async function weiter(page) {
  await page.locator('#weiter:not([disabled])').waitFor({ timeout: LANG });
  await page.locator('#weiter').click();
}

/** Drag & Drop mit der Maus: drücken, in Schritten bewegen, loslassen. */
async function ziehe(page, quelle, ziel) {
  await quelle.scrollIntoViewIfNeeded();
  await ziel.scrollIntoViewIfNeeded();
  const a = await quelle.boundingBox(), b = await ziel.boundingBox();
  if (!a || !b) throw new Error('ziehe: Quelle oder Ziel nicht sichtbar');
  const ax = a.x + a.width / 2, ay = a.y + a.height / 2;
  const trifft = (loc, x, y) => loc.evaluate((e, [px, py]) => e.contains(document.elementFromPoint(px, py)), [x, y]);
  if (!(await trifft(quelle, ax, ay))) throw new Error('ziehe: Quelle ist verdeckt oder außerhalb des sichtbaren Bereichs');
  if (!(await trifft(ziel, b.x + b.width / 2, b.y + b.height / 2))) throw new Error('ziehe: Ziel ist verdeckt oder außerhalb des sichtbaren Bereichs');
  await page.mouse.move(ax, ay);
  await page.mouse.down();
  await page.mouse.move(ax + 12, ay + 12, { steps: 3 });
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
}

const NAMEN_L2 = ['Kugler', 'Kastler', 'Langbeiner'];

/** Wahre Gruppen von Lektion 2 als Listen von ids: [A, B, C]. */
async function gruppenL2(page) {
  return page.evaluate(() => ['A', 'B', 'C'].map((g) => KILabor.l2.ALIENS.filter((a) => a.gruppe === g).map((a) => a.id)));
}

const feldL2 = (page, i) => page.locator('.gruppe').nth(i).locator('.gruppe-feld');

/** Spielt Lektion 2 bis zum Abschluss (richtige Gruppen, Aufgaben richtig). beiSchritt(nr, phase) wie bei spieleL1. */
async function spieleL2(page, { beiSchritt } = {}) {
  const haken = async (nr, phase) => { if (beiSchritt) await beiSchritt(nr, phase); };
  const N = 7;
  await starte(page, 'l2');
  await warteSchritt(page, 1, N);
  await haken(1, 'start');
  await page.locator('#weiter:not([disabled])').waitFor({ timeout: LANG });
  await haken(1, 'ende');
  await page.locator('#weiter').click();
  await warteSchritt(page, 2, N);
  await haken(2, 'start');
  const gruppen = await gruppenL2(page);
  for (let i = 0; i < 3; i++) await page.locator('#neue-gruppe').click();
  for (let i = 0; i < 3; i++) {
    for (const id of gruppen[i]) await ziehe(page, page.locator(`[data-alien="${id}"]`), feldL2(page, i));
    await page.locator('.gruppe').nth(i).locator('input.gruppenname').fill(NAMEN_L2[i]);
  }
  await page.locator('#pruefen').click();
  await page.locator('#weiter:not([disabled])').waitFor({ timeout: LANG });
  await haken(2, 'ende');
  await page.locator('#weiter').click();
  for (let nr = 3; nr <= N; nr++) {
    await warteSchritt(page, nr, N);
    await haken(nr, 'start');
    if (nr >= 5) await page.locator('[data-richtig="ja"]').click();
    await page.locator('#weiter:not([disabled])').waitFor({ timeout: LANG });
    await haken(nr, 'ende');
    await page.locator('#weiter').click();
  }
  await page.locator('#abschluss').waitFor();
}

/** Spielt die 15 Begegnungen in Lektion 3. wahl(farbe, nr) liefert die Geste. Wartet auf das Ergebnis. */
async function begruessen(page, wahl) {
  for (let i = 1; i <= 15; i++) {
    await page.locator('#begegnung', { hasText: `Begegnung ${i} / 15` }).waitFor();
    await page.locator('[data-geste]:not([disabled])').first().waitFor();
    const farbe = await page.locator('#gast [data-antenne]').getAttribute('data-antenne');
    await page.locator(`[data-geste="${await wahl(farbe, i)}"]`).click();
  }
  await page.locator('#ergebnis-l3 .lob:not([hidden]), #ergebnis-l3 .hinweis:not([hidden])').first().waitFor({ timeout: LANG });
}

/** Optimal begrüßen (mit Kenntnis der Reaktionstabelle). */
async function begruesseOptimal(page) {
  const beste = await page.evaluate(() => Object.fromEntries(KILabor.l3.FARBEN.map((f) =>
    [f, KILabor.l3.GESTEN.find((g) => KILabor.l3.REAKTION[f][g] === 'begeistert')])));
  await begruessen(page, (farbe) => beste[farbe]);
}

/** Spielt Lektion 3 bis zum Abschluss. beiSchritt(nr, phase) wie bei spieleL1. */
async function spieleL3(page, { beiSchritt } = {}) {
  const haken = async (nr, phase) => { if (beiSchritt) await beiSchritt(nr, phase); };
  const N = 7;
  await starte(page, 'l3');
  for (let nr = 1; nr <= N; nr++) {
    await warteSchritt(page, nr, N);
    await haken(nr, 'start');
    if (nr === 2) await begruesseOptimal(page);
    if (nr >= 5) await page.locator('[data-richtig="ja"]').click();
    await page.locator('#weiter:not([disabled])').waitFor({ timeout: LANG });
    await haken(nr, 'ende');
    await page.locator('#weiter').click();
  }
  await page.locator('#abschluss').waitFor();
}

/** Lektion 4: klickt „Rechnen“ im i-ten Wortrechner und wartet auf das erste Ergebnis. */
async function rechneL4(page, i) {
  const r = page.locator('.wortrechner').nth(i);
  await r.locator('.rechnen').click({ timeout: LANG });
  await r.locator('.ergebnis').first().waitFor();
}

/** Lektion 4: füllt die ersten Wortfelder (Reihenfolge wie angezeigt). */
async function fuelleL4(page, woerter) {
  for (let i = 0; i < woerter.length; i++) await page.locator('input.wortfeld').nth(i).fill(woerter[i]);
}

/** Spielt Lektion 4 bis zum Abschluss (alle Aufgaben auf Anhieb). beiSchritt(nr, phase) wie bei spieleL1. */
async function spieleL4(page, { beiSchritt } = {}) {
  const haken = async (nr, phase) => { if (beiSchritt) await beiSchritt(nr, phase); };
  const N = 9;
  await starte(page, 'l4');
  for (let nr = 1; nr <= N; nr++) {
    await warteSchritt(page, nr, N);
    await haken(nr, 'start');
    if (nr === 2) {
      await page.locator('.rate-knopf').first().click();
      await rechneL4(page, 0);
      await rechneL4(page, 1);
    }
    if (nr === 3) {
      await fuelleL4(page, ['Berlin', 'Deutschland', 'Tschechien']);
      await rechneL4(page, 0);
    }
    if (nr === 4) await rechneL4(page, 0);
    if (nr === 5) { await rechneL4(page, 0); await rechneL4(page, 1); }
    if (nr === 7 || nr === 8) await page.locator('[data-richtig="ja"]').click();
    await page.locator('#weiter:not([disabled])').waitFor({ timeout: LANG });
    await haken(nr, 'ende');
    await page.locator('#weiter').click();
  }
  await page.locator('#abschluss').waitFor();
}

module.exports = { LANG, starte, warteSchritt, weiter, ziehe, gruppenL2, feldL2, NAMEN_L2, spieleL1, spieleL2, begruessen, begruesseOptimal, spieleL3, spieleL4, rechneL4, fuelleL4 };
