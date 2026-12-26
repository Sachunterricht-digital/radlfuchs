/* Richtungspfeile: zeigen rund zwei Sekunden lang, wohin Fuchs oder Auto fährt. Sie folgen dem Weg des
   Fahrzeugs, biegen beim Abbiegen also mit. Wer Vorfahrt hat, sagen sie nicht. Gezeichnet wird in szene.js.
   gilt(wer, u): true, sobald der Pfeil für dieses Fahrzeug erscheinen darf */
window.RadlPfeile = function (k, gilt) {
  'use strict';
  const DAUER = 2.3, WEICH = 0.3, ABSTAND = 5, SPITZE = 2, KURZ = 14, TEILE = 24, { punktBei } = window.RadlVerkehr;
  const ende = u => (u.tor.s + u.tor.ende) / 2 + SPITZE; // endet in der Mitte der Kreuzung, so überdecken sich zwei Pfeile nicht
  return {
    schritt(dt) {
      for (const wer of ['fuchs', 'auto']) {
        const u = k[wer]; if (!u) continue;
        const p = u.pfeil, darf = gilt(wer, u);
        if (!p) { if (darf) u.pfeil = { t: 0 }; continue; }
        if (!darf && p.t < DAUER - WEICH) p.t = Math.max(DAUER - WEICH, DAUER - p.t); // doch noch angehalten: ausblenden
        p.t += dt; if (p.t > DAUER && !darf) u.pfeil = null;
      }
    },
    // Deckkraft und Punkte auf der Straße, oder null
    stand(wer) {
      const u = k[wer], p = u && u.pfeil; if (!p || p.t >= DAUER) return null;
      const a = u.s + u.typ.laenge / 2 + ABSTAND, b = ende(u), lang = b - a; if (lang < KURZ) return null;
      const deckung = Math.min(1, p.t / WEICH, (DAUER - p.t) / WEICH, (lang - KURZ) / 12), punkte = [];
      for (let i = 0; i <= TEILE; i++) punkte.push(punktBei(u.weg, a + lang * i / TEILE));
      return { deckung, punkte };
    }
  };
};
