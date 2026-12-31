/* Spielt alle „Ideen für eine Übung“ im Browser durch: Karte antippen, aufstellen wie ein Kind (Teil antippen, Stelle antippen), losfahren, Erklärung lesen.
   Aufruf: node werkzeuge/ideen-seite-pruefen.cjs [Breite] [Höhe] [Ordner für Bilder] [id einer Aufgabe]. Nach jeder Änderung an ideen.js, ideen-aufgaben.js, ideen.css oder freies-feld.js,
   in mehreren Größen, etwa 1180 820, 820 1180, 390 844 und 844 390. Ob die Erklärungen immer stimmen, prüft ideen-pruefen.js */
const { chromium } = require('playwright'), path = require('path');
const breite = +(process.argv[2] || 1180), hoehe = +(process.argv[3] || 820), ordner = process.argv[4], nur = process.argv[5];
const SEITE = 'file://' + path.join(__dirname, '../app/freies-feld.html');
// [Teil, x, y, Knopf in der Bedienung danach]. Die Stellen sind absichtlich ungenau
const FAELLE = {
  kreuzung: { 'rechts-vor-links': [['fuchs', 20, 90], ['auto', 95, -20]], 'links-abbiegen': [['fuchs', 18, 100, 'Links'], ['auto', -20, -80]], stoppschild: [['206', 40, 70], ['fuchs', 20, 110], ['auto', -110, 10]] },
  einmuendung: { 'ohne-schilder': [['fuchs', -90, 12], ['auto', 20, 100]], 'rechts-abbiegen': [['fuchs', -120, 12, 'Rechts'], ['fuss', -50, 45]], 'ampel-und-stoppschild': [['ampel', 40, 60, 'Grün'], ['206', 40, 80], ['fuchs', 20, 110]] },
  kreisverkehr: { handzeichen: [['fuchs', 20, 160, '3. Ausfahrt']], einfahren: [['fuchs', 20, 175], ['auto', -150, 15]], ausfahren: [['fuchs', 20, 160, '1. Ausfahrt'], ['fuss', 140, -60]] },
  gerade: { zebrastreifen: [['zebra', 20, 0], ['fuss', 30, 60], ['fuchs', -130, 15]], 'ohne-zebrastreifen': [['fuss', 10, 70], ['auto', -140, 14]], 'parkendes-auto': [['parkt', 0, 15], ['fuchs', -140, 15], ['auto', 130, -15]] },
  uebungsplatz: { radweg: [['fuchs', 0, 130]], 'vorfahrt-gewaehren': [['205', -240, -30], ['rad', -190, -12], ['fuchs', -262, 90]], rundfahrt: [['fuchs', -40, -8], ['rad', 288, 70], ['rad', -290, -40]] }
};
let fehler = 0; const melden = (...a) => { fehler++; console.log('FEHLER', ...a); };

