/* Schlussaufgabe „Ordnen“ für die Stationen: Bildkarten in die richtige Reihenfolge bringen, durch Ziehen oder durch Antippen (erst die Karte, dann das Feld).
   RadlOrdnen.spielen({ ort, karten: [{ bild, text, hilfe }], falsch, richtig })
     ort      leeres Element, hier hinein kommen Felder und Karten
     karten   in der richtigen Reihenfolge. bild: Element, hilfe: Hinweis, wenn die Karte auf dem falschen Feld liegt
     falsch(hilfe), richtig(mitteX, mitteY, offen)
   Gibt ein Versprechen zurück, das sich erfüllt, wenn alle Karten liegen. RadlOrdnen.weg() räumt alles ab */
(function (global) {
  'use strict';
  let ort = null, zug = null, gewaehlt = null, ablegen = null;
  const neu = (art, klasse, eltern) => { const e = document.createElement(art); e.className = klasse; eltern.append(e); return e; };
  const mitte = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const freie = () => [...ort.querySelectorAll('.platz:not(.voll)')];
  function naechstes(x, y) { return freie().find(p => { const r = p.getBoundingClientRect(); return x > r.left - 12 && x < r.right + 12 && y > r.top - 12 && y < r.bottom + 12; }) || null; }
  function waehlen(k) { if (gewaehlt) gewaehlt.classList.remove('gewaehlt'); gewaehlt = k; if (k) k.classList.add('gewaehlt'); ort.classList.toggle('sucht', !!k); }
  const karteVon = e => e.target.closest('.bildkarte:not(.fest)');
  function beginn(e) { const k = karteVon(e); if (!k || zug || e.button) return; zug = { k, id: e.pointerId, x: e.clientX, y: e.clientY, weit: false }; try { ort.setPointerCapture(e.pointerId); } catch (f) { /* Zeiger schon weg */ } }
  function ziehen(e) {
    if (!zug || e.pointerId !== zug.id) return; const dx = e.clientX - zug.x, dy = e.clientY - zug.y;
    if (!zug.weit && Math.hypot(dx, dy) > 8) { zug.weit = true; waehlen(null); zug.k.classList.add('zieht'); }
    if (zug.weit) { zug.k.style.transform = `translate(${dx}px,${dy}px) rotate(-2deg) scale(1.04)`; const p = naechstes(...mitte(zug.k)); for (const q of ort.querySelectorAll('.platz')) q.classList.toggle('nah', q === p); }
  }
  function heim(k) { k.classList.remove('zieht'); k.classList.add('heim'); k.style.transform = ''; setTimeout(() => k.classList.remove('heim'), 320); }
  function loslassen(e) {
    if (!zug || e.pointerId !== zug.id) return; const { k, weit } = zug, p = weit && e.type === 'pointerup' ? naechstes(...mitte(k)) : null; zug = null; for (const q of ort.querySelectorAll('.nah')) q.classList.remove('nah');
    if (!weit) { if (e.type === 'pointerup') tippen(e.clientX, e.clientY, k); return; } if (!p || !ablegen(k, p)) heim(k);
  }
  function tippen(x, y, k) { if (k) { RadlTon.tipp(); waehlen(gewaehlt === k ? null : k); return; } const p = gewaehlt && naechstes(x, y); if (p) { const g = gewaehlt; waehlen(null); if (!ablegen(g, p)) { g.classList.add('nein'); setTimeout(() => g.classList.remove('nein'), 450); } } }
  function gemischt(n) { const f = [...Array(n).keys()]; do for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; } while (f.some((v, i) => v === i)); return f; } // keine Karte liegt schon unter ihrem Feld

  global.RadlOrdnen = {
    spielen({ ort: o, karten, falsch, richtig }) {
      this.weg(); ort = o; const felder = neu('div', 'plaetze', ort), vorrat = neu('div', 'vorrat', ort);
      karten.forEach((_, i) => { const p = neu('div', 'platz', felder); p.dataset.nr = i; p.tabIndex = 0; p.setAttribute('role', 'button'); p.setAttribute('aria-label', `Feld ${i + 1}`); neu('b', '', p).textContent = i + 1; });
      for (const i of gemischt(karten.length)) { const h = neu('div', 'halter', vorrat), k = neu('button', 'bildkarte', h); k.dataset.nr = i; k.append(karten[i].bild); neu('span', '', k).textContent = karten[i].text; }
      ort.classList.toggle('drei', karten.length === 3); ort.hidden = false; ort.onpointerdown = beginn; ort.onpointermove = ziehen; ort.onpointerup = ort.onpointercancel = loslassen;
      ort.onclick = e => { if (e.target.closest('.bildkarte')) { if (!e.detail && karteVon(e)) tippen(0, 0, karteVon(e)); } else { const p = e.target.closest('.platz'); if (p) tippen(...mitte(p)); else if (e.detail) tippen(e.clientX, e.clientY); } }; // detail 0: Tastatur oder Bildschirmleser, dann fehlt die Stelle des Tipps
      ort.onkeydown = e => { const p = e.target.closest('.platz'); if (p && gewaehlt && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tippen(...mitte(p)); } };
      return new Promise(gut => {
        let offen = karten.length;
        ablegen = (k, p) => {
          if (k.dataset.nr !== p.dataset.nr) { falsch(karten[k.dataset.nr].hilfe); return false; }
          k.style.transform = ''; k.classList.remove('zieht'); k.classList.add('fest'); p.append(k); p.classList.add('voll'); offen--; const r = p.getBoundingClientRect(); richtig(r.right - 12, r.top + 18, offen); if (!offen) gut(); return true;
        };
      });
    },
    weg() { if (!ort) return; ort.replaceChildren(); ort.hidden = true; ort.classList.remove('sucht'); ort = zug = gewaehlt = ablegen = null; }
  };
})(window);
