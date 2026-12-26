/* Prüft das Freie Feld ohne Browser: feste Fälle nach der Tabelle in WORKING.md, danach zufällig aufgestellte Straßen.
   Aufruf: node werkzeuge/platz-pruefen.js [Anzahl] [Startzahl] [Straße] */
require('../app/js/verkehr.js'); require('../app/js/platz.js');
const { Platz, SZENEN, HINAUS, ARME, RAND, ZEBRA_HALB, KREIS } = globalThis.RadlPlatz;
const anzahl = +(process.argv[2] || 400); let saat = +(process.argv[3] || 1);
const zufall = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; }, wahl = l => l[Math.floor(zufall() * l.length)];
const NORD = 0, OST = 1, SUED = 2, WEST = 3, LINKS = -1, GERADE = 0, RECHTS = 1, dt = 1 / 60;
let fehler = 0; const melden = (...a) => { if (++fehler <= 25) console.log('FEHLER', ...a); };

const ecken = o => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [o.x + o.dx * o.l * a - o.dy * o.b * b, o.y + o.dy * o.l * a + o.dx * o.b * b]);
const getrennt = (A, B) => [A, B].some(P => P.some((p, i) => { const q = P[(i + 1) % 4], nx = q[1] - p[1], ny = p[0] - q[0], a = A.map(r => r[0] * nx + r[1] * ny), b = B.map(r => r[0] * nx + r[1] * ny); return Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a); }));
const flaeche = d => d.art === 'parkt' ? { x: d.x, y: d.y, dx: d.dir, dy: 0, l: 13.5, b: 7 } : d.u ? { ...d.u.ort, l: d.u.typ.laenge / 2 - 1, b: d.u.typ.breite / 2 - 1 } : { x: d.x, y: d.y, dx: 1, dy: 0, l: 4, b: 4 };
function auf(p, typ, arm, r, wunsch = 0) { const o = p.ort(arm, r, 12), d = p.neu(typ, o.x, o.y); if (d.arm !== arm || d.seite !== 'rein') melden('steht nicht auf seiner Spur', typ, arm, r); if (wunsch) p.wuenschen(d, wunsch); return d; }
function schild(p, nr, arm, r = 50) { const o = p.ort(arm, r, 35), d = p.neu(nr, o.x, o.y); if (d.arm !== arm || p.schildAn(arm) !== nr) melden('Schild gilt nicht', nr, arm, d.typen); return d; }

// Niemand steht auf dem Zebrastreifen, fährt über die Mittelinsel oder läuft ohne Vorrang auf der Fahrbahn
const einmal = (d, was) => { if ((d.gemeldet ||= {})[was]) return false; return d.gemeldet[was] = 1; };
function genauer(p, name, d, t) {
  if (d.stand !== 'faehrt') return;
  if (d.art === 'fuss') { const w = p.strasseBei(d.x, d.y), halb = p.sz.kreis && w.laengs < 180 ? KREIS.halb : RAND; if (!d.quert && !(d.tore[0] && d.tore[0].halb) && Math.abs(w.quer) < halb && w.laengs > (p.sz.gerade ? -999 : RAND) && einmal(d, 'fahrbahn')) melden(name, 'läuft auf der Fahrbahn', beschreibe(d)); return; }
  if (!d.u) return;
  const e = ecken(flaeche(d));
  if (p.sz.kreis && e.some(q => Math.hypot(...q) < 43) && einmal(d, 'insel')) melden(name, 'über die Mittelinsel', beschreibe(d));
  if (d.u.v > 0 || d.u.wartet < 0.5 || p.warUmbau || !p.regeln) return; // nach einem Umbau kann der Streifen unter einem Fahrzeug liegen
  for (const arm of p.sz.gerade ? [1] : p.sz.arme) { const z = p.zebraAn(arm); if (z === null) continue;
    const l = e.map(q => q[0] * HINAUS[arm][0] + q[1] * HINAUS[arm][1]), q = e.map(q => Math.abs(q[0] * HINAUS[arm][1] - q[1] * HINAUS[arm][0]));
    if (Math.min(...q) < RAND && Math.max(...l) > z - ZEBRA_HALB && Math.min(...l) < z + ZEBRA_HALB && einmal(d, 'zebra')) { p.aufZebra = (p.aufZebra || 0) + 1; melden(name, 'steht auf dem Zebrastreifen', t.toFixed(1), beschreibe(d), 'Zebra', z, d.u.warteAn ? d.u.warteAn.knoten : 'frei', p.dinge.filter(e => e !== d && e.stand === 'faehrt' && Math.hypot(e.x - d.x, e.y - d.y) < 90).map(beschreibe).join(' | ')); } }
}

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
      const da = p.dinge.filter(d => (d.art === 'fahrzeug' && d.u || d.art === 'fuss' || d.art === 'parkt') && d.stand !== 'weg');
      for (const d of da) genauer(p, name, d, i * dt);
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
const beschreibe = d => `${d.typ} ${ARME[d.arm] || ''} ${d.seite || ''} ${d.art === 'fuss' ? d.winkel + ' ' + JSON.stringify(d.tore) : d.wunsch} @${Math.round(d.x)},${Math.round(d.y)}`;

