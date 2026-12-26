/* Gemeinsam für alle Kleinen Übungen: Überspringen und das Zeichen für „richtig“. Aussehen in css/uebung.css.
   Die Seite braucht einen Knopf mit id ueberspringen.
   stueck(versprechen)   führt einen Abschnitt aus und gibt sein Ergebnis zurück, oder UEBERSPRUNGEN, sobald jemand auf Überspringen tippt.
                         Laufende Bewegungen räumt danach die Übung selbst ab
   fertig()              Aufgabe gelöst: Es gibt nur noch „Weiter“, Überspringen verschwindet. Mit true bleibt sein Platz frei, solange noch die Antwort zu sehen ist
   haken(x, y, ziel)     grüner Haken an der angetippten Stelle */
(function (global) {
  'use strict';
  const knopf = document.getElementById('ueberspringen'), UEBERSPRUNGEN = Symbol('übersprungen');
  global.RadlUebung = {
    UEBERSPRUNGEN,
    stueck(versprechen) { return new Promise((gut, schlecht) => { knopf.hidden = false; knopf.style.visibility = ''; knopf.onclick = () => { knopf.hidden = true; gut(UEBERSPRUNGEN); }; versprechen.then(gut, schlecht); }); },
    fertig(platzHalten) { if (platzHalten) knopf.style.visibility = 'hidden'; else knopf.hidden = true; },
    haken(x, y, ziel) { for (const a of document.querySelectorAll('.haken')) a.remove(); const h = document.createElement('i'); h.className = 'haken'; h.style.left = x + 'px'; h.style.top = y + 'px'; ziel.append(h); setTimeout(() => h.remove(), 900); }
  };
})(window);
