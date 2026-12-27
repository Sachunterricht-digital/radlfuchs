/* Station 2 Losfahren: ruhige Wohnstraße mit einer Entenfamilie für den Einstieg. Alles andere kommt aus stations-szene.js.
   enten(vor)   vor = Meter hinter ihrem Platz neben dem Fuchs, null nimmt sie weg */
(function (global) {
  'use strict';
  const T = global.THREE, klemm = t => Math.max(0, Math.min(1, t));
  const SCHAR = [[-0.15, 1.2, 1, 0.75], [-0.95, 1.5, 0, 0.3], [-1.5, 1.3, 0, 0.5], [-1.95, 1.75, 0, 0.2]]; // x, z, groß, Drehung
  class Los extends global.RadlStationsSzene {
    kulisse() { super.kulisse(); this.busch(4.4, 6.7, 0.75); this.baum(9.5, 7.9, 0.95); this.haus(-7.4, 10.4, Math.PI, 7, 5.6, '#e8825f', 2.6); this.busch(-1.9, 7.6, 0.6); this.baum(1.6, 9.6, 0.9); }
    wegraeumen() { super.wegraeumen(); this.enten(null); }

    // ---------- Entenfamilie
    ente(gross) {
      const g = new T.Group(), farbe = gross ? '#ffffff' : '#ffd84a', O = '#f08a24';
      const kugel = (r, s, f, p, rand = 0.016) => { const q = new T.SphereGeometry(r, 28, 20); q.scale(...s); const m = this.teil(q, f, rand, g); m.position.set(...p); };
      kugel(0.2, [1.35, 0.85, 0.95], farbe, [0, 0.27, 0]); const s = new T.ConeGeometry(0.1, 0.22, 18); s.rotateZ(1.1); this.teil(s, farbe, 0.016, g).position.set(-0.28, 0.36, 0);
      kugel(0.13, [1, 1.05, 0.95], farbe, [0.2, 0.54, 0]); this.rohr(0.075, 0.1, 0.2, farbe, 0.012, g).position.set(0.16, 0.42, 0); kugel(0.07, [1.3, 0.4, 0.95], O, [0.35, 0.52, 0]);
      for (const q of [-1, 1]) { kugel(0.12, [1.35, 0.7, 0.35], gross ? '#e3ebef' : '#f2b705', [-0.03, 0.29, q * 0.18]); kugel(0.025, [1, 1, 1], '#12303f', [0.235, 0.575, q * 0.118], 0); this.rohr(0.018, 0.018, 0.12, O, 0.006, g).position.set(0.02, 0.07, q * 0.08); this.quader(0.13, 0.025, 0.1, O, 0.008, g, 0.01).position.set(0.05, 0.015, q * 0.08); }
      global.RadlFuchsRaum.verschmelzen(g); g.scale.setScalar(gross ? 1.25 : 0.78); g.rotation.order = 'YXZ'; this.szene.add(g); return g;
    }
    enten(vor) {
      if (vor == null) { for (const g of this.schar || []) g.visible = false; this.schatten(); return; }
      this.schar ||= SCHAR.map(e => this.ente(e[2]));
      SCHAR.forEach(([x, z, gross, dreh], i) => { // Am Platz schauen sie zum Fuchs, beim Laufen nach vorn
        const g = this.schar[i], w = vor * (gross ? 7 : 11) + i * 1.7, geht = klemm(Math.abs(vor) * 2); g.visible = true;
        g.position.set(x - vor, 0.03 + Math.abs(Math.sin(w)) * 0.03 * geht, z); g.rotation.set(Math.sin(w) * 0.13 * geht, dreh * (1 - geht), 0);
      }); this.schatten();
    }
  }
  global.RadlLos = Los;
})(window);
