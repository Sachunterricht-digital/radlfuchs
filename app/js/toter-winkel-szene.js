/* Station 13 Toter Winkel: ein Lkw, in dessen Fahrerhaus man sich setzen kann. Straße und Ampelkreuzung kommen von rechts-szene.js. Maße in Metern.
   Der Lkw ist 7,45 m lang, 2,45 m breit und 3,85 m hoch (12-Tonner, Frontlenker). Sein Ursprung liegt am Boden unter der Mitte der Hinterachse, vorn ist +x, rechts +z.
   lkw(bahn, m, { blinkt, bremst })  stellt ihn auf eine Bahn, m = gefahrene Meter ab der Haltlinie. blinkt 'rechts' | 'links'. Ohne bahn verschwindet er. BAHNEN: parkt, geradeaus, rechts, ausholen, links
                                     Die Bahnen sind gerechnet (Achsabstand, Einschlag der Vorderräder). Die Hinterräder fahren darum von selbst den engeren Bogen, nichts davon ist nur gemalt
   ortBei(bahn, m, vor, rechts)      Punkt am Lkw als [x, z], gemessen vom Ursprung aus
   Kamera { innen: 1, gier, neig, fov }  aus den Augen des Fahrers. gier: Drehung in Grad, plus = rechts. neig: plus = nach unten
   Der große rechte Außenspiegel zeigt, was er wirklich zeigen würde: Er wird bei jedem Bild von innen mitgemalt (spiegeln)
   fahrerfenster = { gier, neig, fov }   kleines Bild im Fenster aus gefuehrt.js: der Blick des Fahrers
   zone(deckung)                     der Bereich, in dem der Fahrer jemanden schlecht oder gar nicht sieht
   Fachlich: Wie groß der tote Winkel ist, hängt von der Höhe des Fahrerhauses, von Fenstern, Spiegeln und der Größe des Kindes ab. zone() zeigt ihn vereinfacht in der Form, die fast alle Grafiken verwenden (ADAC, Landesverkehrswacht NRW, DGUV, angesehen am 29.12.2026):
   Dreiecke rechts und links ab dem Spiegel, dazu Flächen vor und hinter dem Lkw. Feste Vorgabe für alle Übungen und Arbeitsblätter (WORKING.md)
   Direkt neben der Tür und dicht vor dem Lkw folgt das aus der Höhe der Fensterkanten, hinten aus dem Aufbau. Neben dem Hinterrad ist man nur im Spiegel zu sehen */
