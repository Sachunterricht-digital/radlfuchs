/* Station 14 Übungsfahrt: legt das Bodenbild des Verkehrsübungsplatzes für die Kamerafahrt als Text in app/js/uebungsfahrt-boden.js ab.
   Als Text lässt es sich überall auf den Boden der 3D-Szene legen, auch ohne Server. Bäume, Zaun, Haus und Radständer fehlen darin, die baut uebungsfahrt-szene.js räumlich.
   Aufruf nach jeder Änderung am Bodenbild (werkzeuge/platz-uebungsplatz.py): node werkzeuge/uebungsfahrt-boden.cjs */
const fs = require('fs'), app = __dirname + '/../app/', baeume = [], zahl = (s, n) => [...s.matchAll(new RegExp(`${n}='([-\\d.]+)'`, 'g'))].map(m => +m[1]);
const ZAUN = /^<line [^>]*(stroke='#12303f' stroke-width='2.6'|stroke='#d9e2e6' stroke-width='1.2')|^<circle [^>]*r='2.3' fill='#d9e2e6'/, HAUS = /^<polygon points='(20|124)\.0,-2|^<rect x='(22|35\.0|57\.0|79\.0|101\.0)' y='-25|^<rect x='(49|50\.6)' y='-27|^<rect x='146' y='-289'|^<line [^>]*y1='-289'/;
const boden = fs.readFileSync(app + 'bilder/platz-uebungsplatz.svg', 'utf8').split('\n').filter(z => {
  if (z.startsWith("<g><circle") && z.includes("fill='#1d5a34'")) { const x = zahl(z, 'cx').slice(0, 7), y = zahl(z, 'cy').slice(0, 7), m = l => Math.round(l.reduce((a, b) => a + b, 0) / 7); baeume.push([m(x), m(y), Math.round((zahl(z, 'r')[0] - 1.3) / 0.56)]); return false; }
  return !ZAUN.test(z) && !HAUS.test(z);
}).join('');
fs.writeFileSync(app + 'js/uebungsfahrt-boden.js', '/* Erzeugt von werkzeuge/uebungsfahrt-boden.cjs, nicht von Hand ändern. Bäume: [x, y, Radius] in Karteneinheiten */\nwindow.RadlPlatzBoden = ' + JSON.stringify({ svg: boden, baeume }).replace(/<\//g, '<\\/') + ';\n');
console.log(baeume.length, 'Bäume,', Math.round(boden.length / 1024), 'KB Boden');
