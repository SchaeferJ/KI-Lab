'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { mitBrowser, BROWSER } = require('./hilfe.cjs');
const { spieleL1, spieleL2, spieleL3, spieleL4 } = require('./durchlauf.cjs');

const LEKTIONEN = [['l1', spieleL1], ['l2', spieleL2], ['l3', spieleL3], ['l4', spieleL4]];

/** Kein horizontales Scrollen (Seite und Schrittbereich), „Weiter“ nach scrollIntoView sichtbar und nicht verdeckt. */
async function pruefeLayout(page, wo) {
  const m = await page.evaluate(() => {
    const d = document.documentElement, s = document.querySelector('.schritt');
    return { sw: d.scrollWidth, cw: d.clientWidth, ssw: s ? s.scrollWidth : 0, scw: s ? s.clientWidth : 0 };
  });
  assert.ok(m.sw <= m.cw, `${wo}: Seite scrollt horizontal (${m.sw} > ${m.cw})`);
  assert.ok(m.ssw <= m.scw, `${wo}: Schrittbereich scrollt horizontal (${m.ssw} > ${m.scw})`);
  const weiterKnopf = page.locator('#weiter');
  await weiterKnopf.scrollIntoViewIfNeeded();
  assert.equal(await weiterKnopf.isVisible(), true, `${wo}: „Weiter“ nicht sichtbar`);
  const frei = await weiterKnopf.evaluate((e) => {
    const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    return x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight && e.contains(document.elementFromPoint(x, y));
  });
  assert.equal(frei, true, `${wo}: „Weiter“ verdeckt oder außerhalb des Fensters`);
}

/** Global Constraint: Text ≥ 16 px. Prüft jedes HTML-Element mit eigenem Text (auch ausgeblendete, z. B. Tooltips). */
async function pruefeSchrift(page, wo) {
  const klein = await page.evaluate(() => [...document.querySelectorAll('#app *')]
    .filter((e) => !(e instanceof SVGElement) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
    .map((e) => ({ e, px: parseFloat(getComputedStyle(e).fontSize) }))
    .filter(({ px }) => px < 16)
    .map(({ e, px }) => `${e.tagName.toLowerCase()}.${[...e.classList].join('.')} ${px}px „${e.textContent.trim().slice(0, 30)}“`));
  assert.deepEqual([...new Set(klein)], [], `${wo}: Schrift unter 16 px`);
}

for (const name of BROWSER) {
  for (const groesse of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }]) {
    test(`Gesamt: alle vier Lektionen in einer Sitzung, ${groesse.width}×${groesse.height} (${name})`, async () => {
      await mitBrowser(name, async (page, fehler) => {
        let ladezeit = null;
        for (const [id, spiele] of LEKTIONEN) {
          await spiele(page, id !== 'l4' ? {} : {
            beiSchritt: async (nr, phase) => {
              if (nr !== 1 || phase !== 'start') return;
              ladezeit = await page.evaluate(async () => {
                const t = performance.now();
                await KILabor.woerter.laden();
                return performance.now() - t;
              });
            }
          });
        }
        await page.locator('#zurueck-lernpfad').click();
        const klassen = await page.locator('[data-knoten]').evaluateAll((k) => k.map((e) => e.classList.contains('erledigt')));
        assert.deepEqual(klassen, [true, true, true, true]);
        assert.ok(ladezeit < 3000, `Ladezeit ${Math.round(ladezeit)} ms`);
        console.log(`Ladezeit der Wortdaten (${name}, ${groesse.width}×${groesse.height}): ${Math.round(ladezeit)} ms`);
        assert.deepEqual(fehler, []);
      }, groesse);
    });
  }

  test(`Gesamt: 1280×650 (Windows 125 %) – kein horizontales Scrollen, „Weiter“ erreichbar, Schrift ≥ 16 px (${name})`, async () => {
    await mitBrowser(name, async (page, fehler) => {
      await pruefeSchrift(page, 'Lernpfad');
      for (const [id, spiele] of LEKTIONEN) {
        await spiele(page, { beiSchritt: async (nr, phase) => {
          await pruefeLayout(page, `${id} Schritt ${nr} (${phase})`);
          await pruefeSchrift(page, `${id} Schritt ${nr} (${phase})`);
        } });
      }
      assert.deepEqual(fehler, []);
    }, { width: 1280, height: 650 });
  });
}
