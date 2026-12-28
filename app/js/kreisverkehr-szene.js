/* Station 11 Kreisverkehr: ein kleiner Kreisverkehr mit vier Armen. Straße, Häuser und Schilder kommen aus Kreisel in schilderwelt.js. Maße in Metern, x zeigt nach Osten, z nach Süden.
   Der Fuchs kommt immer von Westen (+x ist vorn, +z ist rechts). Gefahren wird von oben gesehen gegen den Uhrzeigersinn. Winkel im Kreis: 180 Westen, 270 Süden, 360 Osten, 450 Norden.
   Ausfahrten zählt man vom Fuchs aus: 1 Süden (rechts), 2 Osten (geradeaus), 3 Norden (links).
   weg(von, bis, wer)         ganzer Weg durch den Kreis. von: Arm der Einfahrt 0 West, 1 Süd, 2 Ost, 3 Nord. bis: die wievielte Ausfahrt danach. wer: 'fuchs' fährt rechts im Kreis, 'auto' in der Mitte der Spur
     .lang, .bei(m) = { x, z, dreh }, .linie (hier endet die Straße vor dem Kreis), .kreis(winkel) = Meter für einen Winkel im Kreis, .halt (Fuchs wartet vor dem Kreis), .raus (Anfang des Bogens hinaus), .rand (Fuchs wartet vor Fußgängern)
   fahrzeug(name, weg, m, { blinkt, brems, uhr })   Autos 'rot', 'blau', 'gelb'. blinkt 1 rechts. uhr: Sekunden, treiben den Blinker an. Ohne weg verschwindet das Auto
   mensch(name, weg, m, gang)     Fußgänger 'frau' und 'junge'
   ueberweg(arm, seite)       Weg eines Fußgängers über einen Arm, seite 1: von rechts nach links, wenn man aus dem Kreis hinausschaut
   streifen(weg, von, bis), wegpfeil(weg, von, bis)    Streifen und Pfeil auf der Fahrbahn, leer() räumt sie ab
   Fachlich: StVO § 8 Absatz 1a: Stehen Zeichen 205 und 215 an der Einfahrt, hat der Verkehr im Kreis Vorfahrt, und beim Hineinfahren darf niemand blinken. Die Mittelinsel überfährt niemand (Zeichen 215) */
