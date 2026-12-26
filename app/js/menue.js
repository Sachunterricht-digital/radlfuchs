/* Menü mit Stadtplan: Liste, Karte und Leiste unten gehören zusammen. */
(function () {
  'use strict';
  const { Karte, neu } = window.RadlKarte, STATIONEN = window.RadlStationen;
  const SIMULATOR = 'freies-feld.html'; // das Freie Feld in der neuen Fassung
  const $ = id => document.getElementById(id);
  const liste = $('stationen'), titel = $('titel'), aufgabe = $('aufgabe'), worte = $('worte'), los = $('los');
  let gewaehlt = 0, drin = false;

  for (const st of STATIONEN) {
    const li = neu('li', '', liste), b = neu('button', '', li);
    b.type = 'button'; b.dataset.nr = st.nr;
    neu('b', '', b).textContent = st.nr; b.append(st.name);
    b.addEventListener('click', () => waehlen(st.nr));
  }
  const karte = new Karte($('karte'), { beiWahl: waehlen });

  const karteDa = () => karte.el.clientWidth > 0; // auf dem Handy gibt es nur die Liste

  function leiste() {
    const st = STATIONEN[gewaehlt - 1];
    titel.textContent = `${st.nr}\u2002${st.name}`; aufgabe.textContent = drin ? 'Wird noch gebaut' : st.text;
    los.textContent = st.fertig ? 'Losfahren' : drin ? 'Zum Stadtplan' : 'Ansehen';
    los.classList.toggle('nurkarte', !st.fertig); // ohne Karte gibt es dort noch nichts anzusehen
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
  function waehlen(nr) { RadlTon.wahl(); tippen(nr); }
  function tippen(nr) {
    if (drin) { drin = false; karte.heraus(); }
    const gleich = nr === gewaehlt;
    gewaehlt = nr; leiste();
    if (!karteDa()) { karte.hinstellen(nr); return; }
    if (gleich && karte.fuchs.stand === 'steht') return;
    karte.fahreZu(nr);
  }

  los.addEventListener('click', e => {
    const st = STATIONEN[gewaehlt - 1];
    if (st.fertig) return; // normaler Link zum Simulator
    e.preventDefault(); RadlTon.tipp();
    drin = !drin;
    if (drin) {
      if (karte.fuchs.stand !== 'steht' || karte.fuchs.station !== gewaehlt) karte.hinstellen(gewaehlt);
      karte.hinein(gewaehlt);
    } else karte.heraus();
    leiste();
  });

  function ausAdresse() { const m = /^#station-(\d+)$/.exec(location.hash), n = m ? +m[1] : 0; return n >= 1 && n <= STATIONEN.length ? n : 0; }
  addEventListener('hashchange', () => { const n = ausAdresse(); if (n && n !== gewaehlt) tippen(n); });

  let start = ausAdresse();
  if (!start) try { start = +localStorage.getItem('radlfuchs-station') || 0; } catch (e) { /* ohne Speicher */ }
  gewaehlt = start >= 1 && start <= STATIONEN.length ? start : 1;
  karte.hinstellen(gewaehlt); leiste(); worte.classList.remove('neu');
  if (gewaehlt > 1 && !karteDa()) liste.children[gewaehlt - 1].scrollIntoView({ block: 'center' });
  window.radlfuchs = { karte, tippen }; // für die Prüfung
})();
