'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const PROJEKT = path.resolve(__dirname, '..', '..');
const html = fs.readFileSync(path.join(PROJEKT, 'index.html'), 'utf8');

function dateien(ordner) {
  return fs.readdirSync(path.join(PROJEKT, ordner), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? dateien(path.join(ordner, e.name)) : [path.join(ordner, e.name)]);
}
const AUSLIEFERUNG = ['index.html', ...dateien('css'), ...dateien('js'), ...dateien('daten')];

test('Auslieferung: keine externen Adressen, keine Module, kein fetch', () => {
  for (const datei of AUSLIEFERUNG) {
    const inhalt = fs.readFileSync(path.join(PROJEKT, datei), 'utf8');
    assert.doesNotMatch(inhalt, /https?:\/\//, `${datei}: externe Adresse`);
    assert.doesNotMatch(inhalt, /^\s*(import|export)\s/m, `${datei}: ES-Modul`);
    assert.doesNotMatch(inhalt, /\bfetch\(/, `${datei}: fetch`);
  }
});

test('index.html: bindet nichts aus werkzeuge/ oder tests/ ein, jede js-Datei genau einmal', () => {
  assert.doesNotMatch(html, /(src|href)="(\.\/)?(werkzeuge|tests)\//);
  for (const datei of dateien('js')) {
    const src = datei.split(path.sep).join('/');
    const treffer = html.split(`<script src="${src}"></script>`).length - 1;
    assert.equal(treffer, 1, `${src} kommt ${treffer}-mal vor`);
  }
});
