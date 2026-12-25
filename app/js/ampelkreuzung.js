/* Seite „Ampelkreuzung“: verbindet Regeln (kreuzung.js) und Bild (szene.js). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), buehne = $('buehne'), ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  const k = new RadlKreuzung.Kreuzung(), SCHRITT = 1 / 60, KIPPEN = 4.2; // Sekunden für die Kamerafahrt
  let szene, laeuft = true, ziel = 1, t = ruhig.matches ? 1 : 0, warten = 1.4, letzte = 0, rest = 0, zuletzt = '', dichte = Math.min(devicePixelRatio || 1, 2), bilder = 0, dauer = 0;

  function tut(wer) {
    const u = k[wer], farbe = k.ampel[wer]; if (!u) return 'kommt gleich';
    if (u.s + u.typ.laenge / 2 > u.tor.s + 8) return u.s > u.tor.ende ? 'fährt weiter' : 'fährt über die Kreuzung';
    if (u.v === 0) return farbe === 'rotgelb' ? 'macht sich bereit' : farbe === 'gruen' ? 'wartet, bis frei ist' : 'wartet';
    return farbe === 'gruen' ? 'fährt' : u.v < u.typ.v * 0.9 && !u.durch.has(u.tor) ? 'hält an' : 'kommt';
  }
  function stand() {
    const neu = ['fuchs', 'auto'].map(w => k.ampel[w] + '|' + tut(w)).join(); if (neu === zuletzt) return; zuletzt = neu;
    for (const p of document.querySelectorAll('.stand p')) { const w = p.dataset.wer; p.className = k.ampel[w]; p.querySelector('.tut').textContent = tut(w); }
  }
  function knoepfe() { $('pause').textContent = laeuft ? 'Anhalten' : 'Weiter'; $('blick').textContent = ziel ? 'Von oben' : 'Landschaft'; }
  function weiter(dt) { // dt in Sekunden
    if (laeuft) { rest += dt; while (rest >= SCHRITT) { k.schritt(SCHRITT); rest -= SCHRITT; } }
    if (warten > 0) warten -= dt; else if (ruhig.matches) t = ziel; else t += Math.max(-dt / KIPPEN, Math.min(dt / KIPPEN, ziel - t));
    szene.zeigen(k, laeuft ? dt : 0); szene.blick(t); stand();
  }
  function groesse() { szene.groesse(buehne.clientWidth, buehne.clientHeight, dichte); }
  function tempo(dt) { // ruckelt es auf älteren iPads, wird das Bild etwas gröber gezeichnet
    if (dt <= 0 || dt >= 0.1) return; dauer += dt; if (++bilder < 60) return;
    if (dauer / bilder > 0.026 && dichte > 1) { dichte = Math.max(1, dichte - 0.5); groesse(); } bilder = dauer = 0;
  }
  function bild(jetzt) { const dt = Math.min(0.1, (jetzt - letzte) / 1000 || 0); letzte = jetzt; tempo(dt); weiter(dt); szene.malen(); if (!window.radlFilm) requestAnimationFrame(bild); }

  async function start() {
    const rad = $('bild-rad'), svg = $('bild-oben'); await Promise.all([rad.decode(), svg.decode()]);
    const oben = document.createElement('canvas'); oben.width = 880; oben.height = 360; oben.getContext('2d').drawImage(svg, 0, 0, 880, 360);
    szene = new RadlSzene(buehne, { rad, oben });
    k.schritt(SCHRITT); groesse(); addEventListener('resize', groesse); new ResizeObserver(groesse).observe(buehne);
    $('pause').onclick = () => { laeuft = !laeuft; knoepfe(); };
    $('blick').onclick = () => { ziel = 1 - ziel; warten = 0; knoepfe(); };
    knoepfe(); window.radlSeite = { k, szene, weiter, groesse, setze: (a, b) => { t = a; ziel = b == null ? a : b; warten = 0; } };
    requestAnimationFrame(bild);
  }
  start().catch(e => { console.error(e); const p = document.createElement('p'); p.className = 'hinweis'; p.textContent = 'Die Szene lässt sich auf diesem Gerät nicht anzeigen. Bitte Safari oder Chrome aktualisieren.'; buehne.replaceChildren(p); });
})();
