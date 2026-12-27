/* Spielt app/links-abbiegen.html im Browser durch (Playwright nötig).
   Aufruf: node werkzeuge/links-abbiegen-pruefen.cjs [Ordner für Bilder oder -] [Breite] [Höhe] [Teile, z. B. 123] [Autos vor dem ersten freien Blick] [Verkehr in Teil 2: Auto von hinten und Zahl der Autos von vorn, z. B. 12]
   Die Teile lassen sich einzeln und nebeneinander prüfen. Die Uhr der Seite wird von Hand weitergestellt. Jede Frage wird zuerst falsch beantwortet.
   Geprüft: alle Texte und Hinweise, Vorspann, Wegweiser mit Haken, Weg zurück zum Stadtplan, nichts läuft aus dem Bild oder liegt übereinander, Pfeile mitten in jeder Bewegung, Wechsel zwischen den Teilen.
   Bei jedem Schritt der Uhr läuft wache() mit: Abstand der Autos und Fußgänger zum Fuchs, keine Fahrt und kein Schieben bei Rot, der Fuchs fährt nur auf seiner Straßenseite. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const [, , ort = '-', W = 1180, H = 820, TEILE = '123', HINTEN = 1, VERKEHR = '12'] = process.argv, ordner = ort === '-' ? '' : ort, FALL = [...VERKEHR].map(Number), fehler = new Set();
const soll = (gut, was) => { if (!gut && !fehler.has(was)) { fehler.add(was); console.error('FEHLER: ' + was); } };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: +W, height: +H } }); p.setDefaultTimeout(15000);
  let hier = true, bilder = 0; p.on('pageerror', e => hier && !/^Transition was/.test(e.message) && soll(false, e.message)); p.on('console', m => hier && m.type() === 'error' && soll(false, m.text()));
  await p.addInitScript(() => { window.radlFilm = true; }); await p.goto('file://' + path.resolve(__dirname, '../app/links-abbiegen.html')); await p.waitForFunction('window.radlLinks', null, { timeout: 30000 }); await p.evaluate(() => document.fonts.ready); await p.evaluate(v => { radlLinks.vorgabe = v; }, { hinten: +HINTEN, fall: FALL });
  if (ordner) fs.mkdirSync(ordner, { recursive: true });
  const bild = async name => { if (!ordner) return; await p.evaluate(() => radlLinks.zeichnen()); await p.screenshot({ path: `${ordner}/${TEILE}-${String(++bilder).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 82 }); };

  // Läuft bei jedem Schritt der Uhr mit und sammelt Verstöße
  await p.evaluate(() => {
    const R = 3.25, HALT = 10.9, lagen = {}; window.verstoss = new Set(); window.engstes = 99;
    window.wache = () => {
      const s = radlLinks.s, h = s.haltung, kreuzung = s.wo === 'kreuzung', titel = document.getElementById('titel').textContent, melde = was => verstoss.add(`${was} („${titel}“, Fuchs ${h.x.toFixed(1)} ${h.z.toFixed(1)}, Phase ${s.ph})`), uebt = document.body.classList.contains('uebt'); if (!uebt || document.body.classList.contains('steigt')) return;
      const a = h.dreh * Math.PI / 180, vor = [Math.cos(a), -Math.sin(a)], alt = lagen.fuchs, weg = alt ? Math.hypot(h.x - alt.x, h.z - alt.z) : 0; lagen.fuchs = { x: h.x, z: h.z }; const rollt = weg > 0.004 && weg < 0.6;
      for (const [name, { g }] of Object.entries(s.autos)) { // Auto als Rechteck, 4 m lang und 2,16 m breit mit Spiegeln
        if (!g.visible) { delete lagen[name]; continue; } const { x, z } = g.position, v = lagen[name], d = v ? Math.hypot(x - v.x, z - v.z) : 0, faehrt = d > 0.004 && d < 2; lagen[name] = { x, z };
        const c = g.rotation.y, dx = h.x - x, dz = h.z - z, laengs = dx * Math.cos(c) - dz * Math.sin(c), seit = dx * Math.sin(c) + dz * Math.cos(c), frei = Math.hypot(Math.max(0, Math.abs(laengs) - 2.05 - 0.85 * Math.abs(vor[0] * Math.cos(c) - vor[1] * Math.sin(c))), Math.max(0, Math.abs(seit) - 1.08)) - 0.32;
        if (faehrt) { engstes = Math.min(engstes, frei); if (frei < 0.95) melde(`${name} fährt ${frei.toFixed(2)} m am Fuchs vorbei`); if (name === 'hinten' && h.z > 2 && frei < 1.5) melde(`Überholen mit ${frei.toFixed(2)} m Abstand`); } else if (frei < 0.3) melde(`${name} steht ${frei.toFixed(2)} m neben dem Fuchs`);
        if (kreuzung && faehrt) { const laengsX = Math.abs(Math.cos(c)) > 0.7, linie = laengsX ? Math.abs(x) : Math.abs(z); if (linie < HALT && !(laengsX ? [0, 1, 2] : [5, 6, 7]).includes(s.ph)) melde(`${name} fährt bei Rot`); }
      }
      if (rollt && h.ab < 0.5) { // rechte Seite der Straße, auf der der Fuchs gerade fährt
        if (Math.abs(vor[0]) > 0.95 && Math.abs(h.x) > 4 && h.z < 0.35) melde('Fuchs fährt links'); if (Math.abs(vor[1]) > 0.95 && Math.abs(h.z) > 4 && h.x < 0.35) melde('Fuchs fährt auf der neuen Straße links'); if (kreuzung && Math.abs(h.x) < HALT && Math.abs(h.z) < R && ![0, 1, 2].includes(s.ph)) melde('Fuchs fährt bei Rot');
      }
      if (h.ab > 0.5 && kreuzung) { // zu Fuß auf der Fahrbahn: nur bei Fußgängergrün losgehen, bei Rot nur noch die Straße räumen
        const uberSued = Math.abs(h.x) < R && h.z > 5, uberOst = Math.abs(h.z) < R && h.x > 5; if (Math.abs(h.x) < R && Math.abs(h.z) < R) melde('Fuchs schiebt mitten über die Kreuzung'); if (uberSued && rollt && s.ph !== 0) melde('Fuchs schiebt bei Rot über die erste Straße'); if (uberOst && rollt && s.ph !== 5) melde('Fuchs schiebt bei Rot über die zweite Straße');
      }
      const m = s.mann.g; if (m.visible && Math.hypot(m.position.x - h.x, m.position.z - h.z) < 1.5 && rollt) melde('Fuchs fährt zu nah am Fußgänger vorbei');
    };
  });
  const vor = sek => p.evaluate(async s => { for (let i = 0; i < s * 20; i++) { radlLinks.schritt(1 / 20); for (let k = 0; k < 10; k++) await 0; wache(); } }, sek);
  const lage = () => p.evaluate(() => { const L = radlLinks, f = document.getElementById('frage'), a = L.s.autos, wo = n => a[n].g.visible && [a[n].g.position.x, a[n].g.position.z]; return { titel: document.getElementById('titel').textContent, text: document.getElementById('text').textContent, gruen: f.classList.contains('richtig'), bereit: document.getElementById('weiter').classList.contains('bereit'), h: { ...L.s.haltung }, hinten: wo('hinten'), wartet: wo('wartet'), vorn: wo('vorn'), quer: wo('quer'), mensch: L.s.mann.g.visible, ph: L.s.ph, ort: L.s.wo, offen: L.anzahl }; });
  const steht = async (paar, wo, gruen) => { const l = await lage(); soll(l.titel === paar[0] && l.text === paar[1] && l.gruen === !!gruen, `${wo}: dort steht „${l.titel} ${l.text}“`); return l; };
  const bis = async (paar, wo, hoechstens = 30) => { for (let i = 0; i < hoechstens * 2; i++) { const l = await lage(); if (l.titel === paar[0] && l.text === paar[1]) return l; await vor(0.5); } return steht(paar, wo); }; // wartet, bis dieser Text da steht
  const ruhe = async (wo, hoechstens = 30) => { for (let i = 0; i < hoechstens * 2; i++) { if (!(await lage()).offen) return; await vor(0.5); } soll(false, wo + ': Bewegung hört nicht auf'); };
  const TEXT = await p.evaluate(() => radlLinks.TEXT), HILFE = await p.evaluate(() => radlLinks.HILFE);
  let platz = ''; const zurueckDa = async wo => { // Weg zurück: beschriftet, frei erreichbar, in jedem Zustand an derselben Stelle
    const q = await p.evaluate(() => { const e = document.getElementById('zumplan'), r = e.getBoundingClientRect(), frei = [[.5, .5], [.08, .5], [.92, .5], [.5, .1], [.5, .9]].every(([x, y]) => document.elementFromPoint(r.x + r.width * x, r.y + r.height * y)?.closest('#zumplan')); return { ort: [r.x, r.y, r.width, r.height].map(Math.round).join(), gut: frei && r.height >= 48 && r.width >= 140 && /Stadtplan/.test(e.innerText) }; });
    soll(q.gut, wo + ': Knopf zum Stadtplan ist nicht frei'); soll(!platz || platz === q.ort, `${wo}: Knopf zum Stadtplan springt von ${platz} nach ${q.ort}`); platz = q.ort; };
  const passt = async wo => { await p.waitForTimeout(550); await zurueckDa(wo); (await p.evaluate(() => {
    const schiebt = e => { const o = e.closest('#schritte'); return o && o.scrollHeight > o.clientHeight + 1 && getComputedStyle(o).overflowY === 'auto'; }, aus = [], sicht = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', r = e => e.getBoundingClientRect(), trifft = (a, c) => a.left < c.right - 1 && a.right > c.left + 1 && a.top < c.bottom - 1 && a.bottom > c.top + 1, name = e => e.id || e.className || e.textContent.slice(0, 24);
    const alle = [...document.querySelectorAll('.leiste *,.stationsleiste *,.wegweiser button,.zettel,.zettel *,#auflage>*:not(svg):not(.feld),body>.augen,.platz,.bildkarte,.bildkarte span,.oben>*')].filter(e => sicht(e) && !e.closest('svg') && !schiebt(e));
    for (const e of alle) { const q = r(e); if (q.left < -1 || q.right > innerWidth + 1 || q.top < -1 || q.bottom > innerHeight + 1) aus.push('aus dem Bild: ' + name(e)); }
    for (const e of alle.filter(e => !e.matches('.zeile,.antworten,.antworten>*'))) if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && getComputedStyle(e).display !== 'inline') aus.push('zu breit: ' + name(e)); for (const e of document.querySelectorAll('.bildkarte span')) if (e.scrollHeight > e.clientHeight + 1) aus.push('zu hoch: ' + e.textContent);
    const leiste = [...document.querySelectorAll('.leiste,.stationsleiste')].filter(sicht).map(r), oben = [...document.querySelectorAll('.oben>*')].filter(sicht).map(r), drauf = [...document.querySelectorAll('.wegweiser button,.zettel,#auflage>*:not(svg):not(.feld),body>.augen:not(.haken),.platz,.bildkarte')].filter(e => sicht(e) && !schiebt(e));
    for (const e of drauf) for (const l of [...leiste, ...oben]) if (trifft(r(e), l)) aus.push('verdeckt: ' + name(e)); const knoepfe = [...document.querySelectorAll('.abc,.antworten>*,.blaettern,.wegweiser button')].filter(sicht);
    for (const e of [...knoepfe, ...document.querySelectorAll('.oben>*')]) if (sicht(e) && (r(e).width < 44 || r(e).height < 40)) aus.push(`zu klein: ${name(e)} ${Math.round(r(e).width)} x ${Math.round(r(e).height)}`);
    knoepfe.forEach((a, i) => knoepfe.slice(i + 1).forEach(c => { if (trifft(r(a), r(c)) && !a.closest('.wegweiser')) aus.push(`übereinander: ${name(a)}, ${name(c)}`); })); const t = document.getElementById('frage'); if (sicht(t)) for (const k of document.querySelectorAll('.antworten>*')) if (trifft(r(t), r(k))) aus.push('Text und Antwort übereinander');
    if (document.documentElement.scrollWidth > innerWidth) aus.push('Seite lässt sich seitlich schieben'); return [...new Set(aus)];
  })).forEach(x => soll(false, wo + ': ' + x)); };
  const imBild = async wo => { const q = await p.evaluate(() => { const { s, sicht } = radlLinks, h = s.haltung; s.sehen(sicht.k, sicht.unten, sicht.links); return [[0, 2.05, 0], [-.7, .1, 0], [.7, .1, 0]].map(([x, y, z]) => s.aufSchirm(h.x + x, y, h.z + z)).every(p => p.x > sicht.links && p.x < innerWidth && p.y > 0 && p.y < innerHeight - sicht.unten); }); soll(q, wo + ': Fuchs ist nicht ganz zu sehen'); };
  const klick = w => p.click(`#antworten [data-wert="${w}"]`), weiter = async wo => { await ruhe(wo); soll((await lage()).bereit, wo + ': Pfeil weiter wird nicht dunkel'); await p.click('#weiter'); await vor(0.1); }, feld = i => p.evaluate(i => { const r = document.querySelectorAll('#auflage .feld')[i].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, i).then(q => p.mouse.click(q.x, q.y));
  const alles = async wo => { await passt(wo); await imBild(wo); await bild(wo.replace(/\W+/g, '-').toLowerCase()); };
  const teil = async n => { await p.click('#teil' + n); for (const t of [0.5, 0.8, 1.2]) { await vor(t); await zurueckDa('Vorspann ' + n); } };

  // Station
  // Arbeitsblatt: Brett oder Knopf zeigt den QR-Code, solange die Blätter nicht online sind als Muster ohne Link
  const blatt = async (knopf, wo) => {
    await p.click(knopf); await p.waitForTimeout(350); await bild(wo + '-blatt'); const q = await p.evaluate(() => { const r = e => e.getBoundingClientRect(), z = r(document.getElementById('blatt')), c = r(document.querySelector('.qr svg')), a = document.getElementById('blattauf'); const oben = (x, y) => document.elementFromPoint(x, y)?.closest('#blatt'); return { drin: z.left >= 0 && z.top >= 0 && z.right <= innerWidth && z.bottom <= innerHeight && !!oben(z.left + 30, z.top + 20) && !!oben(z.left + 30, z.bottom - 20), code: Math.min(c.width, c.height), link: a ? a.href : '', online: RadlBlatt.online, soll: RadlBlatt.url(RadlStationen.find(s => s.nr === +document.body.dataset.station).blatt) }; });
    soll(q.drin, wo + ': Zettel zum Arbeitsblatt läuft aus dem Bild oder ist verdeckt'); soll(q.code >= 190, `${wo}: QR-Code ist nur ${q.code} Pixel groß`); soll(q.link === (q.online ? q.soll : ''), wo + ': Link zum Arbeitsblatt'); await p.click('#blattzu'); soll(await p.isHidden('#blatt'), wo + ': Arbeitsblatt geht nicht zu'); await p.waitForTimeout(450);
  };
  const station = async () => { soll((await lage()).offen === 0, 'Bild steht nicht'); await passt('Station'); await bild('station'); await p.click('#zummerksatz'); await passt('Merksatz'); await bild('merksatz'); await p.click('#merksatzzu'); await p.waitForTimeout(600); await blatt('#zumblatt', 'Station'); };
  // Pfeil weiter bis zum nächsten Schritt: Läuft noch etwas, springt der erste Tipp nur ans Ende der Bewegung
  const naechster = async () => { const wo = () => p.textContent('#stopp'), hier = await wo(); for (let i = 0; i < 4 && await wo() === hier; i++) { await p.click('#weiter'); await vor(0.6); } soll(await wo() !== hier, 'Pfeil weiter bleibt hängen bei ' + hier); };
  const blaettern = async folge => { // nur mit den Pfeilen, mitten in den Bewegungen
    for (let runde = 0; runde < 2; runde++) { for (const n of folge) { const l = await lage(); soll(l.titel === TEXT[n].frage[0] || n === 'ab', `Blättern: ${n} erwartet, dort steht ${l.titel}`); await vor([0.2, 1.7][runde]); await naechster(); await p.click('#zurueckblaettern'); await vor([0.4, 3.1][runde]); soll((await lage()).titel === TEXT[n].frage[0] || runde, `Blättern zurück: ${n}`); await naechster(); } if (!runde) await klick('1'); await vor(0.3); if (!runde && folge[0] === 'blick') await schritte(); }
    soll(await p.evaluate(() => !document.querySelector('.fenster,.augen,.blende,#auflage .feld') && !radlLinks.s.fenster && !document.body.classList.contains('selbst')), 'nach dem Blättern liegt noch etwas auf dem Bild');
  };
  const ende = async (T, wo) => { await bis(T.frage, wo); await passt(wo); await vor(4); await bild(wo); if (T === TEXT.ende3) for (const n of [1, 2, 3, 4, 5, 6]) { await vor(6); await bild(wo + '-' + n); } await ruhe(wo); await bild(wo + '-schluss'); if (T === TEXT.ende3) await blatt('#antworten [data-wert="blatt"]', wo); else soll(await p.locator('#antworten [data-wert="blatt"]').count() === 0, wo + ': Arbeitsblatt kommt erst nach dem letzten Teil'); };

  // Fragen Ja oder Nein mit dem Fenster nach hinten: jedes Auto erst falsch, dann richtig beantworten
  const blicke = async (T, soviele, wo, frage) => {
    let kamen = 0; for (let i = 0; i < 8; i++) {
      await bis(T.schauen, wo); await ruhe(wo); await alles(wo + (i ? ' ' + i : '')); const l = await lage(), auto = l.hinten;
      const f = await p.evaluate(() => { const f = radlLinks.s.fenster, r = document.querySelector('.fenster i').getBoundingClientRect(); return { gut: f && f.x > r.x && f.y > r.y && f.x + f.b < r.right && Math.abs(f.y + f.h - r.bottom) < 3, frage: document.querySelector('.fenster figcaption').textContent, auge: !!document.querySelector('.augen') }; }); soll(f.gut, wo + ': Fenster nach hinten sitzt falsch'); soll(f.frage.startsWith(frage) && f.auge, wo + ': falscher Blick, ' + f.frage);
      if (!auto) { await klick('nein'); await steht(T.leer, wo + ' frei und Nein'); await klick('ja'); await steht(T.frei, wo + ' frei und Ja', true); break; }
      soll(Math.abs(auto[0] - l.h.x + 15) < 1.5, `${wo}: Auto steht beim Fragen ${l.h.x - auto[0]} m hinter dem Fuchs`); kamen++; const richtig = kamen % 2 === 0; await klick(richtig ? 'nein' : 'ja'); await steht(richtig ? T.warten : T.auto, wo + ' Auto', richtig); await vor(3); await bild(wo + '-vorbei'); await ruhe(wo); soll(!(await lage()).hinten, 'Auto ist noch da'); await passt(wo + ' gewartet'); await weiter(wo + ' Auto');
    } soll(kamen === soviele, `${wo}: ${kamen} Autos statt ${soviele}`); await weiter(wo); await vor(0.1); soll((await lage()).h.blick === 0, wo + ': Kopf bleibt gedreht');
  };

  // Die acht Schritte: ruhiges Bild, alles lesbar, Sätze verdecken und einzeln aufdecken, danach die Kamerafahrt
  const schritte = async genau => {
    const T = TEXT.schritte, zaehlt = () => p.evaluate(() => { const k = [...document.querySelectorAll('.schritt')].filter(e => e.getClientRects().length); return { da: k.length, zu: k.filter(e => e.classList.contains('zu')).length, saetze: k.map(e => e.lastChild.textContent).join('|') }; }), soviele = async (zu, wo) => { const z = await zaehlt(); soll(z.da === 8 && z.zu === zu, `${wo}: ${z.da} Bilder, ${z.zu} verdeckt statt ${zu}`); };
    soll((await steht(T.frage, 'schritte')).offen === 0, 'Die acht Schritte stehen nicht still'); await soviele(0, 'Schritte');
    if (genau) {
      soll((await zaehlt()).saetze === await p.evaluate(() => [...document.querySelectorAll('#merksatz li')].map(e => e.textContent).join('|')), 'Merksatz und acht Schritte sind verschieden'); await passt('schritte'); await bild('schritte');
      await klick('decken'); await steht(T.ueben, 'verdeckt'); await soviele(8, 'verdeckt'); await passt('schritte verdeckt'); await p.click('.schritt[data-nr="3"]'); await soviele(7, 'einer offen'); await bild('schritte-ueben'); await p.click('.schritt[data-nr="3"]'); await soviele(8, 'wieder zu');
      for (let i = 1; i < 9; i++) await p.click(`.schritt[data-nr="${i}"]`); await soviele(0, 'alle offen'); await klick('decken'); await soviele(8, 'noch einmal verdeckt'); await klick('decken'); await soviele(0, 'alle gezeigt'); await steht(T.frage, 'alle gezeigt');
    }
    soll((await lage()).bereit, 'Schritte: Pfeil weiter ist nicht dunkel'); await p.click('#weiter'); for (const t of [0.4, 0.8]) { await vor(t); await zurueckDa('Vorspann 1'); } await bild('vorspann'); await ruhe('Vorspann 1'); await vor(0.1); soll((await zaehlt()).da === 0, 'Die acht Schritte liegen noch auf dem Bild');
  };

  // Teil 1
  if (TEILE.includes('1')) {
    await station(); await teil(1); await ruhe('Schritte'); await schritte(true); let T = TEXT.blick; soll((await steht(T.frage, 'blick')).ort === 'einmuendung', 'falscher Ort'); await alles('blick');
    await feld(1); await steht(T.vorn, 'nach vorn'); await feld(2); await steht(T.rechts, 'nach rechts'); await feld(0); await vor(0.7); soll(Math.abs((await steht(T.gut, 'nach hinten', true)).h.blick + 122) < 1, 'Fuchs schaut nicht zurück'); await weiter('blick'); await blicke(T, +HINTEN, 'Blick 1', 'Erster Blick');
    T = TEXT.zeichen; await steht(T.frage, 'zeichen'); await ruhe('zeichen'); await alles('zeichen'); await klick('rechts'); await steht(T.rechts, 'rechter Arm'); await klick('kein'); await steht(T.kein, 'kein Handzeichen'); await klick('gut'); await steht(T.gut, 'linker Arm', true); await weiter('zeichen');
    T = TEXT.mitte; soll((await steht(T.frage, 'mitte')).h.links === 1, 'Arm ist beim Einordnen nicht draußen'); await ruhe('mitte'); await alles('mitte'); await feld(0); await steht(T.gegen, 'linke Straßenseite'); await feld(2); await steht(T.rand, 'rechter Rand'); await feld(1); await steht(T.gut, 'nah an der Mitte', true); await vor(2.6); await bild('mitte-faehrt'); await ruhe('mitte'); await imBild('mitte gut'); let l = await lage(); soll(l.h.z > 0.6 && l.h.z < 0.9 && l.h.links === 0, 'nicht richtig eingeordnet'); await weiter('mitte');
    T = TEXT.regel; await steht(T.frage, 'regel'); await ruhe('regel'); await alles('regel'); await klick('ampel'); await steht(T.ampel, 'Ampel'); await klick('schild'); await steht(T.schild, 'Schild'); await klick('gut'); await steht(T.gut, 'Rechts vor Links', true); await weiter('regel');
    T = TEXT.gegen; await steht(T.frage, 'gegen'); await ruhe('gegen'); await alles('gegen'); l = await lage(); soll(l.vorn && l.vorn[0] > 5 && l.h.fuss === 1, 'Fuchs wartet nicht auf das Auto'); await klick('fuchs'); await steht(T.fuchs, 'Fuchs zuerst'); await vor(2.4); await bild('gegen-vorbei'); await weiter('gegen');
    T = TEXT.nochmal; await steht(T.frage, 'nochmal'); await ruhe('nochmal'); await alles('nochmal'); await klick('los'); await steht(T.los, 'gleich los'); await klick('gut'); await ruhe('nochmal'); await steht(T.frei, 'zweiter Blick', true); await alles('Blick 2'); l = await lage(); soll(!l.hinten && l.wartet && l.h.x - l.wartet[0] > 7 && Math.abs(l.h.blick + 122) < 1 && await p.evaluate(() => !!radlLinks.s.fenster && document.querySelector('.fenster figcaption').textContent.startsWith('Zweiter Blick')), 'zweiter Blick stimmt nicht'); await p.click('#zurueckblaettern'); await vor(1); await steht(T.frage, 'zurück im selben Schritt'); await p.click('#zurueckblaettern'); await vor(0.2); await steht(TEXT.gegen.frage, 'zurück zum Schritt davor'); await naechster(); await ruhe('nochmal'); await klick('gut'); await ruhe('nochmal'); await weiter('Blick 2'); await vor(1); await ruhe('nach Blick 2');
    T = TEXT.bogen; soll((await steht(T.frage, 'bogen')).mensch, 'Fußgänger fehlt'); await ruhe('bogen'); await alles('bogen'); await feld(1); await steht(T.eng, 'enger Bogen'); await feld(0); await steht(T.gut, 'großer Bogen', true); await ruhe('bogen'); await alles('bogen gut'); soll((await lage()).h.links === 0, 'im Bogen fehlt eine Hand am Lenker'); await weiter('bogen');
    T = TEXT.fuss; await steht(T.frage, 'fuss'); await ruhe('fuss'); await alles('fuss'); await klick('mensch'); await steht(T.mensch, 'Fußgänger wartet'); await vor(2.6); await bild('fuss-geht'); l = await lage(); soll(l.h.z > -5 && l.h.fuss === 1, 'Fuchs wartet nicht am Übergang'); await ruhe('fuss'); await imBild('fuss gut'); l = await lage(); soll(l.h.dreh === 90 && Math.abs(l.h.x - 2.45) < 0.1, 'Fuchs fährt nicht rechts weiter'); await weiter('fuss');
    T = TEXT.reihe; await steht(T.frage, 'reihe'); await passt('reihe'); await bild('reihe'); const KARTEN = await p.evaluate(() => radlLinks.KARTEN), mitte = async (wahl, i) => p.evaluate(([w, i]) => { const r = [...document.querySelectorAll(w)][i].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [wahl, i]);
    const zieh = async (karte, platz) => { const i = await p.evaluate(t => [...document.querySelectorAll('.bildkarte')].findIndex(k => k.textContent === t), KARTEN[karte].text), a = await mitte('.bildkarte', i), z = await mitte('.platz', platz); await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + z[0]) / 2, (a[1] + z[1]) / 2, { steps: 4 }); await p.mouse.move(...z, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(400); await vor(0.3); };
    await zieh(2, 0); await steht(['Schau noch einmal genau hin.', KARTEN[2].hilfe], 'falsche Karte'); for (const i of [0, 1, 2, 3]) await zieh(i, i); await steht(T.gut, 'Reihenfolge', true); await bild('reihe-gut'); await weiter('reihe'); await ende(TEXT.ende1, 'ende1');
    await klick('1'); await vor(0.3); await schritte(); await blaettern(['blick', 'zeichen', 'mitte', 'regel', 'gegen', 'nochmal', 'bogen', 'fuss', 'reihe']); await klick('Weiter zu Teil 2'); await vor(1); await ruhe('Wechsel'); soll((await steht(TEXT.ampel.frage, 'Wechsel zu Teil 2')).ort === 'kreuzung', 'Teil 2 am falschen Ort'); await passt('Wechsel');
  }

  // Teil 2
  if (TEILE.includes('2')) {
    if (!TEILE.includes('1')) await teil(2); await ruhe('Vorspann'); let T = TEXT.ampel; await steht(T.frage, 'ampel'); await alles('ampel'); await klick('gelb'); await steht(T.gelb, 'gelbes Auto'); await klick('gut'); await steht(T.gut, 'blaues Auto', true); await weiter('ampel');
    // Zahlen auf den Bildern: Jeder richtige Schritt bekommt die nächste Zahl, ein falscher keine
    const reihe = [], zahlen = async wo => { const da = await p.evaluate(() => [...document.querySelectorAll('#antworten .nummern b')].sort((a, c) => a.textContent - c.textContent).map(b => b.textContent + b.closest('[data-wert]').dataset.wert).join()); soll(da === reihe.map((w, i) => i + 1 + w).join(), `${wo}: Zahlen auf den Bildern sind ${da}`); };
    const tut = async (w, paar, gruen) => { reihe.push(w); await klick(w); await vor(0.2); await zahlen('nach ' + w); await ruhe(w); await steht(paar, w, gruen); }, nein = async (w, hilfe) => { await klick(w); await vor(0.3); await steht(['Schau noch einmal genau hin.', hilfe], 'Hinweis bei ' + w); await zahlen('Hinweis bei ' + w); };
    T = TEXT.selbst; await steht(T.frage, 'selbst'); await ruhe('selbst'); await alles('selbst'); for (const w of ['links', 'ordnen', 'warten', 'abbiegen']) await nein(w, HILFE.hinten);
    const schaut = async (auto, zweiter) => { await tut('schauen', zweiter ? T.wartet : T.schaut); const l = await lage(); soll(!!l.hinten === (auto && !zweiter) && !!l.wartet === !!zweiter, 'Auto von hinten falsch'); await alles('selbst schaut ' + reihe.length); };
    await schaut(!!FALL[0]); if (FALL[0]) { for (const w of ['links', 'ordnen', 'abbiegen', 'schauen']) await nein(w, HILFE.auto); await tut('warten', T.gewartet); await nein('links', HILFE.hinten); await schaut(false); }
    await nein('ordnen', HILFE.zeigen); await nein('abbiegen', HILFE.zeigen); await nein('warten', HILFE.niemand); await tut('links', T.arm); await nein('links', HILFE.arm); await nein('abbiegen', HILFE.einordnen); await alles('selbst arm'); await tut('ordnen', T.mitte); await alles('selbst mitte');
    for (const w of ['schauen', 'abbiegen']) await nein(w, HILFE.gegen); await nein('ordnen', HILFE.schon); await tut('links', T.arm); await tut('warten', FALL[1] > 1 ? T.autos : T.gewartet); soll((await lage()).h.links === 0, 'Arm bleibt beim Warten oben');
    await nein('abbiegen', HILFE.inzwischen); await nein('warten', HILFE.inzwischen); await schaut(false, true);
    await tut('abbiegen', T.mensch); await alles('selbst bogen'); for (const w of ['schauen', 'links', 'ordnen', 'abbiegen']) await nein(w, HILFE.mensch); await tut('warten', T.gut, true); await bild('selbst-gut'); await imBild('selbst gut'); await weiter('selbst'); await ende(TEXT.ende2, 'ende2');
    await klick('1'); await vor(0.3); await blaettern(['ampel', 'selbst']); await klick('Weiter zu Teil 3'); await vor(4); await steht(TEXT.ab.frage, 'Wechsel zu Teil 3');
  }

  // Teil 3
  if (TEILE.includes('3')) {
    if (!TEILE.includes('2')) await teil(3); let T = TEXT.ab; await bis(T.frage, 'ab'); await vor(6); await alles('ab'); await bis(TEXT.erste.frage, 'nach ab', 40); soll((await lage()).h.ab === 1, 'Fuchs ist nicht abgestiegen'); // die Schritte gehen von selbst weiter
    T = TEXT.erste; await steht(T.frage, 'erste'); await ruhe('erste'); await alles('erste'); await klick('auto'); await steht(T.auto, 'Ampel für Autos'); await klick('gut'); await steht(T.gut, 'Fußgängerampel', true); await weiter('erste'); await steht(T.rot, 'Rot'); await passt('Rot'); await bis(T.gruen, 'Grün'); soll((await lage()).ph === 0, 'Fußgängerampel ist nicht grün'); await vor(3.4); await bild('erste-geht'); await bis(TEXT.zweite.frage, 'nach erste', 40); let l = await lage(); soll(l.h.x > 5 && l.h.z > 3.25, 'Fuchs ist nicht über die erste Straße');
    T = TEXT.zweite; await steht(T.frage, 'zweite'); await vor(2); await alles('zweite'); await bis(T.gruen, 'zweites Grün'); soll((await lage()).ph === 5, 'zweite Fußgängerampel ist nicht grün'); await vor(3.4); await bild('zweite-geht'); await bis(TEXT.auf.frage, 'nach zweite', 40); l = await lage(); soll(l.h.z < -3.25 && l.h.x > 3.25, 'Fuchs ist nicht über die zweite Straße');
    T = TEXT.auf; await steht(T.frage, 'auf'); await ruhe('auf'); await alles('auf'); await feld(0); await steht(T.links, 'linker Rand'); await feld(1); await steht(T.gut, 'rechter Rand', true); await vor(4); await alles('auf gut'); await bis(TEXT.los.frage, 'nach auf', 40); l = await lage(); soll(l.h.ab === 0 && l.h.x > 1.9 && l.h.x < 3.25 && l.h.dreh === 90, 'Fuchs sitzt nicht rechts auf dem Rad');
    T = TEXT.los; await steht(T.frage, 'los'); await vor(3); await alles('los'); await bis(T.frei, 'frei'); await vor(1.2); soll((await lage()).h.links === 1, 'kein Handzeichen beim Losfahren'); await bild('los-zeichen'); await ende(TEXT.ende3, 'ende3');
    await klick('1'); await vor(0.3); await blaettern(['ab', 'erste', 'zweite', 'auf', 'los']); await klick('Zur Auswahl'); await p.waitForTimeout(700); soll(await p.evaluate(() => document.body.classList.contains('waehlt')), 'Zur Auswahl führt nicht zurück'); await passt('Auswahl'); await bild('auswahl');
    const haken = await p.evaluate(() => [1, 2, 3].filter(i => document.getElementById('teil' + i).classList.contains('fertig')).join('')); soll(haken === TEILE, `Haken am Wegweiser: ${haken || 'keine'} statt ${TEILE}`);
    await teil(1); await ruhe('Teil 1 danach'); await steht(TEXT.schritte.frage, 'Teil 1 danach');
  }

  // Stadtplan und zurück
  for (const v of await p.evaluate(() => [...verstoss])) soll(false, v); const eng = await p.evaluate(() => engstes);
  await Promise.all([p.waitForURL('**/stadtplan.html#station-8'), p.click('#zumplan')]); await p.waitForFunction('window.radlfuchs'); await p.waitForTimeout(400); await Promise.all([p.waitForURL('**/links-abbiegen.html'), p.click('.liste [data-nr="8"]')]); await p.waitForFunction('window.radlLinks', null, { timeout: 30000 });
  hier = false; await b.close(); console.log(fehler.size ? fehler.size + ' Fehler' : `Alles in Ordnung (${W} x ${H}, Teil ${TEILE}, engster Abstand zu einem fahrenden Auto ${eng.toFixed(2)} m)`); process.exit(fehler.size ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
