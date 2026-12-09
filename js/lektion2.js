/* KI-Labor – Lektion 2: Unüberwachtes Lernen (Oberfläche). */
(function (K) {
  'use strict';

  const L = () => K.l2;
  const GROESSE = 80;           // Alien-Größe beim Sortieren (12 passen in eine Reihe)
  const KARTE_GROESSE = 46;     // Alien-Größe auf der Ähnlichkeitskarte
  const CLUSTER_FARBEN = ['#22D3EE', '#A78BFA', '#F472B6'];
  const SCHRITT_MS = 1100;      // pro k-Means-Runde: wandern (≈ 750 ms), dann neu zuordnen

  const alienKarte = (a, groesse) => K.el('div', { class: 'alien-karte', 'data-alien': a.id, html: K.aliens.svgB(a, groesse) });
  const pos = (v) => 6 + v * 88; // Kartenkoordinate [0,1] → Prozent mit Rand

  /* ---------- 1 Kurz erklärt ---------- */
  function kurzErklaert(b) {
    const el = K.el;
    b.append(
      el('p', { class: 'lead', text: 'Eine KI bekommt Daten ohne Lösungen und sucht selbst nach Gruppen, die sich ähneln.' }),
      el('p', { html: 'Diesmal sagt ihr niemand, was richtig ist. Sie schaut nur, welche Dinge einander ähneln, und fasst sie zu Gruppen zusammen. Das nennt man <strong>unüberwachtes Lernen</strong>.' }),
      el('div', { class: 'ablauf' },
        el('div', { class: 'ablauf-schritt' }, el('strong', { text: 'Daten ohne Lösung' }), el('span', { text: 'Niemand sagt, was was ist.' })),
        el('div', { class: 'ablauf-pfeil', 'aria-hidden': 'true', text: '→' }),
        el('div', { class: 'ablauf-schritt' }, el('strong', { text: 'Ähnliches finden' }), el('span', { text: 'Was gehört zusammen?' })),
        el('div', { class: 'ablauf-pfeil', 'aria-hidden': 'true', text: '→' }),
        el('div', { class: 'ablauf-schritt' }, el('strong', { text: 'Gruppen bilden' }), el('span', { text: 'Was sie bedeuten, ist noch offen.' }))),
      el('p', { text: 'Gleich bist du wieder die KI – diesmal ganz ohne Bestimmungsbuch.' }));
  }

  /* ---------- 2 Gruppen bilden ---------- */
  function gruppenBilden(b, ctx) {
    const el = K.el, l2 = L();
    let fertig = false;
    let nummer = 0;

    const vorrat = el('div', { id: 'vorrat', class: 'vorrat' });
    K.mischen(l2.ALIENS, ctx.rng).forEach((a) => vorrat.append(machZiehbar(alienKarte(a, GROESSE))));
    const gruppen = el('div', { class: 'gruppen' });
    const leer = el('p', { class: 'gruppen-leer', text: 'Noch keine Gruppen. Lege mit „+ neue Gruppe“ eine an.' });
    gruppen.append(leer);
    const hinweis = el('p', { class: 'hinweis', role: 'status', hidden: true });
    const lob = el('p', { class: 'lob', role: 'status', hidden: true });
    const neueGruppe = el('button', { id: 'neue-gruppe', type: 'button', class: 'knopf-neben', text: '+ neue Gruppe' });
    const pruefen = el('button', { id: 'pruefen', type: 'button', class: 'knopf-haupt', text: 'Prüfen' });

    neueGruppe.addEventListener('click', () => {
      if (fertig) return;
      nummer++;
      leer.remove();
      gruppen.append(el('div', { class: 'gruppe' },
        el('input', { class: 'gruppenname', type: 'text', maxlength: '24', placeholder: `Name für Gruppe ${nummer}`, 'aria-label': `Name für Gruppe ${nummer}` }),
        el('div', { class: 'gruppe-feld' })));
    });

    pruefen.addEventListener('click', () => {
      if (fertig) return;
      const felder = [...gruppen.querySelectorAll('.gruppe')];
      const einteilung = felder.map((g) => [...g.querySelectorAll('[data-alien]')].map((e) => e.dataset.alien));
      const ergebnis = l2.pruefe(einteilung);
      if (!ergebnis.ok) {
        hinweis.textContent = ergebnis.hinweis;
        hinweis.hidden = false;
        hinweis.classList.remove('einblenden');
        void hinweis.offsetWidth;
        hinweis.classList.add('einblenden');
        return;
      }
      fertig = true;
      ctx.zustand.namen = felder
        .map((g, i) => ({ name: g.querySelector('.gruppenname').value.trim() || `Gruppe ${i + 1} (ohne Namen)`, ids: einteilung[i] }))
        .filter((g) => g.ids.length > 0);
      felder.forEach((g) => { g.querySelector('.gruppenname').readOnly = true; });
      neueGruppe.disabled = true;
      pruefen.disabled = true;
      hinweis.hidden = true;
      lob.textContent = 'Richtig! Du hast die drei Arten gefunden – ganz ohne Lösungen.';
      lob.hidden = false;
      ctx.weiter.freigeben();
    });

    /* Drag & Drop über Pointer-Events: Ein „Geist“ folgt dem Zeiger; losgelassen wird über einer Gruppe
       (dann dorthin) oder anderswo (dann zurück in den Vorrat). */
    function zielBei(x, y) {
      const treffer = document.elementFromPoint(x, y);
      if (!treffer || !b.contains(treffer)) return null;
      const gruppe = treffer.closest('.gruppe');
      if (gruppe) return gruppe.querySelector('.gruppe-feld');
      return treffer.closest('#vorrat');
    }
    function machZiehbar(karte) {
      karte.addEventListener('pointerdown', (e) => {
        if (fertig || e.button !== 0) return;
        e.preventDefault();
        karte.setPointerCapture(e.pointerId);
        const start = { x: e.clientX, y: e.clientY };
        const r = karte.getBoundingClientRect();
        const versatz = { x: e.clientX - r.left, y: e.clientY - r.top };
        let geist = null, ziel = null;
        const markiere = (neu) => {
          if (neu === ziel) return;
          if (ziel) ziel.classList.remove('ziel');
          ziel = neu;
          if (ziel) ziel.classList.add('ziel');
        };
        const bewegen = (ev) => {
          if (!geist) {
            if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 4) return;
            geist = karte.cloneNode(true);
            geist.removeAttribute('data-alien');
            geist.classList.add('geist');
            geist.style.width = r.width + 'px';
            geist.style.height = r.height + 'px';
            document.body.append(geist);
            karte.classList.add('zieht');
          }
          geist.style.left = (ev.clientX - versatz.x) + 'px';
          geist.style.top = (ev.clientY - versatz.y) + 'px';
          markiere(zielBei(ev.clientX, ev.clientY));
        };
        const ende = (ev) => {
          karte.removeEventListener('pointermove', bewegen);
          karte.removeEventListener('pointerup', ende);
          karte.removeEventListener('pointercancel', ende);
          markiere(null);
          if (!geist) return; // nur geklickt, nicht gezogen
          geist.remove();
          karte.classList.remove('zieht');
          const t = ev.type === 'pointerup' && !fertig ? zielBei(ev.clientX, ev.clientY) : null;
          (t || vorrat).append(karte);
        };
        karte.addEventListener('pointermove', bewegen);
        karte.addEventListener('pointerup', ende);
        karte.addEventListener('pointercancel', ende);
      });
      return karte;
    }

    b.append(
      el('p', { text: 'Ein Forschungsschiff bringt 12 Aliens von einem neuen Planeten mit – ohne Namen. Niemand weiß, welche Arten es dort gibt. Lege so viele Gruppen an, wie du für richtig hältst, zieh die Aliens hinein und gib jeder Gruppe einen Namen.' }),
      vorrat,
      gruppen,
      el('div', { class: 'gruppen-leiste' }, neueGruppe, pruefen),
      hinweis, lob);

    return () => document.querySelectorAll('.geist').forEach((g) => g.remove());
  }

  /* ---------- 3 Jetzt die KI ---------- */
  function jetztDieKI(b, ctx) {
    const el = K.el, l2 = L();
    const { schritte } = l2.kMeans(l2.ALIENS, 3, K.zufall(202)); // frischer Zufall: genau der getestete Lauf
    const timer = [];
    const spaeter = (ms, fn) => timer.push(setTimeout(fn, ms));

    const karte = el('div', { id: 'karte', class: 'karte' });
    const linien = el('div', { class: 'karte-linien-huelle' });
    karte.append(linien);
    const punkte = {};
    for (const a of l2.ALIENS) {
      punkte[a.id] = el('div', { class: 'karte-alien', 'data-alien': a.id, style: `left:${pos(a.x)}%;top:${pos(a.y)}%`,
        html: K.aliens.svgB(a, KARTE_GROESSE) });
      karte.append(punkte[a.id]);
    }
    const zentren = schritte[0].zentren.map((z, j) => {
      const e = el('div', { class: 'zentrum', 'data-zentrum': j, hidden: true,
        style: `left:${pos(z.x)}%;top:${pos(z.y)}%;--farbe:${CLUSTER_FARBEN[j]}`, text: String(j + 1) });
      karte.append(e);
      return e;
    });
    const fazit = el('div', { class: 'ki-fazit', hidden: true });

    b.append(
      el('p', { text: 'Die KI bekommt dieselben 12 Aliens, auch ohne Namen. Sie legt sie auf eine Ähnlichkeitskarte: Je ähnlicher sich zwei Aliens sind, desto näher liegen sie beieinander. Dann setzt sie drei Gruppen-Mittelpunkte und verschiebt sie so lange, bis die Gruppen stehen.' }),
      karte, fazit);

    function zeigeZuordnung(schritt) {
      const striche = l2.ALIENS.map((a) => {
        const j = schritt.zuordnung[a.id], z = schritt.zentren[j];
        return `<line x1="${pos(a.x)}" y1="${pos(a.y)}" x2="${pos(z.x)}" y2="${pos(z.y)}" stroke="${CLUSTER_FARBEN[j]}"/>`;
      }).join('');
      linien.innerHTML = `<svg class="karte-linien" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${striche}</svg>`;
      for (const a of l2.ALIENS) {
        const j = schritt.zuordnung[a.id];
        punkte[a.id].style.setProperty('--farbe', CLUSTER_FARBEN[j]);
        punkte[a.id].dataset.cluster = String(j);
      }
    }
    function bewegeZentren(schritt) {
      schritt.zentren.forEach((z, j) => {
        zentren[j].style.left = pos(z.x) + '%';
        zentren[j].style.top = pos(z.y) + '%';
      });
    }

    const START = 500;
    spaeter(START, () => {
      zentren.forEach((z) => { z.hidden = false; });
      zeigeZuordnung(schritte[0]);
    });
    for (let s = 1; s < schritte.length; s++) {
      spaeter(START + s * SCHRITT_MS, () => { linien.innerHTML = ''; bewegeZentren(schritte[s]); });
      spaeter(START + s * SCHRITT_MS + 750, () => zeigeZuordnung(schritte[s]));
    }
    spaeter(START + schritte.length * SCHRITT_MS + 300, () => {
      const letzt = schritte[schritte.length - 1];
      const namen = ctx.zustand.namen || [];
      letzt.zentren.forEach((z, j) => {
        const ids = l2.ALIENS.filter((a) => letzt.zuordnung[a.id] === j).map((a) => a.id);
        let bester = null, ueberschneidung = 0;
        for (const g of namen) {
          const n = g.ids.filter((id) => ids.includes(id)).length;
          if (n > ueberschneidung) { ueberschneidung = n; bester = g; }
        }
        const oben = Math.min(...ids.map((id) => l2.ALIENS.find((a) => a.id === id).y));
        karte.append(el('div', { class: 'gruppen-label einblenden', style: `left:${pos(z.x)}%;top:calc(${pos(oben)}% - 40px);--farbe:${CLUSTER_FARBEN[j]}` },
          el('span', { class: 'label-ki', text: `Gruppe ${j + 1}` }),
          bester && el('span', { class: 'label-du', text: `bei dir: „${bester.name}“` })));
      });
      fazit.append(
        el('p', { html: 'Die KI hat dieselben drei Gruppen gefunden – aber sie nennt sie nur „Gruppe 1, 2, 3“. <strong>Was die Gruppen bedeuten, weiß nur der Mensch.</strong>' }),
        el('p', { class: 'ki-notiz', text: 'Übrigens: Bei vielen Verfahren muss der Mensch vorher festlegen, wie viele Gruppen die KI suchen soll. Hier waren es drei.' }));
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
        el('div', { class: 'begriff' }, el('h3', { text: 'Clustering' }),
          el('p', { text: 'So heißt das Bilden von Gruppen aus ähnlichen Daten. Eine Gruppe nennt man auch Cluster.' })),
        el('div', { class: 'begriff' }, el('h3', { text: 'Ohne Lösungen' }),
          el('p', { text: 'In Lektion 1 standen die Namen der Arten dabei. Diesmal gab es keine – die Gruppen hast du (und die KI) selbst entdeckt.' })),
        el('div', { class: 'begriff' }, el('h3', { text: 'Der Mensch deutet' }),
          el('p', { text: 'Die KI findet die Gruppen. Was sie bedeuten und wie sie heißen, entscheidet der Mensch.' }))),
      el('div', { class: 'vergleich-tabelle' },
        el('div', { class: 'vergleich-spalte' }, el('h3', { text: 'Überwachtes Lernen' }), el('p', { text: 'Beispiele mit Lösung → die KI lernt eine Regel und ordnet Neues ein.' })),
        el('div', { class: 'vergleich-spalte' }, el('h3', { text: 'Unüberwachtes Lernen' }), el('p', { text: 'Daten ohne Lösung → die KI findet Gruppen, die sich ähneln.' }))),
      el('h3', { text: 'So wird unüberwachtes Lernen im Alltag genutzt' }),
      el('ul', { class: 'alltag' },
        el('li', { html: '<strong>Kundengruppen erkennen:</strong> Ein Shop entdeckt in den Einkaufsdaten Gruppen von Kunden, die ähnlich einkaufen. Ob das „Schnäppchenjäger“ oder „Stammkunden“ sind, entscheiden Menschen.' }),
        el('li', { html: '<strong>Texte nach Themen ordnen:</strong> Tausende Dokumente werden nach Ähnlichkeit gruppiert, ohne dass vorher jemand Themen festgelegt hat.' })));
  }

  /* ---------- 5–7 Aufgaben ---------- */
  const AUFGABEN = [
    {
      situation: 'Ein Obstbetrieb hat viele Fotos von Äpfeln. Bei jedem Foto ist vermerkt, ob der Apfel in „Klasse 1“ oder „Klasse 2“ einsortiert wurde. Eine Kamera soll neue Äpfel automatisch einsortieren.',
      antworten: [
        { text: 'Überwachtes Lernen, denn zu jedem Foto ist die richtige Klasse bekannt.', richtig: true },
        { text: 'Unüberwachtes Lernen, denn die KI soll die Äpfel in Gruppen sortieren.', richtig: false,
          hinweis: 'Dass sortiert wird, entscheidet es nicht. Hier steht die richtige Klasse schon bei jedem Foto – das sind Lösungen. Also überwachtes Lernen.' },
        { text: 'Unüberwachtes Lernen, denn Fotos haben keine Lösungen.', richtig: false,
          hinweis: 'Doch: Jemand hat jedes Foto schon einer Klasse zugeordnet. Genau diese Zuordnung ist die Lösung.' }
      ]
    },
    {
      situation: 'Ein Verlag hat zehntausende Leserbriefe. Er möchte wissen, über welche Themen die Leute schreiben. Vorgegebene Themen gibt es nicht.',
      antworten: [
        { text: 'Überwachtes Lernen, denn es gibt sehr viele Briefe.', richtig: false,
          hinweis: 'Die Menge entscheidet nicht. Es gibt keine Briefe, bei denen das Thema schon dabeisteht – also keine Lösungen.' },
        { text: 'Unüberwachtes Lernen, denn die KI soll selbst Gruppen ähnlicher Briefe finden – ohne vorgegebene Lösungen.', richtig: true },
        { text: 'Überwachtes Lernen, denn am Ende sollen die Themen Namen bekommen.', richtig: false,
          hinweis: 'Die Namen vergibt der Mensch erst hinterher – so wie du deinen Alien-Gruppen Namen gegeben hast. Beim Lernen selbst gab es keine Lösungen.' }
      ]
    },
    {
      situation: 'Ein Stromanbieter will seine Kunden danach einteilen, wann sie über den Tag Strom verbrauchen, um passende Tarife zu entwickeln. Welche Gruppen es gibt, weiß noch niemand.',
      antworten: [
        { text: 'Überwachtes Lernen, denn zu jedem Kunden gibt es Verbrauchsdaten.', richtig: false,
          hinweis: 'Daten allein sind noch keine Lösungen. Es fehlt die Angabe, zu welcher Gruppe ein Kunde gehört – die soll ja erst gefunden werden.' },
        { text: 'Überwachtes Lernen, denn die Tarife sind schon bekannt.', richtig: false,
          hinweis: 'Die Tarife sollen erst entstehen. Welche Gruppen es gibt, ist noch offen – genau das findet unüberwachtes Lernen heraus.' },
        { text: 'Unüberwachtes Lernen, denn die Gruppen sind noch unbekannt und sollen erst entdeckt werden.', richtig: true }
      ]
    }
  ];

  const aufgabenSchritte = AUFGABEN.map((a, i) => ({
    titel: `Aufgabe ${i + 1} von ${AUFGABEN.length}`,
    aufgabe: true,
    sperrt: true,
    zeige(b, ctx) {
      b.append(K.el('p', { class: 'situation', text: a.situation }));
      K.aufgabe(b, ctx, { frage: 'Überwachtes oder unüberwachtes Lernen?', antworten: a.antworten });
    }
  }));

  K.registriereLektion({
    id: 'l2',
    titel: 'Unüberwachtes Lernen',
    mitnehmen: 'Unüberwachtes Lernen findet Gruppen ohne Lösungen – was sie bedeuten, entscheidet der Mensch.',
    schritte: [
      { titel: 'Kurz erklärt', zeige: kurzErklaert },
      { titel: 'Gruppen bilden', rolle: true, sperrt: true, zeige: gruppenBilden },
      { titel: 'Jetzt sucht die KI Gruppen', sperrt: true, zeige: jetztDieKI },
      { titel: 'Was ist da gerade passiert?', zeige: einordnen },
      ...aufgabenSchritte
    ]
  });
})(globalThis.KILabor = globalThis.KILabor || {});
