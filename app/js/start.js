/* Startseite: Klingel, Kartenreihe, Probeszene „rechts vor links“ und der Stadtplan in klein. */
(function () {
  'use strict';
  const { Karte, neu, ruhig } = window.RadlKarte, V = window.RadlVerkehr, STATIONEN = window.RadlStationen;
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

  // ---------- Probeszene. Die Fahrzeuge folgen den Regeln aus verkehr.js, hier wird nur angehalten und gewartet.
  const ansage = $('ansage'), nochmal = $('nochmal');
  const karte = new Karte($('szene'), { ausschnitt: [214, 499, 214, 176], verkehr: false, stationen: [4], beiWahl: los });
  let stand = 'bereit', fuchs, auto, knoepfe = [], perTaste = false;
  const nummer = karte.nummern.get(4);
  function sage(text) { ansage.textContent = text; }
  function bereit() {
    stand = 'bereit'; for (const u of karte.verkehr.alle.slice()) karte.verkehr.weg(u);
    knoepfe.forEach(b => b.remove()); knoepfe = []; nochmal.hidden = true;
    karte.markieren(0, 4); nummer.disabled = false; sage('Tippe auf die 4 und probiere es aus.'); karte.zeichnen();
  }
  function halt(w) { // Haltepunkt vor der Kreuzung, bis entschieden ist
    const k = w.tore.find(t => t.knoten === 'K'), t = { art: 'halt', s: k.s, ende: k.s + 1, knoten: 'H', offen: false, linie: [] };
    w.tore.splice(w.tore.indexOf(k), 0, t); return t;
  }
  function los() {
    if (stand !== 'bereit') return;
    perTaste = nummer.matches(':focus-visible'); stand = 'kommt'; karte.markieren(4, 0); nummer.disabled = true; sage('Schau genau hin!');
    const R = V.RICHTUNG, kw = R['kw-'], ks = R['ks-'];
    const wf = V.weg(['kw-', 'k2+'], 'rad', V.naechste(kw, 198, 590), V.naechste(R['k2+'], 446, 590), true);
    const wa = V.weg(['ks-', 'k1-'], 'auto', V.naechste(ks, 320, 716), V.naechste(R['k1-'], 320, 470));
    const tf = halt(wf), ta = halt(wa);
    fuchs = karte.verkehr.dazu('rad', wf, 0); fuchs.bild = 'fuchs'; fuchs.tor = tf;
    auto = karte.verkehr.dazu('auto', wa, 0); auto.tor = ta;
    for (const u of [fuchs, auto]) u.amZiel = () => karte.verkehr.weg(u);
    if (ruhig.matches) hinstellen();
  }
  function hinstellen() { // ohne Bewegung: beide stehen gleich an der Kreuzung
    for (const u of [fuchs, auto]) { u.s = u.tor.s - u.typ.laenge / 2 - 1; u.v = 0; karte.verkehr.ortsbestimmung(u); }
    karte.zeichnen(); fragen();
  }
  function fragen() {
    stand = 'frage'; sage('Tippe auf den Fuchs oder auf das Auto.');
    neu('span', 'nurvorlesen', ansage).textContent = ' Der Fuchs fährt von links nach rechts. Das Auto kommt von unten und fährt nach oben.';
    for (const [u, name] of [[fuchs, 'Der Fuchs darf zuerst'], [auto, 'Das Auto darf zuerst']]) {
      const b = neu('button', 'wahl', karte.oben); b.type = 'button'; b.setAttribute('aria-label', name);
      b.addEventListener('click', () => antwort(u, b)); knoepfe.push(b); b.ort = u.ort;
    }
    knoepfeSetzen(); if (perTaste) knoepfe[0].focus({ preventScroll: true });
  }
  function antwort(u, b) {
    if (stand !== 'frage') return;
    if (u === fuchs) { b.classList.add('falsch'); sage('Schau noch einmal hin: Wer kommt für den Fuchs von rechts?'); return; }
    stand = 'laeuft'; b.classList.add('richtig'); sage('Stimmt! Das Auto kommt für den Fuchs von rechts. Es darf zuerst fahren.');
    setTimeout(() => { knoepfe.forEach(k => k.remove()); knoepfe = []; auto.tor.offen = fuchs.tor.offen = true; if (ruhig.matches) fertig(); }, ruhig.matches ? 0 : 650);
  }
  function fertig() { stand = 'fertig'; nochmal.hidden = false; if (perTaste) nochmal.focus({ preventScroll: true }); }
  function knoepfeSetzen() { for (const b of knoepfe) karte.setze(b, b.ort.x, b.ort.y); }
  karte.beiAnordnen = knoepfeSetzen;
  karte.beiRuhe = () => {
    if (stand === 'kommt') hinstellen();
    if (stand === 'laeuft') { for (const u of [fuchs, auto]) karte.verkehr.weg(u); karte.zeichnen(); fertig(); }
  };
  karte.jedesBild = () => {
    if (stand === 'kommt' && fuchs.v === 0 && auto.v === 0 && fuchs.warteAn && auto.warteAn) fragen();
    if (stand === 'laeuft' && !knoepfe.length && !karte.verkehr.alle.length) fertig();
  };
  nochmal.addEventListener('click', bereit);
  bereit();
  window.radlfuchs = { mini, karte, los, antwort: wer => antwort(wer === 'auto' ? auto : fuchs, knoepfe[wer === 'auto' ? 1 : 0]) }; // für die Prüfung
})();
