/* Station 5 Straßenschilder 1: Schilder, verhüllte Schilder, Ball und Kind. Baut auf vorfahrt-szene.js auf, dort stehen Kreuzungen, Fahrzeuge und Wege.
   beschildern(arme, wie)     Schilder an der Kreuzung: { s: ['206'], n: ['206'], w: ['306'], o: ['306'] }. wie: 'huelle' = alle sind verhüllt, sonst sieht man sie.
                              Mit Stoppschild kommt die Haltlinie dazu. enthuellen() nimmt die Hüllen ab
   tafel(namen, x, z, dreh)   ein einzelnes Schild (vorfahrt-szene.js)
   umriss(name, x, z)         Schild, das zuerst nur seine Form zeigt. Gibt eine Funktion zurück: zeigen(0 bis 1) blendet das Bild ein
   ball(x, z), kind(x, z, dreh)   gehören zu diesem Schritt, wegraeumen() nimmt sie mit
   kurvenlinien(arme)         Linien im Bogen, wenn die Vorfahrtstraße abknickt. beschildern() ruft das selbst auf
   gelb(von, nach)            Vorfahrtstraße als gelbes Band, auch um die Ecke. Gibt eine Funktion für die Deckung zurück
   RadlSchildbild             Schilder als flache Bilder für Karten und Knöpfe: laden(namen), karte([namen], { b, h, grund }) */
