/* Spielt app/schilder-erkennen.html im Browser durch (Playwright nötig).
   Aufruf: node werkzeuge/schilder-pruefen.cjs [Ordner für Bilder] [Breite] [Höhe]
   Jede dritte Aufgabe wird zuerst falsch beantwortet. Die Uhr der Seite wird von Hand weitergestellt.
   Geprüft: richtige Antwort, Hinweis, Schild auf der Karte und auf der Straße, Tippflächen frei, nichts läuft aus dem Bild, Grün, Wiederholung in Runde 4, Vergleiche, Ende, Überspringen, Zurück. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const ordner = process.argv[2] === '-' ? '' : process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, fehler = [];
const soll = (gut, was) => { if (!gut) { fehler.push(was); console.error('FEHLER: ' + was); } };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: W, height: H } });
  let hier = true, nr = 0, bilder = 0, bilderGruen = 0; p.on('pageerror', e => hier && soll(false, e.message)); p.on('console', m => hier && m.type() === 'error' && soll(false, m.text()));
  await p.addInitScript(() => { window.radlFilm = true; }); await p.goto('file://' + path.resolve(__dirname, '../app/schilder-erkennen.html')); await p.waitForFunction('window.radlSchilder', null, { timeout: 9000 });
  if (ordner) fs.mkdirSync(ordner, { recursive: true });
  const vor = sek => p.evaluate(async s => { for (let i = 0; i < s * 15; i++) { radlSchilder.schritt(1 / 15); await 0; await 0; await 0; await 0; } }, sek);
  const bild = async name => { if (!ordner) return; await p.evaluate(() => radlSchilder.malen()); await p.screenshot({ path: `${ordner}/${String(++bilder).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 80 }); };
  const lage = () => p.evaluate(() => { const a = radlSchilder.aufgabe, id = Object.keys(radlSchilder.A).find(k => radlSchilder.A[k] === a), t = i => document.getElementById(i).textContent; return { id, tippen: !!a.tippen, richtig: a.richtig, antworten: a.antworten, hilfe: a.hilfe, genau: a.genau, titel: t('titel'), text: t('text'), runde: t('runde'), tafel: !document.getElementById('vergleich').hidden }; });
  const punkt = name => p.evaluate(n => { const { s, kam, verdeckt } = radlSchilder; s.sehen(kam, verdeckt); const f = s.felder[n], c = new THREE.Vector3(f.x, 0.15, f.z).project(s.kamera), o = { x: (c.x + 1) / 2 * s.b, y: (1 - c.y) / 2 * s.h }; o.frei = document.elementFromPoint(o.x, o.y)?.tagName === 'CANVAS'; return o; }, name);
  const passt = wo => p.evaluate(() => { // Leiste und Karten bleiben im Bild, der Zurück-Knopf ist frei
    const aus = []; for (const e of document.querySelectorAll('.leiste *,.schildkarte,.schildkarte *,.vergleich figure,.unter *')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < -1)) aus.push(e.tagName + '.' + e.className); }
    for (const e of document.querySelectorAll('#titel,#text,#antworten button,.schildkarte,.vergleich b')) if (e.scrollWidth > e.clientWidth + 1) aus.push('zu breit: ' + e.textContent);
    const r = document.getElementById('zurueck').getBoundingClientRect(); if (!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('#zurueck')) aus.push('Zurück-Knopf verdeckt'); const k = document.getElementById('schildkarte').getBoundingClientRect(); if (k.width && k.left < r.right && k.top < r.bottom && k.right > r.left) aus.push('Karte auf dem Zurück-Knopf'); return aus.join(', '); }).then(a => soll(!a, wo + ': ' + a));
  const gesehen = [], falsch = [], vergleiche = [], WAHL = { 0: 1, 1: 0, links: 'rechts', rechts: 'links', geradeaus: 'links', rad: 'geh' };
  await vor(0.1);
  for (let i = 0; i < 60; i++) {
    let l = await lage(); if (l.titel === 'Geschafft') break;
    if (l.tafel) { vergleiche.push(l.text); await passt('Vergleich'); soll(await p.evaluate(() => document.querySelectorAll('.vergleich .szene').length === 2), 'Vergleich ohne zwei Bilder'); await bild('vergleich'); await p.click('#antworten button'); await vor(0.3); continue; }
    nr++; gesehen.push(l.id); await vor(2.4); await passt(l.id + ' Frage'); await bild(l.id);
    const antworten = async w => { if (l.tippen) { const o = await punkt(w); soll(o.frei, `${l.id}: Fläche ${w} verdeckt`); await p.mouse.click(o.x, o.y); } else await p.click(`#antworten button:text-is("${l.antworten[w]}")`);
      await vor(0.3); const gruen = await p.evaluate(() => { const a = radlSchilder.aufgabe, f = radlSchilder.s.felder; return a.tippen ? Object.keys(f).filter(n => f[n].art === 'gruen').join() + (document.querySelector('.haken') ? '' : ' ohne Haken') : [...document.querySelectorAll('.knopf.richtig')].map(k => k.textContent).join(); }), ist = w === l.richtig;
      soll(gruen === (ist ? (l.tippen ? w : l.antworten[w]) : l.tippen ? ' ohne Haken' : ''), `${l.id}: grün ist „${gruen}“ nach Antwort ${w}`); if (ist && bilderGruen++ < 2 || ist && l.id === 'getrenntSeite') { await p.waitForTimeout(450); await bild(l.id + '-gruen'); } await vor(0.8); };
    if (l.tippen) for (const f of await p.evaluate(() => Object.keys(radlSchilder.s.felder))) soll((await punkt(f)).frei, `${l.id}: Fläche ${f} verdeckt`);
    if (nr % 3 === 0 && !/^Runde 4/.test(l.runde)) { falsch.push(l.id); await antworten(WAHL[l.richtig]); await vor(0.5); const h = await lage(); soll(h.text === l.hilfe, `${l.id}: Hinweis fehlt, steht: ${h.text}`); await p.waitForTimeout(350); await passt(l.id + ' Hinweis'); await bild(l.id + '-hinweis'); }
    await antworten(l.richtig); const g = await lage(); soll(g.titel === 'Genau.' && g.text === l.genau, `${l.id}: nach der richtigen Antwort steht „${g.titel} ${g.text}“`); await passt(l.id + ' Genau');
    if (nr % 2) { await vor(1.5); await p.click('#antworten button'); } else { await vor(7); await bild(l.id + '-genau'); await p.click('#antworten button'); } await vor(0.3); // auch mitten in der Bewegung weitertippen
  }
  const l = await lage(), alle = await p.evaluate(() => Object.keys(radlSchilder.A)); soll(l.titel === 'Geschafft', 'Ende nicht erreicht: ' + l.titel);
  for (const id of alle) soll(gesehen.includes(id), id + ' kam nicht vor'); for (const id of falsch) soll(gesehen.filter(g => g === id).length === 2, id + ' wurde nicht wiederholt'); soll(vergleiche.length === 5, vergleiche.length + ' Vergleiche');
  await passt('Ende'); await bild('ende'); soll(await p.isVisible('#startseite'), 'Startseite-Knopf fehlt'); await p.click('#antworten button'); await vor(0.5); soll(/^Runde 1/.test((await lage()).runde), 'Neustart');
  // Zweiter Durchgang: alles überspringen, mitten in der Fahrt und während der Frage. Danach muss auch wieder normal gespielt werden können
  let n = 0; for (; n < 40 && await p.isVisible('#ueberspringen'); n++) { await vor(n % 2 ? 0.1 : 2.4); if (n === 1 || n === 7) await passt('Überspringen'); await p.click('#ueberspringen'); await vor(0.3); }
  const e = await lage(); soll(n === alle.length, n + ' Aufgaben übersprungen, es gibt ' + alle.length); soll(e.titel === 'Ende der Übung' && !e.tafel, 'nach dem Überspringen steht: ' + e.titel); await bild('uebersprungen');
  await p.click('#antworten button'); await vor(3); soll((await lage()).antworten.length === await p.locator('#antworten button').count(), 'nach dem Überspringen fehlen Antworten');
  hier = false; await p.click('#zurueck'); await p.waitForURL('**/index.html'); await b.close(); console.log(fehler.length ? fehler.length + ' Fehler' : `Alles in Ordnung (${W} x ${H}, ${nr} Aufgaben, ${falsch.length} wiederholt)`); process.exitCode = fehler.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
