/* Station 14 Übungsfahrt: der Verkehrsübungsplatz von oben. Zeichnet, was uebungsfahrt-platz.js rechnet. Aussehen in css/uebungsfahrt.css.
   const k = new RadlFahrtKarte(ziel)
     k.zeige(f)             Räder, Kind, Ampel aus einer Fahrt übernehmen
     k.sicht                { x, y, masstab, dreh }: Bildmitte und Pixel je Karteneinheit, dreh in Grad: 0 = Norden oben
     k.rahmen(b, h)         Größe des sichtbaren Bilds über der Leiste
     k.kopf, k.arm          Blick des Fuchses in Grad (minus = links) und Handzeichen von Hand, null = wie gerechnet
     k.weg(f, bis)          blauer Pfeil: So geht es weiter. bis: Karteneinheiten. k.runde(p, t) die ganze Runde bis zum Anteil t
     k.rest                 Sekunden seit dem letzten gerechneten Schritt, damit auch langsame Fahrt ruckelfrei aussieht
     k.nurFuchs             0: die anderen Räder und das Kind sind ausgeblendet
     k.feld(punkte)         gelbe Fläche, k.leer() nimmt Pfeile und Flächen weg
     k.aufSchirm(x, y)      Karte in Pixel */
(function (global) {
  'use strict';
  const { FUCHS_OBEN, FARBEN, pfeilForm } = global.RadlKarte, { ZEICHNUNG } = global.RadlFiguren, SVG = 'http://www.w3.org/2000/svg', G = Math.PI / 180, WELT = 520, GROSS = 1.25, H = global.RadlFahrt.HINDERNIS;
  const HELM = { blau: '#3b8fd1', rot: '#d8322c', gruen: '#2f9e4f', lila: '#8e5bb5', gelb: '#f4c20d', weiss: '#ffffff', schwarz: '#39464f' };
  const SCHILDER = [...[[56, 82], [-56, -82], [82, -56], [-82, 56]].flatMap(([x, y]) => [['205', 110 + x, y - 10], ['215', 110 + x, y + 11, 25]]), ['205', -177, 103], ['205', 63, 119], ['301', -186, 210], ['301', 54, 210], ['301', 166, 119], ['301', -68, 104], ['350-10', 10, -120], ['350-10', 58, -210], ['237', 30, 104]]; // wie im Freien Feld
  // Der Kopf ist alles, was nach den Armen kommt. So lässt er sich drehen
  const FUCHS = FUCHS_OBEN.replace('<path d="M-3.4-5.4 0-12', '<g class="kopf"><path d="M-3.4-5.4 0-12').replace(/<\/g><\/svg>$/, '</g></g></svg>');
  const AMPEL = '<svg viewBox="-6 -12.5 12 25" aria-hidden="true"><rect class="ampelkasten" x="-5" y="-11.5" width="10" height="23" rx="2.8"/><circle cy="-7" r="3"/><circle r="3"/><circle cy="7" r="3"/></svg>';
  const BAKE = `<g stroke="#12303f" stroke-width="1"><rect x="-8" y="-2.2" width="16" height="4.4" rx="1" fill="#fff"/><path d="M-5.6-2.2h3.2v4.4h-3.2zM.8-2.2h3.2v4.4H.8z" fill="#d8322c" stroke="none"/></g>`;
  const KEGEL = '<g stroke="#12303f" stroke-width=".9"><rect x="-4.2" y="-4.2" width="8.4" height="8.4" rx="1.6" fill="#e8641b"/><circle r="3" fill="#fff"/><circle r="1.7" fill="#f07a28"/></g>';
  const ELM = (tag, klasse, eltern) => { const e = document.createElementNS(SVG, tag); if (klasse) e.setAttribute('class', klasse); eltern.append(e); return e; };

  class FahrtKarte {
    constructor(ziel) {
      const el = this.el = document.createElement('div'); el.className = 'fahrtkarte'; ziel.append(el);
      this.grund = document.createElement('canvas'); this.grund.className = 'grund'; this.grund.width = this.grund.height = 3328; el.append(this.grund); // der Boden liegt als Bild bereit, sonst rechnet das iPad die Zeichnung bei jeder Bewegung neu
      const i = new Image(3328, 3328); i.onload = () => this.grund.getContext('2d').drawImage(i, 0, 0, 3328, 3328); i.src = 'bilder/platz-uebungsplatz.svg';
      this.linien = ELM('svg', 'linien', el); this.welt = ELM('g', '', this.linien); this.striche = ELM('g', '', this.welt); this.felder = ELM('g', '', this.welt); this.pfeile = ELM('g', '', this.welt); this.blick = ELM('path', 'blick', this.welt); this.stelle = ELM('g', '', this.welt);
      this.stelle.innerHTML = `<g transform="translate(${H.x + 7} ${H.y})"><path d="M-7 14L-5-16 6-16 6 14Z" fill="#b98a55" stroke="#7b5a34" stroke-width="1"/><path d="M-3 8q3-5 6-1M-2-4q3-4 6 0" fill="none" stroke="#7b5a34"/></g><g transform="translate(${H.x + 5} ${H.y + 19})">${BAKE}</g><g transform="translate(${H.x + 5} ${H.y - 21})">${BAKE}</g>${[[-3, 9], [-3, -4], [-1, -14]].map(([x, y]) => `<g transform="translate(${H.x + x} ${H.y + y}) scale(.8)">${KEGEL}</g>`).join('')}`;
      this.raeder = new Map(); this.figuren = document.createElement('div'); el.append(this.figuren);
      this.kind = this.figur('fuss', ZEICHNUNG.fuss(), 15, 15); this.fuchs = this.figur('fuchs', FUCHS, 23.5, 28.2); this.kopfEl = this.fuchs.querySelector('.kopf');
      this.tafeln = SCHILDER.map(([nr, x, y, g = 24]) => ({ x, y, el: this.figur('tafel', `<img src="bilder/schilder/Zeichen_${nr}.svg" alt="" draggable="false">`, g / GROSS, g / GROSS) }));
      this.ampeln = [0, 1, 2, 3].map(arm => ({ arm, el: this.figur('tafel', AMPEL, 12, 25) }));
      this.sicht = { x: 0, y: -45, masstab: 1, dreh: 0 }; this.b = innerWidth; this.h = innerHeight; this.kopf = this.arm = null; this.nurFuchs = 1; this.rest = 0;
    }
    figur(klasse, html, b, h) { const e = document.createElement('div'); e.className = 'fig ' + klasse; e.innerHTML = html; e.b = b * GROSS; e.h = h * GROSS; this.figuren.append(e); return e; }
    rahmen(b, h) { this.b = b; this.h = h; }
    get dreh() { return this.sicht.dreh * G; }
    aufSchirm(x, y) { const { x: mx, y: my, masstab: k } = this.sicht, c = Math.cos(this.dreh), s = Math.sin(this.dreh), dx = (x - mx) * k, dy = (y - my) * k; return { x: this.b / 2 + dx * c - dy * s, y: this.h / 2 + dx * s + dy * c }; }

    zeige(f) {
      this.f = f; const da = new Set(f.raeder);
      for (const [r, e] of this.raeder) if (!da.has(r)) { e.remove(); this.raeder.delete(r); }
      for (const r of f.raeder) if (!this.raeder.has(r)) { const e = this.figur('rad', ZEICHNUNG.rad(), 23.5, 28.2); e.style.setProperty('--helm', HELM[r.helm]); e.farbe = r.helm; this.raeder.set(r, e); }
      if (!this.fest || this.festVon !== f) { // Schilder und Linien, die zur Einmündung rechts gehören
        for (const t of this.fest || []) t.el.remove(); this.festVon = f; const s = f.dinge.find(d => d.art === 'schild'); this.fest = Object.entries(s.typen).map(([z, nr]) => ({ ...f.schildOrt(z), el: this.figur('tafel', `<img src="bilder/schilder/Zeichen_${nr}.svg" alt="" draggable="false">`, 24 / GROSS, 24 / GROSS) }));
        this.striche.innerHTML = f.linien().map(([x0, y0, x1, y1, b, muster]) => `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#fff" stroke-width="${b}" ${muster && `stroke-dasharray="${muster}"`}/>`).join('');
      }
    }

    // ---------- Pfeile und Flächen
    weg(f, bis, name = '') { const u = f.fuchs.u, von = u.s + u.typ.laenge / 2 + 7; this.pfeil(pfeilForm(u.weg, von, von + bis), name); }
    pfeil(d, name = '') { const p = ELM('path', 'pfeil ' + name, this.pfeile); p.setAttribute('d', d); return p; }
    runde(p, t) { // p: alle Punkte der Runde
      if (!this.rund) { const d = 'M' + p.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L'); this.rund = ['aussen', 'innen'].map(k => { const e = ELM('path', 'runde ' + k, this.pfeile); e.setAttribute('d', d); e.setAttribute('pathLength', 1); return e; }); this.rundSpitze = ELM('path', 'pfeil', this.pfeile); this.pfeile.insertBefore(this.rundSpitze, this.rund[1]); }
      for (const e of this.rund) e.style.strokeDashoffset = 1 - t; const n = Math.max(3, Math.min(p.length - 1, Math.round(t * (p.length - 1)))), [x, y] = p[n], [a, b] = p[n - 3], w = Math.atan2(y - b, x - a) / G; this.rundSpitze.setAttribute('d', 'M-3-11L15 0-3 11Z'); this.rundSpitze.setAttribute('transform', `translate(${x} ${y}) rotate(${w})`);
    }
    feld(punkte) { const p = ELM('path', 'gelb', this.felder); p.setAttribute('d', 'M' + punkte.map(q => q.join(' ')).join('L') + 'Z'); return p; }
    leer() { this.pfeile.replaceChildren(); this.felder.replaceChildren(); this.rund = null; }

    // ---------- Malen
    setze(e, x, y, winkel) { const p = this.aufSchirm(x, y); e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${winkel.toFixed(1)}deg) scale(${(this.sicht.masstab / 2).toFixed(4)})`; }
    male() {
      const f = this.f, vor = this.rest, bei = u => [u.ort.x + u.ort.dx * u.v * vor, u.ort.y + u.ort.dy * u.v * vor]; if (!f) return; const { x: mx, y: my, masstab: k, dreh } = this.sicht, winkel = u => Math.atan2(u.ort.dy, u.ort.dx) / G + 90 + dreh, um = `translate(${this.b / 2}px,${this.h / 2}px) rotate(${dreh}deg) scale(${k}) translate(${-mx}px,${-my}px)`;
      this.welt.style.transform = um; this.grund.style.transform = um + ` translate(${-WELT}px,${-WELT}px) scale(.5)`;
      for (const t of [...this.tafeln, ...this.fest]) this.setze(t.el, t.x, t.y, 0);
      for (const { arm, el } of this.ampeln) { const o = f.ort(arm, 47, 46), farbe = f.farbe(arm); this.setze(el, o.x, o.y, 0); if (el.farbe !== farbe) { el.farbe = farbe; const an = FARBEN[farbe]; el.querySelectorAll('circle').forEach((c, i) => c.classList.toggle(['rot-an', 'gelb-an', 'gruen-an'][i], !!an[i])); } }
      for (const [r, e] of this.raeder) { this.setze(e, ...bei(r.u), winkel(r.u)); this.haltung(e, r.u.zeichen, r.u.v > 4); }  this.figuren.classList.toggle('fern', !this.nurFuchs);
      this.setze(this.kind, f.frau.x, f.frau.y, (f.frau.winkel || 0) + dreh); this.kind.classList.toggle('rollt', !!f.frau.geht);
      const u = f.fuchs.u, w = winkel(u), blick = this.kopf || 0; this.setze(this.fuchs, ...bei(u), w); this.haltung(this.fuchs, this.arm == null ? u.zeichen : this.arm, u.v > 4 && this.arm == null); this.kopfEl.style.transform = `rotate(${blick.toFixed(1)}deg)`;
      const zeigt = Math.abs(blick) > 25; this.blick.style.opacity = zeigt ? Math.min(1, (Math.abs(blick) - 25) / 40) : 0; // heller Fächer: Dorthin schaut er
      if (zeigt) { const a = Math.atan2(u.ort.dy, u.ort.dx) + (blick + Math.sign(blick) * 38) * G, r = 110, p = q => `${(u.ort.x + Math.cos(a + q) * r).toFixed(1)} ${(u.ort.y + Math.sin(a + q) * r).toFixed(1)}`; this.blick.setAttribute('d', `M${u.ort.x} ${u.ort.y}L${p(-0.36)}A${r} ${r} 0 0 1 ${p(0.36)}Z`); }
    }
    haltung(e, z, rollt) { if (e.z !== z) { e.z = z; e.classList.toggle('links', z < 0); e.classList.toggle('rechts', z > 0); } if (e.rollt !== rollt) { e.rollt = rollt; e.classList.toggle('rollt', rollt); } }
  }
  global.RadlFahrtKarte = FahrtKarte; FahrtKarte.HELM = HELM;
})(window);
