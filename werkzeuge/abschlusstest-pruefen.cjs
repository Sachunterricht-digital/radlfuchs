/* Prüft den Abschlusstest im Browser: node werkzeuge/abschlusstest-pruefen.cjs [Ordner für Bilder|-] [Breite Höhe]
   1. Aufgaben: 20 Stück, 28 Punkte, Lösungen passen zu den Antworten, die Kreuzung wird mit Rechts vor Links nachgerechnet, jede Station von 2 bis 13 mit Link kommt vor
   2. Alles richtig, alles verkehrt, eine Antwort zu viel oder zu wenig (gibt keinen Punkt), Grenzen 16 und 26 Punkte, Abwählen, Neuladen, Zurückblättern
   3. Auf jeder Seite: nichts ragt hinaus, Knöpfe groß genug, auf Tablets kein Scrollen, Bilder und Filme geladen, vor dem Prüfen verrät nichts die Lösung, danach stehen Lösung und Erklärung da
   4. Filme laufen, halten am Ende an und lassen sich noch einmal ansehen. Bei „Bewegung reduzieren“ steht das letzte Bild da
   5. Stadtplan: Der Halt steht in der Liste nach Station 14, verdeckt keine Nummer und öffnet den Test */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const [ordner, B, H] = [process.argv[2] || '-', +process.argv[3] || 1180, +process.argv[4] || 820], wurzel = path.join(__dirname, '../app/'), app = 'file://' + wurzel;
