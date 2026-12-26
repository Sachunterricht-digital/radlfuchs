/* Figuren von oben für das Freie Feld, Fahrtrichtung ist oben. Rad und Fußgänger stehen als Zeichnung im Dokument,
   weil sich Arme und Beine bewegen (.arm, .bein in radlfuchs.css). Den Fuchs auf dem Rad liefert karte.js. */
(function (global) {
  'use strict';
  const KIND_RAD = `<svg viewBox="-20 -24 40 48" aria-hidden="true"><g stroke="#12303f" stroke-linejoin="round" stroke-linecap="round">
    <rect x="-1.8" y="-23" width="3.6" height="13" rx="1.8" fill="#12303f" stroke="none"/><rect x="-1.8" y="8" width="3.6" height="13" rx="1.8" fill="#12303f" stroke="none"/>
    <path d="M0-20.4V-13M0 8V18" stroke="#3f9d5a" stroke-width="1.7"/><path d="M0-13V12" stroke="#2f8a4b" stroke-width="2.6"/>
    <path d="M-1.9 12.5h3.8v5.8h-3.8z" fill="#8a98a2" stroke-width=".7"/><circle cy="20.6" r="1.2" fill="#d6242a" stroke-width=".6"/>
    <g class="bein l"><ellipse cx="-4.6" cy="4.4" rx="2.1" ry="4" fill="#34577c" stroke-width=".9"/></g><g class="bein r"><ellipse cx="4.6" cy="4.4" rx="2.1" ry="4" fill="#34577c" stroke-width=".9"/></g>
    <path d="M-9.4-10.4Q-4-13.4 0-13.2 4-13.4 9.4-10.4" fill="none" stroke="#5d6b75" stroke-width="2"/>
    <path d="M-10.4-9.8-7.8-11.3M10.4-9.8 7.8-11.3" fill="none" stroke-width="3"/><circle cy="-15" r="1.7" fill="#fff6c9" stroke-width=".8"/>
    <g class="arm l"><path d="M0 0-4.4-10.6" stroke-width="4.6"/><path d="M0 0-4.4-10.6" stroke="#f4a51c" stroke-width="2.8"/><circle cx="-4.4" cy="-10.6" r="1.7" fill="#f3c9a5" stroke-width=".8"/></g>
    <g class="arm r"><path d="M0 0 4.4-10.6" stroke-width="4.6"/><path d="M0 0 4.4-10.6" stroke="#f4a51c" stroke-width="2.8"/><circle cx="4.4" cy="-10.6" r="1.7" fill="#f3c9a5" stroke-width=".8"/></g>
    <ellipse cy="3.6" rx="7" ry="6.2" fill="#f4a51c" stroke-width="1.1"/><rect x="-4" y="3.4" width="8" height="7.4" rx="2" fill="#2f7fc1" stroke-width="1"/>
    <path d="M-2.6-6.4Q0-9 2.6-6.4" fill="#f3c9a5" stroke-width=".9"/><ellipse class="helm" cy="-1.2" rx="6" ry="6.8" fill="#3b8fd1" stroke-width="1.2"/>
    <path d="M-2.6-5.2V2M0-6V2.8M2.6-5.2V2" fill="none" stroke-width="1.1"/></g></svg>`;
  const KIND_FUSS = `<svg viewBox="-10 -10 20 20" aria-hidden="true"><g stroke="#12303f" stroke-linejoin="round" stroke-linecap="round" stroke-width=".9">
    <g class="fuss l"><ellipse cx="-2.6" cy="-2.6" rx="1.5" ry="2.7" fill="#fff"/></g><g class="fuss r"><ellipse cx="2.6" cy="-2.6" rx="1.5" ry="2.7" fill="#fff"/></g>
    <g class="hand l"><ellipse cx="-6.2" cy="-1.2" rx="1.5" ry="2.6" fill="#c65b9b"/></g><g class="hand r"><ellipse cx="6.2" cy="-1.2" rx="1.5" ry="2.6" fill="#c65b9b"/></g>
    <ellipse cy="0" rx="6.2" ry="3.5" fill="#d973ad"/><rect x="-3.6" y="1.2" width="7.2" height="5.2" rx="1.6" fill="#f4c20d"/><path d="M-2 4.2h4" stroke-width=".7"/>
    <path d="M-1.6-3.4Q0-5 1.6-3.4" fill="#f3c9a5"/><circle cy="-.4" r="3.7" fill="#7b4a2a"/><path d="M0-4V2.6" stroke="#5a3218" stroke-width=".7" fill="none"/></g></svg>`;
  // Breite und Höhe in Karteneinheiten, mit Rand der Zeichnung
  const BILD = { auto: ['oben-auto.svg', 19, 30], transporter: ['oben-transporter.svg', 19, 32], lkw: ['oben-lkw.svg', 22, 47] };
  const ZEICHNUNG = { fuchs: () => global.RadlKarte.FUCHS_OBEN, rad: () => KIND_RAD, fuss: () => KIND_FUSS };
  global.RadlFiguren = { BILD, ZEICHNUNG };
})(window);
