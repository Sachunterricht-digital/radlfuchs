/* Station 6 Straßenschilder 2: Straße mit Wegen daneben, Fußgängerzone und Spielstraße. Baut auf schilder-szene.js auf, Maße in Metern.
   Der Fuchs fährt nach Norden (-z), rechts von ihm ist +x. Die Straße ist bei allen Wegen dieselbe, nur die Oberflächen wechseln.
   wege(teile)                 Oberflächen der Reihe nach von Süden nach Norden: [[von, art], ...], jeder Teil reicht bis zum nächsten. art:
                                 'geh' Gehweg rechts, 'rad' Radweg, 'gemeinsam' ein Weg für alle, 'getrennt' links Rad, rechts zu Fuß, 'zone' Fußgängerzone, 'spiel' Spielstraße, 'fahrradstrasse' Gehweg ohne Leitlinie
   hinaus()                    Ausfahrt aus der Spielstraße auf eine Straße, der Gehweg der Straße läuft durch
   MITTE                       wo gefahren wird: x auf Fahrbahn, Radweg, gemeinsamem Weg, linker und rechter Hälfte, Gehweg
   feld(x, z, l, b, art)       Feld zum Antippen, art 'wahl' oder 'richtig'. verhuellt(namen, x, z): Schild unter einem Sack
   fuss(x, z, werte)           Mensch auf dem Weg, geht(p, meter) lässt ihn weitergehen
   fund(px, py)                Ort am Boden unter dem Finger */
