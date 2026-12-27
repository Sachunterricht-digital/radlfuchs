/* Straße für die geführten Übungen an den Stationen. Der Fuchs fährt nach Osten (+x), rechts von ihm ist +z. Maße in Metern, Bordstein bei z = 3,25.
   Baut auf strasse.js auf. Jede Station leitet davon ab und ergänzt, was sie braucht (Muster: losfahren-szene.js).
   Steht die Kamera hinter dem Fuchs, ist links im Bild auch links vom Fuchs.
   stelle({...})        Fuchs: Ort, Blick, Handzeichen, Fuß. Was fehlt, bleibt wie zuvor
   wagen(x, z)          Auto in Fahrtrichtung des Fuchses, null nimmt es weg
   faecher, band, dazu  helle Felder am Boden und anderes Beiwerk, leer() räumt alles davon ab
   fenster = {x,y,b,h}  zeichnet dort zusätzlich, was der Fuchs hinter sich sieht. Wohin er dabei blickt, legt hintenBlick() fest
   karte(...)           Standbild für Auswahlkarten
   wegraeumen()         alles weg, was nur zu einem Schritt gehört */
(function (global) {
  'use strict';
  const T = global.THREE, G = Math.PI / 180, R = 3.25;
  const STEHT = R - 0.42, FAEHRT = R - 0.8;                                   // Reifenspur: 42 cm neben dem Bordstein beim Stehen, 80 cm beim Fahren
  const RUHE = { x: 0, z: STEHT, dreh: 0, blick: 0, links: 0, rechts: 0, fuss: 1, weg: 0, staunen: 0 }; // steht am Rand, rechter Fuß am Boden
  const FARBE = { wahl: '#ffffff', richtig: '#35b565', blick: '#fff6c9' };

  class StationsSzene extends global.RadlStrasse {
    strasse() { // Wohnstraße ohne Leitlinie, außer opt.leitlinie
      const f = this.flaeche; this.flaeche = function (b, t, ...rest) { return b === 3 && t === 0.14 && !this.opt.leitlinie ? null : f.call(this, b, t, ...rest); }; super.strasse(); this.flaeche = f;
      const wiese = this.szene.children.find(m => m.geometry && m.geometry.parameters.width === 460); wiese.renderOrder = -1; wiese.material.depthWrite = false; // zuerst und ohne Tiefe malen, sonst schimmert sie bei einzelnen Fenstergrößen durch die Straße
    }
    fuchsBauen() { this.fuchs = global.RadlFuchsRaum({ lose: true, arme: true }); this.szene.add(this.fuchs); this.haltung = { ...RUHE }; }
    fuchsNach() { /* steht über stelle() */ }
    anfang() { this.zusatz = []; this.fenster = null; this.wagen(null); this.stelle({}); this.beleuchten(0, 0); }
    wegraeumen() { this.leer(); this.fenster = null; this.wagen(null); }
    // blick in Grad, minus = nach links. links, rechts: Handzeichen 0 bis 1. fuss 1 = rechter Fuß am Boden. weg: gerollte Meter
    stelle(neu) {
      const h = Object.assign(this.haltung, neu), f = this.fuchs, u = f.userData;
      f.position.set(h.x, 0.03, h.z); f.rotation.y = h.dreh * G; u.kopf.rotation.y = -h.blick * G; u.staunen(h.staunen); u.arme(h.links, h.rechts); u.fuss(h.fuss); u.rollen(h.weg); this.schatten();
    }
    schatten() { if (this.sonne && Math.abs(this.sonne.target.position.x - this.haltung.x) > 4) this.beleuchten(this.haltung.x, 0); if (this.r) this.r.shadowMap.needsUpdate = true; }
    wagen(x, z) { this.auto.visible = x != null; if (x != null) this.autoNach(x, z, 0); else { this.blinken(this.auto); this.schatten(); } }
    // Auto a an der Stelle x blinkt auf der Strecke links = [von, bis] nach links und auf rechts = [von, bis] nach rechts (§ 5 Absatz 4a StVO). halt: Hier bleibt das Bild stehen, dort leuchtet der Blinker
    blinken(a, x, links, rechts, halt = 0) { const bei = w => !!w && x > w[0] && x < w[1], takt = (x - halt) / 5.5 + 0.25, an = takt - Math.floor(takt) < 0.5; for (const b of a.userData.blinker) b.visible = an && bei(b.userData.seite < 0 ? links : rechts); }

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
      const c = this.rueckblick ||= new T.PerspectiveCamera(38, 1, 2, 500), da = this.fuchs.visible; c.aspect = f.b / f.h; this.hintenBlick(c); c.updateProjectionMatrix();
      const zu = this.zusatz.map(o => o.visible); this.zusatz.forEach(o => { o.visible = false; }); this.fuchs.visible = false; this.ausschnitt(f.x, this.h - f.y - f.h, f.b, f.h); this.r.render(this.szene, c);
      this.ausschnitt(); this.fuchs.visible = da; this.zusatz.forEach((o, i) => { o.visible = zu[i]; });
    }
    hintenBlick(c) { const h = this.haltung; c.position.set(h.x - 0.5, 1.75, h.z - 0.35); c.lookAt(h.x - 14, 0.55, h.z - 2.15); } // aus den Augen des Fuchses über die linke Schulter
    ausschnitt(x = 0, y = 0, b = this.b, h = this.h) { this.r.setViewport(x, y, b, h); this.r.setScissor(x, y, b, h); this.r.setScissorTest(b !== this.b || h !== this.h); }
    karte(tun, kamera, b = 236, h = 176) { // malt auf die große Fläche und kopiert den Ausschnitt, danach ist der Fuchs wieder wie zuvor
      const alt = Object.assign({}, this.haltung), B = this.b, H = this.h, d = this.r.getPixelRatio(), c = document.createElement('canvas'), fenster = this.fenster; c.width = b * 2; c.height = h * 2;
      const k = Math.min(1, B / b, H / h), m = [b * k, h * k]; this.fenster = null; tun(); this.ausschnitt(0, 0, ...m); [this.b, this.h] = m; this.sehen(kamera); this.r.render(this.szene, this.kamera); [this.b, this.h] = [B, H];
      c.getContext('2d').drawImage(this.r.domElement, 0, Math.round((H - m[1]) * d), Math.round(m[0] * d), Math.round(m[1] * d), 0, 0, c.width, c.height); this.ausschnitt(); this.leer(); this.fenster = fenster; this.stelle(alt); return c;
    }
  }
  global.RadlStationsSzene = StationsSzene; StationsSzene.MASSE = { R, STEHT, FAEHRT }; StationsSzene.RUHE = RUHE;
})(window);
