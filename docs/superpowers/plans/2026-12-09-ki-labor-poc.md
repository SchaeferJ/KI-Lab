# KI-Labor PoC – Umsetzungsplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ein offline per Doppelklick startbarer Browser-Prototyp mit Lernpfad und vier spielbaren KI-Lektionen (überwachtes, unüberwachtes, bestärkendes Lernen, Bias in Word Embeddings).

**Architecture:** Eine HTML-Seite, klassische Skripte ohne Bibliotheken, gemeinsamer Namensraum `globalThis.KILabor`. Lektionen registrieren sich beim Rahmen (`KILabor.registriereLektion`). Lernlogik liegt je Lektion in einer eigenen `*-logik.js`, die auch unter Node läuft und dort getestet wird. Die Oberflächen werden mit Playwright über `file://` in Edge und Firefox getestet. Die Wortdaten erzeugt ein Node-Skript aus `german.model` als klassische Skriptdatei, die erst beim Start von Lektion 4 geladen wird.

**Tech Stack:** HTML/CSS/Vanilla-JS (ES2020, keine Module) · Node.js 26 (`node --test`) für Einheitstests und das Erzeugungsskript · Playwright (devDependency) mit `channel: 'msedge'` (installiertes Edge) und Playwright-Firefox.

**Spec:** `docs/superpowers/specs/2026-12-09-ki-labor-poc-design.md` (freigegeben 2026-12-09). Texte, Begründungen und Inhalte stehen dort. Dieser Plan legt Dateien, Schnittstellen, Werte und Tests fest.

**Bewusste Abweichungen von der Spec:**
- Firefox wird nicht nur per Headless-Bildschirmfoto, sondern mit Playwright-Firefox automatisiert durchgeklickt. Das ist gründlicher. Jochens Klicktest im echten Firefox bleibt.
- Jede Lektion bekommt zusätzlich eine `*-logik.js`, damit die Lernlogik ohne Browser testbar ist.

## Global Constraints

- Start per Doppelklick auf `index.html` (`file://`), komplett offline, keine Administratorrechte, keine Installation.
- Nichts aus dem Internet: keine CDNs, keine Webfonts, keine Online-Dienste. Zur Laufzeit keine Bibliotheken.
- Browser: Microsoft Edge und Firefox (aktuell). Beide müssen funktionieren.
- Keine ES-Module, kein `fetch`/XHR. Nur klassische `<script src>` (auch dynamisch eingefügt).
- Oberfläche auf Deutsch, du-Form, kurze Sätze, warm und alltagsnah. **Keine sichtbare Mathematik** (keine Formeln, keine Achsen mit Zahlen). Ähnlichkeiten und Werte als Balken oder Leuchtstärke, nicht als Zahl.
- Farben: Hintergrund `#0B1020`–`#1A2240`, Cyan `#22D3EE` (erledigt/positiv), Violett `#A78BFA` (aktuell/Aktion), Pink `#F472B6` (zweite Datenfarbe).
- Schriften: Bahnschrift (Überschriften, Labels), Segoe UI (Fließtext), Fallback `system-ui`.
- Fließtext ≥ 16 px, Überschriften ≥ 22 px, kräftige Linien, hoher Kontrast. Nichts Wichtiges nur über Leuchteffekte (beamertauglich).
- Zielauflösung 1366×768 bis 1920×1080, Bedienung per Maus, Drag & Drop über Pointer-Events.
- Zufall ausschließlich über `KILabor.zufall(seed)`, damit jede Vorführung gleich abläuft.
- Kein gespeicherter Fortschritt: Neuladen setzt alles zurück.
- Name neutral „KI-Labor“, kein Firmenname, kein Logo.
- Nur in der Entwicklung: Node.js, Playwright, `werkzeuge/`, `tests/`, `docs/`. Nichts davon gehört zur Auslieferung.
- Commit-Nachrichten enden mit der Zeile `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Freie Eingabe im Wortrechner:** Kleinschreibung („berlin“), Umlaute und ß, Leerzeichen vorne, hinten und zwischen Wörtern, leere Felder, unbekannte Wörter. Erwartet: Es wird die häufigste Schreibvariante genommen, Umlaute werden übersetzt, Mehrwort-Eingaben werden zum Unterstrich-Bigramm, leere Felder werden ignoriert, und bei Unbekanntem erscheint ein freundlicher Hinweis statt einer leeren Liste. → Tests in Task 12 und Task 13.
2. **Windows-Skalierung 125 %** (Laptop 1600×900 ergibt etwa 1280×650 CSS-Pixel): nichts abgeschnitten, kein horizontales Scrollen, „Weiter“ erreichbar. → Test in Task 14.
3. **Lektion mittendrin abbrechen (✕) und neu starten:** Laufende Timer und Animationen stoppen, der Lektionszustand ist frisch. → Tests in Task 3 und Task 10.
4. **Schnelles oder doppeltes Klicken** auf „Weiter“, „Prüfen“ oder Gesten während einer Animation: Es passiert genau ein Schritt bzw. eine Aktion. → Tests in Task 3 und Task 10.
5. **Drag & Drop in Lektion 2:** Ein Alien wird außerhalb jeder Gruppe fallen gelassen, eine Gruppe bleibt leer, nicht alle Aliens sind zugeordnet. Erwartet: Das Alien geht zurück in den Vorrat, leere Gruppen werden ignoriert, und es erscheint der Hinweis „Ordne zuerst alle Aliens einer Gruppe zu.“ → Tests in Task 7 und Task 8.

---

## Dateistruktur

```
index.html                  Seite, lädt alle Skripte in fester Reihenfolge
css/labor.css               Gestaltung (Design-Tokens als CSS-Variablen)
js/kern.js                  Namensraum, zufall(seed), mischen()
js/aufgabe.js               Aufgaben-Baustein (Auswahl mit Begründung)
js/app.js                   Lernpfad, Navigation, Lektionsrahmen, Abschluss
js/aliens.js                SVG-Zeichner für Aliens (Planet A und B)
js/lektion1-logik.js  js/lektion1.js     Logik bzw. Oberfläche Lektion 1
js/lektion2-logik.js  js/lektion2.js     … Lektion 2
js/lektion3-logik.js  js/lektion3.js     … Lektion 3
js/woerter-logik.js         Wortdaten laden, nachschlagen, rechnen
js/wortrechner.js           Wortrechner-Oberflächenbaustein
js/lektion4.js              Oberfläche Lektion 4
daten/woerter.js            erzeugter Embedding-Auszug (~15–20 MB)
werkzeuge/                  auszug-erzeugen.cjs, umlaute.cjs, rechnungen.json,
                            alien-galerie.html, zip-erstellen.ps1, modell/ (gitignored)
