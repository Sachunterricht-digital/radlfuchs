/* Prüft die drei Fälle von Rechts vor Links gegen die Tabelle in WORKING.md.
   Aufruf: node werkzeuge/rechts-vor-links-pruefen.js [Durchläufe je Fall] [Startzahl]
   Das Auto kommt jedes Mal etwas früher oder später, die Reihenfolge muss trotzdem stimmen. */
require('../app/js/verkehr.js'); require('../app/js/rechts-vor-links.js');
const { RechtsVorLinks, FAELLE } = globalThis.RadlRechtsVorLinks;
const anzahl = +process.argv[2] || 200; let saat = +process.argv[3] || 1;
const zufall = () => (saat = saat * 16807 % 2147483647) / 2147483647, fehler = new Map(), DT = 1 / 60;
const pruefe = (gut, fall, text) => { if (!gut) fehler.set(fall + ': ' + text, (fehler.get(fall + ': ' + text) || 0) + 1); };

// Abstand zweier Fahrzeuge, jedes als Reihe von Kreisen entlang seiner Länge
function luft(a, b) {
  let d = Infinity;
  for (const i of [-1, -0.5, 0, 0.5, 1]) for (const j of [-1, -0.5, 0, 0.5, 1]) {
    const p = i * (a.typ.laenge - a.typ.breite) / 2, q = j * (b.typ.laenge - b.typ.breite) / 2;
    d = Math.min(d, Math.hypot(a.ort.x + a.ort.dx * p - b.ort.x - b.ort.dx * q, a.ort.y + a.ort.dy * p - b.ort.y - b.ort.dy * q) - (a.typ.breite + b.typ.breite) / 2);
  }
  return d;
}

let enger = Infinity;
FAELLE.forEach((f, fall) => { for (let n = 0; n < anzahl; n++) {
  const k = new RechtsVorLinks({ fall, versatz: () => (zufall() - 0.5) * 1.2 });
  let fuchsMin = Infinity, autoMin = Infinity, fuchsRein = null, autoRein = null, autoRaus = null, fuchsRaus = null, tempo = null;
  const blicke = [], nochmal = [];
  for (let i = 0; i < 60 * 60 && !k.fertig; i++) {
    k.schritt(DT); const u = k.fuchs, a = k.auto;
    if (u) {
      const spitze = u.s + u.typ.laenge / 2, vor = spitze < u.tor.s + 1;
      if (vor) { fuchsMin = Math.min(fuchsMin, u.v); if (k.blick && blicke[blicke.length - 1] !== k.blick) blicke.push(k.blick); if (autoRaus !== null && u.v === 0 && k.blick && nochmal[nochmal.length - 1] !== k.blick) nochmal.push(k.blick); }
      else if (fuchsRein === null) { fuchsRein = k.zeit; tempo = u.v; }
      if (fuchsRaus === null && u.s - u.typ.laenge / 2 > u.tor.ende) fuchsRaus = k.zeit;
    }
    if (a) {
      const spitze = a.s + a.typ.laenge / 2;
      if (spitze < a.tor.s + 1) autoMin = Math.min(autoMin, a.v); else if (autoRein === null) autoRein = k.zeit;
      if (autoRaus === null && a.s - a.typ.laenge / 2 > a.tor.ende) autoRaus = k.zeit;
    }
    if (u && a) { const d = luft(u, a); enger = Math.min(enger, d); pruefe(d > 0, f.name, 'Berührung'); }
  }
  pruefe(k.fertig, f.name, 'kommt nicht zu Ende');
  pruefe(blicke[0] === -1 && blicke[1] === 1, f.name, 'Fuchs schaut vorher nicht nach links und rechts');
  if (f.name === 'rechts') {
    pruefe(fuchsMin === 0, f.name, 'Fuchs hält nicht an'); pruefe(autoMin > 10, f.name, 'Auto hält an, obwohl es Vorfahrt hat');
    pruefe(autoMin < 40, f.name, 'Auto wird nicht langsamer');
    pruefe(fuchsRein > autoRaus, f.name, 'Fuchs fährt, bevor das Auto vorbei ist');
    pruefe(nochmal.slice(-2).join() === '-1,1', f.name, 'Fuchs schaut vor dem Losfahren nicht noch einmal');
  } else {
    pruefe(fuchsMin > 5, f.name, 'Fuchs hält an, obwohl er fahren darf'); pruefe(fuchsMin < 16, f.name, 'Fuchs bremst nicht ab');
  }
  if (f.name === 'links') {
    pruefe(autoMin === 0, f.name, 'Auto hält nicht an'); pruefe(autoRein > fuchsRaus, f.name, 'Auto fährt, bevor der Fuchs vorbei ist');
    pruefe(blicke[2] === -1, f.name, 'Fuchs vergewissert sich nicht, dass das Auto wartet');
  }
} });
console.log(`${anzahl} Durchläufe je Fall, kleinster Abstand ${(enger * 0.15).toFixed(1)} m`);
for (const [t, n] of fehler) console.log('  FEHLER', n + 'x', t);
console.log(fehler.size ? 'Tabelle NICHT eingehalten' : 'Alle Fälle der Tabelle eingehalten'); process.exit(fehler.size ? 1 : 0);
