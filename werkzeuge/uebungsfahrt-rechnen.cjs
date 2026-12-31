/* Station 14 Übungsfahrt: rechnet die ganze Runde ohne Browser und prüft an jeder Stelle, ob die Verkehrslage zur Frage passt.
   Aufruf: node werkzeuge/uebungsfahrt-rechnen.cjs          prüft die eingebauten Räder (RAEDER in app/js/uebungsfahrt-platz.js)
   Wird auch von uebungsfahrt-suchen.cjs benutzt, das passende Räder findet. */
const path = require('path'); for (const f of ['verkehr', 'platz', 'uebungsplatz', 'uebungsfahrt-platz']) require(path.join(__dirname, '../app/js', f + '.js'));
const { Fahrt, STELLEN } = globalThis.RadlFahrt, TAKT = 1 / 60;
const nah = (u, x, y, weit) => Math.hypot(u.ort.x - x, u.ort.y - y) < weit, torWeit = (f, d) => { const t = f.kreuzTor(d); return t ? t.s - d.u.s - d.u.typ.laenge / 2 : Infinity; };
const im = (d, kante) => d.folge[0] === kante;

/* Je Stelle: wer gefährlich nahe ist (zone) und wie viele dort sein müssen. wer: genau dieses Rad gehört zur Frage. wartet: Muss der Fuchs danach stehen bleiben? */
const LAGE = {
  links: { zone: (f, d) => nah(d.u, 110, -165, 95) || im(d, 'obenR-') && d.u.ort.x < 270, wer: (f, d) => im(d, 'kN+') && d.folge[1] === 'oben-' && torWeit(f, d) > -1 && torWeit(f, d) < 38, wartet: false },
  zebra: { zone: (f, d) => d.u.ort.y < -140 && Math.abs(d.u.ort.x - 20) < 75 && !(d.u.ort.x > f.fuchs.x), wer: null, auch: f => f.frau.phase === 'rand' || f.frau.phase === 'her' && f.frau.s > 26 || f.frau.phase === 'quert' && f.frau.s < 12, wartet: true },
  abbiegen: { zone: (f, d) => im(d, 'obenL-') || nah(d.u, f.fuchs.u.ort.x, f.fuchs.u.ort.y, 75) || nah(d.u, -275, 0, 50), wer: null },
  gegen: { zone: (f, d) => nah(d.u, -275, 0, 110), wer: (f, d) => im(d, 'untenL+') && d.folge[1] === 'obenL+' && torWeit(f, d) > 0 && torWeit(f, d) < 45, wartet: true },
  ampel: { zone: (f, d) => im(d, 'hW+') || nah(d.u, -130, 0, 34), wer: null, auch: f => f.verkehr.phase === 5, wartet: true },
  kreis: { zone: (f, d) => nah(d.u, 110, 0, 100) || im(d, 'hM+'), wer: (f, d) => { const w = Math.atan2(-d.u.ort.y, d.u.ort.x - 110) * 180 / Math.PI; return nah(d.u, 110, 0, 58) && w > 85 && w < 160 && ['hO-', 'kN-'].includes(d.folge[0]) && !['hM-'].includes(d.folge[1]); }, wartet: true },
  hinaus: { zone: (f, d) => nah(d.u, 165, 20, 60), wer: null },
  stopp: { zone: (f, d) => nah(d.u, 275, 0, 130), wer: null, wartet: true },
  schild: { zone: (f, d) => nah(d.u, 110, 165, 100) || im(d, 'untenR+'), wer: (f, d) => im(d, 'kS+') && d.folge[1] === 'untenR-' && torWeit(f, d) > -3 && torWeit(f, d) < 30, wartet: false },
  radweg: { zone: (f, d) => im(d, 'unten-') && d.u.ort.x > -100, wer: null, wartet: false },
  radende: { zone: (f, d) => im(d, 'untenL+') || im(d, 'vS+') && d.u.ort.y > 80, wer: null, wartet: false },
  rechts: { zone: (f, d) => nah(d.u, -275, 0, 110), wer: (f, d) => d.folge.indexOf('hW-') + 1 === d.folge.indexOf('untenL-') && Math.abs(d.u.ort.y + 15) < 6 && d.u.ort.x > -235 && d.u.ort.x < -155, wartet: true },
  hindernis: { zone: (f, d) => d.u.ort.x < -170 && d.u.ort.y < -20 && !(im(d, 'untenL-')), wer: (f, d) => d.folge.indexOf('obenL-') >= 0 && d.u.ort.y < -95 && d.u.ort.x < -165 && d.u.ort.dx < 0.1, wartet: true },
  ziel: { zone: () => false, wer: null }
};
const NAMEN = Object.keys(LAGE);

// bis: So weit müssen die Räder zu den Fragen schon da sein, danach zählt nur, dass niemand stört
function pruefen(raeder, bis = 99, genau, nur = 99) { // nur: hier aufhören
  const f = new Fahrt(raeder), zeiten = {}, fehler = []; let stand = 0, stoert = null;
  for (const [i, name] of NAMEN.entries()) {
    const L = LAGE[name]; let n = 0, hielt = 0;
    while (!f.stelle(name) && n++ < 1600) { if (f.fuchs.u.steht) f.los(); f.schritt(TAKT); if (f.zuNah) stoert = `Rad taucht im Bild auf bei ${name}`; hielt = f.fuchs.u.v < 1 ? hielt + TAKT : hielt; for (const a of f.verkehr.alle) for (const b of f.verkehr.alle) if (a !== b && Math.hypot(a.ort.x - b.ort.x, a.ort.y - b.ort.y) < 11) stoert = `Räder zu nah bei ${name}`; }
    if (n >= 1600) { fehler.push([i, `${name}: der Fuchs kommt nicht an`]); break; } if (stoert) { fehler.push([i, stoert]); break; }
    const vor = NAMEN[i - 1]; if (vor && LAGE[vor].wartet !== undefined && i - 1 <= bis && (LAGE[vor].wer || i <= bis)) { if (LAGE[vor].wartet !== hielt > 0.3 && (bis >= i - 1)) fehler.push([i - 1, `${vor}: ${hielt ? 'der Fuchs hält an' : 'der Fuchs hält nicht an'}`]); }
    if (hielt > ({ ampel: 11.5, zebra: 7.5 }[vor] || 4.5)) fehler.push([i, `${vor}: der Fuchs wartet ${hielt.toFixed(1)} s`]);
    zeiten[name] = f.zeit; const da = f.raeder.filter(d => L.zone(f, d)), wer = L.wer ? f.raeder.filter(d => L.wer(f, d)) : [];
    if (L.wer && wer.length !== 1 && i <= bis) fehler.push([i, `${name}: ${wer.length} passende Räder`]); if (da.length > wer.length) fehler.push([i, `${name}: ${da.length - wer.length} störende Räder`]); if (L.auch && !L.auch(f)) fehler.push([i, `${name}: Lage fehlt`]);
    if (fehler.length && !genau || i === nur) break;
  }
  return { fehler, zeiten, f };
}
module.exports = { pruefen, NAMEN, LAGE, Fahrt, STELLEN };
if (require.main === module) { const { fehler, zeiten } = pruefen(undefined, 99, true); console.log(zeiten); for (const [, t] of fehler) console.log('FEHLER', t); console.log(fehler.length ? 'nicht in Ordnung' : 'Alle Verkehrslagen passen.'); process.exit(fehler.length ? 1 : 0); }
