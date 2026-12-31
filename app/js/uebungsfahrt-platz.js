/* Station 14 Übungsfahrt: der Verkehr auf dem Verkehrsübungsplatz. Rechnet nur, gezeichnet wird in uebungsfahrt-karte.js.
   Baut auf uebungsplatz.js auf, die Verkehrsregeln kommen aus verkehr.js. Neu ist hier:
     Der Fuchs fährt eine feste Runde (RUNDE). Die anderen Räder kommen immer im selben Moment an derselben Stelle dazu und fahren feste Wege (RAEDER), darum steht jede Verkehrslage fest.
       Dazu kommen und verschwinden sie nur weit weg vom Fuchs, wo die Kamera nicht hinschaut (WEIT)
     Ein Hindernis steht auf der linken Straße. Wer daran vorbeiwill, wartet auf den Gegenverkehr (StVO § 6)
   const f = new RadlFahrt.Fahrt();  f.schritt(dt) einen Schritt weiter, f.stelle(name) ist wahr, sobald der Fuchs an dieser Stelle ist, f.vor(name) rechnet von Anfang an bis dorthin
   RAEDER hat werkzeuge/uebungsfahrt-suchen.cjs gefunden. Nach jeder Änderung an RUNDE, STELLEN, verkehr.js, platz.js oder uebungsplatz.js: node werkzeuge/uebungsfahrt-rechnen.cjs
   Mitte ist 0,0, 20 Einheiten sind etwa 3 Meter, oben ist Norden. */
