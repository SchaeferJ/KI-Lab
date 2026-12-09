/* KI-Labor – Aufgaben-Baustein: Auswahl mit Begründung, Hinweis bei falscher Antwort, neuer Versuch. */
(function (K) {
  'use strict';

  /**
   * Zeigt eine Auswahlaufgabe im Bereich.
   * def = { frage, antworten: [{ text, richtig, hinweis? }] } – jeder Antworttext enthält seine Begründung.
   * Falsch: Hinweis zeigen, Knopf deaktivieren. Richtig: ctx.wertung(ersterVersuch) + ctx.weiter.freigeben().
   */
  K.aufgabe = function (bereich, ctx, def) {
    const el = K.el;
    let ersterVersuch = true;
    let geloest = false;
    const hinweis = el('p', { class: 'hinweis', role: 'status', hidden: true });
    const lob = el('p', { class: 'lob', role: 'status', hidden: true });
    const knoepfe = def.antworten.map((a) => {
      const knopf = el('button', { type: 'button', class: 'antwort', 'data-richtig': a.richtig ? 'ja' : 'nein', text: a.text });
      knopf.addEventListener('click', () => {
        if (geloest || knopf.disabled) return;
        if (a.richtig) {
          geloest = true;
          knopf.classList.add('richtig');
          knoepfe.forEach((k) => { k.disabled = true; });
          hinweis.hidden = true;
          lob.textContent = ersterVersuch ? 'Richtig – auf Anhieb!' : 'Richtig!';
          lob.hidden = false;
          ctx.wertung(ersterVersuch);
          ctx.weiter.freigeben();
        } else {
          ersterVersuch = false;
          knopf.classList.add('falsch');
          knopf.disabled = true;
          hinweis.textContent = a.hinweis || 'Das stimmt leider nicht. Versuch es noch einmal.';
          hinweis.hidden = false;
        }
      });
      return knopf;
    });
    bereich.append(el('div', { class: 'aufgabe' },
      el('p', { class: 'aufgabe-frage', text: def.frage }),
      el('div', { class: 'antworten' }, ...knoepfe),
      hinweis, lob));
  };
})(globalThis.KILabor = globalThis.KILabor || {});
