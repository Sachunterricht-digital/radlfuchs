/* Station 14 Übungsfahrt: sucht, wo und wann die anderen Räder dazukommen, sodass an jeder Stelle genau die gewünschte Verkehrslage entsteht.
   Aufruf: node werkzeuge/uebungsfahrt-suchen.cjs [Startzahl] [Sekunden] [Zahl der Räder nur zum Anschauen] [schon gefundene Räder als JSON] [für so viele Stellen reichen sie]. Das Ergebnis kommt in RAEDER in app/js/uebungsfahrt-platz.js */
const { pruefen, NAMEN, LAGE, Fahrt } = require('./uebungsfahrt-rechnen.cjs'); let saat = (+process.argv[2] || 1) * 7919 + 1; const z = () => (saat = saat * 16807 % 2147483647) / 2147483647, wahl = l => l[Math.floor(z() * l.length)];
const muster = new Fahrt([]), V = muster.V, ENDE = Date.now() + 1000 * (+process.argv[3] || 60), NOETIG = NAMEN.filter(n => LAGE[n].wer), START = pruefen([], 99, true).zeiten;
const ANKUNFT = { links: ['kN+', 'oben-'], gegen: ['untenL+', 'obenL+'], kreis: [['kN-', 'hO+'], ['kN-', 'kS+'], ['hO-', 'kS+']], schild: ['kS+', 'untenR-'], rechts: ['hW-', 'untenL-'], hindernis: ['obenL-', 'untenL-'] };
const ABSTAND = { links: 8, gegen: 22, kreis: -58, schild: 8, rechts: 20, hindernis: 75 }; // so weit vor dem Tor soll das Rad stehen
const davor = k => Object.keys(V.RICHTUNG).filter(n => V.RICHTUNG[n].nach === V.RICHTUNG[k].von && n !== V.RICHTUNG[k].gegen), danach = k => muster.raus[k].map(n => n[0]);
const passt = (k, d) => d > V.RICHTUNG[k].trimA + 15 && d < V.RICHTUNG[k].laenge - V.RICHTUNG[k].trimB - 42;
const warum = {}, merke = t => { warum[t] = (warum[t] || 0) + 1; };
const eintrag = (von, bis, weg, d) => [von, bis, weg[0], Math.round(d), ...weg.slice(1)];

function rad(name) { // rückwärts von der Stelle aus bis zu dem Moment, in dem das Rad dazukommt
  let a = ANKUNFT[name]; if (Array.isArray(a[0])) a = wahl(a); const i = NAMEN.indexOf(name), ab = wahl(NAMEN.slice(Math.max(0, i - 4), i).concat(i < 4 ? '' : [])), spaeter = ab ? Math.round(z() * 50) / 10 : 0, von = ab + (spaeter ? '+' + spaeter : ''), zeit = START[name] - (START[ab] || 0) - spaeter, weg = [...a]; let ziel = 0, rest = Math.max(1, zeit) * (30 + 8 * z()) - V.RICHTUNG[a[0]].laenge * (name === 'hindernis' ? 0.4 : 0.75);
  while (rest > 0) { const k = wahl(davor(weg[0])); weg.unshift(k); ziel++; rest -= V.RICHTUNG[k].laenge; }
  while (weg.length < ziel + 7) weg.push(wahl(danach(weg[weg.length - 1]))); return { von, weg, ziel, d: Math.max(V.RICHTUNG[weg[0]].trimA + 16, Math.min(V.RICHTUNG[weg[0]].laenge - V.RICHTUNG[weg[0]].trimB - 43, -rest)) };
}
const FUCHS = {}; for (const n of NAMEN) { const f = new Fahrt([]).vor(n); FUCHS[n] = f; }
function fern(von, k, d) { if (!von || von.includes('+')) return true; const w = V.weg([k], 'rad', V.RICHTUNG[k].trimA), p = V.punktBei(w, Math.max(0, Math.min(w.laenge, d - V.RICHTUNG[k].trimA))); return FUCHS[von].fern({ ort: p }); }
function zielen(raeder, r, name, i) { // fährt bis zur Stelle, misst, wie weit das neue Rad noch weg ist, und rückt seinen Start um genau diese Strecke
  let { von, weg, ziel, d } = r; if (!fern(von, weg[0], d)) return null;
  for (let n = 0; n < 5; n++) {
    const neu = eintrag(von, name, weg, d), { f, zeiten } = pruefen([...raeder, neu], i, true, i), u = f.raeder.find(x => x.eintrag === neu); if (!zeiten[name] || !u) { merke(zeiten[name] ? 'Rad weg' : 'nicht erreicht'); return null; } const hier = weg.length - u.route.length - 3;
    const t = u.u.weg.tore.find(t => t.nach && t.von === u.folge[0]); let weit = (t ? t.s : 0) - u.u.s - 14 - ABSTAND[name]; for (let j = hier + 1; j <= ziel; j++) weit += V.RICHTUNG[weg[j]].laenge; for (let j = ziel + 1; j <= hier; j++) weit -= V.RICHTUNG[weg[j]].laenge;
    if (Math.abs(weit) < 7) return neu; d += weit;
    while (d < V.RICHTUNG[weg[0]].trimA + 15) { const k = wahl(davor(weg[0])); weg = [k, ...weg]; ziel++; d += V.RICHTUNG[k].laenge; } while (ziel > 0 && d > V.RICHTUNG[weg[0]].laenge) { d -= V.RICHTUNG[weg[0]].laenge; weg = weg.slice(1); ziel--; }
    if (!passt(weg[0], d) || !fern(von, weg[0], d)) { merke('Start passt nicht'); return null; }
  }
  merke('trifft nicht'); return null;
}
let gut = []; let best = 0;
const alles = (function weiter(raeder, k) {
  if (k > best) { best = k; gut = raeder; console.error('bis', NOETIG[k - 1]); }
  if (k === NOETIG.length) return !pruefen(raeder).fehler.length; const name = NOETIG[k], i = NAMEN.indexOf(name), naechste = k + 1 < NOETIG.length ? NAMEN.indexOf(NOETIG[k + 1]) : 99;
  for (let n = 0; n < 1500 && Date.now() < ENDE; n++) { const neu = zielen(raeder, rad(name), name, i); if (!neu) continue; const f = pruefen([...raeder, neu], i).fehler.filter(([j]) => j < naechste); if (f.length) { warum[f[0][1]] = (warum[f[0][1]] || 0) + 1; continue; } if (weiter([...raeder, neu], k + 1)) return true; }
  return false;
})(process.argv[5] ? JSON.parse(process.argv[5]) : [], +process.argv[6] || 0);
if (alles) for (let n = 0, soll = gut.length + (+process.argv[4] || 0); gut.length < soll && Date.now() < ENDE; n++) { // Räder nur zum Anschauen
  const von = z() < 0.5 ? '' : wahl(NAMEN) + '+' + Math.round(z() * 40) / 10, k = wahl(Object.keys(V.RICHTUNG)), weg = [k]; while (weg.length < 9) weg.push(wahl(danach(weg[weg.length - 1]))); const d = V.RICHTUNG[k].trimA + z() * V.RICHTUNG[k].laenge; if (!passt(k, d) || !fern(von, k, d)) continue;
  const neu = eintrag(von, wahl(NAMEN.slice(NAMEN.indexOf(von.split('+')[0]) + 1)) || 'ziel', weg, d); if (!pruefen([...gut, neu]).fehler.length) gut.push(neu);
}
const r = pruefen(gut); console.error(alles ? 'gefunden' : warum, r.fehler, r.zeiten); console.log(JSON.stringify(gut));