// ---------- feste Fälle: [Name, aufstellen, Reihenfolge]
const FAELLE = [
  ['Rechts vor links', p => [auf(p, 'auto', SUED, 80), auf(p, 'auto', OST, 80)], [1, 0]],
  ...[55, 78, 90, 110, 150].map(r => ['Rechts vor links, Fuchs steht näher, Auto bei ' + r, p => [auf(p, 'fuchs', SUED, 51), auf(p, 'auto', OST, r)], [1, 0]]),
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
    if (t > 5.99 && t < 6.01) { if (s.u.v !== 0 || Math.abs(s.y - 14.5 - 66) > 1) melden('Ampel', 'steht nicht an der Haltlinie', s.u.v, s.y); if (o.stand === 'faehrt' && o.x > -100) melden('Ampel', 'Grün wartet'); p.ampelStellen(SUED, 'gruen'); }
    const f = p.farbe(SUED) + '/' + p.farbe(OST); if (!farben.endsWith(f)) farben += ' ' + f;
  });
  if (farben.trim() !== 'rot/gruen rot/gelb rot/rot rotgelb/rot gruen/rot') melden('Ampel', 'Farben', farben);
}
{ // Zebrastreifen: Das Auto wartet, bis der Fußgänger drüben ist
  const p = new Platz({ zufall }), z = p.neu('zebra', 5, 104), a = auf(p, 'auto', SUED, 160), f = p.neu('fuss', 36, 104); p.alleLos(); let vorbei = false;
  if (z.arm !== SUED || !f.tore[0] || f.tore[0].art !== 'zebra') melden('Zebrastreifen', 'nicht erkannt', f);
  lauf(p, 'Zebrastreifen', 60, () => { if (a.stand === 'faehrt' && a.y < 110 && f.tore[0] && f.s < f.tore[0].drueben - 6) vorbei = true; }); if (vorbei) melden('Zebrastreifen', 'Auto fährt zuerst');
}
{ // Abbieger lässt den Fußgänger hinüber
  const p = new Platz({ zufall }), a = auf(p, 'auto', SUED, 60, RECHTS), f = p.neu('fuss', 31, 34); f.gedreht = true; f.winkel = 0; p.einordnen(f); p.alleLos(); let falsch = false;
  lauf(p, 'Abbieger', 60, () => { if (a.stand === 'faehrt' && a.x > 30 && f.tore[0] && f.s < f.tore[0].drueben - 6) falsch = true; }); if (falsch) melden('Abbieger', 'Auto fährt vor dem Fußgänger');
}
{ // Regeln aus: alle fahren sofort durch
  const p = new Platz({ zufall }); p.neu('ampel', 40, 45); p.regeln = false; [0, 1, 2, 3].forEach(a => auf(p, 'auto', a, 90)); p.alleLos(); const l = lauf(p, 'Regeln aus', 20); if (l.ein.length !== 4 || l.dauer > 12) melden('Regeln aus', l.ein.length, l.dauer);
}
{ // Schilder gehören zusammen: Zu jedem Vorfahrtsschild kommt das passende auf der kreuzenden Straße
  const p = new Platz({ zufall }), soll = (...t) => { const ist = [0, 1, 2, 3].map(a => p.schildAn(a)); if (String(ist) !== String(t)) melden('Beschilderung', ist, 'statt', t); };
  schild(p, '205', OST); soll('306', '205', '306', '205'); schild(p, '206', WEST); soll('306', '205', '306', '206'); schild(p, '301', SUED); soll('301', '205', '301', '206'); schild(p, '306', OST); soll('205', '306', '205', '306');
  p.szeneSetzen('einmuendung'); p.neu('306', 0, 60); soll(undefined, '306', '205', '306'); p.neu('206', 60, -40); soll(undefined, '306', '206', '306');
}
{ // Gerade Straße: Vorbeifahren am parkenden Auto, der Gegenverkehr fährt zuerst (StVO § 6)
  for (const typ of ['auto', 'fuchs', 'rad', 'transporter', 'lkw']) for (const dir of [1, -1]) {
    const p = new Platz({ zufall, szene: 'gerade' }), h = p.neu('parkt', 0, 15 * dir), a = p.neu(typ, -130 * dir, 12 * dir), b = p.neu('auto', 170 * dir, -12 * dir); p.alleLos(); let falsch = false, versetzt = 0;
    lauf(p, 'Parkendes Auto ' + typ, 60, () => { if (a.stand === 'faehrt') { versetzt = Math.min(versetzt, a.y * dir); if (a.y * dir < 5 && b.stand === 'faehrt' && b.x * dir > -80) falsch = true; } });
    if (falsch) melden('Parkendes Auto', typ, 'fährt vor dem Gegenverkehr'); if (versetzt > -2) melden('Parkendes Auto', typ, 'zu dicht vorbei', versetzt); if (p.neu('zebra', 50, 0)) melden('Zebrastreifen neben dem parkenden Auto');
  }
}
{ // Kreisverkehr: Wer im Kreis fährt, hat Vorfahrt. Fußgänger gehen in zwei Abschnitten
  const p = new Platz({ zufall, szene: 'kreisverkehr' }), a = p.neu('auto', 12, 200), f = p.neu('fuss', 50, 135), g = p.neu('fuss', -50, 135); p.alleLos(); let vorbei = false;
  if (f.tore.length !== 2 || g.tore.length !== 2) melden('Kreisverkehr', 'Abschnitte', f.tore, g.tore);
  lauf(p, 'Kreisverkehr mit Fußgängern', 60, () => { if (a.stand === 'faehrt' && a.y < 150 && a.y > 100 && f.tore.length === 2) vorbei = true; }); if (vorbei) melden('Kreisverkehr', 'Auto fährt vor dem Fußgänger');
  for (const typ of ['auto', 'fuchs', 'lkw']) for (const w of [-1, 0, 1]) { const q = new Platz({ zufall, szene: 'kreisverkehr' }), d = q.neu(typ, 12, 200); q.wuenschen(d, w); q.alleLos(); let ort; lauf(q, 'Ausfahrt', 60, () => { if (d.stand === 'faehrt') ort = [d.x, d.y]; }); const [hx, hy] = HINAUS[(SUED + (w < 0 ? 1 : w ? 3 : 2)) % 4]; if (ort[0] * hx + ort[1] * hy < 400) melden('Kreisverkehr', typ, 'falsche Ausfahrt', w, ort); }
}
{ // Vorfahrt behalten: Wer sie hat, kommt so schnell durch, als wäre er allein. Alle starten gemeinsam aus dem Stand
  const durch = (szene, schilder, teile) => {
    const p = new Platz({ zufall, szene }); for (const [nr, arm] of schilder) schild(p, nr, arm);
    const d = teile.map(([typ, arm, r, wunsch]) => auf(p, typ, arm, r, wunsch)), letzter = d[d.length - 1]; p.alleLos();
    for (let i = 0; i < 3600; i++) { p.schritt(dt); const u = letzter.u, t = u.weg.tore.find(t => t.knoten === 'S'); if (letzter.stand !== 'faehrt' || u.s - u.typ.laenge / 2 > t.ende) return i * dt; }
    return Infinity;
  };
  const LAGEN = [ // Szene, Schilder, wer warten muss (Arm, Wunsch), wer Vorfahrt hat
    ['rechts vor links', 'kreuzung', [], SUED, GERADE, OST, GERADE], ['rechts vor links, Linksabbieger', 'kreuzung', [], SUED, LINKS, OST, GERADE],
    ['Vorfahrt gewähren', 'kreuzung', [['205', SUED], ['306', OST]], SUED, GERADE, WEST, GERADE], ['Linksabbieger und Gegenverkehr', 'kreuzung', [], SUED, LINKS, NORD, GERADE],
    ['Einmündung, rechts vor links', 'einmuendung', [], WEST, GERADE, SUED, LINKS], ['Einmündung, Vorfahrt gewähren', 'einmuendung', [['205', SUED]], SUED, LINKS, WEST, GERADE]
  ], typen = ['fuchs', 'rad', 'auto', 'transporter', 'lkw']; let faelle = 0;
  for (const [name, szene, schilder, armA, wA, armB, wB] of LAGEN) for (const b of typen) for (let q = 45; q <= 230; q += 15) {
    const allein = durch(szene, schilder, [[b, armB, q, wB]]);
    for (const a of typen) for (const r of [45, 65, 90, 120]) { faelle++; const mehr = durch(szene, schilder, [[a, armA, r, wA], [b, armB, q, wB]]) - allein; if (mehr > 1) melden('Vorfahrt genommen', name, a, 'bei', r, 'bremst', b, 'bei', q, 'um', mehr.toFixed(1), 's'); }
  }
  console.log(`Vorfahrt behalten: ${faelle} Aufstellungen geprüft`);
}
console.log(`feste Fälle fertig, Fehler bisher ${fehler}`);

