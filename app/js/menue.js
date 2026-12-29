/* Stadtplan: Liste und Karte. Ein Tipp auf eine Station öffnet sie sofort, ohne weiteren Knopf.
   Stationen ohne eigene Seite sind noch nicht gebaut: Der Fuchs fährt auf der Karte hin, unten steht „Wird noch gebaut“. */
(function () {
  'use strict';
  const { Karte, neu } = window.RadlKarte, STATIONEN = window.RadlStationen, TEST = window.RadlZwischentest;
  const $ = id => document.getElementById(id);
  const liste = $('stationen'), titel = $('titel'), aufgabe = $('aufgabe'), worte = $('worte'), offen = $('offen');
  let gewaehlt = 0, unterwegs = 0;

  for (const st of STATIONEN) {
    const li = neu('li', '', liste), b = neu(st.seite ? 'a' : 'button', '', li);
    if (st.seite) b.href = st.seite; else b.type = 'button';
    b.dataset.nr = st.nr; neu('b', '', b).textContent = st.nr; b.append(st.name);
    b.addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); waehlen(st.nr); });
    if (TEST && st.nr === TEST.nach) { const a = neu('a', '', neu('li', '', liste)); a.href = TEST.seite; neu('b', '', a).innerHTML = TEST.zeichen; a.append(TEST.name); }
  }
  const karte = new Karte($('karte'), { beiWahl: waehlen });

  const karteDa = () => karte.el.clientWidth > 0; // auf dem Handy gibt es nur die Liste

  function anzeigen(nr) { // die Station, an der der Fuchs steht. Zu einer fertigen Station muss unten nichts stehen, sie öffnet sich ja
    const st = STATIONEN[nr - 1]; gewaehlt = nr;
    titel.textContent = st.seite ? 'Stadtplan' : `${st.nr}\u2002${st.name}`; aufgabe.textContent = st.seite ? 'Tippe auf eine Station.' : st.text; offen.hidden = !!st.seite;
    for (const b of liste.querySelectorAll('[data-nr]')) if (+b.dataset.nr === nr) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    try { localStorage.setItem('radlfuchs-station', nr); } catch (e) { /* ohne Speicher */ }
    try { history.replaceState(null, '', '#station-' + nr); } catch (e) { /* im Rahmen gesperrt */ }
  }
  function waehlen(nr) {
    if (unterwegs) return; const st = STATIONEN[nr - 1]; RadlTon.wahl();
    if (!st.seite) { tippen(nr); return; }
    anzeigen(nr); karte.hinstellen(nr); unterwegs = setTimeout(() => { unterwegs = 0; location.href = st.seite; }, 280); // so lange klingt der Ton und die Nummer leuchtet auf
  }
  function tippen(nr) {
    const gleich = nr === gewaehlt; anzeigen(nr);
    worte.classList.remove('neu'); void worte.offsetWidth; worte.classList.add('neu');
    if (!karteDa()) { karte.hinstellen(nr); return; }
    if (gleich && karte.fuchs.stand === 'steht') return;
    karte.fahreZu(nr);
  }

  addEventListener('pageshow', e => { if (e.persisted) { clearTimeout(unterwegs); unterwegs = 0; } }); // zurück aus einer Station
  function ausAdresse() { const m = /^#station-(\d+)$/.exec(location.hash), n = m ? +m[1] : 0; return n >= 1 && n <= STATIONEN.length ? n : 0; }
  addEventListener('hashchange', () => { const n = ausAdresse(); if (n && n !== gewaehlt) tippen(n); });

  let start = ausAdresse();
  if (!start) try { start = +localStorage.getItem('radlfuchs-station') || 0; } catch (e) { /* ohne Speicher */ }
  start = start >= 1 && start <= STATIONEN.length ? start : 1;
  karte.hinstellen(start); anzeigen(start);
  if (start > 1 && !karteDa()) liste.querySelector(`[data-nr="${start}"]`).scrollIntoView({ block: 'center' });
  window.radlfuchs = { karte, tippen }; // für die Prüfung
})();
