/* KI-Labor – SVG-Zeichner für Aliens.
   Planet A (Lektion 1 und 3): Augen, Finger an zwei Händen, Farbe, Muster, optional leuchtende Antenne.
   Planet B (Lektion 2): Körperform und Beine.
   Ausgabe ist SVG-Markup ohne Namensraum-Angabe (wird per innerHTML eingefügt). */
(function (K) {
  'use strict';

  const FARBEN_A = { gruen: '#4ADE80', violett: '#C084FC', orange: '#FB923C' };
  const ANTENNE = { rot: '#F87171', blau: '#60A5FA', gelb: '#FACC15' };
  const AUGE_WEISS = '#F8FAFC';
  const PUPILLE = '#0B1020';
  const KONTUR = '#0B1020';

  const r1 = (v) => Math.round(v * 10) / 10;

  /** Mischt eine Hex-Farbe mit Schwarz (anteil 0..1). */
  function dunkler(hex, anteil) {
    const h = hex.replace('#', '');
    const kanal = (i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - anteil));
    return '#' + [0, 2, 4].map((i) => kanal(i).toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function wurzel(groesse, daten, inhalt) {
    const attr = Object.entries(daten).map(([k, v]) => ` data-${k}="${v}"`).join('');
    return `<svg class="alien" viewBox="0 0 120 120" width="${groesse}" height="${groesse}" aria-hidden="true"${attr}>${inhalt}</svg>`;
  }

  /* ---------- Planet A ---------- */

  // Körper: Ellipse
  const KA = { cx: 60, cy: 68, rx: 31, ry: 35 };
  const halbbreite = (y) => KA.rx * Math.sqrt(Math.max(0, 1 - ((y - KA.cy) / KA.ry) ** 2));

  function augenA(anzahl) {
    const xs = { 1: [60], 2: [47, 73], 3: [41, 60, 79] }[anzahl];
    const r = anzahl === 3 ? 8 : 9;
    return xs.map((x) =>
      `<circle class="auge" cx="${x}" cy="52" r="${r}" fill="${AUGE_WEISS}" stroke="${KONTUR}" stroke-width="2"/>` +
      `<circle cx="${x}" cy="53.5" r="${r * 0.45}" fill="${PUPILLE}"/>`).join('');
  }

  function handA(hx, hy, richtung, finger, farbe) {
    // Finger als deutlich getrennte Striche mit runden Kuppen, fächerförmig um die Handrichtung
    const ABSTAND = 40, LAENGE = 15;
    let s = '';
    for (let j = 0; j < finger; j++) {
      const w = (richtung + (j - (finger - 1) / 2) * ABSTAND) * Math.PI / 180;
      const x2 = r1(hx + Math.cos(w) * LAENGE), y2 = r1(hy + Math.sin(w) * LAENGE);
      s += `<line class="finger" x1="${hx}" y1="${hy}" x2="${x2}" y2="${y2}" stroke="${farbe}" stroke-width="3.4" stroke-linecap="round"/>`;
      s += `<circle class="fingerkuppe" cx="${x2}" cy="${y2}" r="2.5" fill="${farbe}"/>`;
    }
    return s + `<circle cx="${hx}" cy="${hy}" r="4.5" fill="${farbe}" stroke="${KONTUR}" stroke-width="1.5"/>`;
  }

  function musterA(muster, farbe) {
    const ton = dunkler(farbe, 0.42);
    if (muster === 'punkte') {
      const punkte = [[45, 82], [60, 88], [75, 82], [51, 96], [69, 96]];
      return `<g class="muster-punkte" fill="${ton}">` +
        punkte.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2"/>`).join('') + '</g>';
    }
    if (muster === 'streifen') {
      return `<g class="muster-streifen" stroke="${ton}" stroke-width="5" stroke-linecap="round">` +
        [79, 88, 97].map((y) => {
          const hb = halbbreite(y) - 5;
          return `<line x1="${r1(KA.cx - hb)}" y1="${y}" x2="${r1(KA.cx + hb)}" y2="${y}"/>`;
        }).join('') + '</g>';
    }
    return '';
  }

  /**
   * Alien von Planet A.
   * m = { augen: 1|2|3, finger: 2|3|4, farbe: 'gruen'|'violett'|'orange', muster: 'punkte'|'streifen'|'keins', antenne?: 'rot'|'blau'|'gelb' }
   */
  function svgA(m, groesse = 120) {
    const farbe = FARBEN_A[m.farbe];
    const kontur = dunkler(farbe, 0.55);
    let s = '';
    if (m.antenne) {
      const leuchte = ANTENNE[m.antenne];
      s += `<g class="antenne">` +
        `<line x1="60" y1="35" x2="60" y2="16" stroke="${kontur}" stroke-width="3.5" stroke-linecap="round"/>` +
        `<circle cx="60" cy="12" r="11" fill="${leuchte}" opacity="0.3"/>` +
        `<circle cx="60" cy="12" r="7" fill="${leuchte}" stroke="${KONTUR}" stroke-width="1.5"/></g>`;
    }
    // Arme
    s += `<line x1="33" y1="76" x2="20" y2="59" stroke="${farbe}" stroke-width="6" stroke-linecap="round"/>`;
    s += `<line x1="87" y1="76" x2="100" y2="59" stroke="${farbe}" stroke-width="6" stroke-linecap="round"/>`;
    // Füße
    s += `<ellipse cx="47" cy="103" rx="9" ry="5" fill="${kontur}"/><ellipse cx="73" cy="103" rx="9" ry="5" fill="${kontur}"/>`;
    // Körper
    s += `<ellipse cx="${KA.cx}" cy="${KA.cy}" rx="${KA.rx}" ry="${KA.ry}" fill="${farbe}" stroke="${kontur}" stroke-width="2.5"/>`;
    s += musterA(m.muster, farbe);
    s += augenA(m.augen);
    s += mundA(m.stimmung, m.augen);
    // Hände mit Fingern
    s += handA(20, 57, -125, m.finger, farbe);
    s += handA(100, 57, -55, m.finger, farbe);
    const daten = { augen: m.augen, finger: m.finger, farbe: m.farbe, muster: m.muster };
    if (m.antenne) daten.antenne = m.antenne;
    if (m.stimmung) daten.stimmung = m.stimmung;
    return wurzel(groesse, daten, s);
  }

  /** Mund (und bei „beleidigt“ Brauen) je nach Stimmung; ohne Stimmung ein neutrales Lächeln. */
  function mundA(stimmung, augen) {
    const linie = `fill="none" stroke="${KONTUR}" stroke-width="2.5" stroke-linecap="round"`;
    if (stimmung === 'begeistert') {
      return `<path class="mund-begeistert" d="M48 64 Q60 84 72 64 Z" fill="${KONTUR}" stroke="${KONTUR}" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M54 73 Q60 79 66 73" fill="#F472B6"/>`;
    }
    if (stimmung === 'freundlich') return `<path class="mund-freundlich" d="M50 67 Q60 76 70 67" ${linie}/>`;
    if (stimmung === 'beleidigt') {
      const xs = { 1: [60], 2: [47, 73], 3: [41, 60, 79] }[augen];
      const brauen = xs.map((x) => {
        const links = x < 60 || (x === 60 && augen === 1);
        return links && x !== 60
          ? `<line x1="${x - 9}" y1="38" x2="${x + 6}" y2="43" ${linie}/>`
          : x === 60
            ? `<line x1="${x - 8}" y1="40" x2="${x + 8}" y2="40" ${linie}/>`
            : `<line x1="${x + 9}" y1="38" x2="${x - 6}" y2="43" ${linie}/>`;
      }).join('');
      return `<path class="mund-beleidigt" d="M51 74 Q60 65 69 74" ${linie}/>` + brauen;
    }
    return `<path d="M52 68 Q60 74 68 68" ${linie}/>`;
  }

  /* ---------- Planet B ---------- */

  const FORMEN_B = {
    // Körper, Unterkante (für Beinansatz), Augenhöhe und Visierbreite
    rund: {
      koerper: (f, k) => `<circle cx="60" cy="52" r="33" fill="${f}" stroke="${k}" stroke-width="2.5"/>`,
      unten: (x) => 52 + Math.sqrt(Math.max(0, 33 ** 2 - (x - 60) ** 2)) - 3,
      oben: 30, augeY: 46, visier: 34, ansatz: 36
    },
    eckig: {
      koerper: (f, k) => `<rect x="25" y="20" width="70" height="64" rx="7" fill="${f}" stroke="${k}" stroke-width="2.5"/>` +
        `<circle cx="32" cy="27" r="2" fill="${k}"/><circle cx="88" cy="27" r="2" fill="${k}"/>` +
        `<circle cx="32" cy="77" r="2" fill="${k}"/><circle cx="88" cy="77" r="2" fill="${k}"/>`,
      unten: () => 82,
      oben: 34, augeY: 44, visier: 40, ansatz: 52
    },
    lang: {
      koerper: (f, k) => `<rect x="42" y="8" width="36" height="84" rx="18" fill="${f}" stroke="${k}" stroke-width="2.5"/>`,
      unten: (x) => 74 + Math.sqrt(Math.max(0, 18 ** 2 - (x - 60) ** 2)) - 3,
      oben: 20, augeY: 32, visier: 26, ansatz: 22
    }
  };

  /** Alien von Planet B. m = { form: 'rund'|'eckig'|'lang', beine: 2|4|6, farbe: '#RRGGBB' } */
  function svgB(m, groesse = 120) {
    const f = FORMEN_B[m.form];
    const kontur = dunkler(m.farbe, 0.55);
    const beinFarbe = dunkler(m.farbe, 0.18);
    const n = m.beine;
    const fussSpanne = 18 + 9 * n;
    let beine = '';
    for (let j = 0; j < n; j++) {
      const t = n === 1 ? 0.5 : j / (n - 1);
      const xo = r1(60 - f.ansatz / 2 + t * f.ansatz);
      const yo = r1(f.unten(xo));
      const xu = r1(60 - fussSpanne / 2 + t * fussSpanne);
      beine += `<line class="bein" x1="${xo}" y1="${yo}" x2="${xu}" y2="108" stroke="${beinFarbe}" stroke-width="4.5" stroke-linecap="round"/>`;
      beine += `<circle class="fuss" cx="${xu}" cy="109" r="4" fill="${beinFarbe}"/>`;
    }
    const vb = f.visier;
    let s = beine + f.koerper(m.farbe, kontur);
    s += `<rect x="${60 - vb / 2}" y="${f.augeY - 7}" width="${vb}" height="14" rx="7" fill="#E0F2FE" stroke="${KONTUR}" stroke-width="2"/>`;
    s += `<circle cx="60" cy="${f.augeY}" r="4" fill="${PUPILLE}"/>`;
    s += `<path d="M54 ${f.augeY + 16} Q60 ${f.augeY + 20} 66 ${f.augeY + 16}" fill="none" stroke="${KONTUR}" stroke-width="2.5" stroke-linecap="round"/>`;
    return wurzel(groesse, { form: m.form, beine: n, farbe: m.farbe }, s);
  }

  K.aliens = { FARBEN_A, ANTENNE, svgA, svgB, dunkler };
})(globalThis.KILabor = globalThis.KILabor || {});
