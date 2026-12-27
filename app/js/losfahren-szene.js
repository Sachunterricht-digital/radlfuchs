/* Station 2 Losfahren: Wohnstraße, der Fuchs steht am rechten Fahrbahnrand und fährt nach Osten (+x). Rechts von ihm ist +z.
   Maße in Metern, Bordstein bei z = 3,25. Baut auf strasse.js auf. Die Kamera steht hinter dem Fuchs, darum ist links im Bild auch links vom Fuchs.
   stelle({...})        Fuchs: Ort, Blick, Handzeichen, Fuß. Was fehlt, bleibt wie zuvor
   wagen(x, z)          Auto in Fahrtrichtung des Fuchses, null nimmt es weg
   enten(vor)           Entenfamilie, vor = Meter hinter ihrem Platz neben dem Fuchs, null nimmt sie weg
   faecher, band        helle Felder am Boden, leer() räumt sie ab
   fenster = {x,y,b,h}  zeichnet dort zusätzlich, was der Fuchs hinter sich sieht
   karte(...)           Standbild für Auswahlkarten */
(function (global) {
  'use strict';
  const T = global.THREE, G = Math.PI / 180, R = 3.25;
  const STEHT = R - 0.42, FAEHRT = R - 0.8;                                   // Reifenspur: 42 cm neben dem Bordstein beim Stehen, 80 cm beim Fahren
  const SCHAR = [[-0.15, 1.2, 1, 0.75], [-0.95, 1.5, 0, 0.3], [-1.5, 1.3, 0, 0.5], [-1.95, 1.75, 0, 0.2]]; // x, z, groß, Drehung
  const FARBE = { wahl: '#ffffff', richtig: '#35b565', blick: '#fff6c9' };
  const klemm = t => Math.max(0, Math.min(1, t));

  class Los extends global.RadlStrasse {
    strasse() { // Wohnstraße ohne Leitlinie
      const f = this.flaeche; this.flaeche = function (b, t, ...rest) { return b === 3 && t === 0.14 ? null : f.call(this, b, t, ...rest); }; super.strasse(); this.flaeche = f;
      const wiese = this.szene.children.find(m => m.geometry && m.geometry.parameters.width === 460); wiese.renderOrder = -1; wiese.material.depthWrite = false; // zuerst und ohne Tiefe malen, sonst schimmert sie bei einzelnen Fenstergrößen durch die Straße
    }
    kulisse() { super.kulisse(); this.busch(4.4, 6.7, 0.75); this.baum(9.5, 7.9, 0.95); this.haus(-7.4, 10.4, Math.PI, 7, 5.6, '#e8825f', 2.6); this.busch(-1.9, 7.6, 0.6); this.baum(1.6, 9.6, 0.9); }
    fuchsBauen() { this.fuchs = global.RadlFuchsRaum({ lose: true, arme: true }); this.szene.add(this.fuchs); this.haltung = { x: 0, z: STEHT, dreh: 0, blick: 0, links: 0, rechts: 0, fuss: 1, weg: 0, staunen: 0 }; }
    fuchsNach() { /* steht über stelle() */ }
    anfang() { this.zusatz = []; this.fenster = null; this.wagen(null); this.stelle({}); this.beleuchten(0, 0); }

    // blick in Grad, minus = nach links. links, rechts: Handzeichen 0 bis 1. fuss 1 = rechter Fuß am Boden. weg: gerollte Meter
    stelle(neu) {
      const h = Object.assign(this.haltung, neu), f = this.fuchs, u = f.userData;
      f.position.set(h.x, 0.03, h.z); f.rotation.y = h.dreh * G; u.kopf.rotation.y = -h.blick * G; u.staunen(h.staunen); u.arme(h.links, h.rechts); u.fuss(h.fuss); u.rollen(h.weg); this.schatten();
    }
    schatten() { if (this.sonne && Math.abs(this.sonne.target.position.x - this.haltung.x) > 4) this.beleuchten(this.haltung.x, 0); if (this.r) this.r.shadowMap.needsUpdate = true; }
    wagen(x, z) { this.auto.visible = x != null; if (x != null) this.autoNach(x, z, 0); else this.schatten(); }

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

    // ---------- Helle Felder am Boden. mitte in Grad: 0 = vorn, minus = links
    faecher(mitte, art = 'wahl', weit = 50, r = 3, r0 = 0.95) {
      const g = new T.Group(), a = (-mitte - weit / 2) * G, w = weit * G, wahl = art === 'wahl';
      const leg = (geo, farbe, deckung, y, n) => { geo.rotateX(-Math.PI / 2); const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: farbe, transparent: true, opacity: deckung, depthWrite: false })); m.position.y = y; m.renderOrder = n; g.add(m); };
      leg(new T.RingGeometry(r0, r, 40, 1, a, w), FARBE[art], wahl ? 0.62 : 0.8, 0.2, 1);
      if (art !== 'blick') {
        const p = [], st = [], bogen = (q, von, bis) => { for (let i = 0; i <= 60; i++) { const t = von + (bis - von) * i / 60; p.push(new T.Vector2(Math.cos(t) * q, Math.sin(t) * q)); } }; bogen(r, a, a + w); bogen(r0, a + w, a); p.push(p[0].clone());
        const s = new T.Shape(p).getSpacedPoints(180);
        for (let i = 0; i < 180; i++) { if (wahl && Math.floor(i / 4) % 2) continue; const q = s[i], n = s[i + 1], t = new T.PlaneGeometry(q.distanceTo(n) + 0.02, 0.07); t.rotateZ(Math.atan2(n.y - q.y, n.x - q.x)); t.translate((q.x + n.x) / 2, (q.y + n.y) / 2, 0); st.push(t); }
        leg(T.mergeGeometries(st), wahl ? '#1f5b69' : '#ffffff', 1, 0.22, 2);
      }
      g.position.set(this.haltung.x, 0, this.haltung.z); return this.dazu(g);
    }
    band(x1, x2, z1, z2, farbe, deckung = 1, y = 0.06) {
      const g = new T.PlaneGeometry(x2 - x1, z2 - z1); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: farbe, transparent: true, opacity: deckung, depthWrite: false }));
      m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); m.renderOrder = 1; return this.dazu(m);
    }
    dazu(o) { this.zusatz.push(o); this.szene.add(o); return o; }
    leer() { for (const o of this.zusatz) { this.szene.remove(o); o.traverse(m => { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); } this.zusatz = []; }

    // ---------- Bild und Fingertipp
    aufSchirm(x, y, z) { const v = new T.Vector3(x, y, z).project(this.kamera); return { x: (v.x + 1) / 2 * this.b, y: (1 - v.y) / 2 * this.h }; }
    wohin(px, py) { // Richtung und Entfernung des Fingertipps vom Fuchs aus
      const p = new T.Vector3(); this.zeiger.setFromCamera(new T.Vector2(px / this.b * 2 - 1, 1 - py / this.h * 2), this.kamera); if (!this.zeiger.ray.intersectPlane(this.boden, p)) return null;
      const x = p.x - this.haltung.x, z = p.z - this.haltung.z; return { grad: Math.atan2(z, x) / G, weit: Math.hypot(x, z) };
    }
    malen() {
      super.malen(); const f = this.fenster; if (!f) return;
      const c = this.hinten ||= new T.PerspectiveCamera(38, 1, 2, 500), h = this.haltung, da = this.fuchs.visible; c.aspect = f.b / f.h; c.position.set(h.x - 0.5, 1.75, h.z - 0.35); c.lookAt(h.x - 14, 0.55, h.z - 2.15); c.updateProjectionMatrix();
      const zu = this.zusatz.map(o => o.visible); this.zusatz.forEach(o => { o.visible = false; }); this.fuchs.visible = false; this.ausschnitt(f.x, this.h - f.y - f.h, f.b, f.h); this.r.render(this.szene, c);
      this.ausschnitt(); this.fuchs.visible = da; this.zusatz.forEach((o, i) => { o.visible = zu[i]; });
    }
    ausschnitt(x = 0, y = 0, b = this.b, h = this.h) { this.r.setViewport(x, y, b, h); this.r.setScissor(x, y, b, h); this.r.setScissorTest(b !== this.b || h !== this.h); }
    karte(tun, kamera, b = 236, h = 176) { // malt auf die große Fläche und kopiert den Ausschnitt, danach ist der Fuchs wieder wie zuvor
      const alt = Object.assign({}, this.haltung), B = this.b, H = this.h, d = this.r.getPixelRatio(), c = document.createElement('canvas'), fenster = this.fenster; c.width = b * 2; c.height = h * 2;
      const k = Math.min(1, B / b, H / h), m = [b * k, h * k]; this.fenster = null; tun(); this.ausschnitt(0, 0, ...m); [this.b, this.h] = m; this.sehen(kamera); this.r.render(this.szene, this.kamera); [this.b, this.h] = [B, H];
      c.getContext('2d').drawImage(this.r.domElement, 0, Math.round((H - m[1]) * d), Math.round(m[0] * d), Math.round(m[1] * d), 0, 0, c.width, c.height); this.ausschnitt(); this.leer(); this.fenster = fenster; this.stelle(alt); return c;
    }
  }
  global.RadlLos = Los; global.RadlLos.MASSE = { R, STEHT, FAEHRT };
})(window);
