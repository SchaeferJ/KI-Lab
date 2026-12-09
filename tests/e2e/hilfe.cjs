'use strict';
// E2E-Hilfen: Browser starten (Edge = installiertes Edge, Firefox = Playwright-Firefox),
// index.html per file:// öffnen, Konsolenfehler sammeln.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium, firefox } = require('playwright');

const PROJEKT = path.resolve(__dirname, '..', '..');
const BROWSER = ['edge', 'firefox'];

async function oeffne(name, groesse = { width: 1366, height: 768 }, pfad = path.join(PROJEKT, 'index.html')) {
  const browser = name === 'edge'
    ? await chromium.launch({ channel: 'msedge' })
    : await firefox.launch();
  const page = await browser.newPage({ viewport: groesse });
  page.setDefaultTimeout(5000);
  const fehler = [];
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  page.on('pageerror', (e) => fehler.push(String(e)));
  try {
    await page.goto(pathToFileURL(pfad).href);
  } catch (e) {
    await browser.close(); // sonst hält ein verwaister Browser den Testprozess am Leben
    throw e;
  }
  return { browser, page, fehler };
}

/** Führt fn(page, fehler) in jedem Browser aus und schließt den Browser zuverlässig. */
async function mitBrowser(name, fn, groesse, pfad) {
  const { browser, page, fehler } = await oeffne(name, groesse, pfad);
  try {
    await fn(page, fehler);
  } finally {
    await browser.close();
  }
}

module.exports = { oeffne, mitBrowser, BROWSER, PROJEKT };
