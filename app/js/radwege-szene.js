/* Station 12 Radwege: zwei Straßen mit Radweg. Baut auf wege-szene.js auf, Maße in Metern.
   Der Fuchs fährt nach Norden (-z), rechts von ihm ist +x.
   platz('rechts')    Radweg rechts neben der Straße. Der Reihe nach: eine Seitenstraße (z = 0), eine Ausfahrt (AUSFAHRT.rechts), dann endet der Radweg (ENDE)
   platz('links')     Radweg nur auf der linken Seite, er beginnt bei BEGINN. Dahinter kommt links eine Ausfahrt (AUSFAHRT.links)
   wege([[95, 'geh']])  Straße ohne Radweg, daneben ein Gehweg (aus wege-szene.js)
   beschildert(wie)   Schilder zum Platz. Bei 'links': 'gegen' = das Schild zeigt zu den Entgegenkommenden, 'fuer' = es zeigt zum Fuchs
   ebene(x, z)        Höhe der Fahrbahn oder des Wegs, danach richten sich Fuchs und Autos
   blickfeld(x, z, dreh, mitte, art)   Fächer am Boden vor einem Auto. mitte in Grad: minus = links
   An der Seitenstraße ist der Radweg eine Furt mit unterbrochenen Linien, vor der Ausfahrt läuft er durch */
