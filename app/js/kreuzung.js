/* Ampelkreuzung mit Auto und Fuchs. Rechnet nur, gezeichnet wird in szene.js.
   Die Regeln kommen aus verkehr.js, hier stehen Straßen, Maße und Ablauf der Szene.
   20 Einheiten sind 3 Meter. Der Fuchs fährt von West nach Ost, das Auto von Süd nach Nord. */
(function (global) {
  'use strict';
  const METER = 0.15; // Meter je Einheit

  // Die acht Schritte der Ampel, wie mit Thomas abgestimmt (Tabelle in WORKING.md)
  const ABLAUF = [
    { fuchs: 'gruen', auto: 'rot' },
    { fuchs: 'gelb', auto: 'rot' },
    { fuchs: 'rot', auto: 'rot' },
    { fuchs: 'rot', auto: 'rotgelb' },
    { fuchs: 'rot', auto: 'gruen' },
    { fuchs: 'rot', auto: 'gelb' },
    { fuchs: 'rot', auto: 'rot' },
    { fuchs: 'rotgelb', auto: 'rot' }
  ];
  const DAUER = [9, 3, 2, 1];      // Sekunden: Grün, Gelb, alle Rot, Rot-Gelb
  const FUSS_VORHER_ROT = 4;       // Fußgänger bekommen so viele Sekunden vor dem Gelb der Autos wieder Rot
  const HALT = 73;                 // Fahrzeugspitze wartet 10,95 m vor der Mitte, die Haltlinie beginnt bei 10,5 m

  const V = global.RadlVerkehr.bauen({
    KANTEN: {
      west: ['W', 'S', [[-500, 0], [0, 0]]], ost: ['S', 'O', [[0, 0], [500, 0]]],
      nord: ['S', 'N', [[0, 0], [0, -500]]], sued: ['S', 'U', [[0, 0], [0, 500]]]
    },
    KNOTEN: { S: { art: 'ampel', sonst: HALT } },
    ENDEN: ['W', 'O', 'N', 'U'], NEBEN: [], NORDSUED: ['nord', 'sued'],
    // Tempo Fuchs 16 km/h, Auto 36 km/h, Bremsen wie im echten Verkehr
    TYP: { rad: { v: 30, a: 9, b: 27 }, auto: { v: 67, a: 16, b: 37 } }
  });

  class Kreuzung {
    constructor(opt = {}) {
      this.zufall = opt.zufall || Math.random;
      this.verkehr = new V.Verkehr({ fuss: false, dauer: DAUER, phase: 4, zufall: this.zufall }); // West-Ost beginnt mit Grün
      this.plan = [
        { name: 'fuchs', typ: 'rad', folge: ['west+', 'ost+'], start: 500 - 205, ziel: 210, ab: 0, pause: opt.pause || [2, 12] },
        { name: 'auto', typ: 'auto', folge: ['sued-', 'nord+'], start: 500 - 230, ziel: 330, ab: 1, pause: opt.pause || [2, 12] }
      ];
      this.fuchs = null; this.auto = null;
    }
    get schrittNr() { return (this.verkehr.phase + 4) % 8; }  // Zeile der Tabelle, ab 0
    get ampel() { return { fuchs: this.verkehr.farbe(1), auto: this.verkehr.farbe(0) }; }
    // Wer die Straße des Autos quert, geht neben dem Fuchs her, und umgekehrt
    get fussgaenger() {
      const lang = this.verkehr.phaseZeit < DAUER[0] - FUSS_VORHER_ROT;
      return { nebenFuchs: this.schrittNr === 0 && lang, nebenAuto: this.schrittNr === 4 && lang };
    }
    schritt(dt) {
      this.verkehr.schritt(dt);
      for (const p of this.plan) {
        if (this[p.name] || this.verkehr.zeit < p.ab) continue;
        const u = this.verkehr.dazu(p.typ, V.weg(p.folge, p.typ, p.start, p.ziel), 0);
        u.name = p.name; u.v = u.typ.v; u.tor = u.weg.tore[0];
        u.amZiel = () => {
          this.verkehr.weg(u); this[p.name] = null;
          p.ab = this.verkehr.zeit + p.pause[0] + this.zufall() * (p.pause[1] - p.pause[0]);
        };
        this[p.name] = u;
      }
    }
  }

  global.RadlKreuzung = { Kreuzung, V, ABLAUF, DAUER, METER, HALT };
})(typeof window !== 'undefined' ? window : globalThis);