(function (global) {
  'use strict';
  const { Uebungsplatz, ZEBRA_X } = global.RadlUebungsplatz, KX = 110;
  const weich = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const RUNDE = ['obenR-', 'oben-', 'obenL-', 'hW+', 'hM+', 'hO+', 'untenR+', 'unten-', 'untenL+', 'obenL+', 'oben+', 'obenR+', 'untenR+'];
  const START = 200;                                                      // Meter 0 ist am rechten Rand, hier steht der Fuchs: nahe der Ausfahrt vom Vorplatz
  const HINDERNIS = { x: -257, y: -98, von: 62, links: 84, wieder: 116, rechts: 146, weit: 16.5 }; // von bis rechts: Strecke auf der Straße ab Einmündung, weit: so weit rückt die Spur nach links. Bleibt gut 1 Meter Abstand
  const AMPEL = [2, 1.8, 1, 1];                                           // Grün, Gelb, alle Rot, Rot mit Gelb. Kürzer als im Freien Feld, damit niemand lange wartet
  const LOS = 150; // sobald der Fuchs auf der unteren Straße hier ist
  const RAEDER = [
    ['', 'ziel', 'kN+', 86, 'oben-', 'vN-', 'vS+', 'unten+', 'kS-', 'hM-'],
    ['zebra+3.6', 'gegen', 'untenR+', 198, 'unten-', 'untenL+', 'obenL+', 'vN-', 'hW-', 'untenL-', 'vS-', 'hW-'],
    ['zebra', 'ziel', 'untenR-', 59, 'hO-', 'kS+', 'untenR-', 'obenR-', 'kN-', 'kS+', 'untenR-', 'hO-', 'hM-', 'hW-', 'untenL-', 'unten+', 'untenR-'],
    ['ampel', 'ziel', 'untenR+', 93, 'kS-', 'hO+', 'obenR-', 'kN-', 'kS+', 'untenR-', 'obenR-', 'oben-', 'obenL-', 'hW+', 'vS+'],
    ['radende+3', 'ziel', 'oben-', 90, 'obenL-', 'untenL-', 'unten+', 'untenR-', 'obenR-', 'oben-'],
    ['', 'ziel', 'untenL-', 120, 'unten+', 'kS-', 'hO+', 'obenR-', 'oben-', 'vN-', 'hW-', 'untenL-'],
    ['radweg+1.4', 'ziel', 'obenR+', 140, 'untenR+', 'kS-', 'hM-', 'hW-', 'untenL-', 'unten+', 'untenR-', 'obenR-'],
    ['', 'ziel', 'obenL-', 95, 'untenL-', 'vS-', 'vN+', 'oben+', 'kN-', 'hM-', 'hW-', 'obenL+'],
    ['', 'ziel', 'unten-', 155, 'vS-', 'hM+', 'kN+', 'obenR+', 'untenR+', 'kS-', 'kN+', 'oben-'],
    ['', 'ziel', 'obenL-', 177, 'untenL-', 'unten+', 'untenR-', 'hO-', 'kS+', 'unten-', 'vS-', 'hW-'],
    ['rechts+3.6', 'ziel', 'kS-', 46, 'kN+', 'obenR+', 'untenR+', 'kS-', 'kN+', 'obenR+', 'hO-'],
    ['hindernis+1.6', 'ziel', 'untenR+', 180, 'unten-', 'vS-', 'vN+', 'oben+', 'obenR+', 'untenR+', 'unten-', 'vS-'],
    ['rechts+3', 'ziel', 'obenR+', 105, 'hO-', 'kN+', 'oben-', 'vN-', 'hW-', 'obenL+', 'vN-'],
    ['hindernis+1.1', 'ziel', 'hO-', 53, 'kN+', 'oben-', 'obenL-', 'hW+', 'vS+', 'untenL+', 'hW+']
  ]; /*RAEDER*/
  const HELME = ['rot', 'blau', 'gelb', 'lila', 'gruen', 'gruen', 'rot', 'lila', 'weiss', 'weiss', 'blau', 'weiss', 'lila', 'rot'];   // Helm je Rad. Wer in einer Frage vorkommt, hat dort als Einziger im Bild diese Farbe
  const WEIT = [360, 265];                                                // so weit seitlich oder oben und unten vom Fuchs ist sicher nichts mehr im Bild
  // Aufbau: [ab Stelle, bis Stelle, Straße, Meter, danach die Straßen]. '' heißt: von Anfang an da, 'schild+2.5': zweieinhalb Sekunden nach der Stelle schild

  // Stellen auf der Runde: Straße, Abstand der Fahrzeugspitze zur Haltlinie. Eigene Bedingung, wo es keine gibt
  const STELLEN = {
    links: ['obenR-', 14], zebra: ['', f => f.abstand('zebra') < 22], abbiegen: ['obenL-', 80], gegen: ['obenL-', 20], ampel: ['hW+', 34], kreis: ['hM+', 24],
    hinaus: ['hM+', f => { const u = f.fuchs.u, z = u.weg.zeichen.find(z => z.seite > 0); return !!z && u.durch.has(u.weg.tore[0]) && u.s >= z.s0 - 3; }],
    stopp: ['hO+', 24], schild: ['untenR+', 30], radweg: ['unten-', f => f.fuchs.u.ort.x < 74], radende: ['untenL+', f => f.fuchs.u.ort.x < -150], rechts: ['untenL+', 22], hindernis: ['', f => f.abstand('hindernis') < 26],
    ziel: ['obenL+', f => f.fuchs.u.ort.x > -225]
  };

  const NAMEN = Object.keys(STELLEN);

  class Fahrt extends Uebungsplatz {
    constructor(raeder = RAEDER) {
      let saat = 11; super({ zufall: () => (saat = saat * 16807 % 2147483647) / 2147483647 });
      this.zeit = 0; this.neu('206', 232, 46); // Stoppschild an der Einmündung rechts, die anderen Schilder kommen von selbst dazu
      this.fuchs = this.rad('fuchs', RUNDE[0], START, RUNDE.slice(1)); this.fuchs.u.steht = true; this.fuchs.u.v = 0; this.fuchs.u.versatz = [0, -3.5];
      this.plan = raeder.slice(); this.raeder = []; this.etappe = 0; this.wann = {}; this.dazu();
      this.frau = this.neu('fuss', ZEBRA_X, -165 + 60); Object.assign(this.frau, { phase: 'her', s: 12 }); this.fussOrt(this.frau);
    }
    fern(u) { const f = this.fuchs.u.ort; return Math.abs(u.ort.x - f.x) > WEIT[0] || Math.abs(u.ort.y - f.y) > WEIT[1]; }
    dazu() { // Räder für die nächsten Stellen
      if (!this.plan.length) return;
      this.plan = this.plan.filter(e => { const [von, bis, kante, d, ...weg] = e; const [ab, warten] = von.split('+'); if (von && !(this.zeit >= this.wann[ab] + (+warten || 0))) return true; const r = this.rad('rad', kante, d, weg); r.bis = bis; r.eintrag = e; r.helm = HELME[RAEDER.indexOf(e)]; r.ab = this.zeit; if (von && !this.fern(r.u)) this.zuNah = r; this.raeder.push(r); return false; });
    }
    rad(typ, kante, d, route) {
      const r = { nr: ++this.nummer, typ, art: 'fahrzeug', wunsch: 0, stand: 'faehrt', arm: -1, route: route.slice() };
      r.folge = [kante]; r.folge.push(this.naechste(r)); r.folge.push(this.naechste(r)); r.kante = kante;
      const w = this.wegBauen(r), k = this.V.RICHTUNG[kante], st = w.stuecke[0]; r.u = this.verkehr.dazu('rad', w, (d - k.trimA) * (st.s1 - st.s0) / (st.d1 - st.d0));
      r.x = r.u.ort.x; r.y = r.u.ort.y; this.dinge.push(r); return r;
    }
    naechste(d) { return d.route && d.route.length ? d.route.shift() : this.zufaellig(d.folge[d.folge.length - 1]); }
    weiter(d) {
      const u = d.u, st = u.weg.stuecke[1]; if (u.s - u.typ.laenge / 2 < st.s0 + 6) return;
      d.folge = d.folge.slice(1); d.folge.push(this.naechste(d)); this.umhaengen(d);
    }
    umleiten() { /* alle bleiben auf ihrem Weg */ }
    ampelSchritt() { this.verkehr.dauer = AMPEL; }

    // ---------- Hindernis: Die Spur weicht nach links aus, davor ein Tor
    wegBauen(d) {
      const w = super.wegBauen(d), H = HINDERNIS, i = w.stuecke.findIndex(s => s.kante === 'obenL+'); if (i < 0) return w;
      const st = w.stuecke[i], V = this.V, bei = l => st.s0 + (l - st.d0) * (st.s1 - st.s0) / (st.d1 - st.d0), p = w.p.map((q, n) => {
        const l = st.d0 + (w.s[n] - st.s0) * (st.d1 - st.d0) / (st.s1 - st.s0), o = l > H.von && l < H.rechts ? H.weit * weich((l - H.von) / (H.links - H.von)) * (1 - weich((l - H.wieder) / (H.rechts - H.wieder))) : 0; if (!o) return q;
        const r = V.punktBei(w, w.s[n]); return [q[0] + r.dy * o, q[1] - r.dx * o];
      });
      const tor = this.halt(bei(H.von), bei(H.rechts), () => this.gegenverkehrVorbei(d)); tor.hindernis = true; w.tore.push(tor);
      w.zeichen.push({ s0: bei(20), s1: bei(H.von + 3), seite: -1 }, { s0: bei(H.wieder - 6), s1: bei(H.wieder + 16), seite: 1 });
      const neu = V.mitLaenge(p), um = s => { const k = Math.max(0, Math.min(w.s.length - 2, w.s.findIndex(x => x > s) - 1)), t = (s - w.s[k]) / (w.s[k + 1] - w.s[k] || 1); return s >= w.laenge ? neu.laenge : neu.s[k] + (neu.s[k + 1] - neu.s[k]) * t; }; // Der Bogen ist länger, darum rücken alle Marken mit
      for (const t of w.tore) { const { s, ende } = t; t.s = um(s); t.ende = um(ende); } for (const z of w.zeichen) { z.s0 = um(z.s0); z.s1 = um(z.s1); } for (const s of w.stuecke) { s.s0 = um(s.s0); s.s1 = um(s.s1); }
      Object.assign(w, neu); w.tore.sort((a, b) => a.s - b.s); return w;
    }
    gegenverkehrVorbei(d) { // Wer von oben kommt, fährt zuerst
      return this.verkehr.alle.every(u => { if (u === d.u || u.ort.x > -130 || u.ort.x < -290) return true; const oben = u.ort.dy > 0.3 && u.ort.x < -262 || u.ort.dx < -0.3 && u.ort.y < -110; return !oben || u.ort.y > -56; });
    }

    // ---------- Stellen
    tor(art) { const u = this.fuchs.u; return u.weg.tore.find(t => (art === 'zebra' ? t.zebra : art === 'hindernis' ? t.hindernis : t.nach && t.von === this.fuchs.folge[0]) && u.s < t.s + 20); }
    abstand(art) { const u = this.fuchs.u, t = this.tor(art); return t ? t.s - u.s - u.typ.laenge / 2 : Infinity; }
    stelle(name) { const [kante, wo, art] = STELLEN[name]; return (!kante || this.fuchs.folge[0] === kante) && (typeof wo === 'function' ? wo(this) : this.abstand(art) <= wo); }
    vor(name) { if (name) for (let i = 0; i < 20000 && !this.stelle(name); i++) { if (this.fuchs.u.steht) this.los(); this.schritt(1 / 60); } return this; }
    los() { this.fuchs.u.steht = false; }

    schritt(dt) {
      const vk = this.verkehr; this.zeit += dt;
      if (!this.frauLos && this.abstand() < 10) this.frauLos = true; // geht los, sobald der Fuchs die erste Kreuzung hinter sich lässt
      this.frau.stand = this.frauLos && !this.frauDa ? 'faehrt' : 'steht'; if (this.frau.stand === 'steht') this.frau.geht = false;
      if (!this.gelb) { // Grün, bis der Fuchs auf die Ampel zufährt und nah genug zum Anhalten ist
        const u = this.fuchs.u, t = u.weg.tore.find(t => t.von === 'hW+'); if (t) { this.gelb = t.s - u.s - u.typ.laenge / 2 < 50; vk.phase = this.gelb ? 5 : 4; vk.phaseZeit = 0; }
      }
      if (this.etappe > NAMEN.indexOf('stopp') && this.etappe <= NAMEN.indexOf('radende') + 1) { // Der Fuchs ist weit weg. Die Ampel schickt das Rad los, das er an der nächsten Kreuzung trifft
        const los = this.etappe > NAMEN.indexOf('schild') && this.fuchs.u.ort.x < LOS; if (los ? vk.phase === 4 : vk.phase === 0) vk.phaseZeit = 0;
      }
      super.schritt(dt); while (this.etappe < NAMEN.length && this.stelle(NAMEN[this.etappe])) this.wann[NAMEN[this.etappe++]] = this.zeit; this.dazu();
      const fertig = this.raeder.filter(r => NAMEN.indexOf(r.bis) < this.etappe - 1 && this.fern(r.u)); if (fertig.length) { for (const r of fertig) this.verkehr.weg(r.u); this.dinge = this.dinge.filter(d => !fertig.includes(d)); this.raeder = this.raeder.filter(d => !fertig.includes(d)); }
      if (this.frau.phase === 'hin' && this.frau.s > 30) this.frauDa = true; // drüben bleibt sie stehen
    }
  }
  global.RadlFahrt = { Fahrt, RUNDE, STELLEN, NAMEN, HINDERNIS, START, KX };
})(typeof window !== 'undefined' ? window : globalThis);
