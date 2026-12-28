/* Station 7 Ampel und Polizei: Ampelkreuzung mit Polizistin, Schildern neben der Ampel und grünem Pfeil. Baut auf links-szene.js auf (zwei Orte, Autos, Fußgänger, Wege), Maße in Metern.
   Der Fuchs kommt immer von Westen (+x ist vorn, +z ist rechts). Die Polizistin steht genau in der Mitte der Kreuzung.
   ampel(fuchs, auto, fuss)      Farben 'rot', 'rotgelb', 'gruen', 'gelb' oder 'aus'. fuss: { nebenFuchs, nebenAuto }, wahr = Grün. ampel('aus') schaltet alles ab, auch die Lichter für Fußgänger
   beschildern(arme)             Schilder an den Masten der Ampeln: { w: ['205'], o: ['205'], n: ['306'], s: ['306'] }. Muss erst mit RadlSchilderwelt.laden geladen sein
   gruenpfeil(an)                grüner Pfeil (Zeichen 720) rechts neben dem roten Licht des Fuchses
   polizei(grad, quer, hoch, gross)   Polizistin. grad: wohin sie schaut, 0 Osten (der Fuchs sieht den Rücken), 180 Westen (er sieht die Brust), 90 Norden, -90 Süden (er sieht sie von der Seite)
                                 quer 0 bis 1: beide Arme zur Seite ausgestreckt, hoch 0 bis 1: rechter Arm nach oben. gross: Größe, von oben etwas mehr. Ohne Angabe ist sie weg
   Autos: hinten rot, vorn blau (von Osten), quer gelb (von Norden, vom Fuchs aus links), wartet weiß (von Süden, vom Fuchs aus rechts) */
