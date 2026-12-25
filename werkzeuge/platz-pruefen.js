/* Prüft das Freie Feld ohne Browser: feste Fälle nach der Tabelle in WORKING.md, danach zufällig aufgestellte Kreuzungen.
   Aufruf: node werkzeuge/platz-pruefen.js [Anzahl] [Startzahl] */
require('../app/js/verkehr.js'); require('../app/js/platz.js');
const { Platz, HINAUS, ARME, RAND } = globalThis.RadlPlatz;
const anzahl = +(process.argv[2] || 400); let saat = +(process.argv[3] || 1);
const zufall = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; }, wahl = l => l[Math.floor(zufall() * l.length)];
const NORD = 0, OST = 1, SUED = 2, WEST = 3, LINKS = -1, GERADE = 0, RECHTS = 1, dt = 1 / 60;
let fehler = 0; const melden = (...a) => { if (++fehler <= 25) console.log('FEHLER', ...a); };

const ecken = o => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [o.x + o.dx * o.l * a - o.dy * o.b * b, o.y + o.dy * o.l * a + o.dx * o.b * b]);
const getrennt = (A, B) => [A, B].some(P => P.some((p, i) => { const q = P[(i + 1) % 4], nx = q[1] - p[1], ny = p[0] - q[0], a = A.map(r => r[0] * nx + r[1] * ny), b = B.map(r => r[0] * nx + r[1] * ny); return Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a); }));
const flaeche = d => d.u ? { ...d.u.ort, l: d.u.typ.laenge / 2 - 1, b: d.u.typ.breite / 2 - 1 } : { x: d.x, y: d.y, dx: 1, dy: 0, l: 4, b: 4 };
function auf(p, typ, arm, r, wunsch = 0) { const o = p.ort(arm, r, 12), d = p.neu(typ, o.x, o.y); if (d.arm !== arm || d.seite !== 'rein') melden('steht nicht auf seiner Spur', typ, arm, r); if (wunsch) p.wuenschen(d, wunsch); return d; }
function schild(p, nr, arm, r = 50) { const o = p.ort(arm, r, 35), d = p.neu(nr, o.x, o.y); if (d.arm !== arm) melden('Schild gilt nicht', nr, arm); return d; }

// Läuft durch, prüft ständig und merkt sich, wer wann in die Kreuzung einfährt
function lauf(p, name, sekunden = 150, jeSchritt) {
  const ein = [], tor = new Map(), stand = new Set(); p.lauf = { ein, laengste: 0 };
  for (let i = 0; i < sekunden * 60; i++) {
    const vorher = new Map(p.dinge.filter(d => d.u).map(d => [d, [d.u.ort.x, d.u.ort.y]]));
    if (jeSchritt) jeSchritt(p, i * dt);
    if (p.umgebaut) { p.umgebaut = false; for (const d of p.dinge) if (d.u && [...d.u.durch].some(t => t.knoten === 'S')) tor.has(d) || (tor.set(d, i * dt), ein.push(d)); } // durfte schon vorher einfahren
    p.schritt(dt);
    for (const d of p.dinge) {
      const u = d.u; if (!u || d.stand !== 'faehrt') continue;
      const t = u.weg.tore.find(t => t.knoten === 'S'); if (!t) continue;
      const spitze = u.s + u.typ.laenge / 2;
      if (u.v === 0 && t.s - spitze < 3 && t.s - spitze > -1) stand.add(d);
      if (!tor.has(d) && spitze > t.s + 0.5) {
        tor.set(d, i * dt); ein.push(d);
        if (p.regeln && p.ampel && p.farbe(d.arm) === 'rot') melden(name, 'bei Rot gefahren', d.typ, ARME[d.arm]);
        if (p.regeln && !p.ampel && p.schildAn(d.arm) === '206' && !stand.has(d)) melden(name, 'am Stoppschild nicht gehalten', d.typ, ARME[d.arm]);
      }
      if (vorher.has(d) && Math.hypot(u.ort.x - vorher.get(d)[0], u.ort.y - vorher.get(d)[1]) > 3.5) melden(name, 'Sprung', d.typ);
    }
    if (p.regeln && i % 3 === 0) {
      const da = p.dinge.filter(d => (d.art === 'fahrzeug' && d.u || d.art === 'fuss') && d.stand !== 'weg');
      for (let a = 0; a < da.length; a++) for (let b = a + 1; b < da.length; b++) {
        const A = da[a], B = da[b]; if (A.art === 'fuss' && B.art === 'fuss' || A.stand === 'steht' && B.stand === 'steht' || Math.hypot(A.x - B.x, A.y - B.y) > 60) continue;
        const k = 'x' + B.nr; if ((A.gemeldet ||= {})[k]) continue;
        if (!getrennt(ecken(flaeche(A)), ecken(flaeche(B)))) { A.gemeldet[k] = 1; melden(name, 'Berührung', (i * dt).toFixed(1), beschreibe(A), '|', beschreibe(B)); }
      }
    }
    if (!p.faehrt) { p.lauf.dauer = i * dt; return p.lauf; }
  }
  melden(name, 'steckt fest', p.dinge.filter(d => d.stand === 'faehrt').map(beschreibe).join(' | '));
  return p.lauf;
}
const beschreibe = d => `${d.typ} ${ARME[d.arm] || ''} ${d.seite || ''} ${d.art === 'fuss' ? d.winkel + ' ' + JSON.stringify(d.tor) : d.wunsch} @${Math.round(d.x)},${Math.round(d.y)}`;

