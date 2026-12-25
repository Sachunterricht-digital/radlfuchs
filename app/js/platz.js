/* Freies Feld: vier Straßen, auf denen alles frei aufgestellt wird. Rechnet nur, gezeichnet wird in freies-feld.js.
   Die Verkehrsregeln kommen aus verkehr.js. Hier steht, was aufgestellt ist, welches Schild für welche Straße gilt
   und wie Fußgänger über die Straße kommen. Mitte ist 0,0, 20 Einheiten sind etwa 3 Meter, oben ist Norden. */
(function (global) {
  'use strict';
  const LANG = 520, RAND = 24, NEBEN = 46;     // Länge einer Straße, halbe Breite der Fahrbahn, Abstand der Schilder von der Straßenmitte
  const HALT = { ampel: 65, schild: 39 };      // so weit vor der Mitte wartet die Fahrzeugspitze. Die Ampel steht 2,7 m weiter vorn, so bleibt sie zu sehen
  const FURT = 31, ZEBRA = [102, 135], ZEBRA_HALB = 13, SPUR = { rad: 14.5, kfz: 12 }; // Übergang an der Kreuzung, zwischen diesen Stellen liegt der Zebrastreifen: dahinter passt noch ein Lkw
  const KREIS = { aussen: 88, halt: 91, zebra: 135, halb: 31, insel: 7 }; // Kreisverkehr: Durchmesser 26 m, Zebrastreifen 5 m abgesetzt, Fahrbahn dort 31 zu jeder Seite, in der Mitte eine Insel
  const ARME = ['nord', 'ost', 'sued', 'west'], HINAUS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const REIN = ['nord-', 'ost-', 'sued-', 'west+'], RAUS = ['nord+', 'ost+', 'sued+', 'west-'];
  const FAHRZEUGE = { fuchs: 'rad', rad: 'rad', auto: 'auto', transporter: 'transporter', lkw: 'lkw' };
  const VORFAHRT = { 205: -1, 206: -1, 301: 1, 306: 1 };
  const PARKT = { quer: 15, von: -120, bis: 60, halt: 80 }; // parkendes Auto am Fahrbahnrand: Abstand von der Mitte, wo es stehen darf, so weit davor wartet die Fahrzeugspitze
  const FUSS_V = 11; // zügiges Gehen, 6 km/h
  const AMPELZEIT = [8, 3, 1.5, 1], AMPELKURZ = [0.6, 0.8, 0.5, 0.6]; // Sekunden: Grün, Gelb, alle Rot, Rot mit Gelb. Kurz, solange niemand fährt
  const klemme = (w, a, b) => Math.max(a, Math.min(b, w)), weich = t => { t = klemme(t, 0, 1); return t * t * (3 - 2 * t); };
  // Was es auf welcher Straße gibt. Nur, was dort auch wirkt
  const FAHRER = ['fuchs', 'rad', 'auto', 'transporter', 'lkw', 'fuss'], SCHILDER = ['306', '301', '205', '206'];
  const SZENEN = {
    kreuzung: { arme: [0, 1, 2, 3], haupt: [0, 1, 2, 3], neben: [0, 1, 2, 3], teile: [...FAHRER, 'ampel', 'zebra'], schilder: SCHILDER },
    einmuendung: { arme: [1, 2, 3], haupt: [1, 3], neben: [2], teile: [...FAHRER, 'ampel', 'zebra'], schilder: SCHILDER },
    kreisverkehr: { arme: [0, 1, 2, 3], kreis: true, teile: FAHRER, schilder: [] },
    gerade: { arme: [1, 3], gerade: true, teile: [...FAHRER, 'zebra', 'parkt'], schilder: [] }
  };

  class Platz {
    constructor(opt = {}) {
      this.zufall = opt.zufall || Math.random; this.beiAenderung = () => {}; this.nummer = 0;
      this.szeneSetzen(opt.szene || 'kreuzung'); this.beiAenderung = opt.beiAenderung || (() => {});
    }
    szeneSetzen(name) {
      const sz = this.sz = SZENEN[name]; this.szene = name;
      const alle = {
        west: ['W', 'S', [[-LANG, 0], [0, 0]]], ost: ['S', 'O', [[0, 0], [LANG, 0]]],
        nord: ['S', 'N', [[0, 0], [0, -LANG]]], sued: ['S', 'U', [[0, 0], [0, LANG]]]
      };
      const KANTEN = sz.gerade ? { strasse: ['W', 'O', [[-LANG, 0], [LANG, 0]]] } : Object.fromEntries(sz.arme.map(a => [ARME[a], alle[ARME[a]]]));
      if (sz.gerade) { const p = []; for (let x = -LANG; x <= LANG; x += 4) p.push([x, 0]); KANTEN.strasse[2] = p; }
      const netz = (S, mehr) => global.RadlVerkehr.bauen(Object.assign({ KANTEN, KNOTEN: S ? { S } : {}, ENDEN: ['W', 'O', 'N', 'U'], NEBEN: [], NORDSUED: ['nord', 'sued'], SPUR, HECK: true, TYP: { lkw: { achse: 13 } } }, mehr));
      if (sz.kreis) this.netze = { schild: netz({ art: 'kreis', sonst: KREIS.halt }, {
        RUND: { x: 0, y: 0, rad: 69, kfz: 66, winkel: 22, ein: [6, 14, 22, 30, 38, 46], sicht: 1.4 },
        RAND: q => KREIS.insel * (1 - weich((Math.hypot(q.x, q.y) - 156) / 42)) }) }; // rechts an der Insel vorbei
      else if (sz.gerade) this.netze = { schild: netz(null, { RAND: (q, typ, id) => this.ausweichen(q.x, typ, id === 'strasse+' ? 1 : -1) }) };
      else this.netze = {
        ampel: netz({ art: 'ampel', sonst: HALT.schild, vorlauf: HALT.ampel - HALT.schild, raeumen: 74 }),
        schild: netz({ art: 'schild', sonst: HALT.schild, raeumen: 48, rang: k => this.rang(ARME.indexOf(k)), stopp: k => this.schildAn(ARME.indexOf(k)) === '206' })
      };
      const regeln = this.verkehr ? this.regeln : true;
      this.dinge = []; this.ampel = null; // { auto, ziel }: ziel ist der Schritt, bei dem die Ampel stehen bleibt
      this.verkehr = new this.V.Verkehr({ fuss: false, zufall: this.zufall }); this.regeln = regeln; this.beiAenderung();
    }
    get V() { return this.netze[this.ampel ? 'ampel' : 'schild']; }
    get regeln() { return this.verkehr.regeln; }
    set regeln(an) { this.verkehr.regeln = an; }
    get faehrt() { return this.dinge.some(d => d.stand === 'faehrt'); }
    finde(art) { return this.dinge.find(d => d.art === art); }

    // ---------- Schilder und Ampel
    schildAn(arm) { const d = this.finde('schild'); return d ? d.typen[arm] : undefined; }
    rang(arm) { return VORFAHRT[this.schildAn(arm)] || 0; }
    zebraAn(arm) { // Abstand der Mitte des Zebrastreifens von 0,0. Auf der geraden Straße zählt er nach rechts, links ist er negativ
      if (this.sz.kreis) return KREIS.zebra;
      const d = this.finde('zebra'); return d && d.arm === arm ? d.r : null;
    }
    // Nie ein Fußgängerüberweg nahe einer Ampel (VwV-StVO zu § 26, Randnummer 5). Vor dem Zebrastreifen ist die Mittellinie
    // durchgezogen (R-FGÜ 2001, Abschnitt 3.1), da kommt niemand an einem parkenden Auto vorbei
    stoert(typ) { return { ampel: 'zebra', zebra: this.sz.gerade ? 'parkt' : 'ampel', parkt: 'zebra' }[typ]; }
    darf(typ) { return this.sz.teile.concat(this.sz.schilder).includes(typ) && !this.finde(this.stoert(typ)) && !(typ === 'parkt' && this.faehrt); }
    farbe(arm) { return this.ampel ? this.verkehr.farbe(arm % 2) : null; }
    ampelStellen(arm, farbe) { // Die anderen Straßen richten sich danach: Nie haben beide Richtungen zugleich Grün
      if (!this.ampel) return;
      this.ampel.auto = false; this.ampel.ziel = ({ gruen: 0, gelb: 1, rot: 4 }[farbe] + (arm % 2) * 4) % 8;
    }
    ampelRot(d) { this.ampelStellen(d.arm, 'rot'); this.verkehr.phase = this.ampel.ziel; } // frisch aufgestellt: Rot dort, wo sie steht
    ampelAuto(an) { if (this.ampel) { this.ampel.auto = an; this.ampel.ziel = an ? null : this.verkehr.phase - this.verkehr.phase % 4; } }
    ampelSchritt() {
      const a = this.ampel, vk = this.verkehr; if (!a) return;
      const zeiten = this.faehrt ? AMPELZEIT : AMPELKURZ;
      vk.dauer = a.auto ? AMPELZEIT : [0.6, zeiten[1], zeiten[2], zeiten[3]];
      if (!a.auto && vk.phase === a.ziel) vk.phaseZeit = 0;
    }

    // ---------- Aufstellen
    neu(typ, x, y) {
      if (!this.darf(typ)) return null;
      const art = typ in VORFAHRT ? 'schild' : FAHRZEUGE[typ] ? 'fahrzeug' : typ; // sonst ampel, zebra, parkt oder fuss
      const da = art !== 'fahrzeug' && art !== 'fuss' && this.finde(art); // davon gibt es immer nur eines: eine Ampelanlage, eine Beschilderung, einen Zebrastreifen
      if (da) { if (art === 'schild') { da.typ = typ; da.basis = { ...da.typen }; } this.bewegen(da, x, y); return da; }
      const d = { nr: ++this.nummer, typ, art, x, y, wx: x, wy: y, winkel: 0, gedreht: false, wunsch: 0, arm: -1, stand: 'steht' };
      if (art === 'schild') { d.typen = {}; d.basis = {}; }
      this.dinge.push(d);
      if (art === 'ampel') { this.ampel = { auto: false, ziel: 0 }; this.umbauen(); this.verkehr.phase = 0; this.verkehr.phaseZeit = 0; }
      this.bewegen(d, x, y);
      if (art === 'ampel') this.ampelRot(d);
      return d;
    }
    weg(d) {
      this.dinge = this.dinge.filter(x => x !== d);
      if (d.u) this.verkehr.weg(d.u);
      if (d.art === 'ampel') { this.ampel = null; this.umbauen(); } else if (d.art !== 'fahrzeug' && d.art !== 'fuss') this.nachziehen();
      this.beiAenderung();
    }
    leeren() { this.dinge = []; this.ampel = null; this.umbauen(); this.beiAenderung(); }
    bewegen(d, x, y) {
      if (d.art === 'parkt' && this.faehrt) return;
      d.wx = x; d.wy = y; // wohin es gezogen wurde, auch wenn es am Straßenrand einrastet
      this.einordnen(d);
      if (d.art !== 'fahrzeug' && d.art !== 'fuss') this.nachziehen();
      this.beiAenderung();
    }
    drehen(d) { // Fahrzeuge fahren immer rechts: Umgedreht stehen sie auf der anderen Seite. Ebenso Fußgänger, die nur eine Straße vor sich haben
      if (d.stand === 'faehrt' || d.art !== 'fahrzeug' && d.art !== 'fuss') return;
      if (d.art === 'fuss' && !this.sz.kreis && !this.sz.gerade) { d.winkel = (d.winkel + 90) % 360; d.gedreht = true; }
      else { const { arm, laengs, quer } = this.strasseBei(d.x, d.y), p = this.ort(arm, laengs, -quer); d.wx = p.x; d.wy = p.y; }
      this.einordnen(d); this.beiAenderung();
    }
    wuensche(d) { return d.seite !== 'rein' ? [] : [-1, 0, 1].filter(w => this.sz.arme.includes(this.zielArm(d, w))); } // links, geradeaus, rechts: soweit es dort eine Straße gibt
    wuenschen(d, wunsch) { if (d.stand === 'faehrt') return; d.wunsch = wunsch; this.einordnen(d); this.beiAenderung(); }
    einordnen(d) { this[d.art + 'Einordnen'](d); }
    ort(arm, laengs, quer) { const [hx, hy] = HINAUS[arm]; return { x: hx * laengs + hy * quer, y: hy * laengs - hx * quer }; }
    // Straße, die einem Punkt am nächsten liegt: laengs = Abstand von der Mitte, quer = nach rechts aus Sicht der Ankommenden
    strasseBei(x, y) {
      let best = null;
      for (const arm of this.sz.arme) {
        const [hx, hy] = HINAUS[arm], laengs = x * hx + y * hy, quer = x * hy - y * hx, ab = this.sz.kreis ? KREIS.aussen : this.sz.gerade ? 0 : RAND;
        const weit = Math.hypot(Math.max(0, ab - laengs), Math.max(0, Math.abs(quer) - RAND)) - laengs / 1000;
        if (!best || weit < best.weit) best = { arm, laengs, quer, weit };
      }
      return best;
    }
    armSuchen(x, y, arme = this.sz.arme) { // welcher Platz rechts vor der Kreuzung ist am nächsten?
      let best = 0, e = Infinity;
      for (const i of arme) { const p = this.ort(i, klemme(x * HINAUS[i][0] + y * HINAUS[i][1], 47, 160), NEBEN), q = Math.hypot(p.x - x, p.y - y); if (q < e) { e = q; best = i; } }
      return best;
    }
    ampelEinordnen(d) { d.arm = this.armSuchen(d.wx, d.wy); Object.assign(d, this.ort(d.arm, 47, NEBEN)); }
    /* Vorfahrtsschilder gehören zusammen: Zeichen 301 und 306 verlangen auf der kreuzenden Straße Zeichen 205 oder 206 und umgekehrt
       (VwV-StVO zu den Zeichen 205, 206, 301 und 306). Deshalb bekommen die anderen Straßen das passende Schild gleich dazu. */
    schildEinordnen(d) {
      const haupt = t => VORFAHRT[t] > 0, neben = t => VORFAHRT[t] < 0, arm = d.arm = this.armSuchen(d.wx, d.wy, this.sz[haupt(d.typ) ? 'haupt' : 'neben']); d.typen = {};
      for (const a of this.sz.arme) {
        const alt = d.basis[a], selbe = a % 2 === arm % 2;
        d.typen[a] = selbe === haupt(d.typ) ? selbe ? d.typ : haupt(alt) ? alt : '306' : a === arm ? d.typ : neben(alt) ? alt : '205';
      }
      if (!haupt(d.typ)) { const h = this.sz.arme.filter(a => a % 2 !== arm % 2); for (const a of h) d.typen[a] = d.typen[h[0]]; } // beide Richtungen einer Straße tragen dasselbe Zeichen
      Object.assign(d, this.schildOrt(arm));
    }
    schildOrt(arm) { return this.ort(arm, this.ampel ? 72 : 50, NEBEN); }
    zebraEinordnen(d) { // gleitet auf der nächsten Straße entlang, auf beiden Seiten steht Zeichen 350
      const { arm, laengs } = this.strasseBei(d.wx, d.wy);
      if (this.sz.gerade) { d.arm = 1; d.r = klemme(d.wx, -150, 60); } else { d.arm = arm; d.r = klemme(laengs, ...ZEBRA); }
      Object.assign(d, this.ort(d.arm, d.r, 0));
      d.schilder = [this.ort(d.arm, d.r + ZEBRA_HALB + 5, NEBEN), this.ort(d.arm, d.r - ZEBRA_HALB - 5, -NEBEN)]; // in jeder Richtung rechts und vor dem Überweg
    }
    nachziehen() { // Schilder und Ampel wirken auf alle, die schon dastehen
      for (const d of this.dinge) if (d.art === 'schild') Object.assign(d, this.schildOrt(d.arm));
      for (const d of this.dinge) if (d.art === 'fahrzeug' || d.art === 'fuss') { if (d.stand === 'steht') this.einordnen(d); else if (d.stand === 'faehrt') this.umlenken(d); }
    }
    umbauen() { // Ampel kommt oder geht: andere Haltlinien, also neue Wege
      const alt = this.verkehr; this.verkehr = new this.V.Verkehr({ fuss: false, zufall: this.zufall }); this.verkehr.regeln = alt.regeln;
      for (const d of this.dinge) if (d.u) this.verkehr.alle.push(d.u);
      this.nachziehen();
    }

    // ---------- Parkendes Auto auf der geraden Straße
    parktEinordnen(d) { d.dir = d.wy >= 0 ? 1 : -1; d.x = klemme(d.wx, PARKT.von, PARKT.bis); d.y = d.dir * PARKT.quer; d.winkel = d.dir > 0 ? 90 : 270; }
    ausweichen(x, typ, dir) { // so weit rückt die Spur nach links, etwa 1 Meter Abstand zum parkenden Auto
      const p = this.finde('parkt'); if (!p || p.dir !== dir) return 0;
      const a = (x - p.x) * dir, da = weich((a + 84) / 48) * (1 - weich((a - 40) / 48));
      return da * (PARKT.quer - 8 - 6.5 - typ.breite / 2 - (typ.rad ? SPUR.rad : SPUR.kfz));
    }
    parktTor(d, w, typ) { // Wer an einem Hindernis links vorbeiwill, lässt den Gegenverkehr durch und kündigt das Ausscheren und Einordnen an (StVO § 6)
      const p = this.finde('parkt'); if (!p || p.dir !== d.dir) return;
      const y = d.dir * (typ.rad ? SPUR.rad : SPUR.kfz), s = a => this.V.naechste(w, p.x + a * d.dir, y), tor = this.halt(s(-PARKT.halt), s(70), () => this.gegenFrei(d, p, typ));
      if (tor.s < 2) return; // schon vorbei
      w.tore.push(tor); w.zeichen.push({ s0: tor.s - typ.laenge / 2 - 40, s1: tor.s + 12, seite: -1 }, { s0: s(8), s1: s(66), seite: 1 });
    }
    gegenFrei(d, p, typ) {
      const dauer = 160 / (typ.v * 0.6) + 1.2;
      return this.verkehr.alle.every(u => {
        if (u === d.u || u.ort.dx * d.dir > 0) return true;
        const a = (u.ort.x - p.x) * d.dir; if (a < -110 - u.typ.laenge / 2) return true;
        return u.steht ? a > 118 : a - 80 > u.typ.v * dauer;
      });
    }

    // ---------- Fahrzeuge
    fahrzeugEinordnen(d) { // stehen immer auf ihrer Fahrspur, richtig herum
      const typName = FAHRZEUGE[d.typ], typ = this.V.TYP[typName], h = typ.laenge / 2, vor = ZEBRA_HALB + 8 + h, nach = ZEBRA_HALB + 2 + h;
      if (d.u) this.verkehr.weg(d.u);
      if (this.sz.gerade) {
        d.dir = d.wy >= 0 ? 1 : -1; d.arm = d.dir > 0 ? 3 : 1; d.seite = 'strasse'; d.wunsch = 0;
        let x = klemme(d.wx, 60 - LANG, LANG - 60) * d.dir; const z = this.finde('zebra'), p = this.finde('parkt');
        const frei = (a, b) => { if (x > a && x < b) x = x - a < b - x ? a : b; };
        if (z) frei(z.r * d.dir - vor, z.r * d.dir + nach); if (p && p.dir === d.dir) frei(p.x * d.dir - PARKT.halt - h - 4, p.x * d.dir + 48 + h);
        d.r = x + LANG;
      } else {
        const { arm, laengs, quer } = this.strasseBei(d.wx, d.wy), z = this.zebraAn(arm), rein = quer >= 0 || this.sz.kreis && Math.hypot(d.wx, d.wy) < KREIS.aussen + 14;
        d.arm = arm; d.seite = rein ? 'rein' : 'raus';
        const min = rein ? this.haltAbstand + h + 1 : this.sz.kreis ? z + nach : RAND + 12 + h; let r = klemme(laengs, min, LANG - 60);
        if (z !== null) { const innen = z - (rein ? nach : vor), aussen = z + (rein ? vor : nach); if (r > innen && r < aussen) r = innen >= min && r - innen < aussen - r ? innen : aussen; } // nie auf dem Zebrastreifen
        d.r = r; const w = this.wuensche(d); if (!w.includes(d.wunsch)) d.wunsch = w.includes(0) || !w.length ? 0 : 1;
      }
      d.u = this.verkehr.dazu(typName, this.fahrweg(d), 0);
      d.u.v = 0; d.u.steht = true; d.x = d.u.ort.x; d.y = d.u.ort.y;
    }
    get haltAbstand() { return this.sz.kreis ? KREIS.halt : this.ampel ? HALT.ampel : HALT.schild; }
    zielArm(d, wunsch = d.wunsch) { return (d.arm + (wunsch < 0 ? 1 : wunsch > 0 ? 3 : 2)) % 4; }
    fahrweg(d) {
      const V = this.V, typName = FAHRZEUGE[d.typ], typ = V.TYP[typName]; let w;
      if (d.seite === 'strasse') { w = V.weg([d.dir > 0 ? 'strasse+' : 'strasse-'], typName, d.r, 2 * LANG); this.zebraTor(w, 1, d.dir < 0, typ); this.parktTor(d, w, typ); return w; }
      if (d.seite === 'raus') { w = V.weg([RAUS[d.arm]], typName, d.r, LANG); this.zebraTor(w, d.arm, false, typ); return w; }
      const ziel = this.zielArm(d); w = V.weg([REIN[d.arm], RAUS[ziel]], typName, LANG - d.r, LANG); const kreuz = w.tore[0];
      const spur = typ.rad ? SPUR.rad : SPUR.kfz, bei = (arm, laengs, quer) => { const p = this.ort(arm, laengs, quer); return V.naechste(w, p.x, p.y); };
      if (d.wunsch && !this.sz.kreis) { // Wer abbiegt, lässt Fußgänger über die Straße, in die er fährt (StVO § 9 Absatz 3)
        const tor = this.halt(kreuz.s - 0.1, bei(ziel, FURT + 8, -spur), () => !this.wartetFuss(ziel, 'furt')); // wartet schon vor der Kreuzung, damit sie frei bleibt
        tor.fuer = ziel; w.tore.push(tor);
      }
      const lang = this.sz.kreis && KREIS.halt + typ.laenge + 2 > KREIS.zebra - ZEBRA_HALB; // passt nicht zwischen Zebrastreifen und Kreis: wartet davor, bis der Kreis leer ist, und fährt dann durch
      const tor = this.zebraTor(w, d.arm, true, typ, lang && (() => this.kreisLeer(d.u))); if (lang && tor) tor.bis = kreuz;
      this.zebraTor(w, ziel, false, typ);
      w.tore.sort((a, b) => a.s - b.s);
      return w;
    }
    halt(s, ende, offen) { return { art: 'halt', knoten: 'F', s, ende, get offen() { return offen(); } }; }
    zebraTor(w, arm, herein, typ, passt) { // Zeichen 350: Fußgänger zuerst, und nie auf dem Überweg stehen bleiben (StVO § 26)
      const mitte = this.zebraAn(arm); if (mitte === null) return;
      const V = this.V, q = (herein ? 1 : -1) * ((typ.rad ? SPUR.rad : SPUR.kfz) + (this.sz.kreis ? KREIS.insel : 0)), s = l => { const p = this.ort(arm, l, q); return V.naechste(w, p.x, p.y); };
      const vor = mitte + ZEBRA_HALB + 5, nach = mitte - ZEBRA_HALB - 5, tor = this.halt(s(herein ? vor : nach), s(herein ? nach : vor),
        () => !this.wartetFuss(arm, 'zebra', herein) && this.platzHinter(arm, herein, typ) && (!passt || passt()));
      tor.zebra = arm; tor.herein = herein;
      if (w.laenge - tor.s < 20 || tor.s <= 0.5) return; // schon vorbei
      w.tore.push(tor); w.tore.sort((a, b) => a.s - b.s); return tor;
    }
    kreisLeer(v) { return this.verkehr.alle.every(u => u === v || u.steht || u.weg.tore.every(t => t.art !== 'kreis' || !u.durch.has(t) || u.s - u.typ.laenge / 2 > t.ende)); }
    platzHinter(arm, herein, typ) { // passt noch einer hinter den Zebrastreifen, auch wenn die vor ihm gleich anhalten müssen?
      const [hx, hy] = HINAUS[arm], mitte = this.zebraAn(arm), knoten = !this.sz.gerade; let raum = mitte - ZEBRA_HALB - this.haltAbstand - typ.laenge - 2;
      return this.verkehr.alle.every(u => {
        const l = u.ort.x * hx + u.ort.y * hy, q = u.ort.x * hy - u.ort.y * hx, h = u.typ.laenge / 2;
        if (Math.abs(q) > KREIS.halb || (q > 0) !== herein) return true;
        if (herein === l > mitte && ![...u.durch].some(t => t.zebra === arm && t.herein === herein)) return true; // kommt selbst erst noch
        if (herein && knoten) {
          if (l < (this.sz.kreis ? KREIS.aussen : HALT.schild)) return true; // schon in der Kreuzung
          raum -= u.typ.laenge + 19; // muss vielleicht gleich vor der Kreuzung anhalten
          return raum >= 0 && (u.v > 20 || mitte - ZEBRA_HALB - (l + h) > typ.laenge + 10);
        }
        if (!this.sz.gerade && u.v > u.typ.v * 0.6) return true;
        return herein ? mitte - ZEBRA_HALB - (l + h) > typ.laenge + 10 : l - h - (mitte + ZEBRA_HALB) > typ.laenge + 10;
      });
    }
    umlenken(d) { // unterwegs hat sich ein Schild oder die Ampel geändert
      const u = d.u; if (!u || d.art === 'fuss') return;
      const r = d.r; if (d.seite === 'rein') d.r = Math.max(r, this.haltAbstand + u.typ.laenge / 2 + 1);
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

    // ---------- Fußgänger: gehen geradeaus hinüber, an der Fahrbahn warten sie, bis sie sicher hinüberkommen
    fussEinordnen(d) {
      const { kreis, gerade, arme } = this.sz;
      if (!d.gedreht) { const b = this.strasseBei(d.wx, d.wy); d.winkel = b.arm % 2 ? (d.wy > 0 ? 0 : 180) : (d.wx > 0 ? 270 : 90); } // schaut zur nächsten Straße
      const senkrecht = d.winkel % 180 === 0, vor = d.winkel === 180 || d.winkel === 90 ? 1 : -1; // Bewegungsrichtung auf der Achse
      let c = senkrecht ? d.wx : d.wy, auf = senkrecht ? d.wy : d.wx; const arm = gerade ? 1 : senkrecht ? (c >= 0 ? 1 : 3) : (c >= 0 ? 2 : 0), vz = gerade || c >= 0 ? 1 : -1; let r = c * vz;
      const zebra = this.zebraAn(arm), p = this.finde('parkt'); let art = 'frei';
      if (kreis ? r < 205 : zebra !== null && Math.abs(r - zebra) < (gerade ? 100 : 60) && (gerade || r > 68)) { r = zebra; art = 'zebra'; }
      else if (!gerade && r < (this.ampel ? 90 : 68)) { r = FURT; art = 'furt'; } // auf dem Gehweg und an der Kreuzung hinüber
      else if (p) { const a = p.x - (p.dir > 0 ? 135 : 95), b = p.x + (p.dir > 0 ? 95 : 135); if (r > a && r < b) r = r - a < b - r ? a : b; } // nicht dort, wo das parkende Auto die Sicht nimmt
      const strasse = arme.includes(arm), insel = kreis && art === 'zebra', halb = insel ? KREIS.halb : RAND, rand = halb + (art === 'furt' ? 14 : 12); c = r * vz;
      if (strasse && Math.abs(auf) < rand) auf = -vor * rand; // steht mit etwas Abstand am Gehweg, nie auf der Fahrbahn
      Object.assign(d, { x: senkrecht ? c : auf, y: senkrecht ? auf : c, s: 0, dx: senkrecht ? 0 : vor, dy: senkrecht ? vor : 0, geht: false, quert: false, tore: [], knick: Infinity });
      d.x0 = d.x; d.y0 = d.y;
      if (!strasse || auf * vor > 0) return;
      const weit = -auf * vor; // bis zur Straßenmitte
      if (insel) { // über die Insel geht es in zwei Abschnitten
        const seite = Math.sign(d.x * HINAUS[arm][1] - d.y * HINAUS[arm][0]);
        d.tore = [{ arm, art, r, halb: seite, rand: weit - rand, drueben: weit - KREIS.insel + 4 }, { arm, art, r, halb: -seite, rand: weit, drueben: weit + halb + 4 }];
      } else d.tore = [{ arm, art, r, rand: weit - rand, drueben: weit + halb + 4 }];
      if (art !== 'furt') { d.knick = weit + halb + 7; const h = HINAUS[arm], g = gerade && r < 0 ? -1 : 1; d.aussen = [h[0] * g, h[1] * g]; } // drüben auf dem Gehweg weiter
    }
    get fussgaenger() { return this.dinge.filter(d => d.art === 'fuss' && d.stand === 'faehrt' && d.tore.length); }
    // Will gerade jemand hier hinüber? Dann warten alle, die ihn lassen müssen
    wartetFuss(arm, art, herein) {
      return this.fussgaenger.some(d => d.tore.some((t, i) => t.arm === arm && t.art === art && (t.halb === undefined || t.halb > 0 === herein) && (d.quert && !i ? d.s < t.drueben : d.s > t.rand - 14 && this.fussGruen(t))));
    }
    fussGruen(t) { // Fußgänger gehen mit dem Verkehr, der neben ihnen Grün hat
      if (t.art !== 'furt' || !this.ampel) return true;
      const vk = this.verkehr; if (vk.farbe((t.arm + 1) % 2) !== 'gruen') return false;
      return this.ampel.auto ? vk.phaseZeit < AMPELZEIT[0] - 3.5 : vk.phase === this.ampel.ziel;
    }
    streifen(t) { // Fläche auf der Fahrbahn, auf der er hinübergeht
      const p = this.ort(t.arm, t.r, t.halb ? t.halb * (KREIS.halb + KREIS.insel) / 2 : 0), [hx, hy] = HINAUS[t.arm]; return { ort: { x: p.x, y: p.y, dx: hy, dy: -hx }, typ: { laenge: t.halb ? KREIS.halb - KREIS.insel : 2 * RAND, breite: 9 } };
    }
    sicher(d) { // darf er jetzt auf die Fahrbahn?
      const t = d.tore[0], vk = this.verkehr, flaeche = this.streifen(t);
      if (!vk.regeln) return true;
      if (!this.fussGruen(t)) return false;
      const dauer = flaeche.typ.laenge / FUSS_V;
      return vk.alle.every(u => {
        const weit = vk.luftBis(u, flaeche);
        if (this.beruehrt(u, flaeche)) return false;
        if (u.steht || weit === Infinity && u.typ.v * dauer < 110) return true;
        const laesstIhn = u.weg.tore.some(x => (t.art === 'zebra' ? x.zebra === t.arm && (!t.halb || x.herein === t.halb > 0) : t.art === 'furt' && x.fuer === t.arm) && !u.durch.has(x));
        if (u.v < 4) return !!u.warteAn || u.wartet > 1 || weit > 40;
        if (weit === Infinity) return laesstIhn || t.art === 'zebra' || !!this.ampel || !this.kommt(u, t, u.typ.v * dauer);
        if (weit < u.v * u.v / (2 * u.typ.b * 0.62) + 6) return false; // kann nicht mehr anhalten
        return laesstIhn || weit > u.typ.v * 2.9;
      });
    }
    kommt(u, t, strecke) { // auf freier Strecke: Ist er schneller da, als der Fußgänger drüben ist?
      const p = this.ort(t.arm, t.r, 0), s = this.V.naechste(u.weg, p.x, p.y), q = this.V.punktBei(u.weg, s);
      return Math.hypot(q.x - p.x, q.y - p.y) < RAND && s > u.s && s - u.s < strecke;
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
      if (d.quert && d.s >= d.tore[0].drueben) { d.tore.shift(); d.quert = false; }
      const t = d.tore[0]; let v = FUSS_V;
      if (t && !d.quert && d.s + v * dt >= t.rand) { if (this.sicher(d)) d.quert = true; else v = 0; }
      d.s += v * dt; d.geht = v > 0; const g = Math.min(d.s, d.knick), a = d.s - g; d.x = d.x0 + d.dx * g; d.y = d.y0 + d.dy * g;
      if (a > 0) { d.x += d.aussen[0] * a; d.y += d.aussen[1] * a; d.winkel = Math.atan2(d.aussen[0], -d.aussen[1]) * 180 / Math.PI; }
      if (Math.max(Math.abs(d.x), Math.abs(d.y)) > LANG) { d.stand = 'weg'; this.beiAenderung(); }
    }
    hindernisse() {
      const h = [];
      for (const d of this.fussgaenger) if (d.quert && d.s < d.tore[0].drueben) { // Fußgänger auf der Fahrbahn: der Rest seines Weges hinüber bleibt frei
        const rest = d.tore[0].drueben - d.s, m = rest / 2;
        h.push({ ort: { x: d.x + d.dx * m, y: d.y + d.dy * m, dx: d.dx, dy: d.dy }, typ: { laenge: rest + 8, breite: 9 } });
      }
      const p = this.finde('parkt'); // Wer gerade am parkenden Auto vorbeifährt, ist für den Gegenverkehr im Weg
      if (p) for (const u of this.verkehr.alle) { const a = (u.ort.x - p.x) * p.dir; if (!u.steht && u.ort.dx * p.dir > 0 && a > -80 && a < 88) h.push({ ort: u.ort, typ: u.typ, nur: v => v.ort.dx * p.dir < 0 }); }
      return h;
    }

    schritt(dt) {
      this.ampelSchritt(); this.verkehr.hindernisse = this.hindernisse(); this.verkehr.schritt(dt);
      if (this.sz.kreis) for (const u of this.verkehr.alle) for (const t of u.weg.tore) if (t.bis && u.durch.has(t) && !u.durch.has(t.bis)) { if (this.kreisLeer(u)) u.durch.add(t.bis); else if (u.s + u.typ.laenge / 2 < t.s) u.durch.delete(t); }
      if (!this.ampel) { this.verkehr.phase = 0; this.verkehr.phaseZeit = 0; }
      for (const d of this.dinge) if (d.stand === 'faehrt') { if (d.art === 'fuss') this.fussSchritt(d, dt); else if (d.u) { d.x = d.u.ort.x; d.y = d.u.ort.y; } }
    }
  }

  global.RadlPlatz = { Platz, SZENEN, ARME, HINAUS, RAND, FURT, ZEBRA, ZEBRA_HALB, NEBEN, SPUR, HALT, KREIS, FAHRZEUGE, VORFAHRT };
})(typeof window !== 'undefined' ? window : globalThis);