// ---------- zufällig aufgestellt, alle vier Straßen
const TYPEN = ['auto', 'auto', 'fuchs', 'rad', 'transporter', 'lkw'], ueber = (A, B) => !getrennt(ecken(flaeche(A)), ecken(flaeche(B)));
function umbauen(p) {
  const was = zufall(), arm = wahl(p.sz.arme), ampel = p.finde('ampel'), zebra = p.finde('zebra'), o = p.ort(arm, 90 + zufall() * 50, 0);
  if (p.sz.kreis) return;
  if (p.sz.gerade) { if (zebra && was < 0.4) p.weg(zebra); else p.neu('zebra', o.x, 0); return; }
  if (ampel && was < 0.4) p.weg(ampel); else if (ampel) p.ampelAuto(true);
  else if (was < 0.4) { if (zebra) p.weg(zebra); p.neu('ampel', wahl([-45, 45]), wahl([-45, 45])); p.ampelAuto(true); }
  else if (was < 0.55 && zebra) p.bewegen(zebra, o.x, o.y);
  else if (was < 0.7 && p.finde('schild')) p.weg(p.finde('schild'));
  else { const q = p.ort(arm, 60, 46); p.neu(wahl(['205', '206', '306']), q.x, q.y); }
}
for (const szene of process.argv[4] ? [process.argv[4]] : Object.keys(SZENEN)) {
  let laengste = 0, summe = 0, fahrer = 0; const anfang = fehler;
  for (let n = 0; n < anzahl; n++) {
    const p = new Platz({ zufall, szene }), art = n % 4, start = saat, { sz } = p, arme = sz.arme;
    if (sz.schilder.length) {
      if (art === 1) { p.neu('ampel', wahl([-45, 45]), wahl([-45, 45])); p.ampelAuto(true); }
      if (art > 1) for (let i = art; i > 1; i--) { const o = p.ort(wahl(arme), 60, 46); p.neu(wahl(['301', '306', '205', '206', '206']), o.x, o.y); }
    }
    if (sz.gerade && art === 1) p.neu('parkt', -130 + zufall() * 200, wahl([-9, 9]));
    if (zufall() < 0.6 && p.darf('zebra')) { const o = p.ort(wahl(arme), 90 + zufall() * 50, 0); p.neu('zebra', o.x, o.y); }
    if (p.ampel && (p.neu('zebra', 0, 110) || p.zebraAn(SUED) !== null)) melden('Zebrastreifen neben der Ampel');
    // Fahrzeuge an zufälligen Stellen, jedes rastet auf seiner Spur ein. Was übereinander stünde, bleibt weg
    for (let k = 2 + Math.floor(zufall() * 9); k > 0; k--) {
      const fuss = zufall() < 0.25, a = wahl(arme), o = p.ort(a, sz.gerade ? zufall() * 330 - 20 : 30 + zufall() * 230, fuss ? wahl([-1, 1]) * (32 + zufall() * 20) : wahl([12, 12, 12, -12])), d = p.neu(fuss ? 'fuss' : wahl(TYPEN), o.x, o.y);
      if (d.art === 'fahrzeug' && p.wuensche(d).length) p.wuenschen(d, wahl(p.wuensche(d))); while (zufall() < 0.3) p.drehen(d);
      if (p.dinge.some(e => e !== d && (e.art === 'fahrzeug' || e.art === 'fuss' || e.art === 'parkt') && ueber(d, e))) p.weg(d); else fahrer++;
    }
    // In jedem dritten Lauf wird unterwegs umgebaut: Ampel hin oder weg, von Hand geschaltet, Schilder dazu oder weg
    const umbau = n % 12 > 7 ? [4 + zufall() * 6, 12 + zufall() * 8] : [];
    p.alleLos(); const vorher = fehler, l = lauf(p, szene + (umbau.length ? ' Umbau ' : ' Zufall ') + n, 300, umbau.length && ((p, t) => { if (umbau.length && t > umbau[0]) { umbau.shift(); umbauen(p); p.umgebaut = p.warUmbau = true; } })); summe++;
    if (fehler > vorher && fehler < 25) console.log('   ', 'Startzahl', start, 'Schilder', arme.map(a => p.schildAn(a)), 'Ampel', !!p.ampel, 'Zebra', arme.map(a => p.zebraAn(a)));
    if (l.dauer > laengste) laengste = l.dauer;
  }
  console.log(`${szene}: ${summe} Läufe, ${fahrer} Verkehrsteilnehmer, längster ${laengste.toFixed(0)} s, Fehler ${fehler - anfang}`);
}
process.exitCode = fehler ? 1 : 0;
