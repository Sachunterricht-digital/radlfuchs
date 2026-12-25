/* Menü mit Stadtplan: Liste, Karte und Leiste unten gehören zusammen. */
(function () {
  'use strict';
  const { Karte, neu } = window.RadlKarte, STATIONEN = window.RadlStationen, lesen = window.RadlVorlesen;
  const SIMULATOR = 'https://sachunterricht-digital.github.io/radlfuchs/'; // das Freie Feld, unverändert online
  const $ = id => document.getElementById(id);
  const liste = $('stationen'), titel = $('titel'), aufgabe = $('aufgabe'), worte = $('worte'), laut = $('laut'), los = $('los');
  let gewaehlt = 0, drin = false;

  for (const st of STATIONEN) {
    const li = neu('li', '', liste), b = neu('button', '', li);
    b.type = 'button'; b.dataset.nr = st.nr;
    neu('b', '', b).textContent = st.nr; b.append(st.name);
    b.addEventListener('click', () => tippen(st.nr));
  }
  const karte = new Karte($('karte'), { beiWahl: tippen, beiAnkunft: () => { if (lesen.an && beruehrt && !drin) vorlesen(); } });
  let beruehrt = false;

  const karteDa = () => karte.el.clientWidth > 0; // auf dem Handy gibt es nur die Liste
  function text() {
    const st = STATIONEN[gewaehlt - 1];
    if (!drin) return st.text;
    return 'Diese Lektion wird noch gebaut.' + (karteDa() ? ' Schau dir die Stelle schon einmal genau an.' : '');
  }
  function vorlesen() { const name = STATIONEN[gewaehlt - 1].name; lesen.lies(`${name}${/[!?]$/.test(name) ? '' : '.'} ${text()}`, an => laut.classList.toggle('spricht', an)); }

  function leiste() {
    const st = STATIONEN[gewaehlt - 1];
    titel.textContent = `${st.nr}\u2002${st.name}`; aufgabe.textContent = text();
    los.textContent = !drin ? 'Losfahren' : karteDa() ? 'Zum Stadtplan' : 'Zurück';
    los.href = st.fertig ? SIMULATOR : '#station-' + st.nr;
    worte.classList.remove('neu'); void worte.offsetWidth; worte.classList.add('neu');
    for (const b of liste.querySelectorAll('button')) {
      if (+b.dataset.nr === st.nr) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    }
    merken(st.nr);
  }
  function merken(nr) {
    try { localStorage.setItem('radlfuchs-station', nr); } catch (e) { /* ohne Speicher */ }
    try { history.replaceState(null, '', '#station-' + nr); } catch (e) { /* im Rahmen gesperrt */ }
  }
  function tippen(nr, vonHand = true) {
    if (vonHand) { beruehrt = true; lesen.entsperren(); }
    lesen.still();
    if (drin) { drin = false; karte.heraus(); }
    const gleich = nr === gewaehlt;
    gewaehlt = nr; leiste();
    if (!karteDa()) { karte.hinstellen(nr); if (lesen.an) vorlesen(); return; }
    if (gleich && karte.fuchs.stand === 'steht') { if (lesen.an) vorlesen(); return; }
    karte.fahreZu(nr);
  }

  los.addEventListener('click', e => {
    const st = STATIONEN[gewaehlt - 1];
    if (st.fertig) { lesen.still(); return; } // normaler Link zum Simulator
    e.preventDefault(); beruehrt = true; lesen.entsperren(); lesen.still();
    drin = !drin;
    if (drin) {
      if (karte.fuchs.stand !== 'steht' || karte.fuchs.station !== gewaehlt) karte.hinstellen(gewaehlt);
      karte.hinein(gewaehlt);
    } else karte.heraus();
    leiste();
    if (drin && lesen.an) vorlesen();
  });

  laut.hidden = !lesen.moeglich;
  const lautZeigen = () => { laut.setAttribute('aria-pressed', lesen.an); };
  laut.addEventListener('click', () => {
    lesen.schalten(!lesen.an);
    if (lesen.an) { beruehrt = true; vorlesen(); }
    lautZeigen();
  });
  lautZeigen();

  function ausAdresse() { const m = /^#station-(\d+)$/.exec(location.hash), n = m ? +m[1] : 0; return n >= 1 && n <= STATIONEN.length ? n : 0; }
  addEventListener('hashchange', () => { const n = ausAdresse(); if (n && n !== gewaehlt) tippen(n, false); });

  let start = ausAdresse();
  if (!start) try { start = +localStorage.getItem('radlfuchs-station') || 0; } catch (e) { /* ohne Speicher */ }
  gewaehlt = start >= 1 && start <= STATIONEN.length ? start : 1;
  karte.hinstellen(gewaehlt); leiste(); worte.classList.remove('neu');
  if (gewaehlt > 1 && !karteDa()) liste.children[gewaehlt - 1].scrollIntoView({ block: 'center' });
  window.radlfuchs = { karte, tippen }; // für die Prüfung
})();
