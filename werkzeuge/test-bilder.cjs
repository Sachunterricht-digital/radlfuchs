/* Macht die Standbilder für den Zwischentest aus den Szenen der Stationen 2 bis 6 (Playwright nötig).
   Aufruf: node werkzeuge/test-bilder.cjs <Zielordner> [nur diese Bilder, mit Komma]
   Bilder mit „blatt-“ am Anfang sind für das Testblatt auf Papier, sie zeigen andere Lagen als das Quiz.
   Danach verkleinern: python3 mit PIL auf 960 Pixel Breite, WebP. Jede Lage: Seite der Station, dann eine Funktion, die im Browser alles hinstellt.
   k ist die Kamera wie in den Stationen: x, y, z Ziel, az Richtung, el Höhe in Grad, halb = halbe Bildhöhe in Metern */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const LOS = { x: 0.6, y: 0.95, z: 2.7, az: -60, el: 20, halb: 1.6, fov: 28, breit: 1 }, KR = { x: 0, y: 0, z: 0.3, az: 0, el: 60, halb: 10.8, fov: 28, breit: 1 };
const BILDER = {
  // ---------- Station 2 Losfahren. Der Fuchs fährt nach +x, Bordstein bei z = 3,25
  'los-schaut': ['losfahren', (L, k) => { L.s.stelle({ blick: -122 }); return k; }, LOS],
  'los-hand': ['losfahren', (L, k) => { L.s.stelle({ links: 1 }); return k; }, LOS],
  'los-faehrt': ['losfahren', (L, k) => { L.s.stelle({ x: 0.9, z: 2.45, fuss: 0, weg: 1.3 }); return k; }, LOS],
  'los-auto': ['losfahren', (L, k) => { L.s.stelle({ blick: -122 }); L.s.wagen(-9.5, 0.6); return k; }, { x: -3.2, y: 0.7, z: 1.7, az: 62, el: 20, halb: 2.5, fov: 32, breit: 1 }],
  'abstand-nah': ['losfahren', (L, k) => { L.s.stelle({ x: 1, z: 3.02, fuss: 0 }); return k; }, { x: 2.2, y: 0, z: 1.7, az: -90, el: 48, halb: 2.6, fov: 26, breit: 1 }],
  'abstand-gut': ['losfahren', (L, k) => { L.s.stelle({ x: 1, z: 2.45, fuss: 0 }); return k; }, { x: 2.2, y: 0, z: 1.7, az: -90, el: 48, halb: 2.6, fov: 26, breit: 1 }],
  'abstand-weit': ['losfahren', (L, k) => { L.s.stelle({ x: 1, z: 0.6, fuss: 0 }); return k; }, { x: 2.2, y: 0, z: 1.7, az: -90, el: 48, halb: 2.6, fov: 26, breit: 1 }],
  // ---------- Station 3 Hindernisse
  'hindernis-gegen': ['hindernisse', (L, k) => { L.s.hindernis('lieferwagen'); L.s.stelle({ x: 1.6, z: 1.05, fuss: 1 }); L.s.von_vorn(17.5); return k; }, { x: 8, y: 0.4, z: -0.2, az: -98, el: 27, halb: 4.9, fov: 34, breit: 1.2 }],
  'hindernis-neben': ['hindernisse', (L, k) => { L.s.hindernis('baustelle'); L.s.stelle({ x: 8.6, z: -0.46, fuss: 0 }); return k; }, { x: 9.4, y: 0.5, z: 0.7, az: -122, el: 28, halb: 3, fov: 34, breit: 1 }],
  'hindernis-vorbei': ['hindernisse', (L, k) => { L.s.hindernis('lieferwagen'); L.s.stelle({ x: 14.6, z: -0.46, fuss: 0 }); return k; }, { x: 13.4, y: 0.6, z: 0.8, az: 42, el: 24, halb: 3.4, fov: 34, breit: 1 }],
  // ---------- Station 4 Rechts vor Links. s = von unten, o = von rechts, n = von oben, w = von links im Bild
  'kreuzung-zwei': ['rechts-vor-links', (L, k) => { L.s.platz('kreuzung'); L.s.setze('fuchs', 'n'); L.s.setze('gelb', 'o'); return k; }, KR],
  'kreuzung-drei': ['rechts-vor-links', (L, k) => { L.s.platz('kreuzung'); L.s.setze('blau', 's'); L.s.setze('fuchs', 'w'); L.s.setze('lieferwagen', 'n'); return k; }, KR],
  'feldweg': ['rechts-vor-links', (L, k) => { L.s.platz('feldweg'); L.s.setze('fuchs', 's'); L.s.fahr('hinten', 8.2, 0, 180); return k; }, { x: 2.6, y: 0, z: 1.5, az: -14, el: 38, halb: 6.4, fov: 30, breit: 1.1 }],
  // ---------- Station 5 Straßenschilder 1
  'vorfahrt-gewaehren': ['strassenschilder', (L, k) => { L.s.platz('kreuzung'); L.s.beschildern({ s: ['205'], n: ['205'], w: ['306'], o: ['306'] }, ''); L.s.setze('fuchs', 's'); L.s.setze('blau', 'w'); return k; }, { x: -0.9, y: 0.5, z: 3.2, az: -8, el: 27, halb: 6.8, fov: 34, breit: 1.1 }],
  'kurve': ['strassenschilder', (L, k) => { L.s.platz('kreuzung'); L.s.beschildern({ s: ['306', '1002-20'], o: ['306', '1002-10'], w: ['205', '1002-21'], n: ['205', '1002-11'] }, ''); L.s.setze('fuchs', 's'); L.s.setze('gelb', 'w'); return k; }, { x: -1, y: 0.5, z: 3, az: -6, el: 33, halb: 6.7, fov: 34, breit: 1.1 }],
  // ---------- Station 6 Straßenschilder 2. Der Fuchs fährt nach -z
  'gemeinsamer-weg': ['strassenschilder-2', (L, k) => { L.s.wege([[95, 'geh'], [28, 'gemeinsam']]); L.s.tafel(['240'], 7.65, 27.6, 0); L.s.fuss(6.8, 17, { jacke: '#4a7fb0', haar: '#5a3a22', dreh: 250 }); L.s.stelle({ x: 2.45, z: 33.5, dreh: 90, fuss: 1 }); return k; }, { x: 4.6, y: 0.8, z: 28.8, az: -4, el: 22, halb: 4.4, fov: 34, breit: 1 }],
  'spielstrasse': ['strassenschilder-2', (L, k) => { L.s.wege([[95, 'geh'], [30, 'spiel']]); L.s.tafel(['325.1'], 6.2, 30.3, 0); L.s.fuss(-1.4, 22, { k: 0.74, jacke: '#f0a63a', haar: '#3a2a20', dreh: 330 }); L.s.fuss(0.7, 20.8, { k: 0.74, jacke: '#7a5bb5', haar: '#3a2a20', zopf: true, dreh: 150 }); L.s.ball(-0.4, 21.6); L.s.stelle({ x: 2.2, z: 33.4, dreh: 90, fuss: 1 }); return k; }, { x: 2.4, y: 1, z: 29, az: -6, el: 17, halb: 3.9, fov: 36, breit: 1 }],
  // ---------- Testblatt
  'blatt-los-auto': ['losfahren', (L, k) => { L.s.stelle({ blick: -122 }); L.s.wagen(-11, 0.6); return k; }, { x: -6.3, y: 0.2, z: 1.2, az: -90, el: 44, halb: 5.9, fov: 30, breit: 1 }],
  'blatt-gegen': ['hindernisse', (L, k) => { L.s.hindernis('baustelle'); L.s.stelle({ x: 2.6, z: 2.45, fuss: 0 }); L.s.von_vorn(18); return k; }, { x: 7.6, y: 0.4, z: 0.4, az: -78, el: 27, halb: 5.1, fov: 34, breit: 1.2 }],
  'blatt-zone': ['strassenschilder-2', (L, k) => { L.s.wege([[95, 'geh'], [28, 'zone']]); L.s.tafel(['242.1'], 6.9, 27.6, 0); L.s.fuss(-1.6, 17, { jacke: '#d9574f', zopf: true, dreh: 90 }); L.s.fuss(3.6, 20, { jacke: '#4a7fb0', haar: '#5a3a22', dreh: 250 }); L.s.stelle({ x: 2.45, z: 32.5, dreh: 90, fuss: 1 }); return k; }, { x: 3.6, y: 0.9, z: 28.6, az: -4, el: 19, halb: 3.7, fov: 34, breit: 1 }],
  'blatt-hinaus': ['strassenschilder-2', (L, k) => { L.s.platz('hinaus'); L.s.tafel(['325.2'], 5.2, 7.2, 0); L.s.stelle({ x: 2.6, z: 7.8, dreh: 90, fuss: 1, y: 0.02 }); L.s.fahr('vorn', -8.6, 1.65, 0); return k; }, { x: -1.6, y: 0.4, z: 4, az: -8, el: 30, halb: 6.9, fov: 34, breit: 1 }]
};
const FENSTER = { losfahren: 'radlLosfahren', hindernisse: 'radlHindernisse', 'rechts-vor-links': 'radlVorfahrt', strassenschilder: 'radlSchilder', 'strassenschilder-2': 'radlSchilder' };
(async () => {
  const [, , ziel, nur] = process.argv, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); fs.mkdirSync(ziel, { recursive: true });
  const p = await b.newPage({ viewport: { width: 1120, height: 840 }, deviceScaleFactor: 1.5 }); p.on('pageerror', e => !/^Transition/.test(e.message) && console.error(e.message)); await p.addInitScript(() => { window.radlFilm = true; }); let offen = '';
  for (const [name, [seite, tun, k]] of Object.entries(BILDER)) {
    if (nur && !nur.split(',').includes(name)) continue;
    if (offen !== seite) { await p.goto('file://' + path.resolve(__dirname, `../app/${seite}.html`)); await p.evaluate(() => document.fonts.ready); await p.addStyleTag({ content: 'body>*:not(#buehne){display:none!important}#buehne{position:fixed!important;inset:0!important}' }); await p.waitForTimeout(700); offen = seite; }
    await p.evaluate(({ tun, k, f }) => { const L = window[f] || eval(f), { s, U } = L; s.wegraeumen(); s.stelle({ x: 0, z: 2.83, dreh: 0, blick: 0, links: 0, rechts: 0, fuss: 1, weg: 0, staunen: 0, ab: 0 }); const kam = eval(tun)(L, k); s.schatten(); s.sehen(kam, 0, 0); s.malen(); }, { tun: tun.toString(), k, f: FENSTER[seite] });
    await p.screenshot({ path: path.join(ziel, name + '.jpg'), type: 'jpeg', quality: 92 });
  }
  await b.close();
})();
