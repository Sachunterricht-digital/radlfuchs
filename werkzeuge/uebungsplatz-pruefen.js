/* Prüft den Verkehrsübungsplatz im Freien Feld ohne Browser: feste Fälle nach der Tabelle in WORKING.md, danach zufällig besetzt.
   Aufruf: node werkzeuge/uebungsplatz-pruefen.js [Anzahl] [Startzahl] */
require('../app/js/verkehr.js'); require('../app/js/platz.js'); require('../app/js/uebungsplatz.js');
const { Uebungsplatz, EINMUENDUNG, STELLEN, ZEBRA_X, HOECHSTENS } = globalThis.RadlUebungsplatz;
const anzahl = +(process.argv[2] || 200); let saat = +(process.argv[3] || 1);
const zufall = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; }, wahl = l => l[Math.floor(zufall() * l.length)];
const dt = 1 / 60, CX = -130, KX = 110, LX = 275, LY = 165, ECK = 70, H = 24;
let fehler = 0; const melden = (...a) => { if (++fehler <= 25) console.log('FEHLER', ...a); };
const einmal = (d, was) => { if ((d.gemeldet ||= {})[was]) return false; return d.gemeldet[was] = 1; };
const beschreibe = d => `${d.typ} ${d.nr} ${d.folge ? d.folge.join(' ') : d.phase} @${Math.round(d.x)},${Math.round(d.y)}${d.u ? ' v' + Math.round(d.u.v) + (d.u.warteAn ? ' wartet an ' + d.u.warteAn.knoten : '') : ''}`;

const ecken = o => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [o.x + o.dx * o.l * a - o.dy * o.b * b, o.y + o.dy * o.l * a + o.dx * o.b * b]);
const getrennt = (A, B) => [A, B].some(P => P.some((p, i) => { const q = P[(i + 1) % 4], nx = q[1] - p[1], ny = p[0] - q[0], a = A.map(r => r[0] * nx + r[1] * ny), b = B.map(r => r[0] * nx + r[1] * ny); return Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a); }));
const flaeche = d => d.u ? { ...d.u.ort, l: d.u.typ.laenge / 2 - 1, b: d.u.typ.breite / 2 - 1 } : { x: d.x, y: d.y, dx: 1, dy: 0, l: 4, b: 4 };
// Fahrbahn wie im Bodenbild, nachgerechnet aus den Maßen, unabhängig von den Wegen in uebungsplatz.js
function ringAbstand(x, y) { const ax = Math.abs(x), ay = Math.abs(y); return ax > LX - ECK && ay > LY - ECK ? Math.hypot(ax - LX + ECK, ay - LY + ECK) - ECK : ax - LX > ay - LY ? ax - LX : ay - LY; }
function aufDerFahrbahn(x, y) {
  if (Math.hypot(x - KX, y) < 32) return false; // Mittelinsel
  if (Math.hypot(x - KX, y) < 66 || Math.abs(ringAbstand(x, y)) < H) return true;
  if (y > 127 && y < 142 && x < 40 && x > -214) return true; // Radweg
  const innen = Math.abs(x) < LX && Math.abs(y) < LY; if (!innen) return false;
  if (Math.abs(x - CX) < H || Math.abs(x - KX) < H || Math.abs(y) < H) return true;
  for (const [ex, ey] of [[CX, -LY], [CX, LY], [KX, -LY], [KX, LY], [CX, 0], [-LX, 0], [LX, 0]]) { const a = Math.abs(x - ex) - H, b = Math.abs(y - ey) - H; if (a < 15 && b < 15 && Math.hypot(15 - a, 15 - b) > 15) return true; } // Ausrundung der Ecken
  for (const s of [-1, 1]) { const a = Math.abs(x - KX), b = Math.abs(y); if (Math.hypot(a, b) < 82 && (a < 40 || b < 40)) return true; }
  return false;
}
const ROT = { 'vN-': [0, 1], 'vS-': [0, -1], 'hW+': [1, 0], 'hM-': [-1, 0] };

