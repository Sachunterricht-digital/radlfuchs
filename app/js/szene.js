/* Zeichnet eine Kreuzung als Landschaft. Was fährt und wartet, rechnet kreuzung.js.
   Maße in Metern, x zeigt nach Osten, z nach Süden. Straße, Linien und Ampeln sind exakt gebaut,
   Häuser, Bäume und Hügel sind Schmuck. */
(function (global) {
  'use strict';
  const T = global.THREE, F = global.RadlFuchsRad, METER = 0.15; // Meter je Einheit in verkehr.js
  const TINTE = '#12303f', ASPHALT = '#5f6772', WEG = '#f3e3c3', GRAS = '#a5d95f', DACH = '#5b93c0', ZIEGEL = '#e8825f';
  const LAUB = ['#5fa83a', '#78c043', '#9ad655'], LAUBRAND = '#3f8a35', PFEIL = '#11b4c8', HAUSRAND = '#5b7d92';
  const R = 3.25, ECKE = 2.5, GEHWEG = 2.6, FURT = [6, 9], HALTLINIE = 10.5, LANG = 95; // halbe Fahrbahn 3,25 m
  const BLICKBREITE = 0.42, BLICKWINKEL = 0.85; // Fächer 48 Grad breit, zur Seite schaut er schräg in die Querstraße
  const klemm = t => Math.max(0, Math.min(1, t)), weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };

  class Szene {
    // opt.ampel === false: Wohnstraße ohne Ampeln und ohne Linien, hier gilt Rechts vor Links
    // opt.blickfeld: heller Fächer auf dem Boden zeigt, wohin der Fuchs schaut
    constructor(ziel, bilder, opt = {}) {
      this.opt = opt; this.mitAmpel = opt.ampel !== false;
      this.szene = new T.Scene(); this.t = 0; this.wolken = []; this.lampen = {}; this.fussLampen = [];
      this.saat = 7;
      const stufen = new T.DataTexture(new Uint8Array([178, 178, 178, 255, 226, 226, 226, 255, 255, 255, 255, 255]), 3, 1);
      stufen.minFilter = stufen.magFilter = T.NearestFilter; stufen.needsUpdate = true; this.stufen = stufen;
      this.fest = new T.Group(); this.szene.add(this.fest);
      this.licht(); this.strasse(); if (this.mitAmpel) this.ampeln(); this.kulisse(); this.schmelzen();
      this.autoBauen(); this.fuchsBauen(bilder); this.pfeile = { fuchs: this.pfeilBauen(), auto: this.pfeilBauen() }; if (opt.blickfeld) this.blickfeldBauen();
      this.kamera = new T.PerspectiveCamera(30, 1, 2, 700); this.kamera.rotation.order = 'YXZ';
      this.r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap;
      ziel.appendChild(this.r.domElement);
    }
    zufall() { this.saat = (this.saat * 16807) % 2147483647; return this.saat / 2147483647; }

    // ---------- Baukasten
    toon(farbe, opt) { return new T.MeshToonMaterial(Object.assign({ color: farbe, gradientMap: this.stufen }, opt)); }
    teil(geo, farbe, rand, eltern, randfarbe) {
      const m = new T.Mesh(geo, this.toon(farbe)); m.castShadow = m.receiveShadow = true; eltern.add(m);
      if (rand) m.add(new T.Mesh(huelle(geo, rand), new T.MeshBasicMaterial({ color: randfarbe || TINTE, side: T.BackSide })));
      return m;
    }
    quader(b, h, t, farbe, rand, eltern, rund = 0.06, rf) { return this.teil(new T.RoundedBoxGeometry(b, h, t, 2, Math.min(rund, b / 2.1, h / 2.1, t / 2.1)), farbe, rand, eltern, rf); }
    rohr(r1, r2, h, farbe, rand, eltern, n = 18, rf) { return this.teil(new T.CylinderGeometry(r1, r2, h, n), farbe, rand, eltern, rf); }
    flaeche(b, t, farbe, x, z, y, eltern = this.szene) {
      const m = new T.Mesh(new T.PlaneGeometry(b, t), new T.MeshLambertMaterial({ color: farbe }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; eltern.add(m); return m;
    }
    // Alles Unbewegte zu zwei Netzen zusammenfassen, damit auch ältere iPads mitkommen
    schmelzen() {
      this.fest.updateMatrixWorld(true);
      const voll = [], rand = [], c = new T.Color();
      this.fest.traverse(m => {
        if (!m.isMesh) return;
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), n = g.attributes.position.count, f = new Float32Array(n * 3);
        for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
        g.applyMatrix4(m.matrixWorld); c.copy(m.material.color);
        for (let i = 0; i < n; i++) { f[3 * i] = c.r; f[3 * i + 1] = c.g; f[3 * i + 2] = c.b; }
        g.setAttribute('color', new T.BufferAttribute(f, 3));
        (m.material.side === T.BackSide ? rand : voll).push(g);
      });
      this.szene.remove(this.fest); this.fest.clear(); // die Einzelteile werden nicht mehr gebraucht
      const a = new T.Mesh(T.mergeGeometries(voll), this.toon('#ffffff', { vertexColors: true })); a.castShadow = a.receiveShadow = true;
      const b = new T.Mesh(T.mergeGeometries(rand), new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }));
      this.szene.add(a, b);
    }
    licht() {
      this.szene.add(new T.HemisphereLight('#ffffff', '#e6f3d0', 2.1));
      const s = new T.DirectionalLight('#fff6df', 1.9); s.position.set(-22, 38, 20); s.castShadow = true;
      s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, far: 110 });
      s.shadow.bias = -0.0008; s.shadow.normalBias = 0.05; this.szene.add(s);
      const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, '#8fd3f8'); g.addColorStop(0.5, '#d8f1fc'); x.fillStyle = g; x.fillRect(0, 0, 4, 512);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; this.szene.background = t;
    }

    // ---------- Straße und Linien
    strasse() {
      const s = this.szene;
      this.flaeche(460, 460, GRAS, 0, 0, 0);
      this.flaeche(2 * (R + ECKE), 2 * (R + ECKE), ASPHALT, 0, 0, 0.018);
      this.flaeche(2 * LANG, 2 * R, ASPHALT, 0, 0, 0.02); this.flaeche(2 * R, 2 * LANG, ASPHALT, 0, 0, 0.021);
      const e = R + ECKE, o = R + GEHWEG;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        // Gehweg mit runder Ecke, Bordstein 13 cm
        const p = [[LANG, R]]; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 - i / 20 * Math.PI / 2; p.push([e + ECKE * Math.cos(a), e + ECKE * Math.sin(a)]); } p.push([R, LANG]);
        const rand = p.map(q => new T.Vector2(q[0] * sx, q[1] * sz));
        const g = new T.ExtrudeGeometry(new T.Shape([...rand, new T.Vector2(o * sx, LANG * sz), new T.Vector2(o * sx, o * sz), new T.Vector2(LANG * sx, o * sz)]), { depth: 0.13, bevelEnabled: false });
        g.rotateX(Math.PI / 2); g.translate(0, 0.13, 0);
        const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: WEG })); m.receiveShadow = true; s.add(m);
        const ecke = new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(R * sx, R * sz), ...rand.slice(1, -1)])), new T.MeshLambertMaterial({ color: ASPHALT, side: T.DoubleSide }));
        ecke.rotation.x = Math.PI / 2; ecke.position.y = 0.022; ecke.receiveShadow = true; s.add(ecke);
        const kanten = []; for (let i = 1; i < rand.length; i++) kanten.push(new T.TubeGeometry(new T.LineCurve3(new T.Vector3(rand[i - 1].x, 0.13, rand[i - 1].y), new T.Vector3(rand[i].x, 0.13, rand[i].y)), 1, 0.03, 5));
        s.add(new T.Mesh(T.mergeGeometries(kanten), new T.MeshBasicMaterial({ color: '#40525e' })));
      }
      if (!this.mitAmpel) return;
      // Je Arm: Leitlinie, Haltlinie nur auf der zufahrenden Seite, Fußgängerfurt
      const linien = [];
      for (let d = 0; d < 4; d++) {
        const legen = (a, q, la, lq) => { const [x, z] = [[-a, q], [-q, -a], [a, -q], [q, a]][d], g = new T.PlaneGeometry(d % 2 ? lq : la, d % 2 ? la : lq); g.rotateX(-Math.PI / 2); g.translate(x, 0.035, z); linien.push(g); };
        for (let a = HALTLINIE + 1.5; a < LANG; a += 4.5) legen(a, 0, 3, 0.14);
        legen(HALTLINIE - 0.25, R / 2, 0.5, R - 0.1);
        for (const f of FURT) for (let q = -R + 0.25; q < R; q += 0.72) legen(f, q, 0.14, 0.48);
      }
      const m = new T.Mesh(T.mergeGeometries(linien), new T.MeshLambertMaterial({ color: '#ffffff' })); m.receiveShadow = true; s.add(m);
    }

    // ---------- Ampeln. Rot oben, Gelb in der Mitte, Grün unten
    ampeln() {
      const q = R + 0.75, h = HALTLINIE - 0.65, LAMPE = [['rot', '#ff3b30', '#5a2526'], ['gelb', '#ffc917', '#5d4d1c'], ['gruen', '#2fd15b', '#1d4a30']];
      for (const l of [...LAMPE.map(l => l[0])]) for (const wer of ['fuchs', 'auto']) this.lampen[wer + l] = [];
      const fahr = (x, z, dreh, wer) => { // Vorderseite zeigt nach +z
        const g = new T.Group(), b = new T.Group(); for (const k of [g, b]) { k.position.set(x, 0.13, z); k.rotation.y = dreh; k.scale.setScalar(1.18); } this.fest.add(g); this.szene.add(b);
        this.rohr(0.075, 0.09, 3.9, '#a9b4bc', 0.03, g).position.y = 1.95; this.rohr(0.16, 0.18, 0.2, '#8b979f', 0.03, g).position.y = 0.1;
        this.quader(0.62, 1.62, 0.36, '#24323b', 0.045, g, 0.12).position.set(0, 3.25, 0.22);
        LAMPE.forEach(([name, an, aus], i) => {
          const y = 3.75 - i * 0.5, l = new T.Mesh(new T.CircleGeometry(0.185, 28), new T.MeshBasicMaterial({ color: aus })); l.position.set(0, y, 0.415); b.add(l);
          const s = new T.Mesh(new T.CircleGeometry(0.29, 28), new T.MeshBasicMaterial({ color: an, transparent: true, opacity: 0.35, depthWrite: false })); s.position.set(0, y, 0.42); b.add(s);
          const blende = new T.Mesh(new T.CylinderGeometry(0.215, 0.215, 0.15, 18, 1, true, Math.PI / 2, Math.PI), new T.MeshBasicMaterial({ color: '#151f26', side: T.DoubleSide })); blende.rotation.x = Math.PI / 2; blende.position.set(0, y, 0.47); b.add(blende);
          this.lampen[wer + name].push({ l, s, an: new T.Color(an), aus: new T.Color(aus) });
        });
      };
      fahr(-h, q, -Math.PI / 2, 'fuchs'); fahr(h, -q, Math.PI / 2, 'fuchs'); fahr(q, h, 0, 'auto'); fahr(-q, -h, Math.PI, 'auto');
      const bild = geht => new T.MeshBasicMaterial({ map: maennchen(geht) }), an = [bild(false), bild(true)], aus = new T.MeshBasicMaterial({ color: '#0f181d' });
      const fuss = (x, z, dreh, wer) => {
        const g = new T.Group(), b = new T.Group(); for (const k of [g, b]) { k.position.set(x, 0.13, z); k.rotation.y = dreh; } this.fest.add(g); this.szene.add(b);
        this.rohr(0.06, 0.07, 2.9, '#a9b4bc', 0.028, g).position.y = 1.45; this.quader(0.42, 0.86, 0.26, '#24323b', 0.035, g, 0.08).position.set(0, 2.55, 0.18);
        const l = [2.75, 2.35].map(y => { const m = new T.Mesh(new T.PlaneGeometry(0.33, 0.33), aus); m.position.set(0, y, 0.325); b.add(m); return m; });
        this.fussLampen.push({ wer, l });
      };
      this.fussBilder = { an, aus };
      const m = (FURT[0] + FURT[1]) / 2 + 1.1, p = R + 0.55;
      for (const s of [-1, 1]) { // Wer die West-Ost-Straße quert, geht neben dem Auto her
        fuss(s * m, -p, 0, 'nebenAuto'); fuss(s * m, p, Math.PI, 'nebenAuto');
        fuss(-p, s * m, Math.PI / 2, 'nebenFuchs'); fuss(p, s * m, -Math.PI / 2, 'nebenFuchs');
      }
    }
    ampelStand(ampel, fuss) {
      for (const wer of ['fuchs', 'auto']) for (const f of ['rot', 'gelb', 'gruen']) {
        const an = ampel[wer] === f || ampel[wer] === 'rotgelb' && f !== 'gruen';
        for (const l of this.lampen[wer + f]) { l.l.material.color.copy(an ? l.an : l.aus); l.s.visible = an; }
      }
      for (const { wer, l } of this.fussLampen) { l[0].material = fuss[wer] ? this.fussBilder.aus : this.fussBilder.an[0]; l[1].material = fuss[wer] ? this.fussBilder.an[1] : this.fussBilder.aus; }
    }

    // ---------- Schmuck
    baum(x, z, k = 1, fein = 3) {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = this.zufall() * 6; g.scale.setScalar(k); this.fest.add(g);
      this.rohr(0.16, 0.27, 2, '#a9713d', 0.04, g, 10, '#6e4a2a').position.y = 1;
      const b = (X, Y, Z, r, f) => this.teil(new T.IcosahedronGeometry(r, fein), f, 0.05, g, LAUBRAND).position.set(X, Y, Z);
      b(0, 2.6, 0, 1.25, LAUB[1]); for (let i = 0; i < 5; i++) { const a = i * 1.257; b(Math.cos(a) * 0.95, 2.3 + i % 2 * 0.35, Math.sin(a) * 0.95, 0.82, LAUB[i % 2]); } b(0.1, 3.5, 0.05, 0.9, LAUB[2]);
    }
    busch(x, z, k = 1) { for (const [a, b, r] of [[-0.6, 0, 0.55], [0, 0.1, 0.75], [0.65, -0.05, 0.5]]) this.teil(new T.IcosahedronGeometry(r * k, 4), LAUB[r > 0.7 ? 2 : 1], 0.035, this.fest, LAUBRAND).position.set(x + a * k, r * k * 0.55, z + b * k); }
    haus(x, z, dreh, b = 7, t = 6, dach = DACH, weg = 4.2) {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = dreh; this.fest.add(g); const h = 3.4, first = 2.7;
      const s = new T.Shape(); s.moveTo(-t / 2, 0); s.lineTo(-t / 2, h); s.lineTo(0, h + first); s.lineTo(t / 2, h); s.lineTo(t / 2, 0); s.closePath();
      const k = new T.ExtrudeGeometry(s, { depth: b, bevelEnabled: false }); k.translate(0, 0, -b / 2); k.rotateY(Math.PI / 2); this.teil(k, '#fdf8ea', 0.04, g, HAUSRAND);
      const n = Math.atan2(first, t / 2), l = Math.hypot(first, t / 2) + 0.7;
      for (const q of [-1, 1]) { const r = this.quader(b + 0.9, 0.2, l, dach, 0.04, g, 0.05, HAUSRAND); r.rotation.x = q * n; r.position.set(0, h + 1.25, q * (t / 4 + 0.16)); }
      this.quader(0.7, 1.5, 0.7, '#e58a5f', 0.035, g, 0.05, HAUSRAND).position.set(b * 0.25, h + 2.4, -0.9);
      const oeffnung = (X, Y, Z, B, H, f, r = 0) => { const o = new T.Group(); o.position.set(X, Y, Z); o.rotation.y = r; g.add(o); this.quader(B + 0.26, H + 0.26, 0.1, '#ffffff', 0.025, o, 0.03, HAUSRAND); this.quader(B, H, 0.1, f, 0, o, 0.03).position.z = 0.05; if (f !== '#2b7a86') { this.quader(0.07, H, 0.1, '#ffffff', 0, o, 0.02).position.z = 0.07; } };
      const glas = '#8fd0ec'; oeffnung(-b * 0.3, 1.9, t / 2, 1.1, 1.2, glas); oeffnung(b * 0.3, 1.9, t / 2, 1.1, 1.2, glas); oeffnung(0, 1.15, t / 2, 1, 2.05, '#2b7a86');
      for (const q of [-1, 1]) { oeffnung(q * b / 2, 1.9, 0, 1.2, 1.2, glas, q * Math.PI / 2); oeffnung(q * b / 2, 4.4, 0, 0.9, 0.9, glas, q * Math.PI / 2); }
      const w = this.flaeche(1.5, weg, WEG, 0, 0, 0.03, new T.Group()); w.position.set(0, 0.03, t / 2 + weg / 2); g.updateMatrixWorld(true); w.applyMatrix4(g.matrixWorld); this.szene.add(w);
    }
    kulisse() {
      const Z = ZIEGEL, O = -Math.PI / 2, S = Math.PI;
      for (const h of [[-13, -13, 0], [-24.5, -13.5, 0, 7.5, 6, Z], [13.5, -13, 0, 8], [25, -14, 0, 7, 6, Z], [37, -13, 0, 7.5], [-37, -13, 0], [-14, -27, 0, 7, 6, Z], [14, -29, 0], [15, 17, O, 7, 6, Z, 5.4], [27, 15, S, 7.5], [-27, 17, S]]) this.haus(...h);
      for (const [x, z, k] of [[-8.6, -19, 1.15], [-19, -9.6, 0.95], [-30.5, -10, 1.1], [19.4, -9.8, 1], [8.8, -20, 1.1], [31, -10, 1.15], [21, 9, 0.95], [34, 10, 1.1], [-20.5, 11, 1], [43, -11, 1.2]]) this.baum(x, z, k);
      for (const [x, z, k] of [[-20, -22, 1.3], [21, -22, 1.35], [-9, -34, 1.2], [9, -37, 1.2], [29, -27, 1.4], [-30, -26, 1.4], [-44, -11, 1.1], [9, 26, 1.1], [-14, 24, 1.1], [-33, 11, 1.05], [-9, 30, 1.1], [45, 14, 1.2], [9.6, 35, 1.1], [52, -20, 1.5], [-52, -20, 1.5]]) this.baum(x, z, k, 2);
      for (let i = 0; i < 24; i++) { const w = -1.15 + i * 0.12 + this.zufall() * 0.07, r = 48 + this.zufall() * 16; this.baum(Math.sin(w) * r, -Math.cos(w) * r, 1.3 + this.zufall() * 0.7, 2); }
      for (const [x, z, k] of [[-8, -7.7, 0.9], [8.2, -7.8, 0.9], [-16.5, -8, 0.8], [24, -8, 0.9], [17, 8, 0.8], [7.6, 13, 0.8], [-28, -8, 0.9], [-7.8, 16, 0.8], [36, -8, 0.9], [-7.2, 8.4, 0.6], [-17, 8.6, 0.7], [-7, 12.5, 0.55], [-25, 8, 1], [8.4, 8.2, 0.7]]) this.busch(x, z, k);
      // Blumen
      const farben = { '#ffffff': [], '#ffe15a': [], '#ff9ec0': [] }, namen = Object.keys(farben);
      for (let i = 0; i < 260; i++) { const x = (this.zufall() - 0.5) * 70, z = (this.zufall() - 0.5) * 60; if (Math.abs(x) < 6.6 || Math.abs(z) < 6.6) continue; const g = new T.CircleGeometry(0.09, 6); g.rotateX(-Math.PI / 2); g.translate(x, 0.06, z); farben[namen[i % 3]].push(g); }
      for (const f of namen) this.szene.add(new T.Mesh(T.mergeGeometries(farben[f]), new T.MeshBasicMaterial({ color: f })));
      // Gestaffelte Hügel, hinten blasser
      for (const [r, h, dh, f, p] of [[232, 23, 9, '#b4dbe9', 0.4], [172, 13.5, 5.5, '#a3d5c4', 2.1], [122, 8.6, 3, '#93cf8c', 4.4], [84, 5.2, 1.6, '#97d362', 0.9]]) {
        const v = [], ix = [], n = 160;
        for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, y = h + dh * (Math.sin(a * 3 + p) * 0.6 + Math.sin(a * 7 + p * 2.3) * 0.3 + Math.sin(a * 13 + p) * 0.1); v.push(Math.sin(a) * r, -1, -Math.cos(a) * r, Math.sin(a) * r, y, -Math.cos(a) * r); if (i < n) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); this.szene.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: f, side: T.DoubleSide })));
      }
      for (const [w, y, k] of [[-0.2, 62, 0.8], [0.42, 50, 1.15], [0.85, 63, 0.9], [1.3, 47, 1.1], [-0.9, 56, 1], [2.6, 60, 1]]) {
        const g = new T.Group(), kugeln = [[-9, 0, 5], [-3, 3, 7], [5, 2, 6], [11, -0.5, 4.4]].map(([a, b, r]) => { const q = new T.SphereGeometry(r * k, 20, 12); q.scale(1.25, 0.62, 0.2); q.translate(a * k, b * k, 0); return q; });
        g.add(new T.Mesh(T.mergeGeometries(kugeln), new T.MeshBasicMaterial({ color: '#ffffff' }))); g.children[0].position.set(0, y, -245); g.rotation.y = -w; this.szene.add(g); this.wolken.push(g);
      }
    }

    // ---------- Auto, Front zeigt nach +x
    autoBauen() {
      const g = this.auto = new T.Group(), k = this.karosse = new T.Group(); g.add(k); this.szene.add(g); g.rotation.order = 'YXZ'; const farbe = '#e8413a';
      const profil = (p, b, rund) => { const s = new T.Shape(); s.moveTo(...p[0]); for (const q of p.slice(1)) q.length > 2 ? s.quadraticCurveTo(...q) : s.lineTo(...q); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: b - 2 * rund, bevelSize: rund, bevelThickness: rund, bevelSegments: 4, curveSegments: 8 }); e.translate(0, 0, -(b - 2 * rund) / 2); return this.teil(e, farbe, 0.04, k); };
      profil([[-1.95, 0.42], [-2, 0.85], [-1.98, 1.02, -1.8, 1.05], [1.1, 1.02], [1.85, 0.92, 1.95, 0.72], [1.97, 0.42]], 1.78, 0.1);
      profil([[-1.62, 1.05], [-1.35, 1.5], [-1.25, 1.6, -1.05, 1.6], [0.1, 1.6], [0.28, 1.58, 0.4, 1.46], [0.95, 1.05]], 1.5, 0.09);
      const glas = new T.MeshBasicMaterial({ color: '#bfe6f5', side: T.DoubleSide }), dunkel = new T.MeshBasicMaterial({ color: TINTE, side: T.DoubleSide });
      const seite = (p, z) => { const m = new T.Mesh(new T.ShapeGeometry(new T.Shape(p.map(a => new T.Vector2(...a)))), glas); m.position.z = z; k.add(m); const mx = p.reduce((s, a) => s + a[0], 0) / p.length, my = p.reduce((s, a) => s + a[1], 0) / p.length, r = new T.Mesh(new T.ShapeGeometry(new T.Shape(p.map(a => new T.Vector2(a[0] + Math.sign(a[0] - mx) * 0.03, a[1] + Math.sign(a[1] - my) * 0.03)))), dunkel); r.position.z = z - Math.sign(z) * 0.004; k.add(r); };
      for (const z of [-0.76, 0.76]) { seite([[-1.42, 1.12], [-1.2, 1.52], [-0.45, 1.54], [-0.45, 1.12]], z); seite([[-0.35, 1.12], [-0.35, 1.54], [0.1, 1.54], [0.3, 1.47], [0.76, 1.12]], z); }
      const scheibe = (x1, y1, x2, y2, b) => { const l = Math.hypot(x2 - x1, y2 - y1), o = new T.Group(), v = new T.Mesh(new T.PlaneGeometry(b, l), glas), r = new T.Mesh(new T.PlaneGeometry(b + 0.07, l + 0.07), dunkel); v.rotation.y = r.rotation.y = Math.PI / 2; r.position.x = (x1 < 0 ? 1 : -1) * 0.012; o.add(v, r); o.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); o.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; k.add(o); };
      scheibe(-1.7, 1.16, -1.46, 1.53, 1.28); scheibe(1.02, 1.12, 0.55, 1.47, 1.3);
      this.raeder = [];
      for (const x of [-1.22, 1.2]) for (const s of [-1, 1]) {
        const w = new T.Group(); w.position.set(x, 0.36, s * 0.82); g.add(w); this.raeder.push(w);
        this.rohr(0.36, 0.36, 0.24, '#2b343b', 0.03, w, 28).rotation.x = Math.PI / 2; this.rohr(0.21, 0.21, 0.26, '#d5dde2', 0.015, w, 20).rotation.x = Math.PI / 2;
        for (let i = 0; i < 5; i++) { const l = new T.Mesh(new T.CircleGeometry(0.045, 10), dunkel); l.position.set(Math.cos(i * 1.2566) * 0.125, Math.sin(i * 1.2566) * 0.125, s * 0.134); w.add(l); }
      }
      this.bremslicht = [];
      for (const s of [-1, 1]) { const b = this.quader(0.1, 0.2, 0.34, '#b3201f', 0.025, k); b.position.set(-2.06, 0.84, s * 0.62); this.bremslicht.push(b); this.quader(0.1, 0.18, 0.34, '#fff6cf', 0.025, k).position.set(2.02, 0.74, s * 0.6); this.quader(0.16, 0.14, 0.2, farbe, 0.025, k).position.set(0.62, 1.12, s * 0.98); }
      g.userData.blinker = [];                                                   // Fahrtrichtungsanzeiger vorn und hinten. Zu sehen sind sie nur, wenn sie leuchten: blinken() in stations-szene.js
      for (const s of [-1, 1]) for (const [x, y] of [[-2.07, 0.84], [2.03, 0.74]]) { const b = this.quader(0.14, 0.2, 0.16, '#ff9d1c', 0.025, k); b.position.set(x, y, s * 0.83); b.visible = false; b.userData.seite = s; g.userData.blinker.push(b); }
      const dritte = this.quader(0.05, 0.07, 0.5, '#8d1a1a', 0.012, k); dritte.position.set(-1.42, 1.57, 0); this.bremslicht.push(dritte);
      this.quader(0.05, 0.15, 0.56, '#ffffff', 0.018, k).position.set(-2.1, 0.6, 0); this.quader(0.05, 0.13, 0.54, '#ffffff', 0.018, k).position.set(2.07, 0.5, 0);
      this.autoWerte = { neigung: 0, v: 0 };
    }
    // ---------- Fuchs: schräg gesehen als Figur, von oben als Draufsicht
    fuchsBauen(bilder) {
      const g = this.fuchs = new T.Group(), b = 2.35, h = b * F.H / F.B; this.szene.add(g);
      const c = this.fc = document.createElement('canvas'); c.width = 848; c.height = 792; this.fx = c.getContext('2d'); this.fuchsBild = bilder.rad;
      const t = this.ft = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
      this.fs = new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3, side: T.DoubleSide })); this.fs.position.y = h / 2 - 0.09; this.fs.castShadow = true; g.add(this.fs);
      const oc = document.createElement('canvas'); oc.width = 880; oc.height = 360; this.ox = oc.getContext('2d'); this.obenBilder = [bilder.oben, bilder.obenKopf];
      const o = this.ot = new T.CanvasTexture(oc); o.colorSpace = T.SRGBColorSpace; o.anisotropy = 8;
      this.fo = new T.Mesh(new T.PlaneGeometry(2.45, 2.45 * 90 / 220), new T.MeshBasicMaterial({ map: o, transparent: true, depthWrite: false })); this.fo.rotation.x = -Math.PI / 2; this.fo.position.y = 0.9; g.add(this.fo);
      this.fw = { rad: 0, kurbel: 0.6, fuss: 0, v: 0, blick: 0, koepfe: bilder.koepfe }; this.obenMalen();
    }
    obenMalen() { // Draufsicht, der Kopf dreht sich um den Hals
      const c = this.ox, [leib, kopf] = this.obenBilder; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 880, 360); c.drawImage(leib, 0, 0, 880, 360);
      c.translate(452, 180); c.rotate(this.fw.blick * 1.05); c.translate(-452, -180); c.drawImage(kopf, 0, 0, 880, 360); this.ot.needsUpdate = true;
    }

    // ---------- Blickfeld: Fächer vor dem Fuchs, dreht sich mit dem Kopf
    blickfeldBauen() {
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), v = x.createRadialGradient(128, 128, 0, 128, 128, 128);
      v.addColorStop(0, 'rgba(255,255,255,.85)'); v.addColorStop(0.5, 'rgba(255,255,255,.6)'); v.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = v; x.fillRect(0, 0, 256, 256);
      const m = new T.Mesh(new T.CircleGeometry(12, 32, -BLICKBREITE, 2 * BLICKBREITE), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2;
      const g = this.blickfeld = new T.Group(); g.add(m); g.visible = false; g.hell = 0; this.szene.add(g);
    }
    blickfeldStand(k, dt) {
      const g = this.blickfeld, f = k.fuchs, an = f && (k.blick || k.sucht) ? 1 : 0; g.hell += Math.max(-dt * 4, Math.min(dt * 4, an - g.hell)); if (!f) g.hell = 0;
      g.visible = g.hell > 0.01; if (!g.visible) return;
      g.position.set(f.ort.x * METER + 0.3, 0.26, f.ort.y * METER); g.rotation.y = -this.fw.blick * BLICKWINKEL; g.children[0].material.opacity = g.hell;
    }

    // ---------- Richtungspfeil: türkises Band mit weißem Rand, schwebt knapp über der Straße
    pfeilBauen() {
      const n = 25, ix = []; for (let i = 1; i < n; i++) { const a = 2 * i; ix.push(a - 2, a - 1, a, a, a - 1, a + 1); } ix.push(2 * n, 2 * n + 1, 2 * n + 2);
      const lagen = ['#ffffff', PFEIL].map((farbe, i) => {
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array((2 * n + 3) * 3), 3)); g.setIndex(ix);
        const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: farbe, side: T.DoubleSide, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 1 + i; m.visible = false; this.szene.add(m); return m;
      });
      return lagen;
    }
    pfeilStand(lagen, p) {
      lagen.forEach((m, lage) => {
        m.visible = !!p; if (!p) return;
        const rand = lage ? 0 : 0.17, b = 0.4 + rand, kopf = 1.08 + rand * 2.35, lang = 1.6, y = 0.3 + lage * 0.02, a = m.geometry.attributes.position, q = p.punkte, n = q.length;
        const setze = (i, o, laengs, quer) => a.setXYZ(i, o.x * METER + o.dx * laengs - o.dy * quer, y, o.y * METER + o.dy * laengs + o.dx * quer);
        q.forEach((o, i) => { const v = i ? (i === n - 1 ? -lang : 0) : -rand; setze(2 * i, o, v, -b); setze(2 * i + 1, o, v, b); });
        const o = q[n - 1]; setze(2 * n, o, -lang - rand, -kopf); setze(2 * n + 1, o, rand * 2, 0); setze(2 * n + 2, o, -lang - rand, kopf);
        a.needsUpdate = true; m.material.opacity = p.deckung;
      });
    }

    // ---------- Ein Bild weiter. k ist die Kreuzung aus kreuzung.js
    zeigen(k, dt) {
      if (this.mitAmpel) this.ampelStand(k.ampel, k.fussgaenger);
      const u = k.auto, a = this.autoWerte; this.auto.visible = !!u;
      if (u) {
        const v = u.v * METER, brems = dt > 0 ? (v - a.v) / dt : 0; if (dt > 0) a.v = v;
        this.auto.position.set(u.ort.x * METER, 0.02, u.ort.y * METER); this.auto.rotation.y = Math.atan2(-u.ort.dy, u.ort.dx);
        a.neigung += (Math.max(-0.03, Math.min(0.022, brems * 0.008)) - a.neigung) * Math.min(1, dt * 7); this.karosse.rotation.z = a.neigung;
        for (const r of this.raeder) r.rotation.z = -u.s * METER / 0.36;
        const an = v < 0.05 || brems < -0.4; if (dt > 0) for (const b of this.bremslicht) b.material.color.set(an ? '#ff2f26' : '#a11d1c');
      }
      const f = k.fuchs, w = this.fw; this.fuchs.visible = !!f;
      if (f) {
        const v = f.v * METER, tritt = v > 0.15 && v >= w.v - 0.004; if (dt > 0) {
          w.rad = f.s * METER / (F.RADIUS / F.B * 2.35);
          if (tritt) w.kurbel += v * dt / 0.395 / 2.1; // Übersetzung
          else { const ziel = Math.round((w.kurbel + 1.1) / (2 * Math.PI)) * 2 * Math.PI - 1.1; w.kurbel += (ziel - w.kurbel) * Math.min(1, dt * 5); }
          w.fuss = klemm(w.fuss + (v < 0.45 && !tritt ? dt * 3 : -dt * 2.6)); w.v = v;
        }
        this.fuchs.position.set(f.ort.x * METER, 0.03, f.ort.y * METER);
        const c = this.fx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 848, 792); c.scale(1.6, 1.6); F.zeichne(c, this.fuchsBild, w); this.ft.needsUpdate = true;
        const ziel = k.blick || 0, alt = w.blick; w.blick += Math.max(-dt * 5, Math.min(dt * 5, ziel - w.blick)); if (w.blick !== alt) this.obenMalen();
      }
      if (this.blickfeld) this.blickfeldStand(k, dt);
      for (const [i, g] of this.wolken.entries()) g.rotation.y -= dt * (0.0016 + i % 3 * 0.0006);
    }
    // t = 0 Plan von oben, t = 1 Landschaft
    blick(t) {
      const e = weich(t), schmal = klemm(1.4 - this.b / this.h), hoehe = (90 - (80.4 - 9 * schmal) * e) * Math.PI / 180, dreh = -47 * Math.PI / 180 * weich(t * 1.05), fov0 = 10 + 23 * weich((t - 0.1) / 0.9);
      const seite = this.b / this.h, halb = Math.exp(Math.log(15) + (Math.log(this.mitAmpel ? 8.7 : 7.9) - Math.log(15)) * e) * Math.max(1, (1.02 + (this.mitAmpel ? 0.82 : 0.74) * e) / seite), 
        weit = halb / Math.tan(fov0 * Math.PI / 360), d = weit + (Math.min(weit, 29.5) - weit) * e, fov = Math.atan(halb / d) * 360 / Math.PI; // hochkant lieber weitwinklig als durch ein Haus zurück
      const k = this.kamera, zx = (this.mitAmpel ? -0.35 : -1.95) * e, zy = 2.1 * e, zz = 0.4 + (this.mitAmpel ? 1.87 : 0.15) * e;
      k.fov = fov; k.aspect = seite; k.near = Math.max(2, d - 60); k.far = d + 420; k.updateProjectionMatrix();
      k.rotation.set(-hoehe, dreh, 0); k.position.set(zx + Math.sin(dreh) * Math.cos(hoehe) * d, zy + Math.sin(hoehe) * d, zz + Math.cos(dreh) * Math.cos(hoehe) * d);
      const oben = weich((hoehe * 180 / Math.PI - 60) / 16); this.fo.material.opacity = oben; this.fo.visible = oben > 0; this.fs.material.opacity = 1 - oben; this.fs.visible = oben < 0.7;
      this.fuchs.rotation.y = -0.35 * e;
    }
    groesse(b, h, dichte) { this.b = b; this.h = h; this.r.setPixelRatio(dichte); this.r.setSize(b, h); }
    malen() { this.r.render(this.szene, this.kamera); }
  }

  function huelle(geo, dicke) { // Umriss: dieselbe Form, etwas aufgeblasen und von innen gezeichnet
    const g = geo.clone(); g.deleteAttribute('uv'); g.deleteAttribute('normal');
    const h = T.mergeVertices(g, 1e-3); h.computeVertexNormals(); const p = h.attributes.position, n = h.attributes.normal;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * dicke, p.getY(i) + n.getY(i) * dicke, p.getZ(i) + n.getZ(i) * dicke);
    return h;
  }
  function maennchen(geht) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#0f181d'; x.fillRect(0, 0, 128, 128); x.strokeStyle = x.fillStyle = geht ? '#2fd15b' : '#ff3b30'; x.lineCap = x.lineJoin = 'round';
    x.beginPath(); x.arc(64, 24, 13, 0, 7); x.fill();
    const l = (b, ...p) => { x.lineWidth = b; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
    if (geht) { l(17, 62, 48, 60, 76); l(13, 60, 78, 80, 96, 84, 114); l(13, 58, 78, 48, 98, 32, 112); l(10, 62, 48, 82, 64, 94, 56); l(10, 60, 48, 42, 62, 36, 78); }
    else { l(22, 64, 50, 64, 78); l(13, 57, 80, 57, 114); l(13, 71, 80, 71, 114); l(10, 50, 48, 46, 80); l(10, 78, 48, 82, 80); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  global.RadlSzene = Szene;
})(window);
