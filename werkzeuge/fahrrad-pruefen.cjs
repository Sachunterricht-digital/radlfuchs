/* Spielt app/sicheres-fahrrad.html im Browser durch (Playwright nötig).
   Aufruf: node werkzeuge/fahrrad-pruefen.cjs [Ordner für Bilder oder -] [Breite] [Höhe]
   Die Uhr der Seite wird von Hand weitergestellt. Teile werden abwechselnd gezogen und angetippt, jedes liegt zuerst an einer falschen Stelle.
   Geprüft: Startbild, Einstieg (das räumliche Fahrrad endet genau über dem gezeichneten), Hinweise, Haken, Reflektoren, Antippen am Schluss, nichts läuft aus dem Bild (leere Stellen sind mindestens 32 Pixel breit, treffen lassen sie sich im Umkreis von 46), Pfeile, Startseite. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const ordner = process.argv[2] === '-' ? '' : process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, fehler = [];
const soll = (gut, was) => { if (!gut) { fehler.push(was); console.error('FEHLER: ' + was); } };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: W, height: H } });
  let hier = true, bilder = 0; p.on('pageerror', e => hier && soll(false, e.message)); p.on('console', m => hier && m.type() === 'error' && soll(false, m.text()));
  await p.addInitScript(() => { window.radlFilm = true; }); await p.goto('file://' + path.resolve(__dirname, '../app/sicheres-fahrrad.html')); await p.waitForFunction('window.radlFahrrad && radlFahrrad.film && document.getElementById("los").onclick', null, { timeout: 15000 });
  if (ordner) fs.mkdirSync(ordner, { recursive: true });
  const bild = async name => { if (ordner) await p.screenshot({ path: `${ordner}/${String(++bilder).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 80 }); };
  const vor = sek => p.evaluate(async s => { for (let i = 0; i < s * 12; i++) { radlFahrrad.schritt(1 / 12); await 0; await 0; await 0; await 0; } }, sek);
  const lage = () => p.evaluate(() => ({ titel: document.getElementById('titel').textContent, text: document.getElementById('text').textContent, art: document.body.dataset.art, gruen: document.getElementById('frage').classList.contains('richtig'), bereit: document.getElementById('weiter').classList.contains('bereit') }));
  const passt = wo => p.evaluate(() => { // alles bleibt im Bild, nichts liegt übereinander
    const aus = [], r = e => { if (e.tagName !== 'H2') return e.getBoundingClientRect(); const t = document.createRange(); t.selectNodeContents(e); return t.getBoundingClientRect(); }, sicher = r(document.querySelector('.oben')), leiste = r(document.getElementById('leiste')), wand = r(document.getElementById('wand'));
    const trifft = (a, c) => a.left < c.right - 1 && a.right > c.left + 1 && a.top < c.bottom - 1 && a.bottom > c.top + 1;
    for (const e of document.querySelectorAll('.leiste *,.ding:not(.weg),.ding:not(.weg) *,.luecke,.sicht h2,#halle [data-teil]')) { const q = r(e), n = (e.dataset && (e.dataset.teil || e.dataset.stelle)) || e.id || e.tagName + ' ' + e.textContent.slice(0, 20); if (!q.width) continue;
      if (q.left < -1 || q.right > innerWidth + 1 || q.top < -1 || q.bottom > innerHeight + 1) aus.push('aus dem Bild: ' + n); if (!e.closest('.leiste') && trifft(q, leiste)) aus.push('unter der Leiste: ' + n); if (e.closest('#halle') && wand.width && trifft(q, wand)) aus.push('unter der Wand: ' + n); if (!e.closest('.leiste') && trifft(q, sicher)) aus.push('unter den Knöpfen oben: ' + n); }
    for (const e of document.querySelectorAll('#titel,#text,.ding b,.sicht h2')) if (e.scrollWidth > e.clientWidth + 1) aus.push('zu breit: ' + e.textContent);
    for (const e of document.querySelectorAll('.luecke,.ding:not(.weg)')) if (r(e).width && r(e).width < 32) aus.push('zu klein: ' + Math.round(r(e).width)); return [...new Set(aus)];
  }).then(a => a.forEach(x => soll(false, wo + ': ' + x)));
  const mitte = async sel => { const q = await p.locator(sel).first().boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; };
  let nr = 0;
  async function legen(teil, ziel) { const [x, y] = await mitte(`.ding[data-teil="${teil}"]:not(.weg)`), [a, c] = await mitte(ziel);
    if (nr++ % 2) { await p.mouse.click(x, y); soll(await p.locator('.ding.gewaehlt').count() === 1, teil + ' lässt sich nicht antippen'); await p.mouse.click(a, c); }
    else { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move((x + a) / 2, (y + c) / 2, { steps: 4 }); await p.mouse.move(a, c, { steps: 4 }); soll(await p.locator('.luecke.nah').count() === 1, teil + ': Stelle leuchtet nicht auf'); await p.mouse.up(); } }
  async function runde(teile, name) { await p.waitForTimeout(600); const erste = await lage(); await passt(name); await bild(name); let i = 0;
    for (const t of teile) { const texte = await p.evaluate(t => radlFahrrad.TEIL[t], t), falsch = await p.evaluate(t => { const l = [...document.querySelectorAll('.luecke')].findIndex(e => e.dataset.nimmt !== t); return l; }, t);
      if (falsch >= 0) { await p.evaluate(i => { document.querySelectorAll('.luecke').forEach(e => e.removeAttribute('id')); document.querySelectorAll('.luecke')[i].id = 'pruefziel'; }, falsch); await legen(t, '#pruefziel'); const l = await lage(); soll(l.text === texte.hilfe && !l.gruen, `${t}: Hinweis fehlt, steht: ${l.text}`); soll(await p.locator(`.ding[data-teil="${t}"]:not(.weg)`).count() > 0, t + ' ist nach dem Fehler weg'); await passt(t + ' falsch'); await p.waitForTimeout(350); }
      const zahl = await p.locator('.luecke').count(); await legen(t, `.luecke[data-nimmt="${t}"]`); const l = await lage(); soll(l.text === texte.info && l.gruen, `${t}: Erklärung fehlt, steht: ${l.text}`); soll(await p.locator('.luecke').count() < zahl, t + ': Stelle ist noch leer'); soll(await p.locator('.haken').count() === 1, t + ': Haken fehlt'); await passt(t + ' richtig'); await p.waitForTimeout(500); if (++i < 3 || i === teile.length) await bild(`${name}-${t}-${i}`); }
    soll((await lage()).bereit, name + ': Pfeil weiter wird nicht dunkel'); await p.click('#weiter'); await vor(0.5); return erste; }

  // Startbild und Einstieg
  soll(await p.isVisible('#los') && await p.isHidden('#leiste'), 'Startbild'); soll(await p.evaluate(() => [...document.querySelectorAll('.startbild h1,.startbild p,#los')].every(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth && e.scrollWidth <= e.clientWidth + 1; })), 'Startbild läuft aus dem Bild'); await bild('startbild');
  await p.click('#los'); await p.waitForTimeout(2100); for (const [s, n] of [[1, 'fahrt'], [2.2, 'lampe'], [2.7, 'klingel']]) { await vor(s); await bild(n); }
  soll(await p.isVisible('#weiter') && await p.isHidden('#titel'), 'im Einstieg fehlt der Pfeil'); await vor(1.3);
  const ab = await p.evaluate(() => { const f = radlFahrrad.film, m = document.getElementById('rad').getScreenCTM(); return Math.max(...[[0, RadlFahrradBild.H], [1, RadlFahrradBild.V]].map(([i, [x, y]]) => { const q = new THREE.Vector3(f.fuchs.position.x + (i ? .524 : -.5), .33, f.fuchs.position.z).project(f.kamera); return Math.hypot((q.x + 1) * innerWidth / 2 - m.a * x - m.e, (1 - q.y) * innerHeight / 2 - m.d * y - m.f); })); }); soll(ab < 6, 'Überblendung verrutscht um ' + Math.round(ab)); await bild('ueberblendung'); await vor(0.7);
  // Durchgang mit Fehlern
  await runde(['ruecklicht', 'klingel', 'bremse-h', 'bremse-v', 'scheinwerfer'], 'teile'); await runde(['rot', 'pedale', 'weiss'], 'dunkel'); await runde(['speichen', 'speichen'], 'seite');
  await p.waitForTimeout(600); soll((await lage()).art === 'ringe', 'Reflexstreifen fehlen'); await passt('ringe'); await bild('ringe'); await p.click('#weiter.bereit'); await vor(0.5); await p.waitForTimeout(300);
  await passt('suche'); await bild('suche'); const tippe = async (n, i = 0) => { const [x, y] = await p.evaluate(([n, i]) => { const [x, y] = radlFahrrad.STELLEN[n][i], m = document.getElementById('rad').getScreenCTM(); return [m.a * x + m.e, m.d * y + m.f]; }, [n, i]); await p.mouse.click(x, y); return lage(); };
  for (const [n, t] of Object.entries(await p.evaluate(() => radlFahrrad.PFLICHT))) for (let i = 0; i < await p.evaluate(n => radlFahrrad.STELLEN[n].length, n); i++) { const l = await tippe(n, i); soll(l.text === t && !l.gruen, `Antippen von ${n} ${i}: ${l.text}`); }
  for (const [n, [t]] of Object.entries(await p.evaluate(() => radlFahrrad.NUETZLICH))) { const l = await tippe(n); soll(l.titel === t && l.gruen, `Antippen von ${n}: ${l.titel}`); await passt(n); await p.waitForTimeout(500); await bild(n); }
  await p.click('#weiter.bereit'); await vor(0.5); await p.waitForTimeout(300); soll((await lage()).titel === 'Geschafft', 'Ende nicht erreicht: ' + (await lage()).titel); soll(await p.isDisabled('#weiter') && await p.isVisible('#startseite'), 'Knöpfe am Ende'); await passt('ende'); await bild('ende');
  // Noch einmal, nur mit den Pfeilen, auch mitten im Wechsel und beim Ziehen
  await p.click('#antworten button'); await vor(0.5); soll((await lage()).art === 'teile' && await p.isDisabled('#zurueckblaettern') && await p.isHidden('#startseite'), 'Noch einmal'); const folge = ['teile', 'dunkel', 'seite', 'ringe', 'ganz', 'ganz'];
  const [x, y] = await mitte('.ding'); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 90, y - 60, { steps: 3 }); await p.evaluate(() => document.getElementById('weiter').click()); await p.mouse.up(); await vor(0.5); soll(await p.locator('.zieht').count() === 0, 'gezogenes Teil bleibt hängen');
  await p.click('#zurueckblaettern'); await vor(0.1); await p.click('#weiter'); await vor(0.5); for (let i = 1; i < 5; i++) { soll((await lage()).art === folge[i], `Schritt ${i}: ${(await lage()).art}`); await p.click('#weiter'); await vor(0.1); await p.click('#zurueckblaettern'); await vor(0.5); soll((await lage()).art === folge[i], `zurück zu Schritt ${i}: ${(await lage()).art}`); await p.click('#weiter'); await vor(0.5); }
  soll((await lage()).titel === 'Ende der Übung', 'nach dem Blättern steht: ' + (await lage()).titel); soll(!await p.evaluate(() => document.body.classList.contains('blass')), 'Bild bleibt ausgeblendet');
  hier = false; await p.click('#zurueck'); await p.waitForURL('**/index.html'); await b.close(); console.log(fehler.length ? fehler.length + ' Fehler' : `Alles in Ordnung (${W} x ${H})`); process.exitCode = fehler.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