(function (global) {
  'use strict';
  const T = global.THREE, W = global.RadlSchilderwelt, KR = W.Kreuzung.prototype, { R } = global.RadlVorfahrt.MASSE;

  let zeichen = null; // das Fragezeichen auf allen Säcken, einmal gemalt
  function fragezeichen() {
    if (zeichen) return zeichen; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 256; x.fillStyle = '#12303f'; x.font = '700 210px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 128, 138);
    zeichen = new T.CanvasTexture(c); zeichen.colorSpace = T.SRGBColorSpace; return zeichen;
  }

  class Szene extends global.RadlVorfahrt {
    inTafeln(tun) { const e = this.extra; this.extra = this.tafeln; try { return tun(); } finally { this.extra = e; } } // was hier entsteht, räumt tafelnWeg() wieder ab
    streifen(...p) { KR.streifen.call(this, ...p); }
    schild(...p) { KR.schild.call(this, ...p); }
    beschildern(arme, wie) {
      this.inTafeln(() => {
        KR.linien.call(this); const q = R + 0.75, ORT = { w: [-6.4, q, -90], o: [6.4, -q, 90], n: [-q, -7.4, 180], s: [q, 7.4, 0] }; this.huellen = [];
        for (const [a, namen] of Object.entries(arme)) { const [x, z, dreh] = ORT[a]; this.schild(namen, x, z, dreh); if (wie === 'huelle') this.huelle(this.tafeln.children[this.tafeln.children.length - 1]); }
        if (wie !== 'huelle') { this.haltlinien(arme); this.kurvenlinien(arme); } this.arme = arme;
      });
      this.schatten();
    }
    haltlinien(arme) { for (const [a, n] of Object.entries(arme)) if (n[0] === '206') { const v = { s: [R / 2, 5.95], n: [-R / 2, -5.95], o: [5.95, -R / 2], w: [-5.95, R / 2] }[a], quer = a === 's' || a === 'n'; this.streifen(quer ? R - 0.12 : 0.5, quer ? 0.5 : R - 0.12, ...v); } }
    // Knickt die Vorfahrtstraße ab, muss ihr Verlauf auf der Kreuzung erkennbar sein (VwV-StVO zu Zeichen 306 und 307): Leitlinie im Bogen 3 m Strich, 3 m Lücke, unterbrochene Linie am äußeren Rand 1,5 m und 1,5 m
    kurvenlinien(arme) {
      const A = { w: [-1, 0], o: [1, 0], n: [0, -1], s: [0, 1] }, zwei = Object.keys(arme).filter(a => arme[a][0] === '306' && /^1002-/.test(arme[a][1] || '')); if (zwei.length !== 2) return;
      const r = R + 2.5, cx = (A[zwei[0]][0] + A[zwei[1]][0]) * r, cz = (A[zwei[0]][1] + A[zwei[1]][1]) * r, mitte = Math.atan2(cz, -cx); if (!cx || !cz) return; // 2,5 m Eckradius
      const bogen = (radius, breit, strich, zahl) => { for (let i = 0; i < zahl; i++) {
        const w = strich / radius, m = new T.Mesh(new T.RingGeometry(radius - breit / 2, radius + breit / 2, 16, 1, mitte + (2 * i - zahl + 1) * w - w / 2, w), new T.MeshBasicMaterial({ color: '#ffffff' })); m.rotation.x = -Math.PI / 2; m.position.set(cx, 0.045, cz); m.name = 'kurvenlinie'; this.extra.add(m);
      } };
      bogen(r, 0.14, 3, 1); bogen(r + R - 0.13, 0.25, 1.5, 5);
    }
    huelle(g) { // Sack über dem Schild, wie auf einer Baustelle. Er verdeckt auch die Form
      const h = new T.Group(), weg = g.children.filter(m => m.geometry && m.geometry.type === 'PlaneGeometry'); for (const m of weg) m.visible = false; h.position.y = 2.6; g.add(h);
      this.quader(1.08, 1.18, 0.16, '#d8c49a', 0.018, h, 0.07, '#8a6f3f'); const z = new T.Mesh(new T.PlaneGeometry(0.86, 0.86), new T.MeshBasicMaterial({ map: fragezeichen(), transparent: true, depthWrite: false })); z.position.z = 0.09; h.add(z); this.huellen.push({ h, weg });
    }
    enthuellen() { for (const { h, weg } of this.huellen || []) { h.visible = false; for (const m of weg) m.visible = true; } this.huellen = []; this.inTafeln(() => this.haltlinien(this.arme || {})); this.schatten(); }
    umriss(name, x, z) {
      this.tafel([name], x, z, 0); const g = this.tafeln.children[this.tafeln.children.length - 1], v = g.children.find(m => m.geometry.type === 'PlaneGeometry'), d = v.clone(); d.geometry = v.geometry.clone();
      d.material = new T.MeshBasicMaterial({ map: v.material.map, transparent: true, alphaTest: 0.02, depthWrite: false }); d.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = vec3(.62, .68, .72);'); }; d.material.customProgramCacheKey = () => 'schildform';
      d.position.z = 0.012; d.castShadow = false; g.add(d); return t => { d.material.opacity = 1 - t; d.visible = t < 1; };
    }
    ball(x, z) { return this.rollt = this.inTafeln(() => W.Weg.prototype.ball.call(this, x, z)); }
    kind(x, z, dreh) { return this.steht = this.inTafeln(() => this.person(x, z, { k: 0.74, jacke: '#d9574f', haar: '#3a2a20', zopf: true, dreh })); }
    gelb(von, nach) { return this.inTafeln(() => KR.band.call(this, von, nach)); }
    schatten() { // Hier fährt der Fuchs lange Strecken nach Norden, das Schattenfeld fährt mit
      const h = this.haltung; if (this.sonne && (Math.abs(this.sonne.target.position.z - h.z) > 6 || Math.abs(this.sonne.target.position.x - h.x) > 6)) this.beleuchten(h.x, h.z); if (this.r) this.r.shadowMap.needsUpdate = true;
    }
    saecke() { return (this.huellen || []).length; }
    tafelnWeg() { super.tafelnWeg(); this.rollt = this.steht = null; this.huellen = []; this.arme = null; }
  }

  // ---------- Schilder als flache Bilder
  const BILD = {}, GROSS = { 101: 1, 102: 1, 123: 1, '136-10': 1, '138-10': 1, 205: 1, 206: 0.96, 301: 1, 306: 0.98 };
  global.RadlSchildbild = {
    async laden(namen) { await Promise.all(namen.map(async n => { if (BILD[n]) return; const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(global.RadlSchilderBilder[n]); await i.decode(); BILD[n] = i; })); },
    da: n => !!BILD[n],
    karte(namen, { b = 472, h = 352, grund = '#e4f3f8', hoch = 0.78 } = {}) { // nebeneinander, alle gleich hoch
      const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = b; c.height = h; if (grund) { x.fillStyle = grund; x.fillRect(0, 0, b, h); }
      const m = namen.map(n => { const i = BILD[n], k = (GROSS[n] || 0.9); return { i, b: i.width / i.height * k, h: k }; }), luecke = 0.14, breit = m.reduce((s, q) => s + q.b, 0) + luecke * (namen.length - 1), k = Math.min(h * hoch, b * 0.9 / breit); let l = (b - breit * k) / 2;
      for (const q of m) { x.drawImage(q.i, l, (h - q.h * k) / 2, q.b * k, q.h * k); l += (q.b + luecke) * k; } return c;
    }
  };
  global.RadlSchilderSzene = Szene;
})(window);
