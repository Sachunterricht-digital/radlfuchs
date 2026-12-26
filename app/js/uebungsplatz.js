/* Verkehrsübungsplatz im Freien Feld: ein Rundkurs mit Ampelkreuzung, Kreisverkehr, sechs Einmündungen, Radweg und Zebrastreifen.
   Rechnet nur, gezeichnet wird in freies-feld.js, das Bodenbild kommt aus werkzeuge/platz-uebungsplatz.py (dort dieselben Maße).
   Anders als auf den Straßen in platz.js endet hier kein Weg: Alle fahren weiter, bis jemand anhält oder zurückstellt.
   Mitte ist 0,0, 20 Einheiten sind etwa 3 Meter, oben ist Norden. */
(function (global) {
  'use strict';
  const { Platz, SZENEN, VORFAHRT, RAND, ZEBRA_HALB, NEBEN } = global.RadlPlatz;
  const LX = 275, LY = 165, ECK = 70, CX = -130, KX = 110;  // Rundkurs, Ampelkreuzung und Kreisverkehr
  const ZEBRA_X = 34, RAD_SPUR = 14.5, RADWEG = 30.5;       // Radweg: Abstand von der Straßenmitte
  const FUSS_V = 11, GEHWEG = 36, AMPELZEIT = [8, 3, 1.5, 1], HOECHSTENS = 14; // so viele Räder passen auf den Platz, ohne sich zuzustellen
  const klemme = (w, a, b) => Math.max(a, Math.min(b, w)), weich = t => { t = klemme(t, 0, 1); return t * t * (3 - 2 * t); }, wahl = (l, zufall) => l[Math.floor(zufall() * l.length) % l.length];

  // ---------- Straßen: Mittellinien als Punktlisten
  const linie = (x0, y0, x1, y1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 4)); return Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); };
  const bogen = (cx, cy, a0, a1) => Array.from({ length: 37 }, (_, i) => { const a = (a0 + (a1 - a0) * i / 36) * Math.PI / 180; return [cx + ECK * Math.cos(a), cy + ECK * Math.sin(a)]; });
  const kette = (...teile) => teile.reduce((p, t) => p.concat(p.length ? t.slice(1) : t), []);
  const KANTEN = {
    obenL: ['L1', 'T1', kette(linie(-LX, 0, -LX, ECK - LY), bogen(ECK - LX, ECK - LY, 180, 270), linie(ECK - LX, -LY, CX, -LY))],
    oben: ['T1', 'T2', linie(CX, -LY, KX, -LY)],
    obenR: ['T2', 'R1', kette(linie(KX, -LY, LX - ECK, -LY), bogen(LX - ECK, ECK - LY, 270, 360), linie(LX, ECK - LY, LX, 0))],
    untenR: ['R1', 'B2', kette(linie(LX, 0, LX, LY - ECK), bogen(LX - ECK, LY - ECK, 0, 90), linie(LX - ECK, LY, KX, LY))],
    unten: ['B1', 'B2', linie(CX, LY, KX, LY)],
    untenL: ['B1', 'L1', kette(linie(CX, LY, ECK - LX, LY), bogen(ECK - LX, LY - ECK, 90, 180), linie(-LX, LY - ECK, -LX, 0))],
    vN: ['C', 'T1', linie(CX, 0, CX, -LY)], vS: ['C', 'B1', linie(CX, 0, CX, LY)],
    hW: ['L1', 'C', linie(-LX, 0, CX, 0)], hM: ['C', 'K', linie(CX, 0, KX, 0)], hO: ['K', 'R1', linie(KX, 0, LX, 0)],
    kN: ['K', 'T2', linie(KX, 0, KX, -LY)], kS: ['K', 'B2', linie(KX, 0, KX, LY)]
  };
  // Einmündungen ohne feste Schilder. Zufahrt => [Mittelpunkt x, y, Kurs dx, dy], der Rundkurs läuft durch
  const EINMUENDUNG = {
    T1: { mitte: [CX, -LY], durch: ['obenL+', 'oben-'], seite: 'vN+' }, T2: { mitte: [KX, -LY], durch: ['oben+', 'obenR-'], seite: 'kN+' },
    L1: { mitte: [-LX, 0], durch: ['untenL+', 'obenL-'], seite: 'hW-' }, R1: { mitte: [LX, 0], durch: ['obenR+', 'untenR-'], seite: 'hO+' }
  };
  const KURS = { 'obenL+': [1, 0], 'oben-': [-1, 0], 'vN+': [0, -1], 'oben+': [1, 0], 'obenR-': [-1, 0], 'kN+': [0, -1], 'untenL+': [0, -1], 'obenL-': [0, 1], 'hW-': [-1, 0], 'obenR+': [0, 1], 'untenR-': [0, -1], 'hO+': [1, 0] };
  const ORT = {}; for (const k in EINMUENDUNG) for (const z of [...EINMUENDUNG[k].durch, EINMUENDUNG[k].seite]) ORT[z] = k;
  /* Hier geht es zu Fuß hinüber, immer abseits der Kreuzungen (StVO § 25 Absatz 3): achse ist die Gehrichtung, mitte die Straßenmitte,
     von und bis der erlaubte Bereich, minus und plus der Abstand der Wartenden, fahr die Fahrbahnränder, am Radweg weiter weg.
     Drüben geht es ein Stück auf dem Gehweg weiter und wieder zurück, entlang ist dafür die Richtung auf jeder Seite. */
  const STELLEN = [
    { achse: 'y', mitte: -LY, von: ZEBRA_X, bis: ZEBRA_X, minus: GEHWEG, plus: GEHWEG, fahr: [RAND, RAND], entlang: [-1, 1], zebra: true },
    { achse: 'y', mitte: LY, von: -45, bis: 5, minus: 49, plus: GEHWEG, fahr: [37, RAND], entlang: [-1, -1] },
    { achse: 'y', mitte: 0, von: -32, bis: 8, minus: GEHWEG, plus: GEHWEG, fahr: [RAND, RAND], entlang: [-1, -1] },
    ...[-LX, LX].flatMap(mitte => [{ achse: 'x', mitte, von: -92, bis: -76, minus: GEHWEG, plus: GEHWEG, fahr: [RAND, RAND], entlang: [1, 1] }, { achse: 'x', mitte, von: 76, bis: 92, minus: GEHWEG, plus: GEHWEG, fahr: [RAND, RAND], entlang: [-1, -1] }])
  ];
  const ENTLANG = 34; // so weit auf dem Gehweg weiter

  SZENEN.uebungsplatz = { arme: [0, 1, 2, 3], teile: ['fuchs', 'rad', 'fuss'], schilder: ['306', '301', '205', '206'], uebung: true };

  class Uebungsplatz extends Platz {
    constructor(opt = {}) { super(Object.assign({}, opt, { szene: 'uebungsplatz' })); }
    szeneSetzen() {
      this.sz = SZENEN.uebungsplatz; this.szene = 'uebungsplatz';
      const frei = (k, halt) => ({ art: 'schild', sonst: 39, halt, raeumen: 48, rang: kante => VORFAHRT[this.schildFuer(k, kante)] || 0, stopp: kante => this.schildFuer(k, kante) === '206' });
      const V = this.netzV = global.RadlVerkehr.bauen({
        KANTEN, ENDEN: [], NEBEN: [], NORDSUED: ['vN', 'vS'], SPUR: { rad: RAD_SPUR, kfz: 12 }, HECK: true, TYP: { rad: { v: 38, laenge: 28, breite: 14 } },
        KNOTEN: {
          C: { art: 'ampel', sonst: 39, vorlauf: 26, raeumen: 74 }, K: { art: 'kreis', sonst: 70 },
          T1: frei('T1'), T2: frei('T2', { oben: 29 }), L1: frei('L1'), R1: frei('R1'),
          // Untere Straße: Vorfahrt mit Zeichen 301, auch für den Radweg. Aus den Einmündungen Zeichen 205
          B1: { art: 'schild', haupt: ['unten', 'untenL'], halt: { vS: 45 }, sonst: 32 }, B2: { art: 'schild', haupt: ['unten', 'untenR'], halt: { kS: 29 }, sonst: 32 }
        },
        RUND: { x: KX, y: 0, rad: 50, kfz: 48, winkel: 24, ein: [6, 13, 20, 27, 34], sicht: 1.1 },
        RAND: (q, typ, id) => !typ.rad ? 0 : (RADWEG - RAD_SPUR) * (id === 'unten-' ? weich((44 - q.x) / 26) : id === 'untenL+' && q.y > 120 ? 1 - weich((-190 - q.x) / 24) : 0) // Zeichen 237: Der Radweg muss benutzt werden
      });
      for (const k in V.KNOTEN) V.KNOTEN[k].frei = (u, t) => this.raumAuf(t.nach, u); // stockt der Verkehr, fährt niemand in die Kreuzung ein (StVO § 11 Absatz 1)
      this.raus = {}; // welche Straßen hinter einer Zufahrt weitergehen: [Straße, -1 links, 0 geradeaus, 1 rechts]
      for (const id in V.RICHTUNG) { const k = V.RICHTUNG[id]; this.raus[id] = Object.keys(V.RICHTUNG).filter(n => V.RICHTUNG[n].von === k.nach && n !== k.gegen).map(n => [n, V.abbiegen(id, n)]); }
      this.plaetze = this.plaetzeSuchen(V);
      const regeln = this.verkehr ? this.regeln : true;
      this.dinge = []; this.verkehr = new V.Verkehr({ fuss: false, zufall: this.zufall, dauer: AMPELZEIT.slice() }); this.regeln = regeln;
      this.ampel = { auto: true, ziel: null }; // steht fest auf dem Platz und schaltet von selbst
      this.dinge.push(Object.assign({ nr: ++this.nummer, typ: 'ampel', art: 'ampel', arm: 0, stand: 'steht', fest: true, winkel: 0, wunsch: 0 }, this.ort(0, 47, NEBEN)));
      this.beiAenderung();
    }
    get V() { return this.netzV; }
    ort(arm, laengs, quer) { const p = super.ort(arm, laengs, quer); p.x += CX; return p; } // Arme der Ampelkreuzung
    darf(typ) { return this.sz.teile.concat(this.sz.schilder).includes(typ) && !(typ in global.RadlPlatz.FAHRZEUGE && this.dinge.filter(d => d.art === 'fahrzeug').length >= HOECHSTENS); }

    // ---------- Vorfahrtsschilder: je Einmündung eine Beschilderung
    schildVon(knoten) { const l = this.dinge.filter(d => d.art === 'schild' && d.knoten === knoten); return l.find(d => d.zieht) || l[l.length - 1]; }
    schildFuer(knoten, kante) { const d = this.schildVon(knoten); return d && (d.typen[kante + '+'] || d.typen[kante + '-']); }
    schildAn(zufahrt) { const d = this.schildVon(ORT[zufahrt]); return d && d.typen[zufahrt]; }
    verdeckt(d) { return d.art === 'schild' && this.schildVon(d.knoten) !== d; }
    armeVon(d) { const k = EINMUENDUNG[d.knoten]; return [...k.durch, k.seite]; }
    schildOrt(zufahrt) { const [mx, my] = EINMUENDUNG[ORT[zufahrt]].mitte, [dx, dy] = KURS[zufahrt], q = zufahrt === 'obenL-' ? 44 : NEBEN; return { x: mx - dx * 50 - dy * q, y: my - dy * 50 + dx * q }; }
    schildEinordnen(d) { // wie auf der Einmündung: Der Rundkurs ist die Vorfahrtstraße, die Seitenstraße wartet
      const haupt = t => VORFAHRT[t] > 0; let best = null, e = Infinity;
      for (const k in EINMUENDUNG) for (const z of haupt(d.typ) ? EINMUENDUNG[k].durch : [EINMUENDUNG[k].seite]) { const p = this.schildOrt(z), q = Math.hypot(p.x - d.wx, p.y - d.wy); if (q < e) { e = q; best = z; } }
      const k = EINMUENDUNG[d.knoten = ORT[best]], alt = Object.values(d.basis); d.arm = best;
      const oben = haupt(d.typ) ? d.typ : alt.find(t => t && haupt(t)) || '306', neben = haupt(d.typ) ? alt.find(t => t && !haupt(t)) || '205' : d.typ;
      d.typen = { [k.durch[0]]: oben, [k.durch[1]]: oben, [k.seite]: neben };
      Object.assign(d, this.schildOrt(best));
    }
    festmachen(d) { if (d.art === 'schild') this.dinge = this.dinge.filter(x => x === d || x.art !== 'schild' || x.knoten !== d.knoten); this.beiAenderung(); } // losgelassen: ersetzt, was hier stand

    // ---------- Aufstellen
    neu(typ, x, y, zieht) {
      if (!this.darf(typ)) return null;
      const art = typ in VORFAHRT ? 'schild' : typ === 'fuss' ? 'fuss' : 'fahrzeug';
      const d = { nr: ++this.nummer, typ, art, x, y, wx: x, wy: y, winkel: 0, gedreht: false, wunsch: 0, arm: -1, stand: 'steht', zieht: zieht ? [0, 0] : null };
      if (art === 'schild') { d.typen = {}; d.basis = {}; }
      this.dinge.push(d); this.bewegen(d, x, y);
      return d;
    }
    bewegen(d, x, y) { if (d.fest) return; d.wx = x; d.wy = y; this.einordnen(d); if (!d.zieht) this.festmachen(d); this.beiAenderung(); }
    weg(d) { if (d.fest) return; this.dinge = this.dinge.filter(x => x !== d); if (d.u) this.verkehr.weg(d.u); this.beiAenderung(); }
    leeren() { for (const d of this.dinge) if (d.u) this.verkehr.weg(d.u); this.dinge = this.dinge.filter(d => d.fest); this.beiAenderung(); }
    nachziehen() { /* Schilder ändern hier keine Haltlinien, die Vorfahrt fragt verkehr.js jedes Mal neu ab */ }
    drehen(d) { // auf die andere Straßenseite
      if (d.stand === 'faehrt') return;
      if (d.art === 'fuss') { const s = d.stelle, m = s.mitte - (d.seite || 1); if (s.achse === 'y') d.wy = m; else d.wx = m; d.gedreht = !d.gedreht; }
      else if (d.art === 'fahrzeug') { const k = this.V.RICHTUNG[d.kante], p = this.platzNah(d.x, d.y, k.gegen); d.wx = p.x; d.wy = p.y; d.wunsch = 0; }
      this.einordnen(d); this.beiAenderung();
    }

    // ---------- Räder
    plaetzeSuchen(V) { // alle Stellen auf der Fahrbahn, an denen ein Rad stehen darf: nie in einer Kreuzung, nie auf dem Zebrastreifen
      const l = [], h = V.TYP.rad.laenge / 2;
      for (const id in V.RICHTUNG) {
        const k = V.RICHTUNG[id], w = V.weg([id], 'rad', k.trimA, k.laenge - k.trimB), bis = k.laenge - k.trimB - (V.KNOTEN[k.nach].vorlauf || 0) - h - 2;
        for (let d = k.trimA + h + 1; d <= bis; d += 3) { const p = V.punktBei(w, (d - k.trimA) * w.laenge / (k.laenge - k.trimB - k.trimA)); if (k.kante === 'oben' && Math.abs(p.x - ZEBRA_X) < ZEBRA_HALB + 5 + h) continue; l.push({ id, d, x: p.x, y: p.y }); }
      }
      return l;
    }
    platzNah(x, y, id) { let best = null, e = Infinity; for (const p of this.plaetze) if (!id || p.id === id) { const q = (p.x - x) ** 2 + (p.y - y) ** 2; if (q < e) { e = q; best = p; } } return best; }
    fahrzeugEinordnen(d) {
      const p = this.platzNah(d.wx, d.wy), k = this.V.RICHTUNG[p.id], neueKante = d.kante !== p.id; if (d.u) this.verkehr.weg(d.u);
      d.kante = p.id; d.seite = 'rein'; const w = this.wuensche(d); if (!w.includes(d.wunsch)) d.wunsch = w.includes(0) ? 0 : 1;
      if (neueKante || !d.folge || d.wendeVon !== d.wunsch) { d.folge = [p.id, this.nach(p.id, d.wunsch)]; d.folge.push(this.zufaellig(d.folge[1])); d.wendeVon = d.wunsch; }
      const weg = this.wegBauen(d), typ = this.V.TYP.rad, s = this.V.naechste(weg, p.x, p.y); // Alle fahren gleich, auch der Fuchs
      d.u = this.verkehr.dazu('rad', weg, Math.max(s, typ.laenge / 2)); d.u.durch.clear(); d.u.v = 0; d.u.steht = true; d.x = d.u.ort.x; d.y = d.u.ort.y; d.arm = -1;
    }
    raumAuf(id, v) { // passt auf dieser Straße noch ein Rad in die Schlange vor der nächsten Kreuzung?
      const k = this.V.RICHTUNG[id], raum = Math.floor((k.laenge - k.trimA - k.trimB - (this.V.KNOTEN[k.nach].vorlauf || 0) + 18) / (this.V.TYP.rad.laenge + 18)); let n = 0;
      for (const u of this.verkehr.alle) { if (u === v || u.steht) continue; const t = u.weg.tore.find(t => t.nach); if (t.von === id ? !u.durch.has(t) || u.s - u.typ.laenge / 2 < t.s : t.nach === id && u.durch.has(t)) n++; }
      return n < Math.max(1, raum);
    }
    nach(id, wende) { return (this.raus[id].find(n => n[1] === wende) || this.raus[id][0])[0]; }
    zufaellig(id) { return wahl(this.raus[id], this.zufall)[0]; }
    wuensche(d) { return this.raus[d.folge && d.stand === 'faehrt' ? d.folge[0] : d.kante].map(n => n[1]).sort(); }
    knotenVor(d) { return this.V.RICHTUNG[d.folge[0]].nach; } // darauf fährt es gerade zu
    imKreis(d) { return d.art === 'fahrzeug' && !!d.folge && this.knotenVor(d) === 'K'; }
    kreuzTor(d) { const h = d.u.typ.laenge / 2; return d.u.weg.tore.find(t => t.nach && d.u.s - h < t.ende); }
    lenkbar(d) { if (d.stand === 'steht') return true; const t = d.u && d.u.weg.tore.find(t => t.nach); return !!t && !d.u.durch.has(t) && t.s - d.u.s - d.u.typ.laenge / 2 > 4; }
    wuenschen(d, wunsch) { // auch während der Fahrt, bis kurz vor der Kreuzung
      if (d.stand !== 'faehrt') { d.wunsch = wunsch; this.einordnen(d); this.beiAenderung(); return; }
      if (!this.lenkbar(d)) return;
      d.wunsch = wunsch; d.folge = [d.folge[0], this.nach(d.folge[0], wunsch)]; d.folge.push(this.zufaellig(d.folge[1]));
      this.umhaengen(d); this.beiAenderung();
    }
    wegBauen(d) {
      const V = this.V, w = V.weg(d.folge, 'rad', V.RICHTUNG[d.folge[0]].trimA);
      for (const st of w.stuecke) {
        const bei = l => st.s0 + (l - st.d0) * (st.s1 - st.s0) / (st.d1 - st.d0);
        if (st.kante === 'oben+' || st.kante === 'oben-') { // Zeichen 350: Fußgänger zuerst, und nie auf dem Überweg stehen bleiben (StVO § 26)
          const ost = st.kante === 'oben+', mitte = ost ? ZEBRA_X - CX : KX - ZEBRA_X;
          const tor = this.halt(bei(mitte - ZEBRA_HALB - 5), bei(mitte + ZEBRA_HALB + 5), () => !this.fussWill && this.platzDahinter(ost, d));
          tor.zebra = ost ? 1 : -1; w.tore.push(tor);
        }
        if (st.kante === 'untenL+') w.zeichen.push({ s0: bei(36), s1: bei(70), seite: -1 }); // Radwegende: Handzeichen vor dem Einfädeln
      }
      w.tore.sort((a, b) => a.s - b.s);
      return w;
    }
    platzDahinter(ost, d) { // passt noch ein Rad zwischen Zebrastreifen und Einmündung, auch wenn die davor warten müssen?
      let n = 0;
      for (const u of this.verkehr.alle) {
        if (u === d.u || u.steht) continue;
        const a = u.ort.x, spur = Math.abs(u.ort.y + LY - (ost ? RAD_SPUR : -RAD_SPUR)) < 11 && u.ort.dx * (ost ? 1 : -1) > 0.5; if (!spur) continue;
        const hinter = ost ? a > ZEBRA_X && a < KX - RAND : a < ZEBRA_X && a > CX + RAND, drauf = !hinter && [...u.durch].some(t => t.zebra === (ost ? 1 : -1) && u.s < t.ende);
        if (drauf || hinter && !u.weg.tore.some(t => t.nach && u.durch.has(t))) n++;
      }
      return n < (ost ? 1 : 2);
    }
    umhaengen(d) { // neuer Weg ab hier, ohne Sprung: Die alte erste oder zweite Straße ist die neue erste
      const u = d.u, alt = u.weg, neu = this.wegBauen(d), st = alt.stuecke.find(k => k.kante === d.folge[0]), s = klemme(u.s - st.s0, 0, neu.laenge), gleich = (a, b) => a.art === b.art && a.von === b.von && a.nach === b.nach && a.zebra === b.zebra && a.knoten === b.knoten;
      const merke = t => t && neu.tore.find(n => gleich(n, t)) || null, durch = new Set(neu.tore.filter(n => n.s < s + u.typ.laenge / 2 - 6 || [...u.durch].some(t => gleich(t, n) && Math.abs(t.s - st.s0 - n.s) < 12)));
      const p = this.V.punktBei(neu, s); u.versatz = [u.ort.x - p.x, u.ort.y - p.y];
      u.gestoppt = merke(u.gestoppt); u.warteAn = merke(u.warteAn); u.durch = durch; u.weg = neu; u.s = s;
    }
    weiter(d) { // hinter jeder Kreuzung kommt vorn eine neue Straße dazu
      const u = d.u, st = u.weg.stuecke[1]; if (u.s - u.typ.laenge / 2 < st.s0 + 6) return;
      d.folge = [...d.folge.slice(1), this.zufaellig(d.folge[2])]; d.wunsch = this.raus[d.folge[0]].find(n => n[0] === d.folge[1])[1];
      this.umhaengen(d); this.beiAenderung();
    }

    umleiten(d) { // steht zu lange vor derselben Kreuzung: anders abbiegen, sonst warten bei vollem Platz alle aufeinander
      const u = d.u, t = u.warteAn; if (u.wartet < 12 || !t || !t.nach) return;
      const links = t.art === 'ampel' && t.wende < 0 && u.wartet > 50; // kommt links nie durch die Lücke im Gegenverkehr
      if (this.raumAuf(t.nach, u) && !links) return;
      const l = this.raus[d.folge[0]].filter(n => n[0] !== t.nach && this.raumAuf(n[0], u)); if (!l.length) return;
      d.wunsch = wahl(l, this.zufall)[1]; d.folge = [d.folge[0], this.nach(d.folge[0], d.wunsch)]; d.folge.push(this.zufaellig(d.folge[1])); this.umhaengen(d); this.beiAenderung();
    }

    // ---------- Losfahren
    los(d) {
      if (d.stand !== 'steht' || d.art !== 'fahrzeug' && d.art !== 'fuss') return;
      d.anfangs = d.wunsch; d.stand = 'faehrt'; if (d.u) d.u.steht = false; this.beiAenderung();
    }
    zurueckstellen(d) { d.stand = 'steht'; d.wunsch = d.anfangs || 0; d.folge = null; d.x = d.wx; d.y = d.wy; this.einordnen(d); this.beiAenderung(); }
    zurueck() { for (const d of this.dinge) if (d.stand !== 'steht') this.zurueckstellen(d); }

    // ---------- Zu Fuß: hinüber, ein Stück auf dem Gehweg weiter, umdrehen und wieder zurück
    fussEinordnen(d) {
      let best = null, e = Infinity;
      for (const s of STELLEN) {
        const quer = s.achse === 'y' ? d.wy : d.wx, laengs = klemme(s.achse === 'y' ? d.wx : d.wy, s.von, s.bis), m = Math.abs(quer - s.mitte), q = Math.hypot(Math.max(0, m - RAND), (s.achse === 'y' ? d.wx : d.wy) - laengs);
        if (q < e) { e = q; best = [s, laengs, quer < s.mitte ? -1 : 1]; }
      }
      const [s, laengs, seite] = best; d.stelle = s; d.laengs = laengs; this.fussSeite(d, seite); d.phase = 'rand'; d.wartet = 0; d.s = 0; d.geht = false; this.fussOrt(d);
    }
    fussSeite(d, seite) {
      const s = d.stelle; d.seite = seite; d.dx = s.achse === 'x' ? -seite : 0; d.dy = s.achse === 'y' ? -seite : 0; d.winkel = s.achse === 'y' ? seite < 0 ? 180 : 0 : seite < 0 ? 90 : 270;
      d.tore = [{ rand: 0, drueben: s.minus + s.plus }];
    }
    entlang(d) { return d.stelle.entlang[d.seite < 0 ? 0 : 1]; }
    fussOrt(d) {
      const s = d.stelle, a = d.seite < 0 ? -s.minus : s.plus, quer = s.mitte + (d.phase === 'quert' ? a - d.seite * d.s : a), e = this.entlang(d), l = d.laengs + (d.phase === 'hin' ? e * d.s : d.phase === 'her' ? e * (ENTLANG - d.s) : 0);
      d.x = s.achse === 'y' ? l : quer; d.y = s.achse === 'y' ? quer : l;
    }
    get fussWill() { return this.dinge.some(d => d.art === 'fuss' && d.stand === 'faehrt' && d.stelle.zebra && (d.phase === 'rand' || d.phase === 'quert' || d.phase === 'her' && d.s > ENTLANG - 14)); }
    streifen(d) { // Fläche auf der Fahrbahn, auf der es hinübergeht
      const s = d.stelle, m = s.mitte + (s.fahr[1] - s.fahr[0]) / 2; return { ort: { x: s.achse === 'y' ? d.laengs : m, y: s.achse === 'y' ? m : d.laengs, dx: d.dx, dy: d.dy }, typ: { laenge: s.fahr[0] + s.fahr[1], breite: 9 } };
    }
    bisStreifen(u, f) { // wie weit vor der Spitze liegt der Streifen auf dem Weg dieses Rades? Kleiner als 0: es ist schon darauf
      const h = u.typ.laenge / 2, b = u.typ.breite / 2;
      for (let s = Math.max(0, u.s - h); s < Math.min(u.weg.laenge, u.s + 260); s += 3) { const q = this.V.punktBei(u.weg, s), x = q.x - f.ort.x, y = q.y - f.ort.y; if (Math.abs(x * f.ort.dx + y * f.ort.dy) < f.typ.laenge / 2 && Math.abs(-x * f.ort.dy + y * f.ort.dx) < f.typ.breite / 2 + b) return s - u.s - h; }
      return Infinity;
    }
    sicher(d) {
      const vk = this.verkehr, f = this.streifen(d), dauer = (d.stelle.minus + d.stelle.plus) / FUSS_V; if (!vk.regeln) return true;
      return vk.alle.every(u => {
        const weit = this.bisStreifen(u, f); if (weit === Infinity) return true; if (weit < 2) return false; if (u.steht) return true;
        const bremsweg = u.v * u.v / (2 * u.typ.b * 0.62) + 6;
        if (d.stelle.zebra) return u.weg.tore.some(t => t.zebra && !u.durch.has(t) && t.s - u.s - u.typ.laenge / 2 < weit) ? u.v < 4 || weit > bremsweg + 8 : weit > u.typ.v * dauer;
        return weit > u.typ.v * dauer || u.v < 4 && u.wartet > 0.5 && weit > 10 || d.wartet > 10 && weit > bremsweg + u.typ.v; // nach langem Warten genügt eine kleinere Lücke
      });
    }
    fussSchritt(d, dt) {
      const L = d.stelle.minus + d.stelle.plus; d.geht = true;
      if (d.phase === 'rand') { if (this.sicher(d)) { d.phase = 'quert'; d.s = 0; d.wartet = 0; } else { d.geht = false; d.wartet += dt; } }
      else {
        d.s += FUSS_V * dt;
        if (d.phase === 'quert' && d.s >= L) { this.fussSeite(d, -d.seite); d.phase = 'hin'; d.s = 0; }
        else if (d.phase === 'hin' && d.s >= ENTLANG) { d.phase = 'her'; d.s = 0; }
        else if (d.phase === 'her' && d.s >= ENTLANG) { d.phase = 'rand'; d.s = 0; this.fussSeite(d, d.seite); }
      }
      if (d.phase === 'hin' || d.phase === 'her') { const v = this.entlang(d) * (d.phase === 'hin' ? 1 : -1); d.winkel = d.stelle.achse === 'y' ? v > 0 ? 90 : 270 : v > 0 ? 180 : 0; }
      this.fussOrt(d);
    }
    hindernisse() { // Wer zu Fuß auf der Fahrbahn ist: Der Rest des Weges hinüber bleibt frei
      return this.dinge.filter(d => d.art === 'fuss' && d.stand === 'faehrt' && d.phase === 'quert').map(d => {
        const L = d.stelle.minus + d.stelle.plus, rest = Math.max(4, L - 12 - d.s), m = rest / 2 - 4; return { ort: { x: d.x + d.dx * m, y: d.y + d.dy * m, dx: d.dx, dy: d.dy }, typ: { laenge: rest + 8, breite: 9 } };
      });
    }
    schritt(dt) {
      this.ampelSchritt(); this.verkehr.hindernisse = this.hindernisse(); this.verkehr.schritt(dt);
      for (const d of this.dinge) if (d.stand === 'faehrt') { if (d.art === 'fuss') this.fussSchritt(d, dt); else { d.x = d.u.ort.x; d.y = d.u.ort.y; this.weiter(d); this.umleiten(d); } }
    }

    // Linien, die zu den aufgestellten Schildern gehören: [x0, y0, x1, y1, Breite, Muster]
    linien() {
      const l = [];
      for (const k in EINMUENDUNG) {
        const d = this.schildVon(k); if (!d) continue;
        const { mitte: [x, y], durch, seite } = EINMUENDUNG[k], [dx, dy] = KURS[durch[0]], [sx, sy] = KURS[seite], halt = d.typen[seite] === '206';
        l.push([x - dx * 28.5, y - dy * 28.5, x + dx * 28.5, y + dy * 28.5, 2, '13 9']); // die Vorfahrtstraße läuft an der Einmündung durch
        l.push([x - sx * 34, y - sy * 34, x - sx * 34 - sy * (RAND - 1), y - sy * 34 + sx * (RAND - 1), halt ? 4 : 3.2, halt ? '' : '3.6 1.8']); // Haltlinie, Zeichen 294, oder Wartelinie, Zeichen 341
      }
      return l;
    }
  }
  global.RadlUebungsplatz = { Uebungsplatz, EINMUENDUNG, STELLEN, ZEBRA_X, HOECHSTENS };
})(typeof window !== 'undefined' ? window : globalThis);
