/* Station 10 Fußgänger: eine lange Straße mit zwei Orten. Der Fuchs fährt nach Osten (+x), rechts von ihm ist +z. Maße in Metern, Bordstein bei z = 3,25.
   Ort 1, x = 0: Zebrastreifen über die ganze Fahrbahn, x von -2 bis 2.
   Ort 2, ab x = 56: gemeinsamer Geh- und Radweg rechts neben der Fahrbahn, 3 m breit, dazu eine Bushaltestelle bei x = BUS.
   Baut auf stations-szene.js auf. Neu:
   mensch(name, x, z, grad, weg, gang)   grad 0 Osten, 90 Norden, 180 Westen, 270 Süden. weg = gegangene Meter, gang 0 bis 1. Ohne x verschwindet die Figur. Namen: MENSCHEN
   bus(x, tuer)                          Linienbus, tuer 0 = zu, 1 = offen. Ohne x verschwindet er
   wagen(x, z), gegen(x), bremst(wer, an) rotes Auto in Richtung des Fuchses, blaues Auto entgegen, Bremslichter
   stelle({ ab, weit, gang, y })         zusätzlich absteigen und schieben (fuchs-raum.js), Höhe über der Straße
   Fachlich: StVO Zeichen 293 (Streifen und Lücken je 50 cm, hier 4 m lang), Zeichen 350, 240 und 224 */