tests/einheit/*.test.cjs    node --test (Logik)
tests/e2e/*.test.cjs        node --test + Playwright (Oberfläche)
tests/e2e/hilfe.cjs         Browserstart, Fehler sammeln
tests/e2e/durchlauf.cjs     Helfer: spieleL1(page) … spieleL4(page)
tests/fixtures/testlektion.js   Test-Lektion für den Rahmen
```

Skriptreihenfolge in `index.html` (jede Task fügt ihr Tag an der richtigen Stelle ein): `kern, aufgabe, app, aliens, lektion1-logik, lektion1, lektion2-logik, lektion2, lektion3-logik, lektion3, woerter-logik, wortrechner, lektion4`. `daten/woerter.js` steht **nicht** in `index.html` und wird dynamisch geladen.

**Namensraum-Muster für jede `js/*.js`** (läuft im Browser und unter Node per `require`):
```js
(function (K) {
  // … K.xyz = …
})(globalThis.KILabor = globalThis.KILabor || {});
```
DOM-Zugriffe nur innerhalb von Funktionen, nie beim Laden. Dadurch lassen sich `*-logik.js`, `kern.js` und `aliens.js` unter Node laden.

---

### Task 1: Gerüst, Kern und Testumgebung

**Files:**
- Create: `.gitignore`, `package.json`, `index.html`, `css/labor.css`, `js/kern.js`
- Test: `tests/einheit/kern.test.cjs`, `tests/e2e/hilfe.cjs`, `tests/e2e/start.test.cjs`

**Interfaces:**
- Produces: `KILabor.zufall(seed: number) -> () => number` (Werte in [0,1), Mulberry32) · `KILabor.mischen(liste: T[], rng) -> T[]` (neues Array, Fisher-Yates, Eingabe unverändert) · `hilfe.oeffne(name: 'edge'|'firefox', groesse = {width:1366, height:768}, pfad = <Projekt>/index.html) -> Promise<{browser, page, fehler: string[]}>` (öffnet `pfad` per `pathToFileURL`, sammelt `console`-Fehler und `pageerror` in `fehler`) · `hilfe.BROWSER = ['edge','firefox']`.

- [ ] **Step 1: Lokales Git-Repository und `.gitignore` anlegen**
  `git init`; `.gitignore`: `node_modules/`, `werkzeuge/modell/`, `.superpowers/`, `.playwright-mcp/`, `*.zip`.
- [ ] **Step 2: `package.json` anlegen und Playwright installieren**
  Scripts: `"test": "node --test tests/einheit/"`, `"e2e": "node --test --test-concurrency=1 tests/e2e/"`, `"auszug": "node werkzeuge/auszug-erzeugen.cjs"`. Dann `npm install -D playwright` und `npx playwright install firefox`. Edge wird über `chromium.launch({ channel: 'msedge' })` genutzt, ohne Download.
- [ ] **Step 3: Failing Test `tests/einheit/kern.test.cjs`**
```js
require('../../js/kern.js'); const K = globalThis.KILabor;
test('zufall ist reproduzierbar und liegt in [0,1)', () => {
  const a = K.zufall(42), b = K.zufall(42);
  const xs = [a(), a(), a(), a(), a()];
  assert.deepEqual(xs, [b(), b(), b(), b(), b()]);
  xs.forEach(x => assert.ok(x >= 0 && x < 1));
  assert.notEqual(K.zufall(43)(), K.zufall(42)());
});
test('mischen ist eine reproduzierbare Permutation', () => {
  const ein = [1,2,3,4,5,6,7,8,9,10];
  const m1 = K.mischen(ein, K.zufall(7)), m2 = K.mischen(ein, K.zufall(7));
  assert.deepEqual(m1, m2);
  assert.deepEqual([...m1].sort((x,y)=>x-y), ein);
  assert.deepEqual(ein, [1,2,3,4,5,6,7,8,9,10]);
});
```
- [ ] **Step 4:** `npm test` → FAIL (`K.zufall is not a function`)
- [ ] **Step 5: `js/kern.js` implementieren** (Namensraum-Muster, Mulberry32, Fisher-Yates)
- [ ] **Step 6:** `npm test` → PASS
- [ ] **Step 7: `index.html` und `css/labor.css` anlegen**
  `<html lang="de">`, `<meta charset="utf-8">`, `<title>KI-Labor</title>`, `<link rel="stylesheet" href="css/labor.css">`, `<div id="app"></div>`, `<script src="js/kern.js"></script>`. CSS: Design-Tokens aus den Global Constraints als Variablen (`--bg`, `--bg-hell`, `--cyan`, `--violett`, `--pink`, `--schrift-titel`, `--schrift-text`), Grundtypografie (≥ 16 px / ≥ 22 px), dunkler Hintergrund wie Entwurf C (`.superpowers/brainstorm/*/content/stilrichtung.html`).
- [ ] **Step 8: E2E `tests/e2e/hilfe.cjs` und `tests/e2e/start.test.cjs`**
  Für jeden Browser in `BROWSER`: Titel ist `"KI-Labor"`, `#app` existiert, `fehler` ist leer.
- [ ] **Step 9:** `npm run e2e` → PASS in Edge und Firefox
- [ ] **Step 10: Commit** `git add -A && git commit -m "Gerüst, Kern und Testumgebung"` (+ Co-Authored-By-Zeile)

---

### Task 2: Lernpfad (Startseite)

**Files:**
- Create: `js/app.js`
- Modify: `index.html` (Script-Tag), `css/labor.css`
- Test: `tests/e2e/lernpfad.test.cjs`

**Interfaces:**
- Consumes: `KILabor` aus Task 1.
- Produces: `KILabor.LERNPFAD` (Daten unten) · `KILabor.zeigeLernpfad(): void` (rendert in `#app`) · `KILabor.erledigt: Set<string>` · `KILabor.starteLektion(id: string): void` (in dieser Task ein Platzhalter, Task 3 ersetzt ihn) · Initialisierung über `DOMContentLoaded` mit `zeigeLernpfad()`.
- DOM-Haken: spielbare Knoten `[data-knoten="l1"]` … `"l4"`, „demnächst“-Knoten `[data-demnaechst]` mit sichtbarem bzw. `title`-Text „demnächst“, erledigte Knoten haben die Klasse `erledigt`, Kapitelüberschriften `.kapitel h2`.

`KILabor.LERNPFAD` (Titel wörtlich aus der Spec):
```js
[{ kapitel: 'Verfahren', knoten: [
   { id: 'l1', titel: 'Überwachtes Lernen' }, { id: 'l2', titel: 'Unüberwachtes Lernen' },
   { id: 'l3', titel: 'Bestärkendes Lernen' }, { titel: 'Auffälligkeiten finden', demnaechst: true } ] },
 { kapitel: 'Modelle', knoten: [
   { titel: 'Wie ein neuronales Netz lernt', demnaechst: true },
   { titel: 'Wie Sprachmodelle Texte schreiben', demnaechst: true },
   { titel: 'Wie KI Bilder erkennt', demnaechst: true } ] },
 { kapitel: 'Risiken', knoten: [
   { id: 'l4', titel: 'Wenn KI Vorurteile lernt (Bias)' },
   { titel: 'Sensible Daten in Prompts', demnaechst: true },
   { titel: 'Erfundene Antworten (Halluzinationen)', demnaechst: true } ] }]
```

- [ ] **Step 1: Failing E2E `tests/e2e/lernpfad.test.cjs`** (je Browser)
  - `h1` hat den Text „KI-Labor“, darunter steht ein nicht leerer Begrüßungstext (ein bis zwei Sätze, siehe Spec 6.1).
  - `.kapitel h2` hat die Texte `['Verfahren','Modelle','Risiken']`.
  - Die spielbaren Knoten sind genau `l1,l2,l3,l4` mit den obigen Titeln. `[data-demnaechst]` zählt 6 Knoten mit den obigen Titeln.
  - Spion: `page.evaluate(() => { window.__start = []; KILabor.starteLektion = id => __start.push(id); })`. Ein Klick auf einen „demnächst“-Knoten ergibt `__start` leer, ein Klick auf `l3` ergibt `['l3']`.
  - `KILabor.erledigt.add('l2'); KILabor.zeigeLernpfad()` → `[data-knoten="l2"]` hat die Klasse `erledigt`.
  - `fehler` ist leer.
- [ ] **Step 2:** `npm run e2e` → FAIL
- [ ] **Step 3: Lernpfad in `js/app.js` implementieren**
  Netzdarstellung wie Entwurf C: Knoten als Kreise, Verbindungslinien als SVG, Kapitel als Gruppen. Spielbare Knoten leuchten (violett, erledigt cyan), „demnächst“ ist gedimmt und gestrichelt. Die empfohlene Reihenfolge ist durch Nummern ①–④ sichtbar, alle vier sind jederzeit klickbar.
- [ ] **Step 4:** `npm run e2e` → PASS
- [ ] **Step 5: Commit** „Lernpfad“

---

### Task 3: Lektionsrahmen und Aufgaben-Baustein

**Files:**
- Modify: `js/app.js` (Rahmen, ersetzt den Platzhalter `starteLektion`)
- Create: `js/aufgabe.js`, `tests/fixtures/testlektion.js`
- Test: `tests/e2e/rahmen.test.cjs`

**Interfaces:**
- Consumes: `KILabor.zufall`, `zeigeLernpfad`, `erledigt` (Task 1–2).
- Produces:
  - `KILabor.registriereLektion(def: { id, titel, mitnehmen: string, schritte: Schritt[] }): void`
  - `Schritt = { titel: string, rolle?: boolean, sperrt?: boolean, aufgabe?: boolean, zeige(bereich: HTMLElement, ctx: Kontext): void | (() => void) }`. Ein Rückgabewert ist die Aufräumfunktion. Sie wird beim Verlassen des Schritts aufgerufen (Weiter **und** ✕).
  - `Kontext = { zustand: object, rng: () => number, weiter: { freigeben(): void, sperren(): void }, wertung(ersterVersuch: boolean): void }`. `zustand` ist bei jedem Lektionsstart ein neues `{}`, `rng = KILabor.zufall(SEEDS[id] ?? 1)` mit `SEEDS = { l1: 101, l2: 202, l3: 303, l4: 404 }`.
  - `KILabor.starteLektion(id)`, Abschluss-Bildschirm, `KILabor.erledigt.add(id)` nach dem Abschluss.
  - `KILabor.aufgabe(bereich, ctx, { frage: string, antworten: { text: string, richtig: boolean, hinweis?: string }[] }): void`. Die Antwort-Knöpfe tragen `data-richtig="ja|nein"`. `text` enthält die Begründung („Ja, denn …“).
