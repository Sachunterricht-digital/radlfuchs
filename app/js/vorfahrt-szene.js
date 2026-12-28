/* Station 4 Rechts vor Links: Kreuzung und Einmündung ohne Ampel und Schilder, dazu eine Ausfahrt und ein Feldweg. Baut auf links-szene.js auf, Maße in Metern.
   Norden ist -z und liegt in der Ansicht von oben immer oben im Bild. Jedes Fahrzeug kommt aus einer Straße: s = von unten, o = von rechts, n = von oben, w = von links im Bild.
   Rechts heißt immer rechts vom Fahrzeug aus: s sieht rechts o, o sieht n, n sieht w, w sieht s (RECHTS).
   platz(art, ohne)           'kreuzung' | 'einmuendung' | 'ausfahrt' | 'feldweg'. ohne: welche Straße an der Einmündung fehlt
   punkt(arm, vor, seite)     Ort aus der Sicht eines Fahrzeugs: vor = Meter ab der Mitte der Kreuzung in Fahrtrichtung, seite = Meter nach rechts
   weg(wer, arm, ziel)        Weg vom Haltepunkt über die Kreuzung, ziel 'gerade' oder 'links'
   setze(wer, arm, vor)       stellt Fuchs oder Fahrzeug auf seine Spur. aufWeg(wer, weg, m, ziel): fährt auf dem Weg, wer abbiegt, blinkt
   fort(wer)                  nimmt ein Fahrzeug weg
   rechts(arm, deckung)       färbt die Straße rechts von einem Fahrzeug gelb
   tafel(namen, x, z, dreh)   Verkehrszeichen, tafelnWeg() räumt sie ab. Vorher RadlSchilderwelt.laden() abwarten
   nach                       Funktion nach jedem gemalten Bild, damit Beschriftungen an ihrem Platz bleiben */
