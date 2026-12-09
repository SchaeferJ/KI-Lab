/* KI-Labor – App: Lernpfad (Startseite) und Navigation. */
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

  /** Platzhalter; der Lektionsrahmen ersetzt diese Funktion. */
  K.starteLektion = K.starteLektion || function (id) { console.info('Lektion starten:', id); };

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

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    window.addEventListener('resize', () => {
      const netz = document.querySelector('.netz');
      if (netz) zeichneLinien(netz);
    });
    document.addEventListener('DOMContentLoaded', () => K.zeigeLernpfad());
  }
})(globalThis.KILabor = globalThis.KILabor || {});
