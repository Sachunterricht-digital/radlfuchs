/* Prüft den Zwischentest im Browser: node werkzeuge/zwischentest-pruefen.cjs [Ordner für Bilder|-] [Breite Höhe]
   1. Rechnet die Kreuzungen mit Rechts vor Links nach und vergleicht mit der eingetragenen Lösung
   2. Löst alles richtig, alles anders und mit Lücken, ändert Antworten vor dem Prüfen, holt Offenes nach, gibt ab und sieht die Lösungen an
   3. Auf jeder Seite: nichts ragt hinaus, Knöpfe groß genug, auf Tablets kein Scrollen, Bilder geladen
   4. Stadtplan: Der Halt steht in der Liste nach Station 6 und auf der Karte, verdeckt keine Nummer und öffnet den Test */
const { chromium } = require('playwright'), path = require('path');
const [ordner, B, H] = [process.argv[2] || '-', +process.argv[3] || 1180, +process.argv[4] || 820], app = 'file://' + path.join(__dirname, '../app/');
let fehler = 0, bild = 0; const sag = (gut, was) => { if (!gut) { fehler++; console.log('FEHLER', was); } };
(async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: B, height: H }, hasTouch: true }), tablet = B > 700 && H > 700;
  p.on('pageerror', e => sag(/Transition was/.test(e.message), e.message)); // Überblendung beim schnellen Seitenwechsel abgebrochen: harmlos
  p.on('requestfailed', r => sag(false, 'fehlt: ' + r.url()));
  await p.goto(app + 'zwischentest.html'); await p.evaluate(() => document.fonts.ready);
  const A = await p.evaluate(() => radlTest.AUFGABEN);

  // 1. Rechts von n (kommt von oben) ist w: Wer nach Süden fährt, hat Westen rechts
  const rechts = { n: 'w', w: 's', s: 'o', o: 'n' };
  for (const a of A.filter(x => x.arme)) {
    const da = { ...a.arme }, folge = [];
    while (Object.keys(da).length) { const frei = Object.keys(da).filter(w => !Object.values(da).includes(rechts[da[w]])); sag(frei.length === 1, a.bild + ': nicht genau einer frei'); if (!frei.length) break; folge.push(frei[0]); delete da[frei[0]]; }
    const soll = Array.isArray(a.gut) ? a.gut.map(n => a.wer[n]) : [a.wer[a.gut]]; sag(soll.every((w, i) => w === folge[i]), `${a.bild}: gerechnet ${folge}, eingetragen ${soll}`);
  }
  for (const a of A) { sag(!a.bild || a.alt, a.frage + ': Beschreibung fehlt'); sag(!!a.warum, a.frage + ': Erklärung fehlt'); if (Array.isArray(a.gut)) sag([...a.gut].sort().join() === a.antworten.map((_, i) => i).join(), a.frage + ': Reihenfolge unvollständig'); else sag(a.gut < a.antworten.length, a.frage); }

  async function seite(name, still) {
    await p.waitForTimeout(60);
    const m = await p.evaluate(() => ({ hoch: document.documentElement.scrollHeight - innerHeight, breit: document.documentElement.scrollWidth - innerWidth, text: document.body.innerText,
      klein: [...document.querySelectorAll('button,a')].filter(e => e.offsetParent && Math.min(e.offsetHeight, e.offsetWidth) < 44).map(e => e.textContent || e.id),
      ueber: [...document.querySelectorAll('.antworten button')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map(e => e.dataset.name), leer: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src) }));
    sag(m.breit <= 0, name + ': zu breit'); if (tablet && !still) sag(m.hoch <= 1, `${name}: scrollt um ${m.hoch}`); sag(!m.klein.length, name + ': kleine Knöpfe ' + m.klein); sag(!m.ueber.length, name + ': Text ragt hinaus ' + m.ueber); sag(!m.leer.length, name + ': Bild leer ' + m.leer); sag(!/falsch/i.test(m.text), name + ': „falsch“');
    if (ordner !== '-') await p.screenshot({ path: path.join(ordner, `${B}-${String(++bild).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80 });
  }
  const tippe = async n => { await p.waitForTimeout(420); await p.tap(`.antworten [data-n="${n}"]`); }, text = s => p.locator(s).innerText(), weiter = () => p.evaluate(() => document.querySelector('#weiter').click());
  async function durch(art, bilder) { // art(aufgabe, i) = Tipps
    await p.tap('.start .knopf');
    for (let i = 0; i < A.length; i++) {
      sag(await text('#stand') === `Aufgabe ${i + 1} von ${A.length}`, 'Zähler bei ' + (i + 1)); for (const n of art(A[i], i)) await tippe(n); if (bilder) await seite('Aufgabe ' + (i + 1)); sag(await p.locator('main .gut,.loesung').count() === 0, 'verrät vor dem Prüfen etwas');
      const n = art(A[i], i).length; sag(await text('#weiter') === (n ? 'Prüfen' : 'Überspringen'), 'Knopf bei ' + (i + 1)); await weiter(); if (!n) continue;
      sag((await text('.loesung')).includes(A[i].warum) && await p.locator('.antworten .gut').count() === [].concat(A[i].gut).length, 'Rückmeldung bei ' + (i + 1)); await seite('Rückmeldung ' + (i + 1)); await weiter();
    }
  }
  const richtig = a => [].concat(a.gut), anders = a => Array.isArray(a.gut) ? [...a.gut].reverse() : [(a.gut + 1) % a.antworten.length];

  // 2. alles richtig, dazwischen einmal zurück und umentschieden
  await seite('Start'); await p.tap('.start .knopf'); sag(await p.locator('#zurueck').isDisabled(), 'Zurück auf der ersten Aufgabe'); await tippe(0); await tippe(1); await tippe(0); sag((await p.evaluate(() => radlTest.antwort[0].join())) === '1', 'Bild lässt sich nicht abwählen'); await weiter(); await tippe(0); await p.tap('#zurueck'); await weiter(); sag(await p.locator('.antworten [data-n="0"].an').count() === 1, 'Antwort nach dem Blättern weg'); await tippe(1); sag(await p.locator('.antworten .an').count() === 1, 'zwei Antworten markiert');
  await p.reload(); sag(await text('#stand') === `Aufgabe 2 von ${A.length}` && await p.locator('.antworten [data-n="1"].an').count() === 1, 'nach dem Neuladen ist die Antwort weg');
  await p.goto(app + 'zwischentest.html'); sag(await p.locator('.start').count() === 1, 'neuer Aufruf beginnt nicht von vorn');
  const k = await p.locator('.start .knopf').boundingBox(); await p.mouse.dblclick(k.x + k.width / 2, k.y + k.height / 2); await p.evaluate(() => document.querySelector('.antworten button').dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 2 }))); sag(!(await p.evaluate(() => radlTest.antwort[0].length)), 'Doppeltipp auf den Start trägt eine Antwort ein');
  await p.goto(app + 'zwischentest.html'); await durch(richtig, true); await seite('Ergebnis'); sag((await text('h1')).includes(`${A.length} von ${A.length}`), 'alles richtig: ' + await text('h1')); sag(await p.locator('.ergebnis li a').count() === 0, 'Link trotz voller Punkte');
  // alles anders, eine Lücke
  await p.tap('.knoepfe .knopf:nth-child(2)'); await durch((a, i) => i === 4 ? [] : anders(a)); sag(/noch offen: 5\./.test(await text('main')), 'Lücke nicht gemeldet'); await p.tap('.knoepfe .knopf'); sag(await text('#stand') === `Aufgabe 5 von ${A.length}`, 'führt nicht zur Lücke');
  await weiter(); await p.tap('.abgabe .knopf.hell'); await seite('Ergebnis leer', true); sag((await text('h1')).includes(`0 von ${A.length}`), 'alles anders: ' + await text('h1')); sag(await p.locator('.ergebnis li a').count() === 6, 'Links zu den Stationen');
  for (const h of await p.$$eval('.ergebnis li a', l => l.map(a => a.getAttribute('href')))) sag(require('fs').existsSync(path.join(__dirname, '../app', h)), h + ' fehlt');
  await p.click('.ergebnis li a'); await p.waitForURL(/losfahren/); await p.goBack({ timeout: 20000 }); sag(await p.locator('.ergebnis').count() === 1, 'Ergebnis nach „Zurück“ weg');
  await p.tap('.knoepfe .knopf'); for (let i = 0; i < A.length; i++) { sag(await p.locator('.antworten .gut').count() === [].concat(A[i].gut).length, 'Lösung zeigt nicht genau das Richtige: ' + (i + 1)); sag((await text('.loesung')).includes(A[i].warum), 'Erklärung ' + (i + 1)); await weiter(); } sag(await p.locator('.ergebnis').count() === 1, 'zurück zum Ergebnis');

  // 4. Stadtplan
  await p.goto(app + 'stadtplan.html#zwischentest'); await p.waitForTimeout(500); if (ordner !== '-') await p.screenshot({ path: path.join(ordner, `${B}-plan.jpg`), type: 'jpeg', quality: 85 });
  const plan = await p.evaluate(() => { const l = [...document.querySelectorAll('.liste li')], i = l.findIndex(e => e.textContent === 'Zwischentest'), k = document.querySelector('a.nummer'), q = e => e.getBoundingClientRect(); let frei = true; if (k.offsetParent) for (const n of document.querySelectorAll('button.nummer')) { const a = q(k), c = q(n); if (Math.hypot(a.x + a.width / 2 - c.x - c.width / 2, a.y + a.height / 2 - c.y - c.height / 2) < a.width) frei = false; } const ul = document.querySelector('.liste'); return { vor: i > 0 && l[i - 1].textContent, frei, schmal: l.filter(e => e.offsetHeight < 44).length, rest: ul.scrollHeight - ul.clientHeight }; });
  sag(plan.vor === '6Straßenschilder 2', 'Halt steht nicht nach Station 6: ' + plan.vor); sag(plan.frei, 'Halt verdeckt eine Nummer'); sag(!plan.schmal, 'Zeilen zu schmal'); if (tablet) sag(plan.rest <= 0, 'Liste scrollt um ' + plan.rest);
  await p.tap('.liste a[href="zwischentest.html"]'); await p.waitForURL(/zwischentest\.html/); await p.goto(app + 'strassenschilder-2.html', { timeout: 20000 }); sag(await p.locator('#stationen a[href="zwischentest.html"]').count() === 1, 'fehlt in der Liste der Stationen');
  await br.close(); console.log(`${B}×${H}: ${fehler ? fehler + ' Fehler' : 'alles gut'}`); process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