function lauf(p, name, sekunden, jeSchritt) {
  const stand = new Set(), ergebnis = { ein: [], laengste: 0, kreuzungen: 0, zebra: 0 }, tore = new Map();
  for (let i = 0; i < sekunden * 60; i++) {
    const t0 = i * dt, vorher = new Map(p.dinge.filter(d => d.u).map(d => [d, [d.u.ort.x, d.u.ort.y, p.kreuzTor(d)]]));
    if (jeSchritt) jeSchritt(p, t0);
    p.schritt(dt);
    for (const d of p.dinge) {
      if (d.stand !== 'faehrt') continue;
      if (d.art === 'fuss') { if (p.regeln && d.phase !== 'quert') { const s = d.stelle, q = Math.abs((s.achse === 'y' ? d.y : d.x) - s.mitte); if (q < H + 6 && einmal(d, 'fahrbahn')) melden(name, 'läuft auf der Fahrbahn', beschreibe(d)); } continue; }
      const u = d.u, o = u.ort, alt = vorher.get(d), spitze = u.s + u.typ.laenge / 2;
      if (!Number.isFinite(o.x + o.y + u.v)) { melden(name, 'Zahl kaputt', beschreibe(d)); return ergebnis; }
      if (alt && Math.hypot(o.x - alt[0], o.y - alt[1]) > 2.2 && einmal(d, 'sprung')) melden(name, 'Sprung', beschreibe(d));
      for (const a of [-9, 0, 9]) for (const b of [-4, 4]) if (!aufDerFahrbahn(o.x + o.dx * a - o.dy * b, o.y + o.dy * a + o.dx * b) && einmal(d, 'neben')) melden(name, 'neben der Fahrbahn', t0.toFixed(1), beschreibe(d));
      if (o.dx < -0.95 && o.y > 100 && o.x < 8 && o.x > -185 && (o.y < 127 || o.y > 142) && einmal(d, 'radweg')) melden(name, 'benutzt den Radweg nicht', beschreibe(d));
      const t = u.weg.tore.find(t => t.nach);
      if (t && u.v === 0 && t.s - spitze < 3) stand.add(d.nr + t.von);
      if (t && spitze > t.s + 0.5 && tore.get(d) !== t.von + t.nach) {
        tore.set(d, t.von + t.nach); ergebnis.kreuzungen++; ergebnis.ein.push([d, t.knoten, t0]);
        if (p.regeln && t.knoten === 'C') { const f = p.verkehr.farbe(t.von[0] === 'v' ? 0 : 1); if (f === 'rot' || f === 'rotgelb') melden(name, 'bei Rot gefahren', t0.toFixed(1), beschreibe(d)); }
        if (p.regeln && p.schildAn(t.von) === '206' && !stand.has(d.nr + t.von) && !d.frisch) melden(name, 'am Stoppschild nicht gehalten', beschreibe(d));
        stand.delete(d.nr + t.von);
      }
      if (p.regeln && ROT[d.folge[0]] && u.v < 1 && u.warteAn && u.warteAn.knoten === 'C') { const [dx, dy] = ROT[d.folge[0]], vor = -((o.x - CX) * dx + o.y * dy) - u.typ.laenge / 2; if (vor < 63.7 && einmal(d, 'linie')) melden(name, 'steht auf der Haltlinie', vor.toFixed(1), beschreibe(d)); }
      if (p.regeln && u.v < 1 && Math.abs(o.y + LY) < H && Math.abs(o.x - ZEBRA_X) < 13 + u.typ.laenge / 2 - 1 && einmal(d, 'zebra')) melden(name, 'steht auf dem Zebrastreifen', beschreibe(d), t && [...u.durch].includes(t));
      if (u.wartet > ergebnis.laengste) ergebnis.laengste = u.wartet;
      if (u.wartet > 75 && !jeSchritt && einmal(d, 'fest')) melden(name, 'steckt fest', t0.toFixed(0), beschreibe(d), '||', p.dinge.filter(e => e !== d && Math.hypot(e.x - d.x, e.y - d.y) < 80).map(beschreibe).join(' | '));
    }
    if (p.regeln && i % 3 === 0) {
      const da = p.dinge.filter(d => d.art === 'fahrzeug' || d.art === 'fuss');
      for (let a = 0; a < da.length; a++) for (let b = a + 1; b < da.length; b++) {
        const A = da[a], B = da[b]; if (A.art === 'fuss' && B.art === 'fuss' || A.stand === 'steht' && B.stand === 'steht' || Math.hypot(A.x - B.x, A.y - B.y) > 40) continue;
        if (!getrennt(ecken(flaeche(A)), ecken(flaeche(B))) && einmal(A, 'x' + B.nr)) melden(name, 'Berührung', t0.toFixed(1), beschreibe(A), '|', beschreibe(B));
      }
    }
  }
  return ergebnis;
}
// Rad auf eine Zufahrt stellen: Abstand der Spitze zur Haltlinie, danach die gewünschte Richtung
function auf(p, zufahrt, vor, wunsch = 0, typ = 'rad') {
  const l = p.plaetze.filter(q => q.id === zufahrt), letzter = l[l.length - 1], q = l.reduce((a, b) => Math.abs(letzter.d - b.d - vor) < Math.abs(letzter.d - a.d - vor) ? b : a), d = p.neu(typ, q.x, q.y);
  if (d.kante !== zufahrt) melden('steht nicht auf seiner Spur', zufahrt, d.kante); if (d.wunsch !== wunsch) p.wuenschen(d, wunsch); if (d.wunsch !== wunsch) melden('Wunsch gibt es nicht', zufahrt, wunsch); return d;
}
const LINKS = -1, GERADE = 0, RECHTS = 1;
// ---------- feste Fälle: [Name, Kreuzung, aufstellen, Reihenfolge der Einfahrt]
const schild = (p, nr, zufahrt) => { const o = p.schildOrt(zufahrt), d = p.neu(nr, o.x, o.y); if (p.schildAn(zufahrt) !== nr) melden('Schild gilt nicht', nr, zufahrt, d && d.typen); return d; };
const FAELLE = [
  ['Rechts vor links oben: Von rechts kommt die Seitenstraße', 'T1', p => [auf(p, 'obenL+', 20), auf(p, 'vN+', 20, RECHTS)], [1, 0]],
  ['Rechts vor links links: Der Rundkurs wartet auf die Seitenstraße', 'L1', p => [auf(p, 'untenL+', 20), auf(p, 'hW-', 20, LINKS)], [1, 0]],
  ['Rechts vor links rechts: Die Seitenstraße wartet auf das Rad von rechts', 'R1', p => [auf(p, 'hO+', 20, LINKS), auf(p, 'untenR-', 20)], [1, 0]],
  ['Rechts vor links rechts: Der Rundkurs wartet auf die Seitenstraße', 'R1', p => [auf(p, 'obenR+', 20), auf(p, 'hO+', 20, LINKS)], [1, 0]],
  ['Rechts vor links gilt auch für den Fuchs', 'T2', p => [auf(p, 'oben+', 6, 0, 'fuchs'), auf(p, 'kN+', 20, LINKS)], [1, 0]],
  ['Vorfahrt gewähren kehrt es um', 'T1', p => { schild(p, '205', 'vN+'); return [auf(p, 'vN+', 10, RECHTS), auf(p, 'obenL+', 30)]; }, [1, 0]],
  ['Stoppschild', 'R1', p => { schild(p, '206', 'hO+'); return [auf(p, 'hO+', 10, LINKS), auf(p, 'untenR-', 40)]; }, [1, 0]],
  ['Linksabbieger wartet auf den Gegenverkehr', 'L1', p => [auf(p, 'obenL-', 20, LINKS), auf(p, 'untenL+', 30)], [1, 0]],
  ['Zeichen 205 unten rechts', 'B2', p => [auf(p, 'kS+', 10, RECHTS), auf(p, 'untenR+', 30)], [1, 0]],
  ['Zeichen 205 vor dem Radweg', 'B1', p => [auf(p, 'vS+', 10, LINKS), auf(p, 'unten-', 40)], [1, 0]],
  ['Linksabbieger lässt das Rad auf dem Radweg vor', 'B1', p => [auf(p, 'untenL-', 10, LINKS), auf(p, 'unten-', 30)], [1, 0]],
  ['Kreisverkehr: beide von gegenüber, geradeaus', 'K', p => [auf(p, 'hM+', 20), auf(p, 'hO-', 20)], null]
];
for (const [name, knoten, bau, soll] of FAELLE) {
  const p = new Uebungsplatz({ zufall }), d = bau(p); p.ampelStellen(0, 'gruen'); p.alleLos(); const l = lauf(p, name, 14), ist = l.ein.filter(e => e[1] === knoten && d.includes(e[0])).map(e => d.indexOf(e[0])).filter((x, i, a) => a.indexOf(x) === i);
  if (soll && String(ist) !== String(soll)) melden(name, 'Reihenfolge', ist, 'statt', soll); if (ist.length !== d.length) melden(name, 'nicht alle gefahren', ist);
}
{ // Kreisverkehr: Wer im Kreis fährt, hat Vorfahrt
  const p = new Uebungsplatz({ zufall }), a = auf(p, 'kS-', 0, LINKS), b = auf(p, 'hO-', 60); p.alleLos(); const l = lauf(p, 'Kreisverkehr', 14).ein.filter(e => e[1] === 'K').map(e => e[0]); if (l[0] !== a || l[1] !== b) melden('Kreisverkehr', 'Reihenfolge');
}
{ // Rot: hält vor der Haltlinie, fährt erst bei Grün. Die Ampel lässt sich von Hand stellen
  const p = new Uebungsplatz({ zufall }), a = auf(p, 'hW+', 10), n = auf(p, 'vN-', 10); p.ampelStellen(1, 'rot'); p.alleLos(); let los = 0;
  if (p.farbe(1) !== 'rot') lauf(p, 'Ampel', 14);
  lauf(p, 'Ampel', 8, (p, t) => { if (t > 7.9 && a.x > CX - 62) los = 1; }); if (los) melden('Ampel', 'nicht gewartet', beschreibe(a)); if (n.y < 0) melden('Ampel', 'Grün wartet', beschreibe(n));
  p.ampelStellen(1, 'gruen'); lauf(p, 'Ampel', 14); if (a.x < CX) melden('Ampel', 'fährt nicht bei Grün', beschreibe(a));
}
{ // Zebrastreifen: Rad wartet, bis alle drüben sind. Danach gehen die Fußgänger auf dem Gehweg weiter und kommen wieder
  const p = new Uebungsplatz({ zufall }), z = zebra(p, -205), a = auf(p, 'oben+', 60); p.alleLos(); let falsch = false, hinueber = 0, seite = z.seite;
  lauf(p, 'Zebrastreifen', 60, () => { if (Math.abs(a.x - ZEBRA_X) < 25 && Math.abs(a.y + LY) < H && z.phase === 'quert' && z.s > 1 && z.s < 60) falsch = true; if (z.seite !== seite) { seite = z.seite; hinueber++; } });
  if (falsch) melden('Zebrastreifen', 'Rad fährt vor dem Fußgänger'); if (hinueber < 3) melden('Zebrastreifen', 'geht nicht hin und her', hinueber);
}
function zebra(p, y) { const f = p.neu('fuss', ZEBRA_X, y); if (!f.stelle.zebra) melden('Zebrastreifen nicht erkannt'); return f; }
{ // Unterwegs umentscheiden: vor der Kreuzung ja, in der Kreuzung nein. Zurück zum Start stellt alles wieder hin
  const p = new Uebungsplatz({ zufall }), a = auf(p, 'obenL+', 40, GERADE), x = a.x, y = a.y; p.alleLos(); lauf(p, 'Umentscheiden', 0.6); if (!p.lenkbar(a)) melden('Umentscheiden', 'geht nicht'); p.wuenschen(a, RECHTS);
  let unten = false; lauf(p, 'Umentscheiden', 6, () => { unten ||= Math.abs(a.x - CX) < H && a.y > -120; }); if (!unten) melden('Umentscheiden', 'nicht abgebogen', beschreibe(a)); p.zurueck(); if (a.stand !== 'steht' || Math.hypot(a.x - x, a.y - y) > 1 || a.wunsch !== GERADE) melden('Zurück zum Start', beschreibe(a));
}
{ // Schilder: je Einmündung eine Beschilderung, eine neue ersetzt die alte, die Ampel bleibt stehen
  const p = new Uebungsplatz({ zufall }), soll = (k, ...t) => { const e = EINMUENDUNG[k], ist = [...e.durch, e.seite].map(z => p.schildAn(z)); if (String(ist) !== String(t)) melden('Beschilderung', k, ist, 'statt', t); };
  schild(p, '205', 'vN+'); soll('T1', '306', '306', '205'); soll('T2', undefined, undefined, undefined); schild(p, '301', 'oben+'); soll('T2', '301', '301', '205'); schild(p, '206', 'vN+'); soll('T1', '306', '306', '206');
  if (p.dinge.filter(d => d.art === 'schild').length !== 2) melden('Beschilderung', 'doppelt'); p.leeren(); if (p.dinge.length !== 1 || !p.ampel) melden('Aufräumen', p.dinge.length); p.weg(p.dinge[0]); if (p.dinge.length !== 1) melden('Ampel lässt sich löschen');
}
{ // Regeln aus: Niemand wartet
  const p = new Uebungsplatz({ zufall }); p.regeln = false; for (const z of ['hW+', 'vN-', 'hM-', 'vS-']) auf(p, z, 10, GERADE); p.alleLos(); const l = lauf(p, 'Regeln aus', 20); if (l.laengste > 0.5) melden('Regeln aus', 'jemand wartet', l.laengste);
}
console.log(`feste Fälle fertig, Fehler bisher ${fehler}`);