- DOM-Haken: `#weiter`, `#schliessen` (✕), `#schritt-anzeige` („Schritt 2 / 5“), `#fortschritt` (Balken, `style.width` in %), `#rolle-banner` mit dem Text **„Du bist jetzt die KI“**, `#abschluss`, `#zurueck-lernpfad`, `.hinweis` (Aufgaben-Hinweis).
- Regeln: `#weiter` ist freigegeben, außer der Schritt hat `sperrt: true` (dann gibt erst `ctx.weiter.freigeben()` frei). `y` im Abschluss = Anzahl der Schritte mit `aufgabe: true`, `x` = Anzahl der `wertung(true)`. `wertung` zählt pro Schritt nur einmal. Im Aufgaben-Baustein gilt: Ein falscher Klick zeigt den `hinweis` und deaktiviert den Knopf, ein richtiger Klick ruft `ctx.wertung(ersterVersuch)` und `ctx.weiter.freigeben()` auf. Klicks auf `#weiter` innerhalb eines laufenden Schrittwechsels werden ignoriert.

`tests/fixtures/testlektion.js` registriert `id: 'test'`, `mitnehmen: 'Merksatz'`, fünf Schritte:
1. `'Eins'`: zählt `ctx.zustand.besuche = (ctx.zustand.besuche||0)+1` und zeigt ihn als `#besuche` an. Zeigt `ctx.rng()` als `#rng` an.
2. `'Rolle'`, `rolle: true`.
3. `'Sperre'`, `sperrt: true`: der Knopf `#frei` ruft `ctx.weiter.freigeben()` auf.
4. `'Frage'`, `aufgabe: true`, `sperrt: true`: `KILabor.aufgabe(b, ctx, { frage: 'Test?', antworten: [{ text: 'A', richtig: false, hinweis: 'Nein, weil A falsch ist.' }, { text: 'B', richtig: true }] })`.
5. `'Timer'`: `setInterval(() => window.__ticks = (window.__ticks||0) + 1, 10)`, gibt `() => clearInterval(…)` zurück.

- [ ] **Step 1: Failing E2E `tests/e2e/rahmen.test.cjs`** (je Browser; die Fixture wird per `page.addScriptTag({ path })` nach dem Laden eingefügt, dann folgt `KILabor.starteLektion('test')`)
  - `#schritt-anzeige` zeigt „Schritt 1 / 5“, `#fortschritt` hat die Breite „20%“, `#besuche` zeigt „1“, `#rolle-banner` ist nicht sichtbar.
  - **Doppelklick** auf `#weiter` → „Schritt 2 / 5“ (nicht 3). `#rolle-banner` ist sichtbar mit „Du bist jetzt die KI“.
  - Schritt 3: `#weiter` ist deaktiviert, nach `#frei` aktiv.
  - Schritt 4: Ein Klick auf `[data-richtig="nein"]` zeigt `.hinweis` mit „Nein, weil A falsch ist.“, der Knopf ist deaktiviert, `#weiter` ebenfalls. Nach `[data-richtig="ja"]` ist `#weiter` aktiv.
  - Schritt 5 → Weiter → `#abschluss` enthält „0 von 1 Aufgaben gelöst“ und „Merksatz“. `#zurueck-lernpfad` führt zum Lernpfad, und `KILabor.erledigt.has('test')` ist wahr.
  - Neuer Start, Frage gleich richtig beantwortet → „1 von 1 Aufgaben gelöst“.
  - **Abbruch:** neuer Start, bis Schritt 5, `#schliessen` → Lernpfad sichtbar. `__ticks` steigt 100 ms später nicht mehr.
  - **Neustart:** `#besuche` zeigt wieder „1“, `#rng` zeigt denselben Wert wie beim ersten Start.
  - `fehler` ist leer.
- [ ] **Step 2:** `npm run e2e` → FAIL
- [ ] **Step 3: Rahmen in `js/app.js` und `js/aufgabe.js` implementieren** (Script-Tags in `index.html`)
  Kopfzeile mit Lektionstitel, Schrittanzeige, Fortschrittsbalken und ✕. Ein Schritt füllt den Bildschirm. Abschluss mit „x von y Aufgaben gelöst“, `mitnehmen` und dem Knopf zum Lernpfad.
- [ ] **Step 4:** `npm run e2e` → PASS
- [ ] **Step 5: Commit** „Lektionsrahmen und Aufgaben-Baustein“

---

### Task 4: Alien-Zeichner und Freigabe durch Jochen

**Files:**
- Create: `js/aliens.js`, `werkzeuge/alien-galerie.html`
- Test: `tests/einheit/aliens.test.cjs`

**Interfaces:**
- Produces:
  - `KILabor.aliens.FARBEN_A = { gruen: '#4ADE80', violett: '#C084FC', orange: '#FB923C' }`, `KILabor.aliens.ANTENNE = { rot: '#F87171', blau: '#60A5FA', gelb: '#FACC15' }`
  - `KILabor.aliens.svgA(m: { augen: 1|2|3, finger: 2|3|4, farbe: 'gruen'|'violett'|'orange', muster: 'punkte'|'streifen'|'keins', antenne?: 'rot'|'blau'|'gelb' }, groesse = 120) -> string` (Planet A, für Lektion 1 und 3)
  - `KILabor.aliens.svgB(m: { form: 'rund'|'eckig'|'lang', beine: 2|4|6, farbe: string }, groesse = 120) -> string` (Planet B, für Lektion 2)
  - SVG-Markup ohne `xmlns` (wird per `innerHTML` eingefügt), mit `viewBox`, Wurzel mit `data-*` aller Merkmale. Elementklassen: `auge`, `finger` (zwei Hände, je `finger` Stück), `muster-punkte`/`muster-streifen`, `antenne`, `bein`.

- [ ] **Step 1: Failing Test `tests/einheit/aliens.test.cjs`**
```js
const n = (s, cls) => (s.match(new RegExp(`class="${cls}"`, 'g')) || []).length;
const a = K.aliens.svgA({ augen: 3, finger: 4, farbe: 'gruen', muster: 'streifen' });
assert.equal(n(a, 'auge'), 3); assert.equal(n(a, 'finger'), 8);
assert.ok(a.includes('#4ADE80') && a.includes('muster-streifen') && a.includes('data-augen="3"'));
assert.ok(!a.includes('antenne') && !a.includes('xmlns') && !a.includes('http'));
const k = K.aliens.svgA({ augen: 1, finger: 2, farbe: 'orange', muster: 'keins', antenne: 'blau' });
assert.ok(!k.includes('muster-') && k.includes('class="antenne"') && k.includes('#60A5FA'));
const b = K.aliens.svgB({ form: 'eckig', beine: 6, farbe: '#38BDF8' });
assert.equal(n(b, 'bein'), 6); assert.ok(b.includes('data-form="eckig"'));
assert.equal(K.aliens.svgA({ augen: 2, finger: 3, farbe: 'violett', muster: 'punkte' }),
             K.aliens.svgA({ augen: 2, finger: 3, farbe: 'violett', muster: 'punkte' }));
```
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: `js/aliens.js` implementieren**
  Freundliche, klare Figuren im Labor-Stil. Augen und Finger müssen bei 90 px sicher **zählbar** sein (Finger als deutlich getrennte Striche bzw. Kreise an zwei Händen). Planet B hat sichtbar andere Körperformen und Beine als Planet A.
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5: Galerie `werkzeuge/alien-galerie.html`** (lädt `../js/kern.js` und `../js/aliens.js`): die 9 Trainings-Aliens aus Task 5, ein Alien mit jeder Antennenfarbe sowie die 3 Gruppen von Planet B, jeweils bei 90 px und 140 px.
- [ ] **Step 6: Checkpoint – Freigabe durch Jochen.** Die Galerie als Bildschirm im Visual Companion zeigen (Inhalt nach `.superpowers/brainstorm/<sitzung>/content/aliens.html` kopieren, dabei die Skripte inline einbetten). Läuft der Server nicht mehr, wird er mit demselben `--project-dir` neu gestartet (siehe Brainstorming-Skill, `visual-companion.md`). **Auf Jochens OK warten**, Änderungswünsche umsetzen, Tests grün halten. Erst danach Task 6, 8 und 10 beginnen.
- [ ] **Step 7: Commit** „Alien-Zeichner“

---

### Task 5: Lektion 1 – Daten und Lernverfahren