(function (global) {
  'use strict';
  const T = global.THREE, G = Math.PI / 180, R = 3.25, GEH = 2.4, WEITE = 3, HOCH = 0.1;        // HOCH: Gehweg über der Straße, von den Reifen aus
  const HALT = -3.8, AUTO = -5.1, RAND = 3.85;                                               // Haltepunkte vor dem Zebrastreifen (Mitte des Fahrzeugs), so weit steht ein Mensch von der Straßenmitte weg
  const WEG = { von: 56, bis: 150, rechts: 5.35, links: 4 }, BUS = 90, TUER = [4.55, -0.55];   // Spur des Fuchses auf dem Weg, Mitte des Busses, Türen davon aus
  const MENSCHEN = {
    frau: { jacke: '#d9574f', zopf: true }, mann: { jacke: '#7a5bb5', haar: '#5a3a22' }, oma: { jacke: '#3d8f86', haar: '#d9dde0', hose: '#6b5a7a', k: 0.94 }, herr: { jacke: '#e0a02e', haar: '#2f2622', hose: '#39464f' },
    kind: { k: 0.74, jacke: '#f0a63a', tasche: '#2f7fa8', haar: '#3a2a20' }, junge: { k: 0.76, jacke: '#4f9d4a', tasche: '#c9503f', haar: '#8a5a2c' }
  };
  // Zeichen 224 Haltestelle, nach StVO Anlage 2 gezeichnet: gelbe Scheibe, grüner Rand, grünes H
  global.RadlSchilderBilder['224'] ||= '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><circle cx="300" cy="300" r="298" fill="#f7ba0b"/><circle cx="300" cy="300" r="255" fill="none" stroke="#006f3d" stroke-width="54"/><path d="M190 150h62v116h96V150h62v300h-62V324h-96v126h-62z" fill="#006f3d"/></svg>';

  class Fussgaenger extends global.RadlStationsSzene {
    constructor(ziel) { super(ziel, { leitlinie: true }); }
    strasse() {
      super.strasse();
      for (let z = -3; z <= 3; z++) this.flaeche(4, 0.5, '#ffffff', 0, z, 0.04);
      const platte = (b, h, t, f, x, z) => { const m = new T.Mesh(new T.RoundedBoxGeometry(b, h, t, 1, 0.001), new T.MeshLambertMaterial({ color: f })); m.position.set(x, h / 2, z); m.receiveShadow = true; this.szene.add(m); };
      for (const q of [-1, 1]) for (let i = 0; i < 6; i++) this.flaeche(4, 0.055, '#fffaf0', 0, q * (R + 0.2 + i * 0.11), 0.137); // geriffelte Platten für blinde Menschen
      platte(WEG.bis - WEG.von, 0.13, WEITE - GEH + 0.01, '#f3e3c3', (WEG.von + WEG.bis) / 2, R + GEH + (WEITE - GEH) / 2);
    }
    kulisse() {
      super.kulisse(); const S = Math.PI, Z = '#e8825f'; this.haus(9.5, 9.6, S, 7, 5.6, Z, 2); this.baum(-6.8, 8.4, 0.95); this.busch(-3.6, 7.3, 0.7); this.haus(-13, -10, 0, 7, 5.6, Z, 2.4); this.baum(14.6, 8, 0.9);
      for (const [x, z, d, f] of [[62.5, 13.6, S], [99, 13.6, S], [110.5, 13.4, S, Z], [122, 13.6, S], [103, -12, 0, Z], [115, -12, 0], [127, -12, 0, Z], [56, -12, 0], [75, -13.5, 0, Z]]) this.haus(x, z, d, 7, 6, f, 3.4);
      for (const [x, z, k] of [[69.5, 9.6, 0.95], [80, 17, 1.2], [87, 18, 1.3], [104.6, 9.4, 0.95], [116.2, 9.4, 1], [128, 9.2, 1], [96, -9.4, 1.1], [109, -8.6, 1], [121, -8.8, 1.1], [134, -9, 1.1], [135, 10, 1.2]]) this.baum(x, z, k);
      for (const [x, z, k] of [[59, 7.4, 0.7], [66.6, 7.5, 0.6], [107.6, 7.6, 0.65], [113.4, 7.7, 0.7], [125, 7.6, 0.7]]) this.busch(x, z, k); this.haeuschen();
    }
    haeuschen() { // Wartehäuschen neben dem Weg, offen zur Straße. Es steht vor der Bustür, damit man die Türen sieht
      const x = BUS + 8.2, z = R + WEITE + 0.25, g = this.fest, P = '#4d7f8c'; this.quader(4.6, 0.12, 1.7, '#e9dcc0', 0.02, g, 0.02).position.set(x, 0.06, z + 0.85);
      for (const a of [-2.1, 2.1]) for (const b of [0.15, 1.5]) this.quader(0.09, 2.35, 0.09, P, 0.015, g, 0.02).position.set(x + a, 1.25, z + b); this.quader(4.7, 0.14, 1.85, P, 0.02, g, 0.05).position.set(x, 2.48, z + 0.82);
      this.quader(4.1, 1.75, 0.04, '#cfe9f2', 0.015, g, 0.01).position.set(x, 1.3, z + 1.5); this.quader(0.04, 1.75, 1.2, '#cfe9f2', 0.015, g, 0.01).position.set(x + 2.1, 1.3, z + 0.82); this.quader(2.6, 0.09, 0.42, '#c98f4c', 0.015, g, 0.03).position.set(x, 0.58, z + 1.15); for (const a of [-1, 1]) this.quader(0.08, 0.42, 0.34, P, 0.01, g, 0.02).position.set(x + a, 0.33, z + 1.15);
    }

    // ---------- Fuchs: kann absteigen und schieben
    fuchsBauen() { this.fuchs = global.RadlFuchsRaum({ lose: true, arme: true, schiebt: true }); this.szene.add(this.fuchs); this.haltung = { ...global.RadlStationsSzene.RUHE, ab: 0, weit: 0, gang: 0, y: 0 }; }
    stelle(neu) { const h = Object.assign(this.haltung, neu), f = this.fuchs; f.userData.zuFuss(h.ab, h.weit, h.gang); super.stelle({}); f.position.y = 0.03 + h.y; }

    // ---------- Menschen, Autos, Bus
    anfang() {
      const rot = { g: this.auto, r: this.raeder, b: this.bremslicht, k: this.karosse, w: this.autoWerte }; this.autoBauen(); this.blau = { g: this.auto, r: this.raeder, b: this.bremslicht };
      this.blau.g.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHexString() === 'e8413a') m.material.color.set('#3a7bc8'); }); this.blau.g.rotation.y = Math.PI; this.blau.g.visible = false;
      Object.assign(this, { auto: rot.g, raeder: rot.r, bremslicht: rot.b, karosse: rot.k, autoWerte: rot.w }); this.rot = rot;
      this.extra = new T.Group(); this.szene.add(this.extra); this.leute = []; this.menschen = {}; const bauen = global.RadlSchilderwelt.Kreuzung.prototype.person;
      for (const [n, f] of Object.entries(MENSCHEN)) { const p = this.menschen[n] = bauen.call(this, 0, 0, f); this.leicht(p.g); p.g.visible = false; }
      this.wagenBauen(); this.busBauen(); super.anfang();
    }
    leicht(g) { const glieder = g.children.filter(c => !c.isMesh), k = g.scale.x; for (const e of glieder) { g.remove(e); const p = e.position.clone(), r = e.rotation.clone(); e.position.set(0, 0, 0); e.rotation.set(0, 0, 0); global.RadlFuchsRaum.verschmelzen(e); e.position.copy(p); e.rotation.copy(r); } g.scale.setScalar(1); global.RadlFuchsRaum.verschmelzen(g); g.scale.setScalar(k); g.add(...glieder); } // Körper und jedes Glied zu je zwei Netzen
    mensch(name, x, z, grad = 0, weg = 0, gang = 0) {
      const m = this.menschen[name]; m.g.visible = x != null; if (name === 'frau') this.kinderwagen.visible = false; if (x == null) { this.schatten(); return; }
      m.g.position.set(x, Math.abs(z) < R ? 0.03 : 0.13, z); m.g.rotation.y = grad * G; m.gehen(weg / 0.62 * Math.PI, 0.42 * gang); this.schatten();
    }
    mitWagen(name, x, z, grad, weg, gang) { this.mensch(name, x, z, grad, weg, gang); const a = grad * G, w = this.kinderwagen; w.visible = true; w.position.set(x + Math.cos(a) * 0.85, 0.13, z - Math.sin(a) * 0.85); w.rotation.y = a; }
    wagenBauen() { // Kinderwagen, vorn ist +x
      const g = this.kinderwagen = new T.Group(), wanne = new T.CapsuleGeometry(0.2, 0.42, 8, 20); wanne.rotateZ(Math.PI / 2); this.teil(wanne, '#2f7fa8', 0.013, g).position.set(0.05, 0.72, 0); const dach = new T.SphereGeometry(0.25, 24, 14, 0, 6.3, 0, 1.6); this.teil(dach, '#256788', 0.013, g).position.set(-0.12, 0.82, 0);
      for (const s of [-1, 1]) { for (const x of [-0.22, 0.32]) { const r = new T.CylinderGeometry(0.14, 0.14, 0.05, 22); r.rotateX(Math.PI / 2); this.teil(r, '#39464f', 0.01, g).position.set(x, 0.14, s * 0.22); } const st = this.quader(0.03, 0.62, 0.03, '#8b979f', 0.008, g, 0.01); st.position.set(-0.3, 0.72, s * 0.17); st.rotation.z = 0.55; const b = this.quader(0.03, 0.5, 0.03, '#8b979f', 0.008, g, 0.01); b.position.set(0.05, 0.4, s * 0.2); b.rotation.z = -0.8; }
      this.quader(0.04, 0.04, 0.4, '#39464f', 0.008, g, 0.015).position.set(-0.47, 1, 0); global.RadlFuchsRaum.verschmelzen(g); this.szene.add(g); g.visible = false;
    }
    gegen(x) { const a = this.blau; a.g.visible = x != null; if (x == null) { this.schatten(); return; } a.g.position.set(x, 0.02, -1.65); for (const w of a.r) w.rotation.z = x / 0.36; this.schatten(); }
    bremst(wer, an) { for (const b of this[wer].b) b.material.color.set(an ? '#ff2f26' : '#a11d1c'); }

    busBauen() { // 12 m lang, 2,55 m breit, 3 m hoch. Vorn ist +x, die Türen sind rechts (+z)
      const g = this.linie = new T.Group(), B = 2.55, P = '#2b8f86', W = '#fdf8ea', GLAS = '#a9d8ea', q = (b, h, t, f, x, y, z, rand = 0.02, rund = 0.03) => { this.quader(b, h, t, f, rand, g, rund).position.set(x, y, z); };
      q(12, 1.05, B, P, 0, 0.85, 0, 0.03, 0.12); q(11.96, 1.75, B - 0.06, W, 0, 2.15, 0, 0.03, 0.16); q(8, 0.18, 1.7, '#d9dfe2', -0.6, 3.06, 0, 0.02, 0.06);
      q(0.05, 1.3, B - 0.4, GLAS, 5.99, 2.05, 0); q(0.05, 0.28, 1.7, '#22303a', 5.99, 2.85, 0, 0.01); q(0.05, 0.85, B - 0.6, GLAS, -5.99, 2.25, 0); q(0.05, 0.24, 0.8, '#22303a', -5.99, 2.86, 0, 0.01); q(0.05, 0.13, 0.54, '#ffffff', -6.02, 0.62, 0, 0.012);
      for (const s of [-1, 1]) { q(0.06, 0.42, 0.18, '#b3201f', -6, 1.05, s * 1.08, 0.012); q(0.06, 0.2, 0.36, '#fff6cf', 6, 0.78, s * 0.92, 0.012); q(0.1, 0.42, 0.2, '#39464f', 5.95, 2.25, s * 1.42, 0.012); }
      for (let i = 0; i < 6; i++) q(1.62, 0.95, 0.05, GLAS, -4.85 + i * 1.86, 2.12, -B / 2, 0.016); for (const x of [-4.85, -2.75, 1.35, 3.0]) q(x === 3 ? 1.3 : 1.62, 0.95, 0.05, GLAS, x, 2.12, B / 2, 0.016);
      for (const s of [-1, 1]) for (const x of [-3.6, 2.7]) for (const [r, d, f] of [[0.47, 0.28, '#2b343b'], [0.25, 0.31, '#d5dde2']]) { const w = new T.CylinderGeometry(r, r, d, 28); w.rotateX(Math.PI / 2); this.teil(w, f, 0.02, g).position.set(x, 0.47, s * (B / 2 - 0.12)); }
      for (const x of TUER) { q(1.36, 2.22, 0.05, '#33434d', x, 1.5, B / 2 + 0.012, 0.02, 0.01); q(1.2, 0.07, 0.07, '#ffd21a', x, 0.42, B / 2 + 0.02, 0.008, 0.01); q(0.05, 1.3, 0.05, '#ffd21a', x + 0.45, 1.5, B / 2 + 0.045, 0, 0.02); } // Türöffnung mit gelber Kante und Haltestange
      global.RadlFuchsRaum.verschmelzen(g); g.children[0].receiveShadow = true; this.fluegel = [];
      for (const x of TUER) for (const s of [-1, 1]) { const f = new T.Group(); this.quader(0.62, 2.14, 0.05, P, 0.016, f, 0.02); this.quader(0.44, 1.6, 0.06, GLAS, 0.012, f, 0.02).position.y = 0.12; global.RadlFuchsRaum.verschmelzen(f); f.userData = { x: x + s * 0.325, s }; g.add(f); this.fluegel.push(f); }
      this.szene.add(g); g.visible = false;
    }
    bus(x, tuer = 0) { // Die Türflügel schwenken nach außen und schieben sich zur Seite
      const g = this.linie; g.visible = x != null; if (x == null) { this.schatten(); return; } g.position.set(x, 0, 1.85); for (const f of this.fluegel) f.position.set(f.userData.x + f.userData.s * 0.6 * Math.max(0, tuer * 1.25 - 0.25), 1.5, 1.275 + 0.05 + 0.07 * Math.min(1, tuer * 4)); this.schatten();
    }
    wegraeumen() { super.wegraeumen(); this.nach = null; if (!this.menschen) return; for (const n in this.menschen) this.mensch(n); this.kinderwagen.visible = false; this.gegen(); this.bus(); this.bremst('rot', false); this.bremst('blau', false); Object.assign(this.haltung, { ab: 0, weit: 0, gang: 0, y: 0 }); }
    malen() { super.malen(); if (this.nach) this.nach(); }

    schilder() { // nach RadlSchilderwelt.laden()
      if (this.beschildert) return; this.beschildert = true; const auf = (...p) => global.RadlSchilderwelt.Kreuzung.prototype.schild.call(this, ...p);
      auf(['350-10'], -2.35, R + GEH - 0.2, -90); auf(['350-10'], 2.35, -R - GEH + 0.2, 90); // am hinteren Rand des Gehwegs, dort verdecken sie niemanden
      auf(['240'], WEG.von + 3, R + WEITE + 0.35, -90); auf(['224'], BUS + 6.3, R + 0.35, -90); this.schatten();
    }
  }
  global.RadlFussgaenger = Fussgaenger; Object.assign(Fussgaenger, { MENSCHEN, MASSE: { R, HALT, AUTO, RAND, WEG, BUS, TUER, HOCH, FAEHRT: R - 0.8, SPUR: 1.65 } });
})(window);
