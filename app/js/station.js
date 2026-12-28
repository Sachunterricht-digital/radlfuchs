/* Rahmen für jede Station im Stadtplan, Muster ist losfahren.html. Aussehen in css/station.css.
   Die Seite hat zwei Zustände (Klasse an body):
     waehlt     so öffnet sich die Seite: Bild steht, am Wegweiser hängen „Übung“ und „Merksatz“
     uebt       Liste und Wegweiser sind weg, die geführte Übung läuft
   RadlStation.uebung(tun, id) tun() läuft, sobald jemand auf „Übung“ tippt. id: anderes Brett am Wegweiser, für Stationen mit mehreren Teilen
   Arbeitsblatt: Steht in stationen.js ein blatt, hängt „Arbeitsblatt“ als letztes Brett am Wegweiser. Ein Tipp zeigt den QR-Code und „Hier öffnen“. Die PDF liegt in app/blaetter, nie die Lösung
   RadlStation.blatt(knopf)    derselbe Zettel, am Ende der Übung. RadlStation.hatBlatt: gibt es eines?
   RadlStation.zettelZu()      schließt Merksatz und Arbeitsblatt
   RadlStation.zurueck()       von der Übung zurück zur Station
   RadlStation.rand()          Pixel, die Liste und Leiste gerade verdecken: { links, unten } */
(function (global) {
  'use strict';
  const $ = id => document.getElementById(id), b = document.body, nr = +b.dataset.station, liste = $('liste'), auf = $('zummerksatz'), SVG = 'http://www.w3.org/2000/svg', ort = global.RadlStationen.find(st => st.nr === nr), { blatt } = ort;
  for (const st of global.RadlStationen) { // gleiche Liste wie im Stadtplan
    const li = document.createElement('li'), a = document.createElement('a'), n = document.createElement('b'); a.href = st.seite || 'stadtplan.html#station-' + st.nr; n.textContent = st.nr; a.append(n, st.name); if (st.nr === nr) a.setAttribute('aria-current', 'page'); li.append(a); $('stationen').append(li);
    const test = global.RadlZwischentest; if (test && st.nr === test.nach) { const t = document.createElement('li'); t.innerHTML = `<a href="${test.seite}"><b>${test.zeichen}</b>${test.name}</a>`; $('stationen').append(t); }
  }
  RadlTon.sparsam();
  const holz = (kasten, inhalt) => { const s = document.createElementNS(SVG, 'svg'); s.setAttribute('viewBox', kasten); s.setAttribute('aria-hidden', 'true'); s.innerHTML = inhalt; return s; };
  if (blatt) { // Brett und Zettel zum Arbeitsblatt
    const k = document.createElement('button'), z = document.createElement('section'), t = document.createElement('span'), url = global.RadlBlatt.url(blatt);
    k.id = 'zumblatt'; t.textContent = 'Arbeitsblatt'; k.append(t); k.setAttribute('aria-expanded', 'false'); k.setAttribute('aria-controls', 'blatt'); $('wegweiser').append(k); $('wegweiser').classList.add('mitblatt');
    z.id = 'blatt'; z.className = 'zettel'; z.hidden = true; z.setAttribute('aria-labelledby', 'blatttitel');
    z.innerHTML = '<button id="blattzu" aria-label="Arbeitsblatt schließen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><h2 id="blatttitel">Arbeitsblatt</h2><div class="qr"></div><p>Scanne den Code oder öffne das Blatt gleich hier.</p><a class="knopf" id="blattauf" target="_blank" rel="noopener">Hier öffnen</a>';
    const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; // rundherum bleiben vier Punkte weiß, sonst findet die Kamera den Code nicht
    z.querySelector('.qr').innerHTML = `<svg viewBox="-4 -4 ${n + 8} ${n + 8}" role="img" aria-label="QR-Code zum Arbeitsblatt" shape-rendering="crispEdges"><path d="${d}"/></svg>`; z.querySelector('a').href = url; if (!global.RadlBlatt.da(ort)) { z.classList.add('muster'); z.querySelector('p').textContent = 'Muster: Das Blatt liegt noch nicht im Internet.'; z.querySelector('a').remove(); } $('stationsleiste').after(z);
  }
  const hoch = blatt ? 384 : 330; // mit drei Brettern ist der Pfahl höher
  $('wegweiser').prepend(holz(`0 0 256 ${hoch}`, `<path d="M108 2H132V${hoch - 8}H108Z" fill="#b97f42" stroke="#12303f" stroke-width="4" stroke-linejoin="round"/><path d="M80 ${hoch}q8-20 16-4q6-22 18-2q8-26 18 0q8-18 14 2q8-10 14 4z" fill="#78c043" stroke="#3f8a35" stroke-width="3"/>`));
  for (const k of document.querySelectorAll('.wegweiser button')) k.prepend(holz('2 1 252 74', '<path d="M6 5H214L250 38 214 71H6Q1 38 6 5Z" fill="#e8b878" stroke="#12303f" stroke-width="4" stroke-linejoin="round"/><path d="M20 19H92M150 16H206M18 60H120M170 61H208" stroke="#c98f4c" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="24" cy="38" r="4" fill="#12303f"/>'));

  let woher = null; // dorthin geht es nach dem Schließen zurück
  function zeigen(name, knopf) { for (const z of document.querySelectorAll('.zettel')) z.hidden = z.id !== name; b.classList.toggle('liest', !!name); for (const k of document.querySelectorAll('[aria-expanded]')) k.setAttribute('aria-expanded', k === knopf); if (name) { woher = knopf; RadlTon.tipp(); $(name + 'zu').focus({ preventScroll: true }); } }
  const zu = () => { zeigen(null); if (woher) woher.focus({ preventScroll: true }); };
  auf.onclick = () => zeigen('merksatz', auf); $('merksatzzu').onclick = zu;
  if (blatt) { $('zumblatt').onclick = () => zeigen('blatt', $('zumblatt')); $('blattzu').onclick = zu; }
  function zustand(name) { b.classList.remove('waehlt', 'uebt'); b.classList.add(name); zeigen(null); }
  global.RadlStation = {
    nr, get uebt() { return b.classList.contains('uebt'); }, zurueck() { zustand('waehlt'); }, hatBlatt: !!blatt, blatt(knopf) { zeigen('blatt', knopf); }, zettelZu() { zeigen(null); },
    uebung(tun, id = 'zuruebung') { $(id).onclick = () => { zustand('uebt'); tun(); }; },
    rand() { return this.uebt ? { links: 0, unten: $('leiste').offsetHeight } : { links: liste.offsetWidth, unten: $('stationsleiste').offsetHeight }; }
  };
})(window);