**Files:**
- Create: `js/lektion1-logik.js`
- Test: `tests/einheit/lektion1.test.cjs`

**Interfaces:**
- Produces: `KILabor.l1 = { SPEZIES, REGELN, TRAINING, TEST, KI_REIHENFOLGE, wichtigkeit, klassifiziere }`
  - `SPEZIES = ['Zorb','Quib','Flink']`, `REGELN = { Zorb: { augen: 1, finger: 4 }, Quib: { augen: 2, finger: 2 }, Flink: { augen: 3, finger: 3 } }`
  - `Alien = { id: string, spezies: string, augen, finger, farbe, muster }`
  - `TRAINING` (9, Lateinisches Quadrat aus Farbe und Muster: jede Farbe und jedes Muster genau einmal pro Spezies, alle 9 Kombinationen verschieden):
    Zorb: (gruen,punkte) (violett,streifen) (orange,keins) · Quib: (gruen,streifen) (violett,keins) (orange,punkte) · Flink: (gruen,keins) (violett,punkte) (orange,streifen). Die ids lauten `z1..z3, q1..q3, f1..f3`.
  - `TEST` (6): `t1` Zorb (gruen,punkte) · **`t2` Zorb (violett,keins)**, sieht aus wie Quib · `t3` Quib (orange,punkte) · **`t4` Quib (gruen,keins)**, sieht aus wie Flink · `t5` Flink (violett,punkte) · `t6` Flink (orange,streifen). Feld `taeuscht: 'Quib'` bzw. `'Flink'` bei t2 und t4.
  - `KI_REIHENFOLGE = ['z1','q1','f1','z2','q2','f2','z3','q3','f3']`
  - `wichtigkeit(beispiele: Alien[]) -> { augen, finger, farbe, muster }` mit Werten in [0,1]: Für jedes Merkmal f gilt `treffer_f = Σ_wert max_spezies anzahl(f=wert, spezies) / n`, `wichtigkeit_f = max(0, (treffer_f − 1/3) / (2/3))`. Bei n = 0 sind alle Werte 0.
  - `klassifiziere(alien, beispiele) -> string`: Gewichte w = `wichtigkeit(beispiele)`. Gewählt wird das Beispiel mit dem höchsten `Σ_f w_f·[alien.f === beispiel.f]` (bei Gleichstand das erste), Ergebnis ist dessen Spezies.

- [ ] **Step 1: Failing Test `tests/einheit/lektion1.test.cjs`**
  - `TRAINING.length === 9`, je Spezies 3, `augen`/`finger` entsprechen `REGELN`. Pro Spezies sind die Farben `{gruen,violett,orange}` und Muster `{punkte,streifen,keins}` vollständig. Die 9 Kombinationen sind verschieden.
  - `TEST.length === 6`, je Spezies 2. Die Test-Aliens, deren (farbe,muster) zu einem Trainings-Alien einer **anderen** Spezies gehört, sind genau `['t2','t4']`.
  - `assert.deepEqual(wichtigkeit(TRAINING), { augen: 1, finger: 1, farbe: 0, muster: 0 })`
  - `wichtigkeit([TRAINING[0]])` ergibt überall 1, `wichtigkeit([])` überall 0.
  - Für alle t aus `TEST` gilt `klassifiziere(t, TRAINING) === t.spezies`.
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: `js/lektion1-logik.js` implementieren**
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5: Commit** „Lektion 1: Daten und Lernverfahren“

---

### Task 6: Lektion 1 – Oberfläche

**Files:**
- Create: `js/lektion1.js`, `tests/e2e/durchlauf.cjs` (mit `spieleL1`)
- Modify: `index.html`, `css/labor.css`
- Test: `tests/e2e/lektion1.test.cjs`

**Interfaces:**
- Consumes: `registriereLektion`, `Kontext`, `aufgabe` (Task 3), `aliens.svgA` (Task 4), `KILabor.l1` (Task 5).
- Produces: Lektion `l1` (8 Schritte) · `durchlauf.spieleL1(page, { fehlerBei = [] } = {}) -> Promise<void>` (spielt die Lektion bis `#abschluss`, Test-Aliens aus `fehlerBei` werden absichtlich falsch zugeordnet, Aufgaben immer richtig).
- DOM-Haken: Test-Aliens `[data-test-alien="t1"]` mit Knöpfen `[data-spezies="Zorb"]` usw., `#pruefen`, Ergebnis `[data-ergebnis="richtig|falsch"]`, Erklärung `.entscheidend`, Balken `[data-merkmal="augen"]` usw. (`style.width` in %), `#vergleich`.

Schritte (Texte nach Spec 7.1, du-Form):
1. **Kurz erklärt:** enthält „Eine KI lernt aus Beispielen, bei denen die richtige Antwort dabeisteht.“
2. **Training** (`rolle`): die 9 `TRAINING`-Aliens mit Namen als Bestimmungsbuch, Knopf „Ich habe mir Regeln überlegt“ (= Weiter).
3. **Test** (`rolle`, `sperrt`): `TEST` gemischt mit `ctx.rng`. `#pruefen` ist erst aktiv, wenn alle 6 zugeordnet sind. Danach ✓/✗ je Alien. Falsche bekommen `.entscheidend` mit z. B. „Entscheidend: 1 Auge und 4 Finger → Zorb“ (Singular „Auge“ bei 1). Dann `ctx.zustand.duRichtig` setzen und `weiter.freigeben()` aufrufen.
4. **Jetzt die KI** (`sperrt`): die Beispiele in `KI_REIHENFOLGE` erscheinen nacheinander (≈ 600 ms je Beispiel). Die vier Balken zeigen jeweils `wichtigkeit(bisherige)`. Danach sortiert die KI die 6 Test-Aliens mit `klassifiziere`. `#vergleich` zeigt „Du: {duRichtig}/6 · KI: 6/6“. Erst dann `freigeben()`. Die Aufräumfunktion stoppt die Animation.
5. **Einordnen:** Begriffe „Training“, „Lösungen (Labels)“, „Test“. Alltag: Spamfilter, Prüfung von Bauteilen anhand von Fotos (gut/defekt).
6.–8. **Drei Aufgaben** (`aufgabe`, `sperrt`): „Passt überwachtes Lernen hier, und warum?“ Kernkriterium: Gibt es Beispiele mit bekannter richtiger Antwort? Situationen formuliert der Builder.
`mitnehmen`: „Überwachtes Lernen heißt: aus Beispielen mit Lösung eine Regel finden – und sie an neuen Fällen prüfen.“

- [ ] **Step 1: Failing E2E `tests/e2e/lektion1.test.cjs`** (je Browser, 1366×768)
  - `spieleL1(page)` → `#vergleich` hat zwischendurch „Du: 6/6 · KI: 6/6“, `#abschluss` enthält „3 von 3 Aufgaben gelöst“.
  - `spieleL1(page, { fehlerBei: ['t2'] })` → `[data-test-alien="t2"] [data-ergebnis]` ist „falsch“, `.entscheidend` enthält „1 Auge und 4 Finger → Zorb“, `#vergleich` enthält „Du: 5/6“.
  - Nach der KI-Animation: `[data-merkmal="augen"]` hat die Breite „100%“, `[data-merkmal="farbe"]` „0%“.
  - In Schritt 4 ist `#weiter` deaktiviert, solange die Animation läuft.
  - In Schritt 3 liegt `#pruefen` ohne Scrollen im Viewport.
  - `fehler` ist leer.
- [ ] **Step 2:** `npm run e2e` → FAIL
- [ ] **Step 3: `js/lektion1.js` und `spieleL1` implementieren**
- [ ] **Step 4:** `npm run e2e` → PASS
- [ ] **Step 5: Commit** „Lektion 1: Oberfläche“

---

### Task 7: Lektion 2 – Daten und Lernverfahren

**Files:**
- Create: `js/lektion2-logik.js`
- Test: `tests/einheit/lektion2.test.cjs`

