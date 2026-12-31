/* Macht die kurzen Filme und das Standbild für den Abschlusstest aus den Szenen der Stationen (Playwright und ffmpeg nötig).
   Aufruf: node werkzeuge/abschluss-filme.cjs <Zielordner> [nur diese, mit Komma] [probe]
   Ergebnis je Film: <name>.mp4 (stumm, 960 x 720, 25 Bilder je Sekunde) und <name>.jpg (letztes Bild, steht am Ende und bei „Bewegung reduzieren“).
   Mit probe entstehen nur fünf Bilder je Film und kein Film. Danach die JPG mit PIL als WebP nach app/bilder/abschluss legen, die MP4 dazu.
   Jeder Film hält an, bevor sich zeigt, was richtig ist.
   Eintrag: [Seite der Station, Sekunden, Kamera, hinstellen(L), bild(L, t, hilfe)], beide laufen im Browser. Sekunden 0 = nur ein Standbild
   hilfe: weich(t, von, bis) = 0 bis 1 mit sanftem Anfang und Ende, rollt(t, ab, v, bremst, steht) = Meter bis zum Halt */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const FILME = {
  // Hindernis: Der Fuchs hat nach hinten geschaut und ein Handzeichen gegeben, jetzt wartet er. Von vorn kommt ein Auto
  hindernis: ['hindernisse', 5.6, { x: 5.4, y: 0.4, z: 0, az: -98, el: 29, halb: 6.1, fov: 34, breit: 1.2 }, L => { L.s.hindernis('lieferwagen'); },
    (L, t, h) => { const m = h.rollt(t, 3.4, 2, 1.5), seite = h.weich(t, 2.3, 4.4); L.s.stelle({ x: 2.6 - h.rollt(9, 3.4, 2, 1.5) + m, z: 2.45 - 1.4 * seite, dreh: 9 * Math.sin(Math.PI * seite), weg: m, blick: -122 * (h.weich(t, 0.9, 1.3) - h.weich(t, 1.6, 2)), links: h.weich(t, 1.9, 2.3) - h.weich(t, 3.5, 3.9), fuss: h.weich(t, 4.5, 4.9) }); L.s.von_vorn(33 - 2.9 * t); }],
  // Rechts vor links mit drei Fahrzeugen, von oben. Alle fahren heran und halten
  kreuzung: ['rechts-vor-links', 4.4, { x: 0, y: 0, z: 0.3, az: 0, el: 60, halb: 10.8, fov: 28, breit: 1 }, L => { L.s.platz('kreuzung'); },
    (L, t, h) => { const ab = (v, a, b) => h.rollt(9, a, v, b) - h.rollt(t, a, v, b); L.s.setze('fuchs', 's', -7.4 - ab(2.6, 2.2, 1.6)); L.s.setze('rot', 'o', -8.4 - ab(4.6, 1.8, 1.8)); L.s.setze('lieferwagen', 'n', -9.1 - ab(4.2, 1.5, 1.8)); }],
  // Polizei vor Ampel: Die Ampel zeigt Grün, die Polizistin hebt den Arm und zeigt dann dem Fuchs die Brust
  polizei: ['ampel-polizei', 4.8, { x: -7.6, y: 1.9, z: -0.2, az: -91, el: 12, halb: 4.4, fov: 34, breit: 1.5 }, L => { L.s.ort('kreuzung'); L.s.ampel('gruen', 'rot', { nebenFuchs: true }); },
    (L, t, h) => { const m = 1.4 * t; L.s.stelle({ x: -19.9 + m, z: 2.45, fuss: 0, weg: m }); L.s.polizei(180, 1, 1 - h.weich(t, 1.6, 2.5)); }],
  // Zebrastreifen: Eine Frau kommt und bleibt am Rand stehen
  zebra: ['fussgaenger', 4.8, { x: -5.6, y: 0.8, z: 0.7, az: -74, el: 21, halb: 4.7, fov: 34, breit: 1.2 }, L => { L.s.schilder(); },
    (L, t, h) => { const m = 1.6 * t, g = h.rollt(t, 2.6, 1.15, 0.7); L.s.stelle({ x: -17 + m, z: 2.45, fuss: 0, weg: m }); L.s.mensch('frau', -0.6, 3.85 + h.rollt(9, 2.6, 1.15, 0.7) - g, 90, g, 1 - h.weich(t, 2.7, 3.3)); }],
  // Kreisverkehr: Der Fuchs fährt heran, im Kreis kommt von links ein Auto
  kreisel: ['kreisverkehr', 4.6, { x: -9.4, y: 0, z: -1.2, az: -90, el: 34, halb: 7.6, fov: 34, breit: 1 }, L => { L.s.schilder(); },
    (L, t, h) => { const f = L.weg(0, 2), a = L.weg(2, 3, 'auto'), m = f.halt - 0.4 - h.rollt(9, 3, 1.9, 1.6) + h.rollt(t, 3, 1.9, 1.6), o = f.bei(m); L.s.stelle({ ...o, weg: m, fuss: 0 }); L.s.fahrzeug('blau', a, a.kreis(312) - 4.1 * (4.6 - t), { uhr: t }); }],
  // Abknickende Vorfahrt nach links, das rote Auto kommt von rechts und muss warten
  abknickend: ['strassenschilder', 0, { x: 1.5, y: 0.5, z: 2.8, az: 6, el: 33, halb: 7.1, fov: 34, breit: 1.1 }, L => { L.s.platz('kreuzung'); L.s.beschildern({ s: ['306', '1002-10'], w: ['306', '1002-20'], n: ['205', '1002-21'], o: ['205', '1002-11'] }, ''); L.s.setze('fuchs', 's'); L.s.setze('rot', 'o'); }, () => {}]
};
const FENSTER = { hindernisse: 'radlHindernisse', 'rechts-vor-links': 'radlVorfahrt', 'ampel-polizei': 'radlAmpel', fussgaenger: 'radlFussgaenger', kreisverkehr: 'radlKreis', strassenschilder: 'radlSchilder' }, PRO = 25;
(async () => {
  const [, , ziel, nur, probe] = process.argv, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); fs.mkdirSync(ziel, { recursive: true });
  const p = await b.newPage({ viewport: { width: 960, height: 720 } }); p.on('pageerror', e => !/^Transition/.test(e.message) && console.error(e.message)); await p.addInitScript(() => { window.radlFilm = true; });
  for (const [name, [seite, dauer, k, hin, bild]] of Object.entries(FILME)) {
    if (nur && nur !== 'alle' && !nur.split(',').includes(name)) continue;
    await p.goto('file://' + path.resolve(__dirname, `../app/${seite}.html`)); await p.evaluate(() => document.fonts.ready); await p.addStyleTag({ content: 'body>*:not(#buehne){display:none!important}#buehne{position:fixed!important;inset:0!important}' });
    await p.waitForFunction(f => { const L = eval(f); return !L.da || L.da(); }, FENSTER[seite]); await p.waitForTimeout(700);
    await p.evaluate(({ f, hin, bild, k }) => {
      const L = eval(f), { s } = L, glatt = x => x * x * (3 - 2 * x), h = { weich: (t, a, b) => glatt(Math.max(0, Math.min(1, (t - a) / (b - a)))), rollt: (t, ab, v, br) => t <= ab ? v * t : v * ab + (t >= ab + br ? v * br / 2 : v * (t - ab) - v * (t - ab) ** 2 / br / 2) };
      s.wegraeumen(); s.stelle({ x: 0, z: 2.45, dreh: 0, blick: 0, links: 0, rechts: 0, fuss: 0, weg: 0, staunen: 0, ab: 0 }); eval(hin)(L); const tun = eval(bild); window.filmBild = t => { tun(L, t, h); s.schatten(); s.sehen(k, 0, 0); s.malen(); };
    }, { f: FENSTER[seite], hin: hin.toString(), bild: bild.toString(), k });
    const n = Math.round(dauer * PRO), einzeln = path.join(ziel, name); fs.mkdirSync(einzeln, { recursive: true });
    for (const i of probe ? [0, 0.3, 0.5, 0.7, 1].map(x => Math.round(x * n)) : Array.from({ length: n + 1 }, (_, i) => i)) { await p.evaluate(t => filmBild(t), i / PRO); await p.screenshot({ path: path.join(einzeln, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 96 }); }
    fs.copyFileSync(path.join(einzeln, String(n).padStart(4, '0') + '.jpg'), path.join(ziel, name + '.jpg'));
    if (n && !probe) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', PRO, '-i', path.join(einzeln, '%04d.jpg'), '-c:v', 'libx264', '-profile:v', 'main', '-preset', 'slow', '-crf', 24, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', path.join(ziel, name + '.mp4')]);
    console.log(name);
  }
  await b.close();
})();
