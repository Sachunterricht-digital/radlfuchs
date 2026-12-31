/* Prüft die „Ideen für eine Übung“ im Freien Feld ohne Browser: Jede Aufstellung, die eine Aufgabe als richtig gelten lässt,
   muss so ausgehen, wie es die Erklärung sagt. Dafür werden alle Stellen im sichtbaren Ausschnitt durchprobiert.
   Aufruf: node werkzeuge/ideen-pruefen.js [Schrittweite] [id einer Aufgabe], ohne id nacheinander alle (einige Minuten). Nach jeder Änderung an ideen-aufgaben.js, platz.js, uebungsplatz.js oder verkehr.js */
require('../app/js/verkehr.js'); require('../app/js/platz.js'); require('../app/js/uebungsplatz.js'); require('../app/js/ideen-aufgaben.js');
const { Platz } = globalThis.RadlPlatz, { Uebungsplatz } = globalThis.RadlUebungsplatz, { AUFGABEN, stand } = globalThis.RadlIdeen;
const weite = +(process.argv[2] || 20), nur = process.argv[3], dt = 1 / 60;
// sichtbarer Ausschnitt auf dem iPad, siehe kern in freies-feld.js. Etwas mehr, weil der Bildschirm breiter sein kann
const SICHT = { kreuzung: [205, 165], einmuendung: [205, 165], kreisverkehr: [240, 205], gerade: [205, 165], uebungsplatz: [340, 300] };
let fehler = 0; const melden = (...a) => { if (++fehler <= 30) console.log('FEHLER', ...a); };

