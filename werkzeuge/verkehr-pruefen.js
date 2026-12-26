/* Prüft den Verkehr ohne Browser: Berührt sich nichts, fährt niemand bei Rot, bleibt niemand stecken?
   Aufruf: node werkzeuge/verkehr-pruefen.js [Minuten] [Startzahl] */
require('../app/js/verkehr.js'); require('../app/js/stationen.js');
const V = globalThis.RadlVerkehr, STATIONEN = globalThis.RadlStationen;
const minuten = +(process.argv[2] || 30); let saat = +(process.argv[3] || 1);
const zufall = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
const vk = new V.Verkehr({ zufall }), stadt = new V.Stadt(vk, V.START);
const ecken = (u, rand = 0) => { const o = u.ort, l = u.typ.laenge / 2 - rand, b = u.typ.breite / 2 - rand; return [[l, b], [l, -b], [-l, -b], [-l, b]].map(([a, c]) => [o.x + o.dx * a - o.dy * c, o.y + o.dy * a + o.dx * c]); };
const getrennt = (A, B) => [A, B].some(P => P.some((p, i) => { const q = P[(i + 1) % 4], nx = q[1] - p[1], ny = p[0] - q[0]; const a = A.map(r => r[0] * nx + r[1] * ny), b = B.map(r => r[0] * nx + r[1] * ny); return Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a); }));
const f = { beruehrt: new Map(), rot: 0, steckt: 0, fahrten: 0, dauer: [], fuss: 0, sprung: 0, umgeplant: 0, nichtUmgeplant: 0, laengste: [0] };
let fuchs = null, station = 1, pause = 1, abfahrt = 0;
const dt = 1 / 60, vorher = new Map();
for (let i = 0; i < minuten * 3600; i++) {
  vk.schritt(dt); stadt.schritt();
  if (i % 7200 >= 3600) stadt.vorfuehren(i % 14400 < 7200 ? 7 : 8); // jede zweite Minute eine Nahansicht
  if (!fuchs) {
    pause -= dt;
    if (pause <= 0) {
      let ziel; do ziel = 1 + Math.floor(zufall() * 13); while (ziel === station);
      const r = V.fahrplan(station, ziel);
      if (!r) { console.log('KEIN WEG', station, ziel); process.exit(1); }
      if (V.startFrei(vk, r)) {
        const von = station; fuchs = vk.dazu('fuchs', r, 0); fuchs.anhalten = true; abfahrt = vk.zeit;
        fuchs.amZiel = u => { vk.weg(u); fuchs = null; station = ziel; pause = 1.2; f.fahrten++; const d = vk.zeit - abfahrt; f.dauer.push(d); if (d > f.laengste[0]) f.laengste = [d, von, ziel, r.stuecke.map(s => s.kante).join(' ')]; };
      }
    }
  }
  if (fuchs) { // Sprünge messen und ab und zu mitten in der Fahrt umplanen
    const o = fuchs.ort; if (fuchs.zuletzt) { const d = Math.hypot(o.x - fuchs.zuletzt[0], o.y - fuchs.zuletzt[1]); if (d > 4) { f.sprung++; if (f.sprung < 6) console.log('SPRUNG', d.toFixed(1), fuchs.zuletzt.map(Math.round), Math.round(o.x), Math.round(o.y), fuchs.weg.stuecke.map(s => s.kante).join(' ')); } }
    fuchs.zuletzt = [o.x, o.y];
    if (zufall() < 0.002) { const neu = 1 + Math.floor(zufall() * 13), alt = fuchs.ort; if (V.umplanen(fuchs, neu)) { f.umgeplant++; vk.ortsbestimmung(fuchs); const amZiel = fuchs.amZiel; fuchs.amZiel = u => { amZiel(u); station = neu; }; } else f.nichtUmgeplant++; }
  }
  for (const u of vk.alle) {
    f.warten = Math.max(f.warten || 0, u.wartet);
    if (u.wartet <= 60) u.gemeldet = false; else if (!u.gemeldet) { u.gemeldet = true; f.steckt++; console.log('STECKT', u.typName, u.ort, u.warteAn && u.warteAn.knoten, vk.zeit, vk.alle.map(w => w.typName + ' ' + Math.round(w.ort.x) + ',' + Math.round(w.ort.y) + ' ' + (w.warteAn ? w.warteAn.knoten + w.warteAn.von : ''))); }
    for (const t of u.weg.tore) if (t.art === 'ampel') { const d = t.s - u.s - u.typ.laenge / 2, k = u.typName + t.von, alt = vorher.get(u); if (alt && alt[0] === t && alt[1] >= 0 && d < 0 && vk.farbe(vk.ampelGruppe(V.RICHTUNG[t.von].kante)) === 'rot') f.rot++; if (Math.abs(d) < 20) vorher.set(u, [t, d]); }
    if (vk.fuss && vk.fuss.quert && vk.fuss.anspruch && Math.hypot(u.ort.x - vk.fuss.ort.x, u.ort.y - vk.fuss.ort.y) < u.typ.laenge / 2 + 5) f.fuss++;
  }
  for (let a = 0; a < vk.alle.length; a++) for (let b = a + 1; b < vk.alle.length; b++) {
    const A = vk.alle[a], B = vk.alle[b];
    if (Math.hypot(A.ort.x - B.ort.x, A.ort.y - B.ort.y) > 60 || getrennt(ecken(A, 1), ecken(B, 1))) continue;
    const k = [A.typName, B.typName].sort().join('+') + ' @' + Math.round(A.ort.x / 30) * 30 + ',' + Math.round(A.ort.y / 30) * 30;
    if (!f.beruehrt.has(k)) f.beruehrt.set(k, [vk.zeit.toFixed(1), A.weg.stuecke.map(s => s.kante).join(' '), B.weg.stuecke.map(s => s.kante).join(' ')]);
  }
}
f.dauer.sort((a, b) => a - b);
console.log(`${minuten} min, ${f.fahrten} Fuchsfahrten, Dauer Mitte ${f.dauer[f.dauer.length >> 1].toFixed(1)} s, 90 % unter ${f.dauer[Math.floor(f.dauer.length * .9)].toFixed(1)} s, längste ${f.laengste}`);
console.log(`Berührungen ${f.beruehrt.size}, bei Rot gefahren ${f.rot}, steckt ${f.steckt} (längste Wartezeit ${f.warten.toFixed(0)} s), zu nah am Fußgänger ${f.fuss}, umgeplant ${f.umgeplant} (ohne Weg ${f.nichtUmgeplant}), Sprünge ${f.sprung}`);
for (const [k, v] of [...f.beruehrt].slice(0, 12)) console.log(' ', k, v.join(' | '));
process.exitCode = f.beruehrt.size + f.rot + f.steckt + f.fuss + f.sprung ? 1 : 0;
