/* Station 8 Links abbiegen, Teil 2: Kamerafahrt an der Ampelkreuzung, Entwurf mit Codex Astra. Baut auf links-szene.js auf.
   Sie beginnt nah über der Kreuzung: Der Querverkehr wartet bei Rot, das blaue Auto fährt bei Grün geradeaus durch.
   Dann gleitet die Kamera in einem Bogen die Straße zurück und endet hinter dem Fuchs. Genau dort übernimmt die Übung.
   RadlLinksEinstieg.dauer        Sekunden
   RadlLinksEinstieg.bild(s, t)   stellt Fuchs, Autos und Ampel und gibt die Kamera zurück. Gleiches t, gleiches Bild
   nach                           Kamera am Schluss, der Fuchs steht dann bei x = ende */
(function (global) {
  'use strict';
  const DAUER = 4.8, RUHIG = 0.2, DA = 4.2;                // so lange steht die Kamera still, dann ist sie hinter dem Fuchs angekommen
  const FUCHS = { ende: -27, tempo: 3, z: 2.45 }, BLAU = { start: 5, tempo: 10, z: -1.65 }, SCHATTEN = -14; // Meter und Meter pro Sekunde
  const VON = { x: -1.5, y: 0, z: -2, az: -55, el: 38, halb: 9, fov: 34, breit: 1.12 }, NACH = { x: -23.3, y: 0, z: 0.5, az: -90, el: 28, halb: 4.9, fov: 34, breit: 0.86 };
  const sanft = t => { t = Math.max(0, Math.min(1, t)); return t * t * t * (t * (6 * t - 15) + 10); }; // Tempo und Beschleunigung beginnen und enden bei null

  function bild(s, t) {
    t = Math.max(0, Math.min(DAUER, t)); const rest = DAUER - t, x = FUCHS.ende - FUCHS.tempo * (rest < 1 ? rest * rest / 2 : rest - 0.5), weg = BLAU.tempo * t, u = sanft((t - RUHIG) / (DA - RUHIG)); // in der letzten Sekunde rollt der Fuchs aus
    s.stelle({ x, z: FUCHS.z, weg: x, dreh: 0, blick: 0, links: 0, rechts: 0, fuss: 0 }); s.vorn(BLAU.start - weg, BLAU.z, 180); s.quer(-1.65, -13, -90, true);
    s.beleuchten(SCHATTEN, 0);                             // ein festes Schattenfeld für die ganze Strecke, sonst springt es unterwegs
    return Object.fromEntries(Object.keys(NACH).map(n => [n, u === 1 ? NACH[n] : VON[n] + (NACH[n] - VON[n]) * u]));
  }
  global.RadlLinksEinstieg = { dauer: DAUER, ende: FUCHS.ende, bild };
})(window);