async function strasse(browser, name) {
  const k = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: true }), s = await k.newPage(); s.setDefaultTimeout(5000);
  s.on('pageerror', e => melden(name, e.message)); s.on('console', m => m.type() === 'error' && melden(name, m.text()));
  await s.goto(SEITE); await s.click(`[data-strasse=${name}]`);
  const bild = async n => { if (ordner) await s.screenshot({ path: `${ordner}/${name}-${n}.png` }); };
  const stelle = (x, y) => s.evaluate(([x, y]) => { const r = document.getElementById('platz').getBoundingClientRect(), z = radlfuchsFeld.sicht; return [r.left + x * z.k + z.ox, r.top + y * z.k + z.oy]; }, [x, y]);
  const fertig = () => s.$$eval('.ideenschritte li', l => l.map(e => e.classList.contains('fertig')));
  const passt = async wo => { // nichts läuft über den Rand, alles ist groß genug zum Tippen
    const l = await s.evaluate(() => { const aus = []; for (const e of document.querySelectorAll('.idee,.idee *,.ideenwahl,.ideenwahl *,.ideenknopf')) { const r = e.getBoundingClientRect(); if (!r.width) continue; if (r.left < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) aus.push('ragt hinaus: ' + (e.className || e.tagName)); if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && getComputedStyle(e).display !== 'inline') aus.push('zu breit: ' + (e.className || e.tagName)); if (e.tagName === 'BUTTON' && (r.width < 44 || r.height < 44)) aus.push('zu klein: ' + e.textContent); } const f = document.getElementById('platz').getBoundingClientRect(); if (document.getElementById('platz').scrollTop || document.getElementById('platz').scrollLeft) aus.push('Straße verschoben'); if (f.height < 150) aus.push('Straße nur noch ' + Math.round(f.height) + ' hoch'); return aus; });
    l.forEach(x => melden(name, wo, x));
  };
  await passt('Knopf'); await bild('0-knopf');
  let nr = 0;
  for (const id in FAELLE[name]) {
    nr++; if (nur && nur !== id) continue;
    if (await s.isVisible('.ideenknopf')) await s.click('.ideenknopf'); else await s.click('text=Andere Idee');
    if (await s.locator('.ideenkarten .ideenkarte').count() !== 3) melden(name, 'nicht drei Karten');
    await s.waitForTimeout(250); await passt('Karten'); if (nr === 1) await bild('1-karten');
    await s.click(`.ideenkarten .ideenkarte >> nth=${nr - 1}`); await s.waitForSelector('.idee .ideenkarte'); await s.waitForTimeout(450); await passt(id);
    if ((await fertig()).some(Boolean)) melden(id, 'schon am Anfang etwas abgehakt');
    let i = 0;
    for (const [typ, x, y, knopf] of FAELLE[name][id]) {
      await s.click(`.teil[data-typ="${typ}"]`); await s.waitForTimeout(150); await s.mouse.click(...await stelle(x, y)); await s.waitForTimeout(60);
      if (knopf) { await s.click(`.bedienung button:has-text("${knopf}")`); await s.waitForTimeout(typ === 'ampel' ? 4500 : 60); }
      let f = await fertig(); for (let j = 0; j < 20 && !f[i]; j++) { if (id === 'rundfahrt') break; await s.waitForTimeout(80); f = await fertig(); } if (id !== 'rundfahrt' && !f[i]) melden(id, 'Schritt', i + 1, 'nicht abgehakt', await s.locator('.hinweis').allTextContents()); i++;
    }
    await s.keyboard.press('Escape'); await s.waitForTimeout(200); await bild(`${nr + 1}a-${id}`);
    if (!await s.locator('#alle.bereit').count()) melden(id, 'Losfahren nicht hervorgehoben');
    if (await s.locator('.warum.da').count()) melden(id, 'Erklärung zu früh');
    await s.click('#alle');
    if (id === 'rundfahrt') { // statt zu lenken: den Fuchs von Hand über den Platz führen
      for (let j = 0; j < 160 && !await s.locator('.ideensatz:not(.fort)').count(); j++) { await s.evaluate(() => { const p = radlfuchsFeld.platz, f = p.dinge.find(d => d.typ === 'fuchs'); for (let i = 0; i < 90; i++) { if (p.lenkbar(f)) { const w = { 'hW+': 0, 'hM+': 1, 'kS+': 1, 'unten-': 0, 'vN+': 1, 'vS+': -1, 'untenL+': 0 }[f.folge[0]]; if (w !== undefined && f.wunsch !== w && p.wuensche(f).includes(w)) p.wuenschen(f, w); } p.schritt(1 / 60); } radlfuchsFeld.neuZeichnen(); }); await s.waitForTimeout(20); }
      if (!await s.locator('.ideensatz:not(.fort)').count()) melden(id, 'Ziele nicht erreicht', await fertig());
    } else {
      await s.waitForSelector('.warum.da', { timeout: 12000 }).catch(() => melden(id, 'keine Erklärung')); await bild(`${nr + 1}b-${id}`);
      if (await s.locator('.warum.da').count()) { await s.click('.warum'); if (!await s.isVisible('.ideensatz')) melden(id, 'Erklärung nicht zu sehen'); }
    }
    await s.waitForTimeout(280); await passt(id + ' Erklärung'); await bild(`${nr + 1}c-${id}`);
    await s.click('#zurueck'); await s.waitForTimeout(100);
    if (await s.isVisible('.ideensatz') || await s.locator('.warum.da').count()) melden(id, 'nach „Zurück zum Start“ steht die Erklärung noch da');
    if (id === 'rechts-vor-links') { // Grenzfälle: noch ein Fahrzeug, allein losgefahren, falsch herum
      await s.evaluate(() => { radlfuchsFeld.platz.neu('lkw', -100, 10); }); await s.click('#alle'); await s.waitForTimeout(200); if (!(await s.locator('.hinweis').allTextContents()).join().includes('noch mehr')) melden(id, 'kein Hinweis auf zu viele Fahrzeuge'); await s.click('#zurueck');
      await s.evaluate(() => { const p = radlfuchsFeld.platz; p.weg(p.dinge.find(d => d.typ === 'lkw')); p.los(p.dinge.find(d => d.typ === 'fuchs')); }); await s.waitForTimeout(3500); if (await s.locator('.warum.da').count()) melden(id, 'Erklärung, obwohl nur der Fuchs fährt'); await s.click('#zurueck');
      await s.evaluate(() => { const p = radlfuchsFeld.platz; p.weg(p.dinge.find(d => d.typ === 'fuchs')); }); await s.click('.teil[data-typ=fuchs]'); await s.mouse.click(...await stelle(-20, 100)); await s.waitForTimeout(80); if (!(await s.locator('.hinweis').allTextContents()).join().includes('Drehen')) melden(id, 'kein Hinweis aufs Drehen'); await bild('9-hinweis'); await s.keyboard.press('Escape');
      await s.reload(); await s.waitForTimeout(300); if (!await s.isVisible('.idee')) melden(id, 'nach dem Neuladen ist die Aufgabe weg');
    }
  }
  await s.click('.idee .zu'); if (await s.isVisible('.idee') || !await s.isVisible('.ideenknopf')) melden(name, 'Schließen geht nicht');
  await s.click('.ideenknopf'); await s.waitForTimeout(250); await s.keyboard.press('Escape'); if (await s.isVisible('.ideenwahl')) melden(name, 'Escape schließt die Karten nicht');
  if (name === 'gerade') { // eigenes Bauwerk geht nicht verloren
    const da = () => s.evaluate(() => radlfuchsFeld.platz.dinge.filter(d => !d.fest).length), vorher = await da(); await s.click('.ideenknopf'); await s.click('.ideenkarten .ideenkarte >> nth=0'); await s.waitForTimeout(500);
    if (!vorher || await da()) melden(name, 'Straße nicht leer'); await s.click('#leeren'); if (await da() !== vorher) melden(name, 'Zurückholen bringt nicht alles wieder');
    await s.click('#wechseln'); await s.click('[data-strasse=kreuzung]'); await s.waitForTimeout(200); if (await s.isVisible('.idee')) melden(name, 'Aufgabe bleibt nach dem Straßenwechsel stehen');
  }
  await k.close();
}
(async () => {
  const browser = await chromium.launch(), namen = Object.keys(FAELLE).filter(n => !nur || FAELLE[n][nur]);
  await Promise.all(namen.map(n => strasse(browser, n).catch(e => melden(n, e.message.split('\n').slice(0, 4).join(' ')))));
  await browser.close(); console.log(`${breite} x ${hoehe}:`, fehler ? fehler + ' Fehler' : 'Alles in Ordnung'); process.exitCode = fehler ? 1 : 0;
})();
