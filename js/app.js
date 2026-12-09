/* KI-Labor – App: Lernpfad (Startseite), Lektionsrahmen und Abschluss. */
(function (K) {
  'use strict';

  K.LERNPFAD = [
    { kapitel: 'Verfahren', knoten: [
      { id: 'l1', titel: 'Überwachtes Lernen' },
      { id: 'l2', titel: 'Unüberwachtes Lernen' },
      { id: 'l3', titel: 'Bestärkendes Lernen' },
      { titel: 'Auffälligkeiten finden', demnaechst: true }] },
    { kapitel: 'Modelle', knoten: [
      { titel: 'Wie ein neuronales Netz lernt', demnaechst: true },
      { titel: 'Wie Sprachmodelle Texte schreiben', demnaechst: true },
      { titel: 'Wie KI Bilder erkennt', demnaechst: true }] },
    { kapitel: 'Risiken', knoten: [
      { id: 'l4', titel: 'Wenn KI Vorurteile lernt (Bias)' },
      { titel: 'Sensible Daten in Prompts', demnaechst: true },
      { titel: 'Erfundene Antworten (Halluzinationen)', demnaechst: true }] }
  ];

  const NUMMER = { l1: '1', l2: '2', l3: '3', l4: '4' };
  const VERSATZ = [0, 46, 14, 58]; // Zickzack der Knoten innerhalb eines Kapitels (px)

  K.erledigt = K.erledigt || new Set();

  /** Kleiner DOM-Helfer: el('div', {class: 'x'}, kind1, 'text', …) */
  K.el = function (tag, attrs, ...kinder) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const kind of kinder) {
      if (kind === null || kind === undefined || kind === false) continue;
      e.append(kind instanceof Node ? kind : document.createTextNode(String(kind)));
    }
    return e;
  };

  function knotenElement(k, index) {
    const el = K.el;
    const stil = `--versatz:${VERSATZ[index % VERSATZ.length]}px`;
    if (k.demnaechst) {
      return el('div', { class: 'knoten-zeile', style: stil },
        el('div', { class: 'knoten demnaechst', 'data-demnaechst': true, title: 'demnächst' },
          el('span', { class: 'knoten-kreis', 'aria-hidden': 'true' }),
          el('span', { class: 'knoten-text' },
            el('span', { class: 'knoten-titel', text: k.titel }),
            el('span', { class: 'knoten-info', text: 'demnächst' }))));
    }
    const fertig = K.erledigt.has(k.id);
    return el('div', { class: 'knoten-zeile', style: stil },
      el('button', {
        class: 'knoten spielbar' + (fertig ? ' erledigt' : ''),
        'data-knoten': k.id,
        type: 'button',
        onclick: () => K.starteLektion(k.id) // zur Laufzeit nachschlagen (Rahmen ersetzt die Funktion)
      },
        el('span', { class: 'knoten-kreis', text: fertig ? '✓' : NUMMER[k.id] }),
        el('span', { class: 'knoten-text' },
          el('span', { class: 'knoten-titel', text: k.titel }),
          el('span', { class: 'knoten-info', text: fertig ? 'abgeschlossen' : 'Lektion ' + NUMMER[k.id] }))));
  }

  function zeichneLinien(netz) {
    const alt = netz.querySelector('svg.netz-linien');
    if (alt) alt.remove();
    const basis = netz.getBoundingClientRect();
    const linien = [];
    const mitte = (kreis) => {
      const r = kreis.getBoundingClientRect();
      return { x: Math.round(r.left - basis.left + r.width / 2), y: Math.round(r.top - basis.top + r.height / 2) };
    };
    const linie = (a, b, klasse) => {
      linien.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="${klasse}"/>`);
    };
    const kapitel = [...netz.querySelectorAll('.kapitel')];
    kapitel.forEach((kap, ki) => {
      const knoten = [...kap.querySelectorAll('.knoten')];
      for (let i = 1; i < knoten.length; i++) {
        const a = knoten[i - 1], b = knoten[i];
        const klasse = b.classList.contains('demnaechst') ? 'linie-gedimmt'
          : (a.classList.contains('erledigt') ? 'linie-erledigt' : 'linie');
        linie(mitte(a.querySelector('.knoten-kreis')), mitte(b.querySelector('.knoten-kreis')), klasse);
      }
      if (ki > 0) {
        const vorher = kapitel[ki - 1].querySelector('.knoten .knoten-kreis');
        linie(mitte(vorher), mitte(kap.querySelector('.knoten .knoten-kreis')), 'linie-quer');
      }
    });
    const huelle = document.createElement('div');
    huelle.innerHTML = `<svg class="netz-linien" width="${Math.round(basis.width)}" height="${Math.round(basis.height)}" aria-hidden="true">${linien.join('')}</svg>`;
    netz.prepend(huelle.firstChild);
  }

  /** Zeigt die Startseite mit Begrüßung und Lernpfad. */
  K.zeigeLernpfad = function () {
    const el = K.el;
    beendeLauf();
    const app = document.getElementById('app');
    app.innerHTML = '';
    const netz = el('div', { class: 'netz' },
      ...K.LERNPFAD.map((kap) => el('section', { class: 'kapitel' },
        el('h2', { text: kap.kapitel }),
        ...kap.knoten.map((k, i) => knotenElement(k, i)))));
    app.append(el('main', { class: 'lernpfad' },
      el('header', { class: 'kopf-start' },
        el('h1', { text: 'KI-Labor' }),
        el('p', { class: 'begruessung', text: 'Willkommen im KI-Labor! Hier probierst du selbst aus, wie künstliche Intelligenz lernt – ganz ohne Formeln. Starte mit Lektion 1 oder such dir ein Thema aus.' })),
      netz));
    requestAnimationFrame(() => zeichneLinien(netz));
  };

  /* ---------- Lektionsrahmen ---------- */

  const SEEDS = { l1: 101, l2: 202, l3: 303, l4: 404 };
  const WECHSEL_MS = 300; // Sperrzeit für „Weiter“ während eines Schrittwechsels
  const lektionen = {};
  let laufend = null; // aktueller Lektionslauf oder null

  /** def = { id, titel, mitnehmen, schritte: [{ titel, rolle?, sperrt?, aufgabe?, zeige(bereich, ctx) → cleanup? }] } */
  K.registriereLektion = function (def) { lektionen[def.id] = def; };

  K.starteLektion = function (id) {
    const def = lektionen[id];
    if (!def) { console.warn('Unbekannte Lektion:', id); return; }
    beendeLauf();
    laufend = {
      def, index: -1, cleanup: null, token: null,
      gesperrt: false, wechselt: false, wechselTimer: 0,
      zustand: {}, rng: K.zufall(SEEDS[id] ?? 1), wertungen: new Map()
    };
    baueRahmen(laufend);
    window.scrollTo(0, 0);
    zeigeSchritt(0);
  };

  function baueRahmen(lauf) {
    const el = K.el;
    lauf.anzeige = el('span', { id: 'schritt-anzeige', class: 'schritt-anzeige' });
    lauf.balken = el('div', { id: 'fortschritt', class: 'fortschritt-balken' });
    lauf.banner = el('div', { id: 'rolle-banner', class: 'rolle-banner', hidden: true },
      el('span', { class: 'rolle-symbol', 'aria-hidden': 'true' }), 'Du bist jetzt die KI');
    lauf.titelEl = el('h2', { class: 'schritt-titel' });
    lauf.bereich = el('div', { class: 'schritt-bereich' });
    lauf.schrittEl = el('main', { class: 'schritt' }, el('div', { class: 'schritt-innen' }, lauf.titelEl, lauf.bereich));
    lauf.weiterKnopf = el('button', { id: 'weiter', type: 'button', class: 'knopf-haupt', text: 'Weiter', onclick: weiterGeklickt });
    const app = document.getElementById('app');
    app.innerHTML = '';
    app.append(el('div', { class: 'lektion', 'data-lektion': lauf.def.id },
      el('header', { class: 'lektion-kopf' },
        el('div', { class: 'lektion-name', text: lauf.def.titel }),
        lauf.anzeige,
        el('div', { class: 'fortschritt' }, lauf.balken),
        el('button', { id: 'schliessen', type: 'button', class: 'schliessen', text: '✕',
          title: 'Lektion abbrechen (zurück zum Lernpfad)', 'aria-label': 'Lektion abbrechen', onclick: abbrechen })),
      lauf.banner,
      lauf.schrittEl,
      el('footer', { class: 'lektion-fuss' }, lauf.weiterKnopf)));
  }

  function knopfStatus(lauf) {
    lauf.weiterKnopf.disabled = lauf.gesperrt || lauf.wechselt;
  }

  function zeigeSchritt(i) {
    const lauf = laufend;
    raeumeSchrittAuf(lauf);
    const schritte = lauf.def.schritte, s = schritte[i], n = schritte.length;
    lauf.index = i;
    lauf.anzeige.textContent = `Schritt ${i + 1} / ${n}`;
    lauf.balken.style.width = Math.round(((i + 1) / n) * 1000) / 10 + '%';
    lauf.banner.hidden = !s.rolle;
    lauf.titelEl.textContent = s.titel;
    lauf.bereich.innerHTML = '';
    lauf.weiterKnopf.textContent = s.weiterText || (i === n - 1 ? 'Abschließen' : 'Weiter');
    lauf.gesperrt = !!s.sperrt;

    // Schrittwechsel: kurz sperren (Doppelklicks ignorieren) und einblenden
    lauf.wechselt = true;
    clearTimeout(lauf.wechselTimer);
    lauf.wechselTimer = setTimeout(() => {
      if (laufend !== lauf) return;
      lauf.wechselt = false;
      knopfStatus(lauf);
    }, WECHSEL_MS);
    knopfStatus(lauf);
    lauf.schrittEl.scrollTop = 0;
    lauf.schrittEl.classList.remove('einblenden');
    void lauf.schrittEl.offsetWidth; // Animation neu starten
    lauf.schrittEl.classList.add('einblenden');

    const token = {};
    lauf.token = token;
    const aktiv = () => laufend === lauf && lauf.token === token;
    const ctx = {
      zustand: lauf.zustand,
      rng: lauf.rng,
      weiter: {
        freigeben() { if (aktiv()) { lauf.gesperrt = false; knopfStatus(lauf); } },
        sperren() { if (aktiv()) { lauf.gesperrt = true; knopfStatus(lauf); } }
      },
      wertung(ersterVersuch) {
        if (aktiv() && s.aufgabe && !lauf.wertungen.has(i)) lauf.wertungen.set(i, !!ersterVersuch);
      }
    };
    const r = s.zeige(lauf.bereich, ctx);
    lauf.cleanup = typeof r === 'function' ? r : null;
  }

  function weiterGeklickt(e) {
    const lauf = laufend;
    if (!lauf || lauf.wechselt || lauf.gesperrt) return;
    // Zweiter Klick eines Doppelklicks (der Browser zählt nach der Doppelklickzeit des Systems): ignorieren.
    if (e && e.detail > 1) return;
    if (lauf.index + 1 < lauf.def.schritte.length) zeigeSchritt(lauf.index + 1);
    else zeigeAbschluss();
  }

  function raeumeSchrittAuf(lauf) {
    lauf.token = null;
    const aufraeumen = lauf.cleanup;
    lauf.cleanup = null;
    if (aufraeumen) aufraeumen();
  }

  /** Beendet den laufenden Lektionslauf (Timer, Animationen, Zustand), ohne etwas anzuzeigen. */
  function beendeLauf() {
    const lauf = laufend;
    if (!lauf) return;
    laufend = null;
    clearTimeout(lauf.wechselTimer);
    raeumeSchrittAuf(lauf);
  }

  function abbrechen() {
    K.zeigeLernpfad(); // beendet den Lauf
    window.scrollTo(0, 0);
  }

  function zeigeAbschluss() {
    const lauf = laufend;
    beendeLauf();
    const el = K.el, def = lauf.def;
    const y = def.schritte.filter((s) => s.aufgabe).length;
    const x = [...lauf.wertungen.values()].filter(Boolean).length;
    K.erledigt.add(def.id);
    const app = document.getElementById('app');
    app.innerHTML = '';
    app.append(el('main', { class: 'abschluss-seite' },
      el('section', { id: 'abschluss', class: 'abschluss einblenden' },
        el('div', { class: 'abschluss-symbol', 'aria-hidden': 'true', text: '✓' }),
        el('h1', { text: 'Lektion abgeschlossen' }),
        el('p', { class: 'abschluss-lektion', text: def.titel }),
        y > 0 && el('p', { class: 'abschluss-wertung', text: `${x} von ${y} Aufgaben gelöst` }),
        y > 0 && el('p', { class: 'abschluss-notiz', text: 'Gezählt wird, was beim ersten Versuch richtig war.' }),
        el('div', { class: 'mitnehmen' },
          el('h2', { text: 'Zum Mitnehmen' }),
          el('p', { text: def.mitnehmen })),
        el('button', { id: 'zurueck-lernpfad', type: 'button', class: 'knopf-haupt', text: 'Zurück zum Lernpfad',
          onclick: () => { K.zeigeLernpfad(); window.scrollTo(0, 0); } }))));
    window.scrollTo(0, 0);
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    window.addEventListener('resize', () => {
      const netz = document.querySelector('.netz');
      if (netz) zeichneLinien(netz);
    });
    document.addEventListener('DOMContentLoaded', () => K.zeigeLernpfad());
  }
})(globalThis.KILabor = globalThis.KILabor || {});
