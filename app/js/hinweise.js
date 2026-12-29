/* Hält das Bild an und zeigt einen Hinweis, bis jemand auf „Weiter“ tippt. Die Texte stehen bei der Situation.
   liste(): die Haltepunkte des laufenden Falls, der Reihe nach, ziel: Element, in dem das Feld liegt */
window.RadlHinweise = function (k, liste, ziel) {
  'use strict';
  let nr = 0, offen = null;
  const neu = (art, klasse, text) => { const e = document.createElement(art); e.className = klasse; if (text) e.textContent = text; return e; };
  const feld = neu('section', 'hinweisfeld'); feld.hidden = true; feld.setAttribute('aria-live', 'polite'); ziel.append(feld);

  function weiter() { offen = null; feld.hidden = true; nr++; }
  function knopf(text, tun, hell) { const b = neu('button', 'knopf' + (hell ? ' hell' : ''), text); b.onclick = tun; return b; }
  function erklaeren(h, wahl) {
    const p = neu('p', ''); if (wahl != null) p.append(neu('b', '', wahl === h.richtig ? 'Genau. ' : 'Nein. ')); p.append(h.text);
    const reihe = neu('div', 'antworten'); reihe.append(knopf('Weiter', weiter)); feld.replaceChildren(neu('h2', '', h.titel), p, reihe);
  }
  function fragen(h) {
    const reihe = neu('div', 'antworten'); h.antworten.forEach((a, i) => reihe.append(knopf(a, () => erklaeren(h, i), true)));
    feld.replaceChildren(neu('h2', '', h.titel), reihe);
  }
  return {
    get offen() { return !!offen; },
    pruefen() { // nach jedem Rechenschritt
      const h = liste()[nr]; if (offen || !h || !k.fuchs || !h.wann(k)) return;
      offen = h; (h.antworten ? fragen : erklaeren)(h); feld.hidden = false;
    },
    vorbei(name) { const i = liste().findIndex(h => h.name === name); return i < 0 || nr > i; },
    vonVorn() { weiter(); nr = 0; }
  };
};