(function (global) {
  'use strict';
  const T = global.THREE, G = Math.PI / 180, KREISEL = global.RadlSchilderwelt.Kreisel.prototype, LINKS = global.RadlLinks.prototype;
  const R = 3.25, AUSSEN = 13, QUERT = 17.6;                                       // halbe Fahrbahn, Rand des Kreises (wie KREIS in schilderwelt.js), hier überqueren Fußgänger einen Arm
  const WER = { fuchs: { r: 11.9, q: R - 0.8, a: 28 }, auto: { r: 9.75, q: 1.65, a: 30 } }; // Radius im Kreis, Abstand von der Straßenmitte, Winkel vom Arm bis zur Kreisbahn
  const MENSCHEN = { frau: { jacke: '#d9574f', zopf: true }, junge: { k: 0.76, jacke: '#4f9d4a', tasche: '#c9503f', haar: '#8a5a2c' } };

  function kurve(p) { // Weg durch viele Punkte
    const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const lang = s[s.length - 1];
    const ort = m => { m = Math.max(0, Math.min(lang, m)); let a = 0, b = s.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (s[c] < m) a = c; else b = c; } const t = (m - s[a]) / (s[b] - s[a] || 1); return [p[a][0] + (p[b][0] - p[a][0]) * t, p[a][1] + (p[b][1] - p[a][1]) * t]; };
    return { lang, bei(m) { const [x, z] = ort(m), a = ort(m - 0.4), b = ort(m + 0.4); return { x, z, dreh: Math.atan2(a[1] - b[1], b[0] - a[0]) / G }; } };
  }
  const wege = {};
  function weg(von, bis, wer = 'fuchs') {
    const name = [von, bis, wer].join(); if (wege[name]) return wege[name]; const { r, q, a } = WER[wer], LANG = 60, s = (r * Math.sin(a * G) - q) / Math.cos(a * G), ecke = r * Math.cos(a * G) + s * Math.sin(a * G), p = []; // s: von der Ecke zur Kreisbahn, ecke: hier schneiden sich Straße und Bogen
    const rund = (A, B, C) => { for (let i = 0; i <= 20; i++) { const t = i / 20, u = 1 - t; p.push([u * u * A[0] + 2 * u * t * B[0] + t * t * C[0], u * u * A[1] + 2 * u * t * B[1] + t * t * C[1]]); } }, im = w => [r * Math.cos(w * G), -r * Math.sin(w * G)];
    const w1 = 180 + a, w2 = 180 + 90 * bis - a, ab = w => { const c = Math.cos(w * G), d = Math.sin(w * G); return ([x, z]) => [x * c + z * d, -x * d + z * c]; }, hinaus = ab(90 * bis - 180); // hinaus: gerechnet am Ostarm gespiegelt, dann an den richtigen Arm gedreht
    p.push([-LANG, q]); rund([-ecke - s, q], [-ecke, q], im(w1)); const rein = p.length - 1; for (let w = w1 + 1; w < w2; w++) p.push(im(w)); const fort = p.length; const spiegel = ([x, z]) => hinaus([-x, z]); p.push(im(w2)); rund(im(w2), spiegel([-ecke, q]), spiegel([-ecke - s, q])); p.push(spiegel([-LANG, q]));
    const drehen = ab(90 * von), k = kurve(p.map(drehen)); let mr = 0, mf = 0; for (let i = 1; i <= fort; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); mf += d; if (i <= rein) mr += d; }
    const weit = m => { const o = k.bei(m); return Math.hypot(o.x, o.z); }, such = (m, d, ziel) => { while (weit(m) > ziel === d > 0) m += 0.05; return m; };
    const linie = such(LANG - 25, 1, AUSSEN), rand = (() => { let m = mf; while (weit(m) < QUERT - 2.8) m += 0.05; return m; })();
    return wege[name] = { ...k, linie, halt: linie - 1.9, raus: mf, rand, kreis: w => mr + (w - w1) * (mf - mr) / (w2 - w1), ausfahrt: 180 + 90 * bis };
  }

  class Kreis extends global.RadlStationsSzene {
    strasse() { KREISEL.strasse.call(this); const wiese = this.szene.children.find(m => m.geometry && m.geometry.parameters.width === 460); wiese.renderOrder = -1; wiese.material.depthWrite = false; }
    kulisse() { KREISEL.kulisse.call(this); }
    huegel() { KREISEL.huegel.call(this); }
    schild(...p) { KREISEL.schild.call(this, ...p); }
    schilder() { const e = this.extra; this.extra = this.tafeln; KREISEL.schilder.call(this); this.extra = e; this.schatten(); } // erst aufrufen, wenn RadlSchilderwelt.laden fertig ist
    anfang() {
      const rot = { g: this.auto, r: this.raeder, b: this.bremslicht, k: this.karosse, w: this.autoWerte }; this.autos = { rot };
      for (const [name, farbe] of [['blau', '#3a7bc8'], ['gelb', '#f2b632']]) { this.autoBauen(); this.autos[name] = { g: this.auto, r: this.raeder, b: this.bremslicht }; this.auto.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHexString() === 'e8413a') m.material.color.set(farbe); }); }
      Object.assign(this, { auto: rot.g, raeder: rot.r, bremslicht: rot.b, karosse: rot.k, autoWerte: rot.w });
      for (const a of Object.values(this.autos)) for (const b of a.g.userData.blinker) { // größer und mit hellem Schein, sonst ist der Blinker auf dem iPad kaum zu sehen
        b.scale.set(1.25, 1.5, 1.7); const hof = new T.Mesh(new T.SphereGeometry(0.3, 16, 12), new T.MeshBasicMaterial({ color: '#ffb52e', transparent: true, opacity: 0.45, depthWrite: false })); b.add(hof);
      }
      this.extra = new T.Group(); this.tafeln = new T.Group(); this.szene.add(this.extra, this.tafeln); this.leute = []; this.menschen = {}; for (const [n, f] of Object.entries(MENSCHEN)) this.menschen[n] = KREISEL.person.call(this, 0, 0, f);
      this.fuchs.rotation.order = 'YXZ'; super.anfang(); this.wegraeumen();
    }
    wegraeumen() { super.wegraeumen(); if (!this.autos) return; for (const n in this.autos) this.fahrzeug(n); for (const n in this.menschen) this.mensch(n); this.haltung.neig = 0; }
    stelle(neu) { super.stelle(neu); this.fuchs.rotation.x = (this.haltung.neig || 0) * G; }
    schatten() { const h = this.haltung; if (this.sonne && Math.hypot(this.sonne.target.position.x - h.x, this.sonne.target.position.z - h.z) > 5) this.beleuchten(h.x, h.z); if (this.r) this.r.shadowMap.needsUpdate = true; }
    fahrzeug(name, weg, m, { blinkt = 0, brems = false, uhr = 0 } = {}) {
      const a = this.autos[name]; a.g.visible = !!weg; if (weg) { const o = weg.bei(m); a.g.position.set(o.x, 0.04, o.z); a.g.rotation.y = o.dreh * G; for (const w of a.r) w.rotation.z = -m / 0.36; }
      for (const b of a.b) b.material.color.set(brems ? '#ff2f26' : '#a11d1c'); for (const b of a.g.userData.blinker) b.visible = !!blinkt && b.userData.seite === blinkt && uhr * 1.4 % 1 < 0.55; this.schatten();
    }
    mensch(name, weg, m, gang = 1) { const p = this.menschen[name]; p.g.visible = !!weg; if (weg) { const o = weg.bei(m); p.g.position.set(o.x, 0.05, o.z); p.g.rotation.y = o.dreh * G; p.gehen(m / 0.62 * Math.PI, 0.42 * gang); } this.schatten(); }
    spur(...p) { return LINKS.spur.call(this, ...p); }
    streifen(weg, von, bis, farbe = '#ffffff', deckung = 0.6, breit = 0.9, y = 0.075) { const p = []; for (let m = von; m <= bis; m += 0.4) { const o = weg.bei(m); p.push([o.x, o.z]); } return this.spur(p, breit, farbe, deckung, y); }
    wegpfeil(weg, von, bis, farbe) { LINKS.pfeilWeg.call(this, { lang: bis - von, bei: m => weg.bei(von + m) }, 0, farbe); }
  }
  // Der Weg eines Fußgängers über einen Arm (0 West, 1 Süd, 2 Ost, 3 Nord). Er kommt auf dem Gehweg, geht quer hinüber und drüben weiter
  function ueberweg(arm, seite = 1) {
    const p = [], n = 90 * arm * G, dreh = ([x, z]) => [x * Math.cos(n) + z * Math.sin(n), -x * Math.sin(n) + z * Math.cos(n)], eck = [[-QUERT - 6, -4.6], [-QUERT, -4.6], [-QUERT, 4.6], [-QUERT - 6, 4.6]].map(([x, z]) => dreh([x, z * seite]));
    const w = global.RadlLinks.Weg(eck, 0.7); return Object.assign(w, { bord: 6 + 0.45, drauf: 6 + 1.9, drueben: 6 + 8.4 });
  }
  global.RadlKreis = Object.assign(Kreis, { weg, ueberweg, MASSE: { AUSSEN, QUERT, WER } });
})(window);