(function (global) {
  'use strict';
  const T = global.THREE, G = Math.PI / 180, W = global.RadlSchilderwelt, KR = W.Kreuzung.prototype, { R } = global.RadlLinks.MASSE, PFAHL = 9.85; // hier stehen die Ampeln
  const BLAU = '#22406b', WESTE = '#dcf23a', SILBER = '#eef3f5';

  class Ampel extends global.RadlLinks {
    anfang() {
      super.anfang(); this.tafeln = new T.Group(); this.szene.add(this.tafeln); this.gruenBauen(); this.beamtin();
    }
    wegraeumen() { super.wegraeumen(); if (this.beamte) { this.polizei(); this.gruenpfeil(false); this.tafelnWeg(); } }

    // ---------- Ampel
    ampel(fuchs, auto = 'aus', fuss = {}) { this.lichter = { fuchs, auto, ...fuss }; this.ampelStand({ fuchs, auto }, fuss); if (fuchs === 'aus') for (const { l } of this.fussLampen) for (const m of l) m.material = this.fussBilder.aus; }
    gruenBauen() { // schwarzes Schild mit grünem Pfeil nach rechts
      const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 256; x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#0d1418'; x.fillRect(8, 8, 240, 240); x.fillStyle = '#1fb25a'; x.beginPath(); for (const [a, b] of [[34, 104], [138, 104], [138, 54], [226, 128], [138, 202], [138, 152], [34, 152]]) x.lineTo(a, b); x.fill();
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const g = this.gruen = new T.Group(), m = new T.Mesh(new T.PlaneGeometry(0.52, 0.52), new T.MeshBasicMaterial({ map: t })), k = 1.18; // die Ampel ist um 1,18 vergrößert
      m.position.set(0.62, 3.75, 0.4); g.add(m); this.quader(0.52, 0.52, 0.04, '#24323b', 0.02, g, 0.01).position.set(0.62, 3.75, 0.37); g.position.set(-PFAHL, 0.13, R + 0.75); g.rotation.y = -Math.PI / 2; g.scale.setScalar(k); g.visible = false; this.szene.add(g);
    }
    gruenpfeil(an) { this.gruen.visible = !!an; }
    beschildern(arme) { // am Mast, unter den drei Lichtern
      const e = this.extra, q = R + 0.75, v = PFAHL + 0.2, ORT = { w: [-v, q, -90], o: [v, -q, 90], n: [-q, -v, 180], s: [q, v, 0] }; this.extra = this.tafeln; for (const [a, n] of Object.entries(arme)) KR.schild.call(this, n, ...ORT[a], 1.95); this.extra = e; this.arme = arme; this.schatten();
    }
    tafelnWeg() { this.tafeln.traverse(m => { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); this.tafeln.clear(); this.arme = null; }

    // ---------- Fußgänger: auch auf der Straße des Fuchses steht er auf der Fahrbahn
    mensch(x, z, grad, weg, gang) { super.mensch(x, z, grad, weg, gang); if (x != null && Math.abs(z) < R) this.mann.g.position.y = 0.03; }

    // ---------- Polizistin: dunkelblaue Uniform, gelbe Warnweste, weiße Mütze, kein Hoheitszeichen
    beamtin() {
      const p = this.beamte = this.person(0, 0, { y: 0.02, jacke: BLAU, hose: BLAU, haar: '#7a4a2a', zopf: true, schritt: 0 }), g = p.g; this.leute.pop(); g.scale.setScalar(1.25); p.links = g.children[1]; p.rechts = g.children[3];
      const wulst = (r, h, y, f, rand) => { const m = this.teil(new T.CylinderGeometry(r, r, h, 32, 1, !rand), f, rand, g); m.position.y = y; m.scale.z = 1.08; return m; }, weste = this.teil(new T.CapsuleGeometry(0.212, 0.36, 10, 28), WESTE, 0.013, g); weste.position.y = 1.14; weste.scale.z = 1.08;
      for (const y of [0.98, 1.1]) wulst(0.217, 0.05, y, SILBER, 0); // zwei helle Streifen
      const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 128;
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; this.schrift = { t, x }; this.beschriften();
      const wort = (von, hoch, y) => { const b = 1.5, m = new T.Mesh(new T.CylinderGeometry(0.222, 0.222, hoch, 24, 1, true, von - b / 2, b), new T.MeshBasicMaterial({ map: t })); m.position.y = y; m.scale.z = 1.08; g.add(m); }; wort(Math.PI / 2, 0.095, 1.24); wort(-Math.PI / 2, 0.095, 1.24); // Brust (+x) und Rücken
      const m = this.teil(new T.CylinderGeometry(0.22, 0.185, 0.1, 32), '#ffffff', 0.013, g); m.position.set(-0.01, 1.88, 0); m.rotation.z = -0.08; const band = this.teil(new T.CylinderGeometry(0.187, 0.187, 0.07, 32), BLAU, 0.012, g); band.position.set(-0.005, 1.8, 0); const schirm = this.teil(new T.CylinderGeometry(0.15, 0.15, 0.02, 28), '#16202a', 0.01, g); schirm.position.set(0.12, 1.775, 0); schirm.rotation.z = -0.22; schirm.scale.z = 1.05;
      for (const [a, s] of [[p.links, -1], [p.rechts, 1]]) { const h = this.teil(new T.SphereGeometry(0.075, 20, 14), '#ffffff', 0.012, a); h.position.set(0.09, -0.55, s * 0.05); } // weiße Handschuhe
      g.visible = false;
    }
    beschriften() { const { t, x } = this.schrift; x.fillStyle = BLAU; x.fillRect(0, 0, 512, 128); x.fillStyle = '#ffffff'; x.font = '700 98px Poppins, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLIZEI', 256, 68, 480); t.needsUpdate = true; } // noch einmal rufen, sobald die Schrift geladen ist
    polizei(grad, quer = 1, hoch = 0, gross = 1.25) {
      const p = this.beamte; p.g.visible = grad != null; this.regelt = grad == null ? null : { grad, quer, hoch }; if (grad != null) { p.g.rotation.y = grad * G; p.g.scale.setScalar(gross); this.armeHeben(quer, hoch); } this.schatten();
    }
    armeHeben(quer, hoch) { const { links: l, rechts: r } = this.beamte, w = q => 0.1 + 1.42 * q; l.rotation.set(w(quer * (1 - hoch)), 0, 0); r.rotation.set(-w(quer) * (1 - hoch) - 2.9 * hoch, 0, 0); r.scale.y = 1 + 0.4 * hoch; }
  }
  global.RadlAmpel = Ampel;
})(window);
