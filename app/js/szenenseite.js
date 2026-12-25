/* Seite mit einer bewegten Szene: Knöpfe, Kamerafahrt und Statuszeile. Verbindet Regeln und Bild (szene.js).
   k: die Situation mit schritt(dt), fuchs, auto und wenn nötig ampel und blick
   tut(wer): Text für die Statuszeile, pfeil(wer, u): ab wann der Richtungspfeil erscheint (pfeile.js),
   hinweise: Haltepunkte mit Hinweisfeld (hinweise.js), szene: Angaben für szene.js, vorlauf: Sekunden, bis es nach dem Öffnen losgeht */
window.RadlSzenenseite = function (angaben) {
  'use strict';
  const { k, tut, szene: opt } = angaben, pfeile = window.RadlPfeile(k, angaben.pfeil), hinweise = angaben.hinweise; let vorlauf = angaben.vorlauf || 0;
  const $ = id => document.getElementById(id), buehne = $('buehne'), ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  const SCHRITT = 1 / 60, KIPPEN = 4.2; // Sekunden für die Kamerafahrt
  let szene, laeuft = true, ziel = 1, t = ruhig.matches ? 1 : 0, warten = 1.4, letzte = 0, rest = 0, zuletzt = '', dichte = Math.min(devicePixelRatio || 1, 2), bilder = 0, dauer = 0;

  function stand() {
    const neu = ['fuchs', 'auto'].map(w => (k.ampel ? k.ampel[w] : '') + '|' + tut(w)).join(); if (neu === zuletzt) return; zuletzt = neu;
    for (const p of document.querySelectorAll('.stand p')) { const w = p.dataset.wer; if (k.ampel) p.className = k.ampel[w]; p.querySelector('.tut').textContent = tut(w); }
  }
  const steht = () => !laeuft || !!hinweise && hinweise.offen;
  function knoepfe() { $('pause').textContent = laeuft ? 'Anhalten' : 'Weiter'; $('blick').textContent = ziel ? 'Von oben' : 'Landschaft'; }
  function weiter(dt) { // dt in Sekunden
    if (vorlauf > 0) vorlauf -= dt; else if (laeuft) { rest += dt; while (rest >= SCHRITT) { if (steht()) { rest = 0; break; } k.schritt(SCHRITT); pfeile.schritt(SCHRITT); rest -= SCHRITT; if (hinweise) hinweise.pruefen(); } }
    if (warten > 0) warten -= dt; else if (ruhig.matches) t = ziel; else t += Math.max(-dt / KIPPEN, Math.min(dt / KIPPEN, ziel - t));
    $('pause').disabled = !!hinweise && hinweise.offen; szene.zeigen(k, steht() ? 0 : dt); for (const w of ['fuchs', 'auto']) szene.pfeilStand(szene.pfeile[w], pfeile.stand(w)); szene.blick(t); stand();
  }
  function groesse() { szene.groesse(buehne.clientWidth, buehne.clientHeight, dichte); }
  function tempo(dt) { // ruckelt es auf älteren iPads, wird das Bild etwas gröber gezeichnet
    if (dt <= 0 || dt >= 0.1) return; dauer += dt; if (++bilder < 60) return;
    if (dauer / bilder > 0.026 && dichte > 1) { dichte = Math.max(1, dichte - 0.5); groesse(); } bilder = dauer = 0;
  }
  function bild(jetzt) { const dt = Math.min(0.1, (jetzt - letzte) / 1000 || 0); letzte = jetzt; tempo(dt); weiter(dt); szene.malen(); if (!window.radlFilm) requestAnimationFrame(bild); }

  async function start() {
    const b = {}; for (const i of document.querySelectorAll('img[data-bild]')) b[i.dataset.bild] = i;
    await Promise.all(Object.values(b).map(i => i.decode()));
    szene = new RadlSzene(buehne, { rad: b.rad, oben: b.oben, obenKopf: b.obenKopf, koepfe: b.kopfLinks && { links: b.kopfLinks, rechts: b.kopfRechts } }, opt);
    k.schritt(SCHRITT); groesse(); addEventListener('resize', groesse); new ResizeObserver(groesse).observe(buehne);
    $('pause').onclick = () => { laeuft = !laeuft; knoepfe(); };
    $('blick').onclick = () => { ziel = 1 - ziel; warten = 0; knoepfe(); };
    knoepfe(); window.radlSeite = { k, szene, pfeile, weiter, groesse, setze: (a, b) => { t = a; ziel = b == null ? a : b; warten = 0; } };
    requestAnimationFrame(bild);
  }
  start().catch(e => { console.error(e); const p = document.createElement('p'); p.className = 'hinweis'; p.textContent = 'Die Szene lässt sich auf diesem Gerät nicht anzeigen. Bitte Safari oder Chrome aktualisieren.'; buehne.replaceChildren(p); });
};
