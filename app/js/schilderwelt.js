/* Drei Orte für die Übung „Schilder erkennen“: Kreuzung, Straße mit Weg daneben und Kreisverkehr. Baut auf szene.js und strasse.js auf.
   Maße in Metern, x zeigt nach Osten, z nach Süden. Der Fuchs kommt immer von Westen (+x ist vorn, +z ist rechts).
   Was sich von Aufgabe zu Aufgabe ändert (Schilder, Linien, Tippflächen, Menschen), liegt in der Gruppe extra, leeren() räumt sie ab. */
(function (global) {
  'use strict';
  const T = global.THREE, G = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z);
  const ASPHALT = '#5f6772', WEG = '#f3e3c3', GRAS = '#a5d95f', KANTE = '#40525e', PETROL = '#1f5b69', GELB = '#ffd21a', GRUEN = '#35b565', ZIEGEL = '#e8825f';
  const R = 3.25, ECKE = 2.5;                                              // halbe Fahrbahn, Eckradius
  const BREIT = { 102: 0.9, 123: 0.9, 205: 0.9, 206: 0.9, 301: 0.9, 306: 0.85, '325.1': 1, '325.2': 1, '220-10': 0.8, '242.1': 0.75, '244.1': 0.75 }; // sonst 0,6 m
  const RADWEG = { von: 4.25, gemeinsam: 3, rad: 2, geh: 2.4 };            // Wege neben der Straße, hinter dem Grünstreifen
  const KREIS = { aussen: 13, insel: 6.5, bahn: 9.75 };                    // Radien
  const TX = {};                                                           // Schilder als Texturen, für alle Orte

  function laden(nur) { // legt jedes Schild einmal auf eine Leinwand. nur: Liste der Nummern, die gebraucht werden, das spart Grafikspeicher
    return Promise.all(Object.entries(global.RadlSchilderBilder).filter(([n]) => !nur || nur.includes(n)).map(async ([n, svg]) => {
      if (TX[n]) return; const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await i.decode();
      const v = svg.match(/viewBox="([\d.\- ]+)"/)[1].split(/\s+/).map(Number), c = document.createElement('canvas'), k = 512 / Math.max(v[2], v[3]); c.width = Math.round(v[2] * k); c.height = Math.round(v[3] * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; TX[n] = { t, hoch: c.height / c.width };
    }));
  }
  const eben = (geo, farbe, deckung = 1) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: farbe, transparent: true, opacity: deckung, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; return m; };
  const rechteck = (l, b, r) => { const s = new T.Shape(), x = -l / 2, y = -b / 2; s.moveTo(x + r, y); s.lineTo(x + l - r, y); s.quadraticCurveTo(x + l, y, x + l, y + r); s.lineTo(x + l, y + b - r); s.quadraticCurveTo(x + l, y + b, x + l - r, y + b); s.lineTo(x + r, y + b); s.quadraticCurveTo(x, y + b, x, y + b - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  function rand(s, dicke, strich) { // Umriss, mit strich gestrichelt
    const n = Math.round(s.getLength() / 0.05), p = s.getSpacedPoints(n), g = []; for (let i = 0; i < n; i++) { if (strich && i * 0.05 % (strich * 1.7) > strich) continue; const a = p[i], q = p[i + 1], t = new T.PlaneGeometry(q.distanceTo(a) + 0.02, dicke); t.rotateZ(Math.atan2(q.y - a.y, q.x - a.x)); t.translate((a.x + q.x) / 2, (a.y + q.y) / 2, 0); g.push(t); } return T.mergeGeometries(g);
  }

  class Ort extends global.RadlSzene {
    constructor(opt = {}, r) { // r: gemeinsamer Zeichner, damit das iPad nur eine Zeichenfläche braucht
      super(document.createElement('div'), {}, Object.assign({ ampel: false }, opt)); if (r) { this.r.dispose(); if (this.r.forceContextLoss) this.r.forceContextLoss(); this.r = r; }
      this.extra = new T.Group(); this.szene.add(this.extra); this.zeiger = new T.Raycaster(); this.boden = new T.Plane(V(0, 1, 0), -0.15); this.felder = {}; this.leeren();
    }
    fuchsBauen() { this.fuchs = global.RadlFuchsRaum(); this.szene.add(this.fuchs); }
    sehen(k, unten) { global.RadlStrasse.prototype.sehen.call(this, k, unten); }
    leeren() {
      this.extra.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }); this.extra.clear();
      this.felder = {}; this.leute = []; this.auto.visible = false; this.fuchs.visible = true;
    }
    fuchsNach(x, z, y = 0.03, dreh = 0) { const f = this.fuchs.position; this.weg = (this.weg || 0) + (this.fuchs.visible ? Math.min(1, Math.hypot(x - f.x, z - f.z)) : 0); f.set(x, y, z); this.fuchs.rotation.y = dreh; this.fuchs.userData.rollen(this.weg); }
    autoNach(x, z, richtung) { const a = this.auto, d = Math.hypot(x - a.position.x, z - a.position.z); a.visible = true; this.rollt = (this.rollt || 0) + (d < 2 ? d : 0); a.position.set(x, 0.02, z); a.rotation.y = richtung * G; for (const w of this.raeder) w.rotation.z = -this.rollt / 0.36; }

    // namen von oben nach unten. dreh: wohin die Vorderseite schaut, -90 Westen, 0 Süden, 90 Osten, 180 Norden
    schild(namen, x, z, dreh, unten = 2.05) {
      const g = new T.Group(); g.position.set(x, 0.13, z); g.rotation.y = dreh * G; this.extra.add(g);
      const teile = namen.map(n => ({ t: TX[n].t, w: BREIT[n] || 0.6, h: (BREIT[n] || 0.6) * TX[n].hoch })), oben = unten + teile.reduce((s, q) => s + q.h + 0.05, 0);
      this.rohr(0.038, 0.038, oben, '#a9b4bc', 0.012, g, 14).position.set(0, oben / 2, -0.05); let y = oben - 0.05;
      for (const { t, w, h } of teile) {
        const v = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, alphaTest: 0.5 })), r = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, alphaTest: 0.5 }));
        r.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = vec3(.36, .42, .46);'); }; r.material.customProgramCacheKey = () => 'schildrueck'; // von hinten grau
        v.position.y = r.position.y = y - h / 2; r.position.z = -0.012; r.rotation.y = Math.PI; v.castShadow = true; g.add(v, r); y -= h + 0.05;
      }
    }
    streifen(l, b, x, z, y = 0.045) { this.flaeche(l, b, '#ffffff', x, z, y, this.extra); }

    // ---------- Tippflächen: gestrichelt zum Auswählen, grün als Lösung
    feld(name, x, z, l, b, y = 0.06) { this.felder[name] = { x, z, l, b, y, g: null }; this.feldStand(name, 'offen'); }
    feldStand(name, art) {
      const f = this.felder[name]; if (f.g) this.extra.remove(f.g); f.art = art; f.g = null; if (art === 'weg') return; const s = rechteck(f.l, f.b, 0.4), gruen = art === 'gruen';
      f.g = new T.Group(); f.g.position.set(f.x, f.y, f.z); const r = eben(rand(s, 0.12, gruen ? 0 : 0.5), gruen ? '#ffffff' : PETROL); r.position.y = 0.012; r.renderOrder = 2; f.g.add(eben(new T.ShapeGeometry(s, 12), gruen ? GRUEN : '#ffffff', gruen ? 0.92 : 0.62), r); this.extra.add(f.g);
    }
    treffer(px, py) { // Name der angetippten Fläche
      const p = V(0, 0, 0); this.zeiger.setFromCamera(new T.Vector2(px / this.b * 2 - 1, 1 - py / this.h * 2), this.kamera); if (!this.zeiger.ray.intersectPlane(this.boden, p)) return null;
      for (const [n, f] of Object.entries(this.felder)) if (f.art === 'offen' && Math.abs(p.x - f.x) < f.l / 2 + 0.2 && Math.abs(p.z - f.z) < f.b / 2 + 0.05) return n; return null;
    }

    // ---------- Menschen, schauen nach +x. gehen(phase) bewegt Arme und Beine
    person(x, z, f = {}) {
      const g = new T.Group(), haut = f.haut || '#f0c29a', haar = f.haar || '#6b4226', jacke = f.jacke || '#3d8f86', hose = f.hose || '#41607a'; g.position.set(x, f.y == null ? 0.13 : f.y, z); g.scale.setScalar(f.k || 1); g.rotation.y = (f.dreh || 0) * G; this.extra.add(g);
      const kap = (a, b, r, c, e = g) => { const A = V(...a), d = V(...b).sub(A), m = this.teil(new T.CapsuleGeometry(r, d.length(), 8, 18), c, 0.013, e); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
      const kugel = (r, c, e, ...p) => { const m = this.teil(new T.SphereGeometry(r, 24, 18), c, 0.012, e); m.position.set(...p); return m; }, glieder = [];
      for (const s of [-1, 1]) {
        const b = new T.Group(), a = new T.Group(); b.position.set(0, 0.84, s * 0.09); a.position.set(0, 1.33, s * 0.2); g.add(b, a); glieder.push([b, s], [a, -s * 0.8]);
        kap([0, 0, 0], [0.01, -0.38, 0], 0.082, hose, b); kap([0.01, -0.38, 0], [0, -0.72, 0], 0.068, hose, b); this.quader(0.27, 0.1, 0.12, '#39464f', 0.012, b, 0.05).position.set(0.05, -0.79, 0);
        kap([0, 0, 0], [0, -0.25, s * 0.05], 0.062, jacke, a); kap([0, -0.25, s * 0.05], [0.07, -0.47, s * 0.05], 0.055, jacke, a); kugel(0.06, haut, a, 0.09, -0.54, s * 0.05);
      }
      const l = this.teil(new T.CapsuleGeometry(0.19, 0.4, 10, 24), jacke, 0.014, g); l.position.y = 1.13; l.scale.z = 1.08; kap([0, 1.45, 0], [0, 1.52, 0], 0.06, haut); kugel(0.165, haut, g, 0, 1.68, 0);
      const h = this.teil(new T.SphereGeometry(0.18, 28, 20, 0, 6.3, 0, 1.75), haar, 0.012, g); h.position.set(-0.02, 1.7, 0); h.rotation.z = 0.5; for (const s of [-1, 1]) { const u = new T.Mesh(new T.SphereGeometry(0.02, 10, 8), new T.MeshBasicMaterial({ color: '#12303f' })); u.position.set(0.158, 1.69, s * 0.055); g.add(u); }
      if (f.zopf) kugel(0.075, haar, g, -0.22, 1.66, 0).scale.y = 1.7; if (f.tasche) this.quader(0.16, 0.4, 0.32, f.tasche, 0.014, g, 0.06).position.set(-0.25, 1.17, 0);
      const p = { g, gehen(w, weite = 0.42) { for (const [e, s] of glieder) e.rotation.z = Math.sin(w) * s * weite; } }; p.gehen(f.schritt == null ? 1.2 : f.schritt); this.leute.push(p); return p;
    }
    // Vater oder Mutter mit Kind, von hinten zu sehen
    familie(x, z) { this.person(x, z, { jacke: '#d9574f', zopf: true }); this.person(x + 0.2, z + 0.85, { k: 0.74, jacke: '#f0a63a', tasche: '#2f7fa8', haar: '#3a2a20', schritt: 4.3 }); }

    huegel() {
      for (const [r, h, dh, f, p] of [[232, 23, 9, '#b4dbe9', 0.4], [190, 14.5, 5.5, '#a3d5c4', 2.1], [150, 9.6, 3, '#93cf8c', 4.4]]) {
        const v = [], ix = [], n = 160; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, y = h + dh * (Math.sin(a * 3 + p) * 0.6 + Math.sin(a * 7 + p * 2.3) * 0.3); v.push(Math.sin(a) * r, -1, -Math.cos(a) * r, Math.sin(a) * r, y, -Math.cos(a) * r); if (i < n) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); this.szene.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: f, side: T.DoubleSide })));
      }
    }
  }

  // ---------- Kreuzung
  class Kreuzung extends Ort {
    // s: Schilder je Arm {w, n, o, s}, jeder sieht seines rechts vor der Kreuzung. abstand: vom Arm w bis zur Mitte
    schilder(s, abstand = 6.4) { const q = R + 0.75; if (s.w) this.schild(s.w, -abstand, q, -90); if (s.o) this.schild(s.o, 6.4, -q, 90); if (s.n) this.schild(s.n, -q, -7.4, 180); if (s.s) this.schild(s.s, q, 7.4, 0); this.kurvenlinien(s); }
    linien(wo) { for (let a = 6.6; a < 90; a += 9) for (const s of [-1, 1]) { if (wo !== 'wo') this.streifen(0.14, 3, 0, s * (a + 1.5)); if (wo !== 'ns') this.streifen(3, 0.14, s * (a + 1.5), 0); } }
    // Knickt die Vorfahrtstraße ab, muss ihr Verlauf auf der Kreuzung erkennbar sein (VwV-StVO zu Zeichen 306 und 307): Leitlinie im Bogen 3 m Strich, 3 m Lücke, unterbrochene Linie am äußeren Rand 1,5 m und 1,5 m
    kurvenlinien(arme) {
      const A = { w: [-1, 0], o: [1, 0], n: [0, -1], s: [0, 1] }, zwei = Object.keys(arme).filter(a => arme[a][0] === '306' && /^1002-/.test(arme[a][1] || '')); if (zwei.length !== 2) return;
      const r = R + ECKE, cx = (A[zwei[0]][0] + A[zwei[1]][0]) * r, cz = (A[zwei[0]][1] + A[zwei[1]][1]) * r, mitte = Math.atan2(cz, -cx); if (!cx || !cz) return;
      const bogen = (radius, breit, strich, zahl) => { for (let i = 0; i < zahl; i++) {
        const w = strich / radius, m = new T.Mesh(new T.RingGeometry(radius - breit / 2, radius + breit / 2, 16, 1, mitte + (2 * i - zahl + 1) * w - w / 2, w), new T.MeshBasicMaterial({ color: '#ffffff' })); m.rotation.x = -Math.PI / 2; m.position.set(cx, 0.045, cz); m.name = 'kurvenlinie'; this.extra.add(m);
      } };
      bogen(r, 0.14, 3, 1); bogen(r + R - 0.13, 0.25, 1.5, 5);
    }
    haltlinie() { for (const s of [-1, 1]) this.streifen(0.5, R - 0.12, s * 5.95, -s * R / 2); }
    arme() { this.feld('links', 0, -11, 5.6, 6.6); this.feld('geradeaus', 10.6, 0, 6.6, 5.6); this.feld('rechts', 0, 11, 5.6, 6.6); }
    band(von, nach) { // Vorfahrtstraße als gelbes Band, die Ebene hat y nach Norden
      const A = { w: [-1, 0], o: [1, 0], n: [0, 1], s: [0, -1] }, a = A[von], b = A[nach], r = R + ECKE, L = 90, p = [[a[0] * L, a[1] * L]];
      if (a[0] + b[0] || a[1] + b[1]) { const w0 = Math.atan2(-b[1], -b[0]); let d = Math.atan2(-a[1], -a[0]) - w0; d = (d + 3 * Math.PI) % (2 * Math.PI) - Math.PI; for (let i = 0; i <= 40; i++) { const w = w0 + d * i / 40; p.push([(a[0] + b[0]) * r + r * Math.cos(w), (a[1] + b[1]) * r + r * Math.sin(w)]); } }
      p.push([b[0] * L, b[1] * L]); const h = R - 0.12, li = [], re = [];
      p.forEach((q, i) => { const e = p[Math.max(0, i - 1)], f = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(f[0] - e[0], f[1] - e[1]), nx = (e[1] - f[1]) / l * h, ny = (f[0] - e[0]) / l * h; li.push(new T.Vector2(q[0] + nx, q[1] + ny)); re.push(new T.Vector2(q[0] - nx, q[1] - ny)); });
      const m = eben(new T.ShapeGeometry(new T.Shape([...li, ...re.reverse()])), GELB, 0); m.position.y = 0.04; this.extra.add(m); return d => { m.material.opacity = d; };
    }
  }

  // ---------- Gerade Straße, rechts daneben ein Weg. art: gemeinsam, getrennt, rad, geh oder spiel (verkehrsberuhigter Bereich)
  class Weg extends Ort {
    strasse() {
      const s = this.szene; this.flaeche(460, 460, GRAS, 0, 0, 0); this.flaeche(420, 2 * R, ASPHALT, 0, 0, 0.02);
      const kasten = (z0, z1, f, e, h = 0.13, l = 420, x = 0) => { const m = new T.Mesh(new T.RoundedBoxGeometry(l, h, z1 - z0, 1, 0.001), new T.MeshLambertMaterial({ color: f })); m.position.set(x, h / 2, (z0 + z1) / 2); m.receiveShadow = true; e.add(m); };
      const V0 = RADWEG.von, mitte = V0 + RADWEG.rad; this.wege = {}; this.linie = new T.Group(); s.add(this.linie);
      for (const n of ['gemeinsam', 'getrennt', 'rad', 'geh', 'spiel']) { const g = this.wege[n] = new T.Group(); g.visible = false; s.add(g); }
      for (const n of ['gemeinsam', 'getrennt', 'rad', 'geh']) for (const q of [-1, 1]) { const m = new T.Mesh(new T.RoundedBoxGeometry(420, 0.05, 0.06, 1, 0.001), new T.MeshBasicMaterial({ color: KANTE })); m.position.set(0, 0.12, q * R); this.wege[n].add(m); kasten(q < 0 ? -R - 2.4 : R, q < 0 ? -R : V0, q < 0 ? WEG : GRAS, this.wege[n]); }
      kasten(V0, V0 + RADWEG.gemeinsam, '#c9ccc9', this.wege.gemeinsam);
      kasten(V0, mitte, '#c9705c', this.wege.getrennt); kasten(mitte, mitte + RADWEG.geh, WEG, this.wege.getrennt); this.flaeche(420, 0.12, '#ffffff', 0, mitte, 0.145, this.wege.getrennt);
      kasten(V0, mitte, '#c9705c', this.wege.rad); kasten(V0, V0 + RADWEG.geh, WEG, this.wege.geh);
      kasten(-R - 2.4, 6.65, '#dcc9a4', this.wege.spiel, 0.05); for (let x = -40; x < 90; x += 2.5) this.flaeche(0.06, R + 9.05, '#c7b28a', x, 0.5, 0.056, this.wege.spiel); // eine Fläche ohne Bordstein
      for (let x = -148.5; x < 150; x += 9) this.flaeche(3, 0.14, '#ffffff', x, 0, 0.035, this.linie);
    }
    zeigeWeg(art, linie = true) { for (const [n, g] of Object.entries(this.wege)) g.visible = n === art; this.linie.visible = linie && art !== 'spiel'; }
    kulisse() {
      [[-20, ZIEGEL], [-6, ZIEGEL], [9], [22, ZIEGEL], [36], [51, ZIEGEL]].forEach(([x, f]) => { this.haus(x, 15.4, Math.PI, 7, 6, f, 3); this.haus(x + 3, -11.6, 0, 7, 6, f ? undefined : ZIEGEL, 3); });
      for (const [x, z, k] of [[1.5, 10.6, 0.95], [15.5, 10.4, 1], [29, 10.6, 1], [44, 10.5, 1.1], [4, -8.4, 1], [19, -8.6, 1], [33, -8.4, 1.1], [48, -8.6, 1], [-12, 10.8, 1], [-10, -8.6, 1]]) this.baum(x, z, k);
      for (const [x, z, k] of [[5, 10, 0.7], [12, 10.2, 0.8], [25, 10, 0.8], [8, -7.6, 0.7], [24, -7.8, 0.8]]) this.busch(x, z, k);
      for (let i = 0; i < 16; i++) for (const s of [-1, 1]) this.baum(58 + i * 4, s * (9 + i * 1.1 + this.zufall() * 3) + 2, 1.2 + this.zufall() * 0.5, 2); this.huegel();
    }
    zebra(x) { for (let z = -R + 0.5; z < R; z += 1) this.streifen(4, 0.5, x, z); this.schild(['350-10'], x - 2.3, R + 0.6, -90); this.schild(['350-10'], x + 2.3, -R - 0.6, 90); }
    baustelle(x) { // Absperrschranke und Leitkegel auf der rechten Fahrspur
      const g = new T.Group(); g.position.set(x, 0, 1.75); this.extra.add(g);
      for (const y of [0.95, 0.5]) { this.quader(0.05, 0.25, 2.5, '#ffffff', 0.015, g, 0.01).position.y = y; for (let i = -2; i <= 2; i += 2) this.quader(0.056, 0.252, 0.5, '#d42a26', 0, g, 0.01).position.set(0, y, i * 0.5); }
      for (const z of [-1, 1]) { this.quader(0.07, 1.1, 0.07, '#8b979f', 0.012, g, 0.01).position.set(0.07, 0.56, z); this.quader(0.7, 0.1, 0.2, '#39464f', 0.012, g, 0.03).position.set(0.07, 0.07, z); }
      for (const [a, z] of [[-3.4, 2.6], [-2.2, 1.6], [-1, 0.5], [2, 0.3], [4, 0.3], [6, 0.3]]) { const k = new T.Group(); k.position.set(x + a, 0.03, z); this.extra.add(k); this.quader(0.4, 0.05, 0.4, '#e8722f', 0.012, k, 0.02).position.y = 0.03; this.rohr(0.035, 0.15, 0.5, '#f0803a', 0.012, k).position.y = 0.3; this.rohr(0.08, 0.115, 0.14, '#ffffff', 0.004, k).position.y = 0.3; }
      for (const [a, b, r] of [[4, 2, 0.9], [5, 1.5, 0.7]]) { const k = this.teil(new T.SphereGeometry(r, 20, 14), '#b98a55', 0.02, this.extra, '#7b5a34'); k.scale.y = 0.6; k.position.set(x + a, 0, b); }
    }
    ball(x, z) { const b = this.teil(new T.SphereGeometry(0.14, 20, 14), '#e8413a', 0.012, this.extra); b.position.set(x, 0.2, z); return b; }
  }

  // ---------- Kreisverkehr, 26 m Durchmesser. Gefahren wird von oben gesehen gegen den Uhrzeigersinn
  class Kreisel extends Ort {
    strasse() {
      const e = 4, my = R + e, mx = Math.sqrt((KREIS.aussen + e) ** 2 - my * my), w = Math.atan2(my, mx), L = 90; // e: Ausrundung an den Einfahrten
      const umriss = d => { const p = []; for (let q = 0; q < 4; q++) { const c = Math.cos(q * Math.PI / 2), s = Math.sin(q * Math.PI / 2), dazu = (x, y) => p.push(new T.Vector2(Math.round((x * c - y * s) * 1e4) / 1e4, Math.round((x * s + y * c) * 1e4) / 1e4)), r = e - d; dazu(L, -R - d); dazu(L, R + d); for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 - (Math.PI / 2 - w) * i / 12; dazu(mx + r * Math.cos(a), my + r * Math.sin(a)); } for (let i = 1; i < 16; i++) { const a = w + (Math.PI / 2 - 2 * w) * i / 16; dazu((KREIS.aussen + d) * Math.cos(a), (KREIS.aussen + d) * Math.sin(a)); } for (let i = 12; i >= 0; i--) { const a = -Math.PI / 2 - (Math.PI / 2 - w) * i / 12; dazu(my + r * Math.sin(a), mx + r * Math.cos(a)); } } return p; };
      const lage = (form, f, y) => { const m = new T.Mesh(new T.ShapeGeometry(form), new T.MeshLambertMaterial({ color: f })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; this.szene.add(m); };
      const kante = p => { const k = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if (Math.hypot(a.x, a.y) > 80 && Math.hypot(b.x, b.y) > 80) continue; k.push(new T.TubeGeometry(new T.LineCurve3(V(a.x, 0.1, -a.y), V(b.x, 0.1, -b.y)), 1, 0.045, 5)); } this.szene.add(new T.Mesh(T.mergeGeometries(k), new T.MeshBasicMaterial({ color: KANTE }))); };
      const kreis = r => { const p = []; for (let i = 0; i < 64; i++) p.push(new T.Vector2(r * Math.cos(i / 32 * Math.PI), r * Math.sin(i / 32 * Math.PI))); return p; };
      this.flaeche(460, 460, GRAS, 0, 0, 0); lage(new T.Shape(umriss(2.4)), WEG, 0.02); lage(new T.Shape(umriss(0)), ASPHALT, 0.04); kante(umriss(0)); lage(new T.Shape(kreis(KREIS.insel)), '#d9d3c4', 0.05); lage(new T.Shape(kreis(KREIS.insel - 1.2)), '#8fcb55', 0.06); kante(kreis(KREIS.insel));
      for (let a = 17; a < 85; a += 9) for (const s of [-1, 1]) { this.flaeche(3, 0.14, '#ffffff', s * a, 0, 0.055); this.flaeche(0.14, 3, '#ffffff', 0, s * a, 0.055); }
    }
    kulisse() {
      this.baum(0, 0, 1.15); for (const [x, z] of [[2.6, 1.6], [-2.4, 2], [-1.6, -2.6], [2.4, -2.2]]) this.busch(x, z, 0.8);
      for (const [x, z, d, f] of [[21, -17, 0], [35, -14, 0, ZIEGEL], [-24, -17, 0, ZIEGEL], [22, 19, 3.14, ZIEGEL], [37, 15, 3.14], [-25, 19, 3.14], [-17, -30, 0], [18, -31, 0, ZIEGEL]]) this.haus(x, z, d, 7, 6, f, 5);
      for (const [x, z, k] of [[14.5, -14.5, 1], [28, -11, 1.1], [44, -11, 1.1], [14.5, 14.5, 1], [29, 11, 1], [46, 11, 1.1], [-15, -14.5, 1], [-32, -11, 1], [-15, 15, 0.9], [-34, 11, 1], [-10, -21, 1.1], [10, -23, 1.1], [9, 22, 1.1], [-9, 23, 1]]) this.baum(x, z, k);
      for (let i = 0; i < 30; i++) { const w = i / 30 * Math.PI * 2 + 0.05, r = 52 + this.zufall() * 14; if (Math.min(Math.abs(Math.sin(w)), Math.abs(Math.cos(w))) > 0.15) this.baum(Math.sin(w) * r, -Math.cos(w) * r, 1.3 + this.zufall() * 0.6, 2); } this.huegel();
    }
    schilder() { const s = ['205', '215'], a = 16.2, q = R + 0.9; this.schild(s, -a, q, -90); this.schild(s, a, -q, 90); this.schild(s, -q, -a, 180); this.schild(s, q, a, 0); }
    // Platz auf der Kreisbahn. w: Winkel in Grad, 180 ist im Westen, wächst in Fahrtrichtung
    imKreis(w, r = KREIS.bahn) { return { x: r * Math.cos(w * G), z: -r * Math.sin(w * G), richtung: w + 90 }; }
  }
  global.RadlSchilderwelt = { laden, Kreuzung, Weg, Kreisel, RADWEG, R };
})(window);
