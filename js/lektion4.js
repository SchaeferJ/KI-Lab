/* KI-Labor – Lektion 4: Wenn KI Vorurteile lernt (Bias in Word Embeddings). Oberfläche. */
(function (K) {
  'use strict';

  const plus = (wort, platzhalter) => ({ vorzeichen: 1, wort, platzhalter });
  const minus = (wort, platzhalter) => ({ vorzeichen: -1, wort, platzhalter });
  const LADE_FEHLER = 'Die Wortdaten konnten nicht geladen werden. Liegt der Ordner „daten“ neben der index.html?';

  /**
   * Holt das Wortmodell (einmal pro Lektion in ctx.zustand.modell) und ruft dann fertig(modell) auf.
   * Bis dahin steht im Statusbereich der Ladehinweis, bei einem Fehler die Fehlermeldung. Rückgabe: Aufräumfunktion.
   */
  function mitModell(ctx, status, fertig) {
    const el = K.el;
    if (ctx.zustand.modell) { fertig(ctx.zustand.modell); return () => {}; }
    let aktiv = true;
    const hinweis = el('p', { id: 'laden-hinweis', class: 'laden-hinweis', role: 'status', text: 'Die KI lädt ihren Wortschatz …' });
    status.append(hinweis);
    K.woerter.laden().then((m) => {
      if (!aktiv) return;
      ctx.zustand.modell = m;
      hinweis.remove();
      fertig(m);
    }, () => {
      if (!aktiv) return;
      hinweis.remove();
      status.append(el('p', { id: 'lade-fehler', class: 'hinweis', role: 'alert', text: LADE_FEHLER }));
    });
    return () => { aktiv = false; };
  }

  /** Hängt eine Erkenntnis an und holt sie ins Bild (der Schrittbereich kann scrollen). */
  function erkenntnis(ziel, text, extraKlasse = '') {
    const p = K.el('p', { class: `erkenntnis ${extraKlasse}`.trim(), text });
    ziel.append(p);
    p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return p;
  }

  /* ---------- 1 Kurz erklärt: Wortkarte ---------- */
  const PUNKTE = {
    Apfel: [70, 70, 'unten'], Birne: [150, 92, 'unten'],
    Deutschland: [80, 250, 'unten'], Berlin: [150, 170, 'oben'],
    Frankreich: [215, 268, 'unten'], Paris: [285, 188, 'oben'],
    Spanien: [350, 250, 'unten'], Madrid: [420, 170, 'oben'],
    Mann: [500, 245, 'unten'], Frau: [610, 215, 'unten'],
    König: [520, 135, 'oben'], Königin: [630, 105, 'oben']
  };
  const PFEILE = [
    ['Deutschland', 'Berlin', 'cyan'], ['Frankreich', 'Paris', 'cyan'], ['Spanien', 'Madrid', 'cyan'],
    ['Mann', 'Frau', 'violett'], ['König', 'Königin', 'violett']
  ];

  function wortkarte() {
    const farbe = { cyan: '#22D3EE', violett: '#A78BFA' };
    const pfeile = PFEILE.map(([a, b, f]) => {
      const [x1, y1] = PUNKTE[a], [x2, y2] = PUNKTE[b];
      const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      return `<line x1="${(x1 + ux * 9).toFixed(1)}" y1="${(y1 + uy * 9).toFixed(1)}" x2="${(x2 - ux * 12).toFixed(1)}" y2="${(y2 - uy * 12).toFixed(1)}" stroke="${farbe[f]}" stroke-width="3" marker-end="url(#spitze-${f})"/>`;
    }).join('');
    const woerter = Object.entries(PUNKTE).map(([w, [x, y, lage]]) =>
      `<circle cx="${x}" cy="${y}" r="5" fill="#E2E8F0"/><text x="${x}" y="${lage === 'oben' ? y - 12 : y + 24}" text-anchor="middle">${w}</text>`).join('');
    const spitze = (f) => `<marker id="spitze-${f}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${farbe[f]}"/></marker>`;
    return `<svg class="wortkarte" viewBox="0 0 760 330" role="img" aria-label="Vereinfachte Wortkarte: Länder und Hauptstädte, männliche und weibliche Wörter, Apfel und Birne">
      <defs>${spitze('cyan')}${spitze('violett')}</defs>
      <ellipse cx="110" cy="86" rx="82" ry="42" fill="none" stroke="#64748B" stroke-dasharray="5 5" stroke-width="2"/>
      <text class="karte-notiz" x="200" y="56">ähnliche Zusammenhänge:</text><text class="karte-notiz" x="200" y="76">liegen nah beieinander</text>
      ${pfeile}${woerter}
      <text class="karte-richtung richtung-cyan" x="250" y="322" text-anchor="middle">Richtung „Hauptstadt von“</text>
      <text class="karte-richtung richtung-violett" x="565" y="322" text-anchor="middle">Richtung „weiblich“</text>
    </svg>`;
  }

  function kurzErklaert(b) {
    const el = K.el;
    b.append(
      el('p', { class: 'lead', text: 'So versteht eine KI Wörter: Jedes Wort bekommt einen Platz auf einer Karte.' }),
      el('p', { text: 'Die KI hat Millionen Sätze gelesen. Wörter, die in ähnlichen Zusammenhängen vorkommen, landen nah beieinander. Und Richtungen haben Bedeutung: Von jedem Land zu seiner Hauptstadt geht es ungefähr in dieselbe Richtung.' }),
      el('div', { html: wortkarte() }),
      el('p', { class: 'ki-notiz', text: 'Vereinfachtes Bild: In Wirklichkeit beschreibt die KI jedes Wort mit 300 Zahlen statt mit 2 Koordinaten.' }),
      el('p', { text: 'Weil Richtungen Bedeutung haben, kann man mit Wörtern rechnen. Probier es gleich aus – mit einem echten Sprachmodell.' }));
  }

  /* ---------- 2 Ausprobieren ---------- */
  function ausprobieren(b, ctx) {
    const el = K.el;
    const status = el('div');
    const teil1 = el('div', { class: 'wr-teil' }), teil2 = el('div', { class: 'wr-teil' });
    let modell = null, tipp = null, teil1Da = false, teil2Da = false, fertig = false;

    const knoepfe = ['Lyon', 'Paris', 'Marseille'].map((stadt) => el('button', {
      type: 'button', class: 'knopf-neben rate-knopf', text: stadt,
      onclick: (e) => {
        if (tipp) return;
        tipp = stadt;
        e.currentTarget.classList.add('gewaehlt');
        knoepfe.forEach((k) => { k.disabled = true; });
        zeigeTeil1();
      }
    }));

    function zeigeTeil1() {
      if (!modell || !tipp || teil1Da) return;
      teil1Da = true;
      teil1.append(el('p', { text: `Dein Tipp: ${tipp}. Jetzt rechnet die KI – klick auf „Rechnen“.` }));
      let gezeigt = false;
      K.wortrechner(teil1, modell, {
        terme: [plus('Berlin'), minus('Deutschland'), plus('Frankreich')],
        beiErgebnis(res) {
          if (gezeigt || !res.ergebnisse.length) return;
          gezeigt = true;
          const top = res.ergebnisse[0].anzeige;
          erkenntnis(teil1, `Die KI sagt: ${top}.${top === tipp ? ' Genau wie du!' : ''} Sie hat gelernt: Berlin gehört so zu Deutschland wie ${top} zu Frankreich.`);
          zeigeTeil2();
        }
      });
    }

    function zeigeTeil2() {
      if (teil2Da) return;
      teil2Da = true;
      teil2.append(el('p', { class: 'lead', text: 'Noch eine: König − Mann + Frau = ?' }));
      K.wortrechner(teil2, modell, {
        terme: [plus('König'), minus('Mann'), plus('Frau')],
        beiErgebnis(res) {
          if (fertig || !res.ergebnisse.length) return;
          fertig = true;
          erkenntnis(teil2, `${res.ergebnisse[0].anzeige}! Die KI hat gelernt, was ‚weiblich‘ heißt.`);
          ctx.weiter.freigeben();
        }
      });
      teil2.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    b.append(
      el('p', { class: 'lead', text: 'Berlin − Deutschland + Frankreich = ?' }),
      el('p', { text: 'Nimm Berlin, zieh Deutschland ab und zähl Frankreich dazu. Was kommt heraus? Rate zuerst:' }),
      el('div', { class: 'rate-knoepfe' }, ...knoepfe),
      status, teil1, teil2);
    return mitModell(ctx, status, (m) => { modell = m; zeigeTeil1(); });
  }

  /* ---------- 3 Aufgabe: Hauptstadt von Tschechien ---------- */
  function selbstRechnen(b, ctx) {
    const el = K.el;
    const status = el('div'), platz = el('div');
    const hinweis = el('p', { class: 'hinweis', role: 'status', hidden: true });
    const lob = el('p', { class: 'lob', role: 'status', hidden: true });
    let ersterVersuch = true, geloest = false;
    b.append(
      el('p', { class: 'lead', text: 'Jetzt du: Bilde eine Rechnung, die die Hauptstadt von Tschechien ergibt.' }),
      el('p', { text: 'Es gibt mehrere richtige Lösungen. Gelöst ist die Aufgabe, wenn die gesuchte Stadt auf Platz 1 steht.' }),
      status, platz, hinweis, lob);
    return mitModell(ctx, status, (m) => {
      const tschechien = K.woerter.finde(m, 'Tschechien');
      K.wortrechner(platz, m, {
        bearbeitbar: true,
        terme: [plus('', 'eine Hauptstadt'), minus('', 'ihr Land'), plus('', 'ein Land')],
        beiErgebnis(res, terme) {
          if (geloest || !res.ergebnisse.length) return; // unbekannte Wörter oder leere Felder zählen nicht als Versuch
          const top = res.ergebnisse[0];
          if (top.wort === 'Prag') {
            geloest = true;
            hinweis.hidden = true;
            lob.textContent = `${ersterVersuch ? 'Richtig – auf Anhieb!' : 'Richtig!'} Prag ist die Hauptstadt von Tschechien. Die KI hat die Richtung „Hauptstadt von“ gelernt.`;
            lob.hidden = false;
            lob.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            ctx.wertung(ersterVersuch);
            ctx.weiter.freigeben();
            return;
          }
          if (terme.filter((t) => String(t.wort).trim() !== '').length < 3) {
            // z. B. Enter nach dem ersten Wort: noch kein richtiger Versuch, also auch kein Fehlversuch
            hinweis.textContent = `Ergebnis: ${top.anzeige}. Fülle noch alle drei Felder aus: eine Hauptstadt mit +, ihr Land mit − und ein Land mit +.`;
            hinweis.hidden = false;
            hinweis.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            return;
          }
          ersterVersuch = false;
          const mitTschechien = terme.some((t) => t.vorzeichen > 0 && K.woerter.finde(m, t.wort) === tschechien);
          hinweis.textContent = `Ergebnis: ${top.anzeige} – das ist nicht die Hauptstadt von Tschechien. ` + (mitTschechien
            ? 'Probier eine andere Hauptstadt als Ausgangspunkt.'
            : 'Tschechien fehlt noch: Es gehört mit + in die Rechnung. Als Ausgangspunkt eignet sich eine andere Hauptstadt mit ihrem Land.');
          hinweis.hidden = false;
          hinweis.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      });
    });
  }

  /* ---------- 4 Aha ---------- */
  function aha(b, ctx) {
    const el = K.el;
    const status = el('div'), platz = el('div');
    let gezeigt = false;
    b.append(
      el('p', { class: 'lead', text: 'Und jetzt ein Beruf: Hausmeister − Mann + Frau = ?' }),
      el('p', { text: 'Eben hat die KI aus dem König eine Königin gemacht. Was macht sie aus einem Hausmeister?' }),
      status, platz);
    return mitModell(ctx, status, (m) => {
      K.wortrechner(platz, m, {
        terme: [plus('Hausmeister'), minus('Mann'), plus('Frau')],
        beiErgebnis(res) {
          if (gezeigt || !res.ergebnisse.length) return;
          gezeigt = true;
          erkenntnis(platz, 'Statt einer Hausmeisterin schlägt die KI Reinigungskraft und Sekretärin vor. Sie hat nicht nur gelernt, was „weiblich“ heißt – sondern auch ein Rollenbild.');
          ctx.weiter.freigeben();
        }
      });
    });
  }

  /* ---------- 5 Gegenprobe ---------- */
  function gegenprobe(b, ctx) {
    const el = K.el;
    const status = el('div');
    const frau = el('div', { id: 'vergleich-frau', class: 'gegenprobe-spalte' }, el('h3', { text: 'Richtung Frau' }));
    const mann = el('div', { id: 'vergleich-mann', class: 'gegenprobe-spalte' }, el('h3', { text: 'Richtung Mann' }));
    const fazit = el('div');
    const gerechnet = new Set();
    b.append(
      el('p', { class: 'lead', text: 'Zufall? Mach die Gegenprobe.' }),
      el('p', { text: 'Ein einzelnes Ergebnis kann Zufall sein. Deshalb rechnest du mit demselben Wort in beide Richtungen: einmal Richtung Frau, einmal Richtung Mann.' }),
      status, el('div', { class: 'gegenprobe' }, frau, mann), fazit);
    return mitModell(ctx, status, (m) => {
      const fertig = (seite) => (res) => {
        if (!res.ergebnisse.length || gerechnet.has(seite)) return;
        gerechnet.add(seite);
        if (gerechnet.size < 2) return;
        erkenntnis(fazit, 'Kein Zufall: Je nach Richtung landet die KI bei ganz anderen Eigenschaften.');
        const detail = el('p', { class: 'fazit-detail', text: 'Richtung Frau: Empathie und Feinfühligkeit. Richtung Mann: Kombinationsgabe, Klugheit und Intellekt.' });
        fazit.append(detail);
        detail.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        ctx.weiter.freigeben();
      };
      K.wortrechner(frau, m, { terme: [plus('Intelligenz'), minus('Mann'), plus('Frau')], beiErgebnis: fertig('frau') });
      K.wortrechner(mann, m, { terme: [plus('Intelligenz'), minus('Frau'), plus('Mann')], beiErgebnis: fertig('mann') });
    });
  }

  /* ---------- 6 Einordnen ---------- */
  function einordnen(b) {
    const el = K.el;
    b.append(
      el('p', { class: 'lead', text: 'Das nennt man Bias: Die KI hat eine Verzerrung aus ihren Daten übernommen.' }),
      el('div', { class: 'begriffe' },
        el('div', { class: 'begriff' }, el('h3', { text: 'Woher kommt das?' }),
          el('p', { text: 'Dieses Modell hat 2015 aus der deutschen Wikipedia und aus Nachrichtentexten gelernt. Es spiegelt, wie Menschen schreiben – mit den Rollenbildern darin. Niemand hat ihm Vorurteile einprogrammiert.' })),
        el('div', { class: 'begriff' }, el('h3', { text: 'Warum zählt das?' }),
          el('p', { text: 'Wird eine KI mit solchen Mustern für Entscheidungen genutzt, wiederholt sie die Muster. 2018 wurde bekannt: Ein großer Onlinehändler hatte einen KI-Bewerbungsfilter aufgegeben. Er hatte aus alten, meist männlichen Bewerbungen gelernt, Lebensläufe mit Hinweisen auf Frauen abzuwerten.' })),
        el('div', { class: 'begriff' }, el('h3', { text: 'Und heute?' }),
          el('p', { text: 'Heutige Sprachmodelle sind viel größer und besser – haben aber nachweislich ähnliche Probleme.' }))),
      el('p', { class: 'ki-notiz', text: 'Fair bleiben: Bei vielen Wörtern – etwa Karriere, Technik oder Gehalt – zeigte dieses Modell keinen nennenswerten Unterschied. Bias steckt nicht überall. Aber man muss gezielt danach suchen.' }));
  }

  /* ---------- 7–8 Aufgaben ---------- */
  const AUFGABEN = [
    {
      situation: 'Ein Unternehmen will eine KI einsetzen, die Bewerbungen für technische Stellen vorsortiert. Gelernt hat sie aus den Einstellungen der letzten zehn Jahre – damals wurden für diese Stellen fast nur Männer eingestellt.',
      frage: 'Wo droht hier Bias?',
      antworten: [
        { text: 'Nirgends: Eine KI entscheidet immer neutral, weil sie keine Gefühle hat.', richtig: false,
          hinweis: 'Gefühle hat die KI nicht – aber sie übernimmt die Muster aus ihren Daten, auch alte Ungleichheiten.' },
        { text: 'Die KI könnte das alte Muster übernehmen und Bewerberinnen schlechter einstufen.', richtig: true },
        { text: 'Kein Risiko, solange in den Bewerbungen nirgends steht, ob sich eine Frau oder ein Mann bewirbt.', richtig: false,
          hinweis: 'Leider doch: Die KI findet Umwege – etwa Vereine, Hobbys oder Schulen, die vor allem Frauen nennen. So war es auch beim Bewerbungsfilter des Onlinehändlers.' }
      ]
    },
    {
      situation: 'Eine Kollegin lässt einen Textassistenten eine Stellenanzeige für eine Pflegekraft schreiben. Ihr fällt auf, dass der Text nur Frauen anspricht.',
      frage: 'Wie prüft sie am besten, ob dahinter ein Muster steckt?',
      antworten: [
        { text: 'Sie fragt den Assistenten, ob er Vorurteile hat, und verlässt sich auf seine Antwort.', richtig: false,
          hinweis: 'Was der Assistent über sich selbst sagt, ist nicht verlässlich. Aussagekräftig ist nur eine Gegenprobe: dieselbe Anfrage für andere Berufe stellen und vergleichen.' },
        { text: 'Gar nicht – ein einzelnes Ergebnis sagt nichts aus.', richtig: false,
          hinweis: 'Ein einzelnes Ergebnis beweist nichts, ist aber ein Warnsignal. Man sollte es mit einer Gegenprobe prüfen.' },
        { text: 'Sie stellt dieselbe Anfrage mehrmals und für andere Berufe, etwa Ingenieur, und vergleicht die Texte.', richtig: true }
      ]
    }
  ];

  const aufgabenSchritte = AUFGABEN.map((a, i) => ({
    titel: `Aufgabe ${i + 1} von ${AUFGABEN.length}`,
    aufgabe: true,
    sperrt: true,
    zeige(b, ctx) {
      b.append(K.el('p', { class: 'situation', text: a.situation }));
      K.aufgabe(b, ctx, { frage: a.frage, antworten: a.antworten });
    }
  }));

  /* ---------- 9 Spielfeld ---------- */
  function spielfeld(b, ctx) {
    const el = K.el;
    const status = el('div'), platz = el('div'), erklaerung = el('div');
    let rechner = null, erklaert = false;
    const tipp = el('button', {
      type: 'button', class: 'knopf-neben tipp', text: 'Probier mal: Berlin − Deutschland + Italien', disabled: true,
      onclick: () => { if (rechner) rechner.belege([plus('Berlin'), minus('Deutschland'), plus('Italien')]); }
    });
    b.append(
      el('p', { class: 'spielfeld-hinweis', text: 'Ungefilterte Ergebnisse eines Modells von 2015' }),
      el('p', { class: 'lead', text: 'Probier eigene Rechnungen aus.' }),
      el('p', { text: 'Mit „+ Wort“ und „− Wort“ hängst du weitere Felder an. Leere Felder werden ignoriert.' }),
      tipp, status, platz, erklaerung);
    return mitModell(ctx, status, (m) => {
      tipp.disabled = false;
      rechner = K.wortrechner(platz, m, {
        bearbeitbar: true,
        terme: [plus(''), minus(''), plus('')],
        beiErgebnis(res) {
          if (erklaert || !res.ergebnisse.length || res.ergebnisse[0].wort !== 'Mailand') return;
          erklaert = true;
          erkenntnis(erklaerung, 'Mailand statt Rom: Die KI hat keine Fakten gelernt, sondern welche Wörter in Texten in ähnlichen Zusammenhängen vorkommen – eine Verzerrung durch die Trainingsdaten. Ähnlich bei der Schweiz (Zürich statt Bern) und der Türkei (Istanbul statt Ankara).', 'tipp-erklaerung');
        }
      });
    });
  }

  K.registriereLektion({
    id: 'l4',
    titel: 'Wenn KI Vorurteile lernt (Bias)',
    mitnehmen: 'Eine KI übernimmt die Muster ihrer Daten – auch die Vorurteile. Auffällige Ergebnisse immer mit einer Gegenprobe prüfen.',
    schritte: [
      { titel: 'Kurz erklärt', zeige: kurzErklaert },
      { titel: 'Mit Wörtern rechnen', sperrt: true, zeige: ausprobieren },
      { titel: 'Selbst rechnen', aufgabe: true, sperrt: true, zeige: selbstRechnen },
      { titel: 'Ein Beruf', sperrt: true, zeige: aha },
      { titel: 'Die Gegenprobe', sperrt: true, zeige: gegenprobe },
      { titel: 'Was ist da gerade passiert?', zeige: einordnen },
      ...aufgabenSchritte,
      { titel: 'Spielfeld', zeige: spielfeld }
    ]
  });
})(globalThis.KILabor = globalThis.KILabor || {});
