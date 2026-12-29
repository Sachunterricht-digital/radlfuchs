/* Spielt app/rechts-abbiegen.html im Browser durch (Playwright nötig).
   Aufruf: node werkzeuge/rechts-abbiegen-pruefen.cjs [Ordner für Bilder oder -] [Breite] [Höhe] [Teile, z. B. 12] [Fall in Teil 2: 0 Joggerin, 1 von der anderen Seite, 2 beide, 3 um die Ecke]
   Die Uhr der Seite wird von Hand weitergestellt. Jede Frage wird zuerst falsch beantwortet.
   Geprüft: alle Texte und Hinweise, Vorspann, Wegweiser mit Haken, Weg zurück zum Stadtplan, nichts läuft aus dem Bild oder liegt übereinander, Pfeile mitten in jeder Bewegung, Wechsel zwischen den Teilen.
   Bei jedem Schritt der Uhr läuft wache() mit: Der Fuchs bleibt auf der Fahrbahn und auf der rechten Seite, dreht sich nie ruckartig, hat beim Bremsen und im Bogen beide Hände am Lenker,
   biegt nie ab, solange jemand die neue Straße überquert, und niemand geht oder fährt bei Rot. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const [, , ort = '-', W = 1180, H = 820, TEILE = '12', FALL = '2'] = process.argv, ordner = ort === '-' ? '' : ort, fehler = new Set();
const soll = (gut, was) => { if (!gut && !fehler.has(was)) { fehler.add(was); console.error('FEHLER: ' + was); } };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: +W, height: +H } }); p.setDefaultTimeout(15000);
  let hier = true, bilder = 0; p.on('pageerror', e => hier && !/^Transition was/.test(e.message) && soll(false, e.message)); p.on('console', m => hier && m.type() === 'error' && soll(false, m.text()));
  await p.addInitScript(() => { window.radlFilm = true; }); await p.goto('file://' + path.resolve(__dirname, '../app/rechts-abbiegen.html')); await p.waitForFunction('window.radlRechts', null, { timeout: 30000 }); await p.evaluate(() => document.fonts.ready); await p.evaluate(v => { radlRechts.vorgabe = v; }, +FALL);
  if (ordner) fs.mkdirSync(ordner, { recursive: true });
  const bild = async name => { if (!ordner) return; await p.evaluate(() => radlRechts.zeichnen()); await p.screenshot({ path: `${ordner}/${TEILE}-${String(++bilder).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 82 }); };

  // Läuft bei jedem Schritt der Uhr mit und sammelt Verstöße
  await p.evaluate(() => {
    const R = 3.25, ECKE = 5.75, lagen = {}; window.verstoss = new Set(); window.engstes = 99;
    window.wache = () => {
      const s = radlRechts.s, h = s.haltung, kreuzung = s.wo === 'kreuzung', titel = document.getElementById('titel').textContent, melde = was => verstoss.add(`${was} („${titel}“, Fuchs ${h.x.toFixed(1)} ${h.z.toFixed(1)})`); if (!document.body.classList.contains('uebt') || document.body.classList.contains('steigt')) return;
      const alt = lagen.fuchs, weg = alt ? Math.hypot(h.x - alt.x, h.z - alt.z) : 0; lagen.fuchs = { x: h.x, z: h.z, dreh: h.dreh, fuss: h.fuss }; const rollt = weg > 0.004 && weg < 0.6; if (rollt && Math.abs(h.dreh - alt.dreh) > 14) melde('Fuchs dreht sich ruckartig');
      const rand = h.x < -ECKE ? R - h.z : h.z > ECKE ? h.x + R : Math.hypot(h.x + ECKE, h.z - ECKE) - 2.5; if (rand < 0.7) melde(`Fuchs fährt ${rand.toFixed(2)} m neben dem Bordstein`); if (rand > 1.6) melde(`Fuchs ist ${rand.toFixed(2)} m vom rechten Rand weg`);
      if (rollt && h.rechts > 0.05 && h.x > -8) melde('nur eine Hand am Lenker kurz vor oder im Bogen'); if (h.links) melde('falsches Handzeichen'); if (rollt && h.fuss > 0.99 && alt.fuss > 0.99 && weg > 0.02) melde('Fuß schleift am Boden');
      for (const [name, { g }] of Object.entries(s.gehend)) {
        if (!g.visible) { delete lagen[name]; continue; } const { x, z } = g.position, v = lagen[name], d = v ? Math.hypot(x - v.x, z - v.z) : 0, geht = d > 0.004 && d < 0.6; lagen[name] = { x, z }; const drauf = Math.abs(x) < R && z > R, nah = Math.hypot(x - h.x, z - h.z); if (rollt) engstes = Math.min(engstes, nah);
        if (drauf && rollt && h.x > -4.6 && h.z < 16) melde(`Fuchs biegt ab, ${name} ist noch auf der Straße`); if (rollt && nah < 1.5) melde(`Fuchs fährt ${nah.toFixed(2)} m an ${name} vorbei`); if (kreuzung && geht && drauf && s.ph !== 0) melde(name + ' geht bei Rot'); if (kreuzung && geht && Math.abs(z) < R && Math.abs(x) > R) melde(name + ' geht bei Rot über die Straße des Fuchses');
        if (!drauf && Math.abs(z) > R && Math.abs(x) > R) { const bord = z > 0 ? (x < 0 ? (x < -ECKE ? z - R : z > ECKE ? -R - x : 2.5 - Math.hypot(x + ECKE, z - ECKE)) : (x > ECKE ? z - R : z > ECKE ? x - R : 2.5 - Math.hypot(x - ECKE, z - ECKE))) : 1; if (bord < -0.02) melde(`${name} geht neben dem Gehweg auf der Fahrbahn`); if (bord > 2.65) melde(`${name} geht über die Wiese`); }
      }
      const da = Object.entries(s.gehend).filter(([, { g }]) => g.visible).map(([n, { g }]) => [n, g.position]); da.forEach(([a, p], i) => da.slice(i + 1).forEach(([c, q]) => { if (Math.hypot(p.x - q.x, p.z - q.z) < 0.7) melde(`${a} und ${c} laufen ineinander`); }));
    };
  });
  const vor = sek => p.evaluate(async s => { for (let i = 0; i < s * 20; i++) { radlRechts.schritt(1 / 20); for (let k = 0; k < 10; k++) await 0; wache(); } }, sek);
  const lage = () => p.evaluate(() => { const L = radlRechts, f = document.getElementById('frage'), wo = n => { const g = L.s.gehend[n].g; return g.visible && [g.position.x, g.position.z]; }; return { titel: document.getElementById('titel').textContent, text: document.getElementById('text').textContent, gruen: f.classList.contains('richtig'), bereit: document.getElementById('weiter').classList.contains('bereit'), h: { ...L.s.haltung }, joggerin: wo('joggerin'), mann: wo('mann'), ph: L.s.ph, ort: L.s.wo, offen: L.anzahl }; });
  const steht = async (paar, wo, gruen) => { const l = await lage(); soll(l.titel === paar[0] && l.text === paar[1] && l.gruen === !!gruen, `${wo}: dort steht „${l.titel} ${l.text}“`); return l; };
  const bis = async (paar, wo, hoechstens = 30) => { for (let i = 0; i < hoechstens * 2; i++) { const l = await lage(); if (l.titel === paar[0] && l.text === paar[1]) return l; await vor(0.5); } return steht(paar, wo); }; // wartet, bis dieser Text da steht
  const ruhe = async (wo, hoechstens = 30) => { for (let i = 0; i < hoechstens * 2; i++) { if (!(await lage()).offen) return; await vor(0.5); } soll(false, wo + ': Bewegung hört nicht auf'); };
  const TEXT = await p.evaluate(() => radlRechts.TEXT), HILFE = await p.evaluate(() => radlRechts.HILFE);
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
  const imBild = async wo => { const q = await p.evaluate(() => { const { s, sicht } = radlRechts, h = s.haltung; s.sehen(sicht.k, sicht.unten, sicht.links); return [[0, 2.05, 0], [-.7, .1, 0], [.7, .1, 0]].map(([x, y, z]) => s.aufSchirm(h.x + x, y, h.z + z)).every(p => p.x > sicht.links && p.x < innerWidth && p.y > 0 && p.y < innerHeight - sicht.unten); }); soll(q, wo + ': Fuchs ist nicht ganz zu sehen'); };
  const klick = w => p.click(`#antworten [data-wert="${w}"]`), weiter = async wo => { await ruhe(wo); soll((await lage()).bereit, wo + ': Pfeil weiter wird nicht dunkel'); await p.click('#weiter'); await vor(0.1); }, feld = i => p.evaluate(i => { const r = document.querySelectorAll('#auflage .feld')[i].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, i).then(q => p.mouse.click(q.x, q.y));
  const alles = async wo => { await passt(wo); await imBild(wo); await bild(wo.replace(/\W+/g, '-').toLowerCase()); };
  const teil = async n => { await p.click('#teil' + n); for (const t of [0.5, 0.8, 1.2]) { await vor(t); await zurueckDa('Vorspann ' + n); } };

  // Station
  // Arbeitsblatt: Brett oder Knopf zeigt den QR-Code, solange die Blätter nicht online sind als Muster ohne Link
  const blatt = async (knopf, wo) => {
    await p.click(knopf); await p.waitForTimeout(350); await bild(wo + '-blatt'); const q = await p.evaluate(() => { const r = e => e.getBoundingClientRect(), z = r(document.getElementById('blatt')), c = r(document.querySelector('.qr svg')), a = document.getElementById('blattauf'); const oben = (x, y) => document.elementFromPoint(x, y)?.closest('#blatt'); return { drin: z.left >= 0 && z.top >= 0 && z.right <= innerWidth && z.bottom <= innerHeight && !!oben(z.left + 30, z.top + 20) && !!oben(z.left + 30, z.bottom - 20), code: Math.min(c.width, c.height), link: a ? a.href : '', online: RadlBlatt.da(RadlStationen.find(s => s.nr === +document.body.dataset.station)), soll: RadlBlatt.url(RadlStationen.find(s => s.nr === +document.body.dataset.station).blatt) }; });
    soll(q.drin, wo + ': Zettel zum Arbeitsblatt läuft aus dem Bild oder ist verdeckt'); soll(q.code >= 190, `${wo}: QR-Code ist nur ${q.code} Pixel groß`); soll(q.link === (q.online ? q.soll : ''), wo + ': Link zum Arbeitsblatt'); await p.click('#blattzu'); soll(await p.isHidden('#blatt'), wo + ': Arbeitsblatt geht nicht zu'); await p.waitForTimeout(450);
  };
  const station = async () => { soll((await lage()).offen === 0, 'Bild steht nicht'); await passt('Station'); await bild('station'); await p.click('#zummerksatz'); await passt('Merksatz'); await bild('merksatz'); await p.click('#merksatzzu'); await p.waitForTimeout(600); await blatt('#zumblatt', 'Station'); };
  // Pfeil weiter bis zum nächsten Schritt: Läuft noch etwas, springt der erste Tipp nur ans Ende der Bewegung
  const naechster = async () => { const wo = () => p.textContent('#stopp'), hier = await wo(); for (let i = 0; i < 4 && await wo() === hier; i++) { await p.click('#weiter'); await vor(0.6); } soll(await wo() !== hier, 'Pfeil weiter bleibt hängen bei ' + hier); };
  const blaettern = async folge => { // nur mit den Pfeilen, mitten in den Bewegungen
    for (let runde = 0; runde < 2; runde++) { for (const n of folge) { const l = await lage(); soll(l.titel === TEXT[n].frage[0], `Blättern: ${n} erwartet, dort steht ${l.titel}`); await vor([0.2, 1.7][runde]); await naechster(); await p.click('#zurueckblaettern'); await vor([0.4, 3.1][runde]); soll((await lage()).titel === TEXT[n].frage[0] || runde, `Blättern zurück: ${n}`); await naechster(); } if (!runde) await klick('1'); await vor(0.3); if (!runde && folge[0] === 'blick') { await naechster(); await ruhe('Schritte'); await schritte(); } }
    soll(await p.evaluate(() => !document.querySelector('.fenster,.augen,.blende,#auflage .feld,#auflage .abc') && !radlRechts.s.fenster && !document.body.classList.contains('selbst')), 'nach dem Blättern liegt noch etwas auf dem Bild');
  };
  const ende = async (T, wo) => { await bis(T.frage, wo); await passt(wo); await vor(4); await bild(wo); await ruhe(wo, 60); await bild(wo + '-schluss'); if (T === TEXT.ende2) await blatt('#antworten [data-wert="blatt"]', wo); else soll(await p.locator('#antworten [data-wert="blatt"]').count() === 0, wo + ': Arbeitsblatt kommt erst nach dem letzten Teil'); };

  // Die sechs Schritte: ruhiges Bild, alles lesbar, Sätze verdecken und einzeln aufdecken, danach die Kamerafahrt
  const schritte = async genau => {
    await vor(0.6);
    const T = TEXT.schritte, zaehlt = () => p.evaluate(() => { const k = [...document.querySelectorAll('.schritt')].filter(e => e.getClientRects().length); return { da: k.length, zu: k.filter(e => e.classList.contains('zu')).length, saetze: k.map(e => e.lastChild.textContent).join('|') }; }), soviele = async (zu, wo) => { const z = await zaehlt(); soll(z.da === 6 && z.zu === zu, `${wo}: ${z.da} Bilder, ${z.zu} verdeckt statt ${zu}`); };
    soll((await steht(T.frage, 'schritte')).offen === 0, 'Die sechs Schritte stehen nicht still'); await soviele(0, 'Schritte');
    if (genau) {
      soll((await zaehlt()).saetze === await p.evaluate(() => [...document.querySelectorAll('#merksatz li')].map(e => e.textContent).join('|')), 'Merksatz und sechs Schritte sind verschieden'); await passt('schritte'); await bild('schritte');
      await klick('decken'); await steht(T.ueben, 'verdeckt'); await soviele(6, 'verdeckt'); await passt('schritte verdeckt'); await p.click('.schritt[data-nr="3"]'); await soviele(5, 'einer offen'); await bild('schritte-ueben'); await p.click('.schritt[data-nr="3"]'); await soviele(6, 'wieder zu');
      for (let i = 1; i < 7; i++) await p.click(`.schritt[data-nr="${i}"]`); await soviele(0, 'alle offen'); await klick('decken'); await soviele(6, 'noch einmal verdeckt'); await klick('decken'); await soviele(0, 'alle gezeigt'); await steht(T.frage, 'alle gezeigt');
    }
    soll((await lage()).bereit, 'Schritte: Pfeil weiter ist nicht dunkel'); await p.click('#weiter'); for (const t of [0.4, 0.8]) { await vor(t); await zurueckDa('Vorspann 1'); } await bild('vorspann'); await ruhe('Vorspann 1'); await vor(0.1); soll((await zaehlt()).da === 0, 'Die sechs Schritte liegen noch auf dem Bild');
  };

  const abc = i => p.locator('#auflage .abc').nth(i).click();

  // Teil 1
  if (TEILE.includes('1')) {
    await station(); await teil(1); let T = TEXT.film; await bis(T.schaut, 'Film'); await vor(1); await alles('Film schaut'); await bis(T.arm, 'Film'); await vor(1); await alles('Film arm'); await bis(T.bremst, 'Film'); await vor(1.2); await alles('Film bremst'); await bis(T.vorfahrt, 'Film'); await vor(0.6); await alles('Film Vorfahrt'); await bis(T.wartet, 'Film'); await vor(1.6); await alles('Film wartet'); await bis(T.biegt, 'Film'); await vor(1.6); await alles('Film biegt'); await vor(2.6); await alles('Film Ende'); await bis(TEXT.schritte.frage, 'nach dem Film'); await schritte(true);
    T = TEXT.blick; soll((await steht(T.frage, 'blick')).ort === 'einmuendung', 'falscher Ort'); await alles('blick'); await feld(1); await steht(T.vorn, 'nach vorn'); await feld(2); await steht(T.links, 'nach links'); await feld(0); await vor(0.7); soll(Math.abs((await steht(T.gut, 'nach hinten', true)).h.blick - 122) < 1, 'Fuchs schaut nicht rechts zurück'); await weiter('blick');
    await bis(T.schauen, 'Fenster'); await ruhe('Fenster'); await alles('Fenster'); let l = await lage(); soll(l.joggerin && l.joggerin[0] < l.h.x - 1.5 && l.joggerin[1] > 3.25, 'Joggerin ist nicht hinter dem Fuchs auf dem Gehweg'); await klick('weg'); await steht(T.weg, 'andere Richtung'); await klick('gleich'); await steht(T.gleich, 'dieselbe Richtung', true); await weiter('Fenster'); await vor(1); await ruhe('nach dem Fenster');
    T = TEXT.zeichen; await steht(T.frage, 'zeichen'); await ruhe('zeichen'); await alles('zeichen'); await abc(1); await steht(T.B, 'B'); await abc(2); await steht(T.C, 'C'); await abc(0); await steht(T.gut, 'A', true); await vor(2.2); soll((await lage()).h.rechts === 1, 'Fuchs gibt kein Handzeichen'); await alles('zeichen Arm'); await ruhe('zeichen'); soll((await lage()).h.rechts === 0, 'Arm bleibt draußen'); await alles('zeichen gut'); await weiter('zeichen');
    const mensch = async (n, falsch, gut) => { T = TEXT[n]; await steht(T.frage, n); await ruhe(n); await alles(n); await klick(falsch); await steht(T[falsch], n + ' falsch'); await p.click('#zurueckblaettern'); await vor(0.3); await steht(T.frage, n + ' noch einmal'); await ruhe(n); await klick(gut); await steht(T[gut], n + ' richtig', true); await vor(2.2); await alles(n + ' danach'); await ruhe(n); await imBild(n + ' Schluss'); await bild(n + '-schluss'); await weiter(n); };
    await mensch('mit', 'faehrt', 'wartet');
    T = TEXT.bogen; await steht(T.frage, 'bogen'); await ruhe('bogen'); await alles('bogen'); await feld(1); await steht(T.weit, 'weiter Bogen'); await feld(0); await steht(T.gut, 'enger Bogen', true); await vor(2.4); await alles('bogen faehrt'); await ruhe('bogen'); await imBild('bogen gut'); l = await lage(); soll(Math.abs(l.h.x + 2.45) < 0.1 && Math.abs(l.h.dreh + 90) < 1, 'Fuchs fährt nicht rechts weiter'); await weiter('bogen');
    await mensch('ecke', 'wartet', 'faehrt'); await mensch('entgegen', 'faehrt', 'wartet'); await mensch('steht', 'faehrt', 'wartet'); await ende(TEXT.ende1, 'ende1');
    await klick('1'); await vor(0.3); await naechster(); await ruhe('Schritte'); await schritte(); await blaettern(['blick', 'zeichen', 'mit', 'bogen', 'ecke', 'entgegen', 'steht']); await klick('Weiter zu Teil 2'); await vor(1.2); soll((await lage()).ort === 'kreuzung', 'Kamerafahrt zu Teil 2 beginnt an der Einmündung'); await ruhe('Wechsel'); await steht(TEXT.ampel.frage, 'Wechsel zu Teil 2'); await passt('Wechsel');
  }

  // Doppeltipp auf den Pfeil weiter, mitten in „Jetzt du“: Die Aufgabe bleibt stehen
  const doppelt = async () => { await klick('1'); await vor(1); for (let i = 0; i < 4 && (await p.textContent('#stopp')) === TEXT.ampel.stopp; i++) { await p.click('#weiter'); await vor(0.6); } await vor(0.6); await p.click('#zurueckblaettern'); await vor(0.6); await naechster(); await vor(0.3); await p.click('#weiter'); await vor(0.3); await p.click('#weiter'); await vor(0.3); await steht(TEXT.selbst.frage, 'nach dem Doppeltipp'); await naechster(); await ruhe('nach dem Doppeltipp', 60); };

  // Teil 2
  if (TEILE.includes('2')) {
    if (!TEILE.includes('1')) await teil(2); await ruhe('Vorspann'); let T = TEXT.ampel; await steht(T.frage, 'ampel'); await alles('ampel'); await abc(1); await steht(T.B, 'B'); await abc(0); await steht(T.gut, 'A', true); await weiter('ampel');
    const reihe = [], zahlen = async wo => { const da = await p.evaluate(() => [...document.querySelectorAll('#antworten .nummern b')].sort((a, c) => a.textContent - c.textContent).map(b => b.textContent + b.closest('[data-wert]').dataset.wert).join()); soll(da === reihe.map((w, i) => i + 1 + w).join(), `${wo}: Zahlen auf den Bildern sind ${da}`); };
    const tut = async (w, paar, gruen) => { reihe.push(w); await klick(w); await vor(0.2); await zahlen('nach ' + w); await ruhe(w); await steht(paar, w, gruen); }, nein = async (w, hilfe) => { await klick(w); await vor(0.3); await steht(['Schau noch einmal genau hin.', hilfe], 'Hinweis bei ' + w); await zahlen('Hinweis bei ' + w); };
    T = TEXT.selbst; await steht(T.frage, 'selbst'); await ruhe('selbst'); await alles('selbst'); for (const w of ['rechts', 'bremsen', 'warten', 'abbiegen']) await nein(w, HILFE.hinten);
    await tut('schauen', T.schaut); soll(!!(await lage()).joggerin === (+FALL !== 1), 'hinter dem Fuchs ist nicht, wer kommt'); await alles('selbst schaut'); await nein('bremsen', HILFE.zeigen); await nein('abbiegen', HILFE.zeigen); await nein('warten', HILFE.nochnicht); await tut('rechts', T.arm); await nein('rechts', HILFE.arm); await nein('schauen', HILFE.arm); await nein('abbiegen', HILFE.haende); await alles('selbst arm');
    await tut('bremsen', T.ecke); await alles('selbst ecke'); await nein('rechts', HILFE.gezeigt); await nein('bremsen', HILFE.schon); let l = await lage(); soll(l.h.rechts === 0 && l.h.fuss === 1, 'Fuchs steht nicht mit beiden Händen am Lenker');
    if (+FALL === 3) { await nein('warten', HILFE.niemand); await nein('abbiegen', HILFE.noch); await tut('schauen', T.schaut); } else { await nein('abbiegen', HILFE.mensch); await nein('schauen', HILFE.mensch); await tut('warten', T.frei); await alles('selbst gewartet'); await nein('warten', HILFE.niemand); await nein('abbiegen', HILFE.noch); await tut('schauen', T.schaut); }
    await tut('abbiegen', T.gut, true); await bild('selbst-gut'); await imBild('selbst gut'); await weiter('selbst'); await ende(TEXT.ende2, 'ende2'); await klick('1'); await vor(0.3); await blaettern(['ampel', 'selbst']); await doppelt();
    await klick('1'); await vor(1); await ruhe('noch einmal'); await steht(TEXT.ampel.frage, 'noch einmal');
  }

  // Stadtplan und zurück
  for (const v of await p.evaluate(() => [...verstoss])) soll(false, v); const eng = await p.evaluate(() => engstes);
  await Promise.all([p.waitForURL('**/stadtplan.html#station-8'), p.click('#zumplan')]); await p.waitForFunction('window.radlfuchs'); await p.waitForTimeout(400); await Promise.all([p.waitForURL('**/rechts-abbiegen.html'), p.click('.liste [data-nr="8"]')]); await p.waitForFunction('window.radlRechts', null, { timeout: 30000 });
  hier = false; await b.close(); console.log(fehler.size ? fehler.size + ' Fehler' : `Alles in Ordnung (${W} x ${H}, Teil ${TEILE}, Fall ${FALL}, engster Abstand zu einem Fußgänger ${eng.toFixed(2)} m)`); process.exit(fehler.size ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
