/* Öffnet jede Station so wie die SuS: Stadtplan, Tipp auf die Station, dann „Übung“ (Playwright nötig).
   Aufruf: node werkzeuge/stadtplan-start-pruefen.cjs [Breite] [Höhe] [Ordner für Bilder oder -] [Nummern, zum Beispiel 2,3,14, z für den Zwischentest, sonst alle]. So laufen mehrere Teile gleichzeitig
   Geprüft: Jede Station mit eigener Seite steht im Stadtplan, die Seite lädt ohne Fehler und ohne fehlende Dateien, jeder Teil startet, der Weg zurück führt in den Stadtplan.
   Nach jedem Zusammenführen von Stationen laufen lassen */
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const W = +process.argv[2] || 1180, H = +process.argv[3] || 820, ordner = process.argv[4] === '-' ? '' : process.argv[4], nur = (process.argv[5] || '').split(',').filter(Boolean), wurzel = path.resolve(__dirname, '../app'), fehler = [];
const sag = (gut, was) => { if (!gut) { fehler.push(was); console.error('FEHLER: ' + was); } };
const ART = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = http.createServer((a, r) => { const d = path.join(wurzel, decodeURIComponent(new URL(a.url, 'http://x').pathname)); if (!d.startsWith(wurzel) || !fs.existsSync(d) || fs.statSync(d).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': ART[path.extname(d)] || 'application/octet-stream' }); fs.createReadStream(d).pipe(r); });

server.listen(0, '127.0.0.1', async () => {
  const basis = `http://127.0.0.1:${server.address().port}/`, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: W, height: H } }); let wo = 'Stadtplan';
  p.on('pageerror', e => /^Transition was/.test(e.message) || sag(false, `${wo}: ${e.message.slice(0, 200)}`)); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) sag(false, `${wo}: fehlt ${r.url().replace(basis, '')}`); });
  const plan = async () => { await p.goto(basis + 'stadtplan.html'); await p.waitForSelector('#stationen a, #stationen button'); };
  await plan(); const ziele = await p.evaluate(() => [...RadlStationen.filter(s => s.seite).map(s => ({ name: `${s.nr} ${s.name}`, seite: s.seite, nr: s.nr })), { name: 'Zwischentest', seite: RadlZwischentest.seite }]);
  if (ordner) fs.mkdirSync(ordner, { recursive: true });
  for (const z of ziele) {
    if (nur.length && !nur.includes(String(z.nr || 'z'))) continue;
    wo = z.name; await plan(); const link = p.locator(`#stationen a[href^="${z.seite}"]`).first();
    if (!await link.count()) { sag(false, `${wo}: kein Eintrag in der Liste`); continue; }
    await link.click(); await p.waitForURL(u => u.pathname.endsWith('/' + z.seite), { timeout: 8000 }).catch(() => {}); sag(p.url().includes(z.seite), `${wo}: Tipp führt zu ${p.url()}`); await p.waitForTimeout(1500);
    const knoepfe = await p.evaluate(() => [...document.querySelectorAll('.wegweiser button')].filter(k => k.offsetParent && !/^zum|^zumblatt/.test(k.id)).map(k => k.id));
    for (const id of knoepfe) { await p.goto(basis + z.seite); await p.waitForTimeout(1500); await p.click('#' + id); await p.waitForTimeout(2200); sag(await p.evaluate(() => document.body.classList.contains('uebt')), `${wo}: ${id} startet nicht`); if (ordner) await p.screenshot({ path: `${ordner}/${z.seite.replace('.html', '')}-${id}.jpg`, type: 'jpeg', quality: 70 }); }
    sag(!!knoepfe.length || !z.nr || z.nr === 1, `${wo}: kein Knopf für die Übung`);
    const heim = p.locator('a.heim').first(); sag(await heim.count() && /stadtplan\.html/.test(await heim.getAttribute('href')), `${wo}: kein Weg zurück`); console.log(`${wo}: ${knoepfe.length ? knoepfe.length + ' Teil(e) gestartet' : 'geöffnet'}`);
  }
  await b.close(); server.close(); console.log(`${W}×${H}: ${fehler.length ? fehler.length + ' Fehler' : 'alles gut'}`); process.exit(fehler.length ? 1 : 0);
});
