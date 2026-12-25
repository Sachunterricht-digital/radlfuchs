/* Freies Feld: die Kreuzung, auf der alles frei aufgestellt wird. Rechnet nur, gezeichnet wird in freies-feld.js.
   Die Verkehrsregeln kommen aus verkehr.js. Hier steht, was aufgestellt ist, welches Schild für welche Straße gilt
   und wie Fußgänger über die Straße kommen. Mitte der Kreuzung ist 0,0, 20 Einheiten sind etwa 3 Meter, oben ist Norden. */
(function (global) {
  'use strict';
  const LANG = 520, RAND = 24;                 // Länge einer Straße, halbe Breite der Fahrbahn
  const HALT = { ampel: 49, schild: 39 };      // so weit vor der Mitte wartet die Fahrzeugspitze
  const FURT = 31, ZEBRA = [96, 135], ZEBRA_HALB = 13, NEBEN = 46, SPUR = { rad: 14.5, kfz: 12 }; // Übergang an der Kreuzung, zwischen diesen Stellen liegt der Zebrastreifen, Abstand der Schilder von der Straßenmitte
  const PLAETZE = [48, 70, 92, 114, 136, 158]; // Plätze für Schilder am Straßenrand
  const ARME = ['nord', 'ost', 'sued', 'west'], HINAUS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const REIN = ['nord-', 'ost-', 'sued-', 'west+'], RAUS = ['nord+', 'ost+', 'sued+', 'west-'];
  const FAHRZEUGE = { fuchs: 'rad', rad: 'rad', auto: 'auto', transporter: 'transporter', lkw: 'lkw' };
  const VORFAHRT = { 205: -1, 206: -1, 301: 1, 306: 1 };
  const FUSS_V = 17, FUSS_RAND = RAND + 12; // an der Ecke ist der Bordstein gerundet, deshalb etwas Abstand
  const AMPELZEIT = [8, 3, 1.5, 1], AMPELKURZ = [0.6, 0.8, 0.5, 0.6]; // Sekunden: Grün, Gelb, alle Rot, Rot mit Gelb. Kurz, solange niemand fährt
  const klemme = (w, a, b) => Math.max(a, Math.min(b, w));

  class Platz {
    constructor(opt = {}) {
      const kanten = {
        west: ['W', 'S', [[-LANG, 0], [0, 0]]], ost: ['S', 'O', [[0, 0], [LANG, 0]]],
        nord: ['S', 'N', [[0, 0], [0, -LANG]]], sued: ['S', 'U', [[0, 0], [0, LANG]]]
      };
      const netz = knoten => global.RadlVerkehr.bauen({ KANTEN: kanten, KNOTEN: { S: knoten }, ENDEN: ['W', 'O', 'N', 'U'], NEBEN: [], NORDSUED: ['nord', 'sued'], SPUR, TYP: { lkw: { achse: 13 } } });
      this.netze = {
        ampel: netz({ art: 'ampel', sonst: HALT.schild, vorlauf: HALT.ampel - HALT.schild, raeumen: 58 }),
        schild: netz({ art: 'schild', sonst: HALT.schild, raeumen: 48, rang: k => this.rang(ARME.indexOf(k)), stopp: k => this.schildAn(ARME.indexOf(k)) === '206' })
      };
      this.dinge = []; this.nummer = 0; this.zufall = opt.zufall || Math.random;
      this.ampel = null; // { auto, ziel }: ziel ist der Schritt, bei dem die Ampel stehen bleibt
      this.beiAenderung = opt.beiAenderung || (() => {});
      this.verkehr = new this.V.Verkehr({ fuss: false, zufall: this.zufall });
    }
    get V() { return this.netze[this.ampel ? 'ampel' : 'schild']; }
    get regeln() { return this.verkehr.regeln; }
    set regeln(an) { this.verkehr.regeln = an; }
    get faehrt() { return this.dinge.some(d => d.stand === 'faehrt'); }
    get figuren() { return this.dinge.filter(d => d.art !== 'schild'); }

    // ---------- Schilder und Ampel
    schildAn(arm) { // das Vorfahrtsschild, das für diese Straße gilt: das nächste vor der Kreuzung
      let best = null;
      for (const d of this.dinge) if (d.art === 'schild' && d.arm === arm && d.typ in VORFAHRT && (!best || d.r < best.r)) best = d;
      return best && best.typ;
    }
    rang(arm) { return VORFAHRT[this.schildAn(arm)] || 0; }
    zebraAn(arm) { const d = this.dinge.find(d => d.art === 'zebra' && d.arm === arm); return d ? d.r : 0; } // Abstand seiner Mitte von der Kreuzung
    darf(typ) { return !this.dinge.some(d => d.art === (typ === 'ampel' ? 'zebra' : typ === 'zebra' || typ === '350' ? 'ampel' : '')); } // nie ein Fußgängerüberweg nahe einer Ampel (VwV-StVO zu § 26, Randnummer 5)
    farbe(arm) { return this.ampel ? this.verkehr.farbe(arm % 2) : null; }
    ampelStellen(arm, farbe) { // Die anderen Straßen richten sich danach: Nie haben beide Richtungen zugleich Grün
      if (!this.ampel) return;
      this.ampel.auto = false; this.ampel.ziel = ({ gruen: 0, gelb: 1, rot: 4 }[farbe] + (arm % 2) * 4) % 8;
    }
    ampelRot(d) { this.ampelStellen(d.arm, 'rot'); this.verkehr.phase = this.ampel.ziel; } // frisch aufgestellt: Rot dort, wo sie steht
    ampelAuto(an) { if (this.ampel) { this.ampel.auto = an; this.ampel.ziel = an ? null : this.verkehr.phase - this.verkehr.phase % 4; } }
    ampelSchritt() {
      const a = this.ampel, vk = this.verkehr; if (!a) return;
      const zeiten = this.dinge.some(d => d.stand === 'faehrt') ? AMPELZEIT : AMPELKURZ;
      vk.dauer = a.auto ? AMPELZEIT : [0.6, zeiten[1], zeiten[2], zeiten[3]];
      if (!a.auto && vk.phase === a.ziel) vk.phaseZeit = 0;
    }

    // ---------- Aufstellen
    neu(typ, x, y) {
      if (!this.darf(typ)) return null;
      if (typ === '350') typ = 'zebra'; // Zeichen 350 steht nur am Zebrastreifen, also kommt er mit
      const art = typ === 'ampel' || typ === 'zebra' ? typ : typ === 'fuss' ? 'fuss' : FAHRZEUGE[typ] ? 'fahrzeug' : 'schild';
      const da = (art === 'ampel' || art === 'zebra') && this.dinge.find(d => d.art === art); if (da) { this.bewegen(da, x, y); return da; } // eine Ampelanlage, ein Zebrastreifen: Überwege liegen weit auseinander
      const d = { nr: ++this.nummer, typ, art, x, y, wx: x, wy: y, winkel: 0, gedreht: false, wunsch: 0, arm: -1, stand: 'steht' };
      this.dinge.push(d);
      if (art === 'ampel') { this.ampel = { auto: false, ziel: 0 }; this.umbauen(); this.verkehr.phase = 0; this.verkehr.phaseZeit = 0; }
      this.bewegen(d, x, y);
      if (art === 'ampel') this.ampelRot(d);
      return d;
    }
    weg(d) {
      this.dinge = this.dinge.filter(x => x !== d);
      if (d.u) this.verkehr.weg(d.u);
      if (d.art === 'ampel') { this.ampel = null; this.umbauen(); } else if (d.art === 'schild' || d.art === 'zebra') this.nachziehen();
      this.beiAenderung();
    }
    leeren() { this.dinge = []; this.ampel = null; this.umbauen(); this.beiAenderung(); }
    bewegen(d, x, y) {
      d.wx = x; d.wy = y; // wohin es gezogen wurde, auch wenn es am Straßenrand einrastet
      this.einordnen(d);
      if (d.art === 'schild' || d.art === 'ampel' || d.art === 'zebra') this.nachziehen(d);
      this.beiAenderung();
    }
    drehen(d) {
      if (d.stand === 'faehrt' || d.art !== 'fahrzeug' && d.art !== 'fuss') return;
      d.winkel = (d.winkel + (d.art === 'fuss' ? 90 : 45)) % 360; d.gedreht = true;
      this.einordnen(d); this.beiAenderung();
    }
    wuenschen(d, wunsch) { if (d.stand === 'faehrt') return; d.wunsch = wunsch; this.einordnen(d); this.beiAenderung(); }
    einordnen(d) {
      if (d.art === 'ampel') return this.ampelEinordnen(d);
      if (d.art === 'zebra') return this.zebraEinordnen(d);
      if (d.art === 'schild') return this.schildEinordnen(d);
      if (d.art === 'fuss') return this.fussEinordnen(d);
      this.fahrzeugEinordnen(d);
    }
    // Straße, zu der ein Punkt gehört: laengs = Abstand von der Mitte, quer = nach rechts aus Sicht der Ankommenden
    armBei(x, y) {
      const arm = Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : (y > 0 ? 2 : 0), [hx, hy] = HINAUS[arm];
      return { arm, laengs: x * hx + y * hy, quer: x * hy - y * hx };
    }
    ort(arm, laengs, quer) { const [hx, hy] = HINAUS[arm]; return { x: hx * laengs + hy * quer, y: hy * laengs - hx * quer }; }
    ampelEinordnen(d) { d.arm = this.armSuchen(d.wx, d.wy); Object.assign(d, this.ort(d.arm, 47, NEBEN)); }
    armSuchen(x, y) { // welcher Platz rechts vor der Kreuzung ist am nächsten?
      let best = 0, e = Infinity;
      ARME.forEach((_, i) => { const p = this.ort(i, klemme(x * HINAUS[i][0] + y * HINAUS[i][1], 47, 160), NEBEN), q = Math.hypot(p.x - x, p.y - y); if (q < e) { e = q; best = i; } });
      return best;
    }
    zebraEinordnen(d) { // gleitet auf der nächsten Straße entlang, auf beiden Seiten steht Zeichen 350
      const { arm, laengs } = this.armBei(d.wx, d.wy); d.arm = arm; d.r = klemme(laengs, ...ZEBRA); Object.assign(d, this.ort(arm, d.r, 0));
      d.schilder = [this.ort(arm, d.r + ZEBRA_HALB + 5, NEBEN), this.ort(arm, d.r - ZEBRA_HALB - 5, -NEBEN)];
    }
    schildEinordnen(d) {
      const x = d.wx, y = d.wy; d.arm = -1; d.r = 0; d.x = x; d.y = y;
      const arm = this.armSuchen(x, y), laengs = x * HINAUS[arm][0] + y * HINAUS[arm][1], p = this.ort(arm, klemme(laengs, 47, 160), NEBEN);
      const wichtig = d.typ in VORFAHRT; // rasten weiter ein, denn sie wirken nur an ihrem Platz
      if (Math.hypot(p.x - x, p.y - y) > (wichtig ? 95 : 26)) return;
      d.arm = arm;
      const belegt = r => this.ampel && r < 60 || this.dinge.some(e => e !== d && e.arm === arm && (e.art === 'schild' && Math.abs(e.r - r) < 15 || e.art === 'zebra' && Math.abs(e.r + ZEBRA_HALB + 5 - r) < 19));
      const frei = PLAETZE.filter(r => !belegt(r)).sort((a, b) => Math.abs(a - laengs) - Math.abs(b - laengs));
      if (!frei.length) { d.arm = -1; return; }
      d.r = frei[0]; Object.assign(d, this.ort(arm, d.r, NEBEN));
    }
    nachziehen(ausser) { // Schilder und Ampel wirken auf alle, die schon dastehen
      for (const d of this.dinge) if (d !== ausser && d.art === 'schild' && d.arm >= 0) this.schildEinordnen(d);
      for (const d of this.dinge) if (d.art === 'fahrzeug' || d.art === 'fuss') { if (d.stand === 'steht') this.einordnen(d); else if (d.stand === 'faehrt') this.umlenken(d); }
    }
    umbauen() { // Ampel kommt oder geht: andere Haltlinien, also neue Wege
      const alt = this.verkehr; this.verkehr = new this.V.Verkehr({ fuss: false, zufall: this.zufall }); this.verkehr.regeln = alt.regeln;
      for (const d of this.dinge) if (d.u) this.verkehr.alle.push(d.u);
      this.nachziehen();
    }

    // ---------- Fahrzeuge
    fahrzeugEinordnen(d) {
      const V = this.V, typName = FAHRZEUGE[d.typ], typ = V.TYP[typName], { arm, laengs, quer } = this.armBei(d.wx, d.wy);
      if (d.u) this.verkehr.weg(d.u);
      const herein = quer > 0, hin = (arm * 90 + (herein ? 180 : 0)) % 360;
      const aufStrasse = Math.abs(quer) < RAND + 3 && laengs > RAND + 9;
      d.arm = -1; d.seite = null;
      if (aufStrasse && (!d.gedreht || d.winkel === hin)) { // steht richtig herum auf seiner Fahrspur
        d.gedreht = false; d.winkel = hin; d.arm = arm; d.seite = herein ? 'rein' : 'raus';
        d.r = klemme(laengs, (herein ? this.haltAbstand : RAND + 12) + typ.laenge / 2 + 1, LANG - 60);
        d.u = this.verkehr.dazu(typName, this.fahrweg(d), 0);
      } else d.u = this.querfeldein(d, typName, typ);
      d.u.v = 0; d.u.steht = true; d.u.bild = d.typ; d.x = d.u.ort.x; d.y = d.u.ort.y;
    }
    get haltAbstand() { return this.ampel ? HALT.ampel : HALT.schild; }
    zielArm(d) { return (d.arm + (d.wunsch < 0 ? 1 : d.wunsch > 0 ? 3 : 2)) % 4; }
    fahrweg(d) {
      const V = this.V, typName = FAHRZEUGE[d.typ], typ = V.TYP[typName];
      if (d.seite === 'raus') { const w = V.weg([RAUS[d.arm]], typName, d.r, LANG); this.zebraTor(w, d.arm, false, typ); return w; }
      const ziel = this.zielArm(d), w = V.weg([REIN[d.arm], RAUS[ziel]], typName, LANG - d.r, LANG), kreuz = w.tore[0];
      const spur = typ.rad ? SPUR.rad : SPUR.kfz, bei = (arm, laengs, quer) => { const p = this.ort(arm, laengs, quer); return V.naechste(w, p.x, p.y); };
      if (d.wunsch) { // Wer abbiegt, lässt Fußgänger über die Straße, in die er fährt (StVO § 9 Absatz 3)
        const tor = this.halt(kreuz.s - 0.1, bei(ziel, FURT + 8, -spur), () => !this.wartetFuss(ziel, 'furt')); // wartet schon vor der Kreuzung, damit sie frei bleibt
        tor.fuer = ziel; w.tore.push(tor);
      }
      this.zebraTor(w, d.arm, true, typ); this.zebraTor(w, ziel, false, typ);
      w.tore.sort((a, b) => a.s - b.s);
      return w;
    }
    halt(s, ende, offen) { return { art: 'halt', knoten: 'F', s, ende, get offen() { return offen(); } }; }
    zebraTor(w, arm, herein, typ) { // Zeichen 350: Fußgänger zuerst, und nie auf dem Überweg stehen bleiben (StVO § 26)
      const mitte = this.zebraAn(arm); if (!mitte) return;
      const V = this.V, q = (herein ? 1 : -1) * (typ.rad ? SPUR.rad : SPUR.kfz), s = l => { const p = this.ort(arm, l, q); return V.naechste(w, p.x, p.y); };
      const vor = mitte + ZEBRA_HALB + 5, nach = mitte - ZEBRA_HALB - 5, tor = this.halt(s(herein ? vor : nach), s(herein ? nach : vor),
        () => !this.wartetFuss(arm, 'zebra') && this.platzHinter(arm, herein, typ));
      tor.zebra = arm;
      if (w.laenge - tor.s < 20 || tor.s <= 0.5) return; // schon vorbei
      w.tore.push(tor); w.tore.sort((a, b) => a.s - b.s);
    }
    platzHinter(arm, herein, typ) {
      const [hx, hy] = HINAUS[arm], mitte = this.zebraAn(arm);
      return this.verkehr.alle.every(u => {
        const l = u.ort.x * hx + u.ort.y * hy, q = u.ort.x * hy - u.ort.y * hx, h = u.typ.laenge / 2;
        if (u.v > 20 || Math.abs(q) > RAND || (q > 0) !== herein) return true;
        if (herein) return l + h > mitte + ZEBRA_HALB + 5 && l > mitte || l < HALT.schild || mitte - ZEBRA_HALB - (l + h) > typ.laenge + 10;
        return l < mitte || l - h - (mitte + ZEBRA_HALB) > typ.laenge + 10;
      });
    }
    querfeldein(d, typName, typ) { // neben der Straße oder verkehrt herum: einfach geradeaus, wie schon immer
      const a = d.winkel * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), p = [];
      for (let s = 0; s <= 700; s += 10) p.push([d.wx + dx * s, d.wy + dy * s]);
      const w = Object.assign(this.V.mitLaenge(p), { tore: [], zeichen: [], stuecke: [], typ, v: new Float32Array(p.length).fill(typ.v * 0.8) });
      const u = this.verkehr.dazu(typName, w, 0); u.quer = true; return u;
    }
    umlenken(d) { // unterwegs hat sich ein Schild oder die Ampel geändert
      const u = d.u; if (!u || u.quer || d.art === 'fuss') return;
      const r = d.r; d.r = Math.max(r, this.haltAbstand + u.typ.laenge / 2 + 1);
      const neu = this.fahrweg(d); d.r = r;
      const s = this.V.naechste(neu, u.ort.x, u.ort.y), p = this.V.punktBei(neu, s), bremsweg = u.v * u.v / (2 * u.typ.b * 0.62) + 5;
      const kreuzDurch = [...u.durch].some(t => t.knoten === 'S'); u.durch = new Set();
      const haelt = s + u.typ.laenge / 2 + bremsweg; // weiter vorn kann er nicht mehr stehen bleiben
      for (const t of neu.tore) {
        const vorKreuzung = (t.knoten === 'S' || t.fuer !== undefined) && !kreuzDurch; // Wer noch nicht einfahren durfte, wartet, wo er steht, auch wenn die neue Haltlinie schon hinter ihm liegt
        if (vorKreuzung) t.s = Math.max(t.s, haelt + (t.knoten === 'S' ? 1 : 0.9)); else if (t.s < haelt || t.knoten === 'S') u.durch.add(t);
      }
      u.weg = neu; u.s = s; u.versatz = [u.ort.x - p.x, u.ort.y - p.y]; u.gestoppt = null;
    }

    // ---------- Losfahren
    los(d) {
      if (d.stand !== 'steht' || d.art !== 'fahrzeug' && d.art !== 'fuss') return;
      d.stand = 'faehrt';
      if (d.art === 'fahrzeug') { d.u.steht = false; d.u.amZiel = u => { this.verkehr.weg(u); d.u = null; d.stand = 'weg'; this.beiAenderung(); }; }
      this.beiAenderung();
    }
    alleLos() { for (const d of this.dinge) this.los(d); }
    zurueck() {
      for (const d of this.dinge) if (d.stand !== 'steht') { d.stand = 'steht'; d.x = d.wx; d.y = d.wy; this.einordnen(d); }
      this.beiAenderung();
    }

    // ---------- Fußgänger: gehen geradeaus, an der Fahrbahn warten sie, bis sie sicher hinüberkommen
    fussEinordnen(d) {
      let x = d.wx, y = d.wy; const ax = Math.abs(x), ay = Math.abs(y);
      if (!d.gedreht) d.winkel = ax < ay ? (x > 0 ? 270 : 90) : (y > 0 ? 0 : 180); // schaut zur nächsten Straße
      const senkrecht = d.winkel % 180 === 0, c = senkrecht ? x : y, arm = senkrecht ? (x > 0 ? 1 : 3) : (y > 0 ? 2 : 0);
      let neu = c; const zebra = this.zebraAn(arm);
      if (Math.abs(c) > RAND - 2 && Math.abs(c) < 52) neu = Math.sign(c) * FURT; // auf dem Gehweg und an der Kreuzung hinüber
      else if (zebra && Math.abs(Math.abs(c) - zebra) < 32) neu = Math.sign(c) * zebra;
      if (senkrecht) x = neu; else y = neu;
      let auf = senkrecht ? y : x; const vor = senkrecht ? (d.winkel === 0 ? -1 : 1) : (d.winkel === 90 ? 1 : -1); // Bewegungsrichtung auf der Achse
      if (Math.abs(auf) > RAND && Math.abs(auf) < FUSS_RAND && auf * vor < 0 && Math.abs(neu) > RAND) { auf = Math.sign(auf) * FUSS_RAND; if (senkrecht) y = auf; else x = auf; } // nicht direkt am Bordstein
      Object.assign(d, { x, y, x0: x, y0: y, s: 0, dx: senkrecht ? 0 : vor, dy: senkrecht ? vor : 0, geht: false, quert: false, tor: null });
      if (auf * vor < -RAND && Math.abs(neu) > RAND) { // die Fahrbahn liegt noch vor ihm
        const kreuz = Math.abs(Math.abs(neu) - FURT) < 7 ? 'furt' : zebra && Math.abs(Math.abs(neu) - zebra) <= ZEBRA_HALB ? 'zebra' : 'frei';
        d.tor = { arm, art: kreuz, r: Math.abs(neu), rand: Math.max(0, -auf * vor - FUSS_RAND), drueben: -auf * vor + RAND + 4 };
      }
    }
    // Will gerade jemand hier hinüber? Dann warten alle, die ihn lassen müssen
    wartetFuss(arm, art) { return this.dinge.some(d => d.art === 'fuss' && d.stand === 'faehrt' && d.tor && d.tor.arm === arm && d.tor.art === art && (d.quert ? d.s < d.tor.drueben : d.s > d.tor.rand - 14 && this.fussGruen(d.tor))); }
    fussGruen(t) { // Fußgänger gehen mit dem Verkehr, der neben ihnen Grün hat
      if (t.art !== 'furt' || !this.ampel) return true;
      const vk = this.verkehr; if (vk.farbe((t.arm + 1) % 2) !== 'gruen') return false;
      return this.ampel.auto ? vk.phaseZeit < AMPELZEIT[0] - 3.5 : vk.phase === this.ampel.ziel;
    }
    streifen(t) { // Fläche auf der Fahrbahn, auf der er hinübergeht
      const p = this.ort(t.arm, t.r, 0), [hx, hy] = HINAUS[t.arm]; return { ort: { x: p.x, y: p.y, dx: hy, dy: -hx }, typ: { laenge: 2 * RAND, breite: 9 } };
    }
    sicher(d) { // darf er jetzt auf die Fahrbahn?
      const t = d.tor, vk = this.verkehr, flaeche = this.streifen(t);
      if (!vk.regeln) return true;
      if (!this.fussGruen(t)) return false;
      return vk.alle.every(u => {
        const weit = vk.luftBis(u, flaeche);
        if (this.beruehrt(u, flaeche)) return false;
        if (u.steht || weit === Infinity) return true;
        if (u.v < 4) return !!u.warteAn || u.wartet > 1 || weit > 40;
        if (weit < u.v * u.v / (2 * u.typ.b * 0.62) + 6) return false; // kann nicht mehr anhalten
        const laesstIhn = u.weg.tore.some(x => (t.art === 'zebra' ? x.zebra : t.art === 'furt' ? x.fuer : -1) === t.arm && !u.durch.has(x));
        return laesstIhn || weit > u.typ.v * 2.9;
      });
    }
    beruehrt(u, f) {
      const o = u.ort, l = u.typ.laenge / 2, b = u.typ.breite / 2;
      for (let i = -l; i <= l; i += 3) for (const j of [-b, 0, b]) {
        const x = o.x + o.dx * i - o.dy * j - f.ort.x, y = o.y + o.dy * i + o.dx * j - f.ort.y;
        if (Math.abs(x * f.ort.dx + y * f.ort.dy) < f.typ.laenge / 2 + 2 && Math.abs(-x * f.ort.dy + y * f.ort.dx) < f.typ.breite / 2 + 2) return true;
      }
      return false;
    }
    fussSchritt(d, dt) {
      const t = d.tor; let v = FUSS_V;
      if (t && !d.quert && d.s + v * dt >= t.rand) { if (this.sicher(d)) d.quert = true; else v = 0; }
      d.s += v * dt; d.geht = v > 0; d.x = d.x0 + d.dx * d.s; d.y = d.y0 + d.dy * d.s;
      if (Math.max(Math.abs(d.x), Math.abs(d.y)) > LANG) { d.stand = 'weg'; this.beiAenderung(); }
    }
    hindernisse() { // Fußgänger auf der Fahrbahn: der Rest seines Weges hinüber bleibt frei
      const h = [];
      for (const d of this.dinge) if (d.art === 'fuss' && d.stand !== 'weg') {
        const t = d.tor;
        if (d.stand === 'faehrt' && t && d.quert && d.s < t.drueben) {
          const rest = t.drueben - d.s, m = rest / 2;
          h.push({ ort: { x: d.x + d.dx * m, y: d.y + d.dy * m, dx: d.dx, dy: d.dy }, typ: { laenge: rest + 8, breite: 9 } });
        } else if (Math.min(Math.abs(d.x), Math.abs(d.y)) < RAND && (!t || d.quert)) h.push({ ort: { x: d.x, y: d.y, dx: d.dx, dy: d.dy }, typ: { laenge: 10, breite: 10 } });
      }
      return h;
    }

    schritt(dt) {
      this.ampelSchritt(); this.verkehr.hindernisse = this.hindernisse(); this.verkehr.schritt(dt);
      if (!this.ampel) { this.verkehr.phase = 0; this.verkehr.phaseZeit = 0; }
      for (const d of this.dinge) if (d.stand === 'faehrt') { if (d.art === 'fuss') this.fussSchritt(d, dt); else if (d.u) { d.x = d.u.ort.x; d.y = d.u.ort.y; } }
    }
  }

  global.RadlPlatz = { Platz, ARME, HINAUS, REIN, RAUS, RAND, FURT, ZEBRA, ZEBRA_HALB, NEBEN, SPUR, HALT, FAHRZEUGE, VORFAHRT };
})(typeof window !== 'undefined' ? window : globalThis);
