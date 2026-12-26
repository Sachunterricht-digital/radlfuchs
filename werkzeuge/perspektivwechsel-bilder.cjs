/* Erzeugt die drei Auswahlbilder für app/perspektivwechsel.html aus derselben Szene (Playwright nötig).
   Aufruf: node werkzeuge/perspektivwechsel-bilder.cjs. Die Farben und Maße stehen in app/js/strasse.js */
const { chromium } = require('playwright'), fs = require('fs'), app = __dirname + '/../app/';
const BILDER = { 1: {}, 2: { haus: 1 }, 3: { fuchs: 4.2, auto: -3.6 } }; // richtig, Haus auf der falschen Seite, Fuchs und Auto vertauscht
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all(Object.entries(BILDER).map(async ([nr, lage]) => {
    const p = await b.newPage(); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; }); await p.setContent('<div id=b></div>');
    for (const f of ['bibliothek/drei', 'js/fuchs-raum', 'js/fuchsrad', 'js/szene', 'js/strasse']) await p.addScriptTag({ path: app + f + '.js' });
    const u = await p.evaluate(lage => { const s = new RadlStrasse(document.getElementById('b'), { lage }); s.groesse(708, 536, 2); s.sehen({ x: 0.2, y: 0, z: 2.8 * s.lage.haus, az: 0, el: 90, halb: 6.3, fov: 16, breit: 1 }); s.malen(); const c = document.createElement('canvas'); c.width = 708; c.height = 536; c.getContext('2d').drawImage(s.r.domElement, 0, 0, 708, 536); return c.toDataURL('image/webp', 0.86); }, lage);
    fs.writeFileSync(app + 'bilder/von-oben-' + nr + '.webp', Buffer.from(u.split(',')[1], 'base64'));
  }));
  await b.close();
})();