(function (global) {
  'use strict';
  const T = global.THREE, G = Math.PI / 180, { R, RECHTS: SPUR_RAD, SPUR } = global.RadlLinks.MASSE, { Weg } = global.RadlLinks, GEH = 2.4;
  const WEG = '#f3e3c3', GRAS = '#a5d95f', ASPHALT = '#5f6772', KANTE = '#40525e', ZIEGEL = '#e8825f';
  const DREH = { w: 0, s: 90, o: 180, n: 270 }, RECHTS = { s: 'o', o: 'n', n: 'w', w: 's' };
  const HALT = { fuchs: 7.4, rot: 8.4, blau: 8.4, gelb: 8.4, lieferwagen: 9.1 };        // Haltepunkt vor der Mitte der Kreuzung, alle stehen mit der Spitze auf gleicher Höhe
  const HALB = { fuchs: 0.95, rot: 2.1, blau: 2.1, gelb: 2.1, lieferwagen: 2.72 };       // halbe Länge
  const AUTOS = { rot: 'hinten', blau: 'vorn', gelb: 'quer', lieferwagen: 'lieferwagen' };

  class Vorfahrt extends global.RadlLinks {
    constructor(ziel) { super(ziel, { ampel: false }); }
    phase() { /* keine Ampel */ }
    schmelzen() {
      super.schmelzen(); const bauen = tun => { this.fest = new T.Group(); this.szene.add(this.fest); tun(); global.RadlSzene.prototype.schmelzen.call(this); const g = new T.Group(); for (const o of [...this.szene.children]) if (!o.isLight && !this.wolken.includes(o) && !Object.values(this.orte).includes(o)) g.add(o); this.szene.add(g); return g; };
      for (const [name, tun] of Object.entries(this.weitereOrte())) this.orte[name] = bauen(tun);
    }
    weitereOrte() { return { ausfahrt: () => this.ausfahrt(), feldweg: () => this.feldweg() }; } // Station 6 baut hier andere Orte (wege-szene.js)
    anfang() {
      super.anfang(); global.RadlHindernis.prototype.lieferwagen.call(this); const g = this.szene.children[this.szene.children.length - 1]; g.userData.blinker = []; g.visible = false; this.autos.lieferwagen = { g, r: [], b: [] };
      this.tafeln = new T.Group(); this.szene.add(this.tafeln); this.platz('kreuzung');
    }
    fertigGruppe(g) { return global.RadlHindernis.prototype.fertigGruppe.call(this, g); }
    wegraeumen() { this.nach = null; super.wegraeumen(); if (this.tafeln) { this.tafelnWeg(); this.fort('lieferwagen'); } }
    malen() { super.malen(); if (this.nach) this.nach(); }

    // ---------- Zwei gerade Straßen, der Fuchs kommt von unten. Rechts mündet etwas, das keine Straße ist
    gerade() { const f = this.flaeche(460, 460, GRAS, 0, 0, 0); f.renderOrder = -1; f.material.depthWrite = false; this.flaeche(2 * R, 190, ASPHALT, 0, 0, 0.02); }
    platte3(x0, x1, z0, z1, farbe, hoch) { const m = new T.Mesh(new T.RoundedBoxGeometry(x1 - x0, hoch, z1 - z0, 1, 0.001), new T.MeshLambertMaterial({ color: farbe })); m.position.set((x0 + x1) / 2, hoch / 2, (z0 + z1) / 2); m.receiveShadow = true; this.szene.add(m); return m; }
    ausfahrt() { // Der Gehweg läuft durch, vor der Ausfahrt ist der Bordstein abgesenkt
      const S = Math.PI, B = 2.1, L = 95; this.gerade(); this.platte3(-R - GEH, -R, -L, L, WEG, 0.13); this.platte3(R, R + GEH, B, L, WEG, 0.13); this.platte3(R, R + GEH, -L, -B, WEG, 0.13); this.platte3(R, R + GEH, -B, B, '#ead6b0', 0.045);
      for (const [x, a, b, y] of [[-R, -L, L, 0.13], [R, B, L, 0.13], [R, -L, -B, 0.13], [R, -B, B, 0.05]]) { const k = new T.Mesh(new T.RoundedBoxGeometry(0.06, 0.05, b - a, 1, 0.001), new T.MeshBasicMaterial({ color: KANTE })); k.position.set(x, y, (a + b) / 2); this.szene.add(k); }
      this.platte3(R + GEH, 15.2, -B + 0.2, B - 0.2, '#cfc8b8', 0.05); for (let x = R + GEH + 0.7; x < 15; x += 0.8) this.platte3(x, x + 0.05, -B + 0.2, B - 0.2, '#b3ab99', 0.055); // Pflaster vor der Garage
      this.quader(5.4, 2.9, 4.6, '#fdf8ea', 0.04, this.fest, 0.05, '#5b7d92').position.set(18, 1.45, 0); this.quader(5.9, 0.22, 5.1, '#5b93c0', 0.04, this.fest, 0.05, '#5b7d92').position.set(18, 2.98, 0); this.quader(0.1, 2.2, 3.1, '#8fa9b8', 0.03, this.fest, 0.02, '#5b7d92').position.set(15.27, 1.1, 0); for (const y of [0.55, 1.1, 1.65]) this.quader(0.03, 0.04, 3, '#5b7d92', 0, this.fest, 0.01).position.set(15.2, y, 0);
      for (const q of [-1, 1]) for (let i = 0; i < 6; i++) this.busch(R + GEH + 1.4 + i * 1.5, q * (B + 0.75), 0.62); // niedrige Hecken
      for (const h of [[13, -11, -S / 2, 7, 5.6, ZIEGEL, 3], [13, 12.5, -S / 2, 7, 5.6, undefined, 3], [13, 25, -S / 2, 7, 5.6, ZIEGEL, 3], [13, -24, -S / 2, 7, 5.6, undefined, 3], [-13, -4, S / 2, 7, 5.6, ZIEGEL, 3], [-13, -17, S / 2, 7, 5.6, undefined, 3], [-13, 9, S / 2, 7, 5.6, undefined, 3], [-13, -30, S / 2, 7, 5.6, ZIEGEL, 3]]) this.haus(...h);
      for (const [x, z, k] of [[8.2, -17.4, 1], [8.2, 18.6, 1], [-8.2, -10.5, 0.95], [-8.2, 2.6, 0.9], [-8.4, -23.4, 1], [8.4, -31, 1.1], [-8.4, 16, 1]]) this.baum(x, z, k); this.rand(1);
    }
    feldweg() { // unbefestigter Weg zwischen Feldern: braune Fahrspuren, dazwischen Gras
      this.gerade(); const B = 1.5; for (const q of [-1, 1]) this.flaeche(0.12, 190, '#ffffff', q * (R - 0.2), 0, 0.034);
      this.flaeche(46, 2 * B + 0.7, '#c9a873', R + 23, 0, 0.012); this.flaeche(44, 0.75, '#93c653', R + 24.6, 0, 0.02);
      for (let i = 0; i < 60; i++) { const s = new T.IcosahedronGeometry(0.06 + this.zufall() * 0.07, 0); this.teil(s, '#a58455', 0, this.fest).position.set(R + 0.4 + this.zufall() * 30, 0.03, (this.zufall() < 0.5 ? -1 : 1) * (0.55 + this.zufall() * 1.1)); }
      for (const [z0, z1, a, b] of [[2.9, 36, '#e9c95d', '#d9b548'], [-36, -2.9, '#8fbf52', '#7fae45']]) { this.flaeche(44, z1 - z0, a, R + 25.6, (z0 + z1) / 2, 0.012); for (let z = z0 + 0.8; z < z1; z += 1.6) this.flaeche(44, 0.55, b, R + 25.6, z, 0.022); }
      for (const [x, z, k] of [[5.6, -13, 1], [5.8, 17, 1], [-6.4, -4, 1.1], [-7, 7, 1], [-6.6, -17, 1.1], [-7, -30, 1.1], [6, -27, 1.1], [-7.4, 20, 1]]) this.baum(x, z, k); for (const [x, z] of [[-5.6, 1.6], [-5.8, -10], [5.2, 9], [-5.6, 13]]) this.busch(x, z, 0.8); this.rand(1.4);
    }
    rand(k) { for (let i = 0; i < 26; i++) { const x = -58 + i * 4.6 + this.zufall() * 2; if (Math.abs(x) > 6) this.baum(x, -46 - this.zufall() * 10, (1.1 + this.zufall() * 0.5) * k, 2); } global.RadlSchilderwelt.Kreuzung.prototype.huegel.call(this); }

    platz(art, ohne = 's') { this.orte.einmuendung.rotation.y = { s: 0, o: 90, n: 180, w: 270 }[ohne] * G; this.ohne = art === 'kreuzung' ? '' : ohne; this.ort(art); }

    // ---------- Fahrzeuge
    punkt(arm, vor, seite) { const a = DREH[arm] * G, c = Math.cos(a), s = Math.sin(a); return [vor * c + seite * s, -vor * s + seite * c]; }
    weg(wer, arm, ziel = 'gerade', ab = -HALT[wer], bis = 30) { const q = wer === 'fuchs' ? SPUR_RAD : SPUR; return Weg((ziel === 'links' ? [[ab, q], [q, q], [q, -bis]] : [[ab, q], [bis, q]]).map(p => this.punkt(arm, ...p)), 5); }
    setze(wer, arm, vor = -HALT[wer], mehr) { const [x, z] = this.punkt(arm, vor, wer === 'fuchs' ? SPUR_RAD : SPUR); if (wer === 'fuchs') this.stelle({ x, z, dreh: DREH[arm], weg: vor, ...mehr }); else this.fahr(AUTOS[wer], x, z, DREH[arm], mehr); }
    aufWeg(wer, weg, m, ziel, mehr) { const p = weg.bei(m); if (wer === 'fuchs') this.stelle({ ...p, weg: m, ...mehr }); else { this.fahr(AUTOS[wer], p.x, p.z, p.dreh); if (ziel === 'links') this.blinken(this.autos[AUTOS[wer]].g, m, [-99, 13], null, 0); } }
    fort(wer) { if (wer !== 'fuchs') this.fahr(AUTOS[wer]); }
    standort(wer) { const p = wer === 'fuchs' ? this.fuchs.position : this.autos[AUTOS[wer]].g.position; return { x: p.x, z: p.z }; }
    rechts(arm, deckung = 0.8) { const a = RECHTS[arm]; if (a === this.ohne) return null; const p = this.punkt(a, -R - 0.15, -R + 0.1), q = this.punkt(a, -24, R - 0.1); return this.band(Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), '#ffd21a', deckung, 0.045); }

    // ---------- Schilder
    tafel(namen, x, z, dreh) { const e = this.extra; this.extra = this.tafeln; global.RadlSchilderwelt.Kreuzung.prototype.schild.call(this, namen, x, z, dreh); this.extra = e; }
    tafelnWeg() { this.tafeln.traverse(m => { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); this.tafeln.clear(); }
  }
  global.RadlVorfahrt = Vorfahrt; Vorfahrt.MASSE = { R, SPUR, SPUR_RAD, HALT, HALB, DREH, RECHTS };
})(window);