// ---------- feste Fälle: [Name, aufstellen, Reihenfolge]
const FAELLE = [
  ['Rechts vor links', p => [auf(p, 'auto', SUED, 80), auf(p, 'auto', OST, 80)], [1, 0]],
  ['Rechts vor links, von links', p => [auf(p, 'auto', SUED, 80), auf(p, 'auto', WEST, 80)], [0, 1]],
  ['Rechts vor links gilt auch für das Rad', p => [auf(p, 'auto', SUED, 80), auf(p, 'fuchs', OST, 60)], [1, 0]],
  ['Vorfahrt gewähren', p => { schild(p, '205', OST); schild(p, '205', WEST); schild(p, '306', SUED); schild(p, '306', NORD); return [auf(p, 'auto', OST, 60), auf(p, 'auto', SUED, 90)]; }, [1, 0]],
  ['Stoppschild', p => { schild(p, '206', OST); schild(p, '301', SUED); return [auf(p, 'auto', OST, 60), auf(p, 'auto', SUED, 100)]; }, [1, 0]],
  ['Stoppschild allein auf der Straße', p => { schild(p, '206', OST); return [auf(p, 'auto', OST, 90)]; }, [0]],
  ['Linksabbieger wartet auf Gegenverkehr', p => [auf(p, 'auto', SUED, 60, LINKS), auf(p, 'auto', NORD, 80)], [1, 0]],
  ['Linksabbieger auf der Vorfahrtstraße wartet', p => { schild(p, '306', SUED); schild(p, '306', NORD); schild(p, '205', OST); schild(p, '205', WEST); return [auf(p, 'auto', SUED, 60, LINKS), auf(p, 'fuchs', NORD, 70), auf(p, 'auto', WEST, 60)]; }, [1, 0, 2]],
  ['Beide biegen rechts ab', p => [auf(p, 'auto', SUED, 70, RECHTS), auf(p, 'auto', NORD, 70, RECHTS)], null],
  ['Vier zugleich', p => [0, 1, 2, 3].map(a => auf(p, 'auto', a, 70)), null]
];
for (const [name, bau, soll] of FAELLE) {
  const p = new Platz({ zufall }), d = bau(p); p.alleLos(); const l = lauf(p, name, 60), ist = l.ein.map(e => d.indexOf(e));
  if (soll && String(ist) !== String(soll)) melden(name, 'Reihenfolge', ist, 'statt', soll);
  if (ist.length !== d.length) melden(name, 'nicht alle gefahren', ist);
}
{ // Rot halten, dann umschalten
  const p = new Platz({ zufall }); p.neu('ampel', 40, 45); const s = auf(p, 'auto', SUED, 90), o = auf(p, 'auto', OST, 90), ped = p.neu('fuss', 31, 44); ped.gedreht = true; ped.winkel = 270; p.einordnen(ped);
  if (p.farbe(SUED) !== 'rot' || p.farbe(OST) !== 'gruen') melden('Ampel', 'Anfang', p.farbe(SUED), p.farbe(OST));
  p.alleLos(); let farben = '';
  lauf(p, 'Ampel', 60, (p, t) => {
    if (t > 5.99 && t < 6.01) { if (s.u.v !== 0 || Math.abs(s.y - 14.5 - 50) > 1) melden('Ampel', 'steht nicht an der Haltlinie', s.u.v, s.y); if (o.stand === 'faehrt' && o.x > -100) melden('Ampel', 'Grün wartet'); p.ampelStellen(SUED, 'gruen'); }
    const f = p.farbe(SUED) + '/' + p.farbe(OST); if (!farben.endsWith(f)) farben += ' ' + f;
  });
  if (farben.trim() !== 'rot/gruen rot/gelb rot/rot rotgelb/rot gruen/rot') melden('Ampel', 'Farben', farben);
}
{ // Zebrastreifen: Das Auto wartet, bis der Fußgänger drüben ist
  const p = new Platz({ zufall }), z = p.neu('350', 5, 101), a = auf(p, 'auto', SUED, 160), f = p.neu('fuss', 36, 104); p.alleLos(); let vorbei = false;
  if (z.arm !== SUED || !f.tor || f.tor.art !== 'zebra') melden('Zebrastreifen', 'nicht erkannt', f);
  lauf(p, 'Zebrastreifen', 60, () => { if (a.stand === 'faehrt' && a.y < 110 && f.s < f.tor.drueben - 6) vorbei = true; }); if (vorbei) melden('Zebrastreifen', 'Auto fährt zuerst');
}
{ // Abbieger lässt den Fußgänger hinüber
  const p = new Platz({ zufall }), a = auf(p, 'auto', SUED, 60, RECHTS), f = p.neu('fuss', 31, 34); f.gedreht = true; f.winkel = 0; p.einordnen(f); p.alleLos(); let falsch = false;
  lauf(p, 'Abbieger', 60, () => { if (a.stand === 'faehrt' && a.x > 30 && f.s < f.tor.drueben - 6) falsch = true; }); if (falsch) melden('Abbieger', 'Auto fährt vor dem Fußgänger');
}
{ // Regeln aus: alle fahren sofort durch
  const p = new Platz({ zufall }); p.neu('ampel', 40, 45); p.regeln = false; [0, 1, 2, 3].forEach(a => auf(p, 'auto', a, 90)); p.alleLos(); const l = lauf(p, 'Regeln aus', 20); if (l.ein.length !== 4 || l.dauer > 12) melden('Regeln aus', l.ein.length, l.dauer);
}
console.log(`${FAELLE.length + 4} feste Fälle, Fehler bisher ${fehler}`);