// ---------- zufällig besetzt
let laengste = 0, kreuzungen = 0, fahrer = 0;
for (let n = 0; n < anzahl; n++) {
  const p = new Uebungsplatz({ zufall }), start = saat, vorher = fehler, viele = n % 5 === 0;
  for (const k of Object.keys(EINMUENDUNG)) if (n % 3 && zufall() < 0.6) { const nr = wahl(['205', '206', '301', '306']), e = EINMUENDUNG[k]; schild(p, nr, nr[0] === '3' ? wahl(e.durch) : e.seite); }
  for (let i = viele ? HOECHSTENS : 2 + Math.floor(zufall() * 9); i > 0; i--) { // was übereinander stünde, bleibt weg
    const d = p.neu(wahl(['rad', 'rad', 'fuchs']), -300 + zufall() * 600, -190 + zufall() * 380); p.wuenschen(d, wahl(p.wuensche(d))); if (zufall() < 0.2) p.drehen(d);
    if (p.dinge.some(e => e !== d && e.u && Math.hypot(e.x - d.x, e.y - d.y) < 34)) p.weg(d); else fahrer++;
  }
  for (let i = Math.floor(zufall() * 4); i > 0; i--) p.neu('fuss', -300 + zufall() * 600, -190 + zufall() * 380);
  const eingriff = n % 4 === 3 ? 5 + zufall() * 10 : 0; p.alleLos();
  const l = lauf(p, 'Zufall ' + n, 180, eingriff && ((p, t) => { // unterwegs umentscheiden, Schilder tauschen
    if (Math.abs(t % eingriff) < dt / 2) { const d = wahl(p.dinge.filter(d => d.u)); if (d && p.lenkbar(d)) p.wuenschen(d, wahl(p.wuensche(d))); if (zufall() < 0.3) { const e = EINMUENDUNG[wahl(Object.keys(EINMUENDUNG))], s = p.neu('205', p.schildOrt(e.seite).x, p.schildOrt(e.seite).y); if (zufall() < 0.5) p.weg(s); } }
  }));
  if (fehler > vorher && fehler < 25) console.log('   ', 'Startzahl', start, 'Lauf', n);
  laengste = Math.max(laengste, l.laengste); kreuzungen += l.kreuzungen;
}
console.log(`Verkehrsübungsplatz: ${anzahl} Läufe zu 3 Minuten, ${fahrer} Räder, ${kreuzungen} Kreuzungen überquert, längste Wartezeit ${laengste.toFixed(0)} s, Fehler ${fehler}`);
process.exitCode = fehler ? 1 : 0;
