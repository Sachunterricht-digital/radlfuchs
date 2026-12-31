/* Station 14 Übungsfahrt: der Verkehrsübungsplatz räumlich, für das Bild beim Öffnen, die Kamerafahrt und die Bilder auf den Knöpfen. Die Übung selbst zeichnet uebungsfahrt-karte.js.
   M: Meter je Karteneinheit. Der Platz ist wie in echt kleiner als eine Stadt, zwei Räder passen gut aneinander vorbei. Karte x, y wird zu x * M, z = y * M
   ort(x, y, richtung)  stellt den Fuchs auf die Karte, richtung in Grad: 0 Osten, 180 Westen
   karte                liegt die Karte ganz über der Szene, malt nur noch sie */
(function (global) {
  'use strict';
  const T = global.THREE, G = Math.PI / 180, M = 0.056, S = global.RadlStationsSzene, { svg, baeume } = global.RadlPlatzBoden, WELT = global.RadlSchilderwelt, ORT = WELT.Kreuzung.prototype;
  const SCHILDER = [ // Zeichen, x, y, wohin die Vorderseite schaut: 0 Süden, 90 Osten, 180 Norden, -90 Westen. Dieselben Orte wie auf der Karte
    [['205', '215'], 166, 82, 0], [['205', '215'], 54, -82, 180], [['205', '215'], 192, -56, 90], [['205', '215'], 28, 56, -90],
    [['205'], -177, 103, 180], [['205'], 63, 119, 180], [['301'], -186, 210, -90], [['301'], 54, 210, -90], [['301'], 166, 119, 90], [['301'], -68, 104, 90], [['350-10'], 10, -120, -90], [['350-10'], 58, -210, 90], [['237'], 30, 104, 90],
    [['206'], 225, 47, -90], [['306'], 228, -50, 180], [['306'], 322, 50, 0]
  ];

  class PlatzSzene extends S {
    boden_(x0, y0, b, h, px, y, ordnung) { // Ausschnitt des Bodenbilds, px: Bildpunkte je Seite
      const c = document.createElement('canvas'), t = new T.CanvasTexture(c), i = new Image(); c.width = px; c.height = Math.round(px * h / b); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; c.getContext('2d').fillStyle = '#a9d86a'; c.getContext('2d').fillRect(0, 0, c.width, c.height);
      const g = new T.PlaneGeometry(b * M, h * M); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, new T.MeshLambertMaterial({ map: t })); m.position.set((x0 + b / 2) * M, y, (y0 + h / 2) * M); m.receiveShadow = true; m.renderOrder = ordnung; this.szene.add(m);
      const fertig = new Promise(gut => { i.onload = () => { c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); t.needsUpdate = true; gut(); }; i.onerror = gut; });
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/<svg [^>]*>/, `<svg xmlns='http://www.w3.org/2000/svg' width='${c.width}' height='${c.height}' viewBox='${x0} ${y0} ${b} ${h}'>`)); (this.laedt = this.laedt || []).push(fertig);
    }
    strasse() {
      const w = this.flaeche(460, 460, '#a9d86a', 0, 0, 0); w.renderOrder = -1; w.material.depthWrite = false;
      this.boden_(-520, -520, 1040, 1040, 2048, 0.012, 0); this.boden_(70, -320, 300, 240, 2048, 0.026, 1); // hier steht der Fuchs beim Öffnen, darum feiner
    }
    kulisse() {
      ORT.huegel.call(this);
      for (const [x, y, r] of baeume) this.baum(x * M, y * M, r * M / 1.75, 2);
      this.haus(72 * M, -274 * M, 0, 7, 5, undefined, 0.01); this.fest.children[this.fest.children.length - 1].scale.set(0.82, 0.52, 0.5);
      // Radständer mit Dach
      for (const x of [150, 197, 244]) for (const y of [-287, -272]) this.rohr(0.05, 0.05, 2, '#8b979f', 0.012, this.fest, 10).position.set(x * M, 1, y * M); const d = this.quader(108 * M, 0.1, 26 * M, '#e9b48f', 0.015, this.fest, 0.03, '#a9713d'); d.position.set(197 * M, 2.05, -279 * M); d.rotation.x = 0.1;
      for (let i = 0; i < 8; i++) this.staendig((154 + i * 12.4) * M, -262 * M, ['#2f7fc1', '#d8584d', '#3f9d5a', '#f4a51c'][i % 4]);
      // Zaun rundum, rechts oben ist das Tor
      const zaun = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(l / 44)), quer = x0 !== x1; for (let i = 0; i <= n; i++) this.rohr(0.035, 0.035, 1, '#d9e2e6', 0.01, this.fest, 8).position.set((x0 + (x1 - x0) * i / n) * M, 0.5, (y0 + (y1 - y0) * i / n) * M); for (const h of [0.45, 0.92]) this.quader(quer ? l * M : 0.045, 0.045, quer ? 0.045 : l * M, '#d9e2e6', 0.01, this.fest, 0.01).position.set((x0 + x1) / 2 * M, h, (y0 + y1) / 2 * M); };
      zaun(-330, -312, 330, -312); zaun(-330, 222, 330, 222); zaun(-330, -312, -330, 222); zaun(330, -312, 330, -264); zaun(330, -234, 330, 222);
      const H = global.RadlFahrt.HINDERNIS; this.quader(0.75, 0.14, 0.03, '#ffffff', 0.01, this.fest, 0.005).position.set((H.x + 6) * M, 0.7, H.y * M); for (const [x, y] of [[0, 22], [6, -22]]) global.RadlStrasse.prototype.huetchen.call(this, (H.x + 6 + x) * M, (H.y + y) * M);
    }
    staendig(x, z, farbe) { // ein abgestelltes Rad, vereinfacht
      for (const d of [-0.42, 0.42]) { const r = this.teil(new T.TorusGeometry(0.27, 0.03, 8, 24), '#39464f', 0, this.fest); r.rotation.y = Math.PI / 2; r.position.set(x, 0.3, z + d); }
      const stab = (a, b) => { const v = b.clone().sub(a), m = this.rohr(0.028, 0.028, v.length(), farbe, 0.008, this.fest, 8); m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); }, P = (y, d) => new T.Vector3(x, y, z + d);
      stab(P(0.3, -0.42), P(0.78, 0.2)); stab(P(0.3, 0.42), P(0.82, 0.3)); stab(P(0.3, -0.42), P(0.72, -0.2)); stab(P(0.72, -0.2), P(0.78, 0.26)); stab(P(0.3, 0), P(0.72, -0.2)); stab(P(0.3, 0), P(0.72, 0.26)); this.quader(0.1, 0.05, 0.22, '#39464f', 0.005, this.fest, 0.02).position.set(x, 0.82, z - 0.22); this.quader(0.46, 0.035, 0.035, '#39464f', 0.005, this.fest, 0.01).position.set(x, 0.92, z + 0.32);
    }
    schild(...p) { ORT.schild.call(this, ...p); }
    schilder() { this.extra = new T.Group(); this.szene.add(this.extra); for (const [namen, x, y, dreh] of SCHILDER) this.schild(namen, x * M, y * M, dreh, 1.5); this.schatten(); }
    ort(x, y, richtung) { this.stelle({ ...S.RUHE, x: x * M, z: y * M, dreh: -richtung }); }
    schatten() { const h = this.haltung; if (this.sonne) this.beleuchten(h.x, h.z); if (this.r) this.r.shadowMap.needsUpdate = true; }
    malen() { if (this.ueberzug) this.ueberzug(); if (!this.verdeckt) super.malen(); }
  }
  PlatzSzene.M = M; global.RadlPlatzSzene = PlatzSzene;
})(window);
