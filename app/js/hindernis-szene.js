/* Station 3 Hindernisse: Straße mit Leitlinie, dazu eine Baustelle oder ein parkender Lieferwagen auf der rechten Fahrbahnhälfte.
   Der Fuchs fährt nach Osten (+x), rechts von ihm ist +z. Maße in Metern, Straßenmitte z = 0, Bordstein z = 3,25.
   Baut auf stations-szene.js auf (stelle, faecher, band, fenster, karte). Neu:
   hindernis('baustelle' | 'lieferwagen')   stellt eines davon hin, das andere verschwindet
   von_hinten(x, z), von_vorn(x)            Auto hinter dem Fuchs und Gegenverkehr, null nimmt es weg
   maulwurf(hoch, dreh, wurf)               0 = im Loch, 1 = ganz oben, wurf 0 bis 1 wirft Erde, nur im Einstieg
   Verkehrseinrichtungen nach StVO Anlage 4: Absperrschranke (Zeichen 600), Leitkegel (610), dazu Gefahrzeichen 123 */
(function (global) {
  'use strict';
  const T = global.THREE, R = 3.25;
  const VORN = 7, HINTEN = 12.5, KANTE = 1;                                   // das Hindernis reicht von x = 7 bis 12,5 und bis 1 m an die Straßenmitte
  const LENKER = 0.32, VORBEI = KANTE - 1 - LENKER - 0.14, WARTET = { x: 2.6, z: 1.05 }, GEGEN = -1.65; // vorbei: gut 1 m zwischen Lenker und Hindernis
  const AUTO = 1.08;                                                          // halbe Breite samt Spiegel
  const klemm = t => Math.max(0, Math.min(1, t)), weich = t => { t = klemm(t); return t * t * (3 - 2 * t); }, misch = (a, b, t) => a + (b - a) * t;

  class Hindernis extends global.RadlStationsSzene {
    constructor(ziel) { super(ziel, { leitlinie: true }); }
    wegraeumen() { super.wegraeumen(); this.von_vorn(null); this.maulwurf(0); }
    kulisse() { super.kulisse(); this.busch(4.4, 6.7, 0.75); this.baum(9.5, 7.9, 0.95); this.haus(-7.4, 10.4, Math.PI, 7, 5.6, '#e8825f', 2.6); this.busch(-1.9, 7.6, 0.6); this.baum(1.6, 9.6, 0.9); this.haus(14.5, 10.6, Math.PI, 7, 5.6, undefined, 2.8); this.busch(19.2, 7, 0.7); this.baum(22.5, 7.8, 1); this.busch(18, -7, 0.8); }
    anfang() {
      super.anfang(); const rot = this.auto; this.auto = null; const r = this.raeder, b = this.bremslicht, k = this.karosse, w = this.autoWerte;
      this.autoBauen(); this.gegen = this.auto; this.gegenRaeder = this.raeder; this.gegen.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHexString() === 'e8413a') m.material.color.set('#3a7bc8'); });
      Object.assign(this, { auto: rot, raeder: r, bremslicht: b, karosse: k, autoWerte: w }); this.gegen.rotation.y = Math.PI; this.gegen.visible = false;
      this.arten = { baustelle: this.baustelle(), lieferwagen: this.lieferwagen() }; this.schild123(); this.hindernis('baustelle');
    }
    fertigGruppe(g) { global.RadlFuchsRaum.verschmelzen(g); g.children[0].receiveShadow = true; return g; }
    hindernis(art) { this.art = art; for (const [n, g] of Object.entries(this.arten)) g.visible = n === art; this.maulwurf(0); this.schatten(); }

    // ---------- Baustelle: vorn und hinten eine Absperrschranke mit gelben Warnleuchten, zur Fahrbahn hin Leitkegel
    schranke(x, g) {
      const breit = R - KANTE - 0.1, mitte = KANTE + 0.05 + breit / 2, n = 7;
      for (const [y, h] of [[1, 0.25], [0.32, 0.15]]) { // Schranke und Tastleiste
        this.quader(0.04, h, breit, '#ffffff', 0.016, g, 0.01).position.set(x, y, mitte);
        for (let i = 0; i < n; i += 2) this.quader(0.05, h, breit / n, '#d42a26', 0, g, 0.004).position.set(x, y, mitte + (i - (n - 1) / 2) * breit / n);
      }
      for (const q of [-1, 1]) {
        const z = mitte + q * (breit / 2 - 0.22); this.quader(0.06, 1.2, 0.06, '#8b979f', 0.012, g, 0.01).position.set(x + 0.06, 0.62, z); this.quader(0.7, 0.1, 0.24, '#39464f', 0.014, g, 0.03).position.set(x + 0.06, 0.08, z);
        this.quader(0.09, 0.1, 0.14, '#39464f', 0.012, g, 0.02).position.set(x, 1.2, z); const l = new T.CylinderGeometry(0.115, 0.115, 0.09, 24); l.rotateZ(Math.PI / 2); this.teil(l, '#ffc917', 0.016, g).position.set(x, 1.34, z);
      }
    }
    baustelle() {
      const g = new T.Group(), kugel = (r, s, f, x, y, z, rand = 0.02, rf) => { const q = new T.SphereGeometry(r, 24, 16); q.scale(...s); this.teil(q, f, rand, g, rf).position.set(x, y, z); };
      this.schranke(VORN, g); this.schranke(HINTEN, g);
      for (let i = 0; i < 5; i++) { const x = VORN + 0.85 + i * 0.95, z = KANTE + 0.2; this.quader(0.38, 0.05, 0.38, '#39464f', 0.012, g, 0.02).position.set(x, 0.05, z); this.rohr(0.035, 0.145, 0.62, '#e8492a', 0.012, g).position.set(x, 0.38, z); for (const [y, a, b] of [[0.3, 0.105, 0.128], [0.5, 0.068, 0.09]]) this.rohr(a, b, 0.1, '#ffffff', 0.002, g).position.set(x, y, z); }
      const e = new T.CylinderGeometry(1, 1.04, 0.03, 40); e.scale(1.95, 1, 0.78); this.teil(e, '#a87848', 0.02, g, '#7b5a34').position.set(9.4, 0.035, 2.35); const l = new T.CylinderGeometry(0.52, 0.52, 0.02, 32); l.scale(1, 1, 0.9); this.teil(l, '#3a2a1c', 0.015, g).position.set(8.75, 0.06, 2.3); // aufgegrabene Stelle mit Loch
      kugel(0.95, [1, 0.62, 0.8], '#b98a55', 10.75, 0.02, 2.45, 0.025, '#7b5a34'); kugel(0.6, [1, 0.62, 0.9], '#a87848', 11.45, 0, 2.05, 0.02, '#7b5a34'); for (const [x, z, r] of [[9.75, 1.95, 0.1], [10, 2.9, 0.13], [9.6, 2.75, 0.08], [8, 2.85, 0.09]]) kugel(r, [1.2, 0.7, 1], '#b98a55', x, 0.07, z, 0.012, '#7b5a34');
      const st = this.rohr(0.022, 0.022, 1.15, '#c98f4c', 0.01, g); st.position.set(10.75, 1.02, 2.45); st.rotation.z = -0.28; this.quader(0.3, 0.06, 0.05, '#c98f4c', 0.01, g, 0.02).position.set(10.91, 1.58, 2.45); // Schaufel steckt im Haufen
      this.szene.add(this.fertigGruppe(g)); this.tier(); return g;
    }
    schild123() { // Gefahrzeichen Arbeitsstelle, steht vor der Baustelle auf dem Gehweg
      const g = new T.Group(), b = new Image(); g.position.set(-1.6, 0.13, R + 0.42); this.rohr(0.035, 0.035, 2.75, '#a9b4bc', 0.014, g).position.y = 1.37; this.fertigGruppe(g); this.arten.baustelle.add(g);
      this.schildDa = new Promise(gut => { b.onload = () => { const c = document.createElement('canvas'); c.width = 384; c.height = Math.round(384 * 743.623 / 847.159); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
        const m = new T.Mesh(new T.PlaneGeometry(0.9, 0.79), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4 })); m.rotation.y = -Math.PI / 2; m.position.set(-0.05, 2.35, 0); g.add(m);
        const f = new T.Shape([[-0.44, -0.375], [0.44, -0.375], [0, 0.385]].map(p => new T.Vector2(...p))), r = new T.Mesh(new T.ShapeGeometry(f), new T.MeshBasicMaterial({ color: '#a9b4bc' })); r.rotation.y = Math.PI / 2; r.position.set(-0.045, 2.35, 0); g.add(r); gut(); }; /* graue Rückseite */ b.onerror = gut; b.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(global.RadlSchilderBilder['123']); });
    }

    // ---------- Lieferwagen, 5,4 m lang, 2 m breit, 2,4 m hoch, parkt am rechten Fahrbahnrand. Vorn ist +x
    lieferwagen() {
      const g = new T.Group(), B = 2, W = '#fdf6e3', glas = '#bfe6f5', form = (p, t, f, rand = 0.03, rund = 0.07) => { const s = new T.Shape(p.map(a => new T.Vector2(...a))), e = new T.ExtrudeGeometry(s, { depth: t - 2 * rund, bevelSize: rund, bevelThickness: rund, bevelSegments: 3 }); e.translate(0, 0, -(t - 2 * rund) / 2); return this.teil(e, f, rand, g); };
      form([[-2.62, 0.45], [-2.62, 2.33], [0.95, 2.33], [1.4, 2.2], [2.02, 1.32], [2.52, 1.12], [2.62, 0.85], [2.62, 0.45]], B, W); this.quader(5.28, 0.16, B + 0.05, '#6b7a84', 0.015, g, 0.03).position.set(0, 0.5, 0); this.quader(3.4, 0.2, B + 0.012, '#f0803a', 0, g, 0.004).position.set(-0.8, 1.28, 0);
      const v = this.quader(0.05, 1.02, B - 0.36, glas, 0.018, g, 0.02); v.position.set(1.775, 1.77, 0); v.rotation.z = Math.atan2(0.62, 0.88);
      for (const s of [-1, 1]) {
        form([[1.0, 1.36], [1.0, 1.95], [1.28, 1.95], [1.68, 1.36]], 0.06, glas, 0.018, 0.01).position.z = s * (B / 2 + 0.005); this.quader(0.12, 0.3, 0.16, '#39464f', 0.016, g, 0.03).position.set(1.62, 1.42, s * (B / 2 + 0.08));
        this.quader(0.06, 0.34, 0.16, '#d42a26', 0.014, g, 0.02).position.set(-2.7, 0.98, s * 0.86); this.quader(0.06, 0.2, 0.3, '#fff6cf', 0.014, g, 0.03).position.set(2.68, 0.84, s * 0.72);
        this.quader(0.03, 0.55, B / 2 - 0.32, '#8fc6dc', 0.014, g, 0.01).position.set(-2.7, 1.78, s * (B / 4 - 0.02)); this.quader(0.05, 0.18, 0.05, '#39464f', 0.008, g, 0.01).position.set(-2.72, 1.22, s * 0.1);
        for (const x of [-1.72, 1.66]) { const z = s * (B / 2 - 0.12); for (const [r, d, f] of [[0.37, 0.24, '#2b343b'], [0.2, 0.27, '#d5dde2']]) { const w = new T.CylinderGeometry(r, r, d, 26); w.rotateX(Math.PI / 2); this.teil(w, f, 0.02, g).position.set(x, 0.37, z); } }
      }
      this.quader(0.02, 1.5, 0.03, '#6b7a84', 0, g, 0.004).position.set(-2.7, 1.35, 0); this.quader(0.05, 0.13, 0.54, '#ffffff', 0.014, g, 0.01).position.set(-2.72, 0.72, 0); this.quader(0.05, 0.13, 0.54, '#ffffff', 0.014, g, 0.01).position.set(2.7, 0.6, 0);
      g.position.set((VORN + HINTEN) / 2, 0.02, KANTE + 0.2 + B / 2); this.szene.add(this.fertigGruppe(g)); return g;
    }

    // ---------- Einstieg: ein Maulwurf mit Schutzhelm schaut aus dem Loch
    tier() {
      const g = this.maul = new T.Group(), FELL = '#5d5160', ROSA = '#f4a6a0', kugel = (r, s, f, p, e = g, rand = 0.014) => { const q = new T.SphereGeometry(r, 32, 22); q.scale(...s); const m = this.teil(q, f, rand, e); m.position.set(...p); return m; };
      kugel(0.3, [1, 1.35, 1.05], FELL, [0, 0.3, 0]); kugel(0.21, [0.8, 1.2, 0.85], '#8b7d8c', [0.14, 0.24, 0], g, 0); kugel(0.13, [1.5, 0.85, 0.95], FELL, [0.27, 0.46, 0]); kugel(0.062, [1, 0.95, 1.2], ROSA, [0.47, 0.48, 0]);
      for (const s of [-1, 1]) { kugel(0.04, [0.6, 1.3, 1], '#12303f', [0.222, 0.545, s * 0.14], g, 0); kugel(0.013, [1, 1, 1], '#ffffff', [0.246, 0.57, s * 0.132], g, 0); }
      const h = new T.SphereGeometry(0.285, 32, 14, 0, 2 * Math.PI, 0, Math.PI / 2); h.scale(1, 0.86, 1.04); this.teil(h, '#ffd21a', 0.014, g).position.set(-0.06, 0.66, 0); const kr = new T.CylinderGeometry(0.33, 0.33, 0.03, 32); this.teil(kr, '#ffd21a', 0.012, g).position.set(-0.01, 0.665, 0); this.quader(0.42, 0.06, 0.07, '#ffe68a', 0.008, g, 0.02).position.set(-0.06, 0.9, 0);
      this.pfoten = [-1, 1].map(s => { const p = new T.Group(); kugel(0.095, [1.25, 0.55, 1.15], ROSA, [0, 0, 0], p); for (const q of [-1, 0, 1]) kugel(0.03, [1.8, 0.7, 0.8], ROSA, [0.12, 0, q * 0.06], p, 0.008); p.userData.s = s; return p; });
      global.RadlFuchsRaum.verschmelzen(g); g.rotation.order = 'YXZ'; this.szene.add(g); for (const p of this.pfoten) { global.RadlFuchsRaum.verschmelzen(p); g.add(p); }
      this.erde = Array.from({ length: 9 }, (_, i) => { const q = new T.IcosahedronGeometry(0.045 + (i % 3) * 0.018, 1), m = this.teil(q, i % 2 ? '#b98a55' : '#8d6640', 0.01, this.szene, '#7b5a34'); m.visible = false; return m; });
    }
    maulwurf(hoch, dreh = 0, wurf = 0) { // dreh in Grad, 180 = schaut dem Fuchs entgegen
      const g = this.maul; if (!g) return; g.visible = hoch > 0.01; g.position.set(8.75, misch(-0.85, 0.02, hoch), 2.3); g.rotation.y = dreh * Math.PI / 180;
      for (const p of this.pfoten) p.position.set(0.24, 0.17 + 0.3 * Math.sin(klemm(wurf * 2.5) * Math.PI), p.userData.s * 0.24);
      this.erde.forEach((m, i) => { const t = klemm(wurf * 1.35 - i * 0.025); m.visible = t > 0 && t < 1; const a = 0.4 + i * 0.7; m.position.set(8.75 + Math.cos(a) * 1.2 * t, 0.5 + (1.5 + (i % 3) * 0.35) * 4 * t * (1 - t) * 0.6 - 0.45 * t, 2.3 + Math.sin(a) * 0.75 * t); }); this.schatten();
    }

    // ---------- Fahrende Autos
    faehrt(a, raeder, x, z, dreh, weg) { a.visible = true; a.position.set(x, 0.02, z); a.rotation.y = dreh; for (const w of raeder) w.rotation.z = -weg / 0.36; this.schatten(); }
    von_vorn(x) { if (x == null) { if (this.gegen) this.gegen.visible = false; this.schatten(); return; } this.faehrt(this.gegen, this.gegenRaeder, x, GEGEN, Math.PI, -x); }
    // Auto von hinten: weicht dem Fuchs und dem Hindernis aus und fährt danach wieder rechts. seite: Straßenmitte des Autos beim Vorbeifahren
    bahn(x, seite, ab) { return misch(misch(1.65, seite, weich((x - ab + 14) / 8)), 1.65, weich((x - HINTEN - 2.4) / 9)); }
    von_hinten(x, seite, ab) { if (x == null) { this.wagen(null); return; } const z = this.bahn(x, seite, ab), z2 = this.bahn(x + 0.1, seite, ab); this.faehrt(this.auto, this.raeder, x, z, -Math.atan2(z2 - z, 0.1), x); this.blinken(this.auto, x, [ab - 27, ab - 6], [HINTEN - 1.5, HINTEN + 11], ab - 15); }
  }
  global.RadlHindernis = Hindernis; Hindernis.MASSE = { VORN, HINTEN, KANTE, LENKER, VORBEI, WARTET, GEGEN, AUTO, FAEHRT: R - 0.8, R };
})(window);
