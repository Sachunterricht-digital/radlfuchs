/* Station 8 Rechts abbiegen: Einmündung und Ampelkreuzung von links-szene.js, hier mündet die Seitenstraße rechts vom Fuchs. Maße in Metern.
   Der Fuchs kommt immer von Westen (+x ist vorn, +z ist rechts) und möchte nach rechts, also nach Süden (+z). Rechte Seite der neuen Straße: x = -2,45.
   RadlRechts.BOGEN           der ganze Weg des Fuchses: gerade am rechten Rand, enger Bogen, rechts in der neuen Straße weiter. BOGEN.bei(meter)
   RadlRechts.beiX(x)         Meter auf diesem Weg für einen Ort vor dem Bogen
   MASSE.HALT                 hier wartet der Fuchs auf Fußgänger: am Anfang des Bogens, an der Ampelkreuzung zwischen den beiden Fußgängerfurten
   geht(wer, weg, m, gang)    Fußgänger auf einem Weg, m = gegangene Meter, gang 0 steht, 1 geht. Ohne weg verschwindet er. wer: 'mann' | 'joggerin' | 'frau'
   wege(ort)                  Wege der Fußgänger: mit = in dieselbe Richtung wie der Fuchs über die neue Straße, ecke = um die Ecke in die neue Straße hinein, entgegen = von der anderen Seite, neben = über die Straße des Fuchses.
                              mit und entgegen liegen 80 cm auseinander, so gehen zwei aneinander vorbei
   Über die rechte Schulter sieht der Fuchs den Gehweg neben sich und die Straße hinter sich (hintenBlick) */
(function (global) {
  'use strict';
  const G = Math.PI / 180, { Weg, MASSE } = global.RadlLinks, { R, RECHTS: F } = MASSE;
  const VOR = 60, RUND = 3.3, HALT = VOR - F - RUND + 0.8;    // Meter gerade Strecke vor der Ecke, Radius des engen Bogens, Haltepunkt
  const BOGEN = Weg([[-VOR, F], [-F, F], [-F, 40]], RUND), QUERT = { einmuendung: 6.7, kreuzung: 7.5 }; // hier überqueren Fußgänger die neue Straße
  const WEGE = Object.fromEntries(Object.entries(QUERT).map(([ort, z]) => [ort, {
    mit: Weg([[-46, 4.75], [-5.4, 4.75], [-4.3, z + 0.4], [4.3, z + 0.4], [6.4, 4.75], [30, 4.75]], 0.9),
    ecke: Weg([[-46, 4.75], [-4.95, 4.75], [-4.55, z], [-4.55, 34]], 1.1),
    entgegen: Weg([[30, 4.75], [6.4, 4.75], [4.3, z - 0.4], [-4.6, z - 0.4], [-4.75, 34]], 0.9),
    neben: Weg([[-6.5, 4], [-6.5, -8]], 1)
  }]));

  class Rechts extends global.RadlLinks {
    schmelzen() { super.schmelzen(); this.orte.einmuendung.rotation.y = Math.PI; } // aus der Seitenstraße links wird eine rechts
    anfang() {
      super.anfang(); const neu = f => { const p = this.person(0, 0, f); p.g.visible = false; p.g.rotation.order = 'YXZ'; return p; };
      this.gehend = { mann: this.mann, joggerin: neu({ jacke: '#d64c86', hose: '#2f3b52', haar: '#5a3a22', zopf: true }), frau: neu({ jacke: '#e6b422', hose: '#4a5a78', haar: '#2f2520', zopf: true }) }; this.mann.g.rotation.order = 'YXZ';
    }
    wegraeumen() { super.wegraeumen(); if (this.gehend) for (const n in this.gehend) this.geht(n); }
    wege(ort = this.wo) { return WEGE[ort]; }
    geht(wer, weg, m, gang = 1) {
      const p = this.gehend[wer], rennt = wer === 'joggerin'; p.g.visible = !!weg;
      if (weg) { const o = weg.bei(m), takt = m / (rennt ? 1.05 : 0.62) * Math.PI, rand = Math.min(Math.abs(o.x), Math.abs(o.z)) - R; p.g.position.set(o.x, 0.03 + 0.1 * Math.max(0, Math.min(1, rand / 0.3 + 0.5)) + (rennt ? 0.06 * gang * Math.abs(Math.cos(takt)) : 0), o.z); p.g.rotation.y = o.dreh * G; p.g.rotation.z = rennt ? -0.1 * gang : 0; p.gehen(takt, (rennt ? 0.72 : 0.4) * gang); }
      this.schatten();
    }
    hintenBlick(c) { const h = this.haltung, a = h.dreh * G, p = (v, q) => [h.x + v * Math.cos(a) + q * Math.sin(a), h.z - v * Math.sin(a) + q * Math.cos(a)], [x, z] = p(-0.5, 0.35), [zx, zz] = p(-14, 3.2); c.position.set(x, 1.75, z); c.lookAt(zx, 0.55, zz); }
  }
  global.RadlRechts = Rechts; Object.assign(Rechts, { BOGEN, beiX: x => x + VOR, MASSE: { ...MASSE, HALT, QUERT, HALT_X: BOGEN.bei(HALT).x } });
})(window);
