'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { zurueck } = require('../../werkzeuge/umlaute.cjs');

test('zurueck übersetzt Umlaute zurück, mit den bekannten Ausnahmen', () => {
  const faelle = { Koenigin: 'Königin', Aerztin: 'Ärztin', Buergermeister: 'Bürgermeister',
    Feinfuehligkeit: 'Feinfühligkeit', Muenchen: 'München', Oesterreich: 'Österreich', Maedchen: 'Mädchen',
    Zuerich: 'Zürich', Muell: 'Müll', fuellen: 'füllen', Feuer: 'Feuer', neue: 'neue', Quelle: 'Quelle',
    aktuell: 'aktuell', individuell: 'individuell', Duell: 'Duell', Samuel: 'Samuel', Michael: 'Michael',
    Israel: 'Israel', Poet: 'Poet', Goethe: 'Goethe', Oboe: 'Oboe', Strasse: 'Strasse',
    Reinigungskraft: 'Reinigungskraft', Bundesrepublik_Deutschland: 'Bundesrepublik Deutschland' };
  for (const [ein, aus] of Object.entries(faelle)) assert.equal(zurueck(ein), aus, ein);
});

test('zurueck: weitere Fälle (Aero, sexuell, manuell, Itzehoe, Mehrwort mit Umlaut)', () => {
  const faelle = { Aerobic: 'Aerobic', sexuell: 'sexuell', manuell: 'manuell', Manuel: 'Manuel', Itzehoe: 'Itzehoe',
    Boeing: 'Boeing', Steuer: 'Steuer', Bauer: 'Bauer', Kuenstlerin: 'Künstlerin', Uebung: 'Übung',
    Freie_Universitaet: 'Freie Universität', zuerst: 'zuerst' };
  for (const [ein, aus] of Object.entries(faelle)) assert.equal(zurueck(ein), aus, ein);
});
