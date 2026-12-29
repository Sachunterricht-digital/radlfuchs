/* Station 9 Links abbiegen: zwei Orte in einer Szene. Baut auf stations-szene.js auf (stelle, faecher, band, fenster, karte), Maße in Metern.
   Der Fuchs kommt immer von Westen (+x ist vorn, +z ist rechts) und möchte nach links, also nach Norden (-z). Rechte Seite der neuen Straße: x = 2,45.
   ort('einmuendung' | 'kreuzung')     ruhige Wohnstraße ohne Linien, Schilder und Ampel (hier gilt Rechts vor Links) oder Ampelkreuzung aus szene.js
   phase(n)                            Ampelbild aus AMPEL. Fahrzeuge und Fußgänger schalten zusammen, feindliche Richtungen haben nie zugleich Grün
   hinten, vorn, quer (x, z, grad)     Autos: fährt hinter dem Fuchs, kommt entgegen, steht oder fährt auf der Querstraße. Ohne Angabe verschwinden sie. grad 0 Osten, 90 Norden
   mensch(x, z, grad, weg, gang)       Fußgänger, weg = gegangene Meter
   stelle({ ab, weit, gang, y, neig }) zusätzlich zu stations-szene.js: absteigen und schieben (fuchs-raum.js), Höhe über der Straße, Neigung in Grad (minus = links)
   platte(x, z, l, b), pfeilWeg(weg)   helles Feld und Pfeil zum Antippen. leer() räumt sie ab
   spur(punkte, breit, farbe)          Band auf der Straße entlang eines Wegs
   RadlLinks.Weg(punkte, rund)         Weg aus Punkten mit runden Ecken: lang, bei(meter) = { x, z, dreh } */
