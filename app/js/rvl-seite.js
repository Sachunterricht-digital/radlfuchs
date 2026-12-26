/* Seite „Rechts vor Links“, Regeln in rechts-vor-links.js */
(function () {
  'use strict';
  const { RechtsVorLinks, FAELLE } = RadlRechtsVorLinks, k = new RechtsVorLinks(), knoepfe = [...document.querySelectorAll('.faelle button')];
  let gewaehlt = false;                    // bis jemand tippt, laufen die drei Fälle nacheinander
  const PAUSE = 1.2, NAH = 260;

  function tut(wer) {
    const u = k[wer], fall = FAELLE[k.fall].name;
    if (!u) return wer === 'auto' && fall === 'keins' ? 'es kommt keins' : k.zeit < 4 ? 'kommt gleich' : 'ist vorbei';
    const spitze = u.s + u.typ.laenge / 2;
    if (spitze > u.tor.s + 8) return u.s > u.tor.ende ? 'fährt weiter' : wer === 'fuchs' && fall === 'links' || wer === 'auto' && fall === 'rechts' ? 'fährt zuerst' : 'fährt';
    if (wer === 'fuchs') {
      if (k.losgefahren) return 'fährt los';
      if (k.sucht) return 'sucht Ampel und Schilder';
      if (k.stand) return k.nochmal ? 'schaut noch einmal' : 'wartet';
      return k.blick < 0 ? 'schaut nach links' : k.blick > 0 ? 'schaut nach rechts' : u.v < u.typ.v * 0.9 ? 'rollt langsam heran' : 'kommt';
    }
    if (!hinweise.vorbei('wer')) return u.tor.s - spitze < NAH ? 'kommt von ' + fall : 'kommt'; // verrät die Antwort nicht
    return u.v === 0 ? 'wartet' : k.autoStand ? 'fährt los' : u.v < u.typ.v * 0.95 ? (fall === 'rechts' ? 'hat Vorfahrt' : 'bremst') : u.tor.s - spitze < NAH ? 'kommt von ' + fall : 'kommt';
  }
  function zeigen() { knoepfe.forEach((b, i) => b.setAttribute('aria-pressed', i === k.fall)); }
  knoepfe.forEach((b, i) => { b.onclick = () => { gewaehlt = true; k.starten(i); zeigen(); }; });

  const hinweise = RadlHinweise(k, () => RadlRvlHinweise[FAELLE[k.fall].name], document.getElementById('buehne')), starten = k.starten;
  k.starten = nr => { starten.call(k, nr); hinweise.vonVorn(); };

  const schritt = k.schritt;
  k.schritt = dt => { schritt.call(k, dt); if (k.fertig > PAUSE) { k.starten(gewaehlt ? k.fall : (k.fall + 1) % FAELLE.length); zeigen(); } };
  zeigen(); const pfeil = (wer, u) => k.gesehen && u.tor.s - u.s - u.typ.laenge / 2 < 62; // erst schauen, dann zeigen beide Pfeile, wohin es geht
  RadlSzenenseite({ k, tut, pfeil, hinweise, szene: { ampel: false, blickfeld: true }, vorlauf: 2.4 });
})();
