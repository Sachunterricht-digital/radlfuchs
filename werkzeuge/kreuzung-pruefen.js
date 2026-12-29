/* Prüft die Ampelkreuzung Zeile für Zeile gegen die abgestimmte Tabelle.
   Aufruf: node werkzeuge/kreuzung-pruefen.js [Minuten] [Startzahl] */
require('../app/js/verkehr.js'); require('../app/js/kreuzung.js');
const { Kreuzung, DAUER } = globalThis.RadlKreuzung;
const minuten = +(process.argv[2] || 400); let saat = +(process.argv[3] || 1);
const zufall = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
// Lange, zufällige Pausen, damit jede Ankunftszeit vorkommt. Die Tabelle steht hier absichtlich noch einmal, unabhängig vom Programm
const TABELLE = [['gruen', 'rot', 9], ['gelb', 'rot', 3], ['rot', 'rot', 2], ['rot', 'rotgelb', 1], ['rot', 'gruen', 9], ['rot', 'gelb', 3], ['rot', 'rot', 2], ['rotgelb', 'rot', 1]];
const k = new Kreuzung({ zufall, pause: [1, 28] }), dt = 1 / 60, fehler = new Map(), gesehen = new Map();
const f = t => fehler.set(t, (fehler.get(t) || 0) + 1), g = t => gesehen.set(t, (gesehen.get(t) || 0) + 1);
const kasten = u => { const o = u.ort, l = u.typ.laenge / 2, b = u.typ.breite / 2; return Math.abs(o.dx) > 0.5 ? [o.x - l, o.x + l, o.y - b, o.y + b] : [o.x - b, o.x + b, o.y - l, o.y + l]; };
let zeile = k.schrittNr, seit = 0; const merk = new Map();
for (let i = 0; i < minuten * 3600; i++) {
  const vorher = new Map(k.verkehr.alle.map(u => [u, { spitze: u.s + u.typ.laenge / 2, v: u.v }]));
  const altZeile = k.schrittNr;
  k.schritt(dt); seit += dt;
  const n = k.schrittNr, a = k.ampel, [sollF, sollA] = TABELLE[n];
  if (a.fuchs !== sollF || a.auto !== sollA) f(`Zeile ${n + 1}: Ampel zeigt ${a.fuchs}/${a.auto}`);
  if (n !== altZeile) {
    if (n !== (altZeile + 1) % 8) f(`Zeile ${altZeile + 1} springt zu ${n + 1}`);
    if (Math.abs(seit - TABELLE[altZeile][2]) > 0.05) f(`Zeile ${altZeile + 1} dauert ${seit.toFixed(2)} s`);
    seit = 0; g('Zeile ' + (n + 1));
  }
  if (a.fuchs !== 'rot' && a.auto !== 'rot') f('Beide dürfen gleichzeitig fahren');
  const p = k.fussgaenger;
  if (p.nebenFuchs && (a.fuchs !== 'gruen' || a.auto !== 'rot') || p.nebenAuto && (a.auto !== 'gruen' || a.fuchs !== 'rot')) f('Fußgängerampel passt nicht');
  for (const u of k.verkehr.alle) {
    const farbe = a[u.name], alt = vorher.get(u), linie = u.tor.s, spitze = u.s + u.typ.laenge / 2;
    if (!alt) continue;
    const m = merk.get(u) || {}; merk.set(u, m);
    // Beim Umschalten auf Gelb: Könnte das Fahrzeug noch sicher anhalten?
    if (farbe === 'gelb' && m.farbe === 'gruen' && alt.spitze < linie) m.kannHalten = linie - alt.spitze > alt.v * alt.v / (2 * u.typ.b * 0.62) + 6;
    if (alt.spitze < linie && spitze >= linie) { // fährt über die Haltlinie
      g(`${u.name} fährt bei ${farbe} los oder durch`);
      if (farbe === 'rot' || farbe === 'rotgelb') f(`${u.name} überfährt die Haltlinie bei ${farbe}`);
      if (farbe === 'gelb' && m.kannHalten) f(`${u.name} fährt bei Gelb durch, obwohl er halten könnte`);
    }
    if (farbe !== 'gruen' && u.v === 0 && spitze < linie + 0.5) { if (!m.stand) { m.stand = true; g(`${u.name} wartet an der Haltlinie`); if (linie - spitze > 8) f(`${u.name} hält ${(linie - spitze).toFixed(1)} Einheiten zu früh`); if (m.kannHalten) g(`${u.name} hält bei Gelb an`); } }
    // Bei Grün und freier Kreuzung muss es losgehen
    const andere = k.verkehr.alle.find(w => w !== u), frei = !andere || !andere.durch.has(andere.tor) || andere.s - andere.typ.laenge / 2 > andere.tor.ende + 3;
    m.gruen = farbe === 'gruen' && frei && u.v === 0 ? (m.gruen || 0) + dt : 0;
    if (m.gruen > 1) f(`${u.name} bleibt bei Grün stehen`);
    if (farbe === 'gruen' && !frei && u.v === 0) g(`${u.name} hat Grün und lässt die Kreuzung erst frei werden`);
    m.farbe = farbe;
  }
  if (k.fuchs && k.auto) { const A = kasten(k.fuchs), B = kasten(k.auto); if (A[0] < B[1] && B[0] < A[1] && A[2] < B[3] && B[2] < A[3]) f('Fuchs und Auto berühren sich'); }
}
for (const t of ['fuchs hält bei Gelb an', 'auto hält bei Gelb an', 'fuchs fährt bei gelb los oder durch', 'auto fährt bei gelb los oder durch', 'fuchs wartet an der Haltlinie', 'auto wartet an der Haltlinie']) if (!gesehen.has(t)) f('Nie vorgekommen: ' + t);
console.log(`${minuten} simulierte Minuten, Startzahl ${process.argv[3] || 1}`);
for (const [t, n] of [...gesehen].sort()) console.log('  ', t + ':', n);
console.log(fehler.size ? 'FEHLER' : 'Alle Zeilen der Tabelle eingehalten');
for (const [t, n] of fehler) console.log('  ', t + ':', n);
process.exitCode = fehler.size ? 1 : 0;