(function (global) {
  'use strict';
  const T = global.THREE, G = Math.PI / 180, V = (...p) => new T.Vector3(...p);
  const ACHSE = 4.2, VORN = 5.55, HINTEN = -1.9, HALB = 1.225, KANTE = 2.42, DACH = 3.3;       // Achsabstand, vorderes und hinteres Ende, halbe Breite, Unterkante der Fenster, Dach
  const AUGE = V(4.62, 2.9, -0.58), SPIEGEL = V(5.42, 2.74, 1.56), HALT = -16.5;                // Augen des Fahrers, rechter Spiegel, Hinterachse, wenn der Lkw an der Haltlinie steht
  const SPUR = 1.3, EINSCHLAG = 46;
  // Toter Winkel als Vielecke in Metern vom Lkw aus: [nach vorn, nach rechts]. Der erste Punkt liegt am Lkw, der zweite am äußeren Ende. Links kleiner, weil der Fahrer links sitzt
  const ENDE = HINTEN - 0.9, WINKEL = { rechts: [[SPIEGEL.x, HALB], [ENDE, HALB + 6.6], [ENDE, HALB]], links: [[SPIEGEL.x, -HALB], [ENDE, -HALB - 4.3], [ENDE, -HALB]], vorn: [[VORN, HALB], [VORN + 2.4, HALB + 0.4], [VORN + 2.4, -HALB - 0.4], [VORN, -HALB]], hinten: [[HINTEN, HALB], [HINTEN - 4, HALB + 0.6], [HINTEN - 4, -HALB - 0.6], [HINTEN, -HALB]] };

  // ---------- Bahnen: Einspurmodell. Stück = [Länge, Einschlag am Anfang, Einschlag am Ende] in Metern und Grad, plus = rechts
  const SCHRITT = 0.05;
  function fahre(x, z, h, stuecke) { const o = [{ x, z, dreh: -h / G, lenk: 0 }]; for (const [lang, a, b] of stuecke) { const n = Math.round(lang / SCHRITT); for (let i = 0; i < n; i++) { const l = (a + (b - a) * (i + 0.5) / n) * G; x += Math.cos(h) * SCHRITT; z += Math.sin(h) * SCHRITT; h += Math.tan(l) / ACHSE * SCHRITT; o.push({ x, z, dreh: -h / G, lenk: l / G }); } } return o; }
  function bogen(einschlag, ziel, vorher = [], aus = 1.2) { // eine Kurve von 90 Grad, die auf x = ziel endet. vorher: Lenken gleich nach dem Anfahren, aus: so viele Meter dauert das Zurücklenken
    const kurve = lang => [[1.2, 0, einschlag], [lang, einschlag, einschlag], [aus, einschlag, 0]], da = fahre(HALT, SPUR, 0, vorher).at(-1); let a = 0, b = 25; for (let i = 0; i < 30; i++) { const m = (a + b) / 2, e = fahre(0, 0, 0, kurve(m)).at(-1); if (Math.abs(e.dreh) < 90) a = m; else b = m; }
    const gerade = Math.round((ziel - fahre(0, 0, 0, kurve(a)).at(-1).x - da.x) / SCHRITT) * SCHRITT; return fahre(HALT, SPUR, 0, [...vorher, [gerade, 0, 0], ...kurve(a), [45, 0, 0]]);
  }
  const AUS = [[1.3, 0, -30], [1.6, -30, 0], [1.3, 0, 30], [1.6, 30, 0]];                       // ein Stück nach links. „ausholen“ und „links“ fangen genau gleich an
  const BAHNEN = { parkt: [{ x: -28, z: 1.9, dreh: 0, lenk: 0 }], geradeaus: fahre(HALT, SPUR, 0, [[70, 0, 0]]), rechts: bogen(EINSCHLAG, -1.5), ausholen: bogen(EINSCHLAG, -1.5, AUS), links: bogen(-24, 1.42, AUS, 4) };
  function bei(bahn, m) { // vor der Haltlinie geht es gerade
    const b = BAHNEN[bahn]; if (m <= 0 || b.length < 2) return { ...b[0], x: b[0].x + m }; const i = Math.min(b.length - 2, Math.floor(m / SCHRITT)), t = Math.min(1, m / SCHRITT - i), p = b[i], q = b[i + 1], w = n => p[n] + (q[n] - p[n]) * t; return { x: w('x'), z: w('z'), dreh: w('dreh'), lenk: w('lenk') };
  }
  const ortBei = (bahn, m, vor, rechts) => { const p = bei(bahn, m), a = -p.dreh * G; return [p.x + vor * Math.cos(a) - rechts * Math.sin(a), p.z + vor * Math.sin(a) + rechts * Math.cos(a)]; };

  class ToterWinkel extends global.RadlRechts {
    anfang() { this.lkwBauen(); super.anfang(); }
    baum(x, z, ...mehr) { if (x === 31 && z === -9) this.zufall(); else super.baum(x, z, ...mehr); } // Dieser Baum und dieser Busch stünden im rechten Dreieck neben dem parkenden Lkw und würden es verdecken
    busch(x, z, k) { if (x !== 28 || z !== -7) super.busch(x, z, k); }
    wegraeumen() { super.wegraeumen(); this.lkw(); this.zone(0); this.fahrerfenster = null; this.fuchs.visible = true; }

    // ---------- Lkw. Das Fahrerhaus ist wirklich hohl: außen Blech, innen Lenkrad und Sitz, die Fenster sind offen
    lkwBauen() {
      const g = this.laster = new T.Group(), k = new T.Group(), BLAU = '#3a7bc8', DUNKEL = '#39464f', KASTEN = '#fdf6e3', B = 2 * HALB, C = VORN - 1.98;
      const q = (b, h, t, f, x, y, z, rand = 0.022, rund = 0.04, wo = k) => { const m = this.quader(b, h, t, f, rand, wo, rund); m.position.set(x, y, z); return m; };
      q(0.12, KANTE - 0.62, B, BLAU, VORN - 0.06, (KANTE + 0.62) / 2, 0, 0.026, 0.05); for (const s of [-1, 1]) q(1.9, KANTE - 0.62, 0.1, BLAU, VORN - 1.02, (KANTE + 0.62) / 2, s * (HALB - 0.05), 0.024, 0.04); q(1.86, 1, B - 0.2, '#33434d', VORN - 1.02, 1.14, 0, 0, 0.02); q(1.9, 0.12, B - 0.06, BLAU, C + 0.97, DACH, 0, 0.022, 0.05); q(0.1, DACH - KANTE + 0.05, B - 0.04, BLAU, C + 0.05, (KANTE + DACH) / 2, 0); // Blech, Boden, Dach, Rückwand
      for (const s of [-1, 1]) { const z = s * (HALB - 0.05); q(0.09, DACH - KANTE, 0.09, BLAU, VORN - 0.12, (KANTE + DACH) / 2, z, 0.016); q(0.52, DACH - KANTE, 0.09, BLAU, C + 0.3, (KANTE + DACH) / 2, z, 0.016); // Säulen
        q(0.02, 1.45, 0.03, '#2a5c99', C + 0.6, 1.46, s * (HALB + 0.005), 0, 0.004); q(0.02, 1.45, 0.03, '#2a5c99', VORN - 0.2, 1.46, s * (HALB + 0.005), 0, 0.004); q(0.24, 0.06, 0.05, DUNKEL, C + 0.78, 1.86, s * (HALB + 0.03), 0.008, 0.02); // Türfugen und Griff
        q(0.42, 0.12, 0.05, DUNKEL, C + 1.05, 0.56, s * (HALB - 0.02), 0.012); q(0.05, 0.05, 0.4, DUNKEL, SPIEGEL.x - 0.02, 3.14, s * (HALB + 0.14), 0.008, 0.02); q(0.13, 0.74, 0.42, DUNKEL, SPIEGEL.x + 0.09, SPIEGEL.y, s * (SPIEGEL.z + 0.02), 0.016, 0.05); }
      q(0.08, 0.5, 1.5, DUNKEL, VORN + 0.005, 1.1, 0, 0.012, 0.03); for (const y of [0.98, 1.12, 1.26]) q(0.04, 0.05, 1.36, '#8b979f', VORN + 0.05, y, 0, 0, 0.01); q(0.2, 0.32, B, DUNKEL, VORN - 0.06, 0.62, 0, 0.02, 0.06); // Kühler, Stoßstange
      for (const s of [-1, 1]) q(0.08, 0.2, 0.36, '#fff6cf', VORN + 0.02, 0.82, s * 0.86, 0.014, 0.03); q(0.04, 0.12, 0.54, '#ffffff', VORN + 0.06, 0.6, 0, 0.01, 0.01); q(0.04, 0.05, 1.6, DUNKEL, VORN + 0.005, KANTE - 0.1, 0, 0.006, 0.01);
      q(5.32, 2.76, B, KASTEN, HINTEN + 2.66, 2.45, 0, 0.03, 0.06); q(5.1, 0.24, 0.9, DUNKEL, HINTEN + 2.6, 0.92, 0, 0.012); q(5.33, 0.34, B + 0.012, BLAU, HINTEN + 2.66, 1.5, 0, 0, 0.004); // Kasten, Rahmen, blaues Band
      q(0.05, 2.45, 0.03, '#a9b4bc', HINTEN - 0.012, 2.44, 0, 0, 0.006); for (const s of [-1, 1]) { q(0.05, 2.35, 0.05, '#8b979f', HINTEN - 0.03, 2.42, s * 0.42, 0.006, 0.01); q(0.07, 0.2, 0.3, '#b3201f', HINTEN - 0.02, 0.95, s * 0.8, 0.014, 0.02); q(2.3, 0.36, 0.05, '#d5dde2', 2.05, 0.72, s * (HALB - 0.1), 0.014, 0.02); } // Türen hinten, Rücklichter, Seitenschutz
      q(0.1, 0.1, B - 0.1, DUNKEL, HINTEN + 0.02, 0.6, 0, 0.012); q(0.04, 0.12, 0.54, '#ffffff', HINTEN - 0.04, 0.74, 0, 0.01, 0.01);
      for (const x of [AUGE.x - 0.2]) for (const z of [AUGE.z, -AUGE.z]) { q(0.2, 0.75, 0.5, '#4a5a64', x - 0.28, 2.45, z, 0.012, 0.08); q(0.16, 0.24, 0.3, '#4a5a64', x - 0.28, 3.0, z, 0.012, 0.06); } // Sitze
      const lenkrad = new T.TorusGeometry(0.23, 0.026, 10, 36); lenkrad.rotateY(Math.PI / 2); const l = this.teil(lenkrad, '#22303a', 0.008, k); l.position.set(AUGE.x + 0.42, 2.27, AUGE.z); l.rotation.z = -0.95; q(0.42, 0.5, B - 0.2, '#4a5a64', VORN - 0.32, KANTE - 0.24, 0, 0.01, 0.05); // Lenkrad, Armaturenbrett
      global.RadlFuchsRaum.verschmelzen(k); k.children[0].receiveShadow = false; g.add(k); /* sonst flimmern feine Streifen über den hohen Kasten */

      const f = this.fahrer = new T.Group(), kugel = (r, c, x, y, z, s = [1, 1, 1]) => { const e = new T.SphereGeometry(r, 24, 18); e.scale(...s); this.teil(e, c, 0.012, f).position.set(x, y, z); }; // Fahrer: Kopf auf Höhe der Kamera
      const rumpf = new T.CapsuleGeometry(0.21, 0.34, 10, 24); rumpf.scale(0.85, 1, 1.1); this.teil(rumpf, '#3f8f5b', 0.013, f).position.set(-0.05, -0.52, 0); kugel(0.165, '#f0c29a', 0, 0, 0); const haar = new T.SphereGeometry(0.18, 28, 20, 0, 6.3, 0, 1.75); const h = this.teil(haar, '#5a3a22', 0.012, f); h.position.set(-0.02, 0.02, 0); h.rotation.z = 0.5;
      for (const s of [-1, 1]) { const a = new T.Mesh(new T.SphereGeometry(0.024, 10, 8), new T.MeshBasicMaterial({ color: '#12303f' })); a.position.set(0.155, 0.015, s * 0.058); f.add(a); } const mund = new T.TorusGeometry(0.05, 0.009, 6, 16, Math.PI); mund.rotateZ(Math.PI); mund.rotateY(Math.PI / 2); mund.translate(0.158, -0.055, 0); f.add(new T.Mesh(mund, new T.MeshBasicMaterial({ color: '#8a4b34' }))); f.position.copy(AUGE); f.position.y -= 0.02; g.add(f);

      this.rollen = []; this.lenkbar = []; // Räder: außen am Rahmen, vorn lenkbar
      for (const x of [0, ACHSE]) for (const s of [-1, 1]) { const a = new T.Group(), w = new T.Group(); a.position.set(x, 0.48, s * (HALB - 0.17)); a.add(w); g.add(a); for (const [r, d, c] of [[0.48, 0.3, '#2b343b'], [0.27, 0.33, '#d5dde2'], [0.1, 0.36, '#8b979f']]) { const z = new T.CylinderGeometry(r, r, d, 30); z.rotateX(Math.PI / 2); this.teil(z, c, 0.018, w); } for (let i = 0; i < 6; i++) { const b = new T.Mesh(new T.CircleGeometry(0.03, 10), new T.MeshBasicMaterial({ color: '#39464f', side: T.DoubleSide })); b.position.set(Math.cos(i * 1.047) * 0.19, Math.sin(i * 1.047) * 0.19, s * 0.17); w.add(b); } this.rollen.push(w); if (x) this.lenkbar.push(a); }
      const licht = (farbe, orte, liste) => { for (const [x, y, z, b = 0.08, h = 0.16, t = 0.2] of orte) { const m = this.quader(b, h, t, farbe, 0.02, g, 0.03); m.position.set(x, y, z); m.visible = false; liste.push(m); } };
      this.blinkt = { links: [], rechts: [] }; this.bremsen = []; for (const [n, s] of [['links', -1], ['rechts', 1]]) licht('#ff9d1c', [[VORN + 0.03, 1.12, s * 1.02, 0.08, 0.24, 0.26], [C + 1.3, 1.5, s * (HALB + 0.02), 0.22, 0.12, 0.06], [HINTEN - 0.04, 1.22, s * 0.92, 0.08, 0.24, 0.34]], this.blinkt[n]); licht('#ff2f26', [[HINTEN - 0.05, 0.95, -0.8, 0.08, 0.22, 0.32], [HINTEN - 0.05, 0.95, 0.8, 0.08, 0.22, 0.32]], this.bremsen);

      const c = this.spiegelbild = document.createElement('canvas'); c.width = 260; c.height = 420; this.spiegeltuch = new T.CanvasTexture(c); this.spiegeltuch.colorSpace = T.SRGBColorSpace; // Glas des rechten Spiegels, dem Fahrer zugewandt
      const glas = this.glas = new T.Mesh(new T.PlaneGeometry(0.4, 0.65), new T.MeshBasicMaterial({ map: this.spiegeltuch })); glas.position.copy(SPIEGEL); glas.position.x -= 0.06; glas.lookAt(AUGE.clone().lerp(V(-6, 2.4, 1.6), 0.12)); const rahmen = new T.Mesh(new T.PlaneGeometry(0.46, 0.72), new T.MeshBasicMaterial({ color: '#22303a', side: T.DoubleSide })); rahmen.position.z = -0.012; glas.add(rahmen); g.add(glas);
      const x = c.getContext('2d'); x.fillStyle = '#cfe6ef'; x.fillRect(0, 0, 260, 420); this.spiegelKamera = new T.PerspectiveCamera(35, 260 / 420, 0.2, 400); this.zoneBauen(g); g.visible = false; this.szene.add(g);
    }
    lkw(bahn, m = 0, { blinkt = null, bremst = false, an = true } = {}) { // an: Der Blinker leuchtet gerade
      const g = this.laster; g.visible = !!bahn; this.steht = null; if (bahn) { const p = this.steht = bei(bahn, m); g.position.set(p.x, 0.02, p.z); g.rotation.y = p.dreh * G; for (const a of this.lenkbar) a.rotation.y = -p.lenk * G; for (const w of this.rollen) w.rotation.z = -m / 0.48; }
      for (const n of ['links', 'rechts']) for (const b of this.blinkt[n]) b.visible = blinkt === n && an; for (const b of this.bremsen) b.visible = bremst; this.schatten();
    }

    // ---------- Der tote Winkel in der Form der Merkgrafik auf dem Arbeitsblatt: rechts und links ein Dreieck ab dem Spiegel, das nach hinten breiter wird, vor und hinter dem Lkw eine Fläche, etwa so breit wie der Lkw.
    // Die Flächen reichen bis an den Lkw heran, weil eine Lücke dort wie ein sicherer Weg aussähe. Maße und Farbe immer an beiden Stellen ändern (WINKEL)
    zoneBauen(eltern) {
      const D = 40, W = WINKEL, v = W.vorn[1][0], h = W.hinten[1][0], r = W.rechts[1][1], l = W.links[1][1], c = document.createElement('canvas'); c.width = Math.round((v - h) * D); c.height = Math.round((r - l) * D); const x = c.getContext('2d'); x.fillRect(0, 0, c.width, c.height); x.setTransform(D, 0, 0, D, -h * D, -l * D);
      for (const n in W) { const e = W[n], g = x.createLinearGradient(e[0][0], 0, e[1][0], 0), grau = d => { const q = Math.round(d * 255); return `rgb(${q},${q},${q})`; }; g.addColorStop(0, grau(0.86)); g.addColorStop(0.35, grau(0.86)); g.addColorStop(1, grau(0.5)); x.fillStyle = g; x.beginPath(); e.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.fill(); } // zum Ende hin blasser
      x.fillStyle = '#000'; x.fillRect(HINTEN, -HALB, VORN - HINTEN, 2 * HALB); const karte = new T.CanvasTexture(c); karte.anisotropy = 8; const g = new T.PlaneGeometry(v - h, r - l); g.rotateX(-Math.PI / 2); // unter dem Lkw ist nichts
      const m = this.feld = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#f58a32', alphaMap: karte, transparent: true, opacity: 0, depthWrite: false })); m.position.set((v + h) / 2, 0.17, (r + l) / 2); m.renderOrder = 1; m.visible = false; eltern.add(m);
    }
    zone(d) { this.feld.visible = d > 0.01; this.feld.material.opacity = d; }

    // ---------- Aus den Augen des Fahrers
    augen(c, { gier = 0, neig = 0, fov = 55 }, seite) {
      const w = V(), z = V(), a = gier * G, n = neig * G; this.laster.updateMatrixWorld(true); this.laster.localToWorld(w.copy(AUGE)); this.laster.localToWorld(z.set(AUGE.x + Math.cos(a) * Math.cos(n), AUGE.y - Math.sin(n), AUGE.z + Math.sin(a) * Math.cos(n)));
      c.up.set(0, 1, 0); c.position.copy(w); c.lookAt(z); c.fov = fov; c.aspect = seite; c.near = 0.12; c.far = 420;
    }
    sehen(k, unten = 0, links = 0) {
      this.innen = !!k.innen; if (!k.innen) return super.sehen(k, unten, links); const c = this.kamera, h = Math.max(120, this.h - unten), b = Math.max(120, this.b - links), quer = Math.max(k.fov, 2 * Math.atan(Math.tan((k.quer || 60) * G / 2) / (b / h)) / G); // mindestens so viel in der Breite
      this.augen(c, { ...k, fov: Math.min(88, quer) }, b / h); c.setViewOffset(b, h, -links, 0, this.b, this.h); c.updateMatrixWorld();
    }
    spiegeln() { // malt den Blick des Spiegels in die Ecke der Leinwand und legt ihn seitenverkehrt auf das Glas
      const c = this.spiegelKamera, o = V(), z = V(), d = this.r.getPixelRatio(), k = Math.min(1, this.b / 260, this.h / 420), b = Math.round(260 * k), h = Math.round(420 * k); this.laster.updateMatrixWorld(true); this.laster.localToWorld(o.copy(SPIEGEL)); this.laster.localToWorld(z.set(SPIEGEL.x - 10, SPIEGEL.y - 1.85, SPIEGEL.z + 0.75)); c.position.copy(o); c.lookAt(z); c.updateProjectionMatrix();
      this.glas.visible = false; this.ausschnitt(0, 0, b, h); this.r.render(this.szene, c); this.ausschnitt(); this.glas.visible = true;
      const x = this.spiegelbild.getContext('2d'); x.setTransform(-1, 0, 0, 1, 260, 0); x.drawImage(this.r.domElement, 0, Math.round((this.h - h) * d), Math.round(b * d), Math.round(h * d), 0, 0, 260, 420); this.spiegeltuch.needsUpdate = true;
    }
    malen() {
      const f = this.fenster, blick = this.fahrerfenster, da = this.fahrer.visible, zu = this.feld.visible; if (!this.laster.visible) return super.malen(); if (this.innen || f && blick) { this.feld.visible = false; this.spiegeln(); this.feld.visible = zu; }
      this.fahrer.visible = !this.innen; if (this.innen) this.feld.visible = false; if (blick) this.fenster = null; super.malen(); this.fenster = f; this.feld.visible = zu;
      if (f && blick) { const c = this.fahrerKamera ||= new T.PerspectiveCamera(50, 1, 0.12, 420), aus = this.zusatz.map(o => o.visible); this.zusatz.forEach(o => { o.visible = false; }); this.fahrer.visible = this.feld.visible = false; this.augen(c, blick, f.b / f.h); c.updateProjectionMatrix(); this.ausschnitt(f.x, this.h - f.y - f.h, f.b, f.h); this.r.render(this.szene, c); this.ausschnitt(); this.zusatz.forEach((o, i) => { o.visible = aus[i]; }); this.feld.visible = zu; }
      this.fahrer.visible = da;
    }
  }
  global.RadlToterWinkel = ToterWinkel; Object.assign(ToterWinkel, { bei, ortBei, BAHNEN, WINKEL, MASSE: { ...global.RadlRechts.MASSE, ACHSE, VORN, HINTEN, HALB, KANTE, AUGE, SPIEGEL, LKW: SPUR } });
})(window);