(function (global) {
  'use strict';
  const T = global.THREE, G = Math.PI / 180, R = 3.25, ECKE = 2.5, GEH = 2.4;
  const RECHTS = R - 0.8, MITTE = 0.75, WARTET = { einmuendung: -3.2, kreuzung: -1.7 };  // Reifenspur rechts und links in der Spur, Haltepunkt vor dem Bogen
  const UEBERWEG = { einmuendung: -6.7, kreuzung: -7.5 }, HAELT = { einmuendung: -4.5, kreuzung: -4.9 }; // hier überquert der Fußgänger die neue Straße, hier wartet der Fuchs auf ihn
  const SPUR = 1.65, HALTLINIE = 10.95;                          // Mitte einer Fahrspur, Fahrzeugspitze an der Haltlinie
  const ASPHALT = '#5f6772', WEG = '#f3e3c3', GRAS = '#a5d95f', KANTE = '#40525e', ZIEGEL = '#e8825f';

  // ---------- Ampel: fuchs = West-Ost mit Gegenverkehr, auto = Querverkehr. Fußgänger: nebenFuchs gehen in seiner Richtung (über die Querstraße), nebenAuto quer dazu (über seine Straße)
  const AMPEL = [
    { fuchs: 'gruen', auto: 'rot', nebenFuchs: true, nebenAuto: false, sek: 9 },
    { fuchs: 'gruen', auto: 'rot', nebenFuchs: false, nebenAuto: false, sek: 4 },  // Fußgänger räumen die Straße
    { fuchs: 'gelb', auto: 'rot', nebenFuchs: false, nebenAuto: false, sek: 3 },
    { fuchs: 'rot', auto: 'rot', nebenFuchs: false, nebenAuto: false, sek: 2 },
    { fuchs: 'rot', auto: 'rotgelb', nebenFuchs: false, nebenAuto: false, sek: 1 },
    { fuchs: 'rot', auto: 'gruen', nebenFuchs: false, nebenAuto: true, sek: 9 },
    { fuchs: 'rot', auto: 'gruen', nebenFuchs: false, nebenAuto: false, sek: 4 },
    { fuchs: 'rot', auto: 'gelb', nebenFuchs: false, nebenAuto: false, sek: 3 },
    { fuchs: 'rot', auto: 'rot', nebenFuchs: false, nebenAuto: false, sek: 2 },
    { fuchs: 'rotgelb', auto: 'rot', nebenFuchs: false, nebenAuto: false, sek: 1 }
  ];

  // ---------- Weg aus Punkten [x, z], Ecken werden mit dem Radius rund ausgefahren
  function Weg(punkte, rund = 1.5) {
    const p = [], n = punkte.length; p.push(punkte[0]);
    for (let i = 1; i < n - 1; i++) {
      const [a, b, c] = [punkte[i - 1], punkte[i], punkte[i + 1]], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), r1 = Math.min(rund, l1 * 0.5), r2 = Math.min(rund, l2 * 0.5);
      const v = [b[0] + (a[0] - b[0]) * r1 / l1, b[1] + (a[1] - b[1]) * r1 / l1], w = [b[0] + (c[0] - b[0]) * r2 / l2, b[1] + (c[1] - b[1]) * r2 / l2];
      for (let k = 0; k <= 24; k++) { const t = k / 24, u = 1 - t; p.push([u * u * v[0] + 2 * u * t * b[0] + t * t * w[0], u * u * v[1] + 2 * u * t * b[1] + t * t * w[1]]); }
    }
    p.push(punkte[n - 1]); const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const lang = s[s.length - 1];
    const ort = m => { m = Math.max(0, Math.min(lang, m)); let i = 1; while (i < s.length - 1 && s[i] < m) i++; const t = (m - s[i - 1]) / (s[i] - s[i - 1] || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]; };
    return { lang, punkte: p, bei(m) { const [x, z] = ort(m), a = ort(m - 0.35), b = ort(m + 0.35); return { x, z, dreh: Math.atan2(a[1] - b[1], b[0] - a[0]) / G }; } }; // Richtung über 70 cm gemittelt, so knickt das Rad nie
  }
  const bogenAb = wo => Weg([[WARTET[wo], MITTE], [RECHTS, MITTE], [RECHTS, HAELT[wo]]], 4.6); // großer Bogen auf die rechte Seite der neuen Straße

  class Links extends global.RadlStationsSzene {
    constructor(ziel, opt = { ampel: true }) { super(ziel, opt); } // Station 4 baut mit ampel: false darauf auf (vorfahrt-szene.js)
    // ---------- Zwei Orte bauen. Der Ablauf im Konstruktor von szene.js baut zuerst die Ampelkreuzung, schmelzen() hängt die Einmündung an
    strasse() { global.RadlSzene.prototype.strasse.call(this); }
    kulisse() { global.RadlSzene.prototype.kulisse.call(this); }
    schmelzen() {
      const packen = () => { super.schmelzen(); const g = new T.Group(); for (const o of [...this.szene.children]) if (!o.isLight && !this.wolken.includes(o) && !Object.values(this.orte).includes(o)) g.add(o); this.szene.add(g); return g; };
      this.orte = {}; this.orte.kreuzung = packen(); this.fest = new T.Group(); this.szene.add(this.fest); this.tStrasse(); this.tKulisse(); this.orte.einmuendung = packen();
    }
    ort(name) { this.wo = name; for (const [n, g] of Object.entries(this.orte)) g.visible = n === name; this.schatten(); }
    tStrasse() {
      const s = this.szene, L = 95, e = R + ECKE, o = R + GEH, f = this.flaeche(460, 460, GRAS, 0, 0, 0); f.renderOrder = -1; f.material.depthWrite = false;
      this.flaeche(2 * L, 2 * R, ASPHALT, 0, 0, 0.02); this.flaeche(2 * R, L, ASPHALT, 0, -L / 2 - 0.01, 0.021); this.flaeche(2 * e, ECKE + 0.1, ASPHALT, 0, -R - ECKE / 2, 0.018);
      const platte = (form, y) => { const g = new T.ExtrudeGeometry(new T.Shape(form.map(q => new T.Vector2(...q))), { depth: 0.13, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, y, 0); const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: WEG })); m.receiveShadow = true; s.add(m); };
      const kante = p => { const k = []; for (let i = 1; i < p.length; i++) k.push(new T.TubeGeometry(new T.LineCurve3(new T.Vector3(p[i - 1][0], 0.13, p[i - 1][1]), new T.Vector3(p[i][0], 0.13, p[i][1])), 1, 0.03, 5)); s.add(new T.Mesh(T.mergeGeometries(k), new T.MeshBasicMaterial({ color: KANTE }))); };
      platte([[-L, R], [L, R], [L, o], [-L, o]], 0.13); kante([[-L, R], [L, R]]);
      for (const q of [-1, 1]) { const p = [[q * L, -R]]; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI / 2; p.push([q * (e - ECKE * Math.sin(a)), -(e - ECKE * Math.cos(a))]); } p.push([q * R, -L]); platte([...p, [q * o, -L], [q * o, -o], [q * L, -o]], 0.13); kante(p);
        const ecke = new T.Mesh(new T.ShapeGeometry(new T.Shape([[q * R, -R], ...p.slice(1, -1)].map(v => new T.Vector2(...v)))), new T.MeshLambertMaterial({ color: ASPHALT, side: T.DoubleSide })); ecke.rotation.x = Math.PI / 2; ecke.position.y = 0.022; ecke.receiveShadow = true; s.add(ecke); }
    }
    tKulisse() { // ruhiges Wohngebiet
      const S = Math.PI, O = Math.PI / 2;
      for (const h of [[-13.5, -12.2, 0, 7, 5.6, undefined, 3.2], [-25, -12.6, 0, 7, 6, ZIEGEL, 3.4], [-37, -12.4, 0], [13.2, -12.4, 0, 7, 5.6, ZIEGEL, 3.2], [25, -12.6, 0, 7.5], [37, -12.4, 0, 7, 6, ZIEGEL], [-12.4, -25, O, 7, 5.6, ZIEGEL, 3.4], [12.4, -26, -O, 7, 5.6, undefined, 3.4], [-12.4, -38, O], [12.4, -39, -O, 7, 6, ZIEGEL],
        [-31, 12.6, S, 7, 6, ZIEGEL, 3.4], [-18.5, 12.4, S], [-5.5, 12.6, S, 7, 5.6, ZIEGEL, 3.4], [7.5, 12.4, S], [20, 12.6, S, 7.5, 6, ZIEGEL], [33, 12.4, S]]) this.haus(...h);
      for (const [x, z, k] of [[-7.8, -8.2, 0.85], [-19.3, -8.8, 1], [-31, -9, 1.05], [8.2, -8.4, 0.9], [19, -9, 1], [31, -9, 1.05], [-8.2, -18.6, 1], [8.4, -19.4, 1], [-8.6, -32, 1.1], [8.4, -32, 1], [-25, 9, 0.95], [-12, 9, 0.9], [1, 9.2, 0.95], [14, 9, 0.9], [26.5, 9, 1]]) this.baum(x, z, k);
      for (const [x, z, k] of [[-10.2, -7, 0.7], [-16.8, -7.2, 0.7], [-28.6, -7, 0.8], [10.4, -7, 0.7], [16.6, -7.2, 0.8], [28, -7, 0.7], [-7.2, -14, 0.7], [7.3, -13.6, 0.75], [-7.2, -22, 0.8], [7.2, -22.5, 0.7], [-22, 7.2, 0.7], [-9, 7, 0.6], [4, 7.1, 0.7], [11, 7, 0.65], [23.5, 7, 0.8]]) this.busch(x, z, k);
      for (let i = 0; i < 26; i++) { const x = -56 + i * 4.5 + this.zufall() * 2; if (Math.abs(x) > 16) this.baum(x, -24 - this.zufall() * 12, 1.2 + this.zufall() * 0.6, 2); this.baum(x, 24 + this.zufall() * 9, 1.2 + this.zufall() * 0.5, 2); }
      for (const q of [-1, 1]) for (let i = 0; i < 6; i++) this.baum(q * (48 + i * 6), (i % 2 ? 1 : -1) * (9.5 + i * 1.4), 1.2 + this.zufall() * 0.4, 2);
      const farben = { '#ffffff': [], '#ffe15a': [], '#ff9ec0': [] }, namen = Object.keys(farben); for (let i = 0; i < 240; i++) { const x = (this.zufall() - 0.5) * 76, z = (this.zufall() - 0.5) * 52; if (Math.abs(z) < 6.2 || Math.abs(x) < 6.2) continue; const g = new T.CircleGeometry(0.09, 6); g.rotateX(-S / 2); g.translate(x, 0.06, z); farben[namen[i % 3]].push(g); }
      for (const f of namen) this.szene.add(new T.Mesh(T.mergeGeometries(farben[f]), new T.MeshBasicMaterial({ color: f }))); global.RadlSchilderwelt.Kreuzung.prototype.huegel.call(this);
    }

    // ---------- Autos und Fußgänger
    anfang() {
      super.anfang(); const mal = (farbe, name) => { const a = this.auto, r = this.raeder, b = this.bremslicht, k = this.karosse, w = this.autoWerte; this.autoBauen(); const neu = { g: this.auto, r: this.raeder, b: this.bremslicht }; neu.g.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHexString() === 'e8413a') m.material.color.set(farbe); }); neu.g.visible = false; this.autos[name] = neu; Object.assign(this, { auto: a, raeder: r, bremslicht: b, karosse: k, autoWerte: w }); };
      this.autos = { hinten: { g: this.auto, r: this.raeder, b: this.bremslicht } }; mal('#3a7bc8', 'vorn'); mal('#f2b632', 'quer'); mal('#f3f5f6', 'wartet');
      this.extra = new T.Group(); this.szene.add(this.extra); this.leute = []; this.person = global.RadlSchilderwelt.Kreuzung.prototype.person; this.mann = this.person(0, 0, { jacke: '#7a5bb5', hose: '#41607a', haar: '#5a3a22' }); this.mann.g.visible = false;
      this.fuchs.rotation.order = 'YXZ'; this.ort('kreuzung'); this.phase(0);
    }
    fahr(name, x, z, grad = 0, brems = false) {
      const a = this.autos[name]; a.g.visible = x != null; if (x != null) { const p = a.g.position, d = Math.hypot(x - p.x, z - p.z); a.weg = (a.weg || 0) + (d < 3 ? d : 0); p.set(x, 0.02, z); a.g.rotation.y = grad * G; for (const w of a.r) w.rotation.z = -a.weg / 0.36; for (const b of a.b) b.material.color.set(brems ? '#ff2f26' : '#a11d1c'); } else this.blinken(a.g); this.schatten();
    }
    hinten(...p) { this.fahr('hinten', ...p); } vorn(...p) { this.fahr('vorn', ...p); } quer(...p) { this.fahr('quer', ...p); }
    wartet(...p) { this.fahr('wartet', ...p); } // weiß, damit niemand es für das rote Auto hält, das den Fuchs vorher überholt hat
    mensch(x, z, grad = 0, weg = 0, gang = 0) { const m = this.mann; m.g.visible = x != null; if (x != null) { const strasse = Math.abs(x) < R; m.g.position.set(x, strasse ? 0.03 : 0.13, z); m.g.rotation.y = grad * G; m.gehen(weg / 0.62 * Math.PI, 0.4 * gang); } this.schatten(); }
    wegraeumen() { super.wegraeumen(); if (this.autos) { this.vorn(); this.quer(); this.wartet(); this.mensch(); } Object.assign(this.haltung, { ab: 0, weit: 0, gang: 0, y: 0, neig: 0 }); }
    phase(n) { this.ph = n; const a = AMPEL[n]; this.ampelStand(a, a); }

    // ---------- Fuchs
    fuchsBauen() { this.fuchs = global.RadlFuchsRaum({ lose: true, arme: true, schiebt: true }); this.szene.add(this.fuchs); this.haltung = { ...global.RadlStationsSzene.RUHE, ab: 0, weit: 0, gang: 0, y: 0, neig: 0 }; }
    stelle(neu) { const h = Object.assign(this.haltung, neu), f = this.fuchs; f.userData.zuFuss(h.ab, h.weit, h.gang); super.stelle({}); f.position.y = 0.03 + h.y; f.rotation.x = h.neig * G; }
    hintenBlick(c) { const h = this.haltung, a = h.dreh * G, p = (v, q) => [h.x + v * Math.cos(a) + q * Math.sin(a), h.z - v * Math.sin(a) + q * Math.cos(a)], [x, z] = p(-0.5, -0.35), [zx, zz] = p(-14, -2.15); c.position.set(x, 1.75, z); c.lookAt(zx, 0.55, zz); }
    spur(punkte, breit, farbe, deckung = 1, y = 0.06) {
      const v = [], ix = []; punkte.forEach(([x, z], i) => { const a = punkte[Math.max(0, i - 1)], b = punkte[Math.min(punkte.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * breit / 2, nz = (b[0] - a[0]) / l * breit / 2; v.push(x - nx, 0, z - nz, x + nx, 0, z + nz); if (i) { const k = 2 * i; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: farbe, transparent: true, opacity: deckung, depthWrite: false, side: T.DoubleSide })); m.position.y = y; m.renderOrder = 1; return this.dazu(m);
    }
  }
  Object.assign(Links.prototype, {
    platte(x, z, l, b, art = 'wahl') { // helles Feld zum Antippen, l in x-Richtung
      const wahl = art === 'wahl', r = 0.32, form = new T.Shape(), X = l / 2, Z = b / 2; form.moveTo(-X + r, -Z); for (const [a, c, d, e] of [[X, -Z, X, -Z + r], [X, Z, X - r, Z], [-X, Z, -X, Z - r], [-X, -Z, -X + r, -Z]]) { const vor = a === X && c === -Z ? [X - r, -Z] : a === X ? [X, Z - r] : c === Z ? [-X + r, Z] : [-X, -Z + r]; form.lineTo(...vor); form.quadraticCurveTo(a, c, d, e); }
      const p = form.getSpacedPoints(160).map(v => [x + v.x, z + v.y]), g = new T.ShapeGeometry(form, 10); g.rotateX(Math.PI / 2); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: wahl ? '#ffffff' : '#35b565', transparent: true, opacity: wahl ? 0.62 : 0.85, depthWrite: false, side: T.DoubleSide })); m.position.set(x, 0.05, z); m.renderOrder = 1; this.dazu(m);
      if (wahl) for (let i = 0; i < 160; i += 8) this.spur(p.slice(i, i + 5), 0.08, '#1f5b69', 1, 0.07); else this.spur([...p, p[0]], 0.08, '#ffffff', 1, 0.07);
    },
    pfeilWeg(weg, ab = 0, farbe = '#11b4c8') { // breiter Pfeil entlang eines Wegs, ab = Meter, die am Anfang frei bleiben
      const p = [], n = 40, ende = weg.lang - 0.9; for (let i = 0; i <= n; i++) { const q = weg.bei(ab + (ende - ab) * i / n); p.push([q.x, q.z]); }
      const e = weg.bei(weg.lang), a = e.dreh * G, v = [Math.cos(a), -Math.sin(a)], w = [Math.sin(a), Math.cos(a)], spitze = (r, f, y) => { const o = weg.bei(ende), P = (l, q) => new T.Vector3(o.x + v[0] * l + w[0] * q, 0, o.z + v[1] * l + w[1] * q), g = new T.BufferGeometry().setFromPoints([P(-r, -0.72 - r * 1.6), P(1.05 + r * 1.7, 0), P(-r, 0.72 + r * 1.6)]), m = new T.Mesh(g, new T.MeshBasicMaterial({ color: f, side: T.DoubleSide, transparent: true, depthWrite: false })); m.position.y = y; m.renderOrder = y > 0.1 ? 3 : 2; this.dazu(m); };
      this.spur(p, 0.84, '#ffffff', 1, 0.07); spitze(0.13, '#ffffff', 0.08); const m = this.spur(p, 0.56, farbe, 1, 0.12); m.renderOrder = 3; spitze(0, farbe, 0.13);
    },
    faecherBei(mitte, dreh) { const g = this.faecher(mitte, 'blick', 50, 4.2); g.rotation.y = dreh * G; return g; } // Blickfeld, wenn der Fuchs nicht nach Osten schaut
  });
  global.RadlLinks = Links; Object.assign(Links, { Weg, AMPEL, bogenAb, MASSE: { R, RECHTS, MITTE, WARTET, UEBERWEG, HAELT, SPUR, HALTLINIE } });
})(window);