// ---------- zufällige Kreuzungen
function umbauen(p) {
  const was = zufall(), ampel = p.dinge.find(d => d.art === 'ampel'), schilder = p.dinge.filter(d => d.art === 'schild');
  if (ampel && was < 0.4) p.weg(ampel); else if (ampel) p.ampelAuto(true);
  else if (was < 0.4) { const z = p.dinge.find(d => d.art === 'zebra'); if (z) p.weg(z); p.neu('ampel', wahl([-45, 45]), wahl([-45, 45])); p.ampelAuto(true); }
  else if (was < 0.55 && p.dinge.some(d => d.art === 'zebra')) { const o = p.ort(wahl([0, 1, 2, 3]), 90 + zufall() * 50, 0); p.bewegen(p.dinge.find(d => d.art === 'zebra'), o.x, o.y); }
  else if (was < 0.7 && schilder.length) p.weg(wahl(schilder));
  else { const o = p.ort(wahl([0, 1, 2, 3]), 60, 46); p.neu(wahl(['205', '206', '306']), o.x, o.y); }
}
let laengste = 0, summe = 0;
for (let n = 0; n < anzahl; n++) {
  const p = new Platz({ zufall }), art = n % 4, start = saat;
  if (art === 1) { const d = p.neu('ampel', wahl([-45, 45]), wahl([-45, 45])); p.ampelAuto(true); if (!d) melden('ampel'); }
  if (art === 2) { const h = wahl([0, 1]); for (const a of [0, 1, 2, 3]) schild(p, a % 2 === h ? wahl(['301', '306']) : wahl(['205', '206']), a, 50 + zufall() * 60); }
  if (art === 3) for (const a of [0, 1, 2, 3]) if (zufall() < 0.4) schild(p, wahl(['205', '206', '301', '306']), a, 50 + zufall() * 60);
  if (zufall() < 0.5 && !p.ampel) { const o = p.ort(wahl([0, 1, 2, 3]), 90 + zufall() * 50, 0); p.neu('zebra', o.x, o.y); }
  if (p.ampel && (p.neu('zebra', 0, 110) || p.zebraAn(SUED))) melden('Zebrastreifen neben der Ampel');
  for (const a of [0, 1, 2, 3]) { let r = 50 + zufall() * 40; while (r < 260 && zufall() < 0.6) { const typ = wahl(['auto', 'auto', 'fuchs', 'rad', 'transporter', 'lkw']); if (r > 50) r += 22; auf(p, typ, a, r, wahl([-1, 0, 0, 1])); r += 34 + zufall() * 50; } }
  for (let k = Math.floor(zufall() * 4); k > 0; k--) { const a = wahl([0, 1, 2, 3]), o = p.ort(a, 28 + zufall() * 130, wahl([-33, 33])), d = p.neu('fuss', o.x, o.y); while (zufall() < 0.4) p.drehen(d); }
  // Wer beim Aufstellen übereinandersteht, zählt nicht
  const da = p.dinge.filter(d => d.art === 'fahrzeug' || d.art === 'fuss'); let eng = false;
  for (const A of da) for (const B of da) if (A.nr < B.nr && !getrennt(ecken(flaeche(A)), ecken(flaeche(B)))) eng = true;
  if (eng) continue;
  // In jedem dritten Lauf wird unterwegs umgebaut: Ampel hin oder weg, von Hand geschaltet, Schilder dazu oder weg
  const umbau = n % 12 > 7 ? [4 + zufall() * 6, 12 + zufall() * 8] : [];
  p.alleLos(); const vorher = fehler, l = lauf(p, (umbau.length ? 'Umbau ' : 'Zufall ') + n, 240, umbau.length && ((p, t) => { if (umbau.length && t > umbau[0]) { umbau.shift(); umbauen(p); p.umgebaut = true; } })); summe++;
  if (fehler > vorher && fehler < 25) console.log('   ', 'Startzahl', start, 'Schilder', [0, 1, 2, 3].map(a => p.schildAn(a)), 'Ampel', !!p.ampel, 'Zebra', [0, 1, 2, 3].map(a => p.zebraAn(a)));
  if (l.dauer > laengste) laengste = l.dauer;
}
console.log(`${summe} zufällige Kreuzungen, längste ${laengste.toFixed(0)} s, Fehler ${fehler}`);
process.exitCode = fehler ? 1 : 0;