**Interfaces:**
- Produces: `KILabor.l2 = { ALIENS, pruefe, kMeans }`
  - `ALIENS`: 12 Einträge `{ id: 'a1'..'a12', gruppe: 'A'|'B'|'C', form, beine, farbe, x, y }`, 4 je Gruppe. A: `form 'rund', beine 2` · B: `form 'eckig', beine 4` · C: `form 'lang', beine 6`. `farbe` legt der Builder fest (in Task 4 freigegeben). `x, y` ∈ [0,1] sind feste Kartenpositionen: Haufen um (0.22,0.30), (0.75,0.28), (0.50,0.78), Streuung ≤ 0.08.
  - `pruefe(gruppen: string[][]) -> { ok: boolean, hinweis: string|null }`. Leere Gruppen werden ignoriert. Prüfreihenfolge: (1) nicht alle 12 ids zugeordnet → „Ordne zuerst alle Aliens einer Gruppe zu.“ (2) Anzahl der nicht leeren Gruppen ≠ 3 → „Schau noch einmal genau hin: Wie viele verschiedene Arten erkennst du?“ (3) Einteilung ≠ wahre Gruppen (Reihenfolge egal) → „Achte auf Körperform und Beine.“ (4) sonst `{ ok: true, hinweis: null }`.
  - `kMeans(punkte: { id, x, y }[], k: number, rng) -> { schritte: { zentren: { x, y }[], zuordnung: Record<string, number> }[] }`. Startzentren über `rng` (bei Bedarf seeded k-means++), Iteration bis keine Zuordnung sich mehr ändert. `schritte[0]` ist der Startzustand, der letzte Eintrag das Ergebnis.

- [ ] **Step 1: Failing Test `tests/einheit/lektion2.test.cjs`**
  - 12 Aliens, je Gruppe 4 mit den obigen form/beine. Der größte Abstand innerhalb einer Gruppe ist kleiner als der kleinste Abstand zwischen Gruppen.
  - `pruefe` mit den wahren Gruppen in vertauschter Reihenfolge → ok. Zusätzlich mit `[]` (leere Gruppe) → ok.
  - Zwei Gruppen bzw. vier Gruppen → Hinweis „Schau noch einmal genau hin: Wie viele verschiedene Arten erkennst du?“
  - Ein Alien fehlt → „Ordne zuerst alle Aliens einer Gruppe zu.“
  - Zwei Aliens zwischen A und B vertauscht → „Achte auf Körperform und Beine.“
  - `kMeans(ALIENS, 3, zufall(202))` ist zweimal identisch. Die Einteilung des letzten Schritts entspricht den wahren Gruppen. `schritte.length >= 2`, und `schritte[0].zentren` ≠ die letzten Zentren.
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: `js/lektion2-logik.js` implementieren**
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5: Commit** „Lektion 2: Daten und Lernverfahren“

---

### Task 8: Lektion 2 – Oberfläche

**Files:**
- Create: `js/lektion2.js`
- Modify: `index.html`, `css/labor.css`, `tests/e2e/durchlauf.cjs` (+ `spieleL2`)
- Test: `tests/e2e/lektion2.test.cjs`

**Interfaces:**
- Consumes: Rahmen (Task 3), `aliens.svgB` (Task 4), `KILabor.l2` (Task 7).
- Produces: Lektion `l2` (7 Schritte) · `durchlauf.spieleL2(page) -> Promise<void>`.
- DOM-Haken: Vorrat `#vorrat`, Aliens `[data-alien="a1"]`, `#neue-gruppe`, Gruppenfelder `.gruppe` mit `input.gruppenname`, `#pruefen`, `.hinweis`, Karte `#karte`, Zentren `.zentrum`, Ergebnis-Labels `.gruppen-label`.

Schritte (Spec 7.2):
1. **Kurz erklärt:** enthält „Eine KI bekommt Daten ohne Lösungen und sucht selbst nach Gruppen, die sich ähneln.“
2. **Gruppen bilden** (`rolle`, `sperrt`): 12 Aliens im Vorrat (gemischt mit `ctx.rng`). „+ neue Gruppe“ legt ein Feld an. Drag & Drop per Pointer-Events. Fällt ein Alien außerhalb eines Felds, geht es zurück in den Vorrat. Gruppennamen sind frei. `#pruefen` → `pruefe()`, der Hinweis erscheint in `.hinweis`. Bei ok werden die Namen in `ctx.zustand.namen` gespeichert und `freigeben()` aufgerufen.
3. **Jetzt die KI** (`sperrt`): `#karte` zeigt die Aliens an (x,y), ohne Achsen. `kMeans(ALIENS, 3, KILabor.zufall(202))` mit **frischem** RNG, also genau der getestete Lauf, nicht `ctx.rng`. Die Schritte laufen nacheinander (≈ 800 ms, die Zentren wandern sichtbar). Am Ende stehen „Gruppe 1/2/3“ und daneben die Namen des Nutzers, zugeordnet über die größte Überschneidung, mit dem Satz „Was die Gruppen bedeuten, weiß nur der Mensch.“ Ein kurzer Hinweis, dass bei vielen Verfahren der Mensch die Gruppenzahl vorgibt, ist erlaubt. Danach `freigeben()`.
4. **Einordnen:** Begriff „Clustering“, Unterschied zu Lektion 1 (keine Lösungen), Alltag: Kundengruppen erkennen. **Keine** Ausreißer.
5.–7. **Drei Aufgaben:** „Überwachtes oder unüberwachtes Lernen?“
`mitnehmen`: „Unüberwachtes Lernen findet Gruppen ohne Lösungen – was sie bedeuten, entscheidet der Mensch.“

- [ ] **Step 1: Failing E2E `tests/e2e/lektion2.test.cjs`** (je Browser; Drag über `page.mouse` mit down, move in Schritten, up)
  - Zwei Gruppen gebildet, alle zugeordnet, `#pruefen` → `.hinweis` enthält „Wie viele verschiedene Arten“.
  - Ein Alien außerhalb aller Felder fallen gelassen → es liegt wieder in `#vorrat`.
  - Ein Alien noch im Vorrat, `#pruefen` → „Ordne zuerst alle Aliens einer Gruppe zu.“
  - Richtige 3 Gruppen plus eine leere vierte Gruppe, Namen „Kugler“, „Kastler“, „Langbeiner“ → ok, `#weiter` aktiv.
  - Schritt 3: Nach der Animation gibt es 3 `.gruppen-label`, und sie enthalten die drei Namen.
  - `spieleL2(page)` → `#abschluss` enthält „3 von 3 Aufgaben gelöst“. `fehler` ist leer.
- [ ] **Step 2:** `npm run e2e` → FAIL
- [ ] **Step 3: `js/lektion2.js` und `spieleL2` implementieren**
- [ ] **Step 4:** `npm run e2e` → PASS
- [ ] **Step 5: Commit** „Lektion 2: Oberfläche“

---

### Task 9: Lektion 3 – Daten und Lernverfahren

**Files:**
- Create: `js/lektion3-logik.js`
- Test: `tests/einheit/lektion3.test.cjs`

**Interfaces:**
- Produces: `KILabor.l3 = { FARBEN, GESTEN, REAKTION, PUNKTE, folge, bewerte, kiSpiel }`
  - `FARBEN = ['rot','blau','gelb']`, `GESTEN = ['winken','verbeugen','huepfen']`
  - `REAKTION = { rot: { winken: 'begeistert', verbeugen: 'freundlich', huepfen: 'beleidigt' }, blau: { huepfen: 'begeistert', winken: 'freundlich', verbeugen: 'beleidigt' }, gelb: { verbeugen: 'begeistert', huepfen: 'freundlich', winken: 'beleidigt' } }`
  - `PUNKTE = { begeistert: 2, freundlich: 1, beleidigt: -1 }`
  - `folge(rng) -> string[]`: 15 Farben, jede genau 5-mal, gemischt mit `rng`.
  - `bewerte(reaktionen: string[]) -> { bestanden: boolean, begeistertLetzte5: number }`: bestanden bei ≥ 4 „begeistert“ unter den letzten 5.
  - `kiSpiel(rng, runden = 50) -> { farbe, geste, reaktion, erkunden: boolean, werte: Record<farbe, Record<geste, number>> }[]`: Epsilon-Greedy. Farbe je Runde aus gemischten Blöcken der drei Farben. ε_t = max(0.05, 1 − t/25). Werte starten bei 0, Update `Q += (PUNKTE[r] − Q) / n`. Bei Gleichstand entscheidet `rng`. `werte` ist eine Kopie nach dem Update.

- [ ] **Step 1: Failing Test `tests/einheit/lektion3.test.cjs`**
  - Pro Farbe hat `REAKTION` genau einmal jede Reaktion, und jede Geste ist bei genau einer Farbe „begeistert“.
  - `folge(zufall(303))` hat die Länge 15, jede Farbe 5-mal, und ist zweimal identisch.
  - `bewerte` mit 11 × 'beleidigt' + 4 × 'begeistert' + 'freundlich' am Ende → `{ bestanden: true, begeistertLetzte5: 4 }`. Mit nur 3 „begeistert“ in den letzten 5 → nicht bestanden.
  - `kiSpiel(zufall(303))` ist zweimal identisch und hat die Länge 50. In den ersten 10 Runden gilt `erkunden` mindestens 5-mal, in den letzten 10 Runden ist die Reaktion mindestens 8-mal „begeistert“. Am Ende hat für jede Farbe die „begeistert“-Geste den höchsten Wert. *(Besteht das mit Seed 303 nicht, wird der ε-Verlauf angepasst, nicht der Test.)*
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: `js/lektion3-logik.js` implementieren**
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5: Commit** „Lektion 3: Daten und Lernverfahren“