(function (global) {
  'use strict';
  const T = global.THREE, G = Math.PI / 180, { R } = global.RadlVorfahrt.MASSE, HOCH = global.RadlWegeSzene.HOCH, GEH = 2.4, L = 95;
  const ASPHALT = '#5f6772', WEG = '#f3e3c3', GRAS = '#a5d95f', KANTE = '#40525e', ROT = '#c9705c', HELL = '#ead6b0', PFLASTER = '#cfc8b8', FUGE = '#b3ab99', ZIEGEL = '#e8825f';
  const V0 = 4.25, V1 = 6.25, L1 = -6.65, FURT = 3.75, RAMPE = 6.9;           // Radweg rechts 2 m breit, der linke für beide Richtungen 2,4 m. Furt über die Seitenstraße
  const AUSFAHRT = { rechts: -17, links: -2 }, B = 2.1, ENDE = -28, BEGINN = 26; // B: halbe Breite einer Ausfahrt
  const MITTE = { strasse: 2.45, rad: (V0 + V1) / 2, links: -4.95 };          // auf dem linken Radweg fährt der Fuchs rechts
  const klemm = t => Math.max(0, Math.min(1, t));

  class Radwege extends global.RadlWegeSzene {
    weitereOrte() { return { wege: () => this.strassenzug(), rechts: () => this.radwegRechts(), links: () => this.radwegLinks() }; }

    // ---------- Bauteile
    keil(x0, x1, z0, z1, [a, b, c, d], farbe) { // schräge Fläche, Höhen an den Ecken: x0z0, x1z0, x0z1, x1z1
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([x0, a, z0, x0, c, z1, x1, b, z0, x1, b, z0, x0, c, z1, x1, d, z1], 3)); g.computeVertexNormals();
      const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: farbe, side: T.DoubleSide })); m.receiveShadow = true; this.szene.add(m);
    }
    form(punkte, farbe, y, dick = 0) { // Fläche oder Platte aus Eckpunkten [x, z]
      const s = new T.Shape(punkte.map(p => new T.Vector2(...p))), g = dick ? new T.ExtrudeGeometry(s, { depth: dick, bevelEnabled: false }) : new T.ShapeGeometry(s); g.rotateX(Math.PI / 2);
      const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: farbe, side: T.DoubleSide })); m.position.y = y; m.receiveShadow = true; this.szene.add(m);
    }
    bord(punkte, y = HOCH) { const k = punkte.slice(1).map((p, i) => new T.TubeGeometry(new T.LineCurve3(new T.Vector3(punkte[i][0], y, punkte[i][1]), new T.Vector3(p[0], y, p[1])), 1, 0.03, 5)); this.szene.add(new T.Mesh(T.mergeGeometries(k), new T.MeshBasicMaterial({ color: KANTE }))); }
    fahrbahn(ohne = 0) { const f = this.flaeche(460, 460, GRAS, 0, 0, 0); f.renderOrder = -1; f.material.depthWrite = false; this.flaeche(2 * R, 2 * L, ASPHALT, 0, 0, 0.02); for (let z = -78; z < 84; z += 9) if (Math.abs(z) > ohne) this.flaeche(0.14, 3, '#ffffff', 0, z, 0.035); }
    garage(x, z, q) { // q = 1: Haus rechts der Straße, das Tor schaut zur Straße
      const t = (a, b, c, f, X, y, rand = 0.04, rund = 0.05) => this.quader(a, b, c, f, rand, this.fest, rund, '#5b7d92').position.set(X, y, z); t(5.4, 2.9, 4.6, '#fdf8ea', x, 1.45); t(5.9, 0.22, 5.1, '#5b93c0', x, 2.98); t(0.1, 2.2, 3.1, '#8fa9b8', x - q * 2.73, 1.1, 0.03, 0.02); for (const y of [0.55, 1.1, 1.65]) t(0.03, 0.04, 3, '#5b7d92', x - q * 2.8, y, 0, 0.01);
    }
    einfahrt(x0, x1, z) { this.platte3(Math.min(x0, x1), Math.max(x0, x1), z - B + 0.2, z + B - 0.2, PFLASTER, 0.1); const q = Math.sign(x1 - x0); for (let x = x0 + q * 0.7; q * x < q * x1; x += q * 0.8) this.platte3(x, x + 0.05, z - B + 0.2, z + B - 0.2, FUGE, 0.105); }

    // ---------- Radweg rechts
    radwegRechts() {
      const A = AUSFAHRT.rechts, E = R + 2.5; this.fahrbahn(7); this.platte3(-R - GEH, -R, -L, L, WEG, HOCH); this.bord([[-R, -L], [-R, L]]);
      this.flaeche(L - R, 2 * R, ASPHALT, (L + R) / 2, 0, 0.019); this.flaeche(V1 - R, 2 * E, ASPHALT, (V1 + R) / 2, 0, 0.018); // Seitenstraße mit runden Ecken
      for (const q of [-1, 1]) {
        const bogen = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.acos(0.6); bogen.push([E - 2.5 * Math.cos(a), q * (E - 2.5 * Math.sin(a))]); } // bis zum Radweg, dort ist der Bordstein ganz abgesenkt
        const ende = q > 0 ? L : A + B; this.form([[R, ende], ...bogen, [V0, ende]], GRAS, HOCH, HOCH); this.bord([[R, ende], ...bogen]); this.bord([[V1, q * R], [L, q * R]], 0.05);
      }
      this.platte3(V0, V1, RAMPE, L, ROT, HOCH); this.keil(V0, V1, FURT, RAMPE, [0.032, 0.032, HOCH, HOCH], ROT); this.flaeche(V1 - V0, 2 * FURT, ROT, MITTE.rad, 0, 0.028); this.keil(V0, V1, -RAMPE, -FURT, [HOCH, HOCH, 0.032, 0.032], ROT);
      for (const x of [V0 - 0.13, V1 + 0.13]) for (let z = -FURT + 0.25; z < FURT; z += 0.7) this.flaeche(0.25, 0.5, '#ffffff', x, z, 0.036); // Radfahrerfurt: 50 cm Strich, 20 cm Lücke
      this.platte3(V0, V1, ENDE + 3, -RAMPE, ROT, HOCH); // vor der Ausfahrt läuft der Radweg in voller Höhe durch
      this.keil(R, V0, A - B, A + B, [0.05, HOCH, 0.05, HOCH], HELL); this.bord([[R, A - B], [R, A + B]], 0.05); this.platte3(R, V0, ENDE, A - B, GRAS, HOCH); this.bord([[R, ENDE], [R, A - B]]); this.einfahrt(V1, 15.2, A); this.garage(18, A, 1);
      this.keil(V0, V1, ENDE, ENDE + 3, [0.032, 0.032, HOCH, HOCH], ROT); this.form([[R, ENDE], [V1, ENDE], [V1, ENDE - 1.4], [R, ENDE - 6]], ROT, 0.03); this.bord([[R, ENDE - 6], [R, ENDE]], 0.035); this.bord([[R, -L], [R, ENDE - 6]]); this.platte3(R, V1 + 4, -L, ENDE - 6, GRAS, HOCH); // Ende: abgesenkt und flach auf die Fahrbahn
      const S = Math.PI / 2; for (const h of [[15, 12.6, -S, 7, 5.6, ZIEGEL, 3], [15, 25, -S, 7, 5.6, undefined, 3], [15, 38, -S, 7, 5.6, ZIEGEL, 3], [15.4, -8.4, -S, 6, 5.6, ZIEGEL, 3], [15, -28.5, -S, 7, 5.6, undefined, 3], [15, -42, -S, 7, 5.6, ZIEGEL, 3], ...[33, 20, 7, -6, -19, -32, -45].map((z, i) => [-13, z, S, 7, 5.6, i % 2 ? undefined : ZIEGEL, 3])]) this.haus(...h);
      for (const [x, z, k] of [[9.6, 19, 0.95], [9.4, 32, 0.95], [9.4, -23.4, 0.85], [10, -36, 1], [-8.2, 26, 0.95], [-8.2, 13.5, 0.95], [-8.2, 0.5, 0.95], [-8.2, -12.5, 0.95], [-8.2, -25.5, 0.95], [-8.2, -38, 0.95]]) this.baum(x, z, k);
      for (const [x, z, k] of [[9.4, 8.2, 0.7], [8.6, -11.6, 0.6], [10.4, -13.9, 0.6], [10.2, -20.4, 0.6], [9.2, -31.5, 0.7], [-7.6, 7, 0.7], [-7.6, -5.6, 0.7], [-7.6, -19, 0.7], [-7.6, -31, 0.7]]) this.busch(x, z, k); this.rand(1);
    }

    // ---------- Radweg links
    radwegLinks() {
      const A = AUSFAHRT.links, S = Math.PI / 2, V = -V0; this.fahrbahn(); this.platte3(R, R + GEH, -L, L, WEG, HOCH); this.bord([[R, -L], [R, L]]);
      this.platte3(-R - GEH, -R, BEGINN, L, WEG, HOCH); this.bord([[-R, BEGINN], [-R, L]]); this.platte3(L1, V, -L, BEGINN, ROT, HOCH);
      this.keil(V, -R, BEGINN - 3.6, BEGINN, [HOCH, 0.05, HOCH, 0.05], ROT); this.bord([[-R, BEGINN - 3.6], [-R, BEGINN]], 0.05); // hier ist der Bordstein abgesenkt
      this.platte3(V, -R, A + B, BEGINN - 3.6, GRAS, HOCH); this.bord([[-R, A + B], [-R, BEGINN - 3.6]]); this.keil(V, -R, A - B, A + B, [HOCH, 0.05, HOCH, 0.05], HELL); this.bord([[-R, A - B], [-R, A + B]], 0.05); this.platte3(V, -R, -L, A - B, GRAS, HOCH); this.bord([[-R, -L], [-R, A - B]]);
      this.einfahrt(L1, -15.6, A); this.garage(-18.4, A, -1);
      for (const h of [[-15.4, 9, S, 7, 5.6, ZIEGEL, 3], [-15.4, 23, S, 7, 5.6, undefined, 3], [-14, 37, S, 7, 5.6, ZIEGEL, 3], [-15.4, -14, S, 7, 5.6, undefined, 3], [-15.4, -27, S, 7, 5.6, ZIEGEL, 3], ...[40, 27, 14, 1, -12, -25, -38].map((z, i) => [13.4, z, -S, 7, 5.6, i % 2 ? ZIEGEL : undefined, 3])]) this.haus(...h);
      for (const [x, z, k] of [[-10.8, 14.4, 0.9], [-10.4, 30, 0.95], [-10.4, -20.5, 0.95], [-10.4, -34, 1], [8.4, 33.5, 0.95], [8.4, 20.5, 0.95], [8.4, 7.5, 0.95], [8.4, -5.5, 0.95], [8.4, -18.5, 0.95], [8.4, -31.5, 0.95]]) this.baum(x, z, k);
      for (const [x, z, k] of [[-10.6, 4.6, 0.6], [-13, 3, 0.6], [-10.8, -6.8, 0.6], [-10.2, 27, 0.6], [7.9, 13, 0.7], [7.9, 0.5, 0.7], [7.9, -12, 0.7]]) this.busch(x, z, k); this.rand(1);
    }

    beschildert(wie) {
      if (this.wo === 'links') { this.tafel(['237'], L1 - 0.4, wie === 'gegen' ? BEGINN - 1.4 : BEGINN - 1.2, wie === 'gegen' ? 180 : 0); return; }
      for (const z of [16, -7.6]) this.tafel(['237'], V1 + 0.4, z, 0); this.tafel(['301'], 3.75, 21, 0); this.tafel(['205'], 7.6, -R - 0.7, 90); // Seitenstraße: Vorfahrt gewähren
    }
    platz(wo) { const o = super.platz(wo); this.teile = null; return o; }

    // ---------- Höhe von Straße und Wegen
    ebene(x, z) {
      const auf = (t, h = HOCH) => 0.03 + (h - 0.03) * klemm(t);
      if (this.wo === 'rechts') {
        if (x <= R) return 0.03; if (z < ENDE + 3) return z < ENDE - 6 ? HOCH : auf((z - ENDE) / 3); if (Math.abs(z) < RAMPE) return auf((Math.abs(z) - FURT) / (RAMPE - FURT));
        return Math.abs(z - AUSFAHRT.rechts) < B ? auf(x - R, x > V1 ? 0.1 : HOCH) : HOCH;
      }
      if (this.wo === 'links') return x >= -R ? x > R ? HOCH : 0.03 : auf(-R - x, x < L1 ? 0.1 : HOCH);
      return this.hoehe(x, z);
    }
    fahr(name, x, z, grad, brems) { super.fahr(name, x, z, grad, brems); if (x != null) this.autos[name].g.position.y = this.ebene(x, z) - 0.01; }
    blickfeld(x, z, dreh, mitte, art = 'wahl', weit = 56, r = 5) { const g = this.faecher(mitte, art, weit, r, 1); g.position.set(x, this.ebene(x, z), z); g.rotation.y = dreh * G; return g; }
  }
  global.RadlRadwegeSzene = Radwege; Object.assign(Radwege, { MITTE, AUSFAHRT, ENDE, BEGINN, FURT, V0, V1, L1 });
})(window);
