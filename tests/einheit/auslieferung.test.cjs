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
const CODE = ['index.html', ...dateien('css'), ...dateien('js')];

// Regeln für alles, was im Browser läuft (index.html, css, js): nichts aus dem Netz, keine Module, kein fetch/XHR.
const REGELN = [
  ['externe Adresse', /https?:\/\//i],
  ['protokoll-relative Adresse', /\b(?:src|href)\s*=\s*["']?\/\/|url\(\s*["']?\/\//i],
  ['CSS-@import', /@import\b/],
  ['ES-Modul', /^\s*(import|export)\s/m],
  ['dynamisches import()', /\bimport\s*\(/],
  ['Modul-Skript', /type\s*=\s*["']?module/i],
  ['fetch', /\bfetch\s*[(.]/],
  ['XMLHttpRequest', /\bXMLHttpRequest\b/],
  ['Netz-Schnittstelle', /\b(sendBeacon|WebSocket|EventSource)\b|\bnew\s+(Shared)?Worker\b/],
];
const verstoesse = (inhalt) => REGELN.filter(([, re]) => re.test(inhalt)).map(([name]) => name);

// Jeder Verweis in index.html muss auf eine ausgelieferte Datei unter css/ oder js/ zeigen.
function falscheVerweise(seite) {
  const verweise = [...seite.matchAll(/\b(?:src|href)\s*=\s*["']?([^"'\s>]+)/gi)].map((m) => m[1]);
  return verweise.filter((v) => !/^(css|js)\/[\w.\-/]+$/.test(v));
}

test('Prüfregeln erkennen typische Fallen für file:// und offline', () => {
  const schlecht = [
    'x = new XMLHttpRequest();', 'fetch (url)', 'window.fetch.call(window, url)', 'const m = await import("./a.js");',
    '<script type="module">let a = 1;</script>', '<link rel="stylesheet" href="//fonts.example.org/a.css">',
    '@import url(//fonts.example.org/a.css);', '@import "andere.css";', 'background: url(https://example.org/a.png)',
    'navigator.sendBeacon("/x", d)', 'new WebSocket("ws://x")', 'new EventSource("/x")', 'new Worker("w.js")',
    'export const a = 1;',
  ];
  for (const s of schlecht) assert.notDeepEqual(verstoesse(s), [], `nicht erkannt: ${s}`);
  const gut = ['const fetchen = 1;', 'el("a", { text: "Import" })', '/* lädt per <script>, funktioniert über file:// */',
    'background: url("../bild.png")', 'const Arbeiter = 1;'];
  for (const s of gut) assert.deepEqual(verstoesse(s), [], `fälschlich erkannt: ${s}`);

  const seiteSchlecht = ['<script src="tests/x.js"></script>', "<script src='tests/x.js'></script>",
    '<script src="../werkzeuge/a.js"></script>', '<script src="daten/woerter.js"></script>', '<img src="bilder/a.png">',
    '<link href="//fonts.example.org/a.css">'];
  for (const s of seiteSchlecht) assert.notDeepEqual(falscheVerweise(s), [], `Verweis nicht erkannt: ${s}`);
  assert.deepEqual(falscheVerweise('<link rel="stylesheet" href="css/labor.css"><script src="js/app.js"></script>'), []);
});

test('Auslieferung: keine externen Adressen, keine Module, kein fetch/XHR', () => {
  for (const datei of CODE) {
    const inhalt = fs.readFileSync(path.join(PROJEKT, datei), 'utf8');
    assert.deepEqual(verstoesse(inhalt), [], datei);
  }
  for (const datei of dateien('daten')) {
    const inhalt = fs.readFileSync(path.join(PROJEKT, datei), 'utf8');
    assert.doesNotMatch(inhalt, /https?:\/\//, `${datei}: externe Adresse`);
    assert.match(inhalt.slice(0, 1000), /\nglobalThis\.KILaborWoerter = \{/, `${datei}: unerwarteter Inhalt`);
  }
});

test('index.html: verweist nur auf vorhandene Dateien unter css/ und js/, jede js-Datei genau einmal', () => {
  assert.deepEqual(falscheVerweise(html), []);
  for (const m of html.matchAll(/\b(?:src|href)\s*=\s*["']?([^"'\s>]+)/gi))
    assert.ok(fs.existsSync(path.join(PROJEKT, m[1])), `${m[1]} fehlt`);
  for (const datei of dateien('js')) {
    const src = datei.split(path.sep).join('/');
    const treffer = html.split(`<script src="${src}"></script>`).length - 1;
    assert.equal(treffer, 1, `${src} kommt ${treffer}-mal vor`);
  }
});
