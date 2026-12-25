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
  RadlSzenenseite({ k, tut });
})();
