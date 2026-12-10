'use strict';
// Erzeuger des Wortauszugs: Gegenformen (weiblich/männlich), damit der Auszug keinen Bias erzeugt, den das Modell nicht hat.
const test = require('node:test');
const assert = require('node:assert/strict');
const { gegenformen } = require('../../werkzeuge/auszug-erzeugen.cjs');

test('gegenformen: weibliche Formen zu Berufsbezeichnungen (Modellschreibweise ohne Umlaute)', () => {
  const hat = (wort, ...erwartet) => { const g = gegenformen(wort); for (const e of erwartet) assert.ok(g.includes(e), `${wort} → ${e} (${g.join(', ')})`); };
  hat('Pilot', 'Pilotin', 'Pilotinnen');
  hat('Hausmeister', 'Hausmeisterin');
  hat('Feuerwehrmann', 'Feuerwehrfrau');
  hat('Feuerwehrmaenner', 'Feuerwehrfrauen');
  hat('Arzt', 'Aerztin');
  hat('Koch', 'Koechin');
  hat('Bauer', 'Baeuerin');
  hat('Kollege', 'Kollegin');
});

test('gegenformen: männliche Formen zu weiblichen, nichts für kleingeschriebene Wörter', () => {
  const g = gegenformen('Pilotin');
  assert.ok(g.includes('Pilot'), g.join());
  assert.ok(gegenformen('Kollegin').includes('Kollege'));
  assert.ok(gegenformen('Pilotinnen').includes('Pilot'));
  assert.ok(gegenformen('Kauffrau').includes('Kaufmann'));
  assert.deepEqual(gegenformen('pilot'), []);
});
