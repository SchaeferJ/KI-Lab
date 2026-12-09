/* KI-Labor – Lektion 3: Bestärkendes Lernen (Oberfläche). */
(function (K) {
  'use strict';

  const L = () => K.l3;
  const REAKTION_MS = 800;   // Gesten gesperrt, solange das Alien reagiert
  const RUNDE_MS = 120;      // Zeitraffer der KI
  const GAST = { augen: 2, finger: 3, farbe: 'violett', muster: 'keins' };

  const FARB_NAME = { rot: 'Rot', blau: 'Blau', gelb: 'Gelb' };
  const GESTEN_NAME = { winken: 'Winken', verbeugen: 'Verbeugen', huepfen: 'Hüpfen' };
  const REAKTION_TEXT = { begeistert: 'begeistert!', freundlich: 'freundlich', beleidigt: 'beleidigt' };
  const PUNKTE_TEXT = { begeistert: '+2 Punkte', freundlich: '+1 Punkt', beleidigt: '−1 Punkt' };
  const ZEICHEN = { begeistert: '++', freundlich: '+', beleidigt: '−' };

  // Strichmännchen-Piktogramme für die Gesten (viewBox 0 0 48 48, Farbe über currentColor)
  const STRICH = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const ICON = {
    winken: `<circle cx="22" cy="10" r="5" ${STRICH}/><path d="M22 15 V31 M22 31 L16 43 M22 31 L28 43 M22 20 L14 27 M22 20 L31 9" ${STRICH}/><path d="M36 5 q4 4 0 8 M40 2 q6 6 0 14" ${STRICH}/>`,
    verbeugen: `<circle cx="36" cy="17" r="5" ${STRICH}/><path d="M19 27 L31 20 M19 27 L16 43 M19 27 L23 43 M29 21 L30 32" ${STRICH}/>`,
    huepfen: `<circle cx="24" cy="7" r="5" ${STRICH}/><path d="M24 12 V25 M24 25 L18 32 M24 25 L30 32 M24 16 L16 9 M24 16 L32 9 M8 44 H40 M17 37 V40 M31 37 V40" ${STRICH}/>`
  };
  const icon = (g, groesse) => `<svg class="gesten-icon" viewBox="0 0 48 48" width="${groesse}" height="${groesse}" aria-hidden="true">${ICON[g]}</svg>`;

  /* ---------- 1 Kurz erklärt ---------- */
  function kurzErklaert(b) {
    const el = K.el;
    b.append(
      el('p', { class: 'lead', text: 'Eine KI lernt durch Ausprobieren: Gute Entscheidungen werden belohnt, schlechte nicht.' }),
      el('p', { html: 'Niemand zeigt ihr Beispiele mit Lösung. Sie probiert etwas aus, bekommt eine Rückmeldung – und merkt sich, was gut ankam. Das nennt man <strong>bestärkendes Lernen</strong>.' }),
      el('div', { class: 'ablauf' },
        el('div', { class: 'ablauf-schritt' }, el('strong', { text: 'Entscheiden' }), el('span', { text: 'Etwas ausprobieren.' })),
        el('div', { class: 'ablauf-pfeil', 'aria-hidden': 'true', text: '→' }),
        el('div', { class: 'ablauf-schritt' }, el('strong', { text: 'Rückmeldung' }), el('span', { text: 'Belohnung – oder nicht.' })),
        el('div', { class: 'ablauf-pfeil', 'aria-hidden': 'true', text: '→' }),
        el('div', { class: 'ablauf-schritt' }, el('strong', { text: 'Besser werden' }), el('span', { text: 'Gutes öfter machen.' }))),
      el('p', { text: 'Gleich bist du die KI: Ein Alien kommt zu Besuch. Lerne, wie man es richtig begrüßt.' }));
  }

  /* ---------- 2 Begrüßung lernen ---------- */
  function begruessungLernen(b, ctx) {
    const el = K.el, l3 = L();
    const timer = [];
    let folge = [], nr = 0, punkte = 0, reaktionen = [], sperre = false;
    ctx.zustand.verlauf = ctx.zustand.verlauf || [];

    const gast = el('div', { id: 'gast', class: 'gast' });
    const reaktion = el('div', { id: 'reaktion', class: 'reaktion', role: 'status' });
    const begegnung = el('span', { id: 'begegnung', class: 'begegnung' });
    const punkteEl = el('span', { id: 'punkte', class: 'punkte-anzeige' });
    const verlauf = el('div', { class: 'begegnungs-verlauf' });
    const knoepfe = l3.GESTEN.map((g) => el('button', {
      type: 'button', class: 'geste', 'data-geste': g, html: icon(g, 44) + `<span>${GESTEN_NAME[g]}</span>`,
      onclick: () => antworte(g)
    }));
    const hinweis = el('p', { class: 'hinweis', role: 'status', hidden: true });
    const lob = el('p', { class: 'lob', role: 'status', hidden: true });
    const nochmal = el('button', { id: 'nochmal', type: 'button', class: 'knopf-neben', text: 'Noch einmal versuchen', hidden: true,
      onclick: () => neuerVersuch() });

    const setzeGesten = (an) => knoepfe.forEach((k) => { k.disabled = !an; });
    const zeigeGast = (stimmung) => {
      gast.innerHTML = K.aliens.svgA({ ...GAST, antenne: folge[nr], stimmung }, 170);
    };
    function zeigeBegegnung() {
      begegnung.textContent = `Begegnung ${nr + 1} / ${folge.length}`;
      punkteEl.textContent = `Punkte: ${punkte}`;
      reaktion.replaceChildren(el('span', { class: 'reaktion-frage', text: 'Wie begrüßt du das Alien?' }));
      zeigeGast();
      setzeGesten(true);
    }
    function neuerVersuch() {
      folge = l3.folge(ctx.rng);
      nr = 0; punkte = 0; reaktionen = [];
      verlauf.replaceChildren();
      hinweis.hidden = true; lob.hidden = true; nochmal.hidden = true;
      sperre = false;
      zeigeBegegnung();
    }
    function antworte(geste) {
      if (sperre || nr >= folge.length) return;
      sperre = true;
      setzeGesten(false);
      const farbe = folge[nr];
      const r = l3.REAKTION[farbe][geste];
      punkte += l3.PUNKTE[r];
      reaktionen.push(r);
      ctx.zustand.verlauf.push({ farbe, geste, reaktion: r, punkte: l3.PUNKTE[r] });
      zeigeGast(r);
      punkteEl.textContent = `Punkte: ${punkte}`;
      reaktion.replaceChildren(
        el('span', { class: `reaktion-wort ${r}`, text: REAKTION_TEXT[r] }),
        el('span', { class: 'reaktion-punkte', text: PUNKTE_TEXT[r] }));
      verlauf.append(el('span', { class: 'verlauf-chip', title: `${FARB_NAME[farbe]} · ${GESTEN_NAME[geste]} · ${r}` },
        el('span', { class: 'chip-farbe', style: `background:${K.aliens.ANTENNE[farbe]}` }),
        el('span', { class: 'chip-icon', html: icon(geste, 22) }),
        el('span', { class: `chip-zeichen ${r}`, text: ZEICHEN[r] })));
      timer.push(setTimeout(() => {
        nr++;
        sperre = false;
        if (nr < folge.length) { zeigeBegegnung(); return; }
        const ergebnis = l3.bewerte(reaktionen);
        if (ergebnis.bestanden) {
          lob.textContent = `Geschafft! In deinen letzten 5 Begegnungen war das Alien ${ergebnis.begeistertLetzte5}-mal begeistert. Du hast gelernt, wie man es begrüßt.`;
          lob.hidden = false;
          ctx.weiter.freigeben();
          zeigeErgebnis();
        } else {
          hinweis.textContent = `In deinen letzten 5 Begegnungen war das Alien nur ${ergebnis.begeistertLetzte5}-mal begeistert. Hast du bei jeder Farbe alle Gesten ausprobiert?`;
          hinweis.hidden = false;
          nochmal.hidden = false;
          zeigeErgebnis();
        }
      }, REAKTION_MS));
    }

    // Bei wenig Höhe (z. B. 125 % Skalierung) liegt das Ergebnis unter dem Rand: ins Bild holen.
    const zeigeErgebnis = () => b.querySelector('#ergebnis-l3').scrollIntoView({ block: 'nearest', behavior: 'smooth' });

    b.append(
      el('p', { text: 'Ein Alien kommt zu Besuch und begrüßt dich mit leuchtenden Antennen. Antworte mit einer Geste. Je nachdem, wie sie ankommt, reagiert es begeistert, freundlich oder beleidigt – und du bekommst Punkte. Welche Geste richtig gewesen wäre, sagt dir niemand. Gewertet werden deine letzten 5 Begegnungen.' }),
      el('div', { class: 'begruessung-buehne' },
        el('div', { class: 'gast-panel' }, gast, reaktion),
        el('div', { class: 'steuer-panel' },
          el('div', { class: 'anzeige-zeile' }, begegnung, punkteEl),
          el('div', { class: 'gesten' }, ...knoepfe),
          el('div', { class: 'verlauf-titel', text: 'Deine bisherigen Begegnungen' }),
          verlauf)),
      el('div', { id: 'ergebnis-l3', class: 'begruessung-ergebnis' }, hinweis, lob, nochmal));
    neuerVersuch();
    return () => timer.forEach(clearTimeout);
  }

  /* ---------- 3 Jetzt die KI ---------- */
  function leuchten(wert) { return Math.min(1, Math.max(0, (wert + 1) / 3)); } // −1 … 2 → 0 … 1

  function faerbeZelle(zelle, wert, probiert) {
    zelle.dataset.leuchten = leuchten(wert).toFixed(3);
    zelle.classList.toggle('unprobiert', !probiert);
    if (wert > 0) {
      const a = Math.min(1, wert / 2);
      zelle.style.background = `rgba(34, 211, 238, ${(0.12 + a * 0.7).toFixed(2)})`;
      zelle.style.boxShadow = a > 0.9 ? '0 0 18px rgba(34, 211, 238, 0.8)' : 'none';
    } else if (wert < 0) {
      zelle.style.background = `rgba(248, 113, 113, ${(Math.min(1, -wert) * 0.45).toFixed(2)})`;
      zelle.style.boxShadow = 'none';
    } else {
      zelle.style.background = '';
      zelle.style.boxShadow = 'none';
    }
  }

  function kurve(id, titel, eintraege) {
    const el = K.el, n = eintraege.length;
    const breite = 100 / Math.max(n, 1);
    const balken = eintraege.map((e, i) => {
      const h = e.punkte === 2 ? 22 : e.punkte === 1 ? 11 : 9;
      const y = e.punkte > 0 ? 26 - h : 27;
      return `<rect class="${e.reaktion}" x="${(i * breite + breite * 0.15).toFixed(2)}" y="${y}" width="${(breite * 0.7).toFixed(2)}" height="${h}"/>`;
    }).join('');
    // gleitender Durchschnitt über 5 Begegnungen als Linie
    const linie = eintraege.map((e, i) => {
      const fenster = eintraege.slice(Math.max(0, i - 4), i + 1);
      const mittel = fenster.reduce((s, x) => s + x.punkte, 0) / fenster.length;
      return `${((i + 0.5) * breite).toFixed(2)},${(26 - mittel * 11).toFixed(2)}`;
    }).join(' ');
    return el('div', { id, class: 'kurve' },
      el('h3', { text: titel }),
      el('div', { class: 'kurve-bild', html:
        `<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><line class="grundlinie" x1="0" y1="26.5" x2="100" y2="26.5"/>${balken}<polyline class="mittel" points="${linie}"/></svg>` }));
  }

  function jetztDieKI(b, ctx) {
    const el = K.el, l3 = L();
    const runden = l3.kiSpiel(K.zufall(303)); // frischer Zufall: genau der getestete Lauf
    const timer = [];
    const spaeter = (ms, fn) => timer.push(setTimeout(fn, ms));

    const zaehler = el('div', { class: 'ki-zaehler', text: 'Die KI hat noch keine Erfahrung.' });
    const gast = el('div', { class: 'gast klein', html: K.aliens.svgA(GAST, 110) });
    const wahl = el('div', { class: 'ki3-wahl' });
    const zellen = {};
    const tafel = el('div', { class: 'tafel' },
      el('div', { class: 'tafel-ecke' }),
      ...l3.GESTEN.map((g) => el('div', { class: 'tafel-kopf', html: icon(g, 30) + `<span>${GESTEN_NAME[g]}</span>` })),
      ...l3.FARBEN.flatMap((f) => [
        el('div', { class: 'tafel-farbe' }, el('span', { class: 'chip-farbe gross', style: `background:${K.aliens.ANTENNE[f]}` }), FARB_NAME[f]),
        ...l3.GESTEN.map((g) => {
          zellen[`${f}-${g}`] = el('div', { class: 'tafel-zelle unprobiert', 'data-zelle': `${f}-${g}`, 'data-leuchten': leuchten(0).toFixed(3) });
          return zellen[`${f}-${g}`];
        })]));
    const kurven = el('div', { class: 'kurven', hidden: true });
    const fazit = el('p', { class: 'ki-fazit', hidden: true });

    b.append(
      el('p', { text: 'Jetzt spielt eine KI 50 Begegnungen im Zeitraffer – ohne jede Erfahrung am Anfang. In ihrer Erfahrungstafel merkt sie sich, wie gut jede Geste bei jeder Farbe ankam: Je heller ein Feld leuchtet, desto besser. Rötlich heißt: kam schlecht an.' }),
      el('div', { class: 'ki3-buehne' },
        el('div', { class: 'ki3-links' }, zaehler, gast, wahl),
        el('div', { class: 'ki3-tafel' }, el('h3', { text: 'Erfahrungstafel der KI' }), tafel)),
      kurven, fazit);

    const probiert = new Set();
    let aktiv = null;
    runden.forEach((r, i) => {
      spaeter(400 + i * RUNDE_MS, () => {
        probiert.add(`${r.farbe}-${r.geste}`);
        zaehler.textContent = `Begegnung ${i + 1} / ${runden.length}`;
        gast.innerHTML = K.aliens.svgA({ ...GAST, antenne: r.farbe, stimmung: r.reaktion }, 110);
        wahl.replaceChildren(
          el('span', { class: 'ki3-geste', html: icon(r.geste, 28) + `<span>${GESTEN_NAME[r.geste]}</span>` }),
          el('span', { class: `ki3-modus ${r.erkunden ? 'erkunden' : 'nutzen'}`, text: r.erkunden ? 'probiert etwas aus' : 'nutzt Erfahrung' }),
          el('span', { class: `reaktion-wort klein ${r.reaktion}`, text: REAKTION_TEXT[r.reaktion] }));
        for (const f of l3.FARBEN) for (const g of l3.GESTEN) faerbeZelle(zellen[`${f}-${g}`], r.werte[f][g], probiert.has(`${f}-${g}`));
        if (aktiv) aktiv.classList.remove('aktiv');
        aktiv = zellen[`${r.farbe}-${r.geste}`];
        aktiv.classList.add('aktiv');
      });
    });
    spaeter(400 + runden.length * RUNDE_MS + 400, () => {
      if (aktiv) aktiv.classList.remove('aktiv');
      const du = ctx.zustand.verlauf || [];
      kurven.append(
        kurve('kurve-du', 'Deine Begegnungen', du),
        kurve('kurve-ki', 'Die Begegnungen der KI', runden.map((r) => ({ reaktion: r.reaktion, punkte: l3.PUNKTE[r.reaktion] }))),
        el('p', { class: 'kurven-legende', text: 'Hoch = begeistert, mittel = freundlich, nach unten = beleidigt. Die Linie zeigt den Trend.' }));
      kurven.hidden = false;
      fazit.textContent = 'Am Anfang probiert die KI viel aus und erntet auch mal „beleidigt“. Mit der Zeit nutzt sie ihre Erfahrung – und wagt trotzdem ab und zu noch etwas Neues.';
      fazit.hidden = false;
      fazit.scrollIntoView({ block: 'nearest' });
      ctx.weiter.freigeben();
    });

    return () => timer.forEach(clearTimeout);
  }

  /* ---------- 4 Einordnen ---------- */
  function einordnen(b) {
    const el = K.el;
    b.append(
      el('div', { class: 'begriffe' },
        el('div', { class: 'begriff' }, el('h3', { text: 'Belohnung' }),
          el('p', { text: 'Die Punkte waren die Belohnung. Niemand hat verraten, was richtig ist – nur, wie gut es ankam.' })),
        el('div', { class: 'begriff' }, el('h3', { text: 'Ausprobieren und Ausnutzen' }),
          el('p', { text: 'Wer nur Bewährtes nutzt, findet das Beste vielleicht nie. Wer nur ausprobiert, sammelt wenig Punkte. Die Kunst ist die Mischung.' }))),
      el('div', { class: 'vergleich-tabelle drei' },
        el('div', { class: 'vergleich-spalte' }, el('h3', { text: 'Überwacht' }), el('p', { text: 'Beispiele mit Lösung' })),
        el('div', { class: 'vergleich-spalte' }, el('h3', { text: 'Unüberwacht' }), el('p', { text: 'Daten ohne Lösung' })),
        el('div', { class: 'vergleich-spalte' }, el('h3', { text: 'Bestärkend' }), el('p', { text: 'Rückmeldung auf eigene Entscheidungen' }))),
      el('h3', { text: 'So wird bestärkendes Lernen im Alltag genutzt' }),
      el('ul', { class: 'alltag' },
        el('li', { html: '<strong>Spiel-KIs:</strong> Sie spielen ein Spiel unzählige Male gegen sich selbst. Gewinnen ist die Belohnung.' }),
        el('li', { html: '<strong>Roboter, die greifen lernen:</strong> Sie probieren Griffe aus und merken sich, welche funktionieren.' }),
        el('li', { html: '<strong>Chat-Assistenten:</strong> Menschen bewerten Antworten. Gut bewertete Antworten werden „belohnt“, so wird der Assistent nachtrainiert.' })),
      el('p', { class: 'ki-notiz', text: 'Vereinfacht: Hier kam die Belohnung sofort. In echten Anwendungen zeigt sich oft erst viel später, ob eine Entscheidung gut war – etwa erst am Ende eines Spiels.' }));
  }

  /* ---------- 5–7 Aufgaben ---------- */
  const AUFGABEN = [
    {
      situation: 'Ein Lagerroboter soll lernen, Pakete möglichst sanft zu greifen. Er probiert verschiedene Griffe aus und bekommt jedes Mal eine Rückmeldung, ob das Paket heil geblieben ist.',
      antworten: [
        { text: 'Überwachtes Lernen, denn der Roboter bekommt nach jedem Griff gesagt, ob er gut war.', richtig: false,
          hinweis: 'Er erfährt nur, wie es ausgegangen ist – den richtigen Griff zeigt ihm vorher niemand. Lernen durch Ausprobieren und Rückmeldung ist bestärkendes Lernen.' },
        { text: 'Unüberwachtes Lernen, denn niemand gibt dem Roboter Lösungen vor.', richtig: false,
          hinweis: 'Stimmt, Lösungen gibt es keine. Aber der Roboter sucht keine Gruppen: Er trifft Entscheidungen und lernt aus der Rückmeldung.' },
        { text: 'Bestärkendes Lernen, denn der Roboter lernt durch Ausprobieren und Rückmeldung.', richtig: true }
      ]
    },
    {
      situation: 'Die Personalabteilung hat tausende Weiterbildungsanfragen, die bereits dem passenden Kurs zugeordnet wurden. Neue Anfragen sollen automatisch einen Kursvorschlag bekommen.',
      antworten: [
        { text: 'Überwachtes Lernen, denn zu jeder alten Anfrage ist der passende Kurs bekannt.', richtig: true },
        { text: 'Bestärkendes Lernen, denn die KI soll gute Vorschläge machen.', richtig: false,
          hinweis: 'Gute Vorschläge will man immer. Entscheidend ist: Es gibt schon Beispiele mit der richtigen Antwort – das spricht für überwachtes Lernen.' },
        { text: 'Unüberwachtes Lernen, denn die KI soll die Anfragen nach Themen ordnen.', richtig: false,
          hinweis: 'Die Kurse stehen schon fest und sind bei jeder alten Anfrage vermerkt. Es müssen keine neuen Gruppen entdeckt werden.' }
      ]
    },
    {
      situation: 'Ein Online-Händler möchte Produkte finden, die oft auf ähnliche Weise gekauft werden. Vorgegebene Kategorien gibt es dafür nicht.',
      antworten: [
        { text: 'Bestärkendes Lernen, denn jeder Kauf ist eine Rückmeldung, was Kunden gefällt.', richtig: false,
          hinweis: 'Klingt nach Rückmeldung – aber hier probiert niemand Entscheidungen aus, um Belohnungen zu sammeln. Gesucht sind Gruppen ähnlicher Produkte, ohne Vorgaben.' },
        { text: 'Unüberwachtes Lernen, denn es gibt keine vorgegebenen Kategorien.', richtig: true },
        { text: 'Überwachtes Lernen, denn es gibt sehr viele Verkaufsdaten aus dem Shop.', richtig: false,
          hinweis: 'Viele Daten allein sind keine Lösungen. Niemand hat vorher festgelegt, welche Produkte zusammengehören.' }
      ]
    }
  ];

  const aufgabenSchritte = AUFGABEN.map((a, i) => ({
    titel: `Aufgabe ${i + 1} von ${AUFGABEN.length}`,
    aufgabe: true,
    sperrt: true,
    zeige(b, ctx) {
      b.append(K.el('p', { class: 'situation', text: a.situation }));
      K.aufgabe(b, ctx, { frage: 'Welche der drei Lernarten passt?', antworten: a.antworten });
    }
  }));

  K.registriereLektion({
    id: 'l3',
    titel: 'Bestärkendes Lernen',
    mitnehmen: 'Bestärkendes Lernen heißt: ausprobieren, Belohnung merken, besser werden – und ab und zu Neues wagen.',
    schritte: [
      { titel: 'Kurz erklärt', zeige: kurzErklaert },
      { titel: 'Begrüßung lernen', rolle: true, sperrt: true, zeige: begruessungLernen },
      { titel: 'Jetzt lernt die KI', sperrt: true, zeige: jetztDieKI },
      { titel: 'Was ist da gerade passiert?', zeige: einordnen },
      ...aufgabenSchritte
    ]
  });
})(globalThis.KILabor = globalThis.KILabor || {});