let fehler = 0, bild = 0; const sag = (gut, was) => { if (!gut) { fehler++; console.log('FEHLER', was); } }; if (ordner !== '-') fs.mkdirSync(ordner, { recursive: true });
(async () => {
  const br = await chromium.launch(), neueSeite = async (o = {}) => { const p = await (await br.newContext({ viewport: { width: B, height: H }, hasTouch: true, ...o })).newPage(); p.on('pageerror', e => sag(/Transition was/.test(e.message), e.message)); p.on('requestfailed', r => sag(/ERR_ABORTED/.test(r.failure().errorText), 'fehlt: ' + r.url())); return p; };
  const p = await neueSeite(), tablet = B > 700 && H > 700; await p.goto(app + 'abschlusstest.html'); await p.evaluate(() => document.fonts.ready); const A = await p.evaluate(() => radlTest.AUFGABEN), N = A.length;

  // 1. Aufgaben
  sag(N === 20 && A.reduce((s, a) => s + a.punkte, 0) === 28, 'nicht 20 Aufgaben mit 28 Punkten'); const rechts = { n: 'w', w: 's', s: 'o', o: 'n' }, da = new Set();
  for (const [i, a] of A.entries()) {
    const wo = `${i + 1} ${a.thema}: `; da.add(a.st); sag(a.thema && a.warum && a.punkte && Array.isArray(a.gut) && a.gut.length, wo + 'Angabe fehlt'); sag(!a.bild || a.alt, wo + 'Beschreibung fehlt'); sag(new Set(a.gut).size === a.gut.length && a.gut.every(n => n < a.antworten.length), wo + 'gut'); sag(a.art === 'reihe' ? a.gut.length === a.antworten.length : a.gut.length < a.antworten.length, wo + 'Anzahl der richtigen');
    for (const f of [a.bild && a.bild + '.webp', a.film && a.bild + '.mp4']) if (f) sag(fs.existsSync(wurzel + 'bilder/abschluss/' + f), wo + f + ' fehlt'); if (a.ueben) sag(fs.existsSync(wurzel + a.ueben.seite), wo + a.ueben.seite);
    if (a.arme) { const r = { ...a.arme }, folge = []; while (Object.keys(r).length) { const frei = Object.keys(r).filter(w => !Object.values(r).includes(rechts[r[w]])); sag(frei.length === 1, wo + 'nicht genau einer frei'); if (!frei.length) break; folge.push(frei[0]); delete r[frei[0]]; } sag(a.gut.map(n => a.wer[n]).join() === folge.join(), `${wo}gerechnet ${folge}`); }
  }
  for (let s = 2; s <= 13; s++) if (s !== 12) sag(da.has(s), `Station ${s} kommt nicht vor`); // 12 Radwege: Der Bogen fragt nur nach dem Gehweg, das steht bei Station 6

  async function seite(name, still) {
    await p.waitForTimeout(50);
    const m = await p.evaluate(() => ({ hoch: document.documentElement.scrollHeight - innerHeight, breit: document.documentElement.scrollWidth - innerWidth, text: document.body.innerText, klein: [...document.querySelectorAll('button,a')].filter(e => e.offsetParent && Math.min(e.offsetHeight, e.offsetWidth) < 44).map(e => e.textContent || e.id),
      ueber: [...document.querySelectorAll('.antworten button')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map(e => e.dataset.name), leer: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src) }));
    sag(m.breit <= 0, name + ': zu breit'); if (tablet && !still) sag(m.hoch <= 1, `${name}: scrollt um ${m.hoch}`); sag(!m.klein.length, name + ': kleine Knöpfe ' + m.klein); sag(!m.ueber.length, name + ': Text ragt hinaus ' + m.ueber); sag(!m.leer.length, name + ': Bild leer ' + m.leer); sag(!/falsch|undefined|null/i.test(m.text), name + ': Wort im Text');
    if (ordner !== '-') await p.screenshot({ path: path.join(ordner, `${B}-${String(++bild).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80 });
  }
  const weiter = () => p.evaluate(() => document.querySelector('#weiter').click()), text = s => p.locator(s).innerText(), klick = n => p.evaluate(n => document.querySelector(`.antworten [data-n="${n}"]`).click(), n); // ohne Wartezeit zwischen zwei Tipps
  async function durch(art, bilder) {
    await p.tap('.start .knopf');
    for (let i = 0; i < N; i++) { sag((await text('#stand')).startsWith(`Aufgabe ${i + 1} von ${N}, ${A[i].punkte} Punkt`), 'Zähler bei ' + (i + 1)); if (bilder && A[i].film) await p.waitForFunction(() => document.querySelector('video').ended, null, { timeout: 15000 }); for (const n of art(A[i], i)) await klick(n); if (bilder) await seite('Aufgabe ' + (i + 1)); sag(await p.locator('main .gut,.loesung').count() === 0, 'verrät vor dem Prüfen etwas');
      const n = art(A[i], i).length; sag(await text('#weiter') === (n ? 'Prüfen' : 'Überspringen'), 'Knopf bei ' + (i + 1)); await weiter(); if (!n) continue;
      sag((await text('.loesung')).includes(A[i].warum) && await p.locator('.antworten .gut').count() === A[i].gut.length && await p.locator('.antworten button:not(:disabled)').count() === 0, 'Rückmeldung bei ' + (i + 1)); if (bilder) await seite('Rückmeldung ' + (i + 1)); await weiter(); }
    if (await p.locator('.abgabe').count()) await p.locator('.abgabe .knopf', { hasText: 'abgeben' }).tap();
  }
  const richtig = a => a.gut, neuerTest = () => p.locator('.knoepfe .knopf', { hasText: 'noch einmal' }).tap(), punkte = async () => +/(\d+) von 28/.exec(await text('h1'))[1];

  // 2. Bedienen und Zählen
  await seite('Start'); await p.tap('.start .knopf'); await p.waitForTimeout(420); await p.tap('.antworten [data-n="0"]'); await p.waitForTimeout(420); await p.tap('.antworten [data-n="1"]'); sag(await p.locator('.an').count() === 2, 'zwei Kreuze gehen nicht'); await p.waitForTimeout(420); await p.tap('.antworten [data-n="1"]'); sag(await p.locator('.an').count() === 1, 'Kreuz geht nicht weg');
  await p.waitForTimeout(420); await p.tap('#weiter'); await p.tap('#weiter'); sag(await text('h2') === 'Es fehlt noch eine Antwort', 'Doppeltipp überspringt die Rückmeldung: ' + await text('h1')); await weiter(); await p.tap('#zurueck'); sag(await p.locator('.antworten [data-n="0"].an').count() === 1, 'Antwort nach dem Blättern weg'); await p.reload(); sag(await p.locator('.antworten [data-n="0"].an').count() === 1, 'Antwort nach dem Neuladen weg'); await p.goto(app + 'abschlusstest.html'); sag(await p.locator('.start').count() === 1, 'neuer Aufruf beginnt nicht von vorn');
  await durch(richtig, true); await seite('Ergebnis'); sag(await punkte() === 28 && /Hervorragend/.test(await text('.urteil')) && await p.locator('.ergebnis li').count() === 6 && await p.locator('.ergebnis li a,.ergebnis li button').count() === 0, 'alles richtig: ' + await text('main'));
  await neuerTest(); await durch(a => a.art === 'reihe' ? [...a.gut].reverse() : a.antworten.map((_, n) => n)); sag(await punkte() === 0, 'alles angekreuzt gibt Punkte'); await seite('Ergebnis 0');
  for (const h of await p.$$eval('.ergebnis li a', l => l.map(a => a.getAttribute('href')))) sag(fs.existsSync(wurzel + h), h + ' fehlt');
  await neuerTest(); await durch(a => a.art === 'reihe' ? [a.gut[1], a.gut[0], ...a.gut.slice(2)] : a.gut.length > 1 ? a.gut.slice(1) : a.antworten.map((_, n) => n).filter(n => !a.gut.includes(n))); sag(await punkte() === 0, 'halb richtig gibt Punkte');
  for (const [ziel, wort] of [[26, /Hervorragend/], [25, /^Damit hast du/], [16, /^Damit hast du/], [15, /brauchst du 16/]]) { // so viele Aufgaben weglassen, bis die Punkte stimmen
    let weg = 28 - ziel; const aus = new Set(); for (const w of [2, 1]) A.forEach((a, i) => { if (a.punkte === w && weg >= w) { aus.add(i); weg -= w; } }); await neuerTest(); await durch((a, i) => aus.has(i) ? [] : a.gut); sag(await punkte() === ziel && wort.test(await text('.urteil')), `${ziel} Punkte: ${await text('.urteil')}`);
  }
  // Lösungen
  await neuerTest(); await durch((a, i) => i === 19 ? [] : a.gut); await p.locator('.ergebnis li button').tap(); sag((await text('h1')) === A[19].frage, 'Zeile führt nicht zur Aufgabe'); await p.tap('.zumergebnis');
  await neuerTest(); await p.tap('.start .knopf'); for (let i = 0; i < N; i++) { if (i !== 2 && i !== 6) { for (const n of A[i].gut) await klick(n); await weiter(); } await weiter(); } sag(/offen: 3 und 7\./.test(await text('main')), 'offene Aufgaben: ' + await text('main')); await seite('Offen'); await p.tap('.abgabe .knopf'); for (const i of [2, 6]) { sag(await text('h1') === A[i].frage, 'Nachholen'); for (const n of A[i].gut) await klick(n); await weiter(); sag(await text('#weiter') === (i === 2 ? 'Weiter' : 'Zum Ergebnis'), 'Knopf beim Nachholen'); await weiter(); } sag(await punkte() === 28, 'Punkte nach dem Nachholen');
  await p.locator('.knoepfe .knopf', { hasText: 'Lösungen' }).tap();
  for (let i = 0; i < N; i++) { sag(await p.locator('.antworten .gut').count() === A[i].gut.length, 'Lösung zeigt nicht genau das Richtige: ' + (i + 1)); sag((await text('.loesung')).includes(A[i].warum), 'Erklärung ' + (i + 1)); await weiter(); } sag(await p.locator('.ergebnis').count() === 1, 'zurück zum Ergebnis');

  // 4. Bewegung reduzieren
  const r = await neueSeite({ reducedMotion: 'reduce' }); await r.goto(app + 'abschlusstest.html'); await r.tap('.start .knopf'); for (let i = 0; i < 4; i++) await r.evaluate(() => document.querySelector('#weiter').click()); await r.waitForTimeout(300); sag(await r.evaluate(() => { const v = document.querySelector('video'); return v.paused && v.currentTime === 0 && /webp$/.test(v.poster); }), 'Film läuft trotz „Bewegung reduzieren“'); await r.tap('.nochmal'); await r.waitForTimeout(500); sag(await r.evaluate(() => document.querySelector('video').currentTime > 0), 'Film startet nicht'); await r.close();

  // 5. Stadtplan
  await p.goto(app + 'stadtplan.html'); await p.waitForTimeout(500); if (ordner !== '-') await p.screenshot({ path: path.join(ordner, `${B}-plan.jpg`), type: 'jpeg', quality: 85 });
  const plan = await p.evaluate(() => { const l = [...document.querySelectorAll('.liste li')], i = l.findIndex(e => e.textContent === 'Abschlusstest'), k = document.querySelector('a.nummer[href^="abschluss"]'), q = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width]; }; let frei = true; if (k.offsetParent) for (const n of document.querySelectorAll('.nummer')) if (n !== k) { const a = q(k), c = q(n); if (Math.hypot(a[0] - c[0], a[1] - c[1]) < a[2]) frei = false; } const ul = document.querySelector('.liste'); return { vor: i > 0 && l[i - 1].textContent, frei, schmal: l.filter(e => e.offsetHeight < 44).length, rest: ul.scrollHeight - ul.clientHeight }; });
  sag(plan.vor === '14Übungsfahrt', 'Halt steht nicht nach Station 14: ' + plan.vor); sag(plan.frei, 'Halt verdeckt eine Nummer'); sag(!plan.schmal, 'Zeilen zu schmal'); if (tablet) sag(plan.rest <= 0, 'Liste scrollt um ' + plan.rest);
  await p.locator('.liste a[href="abschlusstest.html"]').tap(); await p.waitForURL(/abschlusstest\.html/);
  await br.close(); console.log(`${B}×${H}: ${fehler ? fehler + ' Fehler' : 'alles gut'}`); process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