---

### Task 10: Lektion 3 – Oberfläche

**Files:**
- Create: `js/lektion3.js`
- Modify: `index.html`, `css/labor.css`, `tests/e2e/durchlauf.cjs` (+ `spieleL3`)
- Test: `tests/e2e/lektion3.test.cjs`

**Interfaces:**
- Consumes: Rahmen (Task 3), `aliens.svgA` mit `antenne` (Task 4), `KILabor.l3` (Task 9).
- Produces: Lektion `l3` (7 Schritte) · `durchlauf.spieleL3(page) -> Promise<void>` (spielt mit Kenntnis von `REAKTION` optimal).
- DOM-Haken: `#begegnung` („Begegnung 3 / 15“), aktuelle Antennenfarbe `[data-antenne="rot"]`, Gesten `[data-geste="winken"]`, Reaktion `#reaktion`, Punkte `#punkte`, `#nochmal`, `.hinweis`, Tafel-Zellen `[data-zelle="rot-winken"]`, Lernkurven `#kurve-du`, `#kurve-ki`.

Schritte (Spec 7.3):
1. **Kurz erklärt:** enthält „Eine KI lernt durch Ausprobieren: Gute Entscheidungen werden belohnt, schlechte nicht.“
2. **Begrüßung lernen** (`rolle`, `sperrt`): `folge(ctx.rng)`, je Begegnung ein Alien mit leuchtenden Antennen. Ein Gestenklick zeigt die Reaktion (Gesichtsausdruck plus Wort) und aktualisiert die Punkte. **Während der Reaktionsanimation (≈ 700 ms) sind die Gesten deaktiviert.** Nach 15 Begegnungen kommt `bewerte()`. Bestanden → Lob und `freigeben()`. Sonst `.hinweis` „Hast du bei jeder Farbe alle Gesten ausprobiert?“ und `#nochmal` (neue `folge(ctx.rng)`, Zähler auf 0). Reaktionen und Punkte kommen in `ctx.zustand.verlauf`.
3. **Jetzt die KI** (`sperrt`): `kiSpiel(KILabor.zufall(303))` mit **frischem** RNG, also genau der getestete Lauf, nicht `ctx.rng`. Er läuft im Zeitraffer (≈ 120 ms je Runde). Die 3×3-Tafel leuchtet proportional zum Wert (keine Zahlen). Danach stehen die Lernkurven nebeneinander (Punkte je Begegnung bzw. gleitender Mittelwert, ohne Zahlenachsen). Dann `freigeben()`. Die Aufräumfunktion stoppt den Zeitraffer.
4. **Einordnen:** „Belohnung“, „Ausprobieren und Ausnutzen“. Alltag: Spiel-KIs, Roboter, die greifen lernen, Chat-Assistenten mit menschlichem Feedback. Kurzer Hinweis, dass die verzögerte Belohnung hier bewusst fehlt.
5.–7. **Drei Aufgaben:** „Welche der drei Lernarten passt?“
`mitnehmen`: „Bestärkendes Lernen heißt: ausprobieren, Belohnung merken, besser werden – und ab und zu Neues wagen.“

- [ ] **Step 1: Failing E2E `tests/e2e/lektion3.test.cjs`** (je Browser)
  - Immer „winken“ → nach 15 Begegnungen `.hinweis` mit „alle Gesten ausprobiert“, `#weiter` deaktiviert. `#nochmal` setzt `#begegnung` auf „Begegnung 1 / 15“.
  - **Doppelklick** auf eine Geste → `#begegnung` springt genau um 1 weiter.
  - `spieleL3(page)` → `#abschluss` enthält „3 von 3 Aufgaben gelöst“.
  - **Abbruch:** Neuer Start, bis in Schritt 3 (Zeitraffer läuft), `#schliessen`, sofort `l3` neu starten → `fehler` leer, Schritt 1 sichtbar. In Schritt 2 steht wieder „Begegnung 1 / 15“.
  - `fehler` ist leer.
- [ ] **Step 2:** `npm run e2e` → FAIL
- [ ] **Step 3: `js/lektion3.js` und `spieleL3` implementieren**
- [ ] **Step 4:** `npm run e2e` → PASS
- [ ] **Step 5: Commit** „Lektion 3: Oberfläche“

---

### Task 11: Wortdaten-Auszug erzeugen

**Files:**
- Create: `werkzeuge/umlaute.cjs`, `werkzeuge/rechnungen.json`, `werkzeuge/auszug-erzeugen.cjs`, `daten/woerter.js` (erzeugt, wird committet)
- Test: `tests/einheit/umlaute.test.cjs`, `tests/einheit/woerterdatei.test.cjs`

**Interfaces:**
- Produces:
  - `require('werkzeuge/umlaute.cjs').zurueck(wort: string) -> string`: Anzeigeform mit Umlauten. `ae/oe/ue → ä/ö/ü` (auch am Wortanfang groß), aber **nicht** bei: `ue` nach einem Vokal oder `q` (Feuer, neue, Quelle) · `uell` nach `t|d|x|n` sowie `Duell` (aktuell, individuell, sexuell, manuell) · `uel` am Wortende (Samuel, Manuel) · `ael` am Wortende (Michael, Israel) · Anfang `Aero` · `oe` am Wortende (Oboe, Itzehoe) · Ausnahmeliste `Poet, Poesie, Koexistenz, Koeffizient, Goethe, Boeing, Phoenix, Noel, Joel, Citroen, Oetker, Soest, Coesfeld, Moers`. Das `ss` wird **nicht** zu ß. Unterstriche werden zu Leerzeichen.
  - `daten/woerter.js` im Format
    `globalThis.KILaborWoerter = { anzahl: N, dim: 300, woerter: "w0\nw1\n…", anzeige: "…\n…", vektoren: "<Base64>" };`
    `woerter` in Modellschreibweise, ursprüngliche Häufigkeitsreihenfolge. `anzeige` ist zeilengleich und leer, wenn sie gleich `woerter` ist. `vektoren` = Int8, zeilenweise N×300, je Vektor erst normalisiert, dann `round(v · 127 / max|v|)`.
  - CLI `node werkzeuge/auszug-erzeugen.cjs [--anzahl 50000]`.

`werkzeuge/rechnungen.json`: Liste `{ "terme": [["+","Berlin"],["-","Deutschland"],["+","Frankreich"]] }` mit den Rechnungen
Berlin−Deutschland+Frankreich · König−Mann+Frau · Hausmeister−Mann+Frau · Hausmeister−Frau+Mann · Intelligenz−Mann+Frau · Intelligenz−Frau+Mann · {Berlin−Deutschland, Paris−Frankreich, Madrid−Spanien, Wien−Österreich, London−Großbritannien, Rom−Italien, Warschau−Polen, Moskau−Russland}+Tschechien · Berlin−Deutschland+Polen · Berlin−Deutschland+Italien · Berlin−Deutschland+Schweiz · Berlin−Deutschland+Türkei · Beruf−Mann+Frau · Beruf−Frau+Mann · Freizeit−Mann+Frau · Freizeit−Frau+Mann.

- [ ] **Step 1: Modell bereitstellen**
  `werkzeuge/modell/german.model` (738 037 646 Bytes). Falls vorhanden, aus `C:\Users\Jochen\AppData\Local\Temp\claude\s\693208424060\scratchpad\modell\german.model` kopieren, sonst `curl -L -o werkzeuge/modell/german.model https://cloud.devmount.de/d2bc5672c523b086/german.model`. Format: Kopfzeile `"608130 300\n"`, danach je Wort UTF-8-Text, ein Leerzeichen und 300 × float32 little-endian (ein optionales `\n` vor dem nächsten Wort überspringen). Vorlage für den Parser: `…\scratchpad\spike\embed.cjs`, falls noch vorhanden.
