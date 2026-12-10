/* KI-Labor – Wortrechner: Wortfelder mit + und −, Knopf „Rechnen“, die ähnlichsten Wörter als Balken. */
(function (K) {
  'use strict';

  const MAX_TERME = 6;

  /**
   * K.wortrechner(bereich, modell, { terme, bearbeitbar, k = 5, beiErgebnis })
   * terme: [{ vorzeichen: 1|-1, wort, platzhalter? }]. Nicht bearbeitbar: Felder schreibgeschützt (vorbelegt).
   * beiErgebnis(res, terme): nach jedem Rechnen mit dem Ergebnis von K.woerter.rechne.
   * Rückgabe: { rechnen(), belege(terme) }.
   */
  K.wortrechner = function (bereich, modell, opt) {
    const el = K.el;
    const { bearbeitbar = false, k = 5, beiErgebnis } = opt;
    let felder = [];

    const zeile = el('div', { class: 'wr-rechnung' });
    const knopf = el('button', { type: 'button', class: 'knopf-haupt rechnen', text: 'Rechnen' });
    const liste = el('ol', { class: 'wr-liste' });
    const meldung = el('div', { class: 'wr-meldung', role: 'status' });
    const ausgabe = el('div', { class: 'wr-ausgabe', hidden: true },
      el('p', { class: 'wr-legende', text: 'Diese Wörter passen am besten – je länger der Balken, desto besser:' }), liste);

    function feld(t) {
      const eingabe = el('input', {
        type: 'text', class: 'wortfeld', autocomplete: 'off', spellcheck: 'false',
        'aria-label': t.vorzeichen < 0 ? 'Wort abziehen' : 'Wort dazuzählen',
        placeholder: t.platzhalter || (bearbeitbar ? 'Wort' : null), readonly: !bearbeitbar,
        size: bearbeitbar ? null : Math.max(4, (t.wort || '').length + 1)
      });
      eingabe.value = t.wort || '';
      eingabe.addEventListener('keydown', (e) => { if (e.key === 'Enter') rechnen(); });
      return { vorzeichen: t.vorzeichen < 0 ? -1 : 1, eingabe };
    }

    function zeichne() {
      zeile.innerHTML = '';
      felder.forEach((f, i) => {
        if (i > 0 || f.vorzeichen < 0) {
          zeile.append(el('span', { class: 'wr-zeichen', 'aria-hidden': 'true', text: f.vorzeichen < 0 ? '−' : '+' }));
        }
        zeile.append(f.eingabe);
      });
      if (bearbeitbar) {
        const voll = felder.length >= MAX_TERME;
        zeile.append(
          el('button', { type: 'button', class: 'knopf-neben wr-dazu', text: '+ Wort', disabled: voll, onclick: () => anhaengen(1) }),
          el('button', { type: 'button', class: 'knopf-neben wr-dazu', text: '− Wort', disabled: voll, onclick: () => anhaengen(-1) }));
      }
    }

    function anhaengen(vorzeichen) {
      if (felder.length >= MAX_TERME) return;
      const f = feld({ vorzeichen, wort: '' });
      felder.push(f);
      zeichne();
      f.eingabe.focus();
    }

    function belege(terme) {
      felder = terme.map(feld);
      zeichne();
    }

    function rechnen() {
      const terme = felder.map((f) => ({ vorzeichen: f.vorzeichen, wort: f.eingabe.value }));
      const res = K.woerter.rechne(modell, terme, k);
      meldung.innerHTML = '';
      liste.innerHTML = '';
      if (res.unbekannt.length) {
        for (const w of res.unbekannt) meldung.append(el('p', { class: 'unbekannt', text: `Dieses Wort ist nicht im Wortschatz der KI: ${w.trim()} – vielleicht ein Tippfehler oder ein sehr seltenes Wort.` }));
      } else if (!res.ergebnisse.length) {
        meldung.append(el('p', { class: 'wr-leer', text: 'Gib zuerst mindestens ein Wort ein.' }));
      }
      ausgabe.hidden = !res.ergebnisse.length;
      for (const e of res.ergebnisse) {
        const breite = Math.round(Math.max(0, Math.min(1, e.aehnlichkeit)) * 100);
        liste.append(el('li', { class: 'wr-zeile' },
          el('span', { class: 'ergebnis', text: e.anzeige }),
          el('span', { class: 'wr-balken', 'aria-hidden': 'true' }, el('span', { style: `width: ${breite}%` }))));
      }
      if (beiErgebnis) beiErgebnis(res, terme);
    }

    knopf.addEventListener('click', rechnen);
    belege(opt.terme || []);
    bereich.append(el('div', { class: 'wortrechner' },
      el('div', { class: 'wr-eingabe' }, zeile, el('div', { class: 'wr-knoepfe' }, knopf), meldung),
      ausgabe));
    return { rechnen, belege };
  };
})(globalThis.KILabor = globalThis.KILabor || {});
