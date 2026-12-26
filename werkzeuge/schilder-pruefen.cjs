/* Spielt app/schilder-erkennen.html im Browser durch (Playwright nötig).
   Aufruf: node werkzeuge/schilder-pruefen.cjs [Ordner für Bilder] [Breite] [Höhe] [Teil]
   Teil 1 spielt einen Durchgang mit Fehlern, Teil 2 den ganzen Vorrat der Runde 4, Teil 3 prüft Pfeile und Ton. Ohne Angabe läuft alles nacheinander.
   Jede dritte Aufgabe wird zuerst falsch beantwortet. Die Uhr der Seite wird von Hand weitergestellt.
   Geprüft: Startbild, richtige Antwort, Hinweis, Schild auf der Karte und auf der Straße, Tippflächen frei, nichts läuft aus dem Bild, Grün, Wiederholung in Runde 4, Vergleiche, Ende, Blättern mit den Pfeilen, Tonschalter, Startseite. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const ordner = process.argv[2] === '-' ? '' : process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, teil = n => !process.argv[5] || +process.argv[5] === n, fehler = [];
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
    const r = document.getElementById('zurueck').getBoundingClientRect(); if (!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('#zurueck')) aus.push('Startseite-Knopf verdeckt'); const ton = document.querySelector('.oben').getBoundingClientRect(); for (const f of document.querySelectorAll('.vergleich figure')) { const q = f.getBoundingClientRect(); if (q.width && q.left < ton.right && q.top < ton.bottom) aus.push('Vergleich unter den Knöpfen oben'); } const pf = [...document.querySelectorAll('.blaettern')].map(e => e.getBoundingClientRect()); if (pf.some(q => q.width < 44) || Math.abs(pf[0].top + pf[0].bottom - pf[1].top - pf[1].bottom) > 3) aus.push('Pfeile nicht auf einer Höhe'); const k = document.getElementById('schildkarte').getBoundingClientRect(); if (k.width && k.left < ton.right && k.top < ton.bottom && k.right > ton.left) aus.push('Karte auf den Knöpfen oben'); return aus.join(', '); }).then(a => soll(!a, wo + ': ' + a));
  const gesehen = [], falsch = [], vergleiche = [], WAHL = { 0: 1, 1: 0, links: 'rechts', rechts: 'links', geradeaus: 'links', rad: 'geh' };
  soll(await p.isVisible('#los') && await p.isHidden('#leiste') && await p.isHidden('#schildkarte'), 'Startbild'); soll(await p.evaluate(() => [...document.querySelectorAll('.startbild h1,.startbild p,#los')].every(e => { const r = e.getBoundingClientRect(), o = document.querySelector('.oben').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && (r.top >= o.bottom || r.left >= o.right); })), 'Startbild läuft aus dem Bild'); await bild('start');
  await p.click('#los'); await p.waitForTimeout(2100); soll(await p.isHidden('#startbild') && await p.isVisible('#leiste') && await p.evaluate(() => document.body.className === 'perspektive'), 'Übung öffnet sich nicht');
  await vor(0.1);
  const spielen = async mitFehlern => { nr = 0; for (let i = 0; i < 60; i++) {
    let l = await lage(); if (l.titel === 'Geschafft' || l.titel === 'Ende der Übung') break; if (!mitFehlern && !/^Runde 4/.test(l.runde)) { await p.click('#weiter'); await vor(0.3); continue; }
    if (l.tafel) { vergleiche.push(l.text); await passt('Vergleich'); soll(await p.evaluate(() => document.querySelectorAll('.vergleich .szene').length === 2), 'Vergleich ohne zwei Bilder'); await bild('vergleich'); await p.click('#weiter.bereit'); await vor(0.3); continue; }
    nr++; gesehen.push(l.id); await vor(2.4); await passt(l.id + ' Frage'); await bild(l.id);
    const antworten = async w => { if (l.tippen) { const o = await punkt(w); soll(o.frei, `${l.id}: Fläche ${w} verdeckt`); await p.mouse.click(o.x, o.y); } else await p.click(`#antworten button:text-is("${l.antworten[w]}")`);
      await vor(0.3); const gruen = await p.evaluate(() => { const a = radlSchilder.aufgabe, f = radlSchilder.s.felder; return a.tippen ? Object.keys(f).filter(n => f[n].art === 'gruen').join() + (document.querySelector('.haken') ? '' : ' ohne Haken') : [...document.querySelectorAll('.knopf.richtig')].map(k => k.textContent).join(); }), ist = w === l.richtig;
      soll(gruen === (ist ? (l.tippen ? w : l.antworten[w]) : l.tippen ? ' ohne Haken' : ''), `${l.id}: grün ist „${gruen}“ nach Antwort ${w}`); if (ist && bilderGruen++ < 2 || ist && l.id === 'getrenntSeite') { await p.waitForTimeout(450); await bild(l.id + '-gruen'); } await vor(0.8); };
    if (l.tippen) for (const f of await p.evaluate(() => Object.keys(radlSchilder.s.felder))) soll((await punkt(f)).frei, `${l.id}: Fläche ${f} verdeckt`);
    if (mitFehlern && nr % 3 === 0 && !/^Runde 4/.test(l.runde)) { falsch.push(l.id); await antworten(WAHL[l.richtig]); await vor(0.5); const h = await lage(); soll(h.text === l.hilfe, `${l.id}: Hinweis fehlt, steht: ${h.text}`); await p.waitForTimeout(350); await passt(l.id + ' Hinweis'); await bild(l.id + '-hinweis'); }
    await antworten(l.richtig); const g = await lage(); soll(g.titel === 'Genau.' && g.text === l.genau, `${l.id}: nach der richtigen Antwort steht „${g.titel} ${g.text}“`); await passt(l.id + ' Genau');
    if (nr % 2) { await vor(1.5); await p.click('#weiter.bereit'); } else { await vor(7); await bild(l.id + '-genau'); await p.click('#weiter.bereit'); } await vor(0.3); // auch mitten in der Bewegung weitertippen
  } };
  if (teil(1)) { await spielen(true);
  const l = await lage(); soll(l.titel === 'Geschafft', 'Ende nicht erreicht: ' + l.titel);
  soll(nr === 15, nr + ' Aufgaben statt 15'); for (const id of falsch) soll(gesehen.filter(g => g === id).length === 2, id + ' wurde nicht wiederholt'); soll(vergleiche.length === 3, vergleiche.length + ' Vergleiche');
  await passt('Ende'); await bild('ende'); soll(await p.isDisabled('#weiter'), 'Pfeil weiter am Ende noch aktiv'); await p.click('#zurueckblaettern'); await vor(0.5); soll(/^Runde 4/.test((await lage()).runde) && await p.isHidden('#startseite'), 'vom Ende zurück'); await p.click('#weiter'); await vor(0.5); soll((await lage()).titel === 'Geschafft', 'wieder am Ende: ' + (await lage()).titel); soll(await p.isVisible('#startseite'), 'Startseite-Knopf fehlt'); await p.click('#antworten button'); await vor(0.5); soll(/^Runde 1/.test((await lage()).runde), 'Neustart'); }
  if (teil(2)) { const alle = await p.evaluate(() => Object.keys(radlSchilder.A)); gesehen.push('gewaehren', 'stopp', 'gewaehrenAuto', 'vorfahrtstrasse', 'abknickendLinks', 'abknickendAuto', 'abknickendWarten', 'gemeinsam', 'getrennt', 'getrenntSeite', 'verbot');
  for (let d = 0; d < 3; d++) { await spielen(false); soll(nr === 4, nr + ' Aufgaben in Runde 4'); await p.click('#antworten button'); await vor(0.5); } for (const id of alle) soll(gesehen.includes(id), id + ' kam nicht vor'); // Runde 4 zieht aus einem Vorrat, nach drei Durchgängen war jedes Schild dran
  }
  if (teil(3)) {
  // Noch ein Durchgang: alles mit dem Pfeil überblättern, mitten in der Fahrt und während der Frage. Zwischendurch zurück, danach muss wieder normal gespielt werden können
  soll(await p.isDisabled('#zurueckblaettern'), 'Pfeil zurück am Anfang aktiv'); const folge = [], hier_ = async () => { const l = await lage(); return l.tafel ? l.text : l.id; };
  let n = 0; for (; n < 40 && await p.isEnabled('#weiter'); n++) { await vor(n % 2 ? 0.1 : 2.4); if (n === 1 || n === 7) await passt('Blättern'); folge.push(await hier_());
    if (n === 4 || n === 9) { await p.click('#zurueckblaettern'); await vor(0.4); soll(await hier_() === folge[n - 1], 'zurück führt nicht zur Aufgabe davor'); await p.click('#weiter'); await vor(0.4); soll(await hier_() === folge[n], 'danach fehlt die Aufgabe von vorher'); }
    await p.click('#weiter'); await vor(0.4); }
  const e = await lage(); soll(n === 18, n + ' Schritte geblättert statt 18'); soll(e.titel === 'Ende der Übung' && !e.tafel && e.text.includes('15 Aufgaben'), 'nach dem Blättern steht: ' + e.titel + ' ' + e.text); await bild('uebersprungen');
  await p.click('#antworten button'); await vor(3); soll((await lage()).antworten.length === await p.locator('#antworten button').count(), 'nach dem Blättern fehlen Antworten');
  // Tonschalter: aus bleibt aus, auch nach dem Neuladen
  soll(await p.evaluate(() => RadlTon.laeuft), 'Ton läuft nicht'); await p.click('#ton'); await p.waitForTimeout(150); soll(await p.getAttribute('#ton', 'aria-pressed') === 'false' && !await p.evaluate(() => RadlTon.laeuft), 'Ton lässt sich nicht ausschalten'); await p.reload(); await p.waitForFunction('window.radlSchilder'); soll(await p.getAttribute('#ton', 'aria-pressed') === 'false', 'Ton nach dem Neuladen wieder an'); await bild('ton-aus');
  }
  hier = false; await p.click('#zurueck'); await p.waitForURL('**/index.html'); await b.close(); console.log(fehler.length ? fehler.length + ' Fehler' : `Alles in Ordnung (${W} x ${H}, ${gesehen.length} Aufgaben, ${falsch.length} wiederholt)`); process.exitCode = fehler.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
