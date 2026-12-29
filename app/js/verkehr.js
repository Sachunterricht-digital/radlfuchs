/* Verkehr auf dem Stadtplan: Straßennetz, Wege und Regeln. Zeichnet nichts,
   das macht karte.js. Maße in Karteneinheiten, 20 Einheiten sind etwa 3 Meter.
   Alle Verkehrsteilnehmer und der Fuchs folgen denselben Regeln:
   rechts vor links, Schilder, Ampel, Kreisverkehr, Zebrastreifen, Engstelle. */
(function (global) {
  'use strict';

  /* bauen(netz) liefert die Regeln für ein Straßennetz. Ohne Angabe ist es der Stadtplan,
     andere Szenen geben KANTEN, KNOTEN, ENDEN, NEBEN, NORDSUED, SPUR und TYP mit (siehe kreuzung.js).
     Stellt jemand die Schilder selbst auf (siehe platz.js), haben die Knoten der Art 'schild' statt haupt
     rang(kante): 1 Vorfahrt, 0 kein Schild, -1 Vorfahrt gewähren oder Halt, und stopp(kante): true beim Stoppschild.
     Jeder Knoten kann dazu frei(fahrzeug, tor) mitgeben: false heißt, noch nicht einfahren. */
  function bauen(netz = {}) {

  // ---------- Punktlisten
  const GRAD = Math.PI / 180;
  function linie(x0, y0, x1, y1) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 4)), p = [];
    for (let i = 0; i <= n; i++) p.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    return p;
  }
  function bogen(cx, cy, r, a0, a1) {
    const n = Math.max(2, Math.round(Math.abs(a1 - a0) * GRAD * r / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = (a0 + (a1 - a0) * i / n) * GRAD;
      p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return p;
  }
  function kubik(a, b, c, d) {
    const n = Math.max(4, Math.round(Math.hypot(d[0] - a[0], d[1] - a[1]) / 2.5)), p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, q0 = u * u * u, q1 = 3 * u * u * t, q2 = 3 * u * t * t, q3 = t * t * t;
      p.push([q0 * a[0] + q1 * b[0] + q2 * c[0] + q3 * d[0], q0 * a[1] + q1 * b[1] + q2 * c[1] + q3 * d[1]]);
    }
    return p;
  }
  function kette(...teile) {
    const p = [];
    for (const t of teile) for (const q of t) {
      const l = p[p.length - 1];
      if (!l || Math.hypot(l[0] - q[0], l[1] - q[1]) > 0.05) p.push(q);
    }
    return p;
  }
  function mitLaenge(p) {
    const s = [0];
    for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    return { p, s, laenge: s[s.length - 1] };
  }
  function index(s, wert) { // größtes i mit s[i] <= wert
    let a = 0, b = s.length - 1;
    while (a < b) { const m = (a + b + 1) >> 1; if (s[m] <= wert) a = m; else b = m - 1; }
    return Math.min(a, s.length - 2);
  }
  function punktBei(z, wert) {
    const w = Math.max(0, Math.min(z.laenge, wert)), i = index(z.s, w), t = (w - z.s[i]) / (z.s[i + 1] - z.s[i] || 1);
    const a = z.p[i], b = z.p[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return { x: a[0] + dx * t, y: a[1] + dy * t, dx: dx / l, dy: dy / l };
  }
  function naechste(z, x, y) {
    let best = 0, d = Infinity;
    z.p.forEach((q, i) => { const e = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (e < d) { d = e; best = i; } });
    return z.s[best];
  }
  function tempoBei(w, s) { // zwischen den Punkten gleitend, sonst bremst jeder in Stufen und es ruckelt
    const i = index(w.s, s), t = Math.max(0, Math.min(1, (s - w.s[i]) / (w.s[i + 1] - w.s[i] || 1)));
    return w.v[i] + (w.v[i + 1] - w.v[i]) * t;
  }
  const weich = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

  // ---------- Straßennetz (Mittellinien wie in werkzeuge/karte.py)
  const RUND = Object.assign({ x: 590, y: 122, rad: 43, kfz: 40.5, winkel: 24, ein: [6, 12, 18, 24], sicht: 0.7 }, netz.RUND); // Kreisverkehr: Mitte, Spur im Kreis, Winkel vom Einfahren bis auf die Spur, Stellen der Einfahrt, die frei sein müssen, und wie viele Sekunden weit in den Kreis geschaut wird
  const ostGanz = kette(linie(590, 395, 700, 395), kubik([700, 395], [770, 395], [800, 392], [884, 376]),
    kubik([884, 376], [1000, 354], [1080, 350], [1290, 350]));
  const schnitt = ostGanz.findIndex(q => q[0] >= 760), J3 = ostGanz[schnitt];
  const KANTEN = netz.KANTEN || {
    west: ['W', 'J1', linie(-420, 395, 110, 395)],
    m1: ['J1', 'J4', linie(110, 395, 250, 395)],
    m2: ['J4', 'J2', linie(250, 395, 320, 395)],
    m3: ['J2', 'S', linie(320, 395, 590, 395)],
    ost1: ['S', 'J3', ostGanz.slice(0, schnitt + 1)],
    ost2: ['J3', 'E', ostGanz.slice(schnitt)],
    rad: ['J1', 'R', kette(linie(110, 395, 110, 202), bogen(190, 202, 80, 180, 270), linie(190, 122, 590, 122))],
    nord: ['R', 'N', linie(590, 122, 590, -300)],
    oben: ['R', 'O', linie(590, 122, 1290, 122)],
    sr: ['S', 'R', linie(590, 395, 590, 122)],
    sl: ['S', 'L', linie(590, 395, 590, 590)],
    lss: ['L', 'SS', linie(590, 590, 590, 1020)],
    k1: ['J2', 'K', linie(320, 395, 320, 590)],
    k2: ['K', 'L', linie(320, 590, 590, 590)],
    ks: ['K', 'KS', linie(320, 590, 320, 1020)],
    kw: ['K', 'KW', kette(linie(320, 590, 170, 590), bogen(170, 660, 70, 270, 180), linie(100, 660, 100, 1020))],
    hof: ['J3', 'Y', linie(J3[0], J3[1], 760, 588)],
    feld: ['J4', 'F', kette(linie(250, 395, 250, 300), kubik([250, 300], [250, 282], [300, 296], [300, 276]),
      kubik([300, 276], [300, 254], [200, 268], [200, 249]))]
  };
  const NEBEN = new Set(netz.NEBEN || ['k1', 'k2', 'ks', 'kw', 'hof']);
  const NORDSUED = new Set(netz.NORDSUED || ['sr', 'sl']); // Kanten der Ampelgruppe 0
  // Abstand Knotenmitte bis zur Stelle, an der die Fahrzeugspitze wartet
  const KNOTEN = netz.KNOTEN || {
    J1: { art: 'schild', haupt: ['west', 'm1'], halt: { rad: 28 }, sonst: 27 },
    J4: { art: 'schild', haupt: ['m1', 'm2'], halt: { feld: 34 }, sonst: 24 },
    J2: { art: 'schild', haupt: ['m2', 'm3'], halt: { k1: 28 }, sonst: 26 },
    J3: { art: 'schild', haupt: ['ost1', 'ost2'], halt: { hof: 28 }, sonst: 27 },
    L: { art: 'schild', haupt: ['sl', 'lss'], halt: { k2: 28 }, sonst: 26 },
    K: { art: 'rvl', sonst: 29 },
    S: { art: 'ampel', sonst: 47 },
    R: { art: 'kreis', sonst: 60 }
  };
  const ENDEN = new Set(netz.ENDEN || ['W', 'E', 'N', 'O', 'SS', 'KS', 'KW', 'Y', 'F']);

  const RICHTUNG = {}, AB = {};
  for (const id in KANTEN) {
    const [von, nach, p] = KANTEN[id];
    const a = Object.assign(mitLaenge(p), { id: id + '+', kante: id, von, nach });
    const b = Object.assign(mitLaenge(p.slice().reverse()), { id: id + '-', kante: id, von: nach, nach: von });
    a.gegen = b.id; b.gegen = a.id;
    for (const k of [a, b]) {
      RICHTUNG[k.id] = k;
      (AB[k.von] = AB[k.von] || []).push(k.id);
      k.trimA = trim(k.von, id); k.trimB = trim(k.nach, id);
    }
  }
  function trim(knoten, kante) {
    const k = KNOTEN[knoten];
    return k ? (k.halt && k.halt[kante]) || k.sonst : 0;
  }
  function kurs(k, ende) { return punktBei(k, ende ? k.laenge : 0); }
  function abbiegen(a, b) { // -1 links, 0 geradeaus, 1 rechts
    const h = kurs(RICHTUNG[a], true), i = kurs(RICHTUNG[b], false), c = h.dx * i.dy - h.dy * i.dx;
    return c > 0.5 ? 1 : c < -0.5 ? -1 : 0;
  }

  // ---------- Spur: seitlicher Abstand von der Mittellinie nach rechts
  const TYP = {
    fuchs: { rad: true, laenge: 24, breite: 12, v: 122, a: 190, b: 230, quer: 210 },
    rad: { rad: true, laenge: 22, breite: 11, v: 44, a: 45, b: 90, quer: 60 },
    auto: { laenge: 29, breite: 16, v: 72, a: 55, b: 110, quer: 62 },
    transporter: { laenge: 30, breite: 15, v: 66, a: 50, b: 105, quer: 56 },
    lkw: { laenge: 45, breite: 18, v: 54, a: 32, b: 85, quer: 40 }
  };
  for (const t in netz.TYP) TYP[t] = Object.assign({}, TYP[t], netz.TYP[t]);
  const SPUR = netz.SPUR || { rad: 13, kfz: 10 }; // seitlicher Abstand von der Straßenmitte auf Hauptstraßen
  function spur(k, typ, wende, ohneBaustelle) {
    const neben = NEBEN.has(k.kante), ende = k.laenge - k.trimB;
    const grund = k.kante === 'feld' ? 0 : typ.rad ? (neben ? 9 : SPUR.rad) : (neben ? 7.6 : SPUR.kfz);
    return d => {
      const q = punktBei(k, d);
      let o = grund;
      if (k.id === 'feld+') return 5 * (1 - weich((d - 45) / 40));      // Einfahrt rechts, im Feld auf der Linie
      if (k.id === 'feld-') return 5 * weich((d - k.laenge + 95) / 40);
      if (typ.rad && k.id === 'rad-') { // Radweg mit Zeichen 237 muss benutzt werden
        if (q.x > 300) o += 14 * weich((526 - q.x) / 24);
        else if (q.x > 105 && q.y < 200) o += 14;
        else { // erst am Radwegende auf die Fahrbahn, beim Linksabbiegen gleich zur Mitte
          const w = weich((q.y - 326) / 26); o += 14 * (1 - w) + (wende < 0 ? (7 - grund) * w : 0);
        }
      }
      if (k.id === 'k2+' && !ohneBaustelle) { // an der Baustelle vorbei
        const vorbei = weich((q.x - 392) / 28) * (1 - weich((q.x - 502) / 28));
        o += (-8 - o) * vorbei;
      }
      if (wende < 0 && !(typ.rad && k.id === 'rad-')) { // zur Mitte einordnen
        const mitte = typ.rad ? 7 : grund - 1.5, weg = Math.min(34, ende * 0.45);
        o += (mitte - o) * weich((d - (ende - weg - 28)) / weg);
      }
      return netz.RAND ? o + netz.RAND(q, typ, k.id) : o; // RAND: hier weicht die Spur aus, zum Beispiel an einer Insel oder einem parkenden Auto
    };
  }
  function versetzt(k, d, o) {
    const q = punktBei(k, d);
    // Kurs über ein paar Einheiten mitteln, sonst knickt die Spur an Übergängen
    const a = punktBei(k, d - 3), b = punktBei(k, d + 3);
    let dx = b.x - a.x, dy = b.y - a.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    return { x: q.x - dy * o, y: q.y + dx * o, dx, dy };
  }

  // ---------- Verbindungen in der Kreuzung
  function verbinden(a, b, typ) { // a, b: {x,y,dx,dy}
    const wx = b.x - a.x, wy = b.y - a.y;
    const la = Math.max(4, wx * a.dx + wy * a.dy) * 0.58, lb = Math.max(4, wx * b.dx + wy * b.dy) * 0.58;
    return kubik([a.x, a.y], [a.x + a.dx * la, a.y + a.dy * la], [b.x - b.dx * lb, b.y - b.dy * lb], [b.x, b.y]);
  }
  function kreisweg(a, b, typ) {
    const r = typ.rad ? RUND.rad : RUND.kfz, wa = Math.atan2(a.y - RUND.y, a.x - RUND.x) / GRAD, wb = Math.atan2(b.y - RUND.y, b.x - RUND.x) / GRAD;
    let von = wa - RUND.winkel, bis = wb + RUND.winkel;            // gegen den Uhrzeigersinn
    while (bis > von) bis -= 360;
    const pt = w => ({ x: RUND.x + r * Math.cos(w * GRAD), y: RUND.y + r * Math.sin(w * GRAD), dx: Math.sin(w * GRAD), dy: -Math.cos(w * GRAD) });
    return [verbinden(a, pt(von), typ), bogen(RUND.x, RUND.y, r, von, bis), verbinden(pt(bis), b, typ)];
  }

  // ---------- Weg aus gerichteten Kanten
  function weg(folge, typName, start, ziel, ohneBaustelle) { // ohneBaustelle: für Szenen, die vor der Engstelle enden
    const typ = TYP[typName], teile = [], tore = [], zeichen = [], stuecke = [];
    let p = [], laenge = 0;
    const dazu = q => {
      for (const e of q) {
        const l = p[p.length - 1];
        if (l) { const d = Math.hypot(l[0] - e[0], l[1] - e[1]); if (d < 0.05) continue; laenge += d; }
        p.push(e);
      }
    };
    folge.forEach((id, i) => {
      const k = RICHTUNG[id], nach = folge[i + 1], wende = nach ? abbiegen(id, nach) : 0;
      const o = spur(k, typ, KNOTEN[k.nach] && KNOTEN[k.nach].art === 'kreis' ? 0 : wende, ohneBaustelle);
      const d0 = i === 0 ? (start == null ? 0 : start) : k.trimA, d1 = nach ? k.laenge - k.trimB : (ziel == null ? k.laenge : ziel);
      const s0 = laenge, q = [];
      const n = Math.max(1, Math.round((d1 - d0) / 3));
      for (let j = 0; j <= n; j++) { const d = d0 + (d1 - d0) * j / n, e = versetzt(k, d, o(d)); q.push([e.x, e.y]); }
      dazu(q);
      const sBei = d => s0 + (d - d0) * (laenge - s0) / ((d1 - d0) || 1);
      stuecke.push({ kante: id, s0, s1: laenge, d0, d1 });
      if (k.kante === 'm3') {
        const d = id === 'm3+' ? 422 - 320 : 590 - 458;
        if (d > d0 + 4 && d < d1) tore.push({ art: 'zebra', s: sBei(d), ende: sBei(d + 36), knoten: 'Z' });
      }
      if (id === 'k2+' && !ohneBaustelle) {
        const d = 394 - 320;
        if (d > d0 + 4 && d < d1) {
          tore.push({ art: 'engstelle', s: sBei(d), ende: sBei(d + 130), knoten: 'B' });
          zeichen.push({ s0: sBei(d - 34), s1: sBei(d + 14), seite: -1 }, { s0: sBei(d + 88), s1: sBei(d + 118), seite: 1 });
        }
      }
      if (id === 'rad-' && typ.rad) { // Radwegende
        const d = naechste(k, 110, 322);
        if (d > d0 && d < d1) {
          zeichen.push({ s0: sBei(d - 34), s1: sBei(d + 14), seite: -1 });
          tore.push({ art: 'einfaedeln', s: sBei(d + 2), ende: sBei(d + 34), knoten: 'E' });
        }
      }
      if (!nach) return;
      const m = RICHTUNG[nach], o2 = spur(m, typ, 0), a = versetzt(k, d1, o(d1)), b = versetzt(m, m.trimA, o2(m.trimA));
      const sTor = laenge - (KNOTEN[k.nach].vorlauf || 0), tor = { // vorlauf: so weit vor dem Bogen liegt die Haltlinie
        knoten: k.nach, art: KNOTEN[k.nach].art, von: id, nach, wende, s: sTor };
      if (tor.art === 'kreis') {
        const [ein, rund, aus] = kreisweg(a, b, typ);
        dazu(ein); dazu(rund); const sAus = laenge; dazu(aus);
        zeichen.push({ s0: Math.max(sTor + 14, sAus - 34), s1: sAus + 6, seite: 1 });
      } else {
        dazu(verbinden(a, b, typ));
        if (wende) zeichen.push(wende < 0 ? { s0: sTor - 82, s1: sTor - 26, seite: -1 } : { s0: sTor - 60, s1: sTor - 14, seite: 1 });
      }
      tor.ende = laenge; tor.typ = typName;
      tore.push(tor);
    });
    const z = mitLaenge(p);
    // Tempo je Punkt: Kurven langsam, davor rechtzeitig bremsen
    const v = new Float32Array(z.p.length).fill(typ.v);
    for (let i = 0; i < z.p.length; i++) {
      const a = punktBei(z, z.s[i] - 7), b = punktBei(z, z.s[i] + 7);
      const w = Math.abs(Math.atan2(a.dx * b.dy - a.dy * b.dx, a.dx * b.dx + a.dy * b.dy)) / 14;
      if (w > 0.004) v[i] = Math.min(typ.v, Math.sqrt(typ.quer / w) * (typName === 'fuchs' ? 1.15 : 1));
    }
    for (let i = v.length - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * typ.b * 0.45 * (z.s[i + 1] - z.s[i])));
    tore.sort((a, b) => a.s - b.s);
    for (const t of tore) t.linie = ausschnitt(z, t.s - 2, t.ende + 2);
    return Object.assign(z, { tore, zeichen, stuecke, v, typ });
  }
  function ausschnitt(z, a, b) {
    const p = [];
    for (let s = a; s <= b; s += 4) { const q = punktBei(z, s); p.push([q.x, q.y]); }
    return p;
  }
  const konfliktSpeicher = new Map();
  function konflikt(a, b) {
    const key = a.von + a.nach + a.typ + '|' + b.von + b.nach + b.typ;
    if (!konfliktSpeicher.has(key)) {
      const grenze = (TYP[a.typ].breite + TYP[b.typ].breite) / 2 + (a.typ === 'lkw' && a.wende || b.typ === 'lkw' && b.wende ? 5 : 1.5);
      konfliktSpeicher.set(key, a.linie.some(p => b.linie.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < grenze)));
    }
    return konfliktSpeicher.get(key);
  }

  // ---------- kürzester erlaubter Weg für den Fuchs
  function suche(starts, ziele) { // starts: [{id,d,kosten}], ziele: [{id,d,kosten}]
    const offen = [], fertig = new Set(); let best = null;
    const pruefe = (id, d, kosten, folge) => {
      for (const z of ziele) if (z.id === id && z.d >= d - 0.5) {
        const k = kosten + z.d - d + z.kosten;
        if (!best || k < best.kosten) best = { kosten: k, folge, ziel: z };
      }
    };
    for (const s of starts) {
      pruefe(s.id, s.d, s.kosten, [s.id]);
      offen.push({ id: s.id, kosten: s.kosten + RICHTUNG[s.id].laenge - s.d, folge: [s.id] });
    }
    while (offen.length) {
      offen.sort((a, b) => a.kosten - b.kosten);
      const u = offen.shift();
      if (best && u.kosten >= best.kosten) break;
      if (fertig.has(u.id)) continue;
      fertig.add(u.id);
      const k = RICHTUNG[u.id];
      if (ENDEN.has(k.nach)) continue;
      for (const n of AB[k.nach]) {
        if (n === k.gegen) continue;
        const w = KNOTEN[k.nach].art === 'kreis' ? 0 : abbiegen(u.id, n);
        const zuschlag = w < 0 ? (k.nach === 'S' ? 260 : 45) : w > 0 ? 10 : 0;
        const f = u.folge.concat(n);
        pruefe(n, 0, u.kosten + zuschlag, f);
        offen.push({ id: n, kosten: u.kosten + zuschlag + RICHTUNG[n].laenge, folge: f });
      }
    }
    return best;
  }

  // ---------- Simulation
  class Verkehr {
    constructor(opt = {}) {
      this.zeit = 0; this.alle = []; this.fuss = null; this.fussPause = opt.fussPause || 5;
      this.zufall = opt.zufall || Math.random; this.mitFuss = opt.fuss !== false;
      this.phase = opt.phase || 0; this.phaseZeit = 0; this.dauer = opt.dauer || [7.5, 1.4, 1, 0.9];
      this.regeln = true;      // false: alle fahren ohne Rücksicht auf Verkehr, Schilder und Ampel
      this.hindernisse = [];   // was sonst im Weg sein kann, zum Beispiel Fußgänger auf der Fahrbahn: { ort, typ: { laenge, breite }, nur(u) }, nur: gilt nicht für alle
    }
    // Ampel: Gruppe 0 = Nord-Süd, Gruppe 1 = West-Ost
    farbe(gruppe) {
      const n = this.phase, eigen = gruppe === 0 ? n : (n + 4) % 8;
      return eigen === 0 ? 'gruen' : eigen === 1 ? 'gelb' : eigen === 7 ? 'rotgelb' : 'rot';
    }
    ampelGruppe(kante) { return NORDSUED.has(kante) ? 0 : 1; }
    ampelSchritt(dt) {
      this.phaseZeit += dt;
      //            grün NS gelb rot  rotgelb WO, grün WO gelb rot rotgelb NS
      let d = this.dauer[this.phase % 4];
      if (this.phase % 4 === 0) { // Der Fuchs meldet sich an, dann schaltet die Ampel früher um
        const f = this.alle.find(u => u.typName === 'fuchs' && u.weg);
        if (f) {
          const t = f.weg.tore.find(t => t.knoten === 'S' && !f.durch.has(t) && t.s - f.s < 210);
          if (t && this.farbe(this.ampelGruppe(RICHTUNG[t.von].kante)) !== 'gruen') d = 1.8;
          else if (t) d = 12;
        }
      }
      if (this.phaseZeit >= d) { this.phase = (this.phase + 1) % 8; this.phaseZeit = 0; }
    }
    dazu(typName, wegObj, s = 0) {
      const typ = TYP[typName];
      const u = { typName, typ, weg: wegObj, s, v: 0, durch: new Set(), wartet: 0, versatz: [0, 0], ort: null, warteAn: null };
      for (const t of wegObj.tore) if (t.s < s + (t.art === 'engstelle' ? 0 : typ.laenge / 2)) u.durch.add(t); // Station 3 liegt direkt vor der Engstelle
      u.v = s > 0 ? Math.min(typ.v * 0.6, wegObj.v[index(wegObj.s, s)]) : 0;
      this.ortsbestimmung(u); this.alle.push(u);
      return u;
    }
    weg(u) { this.alle = this.alle.filter(x => x !== u); }
    ortsbestimmung(u) {
      const h = u.typ.achse || Math.min(7.5, u.typ.laenge * 0.32), a = punktBei(u.weg, u.s + h), b = punktBei(u.weg, u.s - h), m = punktBei(u.weg, u.s);
      if (u.typ.achse && u.s > h && u.s < u.weg.laenge - h) { m.x = (a.x + b.x) / 2; m.y = (a.y + b.y) / 2; } // beide Achsen fahren auf der Spur, so schwenkt ein langes Fahrzeug nicht aus
      let dx = a.x - b.x, dy = a.y - b.y; const l = Math.hypot(dx, dy);
      if (l < 0.5) { dx = m.dx; dy = m.dy; } else { dx /= l; dy /= l; }
      u.ort = { x: m.x + u.versatz[0], y: m.y + u.versatz[1], dx, dy };
    }
    platzFrei(x, y, abstand, ausser) {
      return this.alle.every(u => u === ausser || Math.hypot(u.ort.x - x, u.ort.y - y) > abstand + u.typ.laenge / 2);
    }
    frei(v, t) {
      if (t.art === 'halt') return t.offen;
      if (t.art === 'zebra') return !(this.fuss && this.fuss.anspruch);
      if (t.art === 'engstelle') return this.alle.every(u => {
        if (u === v) return true;
        const st = u.weg.stuecke.find(k => k.kante === 'k2-');
        if (!st) return true;
        return u.s < st.s0 - 60 - u.typ.v * 1.2 || u.ort.x < 376 || u.s > st.s1; // Gegenverkehr zuerst
      });
      if (t.art === 'einfaedeln') return this.alle.every(u => u.typ.rad || u.ort.x > 125 || u.ort.dy < 0.5 || u.ort.y < 185 || u.ort.y > 372); // Radwegende: erst die Fahrbahn frei lassen
      const k = KNOTEN[t.knoten], von = RICHTUNG[t.von];
      if (t.art === 'ampel' && this.farbe(this.ampelGruppe(von.kante)) !== 'gruen') return false;
      if (t.art === 'schild' && k.stopp && k.stopp(von.kante) && v.gestoppt !== t) return false; // Zeichen 206: erst ganz anhalten
      if (k.frei && !k.frei(v, t)) return false; // eigene Bedingung des Platzes, zum Beispiel: hinter der Kreuzung ist noch Raum
      const he = kurs(von, true);
      for (const u of this.alle) {
        if (u === v) continue;
        // Ausfahrt verstopft: nicht in die Kreuzung einfahren
        const aus = punktBei(v.weg, t.ende + v.typ.laenge / 2);
        if (u.v < 6 && Math.hypot(u.ort.x - aus.x, u.ort.y - aus.y) < 16 && u.ort.dx * aus.dx + u.ort.dy * aus.dy > 0.5) return false;
        if (u.steht) continue; // abgestellt, will gar nicht fahren
        const ut = u.weg.tore.find(x => x.knoten === t.knoten && u.s - u.typ.laenge / 2 < x.ende + 3);
        if (!ut) continue;
        const drin = u.durch.has(ut);
        if (t.art === 'kreis') {
          if (!drin) continue;
          if (u.s < ut.s + RUND.ein[RUND.ein.length - 1] + 10 && konflikt(t, ut)) return false; // fährt gerade ein
          // Kommt sich der Weg im Ring mit der eigenen Einfahrt zu nahe?
          const eng = (v.typ.breite + u.typ.breite) / 2 + 5, ein = RUND.ein.map(d => punktBei(v.weg, t.s + d));
          for (let s = u.s - u.typ.laenge / 2; s < Math.min(ut.ende + 2, u.s + 60 + u.typ.v * RUND.sicht); s += 5) {
            const q = punktBei(u.weg, s);
            if (ein.some((e, i) => Math.hypot(q.x - e.x, q.y - e.y) < (i > 1 ? Math.max(eng, 17) : eng))) return false;
          }
          continue;
        }
        if (ut.von === t.von) { // hintereinander, meist regelt das der Abstand
          if (drin && u.s > ut.s && ut.nach !== t.nach && u.s - u.typ.laenge / 2 < ut.s + (k.raeumen || 30)) return false;
          continue;
        }
        if (!konflikt(t, ut)) continue;
        if (drin) return false;
        const d = ut.s - (u.s + u.typ.laenge / 2);
        const reichweite = u.typ.v * (v.typName === 'fuchs' ? 1.9 : v.typName === 'lkw' ? 3 : 2.3) + 14; // ein Lkw braucht länger über die Kreuzung
        if (d > reichweite || u.v < 5 && d > 24 && u.wartet > 0.5) continue; // wer weiter hinten aufgehalten wird, zählt nicht. Wer gerade erst losfährt, schon
        const hu = kurs(RICHTUNG[ut.von], true), kreuz = he.dx * hu.dy - he.dy * hu.dx, entgegen = he.dx * hu.dx + he.dy * hu.dy < -0.5;
        const linksGegen = t.wende < 0 && entgegen && ut.wende >= 0;
        let vorrang = false;
        if (t.art === 'schild') {
          const rang = k.rang || (kante => k.haupt.includes(kante) ? 1 : 0), ru = rang(RICHTUNG[ut.von].kante), rv = rang(von.kante);
          vorrang = ru > rv || ru === rv && (linksGegen || !!k.rang && kreuz < -0.5); // gleicher Rang: rechts vor links
          if (vorrang && k.rang && ru === rv && v.wartet > 6 && u.wartet > 3) { vorrang = false; this.verstaendigt = this.zeit; } // alle warten: verständigen (StVO § 11 Absatz 3)
        } else if (t.art === 'ampel') {
          vorrang = linksGegen && this.farbe(this.ampelGruppe(RICHTUNG[ut.von].kante)) === 'gruen';
        } else if (t.art === 'rvl') {
          vorrang = kreuz < -0.5 || linksGegen;
          if (vorrang && v.wartet > 6 && u.wartet > 3) { vorrang = false; this.verstaendigt = this.zeit; } // alle warten: verständigen (StVO § 11 Absatz 3)
        }
        if (vorrang) return false;
      }
      return true;
    }
    // Freie Strecke vor der Fahrzeugspitze, bis w im Weg ist
    luftBis(u, w) {
      if (Math.hypot(w.ort.x - u.ort.x, w.ort.y - u.ort.y) > 110 + w.typ.laenge / 2) return Infinity;
      const rand = u.typ.breite / 2 + 1, l = w.typ.laenge / 2 + rand, b = w.typ.breite / 2 + rand;
      for (let d = u.typ.laenge / 2 - rand; d < 110; d += 2) {
        const q = punktBei(u.weg, u.s + d), rest = u.s + d - u.weg.laenge;
        if (rest > 0) { q.x += q.dx * rest; q.y += q.dy * rest; }
        const x = q.x - w.ort.x, y = q.y - w.ort.y;
        if (Math.abs(x * w.ort.dx + y * w.ort.dy) < l && Math.abs(-x * w.ort.dy + y * w.ort.dx) < b) return Math.max(0, d + rand - u.typ.laenge / 2 - 4);
      }
      return Infinity;
    }
    // Übereinander aufgestellt: Einer nach dem anderen fährt heraus, sonst stünden beide für immer
    ineinander(u, w) {
      if (!w.steht && this.alle.indexOf(w) < this.alle.indexOf(u)) return false;
      const x = w.ort.x - u.ort.x, y = w.ort.y - u.ort.y;
      if (Math.hypot(x, y) > (u.typ.laenge + w.typ.laenge) / 2) return false;
      const c = Math.abs(u.ort.dx * w.ort.dx + u.ort.dy * w.ort.dy), q = Math.abs(u.ort.dx * w.ort.dy - u.ort.dy * w.ort.dx);
      const halb = (A, B) => A.typ.laenge / 2 + B.typ.laenge / 2 * c + B.typ.breite / 2 * q - 1, breit = (A, B) => A.typ.breite / 2 + B.typ.laenge / 2 * q + B.typ.breite / 2 * c - 1;
      return [[u, w], [w, u]].every(([A, B]) => Math.abs(x * A.ort.dx + y * A.ort.dy) < halb(A, B) && Math.abs(-x * A.ort.dy + y * A.ort.dx) < breit(A, B));
    }
    schritt(dt) {
      this.zeit += dt; this.ampelSchritt(dt); this.fussSchritt(dt);
      for (const u of this.alle) {
        if (u.haelt || u.steht) { u.v = 0; continue; }
        const typ = u.typ, spitze = u.s + typ.laenge / 2;
        let ziel = tempoBei(u.weg, u.s);
        const brems = d => Math.sqrt(Math.max(0, 2 * typ.b * 0.62 * d));
        // Tore: Kreuzung, Zebrastreifen, Engstelle
        u.warteAn = null; let zurLinie = Infinity;
        if (this.regeln) for (const t of u.weg.tore) {
          if (u.durch.has(t)) continue;
          const d = t.s - spitze, bremsweg = u.v * u.v / (2 * typ.b * 0.62);
          if (d > bremsweg + 60) break;
          if (this.frei(u, t)) {
            if (d <= bremsweg + 5) u.durch.add(t);
            else { ziel = Math.min(ziel, brems(d) + 14); }
          } else { ziel = Math.min(ziel, brems(d - 1)); if (d < 26) { u.warteAn = t; zurLinie = d; } }
          break;
        }
        // Abstand zum Vordermann
        if (this.regeln) for (const w of this.alle) {
          if (w === u || w.steht) continue;
          const vx = w.ort.x - u.ort.x, vy = w.ort.y - u.ort.y;
          if (vx * vx + vy * vy > 130 * 130) continue;
          for (let d = 6; d < 100; d += 6) {
            const q = punktBei(u.weg, u.s + d), rest = u.s + d - u.weg.laenge;
            if (rest > 0) { q.x += q.dx * rest; q.y += q.dy * rest; } // auch hinter dem eigenen Ziel kann jemand stehen
            const gleich = q.dx * w.ort.dx + q.dy * w.ort.dy; if (gleich < (netz.HECK ? -0.5 : 0.35)) continue;
            const heck = netz.HECK ? Math.max(0, w.typ.laenge / 2 - 5) : 0; // beim Abbiegen zählt auch das Heck: Es ragt noch auf die Spur, wenn vorn schon abgebogen ist
            const amHeck = heck && Math.hypot(q.x - w.ort.x + w.ort.dx * heck, q.y - w.ort.y + w.ort.dy * heck) < 13;
            if (amHeck || gleich > 0.35 && Math.hypot(q.x - w.ort.x, q.y - w.ort.y) < 12) {
              const luft = d - typ.laenge / 2 - (amHeck ? 7 : w.typ.laenge / 2) - 9;
              ziel = Math.min(ziel, Math.max(0, brems(luft) + (luft > 0 ? w.v * 0.9 : 0)));
              break;
            }
          }
        }
        // Was abgestellt ist, dazu Fußgänger: zählt mit seiner ganzen Fläche
        if (this.regeln) {
          for (const w of this.alle) if (w !== u && w.steht && !this.ineinander(u, w)) ziel = Math.min(ziel, brems(this.luftBis(u, w)));
          for (const w of this.hindernisse) if (!w.nur || w.nur(u)) ziel = Math.min(ziel, brems(this.luftBis(u, w)));
        }
        if (u.s > u.weg.laenge - 40 && u.anhalten) ziel = Math.min(ziel, brems(u.weg.laenge - u.s) + 4);
        u.v += Math.max(-typ.b * 1.4 * dt, Math.min(typ.a * dt, ziel - u.v));
        if (u.v < 0) u.v = 0;
        if (ziel < 1 && u.v < 3) u.v = 0;
        u.wartet = u.v < 3 ? u.wartet + dt : 0;
        if (u.v === 0 && zurLinie < 3 && u.wartet > 1) u.gestoppt = u.warteAn;
        u.s += u.v * dt;
        const ab = Math.exp(-dt * 6); u.versatz[0] *= ab; u.versatz[1] *= ab;
        this.ortsbestimmung(u);
        const z = u.weg.zeichen.find(z => u.s >= z.s0 && u.s <= z.s1);
        u.zeichen = z ? z.seite : 0;
        const t = u.weg.tore.find(t => t.wende && t.art !== 'kreis' && u.s > t.s - 88 && u.s < t.ende - 6);
        u.blinkt = t ? t.wende : u.zeichen;
      }
      for (const u of this.alle.filter(u => u.s >= u.weg.laenge - 0.6)) if (u.amZiel) u.amZiel(u);
    }
    // Fußgänger am Zebrastreifen
    fussSchritt(dt) {
      if (!this.mitFuss) return;
      if (!this.fuss) {
        this.fussPause -= dt;
        if (this.fussPause > 0) return;
        const hin = [[434, 348], [434, 370], [434, 420], [446, 421], [528, 421]], zurueck = this.zufall() < 0.5;
        this.fuss = { weg: mitLaenge(zurueck ? hin.slice().reverse() : hin), s: 0, zurueck, anspruch: false, quert: false };
        const w = this.fuss.weg;
        this.fuss.rand = zurueck ? w.s[2] : w.s[1]; this.fuss.drueben = zurueck ? w.s[3] : w.s[2];
      }
      const f = this.fuss; let v = 17;
      if (!f.quert && f.s >= f.rand - 14) f.anspruch = true;
      if (!f.quert && f.s + v * dt >= f.rand) {
        const sicher = this.alle.every(u => u.weg.tore.every(t => {
          if (t.art !== 'zebra') return true;
          const d = t.s - (u.s + u.typ.laenge / 2);
          if (u.s - u.typ.laenge / 2 > t.ende - 4) return true;
          if (u.durch.has(t) || d < 0) return false; // hat freie Fahrt oder steht schon auf dem Überweg
          return d > 60 || u.v < 4;
        }));
        if (sicher) f.quert = true; else v = 0;
      }
      f.s += v * dt; f.geht = v > 0;
      if (f.s > f.drueben) f.anspruch = false;
      f.ort = punktBei(f.weg, f.s);
      f.sicht = Math.min(1, f.s / 10, (f.weg.laenge - f.s) / 10);
      if (f.s >= f.weg.laenge) { this.fuss = null; this.fussPause = 9 + this.zufall() * 12; }
    }
  }

  // ---------- Fahrzeuge, die durch die Stadt fahren
  const TOUREN = {
    auto: [['nord-', 'sr-', 'sl+', 'lss+'], ['ost2-', 'ost1-', 'm3-', 'k1+', 'ks+'], ['lss-', 'sl-', 'sr+', 'oben+'], ['oben-', 'rad-', 'm1+', 'm2+', 'm3+', 'ost1+', 'ost2+'], ['ks-', 'k1-', 'm2-', 'm1-', 'west-']],
    transporter: [['west+', 'm1+', 'm2+', 'm3+', 'sr+', 'nord+'], ['nord-', 'oben+'], ['oben-', 'sr-', 'ost1+', 'ost2+'], ['west+', 'rad+', 'oben+']],
    lkw: [['west+', 'm1+', 'm2+', 'm3+', 'ost1+', 'hof+'], ['hof-', 'ost2+'], ['ost2-', 'ost1-', 'm3-', 'm2-', 'm1-', 'west-']],
    rad: [['kw-', 'ks+'], ['west+', 'm1+', 'm2+', 'k1+', 'kw+'], ['oben-', 'rad-', 'west-'], ['ks-', 'kw+']]
  };
  class Stadt {
    constructor(verkehr, plan) { // plan: [{typ, tour, anteil}]
      this.verkehr = verkehr; this.wartend = [];
      this.naechste = {};
      for (const e of plan) this.los(e.typ, e.tour, e.anteil);
    }
    los(typ, tour, anteil = 0) {
      const w = weg(TOUREN[typ][tour], typ), u = this.verkehr.dazu(typ, w, w.laenge * anteil);
      u.tour = tour;
      u.amZiel = () => {
        this.verkehr.weg(u);
        this.wartend.push({ typ, tour: (tour + 1) % TOUREN[typ].length, ab: this.verkehr.zeit + 0.5 + this.verkehr.zufall() * 3 });
      };
      return u;
    }
    schritt() {
      this.wartend = this.wartend.filter(e => {
        if (e.ab > this.verkehr.zeit) return true;
        const k = RICHTUNG[TOUREN[e.typ][e.tour][0]], q = punktBei(k, 10);
        if (!this.verkehr.platzFrei(q.x, q.y, 45)) return true;
        this.los(e.typ, e.tour); return false;
      });
    }
    // Nahansicht einer Abbiege-Station: Es kommt regelmäßig jemand vorbei und biegt dort ab
    vorfuehren(nr) {
      const a = global.RadlStationen[nr - 1].abbieger, vk = this.verkehr; let z = this.vorfuehrung;
      if (!a) return;
      if (!z || z.nr !== nr) z = this.vorfuehrung = { nr, ab: vk.zeit, u: null };
      if (z.u) { // erst wenn der Letzte abgebogen und weg ist, kommt nach einer Pause der Nächste
        if (vk.alle.includes(z.u) && z.u.s < z.u.weg.tore[0].ende + 90) return;
        z.u = null; z.ab = vk.zeit + 2.5;
      }
      if (vk.zeit < z.ab || !vk.platzFrei(a[2], a[3], 45)) return;
      const w = weg(a[1], a[0], naechste(RICHTUNG[a[1][0]], a[2], a[3])), ort = w.tore[0].knoten;
      // Niemanden überraschen, der dort gerade einfährt
      const belegt = u => u.weg.tore.some(t => (t.knoten === ort || t.art === 'engstelle' && ort === 'L') && u.s < t.ende + 20 && t.s - u.s < 200);
      if (vk.alle.some(belegt)) return;
      z.u = vk.dazu(a[0], w, 1); z.u.amZiel = u => vk.weg(u);
    }
  }

  // Anfangsbild: alles schon unterwegs
  const START = [{ typ: 'auto', tour: 0, anteil: 0.42 }, { typ: 'transporter', tour: 0, anteil: 0.12 }, { typ: 'lkw', tour: 0, anteil: 0.6 }, { typ: 'rad', tour: 2, anteil: 0.5 }];

  // ---------- Fahrplan des Fuchses von Station zu Station
  function haltepunkte(nr, nurErster) {
    const st = global.RadlStationen[nr - 1];
    return st.halt.slice(0, nurErster ? 1 : 2).map(([id, x, y], i) => ({ id, d: naechste(RICHTUNG[id], x, y), kosten: i * 45 }));
  }
  function startpunkte(nr) {
    const st = haltepunkte(nr), a = st[0], g = RICHTUNG[RICHTUNG[a.id].gegen];
    if (!st[1] && g) st.push({ id: g.id, d: g.laenge - a.d, kosten: 45 });
    return st.map(s => ({ id: s.id, d: s.d, kosten: s.kosten / 3 }));
  }
  function fahrplan(von, nach) {
    const starts = startpunkte(von), b = suche(starts, haltepunkte(nach));
    if (!b) return null;
    const s = starts.find(s => s.id === b.folge[0]);
    const w = weg(b.folge, 'fuchs', s.d, b.ziel.d);
    // Anfahren mit Handzeichen links, außer es geht gleich rechts um die Ecke
    const t = w.tore.find(t => t.nach), rechts = t && t.wende > 0 && t.art !== 'kreis' && t.s < 75;
    w.zeichen.unshift(rechts ? { s0: -1, s1: Math.max(9, t.s - 6), seite: 1 } : { s0: -1, s1: 9, seite: -1 });
    return w;
  }
  // Unterwegs umplanen: angefangene Kante und Kreuzung zu Ende fahren, dann neu
  function umplanen(u, nach) {
    const st = u.weg.stuecke; let i = st.findIndex(k => u.s <= k.s1);
    if (i < 0) i = st.length - 1;
    const imKnoten = u.s < st[i].s0 || u.weg.tore.some(t => t.nach && u.durch.has(t) && t.von === st[i].kante), fest = [];
    if (u.s < st[i].s0 && i > 0) fest.push(st[i - 1].kante);
    let basis = st[i];
    if (imKnoten && u.s >= basis.s0 && st[i + 1]) { fest.push(basis.kante); basis = st[i + 1]; }
    const d = u.s >= basis.s0 ? basis.d0 + (u.s - basis.s0) * (basis.d1 - basis.d0) / ((basis.s1 - basis.s0) || 1) : RICHTUNG[basis.kante].trimA;
    const b = suche([{ id: basis.kante, d: d + 14, kosten: 0 }], haltepunkte(nach));
    if (!b) return false;
    const w = weg(fest.concat(b.folge), 'fuchs', u.s >= st[0].s0 && !fest.length && i === 0 ? st[0].d0 : null, b.ziel.d);
    const alt = u.ort, altS = u.s; let s = 0, best = Infinity;
    for (let q = 0; q < w.laenge; q += 1) {
      const p = punktBei(w, q), e = Math.hypot(p.x - alt.x, p.y - alt.y) + (p.dx * alt.dx + p.dy * alt.dy < 0.3 ? 30 : 0);
      if (e < best) { best = e; s = q; }
      if (q > 900) break;
    }
    const p = punktBei(w, s), durch = new Set(), bremsweg = u.v * u.v / (2 * u.typ.b * 0.62) + 8;
    const alteTore = [...u.durch].filter(t => t.ende > altS).map(t => t.knoten + t.von);
    // Schon freigegebene Tore bleiben frei, sonst bremst der Fuchs mitten auf dem Überweg
    for (const t of w.tore) if (t.s < s || t.s < s + u.typ.laenge / 2 + bremsweg && alteTore.includes(t.knoten + t.von)) durch.add(t);
    u.weg = w; u.s = s; u.durch = durch; u.versatz = [alt.x - p.x, alt.y - p.y];
    return true;
  }
  function startFrei(verkehr, w) {
    const p = punktBei(w, 0);
    return verkehr.alle.every(u => {
      const x = u.ort.x - p.x, y = u.ort.y - p.y, laengs = x * p.dx + y * p.dy, quer = Math.abs(-x * p.dy + y * p.dx);
      return quer > 12 || laengs > 34 || laengs < -(28 + u.v * 1.1);
    });
  }

  return { bauen, Stadt, START, fahrplan, umplanen, startFrei, Verkehr, weg, suche, RICHTUNG, KANTEN, KNOTEN, TYP, abbiegen, punktBei, naechste, index, mitLaenge };
  }

  global.RadlVerkehr = bauen();
})(typeof window !== 'undefined' ? window : globalThis);
