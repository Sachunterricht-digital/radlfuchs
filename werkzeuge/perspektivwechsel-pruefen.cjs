/* Spielt app/perspektivwechsel.html im Browser durch (Playwright nötig) und prüft die Rechts-links-Logik auf dem Bild.
   Aufruf: node werkzeuge/perspektivwechsel-pruefen.cjs [Ordner für Bilder] [Breite] [Höhe]
   Die Uhr der Seite wird von Hand weitergestellt, darum dauert ein Durchlauf nur Sekunden. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const ordner = process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, fehler = [];
const soll = (gut, was) => { if (!gut) { fehler.push(was); console.error('FEHLER: ' + was); } };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: W, height: H } });
  let hier = true; // Meldungen der Startseite nach dem Verlassen zählen nicht
  p.on('pageerror', e => hier && soll(false, e.message)); p.on('console', m => hier && m.type() === 'error' && soll(false, m.text()));
  await p.addInitScript(() => { window.radlFilm = true; }); await p.goto('file://' + path.resolve(__dirname, '../app/perspektivwechsel.html'));
  let nr = 0; if (ordner) fs.mkdirSync(ordner, { recursive: true });
  const vor = sek => p.evaluate(async sek => { for (let i = 0; i < sek * 30; i++) { radlPerspektive.schritt(1 / 30); await 0; await 0; await 0; } }, sek);
  const bild = async name => { if (!ordner) return; await p.evaluate(() => radlPerspektive.malen()); await p.screenshot({ path: `${ordner}/${String(++nr).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 85 }); };
  const titel = () => p.textContent('#titel'), text = () => p.textContent('#text'), knopf = async t => { await p.click(`#antworten button:text-is("${t}")`); await vor(0.6); }, weiter = async () => { await p.click('#weiter.bereit'); await vor(0.6); };
  const ort = (vorn, rechts) => p.evaluate(([v, r]) => { // Bildpunkt neben dem Auto
    const { s, kam, verdeckt } = radlPerspektive; s.sehen(kam, verdeckt); const q = s.auto.position, d = s.vorn, c = new THREE.Vector3(q.x + d.x * v - d.z * r, 0.2, q.z + d.z * v + d.x * r).project(s.kamera); return { x: (c.x + 1) / 2 * s.b, y: (1 - c.y) / 2 * s.h };
  }, [vorn, rechts]);
  const tippe = async (v, r) => { const o = await ort(v, r); await p.mouse.click(o.x, o.y); await vor(0.1); };

  const weg = async wann => soll(await p.evaluate(() => { // Startseite-Knopf frei erreichbar, liegt über nichts anderem
    const r = document.getElementById('zurueck').getBoundingClientRect(), frei = [[.5, .5], [.15, .5], [.85, .5], [.5, .15], [.5, .85]].every(([x, y]) => document.elementFromPoint(r.x + r.width * x, r.y + r.height * y)?.closest('#zurueck')), m = document.getElementById('merkbild'), q = m.getBoundingClientRect(), k = document.getElementById('kipp'), t = k.getBoundingClientRect();
    return r.width >= 44 && frei && (m.hidden || (q.left >= document.querySelector('.oben').getBoundingClientRect().right || q.top >= document.querySelector('.oben').getBoundingClientRect().bottom) && (k.hidden || q.right <= t.left)); }), 'Startseite-Knopf verdeckt: ' + wann);
  soll(await p.isVisible('#los') && await p.isHidden('#leiste'), 'Startbild'); await weg('Startbild'); await bild('start'); await p.click('#los'); await p.waitForTimeout(2100); soll(await p.isHidden('#startbild') && await p.isVisible('#leiste'), 'Übung öffnet sich nicht');
  // Schritt 1: erst das Bild mit dem Haus auf der falschen Seite, dann das richtige
  await vor(1); soll(await titel() === 'Wie sieht die Straße von oben aus?', 'Anfang: ' + await titel()); await weg('Anfang'); await bild('raten');
  for (const [art, ja] of [['haus', true], ['tausch', false], ['richtig', true]]) {
    await p.click(`#karten [data-art=${art}]`); await vor(1.2); soll(await titel() === 'Prüfe deine Vermutung.', art + ': ' + await titel());
    await p.mouse.move(W * 0.5, H * 0.6); await p.mouse.down(); await p.mouse.move(W * 0.5, H * 0.38, { steps: 4 }); await weg('kippen'); if (art === 'haus') await bild('kippen'); await p.mouse.move(W * 0.5, H * 0.02, { steps: 4 }); await p.mouse.up(); await vor(0.6);
    soll(await titel() === 'Passt dein Bild?', art + ' oben: ' + await titel()); if (art === 'haus') await bild('passt');
    await knopf(ja ? 'Ja' : 'Nein, neu wählen'); if (art === 'haus') { soll(/Straßenseite/.test(await text()), 'Hinweis zum Haus fehlt'); await knopf('Neu wählen'); } if (art === 'richtig') { soll(await titel() === 'Genau.', 'richtig: ' + await titel()); await weiter(); } else await vor(2.4);
  }
  // Schritt 2
  soll(await titel() === 'Tippe auf das Auto.', 'Schritt 2: ' + await titel()); await vor(0.5); await bild('auto'); await tippe(0, 0);
  await vor(1.5); await bild('flug-1'); await vor(1.2); await bild('flug-2'); await vor(3.5); await bild('mitfahren'); await vor(5); soll(await titel() === 'Ansicht von hinten', 'hinten: ' + await titel()); await bild('hinten');
  soll((await ort(0, 2.2)).x > (await ort(0, 0)).x + 40, 'von hinten liegt rechts nicht rechts');
  await weiter(); await vor(2); await bild('steigen'); await vor(4); soll(await titel() === 'Ansicht von oben', 'oben: ' + await titel()); await weg('von oben'); await bild('oben'); soll((await ort(0, 2.2)).y < (await ort(0, 0)).y - 20, 'Auto fährt nach links, rechts muss oben liegen'); await weiter(); await vor(0.6);
  // Schritt 3: Lage auf dem Bild mit dem Erklärtext vergleichen
  const LAGE = { 'nach oben': [1, 0], 'nach links': [0, -1], 'nach rechts': [0, 1], 'dir entgegen': [-1, 0] }; let n = 0, falsch = [1, 2];
  while (/rechte Seite/.test(await titel()) && n < 12) {
    n++; await vor(3); const m = await ort(0, 0), r = await ort(0, 2.2), f = await ort(3, 0); await bild('aufgabe-' + n);
    if (falsch.includes(n)) { await tippe(0, -2.2); soll(await titel() === 'Fahre hinter dem Auto mit.', 'Hilfe: ' + await titel()); await vor(2); if (n === 2) await bild('hilfe-flug'); await vor(2.5); if (n === 2) { await bild('hilfe'); await tippe(0, -2.2); soll(await titel() === 'Schau in die Fahrtrichtung.', 'zweite Hilfe: ' + await titel()); } soll((await ort(0, 2.2)).x > (await ort(0, 0)).x + 40, 'Hilfe: rechts liegt nicht rechts'); await tippe(0, 2.2); await vor(6.5); }
    else { await tippe(0, 2.2); await vor(1); }
    soll(await titel() === 'Genau.', `Aufgabe ${n}: ` + await titel()); soll(await p.isVisible('.frage.richtig') && await p.isVisible('#weiter.bereit'), `Aufgabe ${n}: kein Grün`); const t = await text(), was = Object.keys(LAGE).find(k => t.includes(k)), [x, y] = LAGE[was], dx = r.x - m.x, dy = r.y - m.y;
    soll(x ? Math.sign(dx) === x && Math.abs(dx) > 3 * Math.abs(dy) : Math.sign(dy) === y && Math.abs(dy) > 3 * Math.abs(dx), `Aufgabe ${n}: Text „${was}“ passt nicht zum Bild`);
    const fx = f.x - m.x, fy = f.y - m.y, fahrt = { 'nach oben': fy < -20, 'nach links': fx < -20, 'nach rechts': fx > 20, 'dir entgegen': fy > 20 }; soll(fahrt[was], `Aufgabe ${n}: Fahrtrichtung passt nicht`);
    await bild('genau-' + n); console.log(`Aufgabe ${n}: ${was}${falsch.includes(n) ? ', mit Hilfe' : ''}`); await weiter();
  }
  soll(n === 4, n + ' Aufgaben'); soll(await titel() === 'Geschafft', 'Ende: ' + await titel()); await weg('Ende'); await bild('ende'); soll(await p.isVisible('#startseite'), 'Startseite-Knopf fehlt'); await knopf('Noch einmal'); await vor(1); soll(await titel() === 'Wie sieht die Straße von oben aus?', 'Neustart: ' + await titel());
  // Zweiter Durchgang: mit den Pfeilen durchblättern, auch mitten in einer Bewegung, und wieder zurück
  const folge = [], name = async () => await titel() + ' ' + (await text()).slice(0, 9); soll(await p.isDisabled('#zurueckblaettern'), 'Pfeil zurück am Anfang aktiv');
  for (let i = 0; i < 20 && await p.isEnabled('#weiter'); i++) { folge.push(await name()); if (i === 0) { await p.click('#karten [data-art=richtig]'); await vor(1.2); await weg('Blättern'); await bild('blaettern'); } if (i === 1) { await vor(0.5); await tippe(0, 0); await vor(1.5); } if (i > 1) await vor(i % 2 ? 0.2 : 3); await p.click('#weiter'); await vor(0.5); }
  soll(folge.length === 6, folge.length + ' Schritte: ' + folge.join(' | ')); soll(await titel() === 'Ende der Übung', 'nach dem Blättern: ' + await titel()); await bild('uebersprungen');
  for (let i = 5; i >= 0; i--) { await p.click('#zurueckblaettern'); await vor(i % 2 ? 0.3 : 2.5); soll(await name() === folge[i], `zurück zu Schritt ${i + 1}: ${await name()} statt ${folge[i]}`); if (i === 1) { await bild('zurueck-auto'); await tippe(0, 0); await vor(11); soll(await titel() === 'Ansicht von hinten', 'Mitfahren nach dem Zurückblättern: ' + await titel()); soll((await ort(0, 2.2)).x > (await ort(0, 0)).x + 40, 'nach dem Zurückblättern liegt rechts nicht rechts'); } }
  soll(await p.isVisible('#karten') && await p.isHidden('#kipp') && await p.isHidden('#merkbild'), 'Anfang nach dem Zurückblättern');
  hier = false; await p.click('#zurueck'); await p.waitForURL('**/index.html'); await b.close(); console.log(fehler.length ? fehler.length + ' Fehler' : `Alles in Ordnung (${W} x ${H}, ${n} Aufgaben)`); process.exitCode = fehler.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
