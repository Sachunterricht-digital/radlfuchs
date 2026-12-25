/* Seite „Ampelkreuzung“, Regeln in kreuzung.js */
(function () {
  'use strict';
  const k = new RadlKreuzung.Kreuzung();
  function tut(wer) {
    const u = k[wer], farbe = k.ampel[wer]; if (!u) return 'kommt gleich';
    if (u.s + u.typ.laenge / 2 > u.tor.s + 8) return u.s > u.tor.ende ? 'fährt weiter' : 'fährt über die Kreuzung';
    if (u.v === 0) return farbe === 'rotgelb' ? 'macht sich bereit' : farbe === 'gruen' ? 'wartet, bis frei ist' : 'wartet';
    return farbe === 'gruen' ? 'fährt' : u.v < u.typ.v * 0.9 && !u.durch.has(u.tor) ? 'hält an' : 'kommt';
  }
  // Pfeil beim Losfahren bei Grün, oder kurz vor der Kreuzung, wenn schon Grün ist
  function pfeil(wer, u) {
    const d = u.tor.s - u.s - u.typ.laenge / 2;
    return u.durch.has(u.tor) || k.ampel[wer] === 'gruen' && u.v > 1 && d < Math.max(20, u.v * 1.2);
  }
  RadlSzenenseite({ k, tut, pfeil });
})();