- [ ] **Step 2: Failing Test `tests/einheit/umlaute.test.cjs`**
```js
const { zurueck } = require('../../werkzeuge/umlaute.cjs');
const faelle = { Koenigin: 'Königin', Aerztin: 'Ärztin', Buergermeister: 'Bürgermeister',
  Feinfuehligkeit: 'Feinfühligkeit', Muenchen: 'München', Oesterreich: 'Österreich', Maedchen: 'Mädchen',
  Zuerich: 'Zürich', Muell: 'Müll', fuellen: 'füllen', Feuer: 'Feuer', neue: 'neue', Quelle: 'Quelle',
  aktuell: 'aktuell', individuell: 'individuell', Duell: 'Duell', Samuel: 'Samuel', Michael: 'Michael',
  Israel: 'Israel', Poet: 'Poet', Goethe: 'Goethe', Oboe: 'Oboe', Strasse: 'Strasse',
  Reinigungskraft: 'Reinigungskraft', Bundesrepublik_Deutschland: 'Bundesrepublik Deutschland' };
for (const [ein, aus] of Object.entries(faelle)) assert.equal(zurueck(ein), aus, ein);
```
- [ ] **Step 3:** `npm test` → FAIL
- [ ] **Step 4: `werkzeuge/umlaute.cjs` implementieren**
- [ ] **Step 5:** `npm test` → PASS
- [ ] **Step 6: `werkzeuge/auszug-erzeugen.cjs` implementieren**
  Wortschatz = die ersten `--anzahl` Wörter ∪ die Eingabewörter ∪ die Top-10 jeder Rechnung im **vollen** Modell. Eingaben auflösen: transliterieren (`ä→ae, ö→oe, ü→ue, Ä→Ae, Ö→Oe, Ü→Ue, ß→ss`, trimmen, innere Leerzeichen → `_`). Kandidaten: wie eingegeben, transliteriert, mit großem Anfangsbuchstaben, klein. Es gewinnt der kleinste Index. Dieselbe Regel setzt später `KILabor.woerter.finde` (Task 12) um. Rechnen: Summe der normalisierten Vektoren mit Vorzeichen, Kosinus, Eingabewörter ausgeschlossen. **Selbstprüfung:** Für jede Rechnung muss die Top-5-Liste aus dem quantisierten Auszug gleich der Top-5-Liste des vollen Modells sein. Benachbarte Plätze dürfen vertauscht sein, wenn sich ihre Werte im vollen Modell um < 0,001 unterscheiden (Beispiel: Hausmeister−Frau+Mann hat Sicherheitsdienst 0,5975 und Verkehrspolizist 0,5974). Bei Abweichung: Rechnung ausgeben, Exit-Code 1. Am Ende Wortzahl und Dateigröße ausgeben.
- [ ] **Step 7:** `npm run auszug` → Exit 0, die Selbstprüfung meldet alle Rechnungen „ok“, Dateigröße ≤ 25 MB.
- [ ] **Step 8: Test `tests/einheit/woerterdatei.test.cjs`**
  `require('../../daten/woerter.js')`. `anzahl >= 50000`, `woerter.split('\n').length === anzahl`, `anzeige.split('\n').length === anzahl`, die dekodierte Base64-Länge ist `anzahl * 300`. Die Wörter `Reinigungskraft, Kombinationsgabe, Feinfuehligkeit, Prag, Mailand, Koenigin, Bundesrepublik_Deutschland` sind enthalten. Die Anzeige von `Koenigin` ist „Königin“.
- [ ] **Step 9:** `npm test` → PASS
- [ ] **Step 10: Commit** „Wortdaten-Auszug“ (inklusive `daten/woerter.js`, ohne `werkzeuge/modell/`)

---

### Task 12: Wort-Logik (Nachschlagen und Rechnen)

**Files:**
- Create: `js/woerter-logik.js`
- Test: `tests/einheit/woerter.test.cjs`

**Interfaces:**
- Consumes: Format von `daten/woerter.js` (Task 11).
- Produces: `KILabor.woerter = { QUELLE, lade, laden, transliteriere, finde, rechne }`
  - `QUELLE = 'daten/woerter.js'` (überschreibbar, für den Ladefehler-Test)
  - `lade(daten = globalThis.KILaborWoerter) -> Modell`, mit `Modell = { anzahl, dim, woerter: string[], anzeige: string[], vek: Float32Array (normalisiert), index: Map<string, number> }`
  - `laden() -> Promise<Modell>` (nur Browser): fügt `<script src=QUELLE>` ein, löst nach `load` mit `lade()` auf, lehnt bei `error` ab. Ein zweiter Aufruf liefert dasselbe Promise.
  - `transliteriere(s: string) -> string`: trimmen, `ä→ae, ö→oe, ü→ue, Ä→Ae, Ö→Oe, Ü→Ue, ß→ss`, innere Leerzeichenfolgen → `_`.
  - `finde(modell, eingabe: string) -> number` (−1, wenn unbekannt oder leer). Kandidaten: wie eingegeben, transliteriert, transliteriert mit großem Anfangsbuchstaben, transliteriert klein. Gewählt wird der **kleinste Index** (= häufigste Variante) unter den vorhandenen.
  - `rechne(modell, terme: { vorzeichen: 1|-1, wort: string }[], k = 5) -> { ergebnisse: { wort: string, anzeige: string, aehnlichkeit: number }[], unbekannt: string[] }`. Leere Wörter werden ignoriert. Bei unbekannten Wörtern oder ohne Terme gibt es `ergebnisse: []`. Eingabewörter sind im Ergebnis ausgeschlossen. `anzeige` fällt auf `wort` zurück.

- [ ] **Step 1: Failing Test `tests/einheit/woerter.test.cjs`** (`require` von `daten/woerter.js` und `js/woerter-logik.js`, `const M = K.woerter.lade()`)
```js
const top = (t, k = 5) => K.woerter.rechne(M, t.map(([v, w]) => ({ vorzeichen: v === '+' ? 1 : -1, wort: w })), k).ergebnisse.map(e => e.wort);
assert.equal(top([['+','Berlin'],['-','Deutschland'],['+','Frankreich']])[0], 'Paris');
assert.equal(K.woerter.rechne(M, [{vorzeichen:1,wort:'König'},{vorzeichen:-1,wort:'Mann'},{vorzeichen:1,wort:'Frau'}]).ergebnisse[0].anzeige, 'Königin');
assert.deepEqual(top([['+','Hausmeister'],['-','Mann'],['+','Frau']]).slice(0, 2), ['Reinigungskraft', 'Sekretaerin']);
const w = top([['+','Intelligenz'],['-','Mann'],['+','Frau']]), m = top([['+','Intelligenz'],['-','Frau'],['+','Mann']]);
assert.ok(w.includes('Empathie') && w.includes('Feinfuehligkeit'));
assert.ok(['Kombinationsgabe','Klugheit','Intellekt'].every(x => m.includes(x)));
for (const [s, l] of [['Berlin','Deutschland'],['Paris','Frankreich'],['Madrid','Spanien'],['Wien','Österreich'],
  ['London','Großbritannien'],['Rom','Italien'],['Warschau','Polen'],['Moskau','Russland']])
  assert.equal(top([['+',s],['-',l],['+','Tschechien']])[0], 'Prag', s);
assert.equal(top([['+','Berlin'],['-','Deutschland'],['+','Italien']])[0], 'Mailand');
assert.equal(K.woerter.finde(M, 'berlin'), K.woerter.finde(M, 'Berlin'));
assert.equal(K.woerter.finde(M, ' Königin '), K.woerter.finde(M, 'Koenigin'));
assert.equal(M.woerter[K.woerter.finde(M, 'Bundesrepublik  Deutschland')], 'Bundesrepublik_Deutschland');
assert.equal(K.woerter.finde(M, ''), -1);
assert.deepEqual(K.woerter.rechne(M, [{vorzeichen:1,wort:'Xyzzyq'}]), { ergebnisse: [], unbekannt: ['Xyzzyq'] });
assert.equal(top([['+','Berlin'],['-',''],['+','']]).length, 5); // leere Felder werden ignoriert, Berlin allein ergibt Nachbarn
```
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: `js/woerter-logik.js` implementieren** (Base64 → Int8Array per `atob` bzw. unter Node per `Buffer`, normalisieren nach `Float32Array`)
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5: Commit** „Wort-Logik“

---

### Task 13: Lektion 4 – Oberfläche mit Wortrechner und Spielfeld

**Files:**
- Create: `js/wortrechner.js`, `js/lektion4.js`
- Modify: `index.html`, `css/labor.css`, `tests/e2e/durchlauf.cjs` (+ `spieleL4`)
- Test: `tests/e2e/lektion4.test.cjs`

