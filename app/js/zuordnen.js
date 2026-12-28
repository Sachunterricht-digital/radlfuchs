/* Schlussaufgabe „Zuordnen“ für die Stationen: Ein Bild nach dem anderen kommt auf eines von zwei oder drei Feldern, durch Ziehen oder durch Antippen des Feldes. Aussehen in css/vorfahrt.css.
   RadlZuordnen.spielen({ ort, felder: [[Wert, Name], ...], karten: [{ bild, text, wert, sicht }], zeigen, falsch, richtig })
     ort               leeres Element, hier hinein kommen die Felder und das Bild
     sicht             beschreibt das Bild für VoiceOver, ohne die Lösung zu verraten
     zeigen(karte)     ein neues Bild liegt da
     falsch(karte)     das Bild bleibt liegen
     richtig(karte, x, y)   das Bild liegt im Feld, danach wird gewartet, bis das zurückgegebene Versprechen erfüllt ist
   Gibt ein Versprechen zurück, das sich erfüllt, wenn alle Bilder liegen. RadlZuordnen.weg() räumt alles ab */
(function (global) {
  'use strict';
  let ort = null, zug = null, karte = null, legen = null;
  const neu = (art, klasse, eltern) => { const e = document.createElement(art); e.className = klasse; if (eltern) eltern.append(e); return e; };
  const felder = () => [...ort.querySelectorAll('.sammelfeld')], feldBei = (x, y) => felder().find(f => { const r = f.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; }) || null;
  const mitte = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  function beginn(e) { if (!legen || zug || e.button || !e.target.closest('.ortskarte')) return; zug = { id: e.pointerId, x: e.clientX, y: e.clientY, weit: false }; try { ort.setPointerCapture(e.pointerId); } catch (f) { zug = null; /* Zeiger schon weg */ } }
  const ziel = e => feldBei(e.clientX, e.clientY) || feldBei(...mitte(karte)); // der Finger oder die Mitte des Bildes entscheidet
  function ziehen(e) {
    if (!zug || e.pointerId !== zug.id) return; const dx = e.clientX - zug.x, dy = e.clientY - zug.y; if (!zug.weit && Math.hypot(dx, dy) > 8) { zug.weit = true; karte.classList.add('zieht'); }
    if (zug.weit) { karte.style.transform = `translate(${dx}px,${dy}px) scale(.6)`; const z = ziel(e); for (const f of felder()) f.classList.toggle('nah', f === z); }
  }
  function loslassen(e) { if (!zug || e.pointerId !== zug.id) return; const { weit } = zug, z = weit && e.type === 'pointerup' ? ziel(e) : null; zug = null; for (const f of felder()) f.classList.remove('nah'); if (weit && !(z && legen && legen(z))) heim(); }
  function abbrechen() { if (!zug) return; const { weit } = zug; zug = null; for (const f of felder()) f.classList.remove('nah'); if (weit) heim(); } // Beim Drehen des iPads liegen die Felder plötzlich woanders
  addEventListener('resize', abbrechen);
  function heim() { const k = karte; k.classList.remove('zieht'); k.classList.add('kehrt'); k.style.transform = ''; setTimeout(() => k.classList.remove('kehrt'), 320); }

  global.RadlZuordnen = {
    async spielen({ ort: o, felder: namen, karten, zeigen, falsch, richtig }) {
      this.weg(); ort = o; const platz = neu('div', 'mitte'); namen.forEach(([wert, name], i) => { const f = neu('button', 'sammelfeld'); f.dataset.wert = wert; neu('b', '', f).textContent = name; neu('i', 'gesammelt', f); ort.append(f); if (!i) ort.append(platz); f.onclick = () => { if (zug) return; if (legen && !legen(f)) { karte.classList.add('nein'); setTimeout(() => karte && karte.classList.remove('nein'), 450); } }; });
      ort.classList.toggle('dreifach', namen.length > 2); ort.hidden = false; ort.onpointerdown = beginn; ort.onpointermove = ziehen; ort.onpointerup = ort.onpointercancel = ort.onlostpointercapture = loslassen;
      for (const [i, k] of karten.entries()) {
        zug = null; karte = neu('div', 'ortskarte'); k.bild.setAttribute('role', 'img'); k.bild.setAttribute('aria-label', k.sicht || k.text); karte.append(k.bild); if (k.text) neu('span', '', karte).textContent = k.text; neu('small', '', karte).textContent = `${i + 1} von ${karten.length}`; platz.replaceChildren(karte); zeigen(k);
        const feld = await new Promise(gut => { legen = f => { if (f.dataset.wert !== k.wert) { falsch(k); return false; } legen = null; gut(f); return true; }; });
        if (ort !== o) return; const klein = neu('span', 'klein', feld.lastChild), c = document.createElement('canvas'); c.width = k.bild.width / 2; c.height = k.bild.height / 2; c.getContext('2d').drawImage(k.bild, 0, 0, c.width, c.height); klein.append(c);
        karte.classList.remove('zieht'); karte.style.transform = ''; karte.classList.add('gelegt'); const r = klein.getBoundingClientRect(); await richtig(k, r.right - 8, r.top + 10); if (ort !== o) return;
      }
    },
    weg() { if (!ort) return; ort.replaceChildren(); ort.hidden = true; ort = zug = karte = legen = null; }
  };
})(window);
