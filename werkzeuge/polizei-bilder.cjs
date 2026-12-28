/* Malt die Polizistin aus app/js/ampel-szene.js als Bilder mit durchsichtigem Grund: app/bilder/polizei-brust.webp, -ruecken, -seite, -arm.
   Aufruf: node werkzeuge/polizei-bilder.cjs [Ordner] [Größe in Pixeln]. Gesehen wird sie immer aus der Richtung des Fuchses.
   Das Bild entsteht zweimal, vor Weiß und vor Schwarz. Aus dem Unterschied ergibt sich, was durchsichtig ist */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const app = path.resolve(__dirname, '../app'), ordner = process.argv[2] || app + '/bilder', G = +process.argv[3] || 480;
const BILDER = { brust: [180, 1, 0], ruecken: [0, 1, 0], seite: [-90, 1, 0], arm: [180, 0, 1] };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: G, height: G } }); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.addInitScript(() => { window.radlFilm = true; }); await p.goto('file://' + app + '/ampel-polizei.html'); await p.evaluate(() => document.fonts.load('700 98px Poppins')); await p.waitForFunction('window.RadlAmpel');
  const aus = await p.evaluate(async ([liste, G]) => {
    const T = THREE, s = new RadlAmpel(document.createElement('div')); s.groesse(G, G, 2); s.wegraeumen(); const nur = o => o.isLight || o === s.extra, k = new T.PerspectiveCamera(18.4, 1, 1, 60), aus = {};
    const malen = grund => { s.szene.background = new T.Color(grund); s.r.render(s.szene, k); const c = document.createElement('canvas'); c.width = c.height = G * 2; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(s.r.domElement, 0, 0); return [c, x, x.getImageData(0, 0, G * 2, G * 2)]; };
    for (const [n, [grad, quer, hoch]] of Object.entries(liste)) {
      s.polizei(grad, quer, hoch); for (const o of s.szene.children) o.visible = nur(o); for (const o of s.extra.children) o.visible = o === s.beamte.g; k.position.set(-9.2, 1.9, 0); k.lookAt(0, 1.42, 0);
      const [, , w] = malen('#ffffff'), [c, x, d] = malen('#000000'), a = w.data, z = d.data; for (let i = 0; i < z.length; i += 4) { const deckt = 255 - Math.max(0, Math.min(255, a[i + 1] - z[i + 1])); for (let j = 0; j < 3; j++) z[i + j] = deckt ? Math.min(255, z[i + j] * 255 / deckt) : 0; z[i + 3] = deckt; }
      x.putImageData(d, 0, 0); const e = document.createElement('canvas'); e.width = e.height = G; const y = e.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, G, G); aus[n] = e.toDataURL('image/webp', 0.9);
    } return aus;
  }, [BILDER, G]);
  for (const [n, d] of Object.entries(aus)) fs.writeFileSync(`${ordner}/polizei-${n}.webp`, Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
