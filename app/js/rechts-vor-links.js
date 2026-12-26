/* Kreuzung ohne Schilder und Ampeln, hier gilt Rechts vor Links. Rechnet nur, gezeichnet wird in szene.js.
   Die Vorfahrt entscheidet verkehr.js, hier stehen Straßen, Maße, die drei Fälle und wohin der Fuchs schaut.
   20 Einheiten sind 3 Meter. Der Fuchs fährt von West nach Ost, rechts von ihm liegt Süden. */
(function (global) {
  'use strict';
  const HALT = 41; // Fahrzeugspitze wartet 6,15 m vor der Mitte, die Eckrundung beginnt bei 5,75 m
  const V = global.RadlVerkehr.bauen({
    KANTEN: {
      west: ['W', 'K', [[-500, 0], [0, 0]]], ost: ['K', 'O', [[0, 0], [500, 0]]],
      nord: ['K', 'N', [[0, 0], [0, -500]]], sued: ['K', 'U', [[0, 0], [0, 500]]]
    },
    KNOTEN: { K: { art: 'rvl', sonst: HALT } },
    ENDEN: ['W', 'O', 'N', 'U'], NEBEN: [], NORDSUED: [],
    // Tempo Fuchs 15 km/h, Auto 30 km/h
    TYP: { rad: { v: 28, a: 9, b: 27 }, auto: { v: 55, a: 15, b: 37 } }
  });

  // Wie mit der Tabelle in WORKING.md beschrieben. ab: Sekunden, bis das Auto losfährt
  const FAELLE = [
    { name: 'rechts', auto: ['sued-', 'nord+'], start: 260, ab: 1.6 },
    { name: 'links', auto: ['nord-', 'sued+'], start: 225, ab: 0 },
    { name: 'keins' }
  ];
  const LINKS = -1, VORAUS = 0, RECHTS = 1;
  const SCHAUEN = [[LINKS, 0.85], [RECHTS, 0.95]];   // Richtung und Sekunden
  const AB_HIER = 40;                                // 6 m vor der Haltestelle geht es los, gut im Bild
  const SUCHEN = 62;                                 // davor sucht er nach Ampel und Schildern
  const AM_TOR = { rad: [11, 4.3], auto: [30, 11] }; // so langsam rollen Fuchs (6 km/h) und Auto (16 km/h) heran, dazu die Bremsung

  function langsam(u) { // mäßige Geschwindigkeit vor der Kreuzung, StVO § 8 Absatz 2
    const w = u.weg, ende = u.tor.s - u.typ.laenge / 2, [v0, brems] = AM_TOR[u.typName];
    for (let i = 0; i < w.v.length; i++) if (w.s[i] <= ende + 4) w.v[i] = Math.min(w.v[i], Math.sqrt(v0 * v0 + 2 * brems * Math.max(0, ende - w.s[i])));
  }

  class RechtsVorLinks {
    constructor(opt = {}) { this.versatz = opt.versatz || (() => 0); this.starten(opt.fall || 0); }
    starten(nr) {
      this.fall = nr; this.verkehr = new V.Verkehr({ fuss: false }); this.fuchs = this.auto = null; this.fertig = 0; this.zeit = 0;
      this.blick = VORAUS; this.blickZeit = 0; this.sucht = this.gesehen = false; this.plan = []; this.geschaut = false; this.nochmal = false; this.stand = this.losgefahren = this.autoStand = false;
      this.ab = FAELLE[nr].auto ? FAELLE[nr].ab + this.versatz() : Infinity;
      this.fuchs = this.los('fuchs', 'rad', ['west+', 'ost+'], 172, 230);
    }
    los(name, typ, folge, start, ziel) {
      const u = this.verkehr.dazu(typ, V.weg(folge, typ, 500 - start, ziel), 0);
      u.name = name; u.v = u.typ.v; u.tor = u.weg.tore[0]; langsam(u);
      u.amZiel = () => { this.verkehr.weg(u); this[name] = null; };
      return u;
    }
    schritt(dt) {
      this.zeit += dt;
      if (this.zeit >= this.ab) { const f = FAELLE[this.fall]; this.auto = this.los('auto', 'auto', f.auto, f.start, 330); this.ab = Infinity; }
      const vorher = this.blick; if (this.fuchs) this.schauen(dt); this.blickZeit = this.blick === vorher ? this.blickZeit + dt : 0;
      if (this.blick === RECHTS) this.gesehen = true; // hat nach links und rechts geschaut
      this.verkehr.schritt(dt);
      if (this.auto && this.auto.v === 0) this.autoStand = true;
      if (!this.fuchs && !this.auto) this.fertig += dt;
    }
    schauen(dt) {
      const f = this.fuchs, t = f.tor, a = this.auto; this.sucht = !this.geschaut && t.s - f.s - f.typ.laenge / 2 < SUCHEN;
      if (this.losgefahren || f.durch.has(t) && f.s > t.s) { this.blick = VORAUS; return; }
      if (!this.geschaut && t.s - f.s - f.typ.laenge / 2 < AB_HIER) { this.geschaut = true; this.sucht = false; this.plan = SCHAUEN.map(p => p.slice()); }
      if (this.plan.length) {
        this.blick = this.plan[0][0]; if ((this.plan[0][1] -= dt) <= 0) this.plan.shift();
        if (this.plan.length || !this.nochmal) return;
        this.stand = f.haelt = false; this.losgefahren = true; this.blick = VORAUS; // nichts kommt mehr: losfahren
        return;
      }
      if (f.v === 0 && !this.stand) this.stand = f.haelt = true;    // steht, bis noch einmal geschaut ist
      if (this.stand) {
        if (this.verkehr.frei(f, t)) { this.nochmal = true; this.plan = SCHAUEN.map(p => [p[0], p[1] * 0.75]); }
        else this.blick = a.ort.y > 30 ? RECHTS : a.ort.y < -30 ? LINKS : VORAUS; // schaut dem Auto nach
      } else if (this.geschaut) this.blick = !a ? VORAUS : a.ort.y > 0 ? RECHTS : LINKS;
    }
  }
  global.RadlRechtsVorLinks = { RechtsVorLinks, FAELLE, V, HALT };
})(typeof window !== 'undefined' ? window : globalThis);
