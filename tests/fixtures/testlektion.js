/* Test-Lektion für den Lektionsrahmen (nur für E2E-Tests, nicht Teil der Auslieferung). */
(function (K) {
  'use strict';
  K.registriereLektion({
    id: 'test',
    titel: 'Testlektion',
    mitnehmen: 'Merksatz',
    schritte: [
      {
        titel: 'Eins',
        zeige(b, ctx) {
          ctx.zustand.besuche = (ctx.zustand.besuche || 0) + 1;
          b.append(K.el('p', { id: 'besuche', text: String(ctx.zustand.besuche) }),
            K.el('p', { id: 'rng', text: String(ctx.rng()) }));
        }
      },
      { titel: 'Rolle', rolle: true, zeige(b) { b.append(K.el('p', { text: 'Rollenspiel' })); } },
      {
        titel: 'Sperre', sperrt: true,
        zeige(b, ctx) { b.append(K.el('button', { id: 'frei', type: 'button', text: 'Frei', onclick: () => ctx.weiter.freigeben() })); }
      },
      {
        titel: 'Frage', aufgabe: true, sperrt: true,
        zeige(b, ctx) {
          K.aufgabe(b, ctx, { frage: 'Test?', antworten: [
            { text: 'A', richtig: false, hinweis: 'Nein, weil A falsch ist.' },
            { text: 'B', richtig: true }] });
        }
      },
      {
        titel: 'Timer',
        zeige() {
          const t = setInterval(() => { window.__ticks = (window.__ticks || 0) + 1; }, 10);
          return () => clearInterval(t);
        }
      }
    ]
  });
})(globalThis.KILabor);
