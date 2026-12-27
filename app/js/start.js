/* Startseite: Klingel, Kartenreihe und der Stadtplan in klein. */
(function () {
  'use strict';
  const { Karte, neu, ruhig } = window.RadlKarte, STATIONEN = window.RadlStationen;
  const $ = id => document.getElementById(id);

  // ---------- Klingel: zwei helle Schläge, im Browser erzeugt. So leise wie die Klänge in ton.js, dessen Stummschalter gilt auch hier
  let ton = null;
  const stumm = () => { try { return localStorage.getItem('radlfuchs-klang') === 'aus'; } catch (e) { return false; } };
  $('klingel').addEventListener('click', e => {
    const k = e.currentTarget; k.classList.remove('laeutet'); void k.offsetWidth; k.classList.add('laeutet');
    if (stumm()) return;
    try {
      ton = ton || new (window.AudioContext || window.webkitAudioContext)();
      ton.resume();
      for (const schlag of [0, 0.17]) for (const [hz, laut, dauer] of [[2093, 0.1, 0.9], [4310, 0.04, 0.5], [6480, 0.018, 0.25]]) {
        const o = ton.createOscillator(), g = ton.createGain(), t = ton.currentTime + schlag;
        o.frequency.value = hz; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
        o.connect(g).connect(ton.destination); o.start(t); o.stop(t + dauer + 0.05);
      }
    } catch (f) { /* ohne Ton */ }
  });

  // ---------- Kleine Übungen: wischen oder Pfeil. Passt alles hinein, gibt es keinen Pfeil.
  {
    const zug = $('zug'), weiter = $('weiter'), zurueck = $('zurueck');
    const pfeile = () => {
      const rest = zug.scrollWidth - zug.clientWidth, war = document.activeElement;
      weiter.hidden = rest - zug.scrollLeft < 4; zurueck.hidden = zug.scrollLeft < 4;
      zug.classList.toggle('ende', weiter.hidden && !zurueck.hidden);
      if (war === weiter && weiter.hidden) zurueck.focus({ preventScroll: true });
      if (war === zurueck && zurueck.hidden) weiter.focus({ preventScroll: true });
    };
    const blaettern = richtung => {
      const [a, b] = zug.children;
      zug.scrollBy({ left: richtung * (b.offsetLeft - a.offsetLeft), behavior: ruhig.matches ? 'auto' : 'smooth' });
    };
    weiter.addEventListener('click', () => blaettern(1)); zurueck.addEventListener('click', () => blaettern(-1));
    zug.addEventListener('scroll', pfeile, { passive: true }); new ResizeObserver(pfeile).observe(zug); pfeile();
  }

  // ---------- Stadtplan in klein. Fertige Stationen öffnen sich direkt, die anderen zeigt der Stadtplan
  function seite(nr) { return STATIONEN[nr - 1].seite || 'stadtplan.html#station-' + nr; }
  for (const st of STATIONEN) {
    const li = neu('li', st.nr === 4 ? 'an' : '', $('mliste')), a = neu('a', '', li);
    a.href = seite(st.nr); neu('b', '', a).textContent = st.nr; a.append(st.name);
  }
  const mini = new Karte($('minikarte'), { verweis: seite });
  mini.hinstellen(4);
  window.radlfuchs = { mini }; // für die Prüfung
})();
