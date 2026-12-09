'use strict';
/* Umlaute: Hin (für das Nachschlagen im Modell) und Rück (für die Anzeige).
   Das Modell schreibt Umlaute als ae/oe/ue und ß als ss. Rückwärts ist das mehrdeutig (Feuer, aktuell, Michael …),
   deshalb gibt es Ausnahmeregeln. ss wird bewusst nicht zu ß. */

const AUSNAHMEN = ['Poet', 'Poesie', 'Koexistenz', 'Koeffizient', 'Goethe', 'Boeing', 'Phoenix', 'Noel', 'Joel',
  'Citroen', 'Oetker', 'Soest', 'Coesfeld', 'Moers', 'zuerst', 'Zuerst'];
const VOKALE = 'aeiouäöüAEIOUÄÖÜ';
const ZIEL = { ae: 'ä', oe: 'ö', ue: 'ü' };

function teil(w) {
  if (AUSNAHMEN.some((a) => w.startsWith(a))) return w;
  return w.replace(/[aouAOU]e/g, (m, i) => {
    const vor = i > 0 ? w[i - 1] : '';
    const rest = w.slice(i);
    const klein = m.toLowerCase();
    if (klein === 'ue') {
      if (vor && (VOKALE.includes(vor) || vor.toLowerCase() === 'q')) return m;  // Feuer, neue, Quelle
      if (/^uell/.test(rest) && /[tdxn]/i.test(vor)) return m;                    // aktuell, individuell, Duell
      if (/^uels?$/.test(rest)) return m;                                         // Samuel, Manuel
    }
    if (klein === 'ae') {
      if (/^aels?$/.test(rest)) return m;                                         // Michael, Israel
      if (i === 0 && w.startsWith('Aero')) return m;                              // Aerobic
    }
    if (klein === 'oe' && /^oes?$/.test(rest)) return m;                          // Oboe, Itzehoe
    const z = ZIEL[klein];
    return m[0] === m[0].toUpperCase() ? z.toUpperCase() : z;
  });
}

/** Anzeigeform eines Modellworts: Umlaute zurück, Unterstriche zu Leerzeichen. */
function zurueck(wort) {
  return wort.split('_').map(teil).join(' ');
}

/** Modellschreibweise einer Eingabe: Umlaute und ß umschreiben, trimmen, innere Leerzeichen zu Unterstrichen. */
function hin(eingabe) {
  return eingabe.trim().replace(/\s+/g, '_')
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
    .replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss');
}

module.exports = { zurueck, hin };