// Was die Erklärung behauptet. ein: Reihenfolge der Einfahrten [typ], hielt: wer angehalten hat, wo
const zuerst = (e, a, b) => { const i = e.ein.indexOf(a), j = e.ein.indexOf(b); return i >= 0 && (j < 0 || i < j); };
const SOLL = {
  'rechts-vor-links': e => zuerst(e, 'auto', 'fuchs'), 'links-abbiegen': e => zuerst(e, 'auto', 'fuchs'),
  stoppschild: e => zuerst(e, 'auto', 'fuchs') && e.stand.fuchs, 'ohne-schilder': e => zuerst(e, 'auto', 'fuchs'),
  'rechts-abbiegen': e => zuerst(e, 'fuss', 'fuchs'), 'ampel-und-stoppschild': e => e.ein.includes('fuchs') && !e.stand.fuchs,
  handzeichen: e => e.zeichen.length === 1 && e.zeichen[0][0] === 1 && e.zeichen[0][1], // nur rechts, und erst im Kreis
  einfahren: e => zuerst(e, 'auto', 'fuchs') && e.vorKreis, ausfahren: e => e.vorAusfahrt,
  zebrastreifen: e => zuerst(e, 'fuss', 'fuchs'), 'ohne-zebrastreifen': e => zuerst(e, 'auto', 'fuss'), 'parkendes-auto': e => zuerst(e, 'auto', 'fuchs'),
  radweg: e => e.zeichen.some(z => z[0] === -1), 'vorfahrt-gewaehren': e => zuerst(e, 'fuchs', 'rad')
};
function lauf(p, id, a) {
  const e = { ein: [], stand: {}, zeichen: [], gesehen: null }, ein = t => { if (!e.ein.includes(t)) e.ein.push(t); }, parkt = p.finde('parkt'), fuss = p.finde('fuss');
  p.alleLos();
  for (let i = 0; i < 60 * 40; i++) {
    p.schritt(dt);
    for (const d of p.dinge) {
      if (d.art === 'fuss' && d.stand === 'faehrt') { if (d.quert) ein('fuss'); continue; }
      const u = d.u; if (!u || d.stand !== 'faehrt') continue; const spitze = u.s + u.typ.laenge / 2, knoten = p.sz.uebung ? 'L1' : 'S';
      if (d.kante && !d.los) d.los = d.folge[0];
      for (const t of u.durch) if (spitze > t.s + 1 && (t.knoten === knoten || p.sz.gerade && t.zebra !== undefined || p.sz.gerade && parkt)) ein(d.typ);
      if (p.sz.uebung && d.folge[0] !== d.los) ein(d.typ);
      if (parkt && d.typ === 'auto' && u.ort.x - 14 < parkt.x + 14) ein('auto');
      if (fuss && !p.finde('zebra') && p.sz.gerade && u.ort.x > fuss.x) ein(d.typ);
      if (u.v === 0 && u.wartet > 0.2) { e.stand[d.typ] = 1; if (p.sz.kreis && d.typ === 'fuchs') { const im = [...u.durch].some(t => t.knoten === 'S'); if (!im) e.vorKreis = 1; else if (u.weg.tore.some(t => t.zebra === 1 && !t.herein && !u.durch.has(t))) e.vorAusfahrt = 1; } }
      if (d.typ === 'fuchs' && u.zeichen && (!e.zeichen.length || e.zeichen[e.zeichen.length - 1][0] !== u.zeichen)) e.zeichen.push([u.zeichen, [...u.durch].some(t => t.knoten === 'S')]);
    }
    if (e.gesehen === null && a.gesehen(p)) e.gesehen = i * dt;
    if (p.sz.uebung ? e.gesehen !== null : !p.faehrt) break;
  }
  return e;
}
const stellen = (szene, typ, p0) => { // alle verschiedenen Plätze, an denen das Ding im Ausschnitt landen kann
  const [b, h] = SICHT[szene], l = new Map();
  for (let x = -b; x <= b; x += weite) for (let y = -h; y <= h; y += weite) l.set(x + '/' + y, [x, y]);
  return [...l.values()];
};
for (const szene in AUFGABEN) for (const a of AUFGABEN[szene]) {
  if (nur && nur !== a.id || a.fahrt) continue;
  const neu = () => szene === 'uebungsplatz' ? new Uebungsplatz() : new Platz({ szene }); let faelle = [[]], gezaehlt = 0, spaeteste = 0;
  for (const s of a.schritte) { // Schritt für Schritt alle Plätze sammeln, die gelten
    const weiter = [];
    for (const f of faelle) {
      const da = new Set();
      for (const [x, y] of stellen(szene, s.typ)) for (const w of [0, -1, 1]) {
        const p = neu(); f.forEach(g => aufbauen(p, a, g)); const g = [s.typ, x, y, w], d = aufbauen(p, a, g); if (!d) continue;
        if (d.art !== 'fahrzeug' && w || d.art === 'fahrzeug' && d.wunsch !== w) continue;
        if (!s.da(p)) continue; const k = [Math.round(d.x / 4), Math.round(d.y / 4), d.wunsch].join(); if (da.has(k)) continue; da.add(k); weiter.push([...f, g]);
      }
    }
    const hoechstens = s === a.schritte[a.schritte.length - 1] ? 150 : 24, j = weiter.length / hoechstens; faelle = j > 1 ? Array.from({ length: hoechstens }, (_, i) => weiter[Math.floor(i * j)]) : weiter;
  }
  if (!faelle.length) melden(a.id, 'lässt sich nicht aufstellen');
  for (const f of faelle) {
    const p = neu(); f.forEach(g => aufbauen(p, a, g)); const st = stand(p, a); if (!st.alle || st.zuviel) { continue; }
    gezaehlt++; const e = lauf(p, a.id, a); if (!SOLL[a.id](e)) melden(szene, a.id, 'geht anders aus:', JSON.stringify(f), JSON.stringify(e));
    if (e.gesehen === null) melden(szene, a.id, 'Erklärung kommt nie', JSON.stringify(f)); else spaeteste = Math.max(spaeteste, e.gesehen);
  }
  console.log(`${szene}, ${a.titel}: ${gezaehlt} Aufstellungen, Erklärung spätestens nach ${spaeteste.toFixed(1)} s`); if (!gezaehlt) melden(a.id, 'kein Fall geprüft');
}
function aufbauen(p, a, [typ, x, y, w]) {
  const d = p.neu(typ, x, y); if (!d) return null;
  if (d.art === 'fuss' && a.rasten) { const o = a.rasten(p, d); if (o) p.bewegen(d, ...o); }
  if (d.art === 'fahrzeug' && w) p.wuenschen(d, w);
  if (typ === 'ampel') { p.ampelStellen(2, 'gruen'); for (let i = 0; i < 600; i++) p.schritt(dt); }
  return d;
}
console.log(fehler ? fehler + ' Fehler' : 'Alles in Ordnung'); process.exitCode = fehler ? 1 : 0;
