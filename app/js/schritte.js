/* Die Schritte eines Ablaufs als ruhige Bilder, vor der Übung zum Einprägen. Aussehen in css/links-abbiegen.css (#schritte). Bisher nutzt es Station 8, Station 9 hat noch die eigene Fassung links-schritte.js.
   Der Wortlaut ist derselbe wie im Merksatz und auf dem Arbeitsblatt, Änderungen immer an allen Stellen.
   const A = RadlSchritte({ texte, malen, zeichen })
     texte          die Sätze der Reihe nach
     malen(i)       malt das Bild zu Satz i und gibt es als Canvas zurück (s.karte). Läuft beim ersten Öffnen
     zeichen        { i: html } kleines Zeichen oben rechts auf dem Bild, etwa das Auge für den Blick nach hinten
   A.auf(tun)       zeigt alle Bilder mit ihren Sätzen. tun() läuft, wenn sich etwas auf- oder zudeckt
   A.decken(zu)     Sätze verdecken oder zeigen. Ein Tipp auf ein Bild deckt den Satz auf, noch ein Tipp deckt ihn wieder zu
   A.offen()        wahr, wenn alle Sätze zu lesen sind
   A.weg()          blendet alles aus. A.ort ist das Element, zum Beispiel zum Überblenden */
(function (global) {
  'use strict';
  global.RadlSchritte = function ({ texte, malen, zeichen = {} }) {
    const ort = document.getElementById('schritte'), liste = ort.firstElementChild, karten = () => [...liste.querySelectorAll('.schritt')]; let melden = () => {};
    const offen = () => !karten().some(k => k.classList.contains('zu'));
    function decke(k, zu) { k.classList.toggle('zu', zu); k.setAttribute('aria-label', zu ? `Schritt ${k.dataset.nr} aufdecken` : k.dataset.nr + '. ' + k.lastChild.textContent); }
    function decken(zu) { ort.classList.toggle('ueben', zu); for (const k of karten()) { decke(k, zu); k.disabled = !zu; } }
    function bauen(text, i) {
      const li = document.createElement('li'), k = document.createElement('button'), nr = document.createElement('b'), satz = document.createElement('span'); li.className = 'halter'; k.className = 'bildkarte schritt'; k.dataset.nr = nr.textContent = i + 1; satz.textContent = text;
      k.append(nr, malen(i), satz); if (zeichen[i]) nr.insertAdjacentHTML('afterend', zeichen[i]); k.onclick = () => { RadlTon.tipp(); decke(k, !k.classList.contains('zu')); melden(); }; li.append(k); return li;
    }
    return { ort, offen, decken, weg() { ort.hidden = true; }, auf(tun) { melden = tun; if (!liste.children.length) liste.append(...texte.map(bauen)); decken(false); ort.style.opacity = ''; ort.hidden = false; } };
  };
})(window);