(function (global) {
  'use strict';
  const T = global.THREE, { R } = global.RadlVorfahrt.MASSE, { RADWEG } = global.RadlSchilderwelt, GEH = 2.4, V0 = RADWEG.von, L = 95;
  const ASPHALT = '#5f6772', WEG = '#f3e3c3', GRAS = '#a5d95f', KANTE = '#40525e', ROT = '#c9705c', GRAU = '#c9ccc9', PFLASTER = '#dcc9a4', FUGE = '#c7b28a', ZIEGEL = '#e8825f', HOCH = 0.13;
  const MITTE = { strasse: 2.45, rad: V0 + RADWEG.rad / 2, weg: V0 + 0.8, links: V0 + RADWEG.rad / 2, rechts: V0 + RADWEG.rad + GEH / 2, geh: R + 1.3, zone: 1.4, spiel: 1.7 };

  class Wege extends global.RadlSchilderSzene {
    weitereOrte() { return { wege: () => this.strassenzug(), hinaus: () => this.ausfahrtSpiel() }; }
    anfang() { this.belag = new T.Group(); super.anfang(); this.szene.add(this.belag); }

    // ---------- Feste Umgebung: Wiese, Häuser, Bäume
    wiese() { const f = this.flaeche(460, 460, GRAS, 0, 0, 0); f.renderOrder = -1; f.material.depthWrite = false; }
    strassenzug() {
      this.wiese(); const S = Math.PI; let i = 0;
      for (let z = 50; z > -70; z -= 13) { this.haus(15, z, -S / 2, 7, 5.6, i % 2 ? ZIEGEL : undefined, 3); this.haus(-13, z - 5, S / 2, 7, 5.6, i % 2 ? undefined : ZIEGEL, 3); this.baum(10.6, z - 6.4, 0.95); this.baum(-8.2, z + 1.4, 0.95); this.busch(10.2, z + 3.4, 0.7); this.busch(-7.6, z - 1.2, 0.7); i++; }
      this.rand(1);
    }
    ausfahrtSpiel() { // Straße von Westen nach Osten, von Süden mündet die Spielstraße über den Gehweg
      const S = Math.PI, a = R + GEH; this.wiese(); this.flaeche(2 * L, 2 * R, ASPHALT, 0, 0, 0.02); for (let x = -90; x < 90; x += 9) this.flaeche(3, 0.14, '#ffffff', x, 0, 0.035);
      this.platte3(-L, L, -a, -R, WEG, HOCH); this.platte3(-L, -4.4, R, a, WEG, HOCH); this.platte3(4.4, L, R, a, WEG, HOCH); this.platte3(-4.4, 4.4, R, a, '#ead6b0', 0.05);
      for (const [x0, x1, z, y] of [[-L, L, -R, HOCH], [-L, -4.4, R, HOCH], [4.4, L, R, HOCH], [-4.4, 4.4, R, 0.055]]) this.kante(x0, x1, z, z, y);
      this.platte3(-5.65, 5.65, a, L, PFLASTER, 0.045); for (let z = a + 1.2; z < 60; z += 2.5) this.flaeche(11.3, 0.06, FUGE, 0, z, 0.052);
      for (const h of [[-13, -11, 0, 7, 5.6, ZIEGEL, 3], [2, -11.4, 0, 7, 5.6, undefined, 3], [16, -11, 0, 7, 5.6, ZIEGEL, 3], [30, -11, 0, 7, 5.6, undefined, 3], [-28, -11, 0, 7, 5.6, undefined, 3], [13, 16, -S / 2, 7, 5.6, undefined, 3], [13, 29, -S / 2, 7, 5.6, ZIEGEL, 3], [-13, 18, S / 2, 7, 5.6, ZIEGEL, 3], [-13, 32, S / 2, 7, 5.6, undefined, 3], [27, 11.5, S, 7, 5.6, ZIEGEL, 3], [-27, 11.5, S, 7, 5.6, undefined, 3]]) this.haus(...h);
      for (const [x, z, k] of [[-6, -8.6, 0.95], [9.4, -8.6, 0.95], [23, -8.8, 1], [-21, -8.6, 1], [19.5, 8.8, 0.95], [-19.5, 8.8, 0.95], [8.2, 23, 0.9], [-8.2, 25, 0.9]]) this.baum(x, z, k); for (const [x, z] of [[-10, 7.6], [10.5, 7.8], [-7.4, 12], [7.4, 11]]) this.busch(x, z, 0.6); this.rand(1);
    }
    kante(x0, x1, z0, z1, y) { const m = new T.Mesh(new T.RoundedBoxGeometry(x1 - x0 || 0.06, 0.05, z1 - z0 || 0.06, 1, 0.001), new T.MeshBasicMaterial({ color: KANTE })); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); this.szene.add(m); return m; }

    // ---------- Wechselnde Oberflächen
    belagWeg() { this.belag.traverse(m => { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); this.belag.clear(); }
    wege(teile) {
      this.platz('wege'); this.belagWeg(); const alt = this.szene; this.szene = this.belag; // platte3 und kante legen ihre Teile hier ab
      try { teile.forEach(([von, art], i) => this.abschnitt(art, von, i + 1 < teile.length ? teile[i + 1][0] : -L, i ? teile[i - 1][1] : null)); } finally { this.szene = alt; } this.teile = teile; this.schatten();
    }
    abschnitt(art, z1, z0, davor) { // z1 Süden, z0 Norden. Wo ein neuer Weg beginnt, ist der Bordstein abgesenkt
      const p = (x0, x1, f, h = HOCH, a = z0, b = z1) => this.platte3(x0, x1, a, b, f, h), breit = art === 'zone' || art === 'spiel', auf = z1 < L ? 3.4 : 0; // so lang ist die Auffahrt
      if (breit) {
        p(-R - GEH, 6.65, art === 'zone' ? '#e9dcc4' : PFLASTER, 0.05); for (let z = z1 - 0.6; z > Math.max(z0, -70); z -= 1.25) this.flaeche(R + GEH + 6.65, 0.06, art === 'zone' ? '#cdbd9d' : FUGE, 0.5, z, 0.056, this.belag);
        for (const [x, z] of art === 'zone' ? [[-4.4, 5], [5.6, 10], [-4.4, 16], [5.6, 21], [-4.4, 27], [5.6, 32]] : [[-5, 4], [-5, 15], [6, 9], [6, 24], [-5, 29]]) this.kuebel(x, z1 - z);
        if (art === 'zone') for (let x = -4.4; x < 6.5; x += 1.25) this.flaeche(0.06, z1 - Math.max(z0, -70), '#cdbd9d', x, (z1 + Math.max(z0, -70)) / 2, 0.057, this.belag);
        return;
      }
      this.flaeche(2 * R, z1 - z0, ASPHALT, 0, (z0 + z1) / 2, 0.02, this.belag); if (art !== 'fahrradstrasse') for (let z = Math.floor(z1 / 9) * 9 - 3; z > Math.max(z0, -80) + 1.5; z -= 9) this.flaeche(0.14, 3, '#ffffff', 0, z, 0.035, this.belag);
      p(-R - GEH, -R, WEG); this.kante(-R, -R, z0, z1, HOCH);
      if (art === 'geh' || art === 'fahrradstrasse') { const a = art === 'geh' && davor ? auf : 0; p(R, R + GEH, WEG, HOCH, z0, z1 - a); if (a) p(R, R + GEH, WEG, 0.06, z1 - a, z1); this.kante(R, R, z0, z1 - a, HOCH); if (a) this.kante(R, R, z1 - a, z1, 0.05); return; }
      const f = { rad: ROT, gemeinsam: GRAU, getrennt: ROT }[art], ende = art === 'gemeinsam' ? V0 + RADWEG.gemeinsam : V0 + RADWEG.rad, frei = davor === 'geh' ? auf : 0; p(V0, ende, f); p(R, V0, GRAS, HOCH, z0, z1 - frei); if (frei) p(R, V0, f, 0.09, z1 - frei, z1);
      if (art === 'getrennt') { p(ende, ende + GEH, WEG); this.flaeche(0.12, z1 - z0, '#ffffff', ende, (z0 + z1) / 2, HOCH + 0.015, this.belag); } this.kante(R, R, z0, z1 - frei, HOCH); if (frei) this.kante(R, R, z1 - frei, z1, 0.05);
    }
    kuebel(x, z) { const g = new T.Group(); g.position.set(x, 0.05, z); this.belag.add(g); this.rohr(0.55, 0.42, 0.6, '#b98a62', 0.02, g, 22, '#7b5a34').position.y = 0.3; for (const [a, b, r] of [[-0.2, 0, 0.36], [0.2, 0.1, 0.34], [0, -0.1, 0.42]]) this.teil(new T.IcosahedronGeometry(r, 3), '#78c043', 0.025, g, '#3f8a35').position.set(a, 0.85, b); }

    feld(x, z, l, b, art) { const n = this.zusatz.length, h = this.hoehe(x, z); this.platte(x, z, l, b, art); for (const m of this.zusatz.slice(n)) m.position.y += h; } // helles Feld zum Antippen, liegt auch auf den Wegen obenauf
    verhuellt(namen, x, z) { this.huellen = []; this.inTafeln(() => { this.schild(namen, x, z, 0); this.huelle(this.tafeln.children[this.tafeln.children.length - 1]); }); }

    // ---------- Menschen und Finger
    platz(wo) { this.laufende = []; this.belag.visible = wo === 'wege'; return super.platz(wo); }
    menschen() { return this.laufende.map(p => ({ x: p.g.position.x, z: p.g.position.z })); } // für die Prüfung
    hoehe(x, z) { const t = (this.teile || []).filter(([von]) => von >= z).pop(), art = t && t[1]; if (this.wo === 'hinaus') return Math.abs(z) < R ? 0.03 : z > R + GEH || Math.abs(x) < 4.4 && z > 0 ? 0.05 : HOCH; return art === 'zone' || art === 'spiel' ? 0.05 : Math.abs(x) < R ? 0.03 : HOCH; }
    fuss(x, z, f) { const p = this.inTafeln(() => this.person(x, z, { ...f, y: this.hoehe(x, z) })); p.x0 = x; p.z0 = z; p.dreh = f.dreh || 0; this.laufende.push(p); return p; }
    geht(p, m, gang = 1) { const a = p.dreh * Math.PI / 180, x = p.x0 + Math.cos(a) * m, z = p.z0 - Math.sin(a) * m; p.g.position.set(x, this.hoehe(x, z), z); p.gehen(m / 0.62 * Math.PI, 0.4 * gang); this.r.shadowMap.needsUpdate = true; }
    fund(px, py) { const p = new T.Vector3(); this.zeiger.setFromCamera(new T.Vector2(px / this.b * 2 - 1, 1 - py / this.h * 2), this.kamera); return this.zeiger.ray.intersectPlane(this.boden, p) ? p : null; }
  }
  global.RadlWegeSzene = Wege; Wege.MITTE = MITTE; Wege.HOCH = HOCH;
})(window);
