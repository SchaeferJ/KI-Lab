/* KI-Labor – Lektion 1: Überwachtes Lernen (Oberfläche). */
(function (K) {
  'use strict';

  const L = () => K.l1; // erst zur Laufzeit nachschlagen
  const MERKMAL_NAME = { augen: 'Augen', finger: 'Finger', farbe: 'Farbe', muster: 'Muster' };
  const BEISPIEL_MS = 600;

  const augenText = (n) => `${n} ${n === 1 ? 'Auge' : 'Augen'}`;
  const bild = (a, groesse) => K.el('div', { class: 'alien-bild', html: K.aliens.svgA(a, groesse) });

  /* ---------- 1 Kurz erklärt ---------- */
  function kurzErklaert(b) {
    const el = K.el;
    b.append(
      el('p', { class: 'lead', text: 'Eine KI lernt aus Beispielen, bei denen die richtige Antwort dabeisteht.' }),
      el('p', { html: 'Sie sucht in den Beispielen nach einer Regel – und wendet diese Regel dann auf neue Fälle an, die sie noch nie gesehen hat. Das nennt man <strong>überwachtes Lernen</strong>: Die mitgelieferten Lösungen „überwachen“ das Lernen.' }),
      el('div', { class: 'ablauf' },
        el('div', { class: 'ablauf-schritt' }, el('strong', { text: 'Beispiele mit Lösung' }), el('span', { text: 'Was ist was?' })),
        el('div', { class: 'ablauf-pfeil', 'aria-hidden': 'true', text: '→' }),
        el('div', { class: 'ablauf-schritt' }, el('strong', { text: 'Regel finden' }), el('span', { text: 'Woran erkennt man es?' })),
        el('div', { class: 'ablauf-pfeil', 'aria-hidden': 'true', text: '→' }),
        el('div', { class: 'ablauf-schritt' }, el('strong', { text: 'Neue Fälle einordnen' }), el('span', { text: 'Stimmt die Regel auch hier?' }))),
      el('p', { text: 'Gleich bist du selbst die KI. Auf Planet A leben drei Alien-Arten. Finde heraus, woran man sie erkennt.' }));
  }

  /* ---------- 2 Training ---------- */
  function training(b) {
    const el = K.el, l1 = L();
    const nachId = Object.fromEntries(l1.TRAINING.map((a) => [a.id, a]));
    b.append(
      el('p', { text: 'Das ist dein Bestimmungsbuch: 9 Aliens von Planet A, jedes mit dem Namen seiner Art. Präg dir gut ein, woran du die drei Arten erkennst. Gleich kommen neue Aliens – dann ist das Buch zu.' }),
      el('div', { class: 'buch' }, ...l1.KI_REIHENFOLGE.map((id) => {
        const a = nachId[id];
        return el('div', { class: 'buch-karte', 'data-training-alien': id },
          bild(a, 96), el('span', { class: 'art-name', text: a.spezies }));
      })));
  }

  /* ---------- 3 Test ---------- */
  function testSchritt(b, ctx) {
    const el = K.el, l1 = L();
    const reihenfolge = K.mischen(l1.TEST, ctx.rng);
    ctx.zustand.testReihenfolge = reihenfolge.map((t) => t.id);
    const wahl = {};
    let geprueft = false;
    const pruefen = el('button', { id: 'pruefen', type: 'button', class: 'knopf-haupt', text: 'Prüfen', disabled: true });
    const zusammenfassung = el('p', { class: 'test-zusammenfassung', role: 'status', hidden: true });

    const karten = reihenfolge.map((t) => {
      const knoepfe = l1.SPEZIES.map((s) => el('button', {
        type: 'button', class: 'wahl-knopf', 'data-spezies': s, 'aria-pressed': 'false', text: s,
        onclick: () => {
          if (geprueft) return;
          wahl[t.id] = s;
          knoepfe.forEach((k) => {
            const an = k.dataset.spezies === s;
            k.classList.toggle('gewaehlt', an);
            k.setAttribute('aria-pressed', String(an));
          });
          pruefen.disabled = Object.keys(wahl).length < reihenfolge.length;
        }
      }));
      const karte = el('div', { class: 'test-karte', 'data-test-alien': t.id },
        bild(t, 96), el('div', { class: 'wahl' }, ...knoepfe));
      return { t, karte, knoepfe };
    });

    pruefen.addEventListener('click', () => {
      if (geprueft || Object.keys(wahl).length < reihenfolge.length) return;
      geprueft = true;
      pruefen.disabled = true;
      let richtig = 0;
      for (const { t, karte, knoepfe } of karten) {
        knoepfe.forEach((k) => { k.disabled = true; });
        const ok = wahl[t.id] === t.spezies;
        if (ok) richtig++;
        karte.classList.add(ok ? 'ist-richtig' : 'ist-falsch');
        karte.append(el('div', { class: 'ergebnis', 'data-ergebnis': ok ? 'richtig' : 'falsch',
          text: ok ? '✓ richtig' : `✗ das war ein ${t.spezies}` }));
        if (!ok) karte.append(el('div', { class: 'entscheidend', text: `Entscheidend: ${augenText(t.augen)} und ${t.finger} Finger → ${t.spezies}` }));
      }
      ctx.zustand.duRichtig = richtig;
      zusammenfassung.textContent = richtig === reihenfolge.length
        ? `Du hast alle ${richtig} Aliens richtig erkannt. Stark!`
        : `Du hast ${richtig} von ${reihenfolge.length} Aliens richtig erkannt. Bei den falschen siehst du, worauf es angekommen wäre.`;
      zusammenfassung.hidden = false;
      ctx.weiter.freigeben();
    });

    b.append(
      el('p', { text: 'Diese 6 Aliens sind neu. Ordne jedes einer Art zu. Das Ergebnis siehst du erst nach „Prüfen“ – wie bei einer echten Prüfung.' }),
      el('div', { class: 'test-reihe' }, ...karten.map((k) => k.karte)),
      el('div', { class: 'test-fuss' }, pruefen, zusammenfassung));
  }

  /* ---------- 4 Jetzt die KI ---------- */
  function jetztDieKI(b, ctx) {
    const el = K.el, l1 = L();
    const nachId = Object.fromEntries([...l1.TRAINING, ...l1.TEST].map((a) => [a.id, a]));
    const timer = [];
    const spaeter = (ms, fn) => timer.push(setTimeout(fn, ms));

    const aktuell = el('div', { class: 'ki-aktuell' }, el('div', { class: 'ki-platzhalter', text: 'Die KI wartet auf das erste Beispiel …' }));
    const zaehler = el('div', { class: 'ki-zaehler', text: '' });
    const verlauf = el('div', { class: 'ki-verlauf' });
    const balken = {};
    const zeilen = l1.MERKMALE.map((m) => {
      balken[m] = el('div', { class: 'merkmal-fuellung', 'data-merkmal': m, style: 'width:0%' });
      return el('div', { class: 'merkmal-zeile' },
        el('span', { class: 'merkmal-name', text: MERKMAL_NAME[m] }),
        el('div', { class: 'merkmal-spur' }, balken[m]));
    });
    const notiz = el('p', { class: 'ki-notiz', text: 'Am Anfang kann auch ein Ablenker wichtig aussehen. Erst mit mehr Beispielen zeigt sich, was wirklich zählt.' });
    const testBereich = el('div', { class: 'ki-test', hidden: true });
    const vergleich = el('p', { id: 'vergleich', class: 'vergleich', role: 'status', hidden: true });

    b.append(
      el('p', { text: 'Jetzt bekommt eine KI dieselben 9 Beispiele – eins nach dem anderen. Nach jedem Beispiel schätzt sie neu ein: Wie viel verrät jedes Merkmal über die Art?' }),
      el('div', { class: 'ki-buehne' },
        el('div', { class: 'ki-links' }, zaehler, aktuell, verlauf),
        el('div', { class: 'ki-balken' }, el('h3', { text: 'Wie viel sagt dieses Merkmal aus?' }), ...zeilen, notiz)),
      testBereich, vergleich);

    const gesehen = [];
    l1.KI_REIHENFOLGE.forEach((id, i) => {
      spaeter(500 + i * BEISPIEL_MS, () => {
        const a = nachId[id];
        gesehen.push(a);
        zaehler.textContent = `Beispiel ${i + 1} von ${l1.KI_REIHENFOLGE.length}`;
        aktuell.replaceChildren(el('div', { class: 'ki-karte einblenden' }, bild(a, 110), el('span', { class: 'art-name', text: a.spezies })));
        verlauf.append(el('div', { class: 'ki-mini', title: a.spezies, html: K.aliens.svgA(a, 48) }));
        const w = l1.wichtigkeit(gesehen);
        for (const m of l1.MERKMALE) balken[m].style.width = Math.round(w[m] * 100) + '%';
      });
    });

    const testStart = 500 + l1.KI_REIHENFOLGE.length * BEISPIEL_MS + 500;
    const testIds = ctx.zustand.testReihenfolge || l1.TEST.map((t) => t.id);
    spaeter(testStart, () => {
      notiz.textContent = 'Augen und Finger verraten die Art immer. Farbe und Muster kommen bei allen Arten vor – sie helfen nicht weiter.';
      testBereich.hidden = false;
      testBereich.append(el('h3', { text: 'Jetzt sortiert die KI die 6 neuen Aliens:' }),
        el('div', { class: 'ki-test-reihe' }, ...testIds.map((id) =>
          el('div', { class: 'ki-test-karte', 'data-ki-alien': id }, bild(nachId[id], 90), el('span', { class: 'ki-antwort', text: '…' })))));
      testBereich.scrollIntoView({ block: 'nearest' });
    });
    let kiRichtig = 0;
    testIds.forEach((id, i) => {
      spaeter(testStart + 400 + i * 350, () => {
        const t = nachId[id];
        const antwort = l1.klassifiziere(t, l1.TRAINING);
        const ok = antwort === t.spezies;
        if (ok) kiRichtig++;
        const feld = testBereich.querySelector(`[data-ki-alien="${id}"] .ki-antwort`);
        feld.textContent = `${antwort} ${ok ? '✓' : '✗'}`;
        feld.classList.add(ok ? 'ok' : 'falsch');
      });
    });
    spaeter(testStart + 400 + testIds.length * 350 + 300, () => {
      const du = ctx.zustand.duRichtig ?? 0, n = testIds.length;
      vergleich.replaceChildren(
        el('span', { class: 'vergleich-zahlen', text: `Du: ${du}/${n} · KI: ${kiRichtig}/${n}` }),
        el('span', { class: 'vergleich-text', text: du === n
          ? 'Gleichstand! Ihr habt beide dieselbe Regel gefunden: Augen und Finger zählen.'
          : 'Die KI hat sich nicht von Farbe und Muster ablenken lassen.' }));
      vergleich.hidden = false;
      vergleich.scrollIntoView({ block: 'nearest' });
      ctx.weiter.freigeben();
    });

    return () => timer.forEach(clearTimeout);
  }

  /* ---------- 5 Einordnen ---------- */
  function einordnen(b) {
    const el = K.el;
    const begriff = (name, text) => el('div', { class: 'begriff' }, el('h3', { text: name }), el('p', { text }));
    b.append(
      el('div', { class: 'begriffe' },
        begriff('Training', 'Du hast dir die 9 Beispiele angesehen und nach Regeln gesucht. Genau das hat auch die KI getan.'),
        begriff('Lösungen (Labels)', 'Zu jedem Beispiel stand der Name der Art dabei. Diese Lösungen machen das Lernen „überwacht“.'),
        begriff('Test', 'Mit neuen Aliens wurde geprüft, ob die gefundene Regel auch bei Unbekanntem stimmt.')),
      el('h3', { text: 'So wird überwachtes Lernen im Alltag genutzt' }),
      el('ul', { class: 'alltag' },
        el('li', { html: '<strong>Spamfilter:</strong> Aus vielen E-Mails, die als „Spam“ oder „kein Spam“ markiert sind, lernt der Filter, neue Mails einzuordnen.' }),
        el('li', { html: '<strong>Prüfung von Bauteilen:</strong> Aus Fotos, die als „gut“ oder „defekt“ markiert sind, lernt eine Kamera, fehlerhafte Teile zu erkennen.' })));
  }

  /* ---------- 6–8 Aufgaben ---------- */
  const AUFGABEN = [
    {
      situation: 'Der Kundenservice hat tausende alte Anfragen. Bei jeder ist vermerkt, welches Team sie bearbeitet hat. Künftig sollen neue Anfragen automatisch beim richtigen Team landen.',
      antworten: [
        { text: 'Nein, denn die KI müsste die Teams erst selbst erfinden.', richtig: false,
          hinweis: 'Die Teams sind schon bekannt: Bei jeder alten Anfrage steht dabei, wer zuständig war. Genau solche Lösungen braucht überwachtes Lernen.' },
        { text: 'Ja, denn es gibt viele Beispiele, bei denen die richtige Antwort – das zuständige Team – bekannt ist.', richtig: true },
        { text: 'Nein, denn eine KI kann keine Texte lesen.', richtig: false,
          hinweis: 'KI kann sehr wohl mit Texten arbeiten – denk an den Spamfilter. Entscheidend ist: Gibt es Beispiele mit bekannter richtiger Antwort?' }
      ]
    },
    {
      situation: 'Ein Online-Shop möchte herausfinden, welche Kundengruppen es überhaupt gibt. Es gibt viele Einkaufsdaten, aber niemand hat die Kunden bisher in Gruppen eingeteilt.',
      antworten: [
        { text: 'Ja, denn es gibt sehr viele Kundendaten.', richtig: false,
          hinweis: 'Viele Daten allein reichen nicht. Überwachtes Lernen braucht Beispiele, bei denen die richtige Antwort schon dabeisteht – hier hat aber noch niemand Gruppen festgelegt.' },
        { text: 'Ja, denn die KI kann die richtigen Gruppen einfach erraten.', richtig: false,
          hinweis: 'Ohne Lösungen gibt es nichts, woraus die KI eine Regel lernen könnte. Raten ist kein Lernen.' },
        { text: 'Nein, denn es gibt keine Beispiele, bei denen die richtige Gruppe schon bekannt ist.', richtig: true }
      ]
    },
    {
      situation: 'Eine Versicherung hat viele alte Schadensmeldungen. Bei jeder wurde später festgestellt, ob es Betrug war oder nicht. Neue Meldungen sollen automatisch als auffällig markiert werden.',
      antworten: [
        { text: 'Ja, denn bei den alten Meldungen ist bekannt, ob es Betrug war – das sind die Lösungen.', richtig: true },
        { text: 'Nein, denn die KI weiß nicht, was Betrug ist.', richtig: false,
          hinweis: 'Genau das lernt sie – aus den alten Meldungen, bei denen „Betrug“ oder „kein Betrug“ dabeisteht. So wie du die Arten aus dem Bestimmungsbuch gelernt hast.' },
        { text: 'Nein, denn dafür muss vorher jemand die Regeln programmieren.', richtig: false,
          hinweis: 'Beim maschinellen Lernen schreibt niemand die Regeln vor. Die KI findet sie selbst in den Beispielen – so wie du bei den Aliens.' }
      ]
    }
  ];

  const aufgabenSchritte = AUFGABEN.map((a, i) => ({
    titel: `Aufgabe ${i + 1} von ${AUFGABEN.length}`,
    aufgabe: true,
    sperrt: true,
    zeige(b, ctx) {
      b.append(K.el('p', { class: 'situation', text: a.situation }));
      K.aufgabe(b, ctx, { frage: 'Passt überwachtes Lernen hier?', antworten: a.antworten });
    }
  }));

  K.registriereLektion({
    id: 'l1',
    titel: 'Überwachtes Lernen',
    mitnehmen: 'Überwachtes Lernen heißt: aus Beispielen mit Lösung eine Regel finden – und sie an neuen Fällen prüfen.',
    schritte: [
      { titel: 'Kurz erklärt', zeige: kurzErklaert },
      { titel: 'Training: Das Bestimmungsbuch', rolle: true, weiterText: 'Ich habe mir Regeln überlegt', zeige: training },
      { titel: 'Test: Welche Art ist das?', rolle: true, sperrt: true, zeige: testSchritt },
      { titel: 'Jetzt lernt die KI', sperrt: true, zeige: jetztDieKI },
      { titel: 'Was ist da gerade passiert?', zeige: einordnen },
      ...aufgabenSchritte
    ]
  });
})(globalThis.KILabor = globalThis.KILabor || {});
