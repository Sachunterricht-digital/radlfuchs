/* Übersicht mit zwei Abschnitten: Arbeitsblätter und Lösungen. Jede Station mit „blatt“ in stationen.js steht in beiden, ein Tipp öffnet die PDF. Davor steht Basics, das ist keine Station und darum nur hier eingetragen.
   Die Adresse kommt von RadlBlatt.url. Die Lösung heißt wie das Blatt, mit „Loesung“ statt „Arbeitsblatt“, und bekommt hier kein Bild, damit niemand sie aus Versehen liest.
   Das Bild zu einem Blatt zeigt Seite 1 und heißt wie die Seite der Station: bilder/blatt-losfahren.webp.
   Ist ein Blatt noch nicht öffentlich (RadlBlatt.da), steht dort „Kommt bald“ ohne Link. */
(function () {
  'use strict';
  const { RadlStationen, RadlBlatt } = window;
  const BASICS = { nr: 0, name: 'Basics', seite: 'basics.html', blatt: 'Basics-Arbeitsblatt.pdf' }; // seite nur für den Namen des Bildes, die Seite gibt es nicht
  const neu = (was, wo, werte) => { const e = Object.assign(document.createElement(was), werte); wo.append(e); return e; };
  function karte(liste, st, datei, bild) {
    const li = neu('li', document.getElementById(liste)), da = RadlBlatt.da(st), k = da ? neu('a', li, { href: RadlBlatt.url(datei), target: '_blank', rel: 'noopener' }) : neu('div', li);
    if (bild) neu('img', neu('div', k, { className: 'blatt' }), { src: bild, alt: '', width: 640, height: 905 });
    const h = neu('h2', k); neu('b', h, { textContent: st.nr }); h.append(st.name);
    if (da) neu('span', k, { className: 'knopf', textContent: 'Öffnen' }); else neu('p', k, { textContent: 'Kommt bald' });
  }
  for (const st of [BASICS, ...RadlStationen.filter(s => s.blatt)]) {
    karte('blaetter', st, st.blatt, `bilder/blatt-${st.seite.replace('.html', '')}.webp`);
    karte('loesungen', st, st.blatt.replace('Arbeitsblatt', 'Loesung'));
  }
})();
