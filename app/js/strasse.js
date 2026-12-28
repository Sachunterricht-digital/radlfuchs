/* Kleine Straße und Platz für die Übung Perspektivwechsel. Baut auf szene.js auf, Maße in Metern, x zeigt nach Osten, z nach Süden.
   Rechtsverkehr: Nach Osten fährt man auf der Südseite (+z), nach Westen auf der Nordseite (-z).
   Alle Ansichten kommen aus dieser einen Szene, darum passen rechts und links immer zusammen.
   opt.lage: wo Haus, Baum, Fuchs und Auto stehen, für die falschen Auswahlbilder */
(function (global) {
  'use strict';
  const T = global.THREE, G = Math.PI / 180;
  const ASPHALT = '#5f6772', WEG = '#f3e3c3', GRAS = '#a5d95f', ZIEGEL = '#e8825f', KANTE = '#40525e', PETROL = '#1f5b69', GELB = '#ffd21a', PFEIL = '#11b4c8';
  const R = 3.25, GEHWEG = 2.4, SPUR = 1.65, PLATZ = { x: 0, z: 76, b: 13, t: 8 }; // Platz: Mitte, halbe Breite und Tiefe
  const LAGE = { haus: -1, hx: -0.3, bx: 6.6, fuchs: -3.5, auto: 3.4 };            // haus -1: Nordseite, 1: Südseite

  class Strasse extends global.RadlSzene {
    constructor(ziel, opt = {}) {
      super(ziel, {}, Object.assign({ ampel: false }, opt)); this.lage = Object.assign({}, LAGE, opt.lage);
      this.zeiger = new T.Raycaster(); this.boden = new T.Plane(new T.Vector3(0, 1, 0), -0.2); this.r.shadowMap.autoUpdate = false;
      this.sonne = this.szene.children.find(l => l.isDirectionalLight); this.szene.add(this.sonne.target); this.zeichen(); this.anfang();
    }
    anfang() { this.fuchsNach(this.lage.fuchs); this.autoNach(this.lage.auto, -SPUR, 180); this.beleuchten(0, 0); }
    beleuchten(x, z) { this.sonne.target.position.set(x, 0, z); this.sonne.position.set(x - 22, 38, z + 20); this.r.shadowMap.needsUpdate = true; }

    // ---------- Gelände
    strasse() {
      const s = this.szene, P = PLATZ; this.flaeche(460, 460, GRAS, 0, 0, 0); this.flaeche(420, 2 * R, ASPHALT, 0, 0, 0.02);
      const kasten = (b, h, t, f, x, y, z, hell) => { const m = new T.Mesh(new T.RoundedBoxGeometry(b, h, t, 1, 0.001), hell ? new T.MeshBasicMaterial({ color: f }) : new T.MeshLambertMaterial({ color: f })); m.position.set(x, y, z); m.receiveShadow = true; s.add(m); };
      for (const q of [-1, 1]) { kasten(420, 0.13, GEHWEG, WEG, 0, 0.065, q * (R + GEHWEG / 2)); kasten(420, 0.05, 0.06, KANTE, 0, 0.12, q * R, true); }
      for (let x = -148.5; x < 150; x += 9) this.flaeche(3, 0.14, '#ffffff', x, 0, 0.035); // Leitlinie: 3 m Strich, 6 m Lücke
      // Platz ohne Straßenseiten: Hier hilft nur die Fahrtrichtung
      this.flaeche(2 * P.b + 2.4, 2 * P.t + 2.4, WEG, P.x, P.z, 0.02); this.flaeche(2 * P.b, 2 * P.t, ASPHALT, P.x, P.z, 0.035);
      for (const q of [-1, 1]) { this.flaeche(2 * P.b - 1.6, 0.14, '#ffffff', P.x, P.z + q * (P.t - 0.8), 0.05); this.flaeche(0.14, 2 * P.t - 1.6, '#ffffff', P.x + q * (P.b - 0.8), P.z, 0.05); }
    }
    kulisse() {
      const L = Object.assign({}, LAGE, this.opt.lage), P = PLATZ, S = Math.PI;
      this.haus(L.hx, L.haus * 9.3, L.haus < 0 ? 0 : S, 7, 5.6, undefined, 2); this.baum(L.bx, L.haus * 7.9, 0.95); this.busch(L.hx + 4.9, L.haus * 6.9, 0.7);
      this.busch(-9, -L.haus * 8, 0.9); this.busch(11, -L.haus * 7.4, 0.7);
      for (const [x, s, f] of [[-29, -1, ZIEGEL], [-41, -1], [-30, 1], [-43, 1, ZIEGEL], [31, -1], [43, -1, ZIEGEL], [30, 1], [43, 1]]) this.haus(x, s * 11.5, s < 0 ? 0 : S, 7, 6, f, 3);
      for (const [x, z, k] of [[-19, -9, 1.1], [-20, 9.4, 1], [-36, -8.4, 1], [-36, 8.6, 1.1], [20, -9.4, 1.1], [21, 9, 1], [37, -8.6, 1], [37, 8.8, 1.1]]) this.baum(x, z, k);
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) this.baum(s * (50 + i * 5), (i % 2 ? 1 : -1) * (9 + i * 1.6), 1.2 + this.zufall() * 0.5, 2);
      for (let i = 0; i < 24; i++) { const x = -50 + i * 4.4 + this.zufall() * 2; this.baum(x, -22 - this.zufall() * 13, 1.2 + this.zufall() * 0.6, 2); if (Math.abs(x) > 16 && i % 2) this.baum(x, 24 + this.zufall() * 8, 1.2 + this.zufall() * 0.5, 2); }
      // rund um den Platz, auf allen Seiten gleich
      for (const [a, b] of [[-11, 12], [-4, 12.6], [4, 12.2], [11, 12.8], [-20, 14], [20, 14]]) for (const q of [-1, 1]) this.baum(P.x + a * q, P.z + b * q, 1.05 + this.zufall() * 0.25, 2);
      for (const a of [-6, 0, 6]) for (const q of [-1, 1]) this.baum(P.x + q * (18 + this.zufall()), P.z + a, 1.05 + this.zufall() * 0.25, 2);
      for (const a of [-1, 1]) for (const b of [-1, 1]) this.huetchen(P.x + a * (P.b - 1.9), P.z + b * (P.t - 1.9));
      const farben = { '#ffffff': [], '#ffe15a': [], '#ff9ec0': [] }, namen = Object.keys(farben);
      for (let i = 0; i < 220; i++) { const x = (this.zufall() - 0.5) * 70, z = (this.zufall() - 0.5) * 44; if (Math.abs(z) < 6.2) continue; const g = new T.CircleGeometry(0.09, 6); g.rotateX(-S / 2); g.translate(x, 0.06, z); farben[namen[i % 3]].push(g); }
      for (const f of namen) this.szene.add(new T.Mesh(T.mergeGeometries(farben[f]), new T.MeshBasicMaterial({ color: f })));
      for (const [r, h, dh, f, p] of [[232, 23, 9, '#b4dbe9', 0.4], [190, 14.5, 5.5, '#a3d5c4', 2.1], [150, 9.6, 3, '#93cf8c', 4.4]]) {
        const v = [], ix = [], n = 160;
        for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, y = h + dh * (Math.sin(a * 3 + p) * 0.6 + Math.sin(a * 7 + p * 2.3) * 0.3 + Math.sin(a * 13 + p) * 0.1); v.push(Math.sin(a) * r, -1, -Math.cos(a) * r, Math.sin(a) * r, y, -Math.cos(a) * r); if (i < n) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); this.szene.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: f, side: T.DoubleSide })));
      }
    }
    huetchen(x, z) {
      const g = new T.Group(); g.position.set(x, 0.04, z); this.fest.add(g); this.quader(0.5, 0.06, 0.5, '#e8722f', 0.02, g, 0.02).position.y = 0.03;
      this.rohr(0.045, 0.19, 0.62, '#f0803a', 0.02, g).position.y = 0.36; this.rohr(0.1, 0.145, 0.18, '#ffffff', 0.004, g).position.y = 0.36;
    }

    // ---------- Fahrzeuge. richtung in Grad: 0 Osten, 90 Norden, 180 Westen, 270 Süden
    fuchsBauen() { this.fuchs = global.RadlFuchsRaum(); this.szene.add(this.fuchs); }
    fuchsNach(x) { this.fuchs.position.set(x, 0.03, 2.1); this.fuchs.userData.rollen(x - LAGE.fuchs); this.r && (this.r.shadowMap.needsUpdate = true); }
    autoNach(x, z, richtung) { const a = this.auto, weg = Math.hypot(x - a.position.x, z - a.position.z); a.position.set(x, 0.02, z); a.rotation.y = richtung * G; this.richtung = richtung; this.weg = (this.weg || 0) + (weg < 2 ? weg : 0); for (const w of this.raeder) w.rotation.z = -this.weg / 0.36; this.r.shadowMap.needsUpdate = true; }
    get vorn() { return { x: Math.cos(this.richtung * G), z: -Math.sin(this.richtung * G) }; }

    // ---------- Zeichen am Auto: Flächen rechts und links, Richtungspfeil, Ring. Vorn ist +x, rechts +z
    zeichen() {
      const neu = (geo, farbe, y, ordnung) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: farbe, transparent: true, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = ordnung; return m; };
      const form = (l, b, r) => { const s = new T.Shape(), x = -l / 2, y = -b / 2; s.moveTo(x + r, y); s.lineTo(x + l - r, y); s.quadraticCurveTo(x + l, y, x + l, y + r); s.lineTo(x + l, y + b - r); s.quadraticCurveTo(x + l, y + b, x + l - r, y + b); s.lineTo(x + r, y + b); s.quadraticCurveTo(x, y + b, x, y + b - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
      const striche = (s, dicke, muster) => { const p = s.getSpacedPoints(200), g = []; for (let i = 0; i < 200; i++) { if (muster && Math.floor(i / muster) % 2) continue; const a = p[i], q = p[i + 1], w = q.distanceTo(a), t = new T.PlaneGeometry(w + 0.02, dicke); t.rotateZ(Math.atan2(q.y - a.y, q.x - a.x)); t.translate((a.x + q.x) / 2, (a.y + q.y) / 2, 0); g.push(t); } return T.mergeGeometries(g); };
      const s = form(4.6, 2.1, 0.45); this.seiten = {};
      for (const [name, q] of [['rechts', 1], ['links', -1]]) { // beide Flächen sehen gleich aus, bis eine gelb wird
        const g = new T.Group(); g.position.z = q * 2.17; const f = neu(new T.ShapeGeometry(s, 12), '#ffffff', 0.2, 1), r = neu(striche(s, 0.11, 5), PETROL, 0.215, 2), w = neu(striche(s, 0.13), '#ffffff', 0.22, 3); g.add(f, r, w); this.auto.add(g); this.seiten[name] = { g, f, r, w, offen: 0, gelb: 0 };
      }
      const pfeil = r => { const b = 0.34 + r, k = 0.92 + r * 2.2, h = 1.4, l = 3.6, p = new T.Shape(); p.moveTo(-r, -b); p.lineTo(l - h + r, -b); p.lineTo(l - h - r * 0.6 + r, -k); p.lineTo(l + r * 2, 0); p.lineTo(l - h + r * 0.4, k); p.lineTo(l - h + r, b); p.lineTo(-r, b); return new T.ShapeGeometry(p); };
      this.pfeil = new T.Group(); this.pfeil.position.x = 2.7; this.pfeil.add(neu(pfeil(0.15), '#ffffff', 0.24, 1), neu(pfeil(0), PFEIL, 0.26, 2)); this.auto.add(this.pfeil);
      this.ring = neu(new T.RingGeometry(2.75, 3.02, 64), '#ffffff', 0.28, 4); this.auto.add(this.ring);
      this.seite('rechts', 0, 0); this.seite('links', 0, 0); this.pfeilDeckung(0); this.ringStand(0);
    }
    seite(name, offen, gelb, farbe = GELB) { // 0 bis 1. Gelb zeigt die rechte Seite, Grün eine richtige Lösung
      const s = this.seiten[name], d = Math.max(offen, gelb); s.offen = offen; s.gelb = gelb; s.g.visible = d > 0.01;
      s.f.material.color.set('#ffffff').lerp(new T.Color(farbe), gelb); s.f.material.opacity = d * 0.94; s.r.material.opacity = offen * (1 - gelb); s.w.material.opacity = gelb;
    }
    pfeilDeckung(d) { this.pfeil.visible = d > 0.01; for (const m of this.pfeil.children) m.material.opacity = d; }
    ringStand(d, puls = 0) { this.ring.visible = d > 0.01; this.ring.material.opacity = d; this.ring.scale.setScalar(1 + puls * 0.06); }

    // ---------- Kamera: Ziel x, y, z, az = Himmelsrichtung der Kamera (0 Süden, 90 Osten), el = Höhe in Grad, halb = halbe Bildhöhe am Ziel
    // unten, links: so viele Pixel verdecken die Leiste und die Liste der Stationen
    sehen(k, unten = 0, links = 0) {
      const c = this.kamera, h = Math.max(120, this.h - unten), b = Math.max(120, this.b - links), seite = b / h, halb = k.halb * Math.max(1, k.breit / seite), a = k.az * G, e = k.el * G, d = halb / Math.tan(k.fov * G / 2);
      const x = Math.sin(a), z = Math.cos(a); c.up.set(-Math.sin(e) * x, Math.cos(e), -Math.sin(e) * z); c.position.set(k.x + d * Math.cos(e) * x, k.y + d * Math.sin(e), k.z + d * Math.cos(e) * z); c.lookAt(k.x, k.y, k.z);
      c.fov = k.fov; c.aspect = seite; c.near = Math.max(0.5, d - 60); c.far = d + 420; c.setViewOffset(b, h, -links, 0, this.b, this.h); c.updateMatrixWorld();
    }
    // Wo liegt der Fingertipp vom Auto aus gesehen? vor und rechts in Metern
    treffer(px, py) {
      const p = new T.Vector3(); this.zeiger.setFromCamera(new T.Vector2(px / this.b * 2 - 1, 1 - py / this.h * 2), this.kamera); if (!this.zeiger.ray.intersectPlane(this.boden, p)) return null;
      const v = this.vorn, x = p.x - this.auto.position.x, z = p.z - this.auto.position.z; return { vor: x * v.x + z * v.z, rechts: -x * v.z + z * v.x };
    }
  }
  global.RadlStrasse = Strasse; global.RadlStrasse.MASSE = { SPUR, PLATZ, LAGE };
})(window);
