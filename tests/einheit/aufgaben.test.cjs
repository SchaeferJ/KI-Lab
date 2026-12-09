'use strict';
// Auswahlaufgaben aller Lektionen: Die Länge einer Antwort darf die richtige nicht verraten.
const test = require('node:test');
const assert = require('node:assert/strict');

const lektionen = {};
const gesammelt = [];
globalThis.KILabor = {
  registriereLektion: (def) => { lektionen[def.id] = def; },
  el: (tag, attrs, ...kinder) => ({ tag, attrs, kinder }),
  aufgabe: (bereich, ctx, def) => gesammelt.push(def),
};
for (const datei of ['lektion1', 'lektion2', 'lektion3', 'lektion4']) require(`../../js/${datei}.js`);

function auswahlaufgaben() {
  gesammelt.length = 0;
  for (const def of Object.values(lektionen))
    for (const s of def.schritte.filter((s) => /^Aufgabe \d/.test(s.titel))) s.zeige({ append() {} }, {});
  return gesammelt.slice();
}

test('Auswahlaufgaben: je eine richtige Antwort, jede falsche mit Hinweis', () => {
  const aufgaben = auswahlaufgaben();
  assert.equal(aufgaben.length, 11);
  for (const a of aufgaben) {
    assert.equal(a.antworten.filter((x) => x.richtig).length, 1, a.frage);
    for (const x of a.antworten.filter((x) => !x.richtig)) assert.ok(x.hinweis, x.text);
  }
});

test('Auswahlaufgaben: die richtige Antwort ist nicht systematisch die längste, kürzeste oder mittlere', () => {
  const lage = { laengste: [], kuerzeste: [], mittlere: [] };
  for (const a of auswahlaufgaben()) {
    const richtig = a.antworten.find((x) => x.richtig).text.length;
    const andere = a.antworten.filter((x) => !x.richtig).map((x) => x.text.length);
    const wo = andere.every((l) => richtig > l) ? 'laengste' : andere.every((l) => richtig < l) ? 'kuerzeste' : 'mittlere';
    lage[wo].push(a.antworten.find((x) => x.richtig).text.slice(0, 40));
  }
  for (const [wo, liste] of Object.entries(lage)) assert.ok(liste.length <= 5, `${liste.length}× ${wo}: ${liste.join(' | ')}`);
});