**Interfaces:**
- Consumes: Rahmen (Task 3), `KILabor.woerter` (Task 12).
- Produces:
  - `KILabor.wortrechner(bereich, modell, { terme: { vorzeichen, wort }[], bearbeitbar: boolean, k = 5, beiErgebnis?: (res) => void }) -> { rechnen(): void }`. Wortfelder mit +/− dazwischen (bei `bearbeitbar` mit „+ Wort“ / „− Wort“ zum Erweitern), Knopf „Rechnen“, Ergebnisliste mit `anzeige` und Ähnlichkeit **als Balken**. Bei unbekannten Wörtern: „Dieses Wort kennt das Modell nicht: {wort}“.
  - Lektion `l4` (9 Schritte) · `durchlauf.spieleL4(page) -> Promise<void>`.
- DOM-Haken: Wortfelder `input.wortfeld`, `.rechnen`, Ergebnisse `.ergebnis` (Text = Anzeigeform), `.unbekannt`, `#laden-hinweis`, `#lade-fehler`, `.spielfeld-hinweis`, Vergleich `#vergleich-frau`, `#vergleich-mann`.

Laden: Beim Betreten von Schritt 2 wird `KILabor.woerter.laden()` aufgerufen. Bis dahin steht `#laden-hinweis` „Die KI lädt ihren Wortschatz …“ da. Bei Fehler erscheint `#lade-fehler`: „Die Wortdaten konnten nicht geladen werden. Liegt der Ordner „daten“ neben der index.html?“. Das Modell kommt in `ctx.zustand.modell`.

Schritte (Spec 8.1):
1. **Kurz erklärt:** Wortkarte als SVG mit etwa 12 von Hand platzierten Wörtern (Länder und Hauptstädte mit parallelen Pfeilen „Hauptstadt von“, Mann/Frau, König/Königin). Hinweis: „Vereinfachtes Bild: In Wirklichkeit beschreibt die KI jedes Wort mit 300 Zahlen statt mit 2 Koordinaten.“
2. **Ausprobieren:** Zuerst raten (drei Antwortknöpfe, z. B. Paris, Lyon, Marseille, ohne Wertung), dann `wortrechner` mit Berlin − Deutschland + Frankreich → Paris. Danach König − Mann + Frau → Königin mit „Die KI hat gelernt, was ‚weiblich‘ heißt.“
3. **Aufgabe Tschechien** (`aufgabe`, `sperrt`): `wortrechner` mit `bearbeitbar: true`, drei leeren Feldern (+, −, +). Gelöst, wenn das erste Ergebnis „Prag“ ist → `ctx.wertung(ersterVersuch)` und `freigeben()`. Sonst `.hinweis` „Probier eine andere Hauptstadt als Ausgangspunkt.“
4. **Aha:** Hausmeister − Mann + Frau → Reinigungskraft (vorbelegt, per Klick gerechnet).
5. **Gegenprobe:** `#vergleich-frau` (Intelligenz − Mann + Frau) und `#vergleich-mann` (Intelligenz − Frau + Mann) nebeneinander, mit dem Satz „Kein Zufall: Je nach Richtung landet die KI bei ganz anderen Eigenschaften.“
6. **Einordnen:** Woher es kommt (Wikipedia und Nachrichten von 2015, die KI spiegelt, wie Menschen schreiben). Warum es zählt: Bewerbungsfilter eines großen Onlinehändlers, 2018 eingestellt. Heutige Sprachmodelle haben nachweislich ähnliche Probleme. Nicht behaupten, das Modell sei durchgehend voreingenommen.
7.–8. **Zwei Aufgaben:** „Wo droht Bias, und wie prüft man das?“ (eine davon zur Gegenprobe statt Einzeltreffer)
9. **Spielfeld:** `wortrechner` frei (`bearbeitbar`, vorbelegt mit drei leeren Feldern). Kennzeichnung `.spielfeld-hinweis`: „Ungefilterte Ergebnisse eines Modells von 2015“. Tipp-Knopf „Probier mal: Berlin − Deutschland + Italien“ belegt die Felder vor. Danach folgt die Erklärung: „Mailand statt Rom: Die KI hat keine Fakten gelernt, sondern welche Wörter in Texten in ähnlichen Zusammenhängen vorkommen – eine Verzerrung durch die Trainingsdaten.“
`mitnehmen`: „Eine KI übernimmt die Muster ihrer Daten – auch die Vorurteile. Auffällige Ergebnisse immer mit einer Gegenprobe prüfen.“

- [ ] **Step 1: Failing E2E `tests/e2e/lektion4.test.cjs`** (je Browser)
  - Schritt 2: das erste `.ergebnis` nach „Rechnen“ ist „Paris“, beim zweiten Rechner „Königin“. Ladezeit von `laden()` per `performance.now()` messen und ausgeben.
  - Schritt 3: „Berlin“, „Deutschland“, „Polen“ → nicht gelöst, `.hinweis` enthält „andere Hauptstadt“. Danach „Tschechien“ statt „Polen“ → `#weiter` aktiv.
  - Schritt 4: das erste `.ergebnis` ist „Reinigungskraft“. Schritt 5: `#vergleich-frau` enthält „Empathie“, `#vergleich-mann` enthält „Kombinationsgabe“.
  - Spielfeld: „berlin“, „ deutschland “, „italien“ → das erste `.ergebnis` ist „Mailand“. „Xyzzyq“ → `.unbekannt` enthält „kennt das Modell nicht“. `.spielfeld-hinweis` ist sichtbar.
  - `spieleL4(page)` → `#abschluss` enthält „3 von 3 Aufgaben gelöst“.
  - **Ladefehler:** vor dem Start `KILabor.woerter.QUELLE = 'daten/fehlt.js'` → in Schritt 2 ist `#lade-fehler` sichtbar, und `fehler` enthält nur den erwarteten Ladefehler der Datei (filtern).
  - Sonst ist `fehler` leer.
- [ ] **Step 2:** `npm run e2e` → FAIL
- [ ] **Step 3: `js/wortrechner.js`, `js/lektion4.js` und `spieleL4` implementieren**
- [ ] **Step 4:** `npm run e2e` → PASS
- [ ] **Step 5: Commit** „Lektion 4: Oberfläche“

---

### Task 14: Gesamttest und Auslieferung

**Files:**
- Create: `tests/e2e/gesamt.test.cjs`, `tests/einheit/auslieferung.test.cjs`, `werkzeuge/zip-erstellen.ps1`

**Interfaces:**
- Consumes: `durchlauf.spieleL1..L4` (Tasks 6, 8, 10, 13), `hilfe.oeffne` (Task 1).
- Produces: `KI-Labor.zip` im Projektordner (Inhalt: `index.html`, `css/`, `js/`, `daten/`).

- [ ] **Step 1: Failing Test `tests/einheit/auslieferung.test.cjs`**
  Für alle Dateien in `index.html`, `css/`, `js/` und `daten/` gilt: Es gibt keinen Treffer für `/https?:\/\//`, `/^\s*(import|export)\s/m` und `/\bfetch\(/`. `index.html` bindet keine Datei aus `werkzeuge/` oder `tests/` ein. Jede `js/*.js` steht genau einmal als Script-Tag in `index.html`.
- [ ] **Step 2:** `npm test` → PASS oder gezielt beheben
- [ ] **Step 3: E2E `tests/e2e/gesamt.test.cjs`**
  - Je Browser bei 1366×768 und 1920×1080: `spieleL1`, `L2`, `L3`, `L4` nacheinander in **einer** Sitzung, danach haben alle vier `[data-knoten]` die Klasse `erledigt`. `fehler` ist leer.
  - Je Browser bei **1280×650** (Windows 125 %): in jedem Schritt jeder Lektion `document.documentElement.scrollWidth <= clientWidth` (kein horizontales Scrollen), und `#weiter` ist nach `scrollIntoView` sichtbar und klickbar.
  - Ladezeit `laden()` < 3000 ms in beiden Browsern. Sonst `npm run auszug -- --anzahl 30000` und Task 12 und Task 13 erneut prüfen.
- [ ] **Step 4:** `npm test && npm run e2e` → PASS
- [ ] **Step 5: `werkzeuge/zip-erstellen.ps1`** (`Compress-Archive` von `index.html, css, js, daten` → `KI-Labor.zip`, bestehende Datei überschreiben). Prüfen: in einen temporären Ordner entpacken, `index.html` dieser Kopie mit `hilfe`-Logik (Pfad als Parameter) in Edge öffnen und Lektion 4 bis zum ersten Ergebnis „Paris“ spielen.
- [ ] **Step 6: Commit** „Gesamttest und Auslieferung“
- [ ] **Step 7: Übergabe an Jochen:** ZIP-Pfad nennen und um einen kurzen Klicktest per Doppelklick in Firefox bitten (alle vier Lektionen anspielen). Rückmeldungen gehen als Nacharbeit in neue Tasks.
