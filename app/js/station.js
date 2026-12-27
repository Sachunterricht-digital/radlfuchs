/* Rahmen für jede Station im Stadtplan, Muster ist losfahren.html. Aussehen in css/station.css.
   Die Seite hat drei Zustände (Klasse an body):
     einstieg   kurze Szene, die Knöpfe fehlen noch
     waehlt     Bild steht, am Wegweiser hängen „Übung“ und „Merksatz“
     uebt       Liste und Wegweiser sind weg, die geführte Übung läuft
   RadlStation.bereit()        Wegweiser aufstellen
   RadlStation.uebung(tun)     tun() läuft, sobald jemand auf „Übung“ tippt
   RadlStation.zurueck()       von der Übung zurück zur Station
   RadlStation.rand()          Pixel, die Liste und Leiste gerade verdecken: { links, unten } */
(function (global) {
  'use strict';
  const $ = id => document.getElementById(id), b = document.body, nr = +b.dataset.station, liste = $('liste'), zettel = $('merksatz'), auf = $('zummerksatz'), ton = $('ton'), SVG = 'http://www.w3.org/2000/svg';
  for (const st of global.RadlStationen) { // gleiche Liste wie im Stadtplan, dort geht es weiter
    const li = document.createElement('li'), a = document.createElement('a'), n = document.createElement('b'); a.href = 'stadtplan.html#station-' + st.nr; n.textContent = st.nr; a.append(n, st.name); if (st.nr === nr) a.setAttribute('aria-current', 'page'); li.append(a); $('stationen').append(li);
  }
  const holz = (kasten, inhalt) => { const s = document.createElementNS(SVG, 'svg'); s.setAttribute('viewBox', kasten); s.setAttribute('aria-hidden', 'true'); s.innerHTML = inhalt; return s; };
  $('wegweiser').prepend(holz('0 0 256 330', '<path d="M108 2H132V322H108Z" fill="#b97f42" stroke="#12303f" stroke-width="4" stroke-linejoin="round"/><path d="M80 330q8-20 16-4q6-22 18-2q8-26 18 0q8-18 14 2q8-10 14 4z" fill="#78c043" stroke="#3f8a35" stroke-width="3"/>'));
  for (const k of document.querySelectorAll('.wegweiser button')) k.prepend(holz('2 1 252 74', '<path d="M6 5H214L250 38 214 71H6Q1 38 6 5Z" fill="#e8b878" stroke="#12303f" stroke-width="4" stroke-linejoin="round"/><path d="M20 19H92M150 16H206M18 60H120M170 61H208" stroke="#c98f4c" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="24" cy="38" r="4" fill="#12303f"/>'));

  function merksatz(offen) { zettel.hidden = !offen; b.classList.toggle('liest', offen); auf.setAttribute('aria-expanded', offen); }
  auf.onclick = () => { RadlTon.tipp(); merksatz(true); $('merksatzzu').focus({ preventScroll: true }); };
  $('merksatzzu').onclick = () => { merksatz(false); auf.focus({ preventScroll: true }); };
  function zustand(name) { b.classList.remove('einstieg', 'waehlt', 'uebt'); b.classList.add(name); merksatz(false); (name === 'uebt' ? $('oben') : $('tonstation')).append(ton); } // der Lautsprecher zieht mit um
  zustand('einstieg');
  global.RadlStation = {
    nr, get uebt() { return b.classList.contains('uebt'); }, bereit() { zustand('waehlt'); }, zurueck() { zustand('waehlt'); },
    uebung(tun) { $('zuruebung').onclick = () => { zustand('uebt'); tun(); }; },
    rand() { return this.uebt ? { links: 0, unten: $('leiste').offsetHeight } : { links: liste.offsetWidth, unten: $('stationsleiste').offsetHeight }; }
  };
})(window);
