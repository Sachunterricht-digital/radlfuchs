/* Gemeinsam für alle Kleinen Übungen: Pfeile zurück und weiter, dazu das Zeichen für „richtig“. Aussehen in css/uebung.css, Klang in ton.js.
   Die Seite braucht die Knöpfe mit id zurueckblaettern und weiter.
   blaettern(schritte)   spielt die Schritte der Reihe nach. Jeder Schritt hat eine Funktion spiel(), die ein Versprechen zurückgibt. Der letzte ist das Ende der Übung.
                         Tippt jemand auf einen Pfeil, geht es sofort zum Schritt davor oder danach. raeumen() räumt dann laufende Bewegungen ab.
                         Endet, wenn der letzte Schritt vorbei ist. Die Liste darf unterwegs wachsen
                         lage (geführte Übungen): { laeuft(), eilen(), getippt(), begonnen() }. Bewegt sich gerade etwas, springt der Pfeil weiter nur ans Ende der Bewegung.
                         getippt() merkt sich den Tipp und sagt, ob er gleich nach dem letzten kam. So überspringt ein Doppeltipp nie eine Aufgabe und keine Erklärung, auch wenn sie bei „Bewegung reduzieren“ sofort dasteht.
                         Ist in einem Schritt schon etwas gelöst, zeigt der Pfeil zurück zuerst diesen Schritt noch einmal von vorn, der nächste Tipp den davor
   start(kurz)           Startbild mit Aufgabe und Ziel (id startbild, Knopf id los). Nach dem Antippen spielt die Melodie und das runde Fenster öffnet sich.
                         Davor muss die Szene schon gemalt sein, das Fenster zeigt sie. kurz: nur der Anfang der Melodie
   weiter()              Aufgabe gelöst oder Text gelesen: Der Pfeil wird voll und wartet auf den Fingertipp
   haken(x, y, ziel)     grüner Haken an der angetippten Stelle, dazu der Klang für „richtig“ */
(function (global) {
  'use strict';
  const zurueck = document.getElementById('zurueckblaettern'), vor = document.getElementById('weiter'), NEU = Symbol('Pfeil'); let warten = null;
  const bereit = ja => vor.classList.toggle('bereit', ja);
  function schritt(tun, lage) { // Ergebnis: 1 für weiter, -1 für zurück
    return new Promise((gut, schlecht) => {
      warten = null; bereit(false);
      vor.onclick = () => { const doppelt = lage && lage.getippt(); if (warten) { if (doppelt) return; RadlTon.tipp(); const w = warten; warten = null; bereit(false); w(); } else if (lage && lage.laeuft()) lage.eilen(); else if (!doppelt) gut([1, NEU]); };
      zurueck.onclick = () => { gut([lage && lage.begonnen() ? 0 : -1, NEU]); };
      tun().then(() => gut([1]), schlecht);
    });
  }
  global.RadlUebung = {
    start(kurz) {
      const bild = document.getElementById('startbild'), b = document.body;
      return new Promise(gut => { document.getElementById('los').onclick = () => { RadlTon.melodie(kurz); b.classList.replace('amstart', 'oeffnet'); setTimeout(() => { b.classList.remove('oeffnet'); bild.hidden = true; }, 1900); gut(); }; });
    },
    async blaettern(schritte, raeumen, lage) {
      for (let i = 0; i < schritte.length;) { zurueck.disabled = i === 0; vor.disabled = i === schritte.length - 1; const [weg, pfeil] = await schritt(schritte[i].spiel, lage); if (pfeil) raeumen(); i += weg; }
    },
    weiter() { return new Promise(gut => { warten = gut; bereit(true); }); },
    haken(x, y, ziel) { RadlTon.richtig(); for (const a of document.querySelectorAll('.haken')) a.remove(); const h = document.createElement('i'); h.className = 'haken'; h.style.left = x + 'px'; h.style.top = y + 'px'; ziel.append(h); setTimeout(() => h.remove(), 900); }
  };
})(window);
