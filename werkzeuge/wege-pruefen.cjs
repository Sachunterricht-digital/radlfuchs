/* Spielt app/strassenschilder-2.html im Browser durch (Playwright nötig).
   Aufruf: node werkzeuge/wege-pruefen.cjs [Ordner für Bilder oder -] [Breite] [Höhe] [Teile, zum Beispiel 1,3]
   Teile: 1 Blaue Schilder, 2 Wo fahre ich?, 3 Spielstraße, 4 Station, Pfeile und weniger Bewegung. Ohne Angabe alle.
   Die Uhr der Seite wird von Hand weitergestellt. Jede Frage wird zuerst falsch beantwortet.
   Geprüft: Jedes Schild unabhängig nach der StVO nachgerechnet. Der Fuchs fährt nur dort, wo er darf, steigt in der Fußgängerzone ab, fährt neben Fußgängern so langsam wie sie und kommt niemandem zu nah.
   Aus der Spielstraße fährt er erst, wenn alle anderen vorbei sind. Außerdem Texte, Hilfen, Größe der Knöpfe, nichts läuft aus dem Bild */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const ordner = process.argv[2] === '-' ? '' : process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, fehler = [];
const soll = (gut, was) => { if (!gut) { fehler.push(was); console.error('FEHLER: ' + was); } };
const teile = (process.argv[5] || '1,2,3,4').split(',');

// ---------- Die Regeln, unabhängig von der App (StVO Anlage 2, Anlage 3)
const REGEL = { 237: 'muss', 240: 'muss', '241-30': 'muss', '239+1022-10': 'darf', '242.1+1022-10': 'darf', '242.1': 'ab', 254: 'ab' };
const WEGE = { 237: ['rad'], 240: ['weg'], '241-30': ['links'], '242.1': ['ab'], '244.1': ['strasse'], '239+1022-10': ['geh', 'strasse'] }; // Wo darf der Fuchs fahren?

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), neu = async mehr => { const p = await b.newPage({ viewport: { width: W, height: H }, ...mehr }); p.setDefaultTimeout(6000); p.on('pageerror', e => !/^Transition was/.test(e.message) && soll(false, e.message)); p.on('console', m => m.type() === 'error' && soll(false, m.text())); await p.addInitScript(() => { window.radlFilm = true; }); return p; };
  let p = await neu(), bilder = 0; const seite = async () => { await p.goto('file://' + path.resolve(__dirname, '../app/strassenschilder-2.html'), { timeout: 20000 }); await p.waitForFunction('window.radlSchilder && radlSchilder.da()', null, { timeout: 20000 }); await p.evaluate(() => document.fonts.ready); }; await seite();
  if (ordner) fs.mkdirSync(ordner, { recursive: true });
  const bild = async name => { if (!ordner) return; await p.evaluate(() => radlSchilder.zeichnen()); await p.screenshot({ path: `${ordner}/${teile.join('')}-${String(++bilder).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 78 }); };
  const vor = sek => p.evaluate(async s => { for (let i = 0; i < s * 20; i++) { radlSchilder.schritt(1 / 20); for (let k = 0; k < 10; k++) await 0; } }, sek);
  const lage = () => p.evaluate(() => { const s = radlSchilder.s, f = document.getElementById('frage'), a = s.autos.vorn.g; return { stopp: document.getElementById('stopp').textContent, titel: document.getElementById('titel').textContent, text: document.getElementById('text').textContent, gruen: f.classList.contains('richtig'), bereit: document.getElementById('weiter').classList.contains('bereit'), h: { ...s.haltung }, leute: s.menschen(), auto: a.visible ? a.position.x : null, steigt: document.body.classList.contains('steigt'), saecke: s.saecke(), offen: radlSchilder.anzahl }; });
  const steht = async (paar, wo, gruen) => { const l = await lage(); soll(l.titel === paar[0] && l.text === paar[1] && l.gruen === !!gruen, `${wo}: dort steht „${l.titel} ${l.text}“`); return l; };
  const { TEXT, FAELLE, KARTEN, PASST } = await p.evaluate(() => { const { TEXT, KARTEN, FAELLE, PASST } = radlSchilder; return JSON.parse(JSON.stringify({ TEXT, KARTEN, FAELLE, PASST })); });
  let platz = ''; const zurueckDa = async wo => { // Weg zurück: beschriftet, frei erreichbar, in jedem Zustand an derselben Stelle
    const q = await p.evaluate(() => { const e = document.getElementById('zumplan'), r = e.getBoundingClientRect(), frei = [[.5, .5], [.08, .5], [.92, .5], [.5, .1], [.5, .9]].every(([x, y]) => document.elementFromPoint(r.x + r.width * x, r.y + r.height * y)?.closest('#zumplan')); return { ort: [r.x, r.y, r.width, r.height].map(Math.round).join(), gut: frei && r.height >= 48 && r.width >= 140 && /Stadtplan/.test(e.innerText) }; });
    soll(q.gut, wo + ': Knopf zum Stadtplan ist nicht frei'); soll(!platz || platz === q.ort, `${wo}: Knopf zum Stadtplan springt von ${platz} nach ${q.ort}`); platz = q.ort; };
  const passt = async wo => { for (const k of await p.evaluate(() => [...document.querySelectorAll('.antworten .knopf:not(.richtig)')].filter(k => k.scrollWidth > k.clientWidth + 1).map(k => k.textContent))) soll(false, wo + ': Text zu breit für den Knopf ' + k); await p.evaluate(() => radlSchilder.zeichnen()); await p.waitForTimeout(550); await zurueckDa(wo); (await p.evaluate(() => {
    const aus = [], sicht = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', r = e => e.getBoundingClientRect(), trifft = (a, c) => a.left < c.right - 1 && a.right > c.left + 1 && a.top < c.bottom - 1 && a.bottom > c.top + 1, name = e => e.id || e.className || e.textContent.slice(0, 24);
    const alle = [...document.querySelectorAll('.leiste *,.stationsleiste *,.wegweiser button,.zettel,.zettel *,#auflage>*:not(svg):not(.feld):not(.wortschild),.sammelfeld,.sammelfeld *,.ortskarte,.ortskarte span,#tafel li,#tafel li *,.oben>*')].filter(e => sicht(e) && !e.closest('svg'));
    for (const e of alle) { const q = r(e); if (q.left < -1 || q.right > innerWidth + 1 || q.top < -1 || q.bottom > innerHeight + 1) aus.push('aus dem Bild: ' + name(e)); }
    for (const e of alle.filter(e => !e.matches('.zeile,.antworten,.antworten>*'))) if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && getComputedStyle(e).display !== 'inline') aus.push('zu breit: ' + name(e)); for (const f of document.querySelectorAll('.sammelfeld')) if (f.scrollHeight > f.clientHeight + 1) aus.push('zu hoch: ' + f.textContent); const k = document.querySelector('.ortskarte'); if (k) for (const f of document.querySelectorAll('.sammelfeld')) if (trifft(r(k), r(f))) aus.push('Bild liegt über dem Feld');
    const leiste = [...document.querySelectorAll('.leiste,.stationsleiste')].filter(sicht).map(r), oben = [...document.querySelectorAll('.oben>*')].filter(sicht).map(r), drauf = [...document.querySelectorAll('.wegweiser button,.zettel,#auflage>*:not(svg):not(.feld):not(.haken):not(.rang),.sammelfeld,.ortskarte')].filter(sicht);
    for (const e of drauf) for (const l of [...leiste, ...oben]) if (trifft(r(e), l)) aus.push('verdeckt: ' + name(e)); const knoepfe = [...document.querySelectorAll('.antworten>*,.blaettern,.wegweiser button,.sammelfeld')].filter(sicht);
    for (const e of [...knoepfe, ...document.querySelectorAll('.oben>*')]) if (sicht(e) && (r(e).width < 44 || r(e).height < 40)) aus.push(`zu klein: ${name(e)} ${Math.round(r(e).width)} x ${Math.round(r(e).height)}`);
    knoepfe.forEach((a, i) => knoepfe.slice(i + 1).forEach(c => { if (trifft(r(a), r(c)) && !a.closest('.wegweiser')) aus.push(`übereinander: ${name(a)}, ${name(c)}`); })); const t = document.getElementById('frage'); if (sicht(t)) for (const k of document.querySelectorAll('.antworten>*')) if (trifft(r(t), r(k))) aus.push('Text und Antwort übereinander');
    if (document.documentElement.scrollWidth > innerWidth) aus.push('Seite lässt sich seitlich schieben'); return [...new Set(aus)];
  })).forEach(x => soll(false, wo + ': ' + x)); };
  const klick = w => p.click(`#antworten [data-wert="${w}"]`), weiter = async wo => { soll((await lage()).bereit, wo + ': Pfeil weiter wird nicht dunkel'); await p.waitForTimeout(30); await p.click('#weiter'); await vor(0.1); };
  // Fahren und dabei nachmessen: Abstand zu allen Menschen, Tempo neben Fußgängern, Belag unter dem Rad
  const fahren = async (sek, wo) => { const spur = []; for (let k = 0; k < sek * 5; k++) { await vor(0.2); const l = await lage(); spur.push(l); for (const m of l.leute) { const dx = Math.abs(m.x - l.h.x), dz = Math.abs(m.z - l.h.z); soll(dx > 0.95 || dz > 1.6, `${wo}: der Fuchs kommt einem Fußgänger zu nah (${dx.toFixed(2)}, ${dz.toFixed(2)})`); } } return spur; };
  const tempo = (spur, i) => Math.hypot(spur[i].h.x - spur[i - 1].h.x, spur[i].h.z - spur[i - 1].h.z) / 0.2;
  const bis = async (T, wo, max = 12) => { let spur = []; for (let i = 0; i < max / 0.4; i++) { spur = spur.concat(await fahren(0.4, wo)); if ((await lage()).titel === T.frage[0] && await p.locator('#antworten button').count()) break; } await steht(T.frage, wo); return spur; };
  const fertig = async (wo, max = 14) => { let spur = []; for (let i = 0; i < max / 0.4 && !(await lage()).bereit; i++) spur = spur.concat(await fahren(0.4, wo)); return spur; };
  const film = async (wo, soviel) => { const worte = new Set(); let i = 0; for (; i < 60; i++) { await fahren(0.4, wo); if (i % 6 === 2) await bild(wo); for (const t of await p.evaluate(() => { radlSchilder.zeichnen(); return [...document.querySelectorAll('.wortschild')].filter(e => +e.style.opacity > 0.9 && (r => r.left >= 0 && r.right <= innerWidth && r.top >= 0)(e.getBoundingClientRect())).map(e => e.textContent); })) worte.add(t); if (!(await lage()).steigt) break; } soll([...worte].join() === soviel, `${wo} zeigt nur ${[...worte]}`); await vor(1); };

  // ---------- Fachlich nachrechnen
  for (const k of KARTEN) soll(REGEL[k.z.join('+')] === k.gruppe, `${k.z} gehört nicht zu ${k.gruppe}`);
  for (const [n, f] of Object.entries(FAELLE)) { soll([...f.gut].sort().join() === WEGE[f.schild.join('+')].join(), n + ': falsche Lösung'); for (const w of [...Object.keys(f.felder), 'ab']) soll(f.gut.includes(w) || TEXT[n].hilfe[w], `${n}: Hilfe zu ${w} fehlt`); }

  // ---------- Teil 1
  if (teile.includes('1')) {
    await p.click('#teil1'); await vor(0.7); await film('film1', 'Radweg,Gemeinsamer Weg,Fußgängerzone'); await steht(TEXT.formen.frage, 'Übersicht'); soll(!(await p.locator('.wortschild').count()), 'Wort der Animation bleibt liegen'); await passt('Übersicht'); await bild('formen'); await weiter('Übersicht'); await vor(0.5);
    const gezeigt = []; for (let i = 0; i < KARTEN.length; i++) {
      const s = await p.evaluate(() => document.querySelector('.ortskarte canvas').getAttribute('aria-label')), k = KARTEN.find(q => q.sicht === s); soll(k && !gezeigt.includes(k), 'Schild doppelt oder unbekannt'); gezeigt.push(k); if (!i || i === 4 || i === 6) { await passt('Sortieren ' + (i + 1)); await bild('sortieren'); }
      await p.click(`.sammelfeld[data-wert=${['muss', 'darf', 'ab'].find(g => g !== k.gruppe)}]`); await vor(0.2); soll((await lage()).text === k.hilfe, `${k.z}: Hilfe fehlt`); await passt('Hilfe ' + k.z);
      if (i % 2) await p.click(`.sammelfeld[data-wert=${k.gruppe}]`); else { const [a, c] = await p.evaluate(g => ['.ortskarte', `.sammelfeld[data-wert=${g}]`].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }), k.gruppe); await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move((a.x + c.x) / 2, (a.y + c.y) / 2, { steps: 3 }); await p.mouse.move(c.x, c.y, { steps: 3 }); await p.mouse.up(); }
      await vor(0.3); await steht(['Genau.', k.gut], k.z, true); await passt('gelegt ' + k.z); await weiter(k.z); await vor(0.2);
    }
    for (const [n, f] of Object.entries(PASST)) { const T = TEXT[n]; await bis(T, n); soll((await lage()).saecke === 1, n + ': Schild ist nicht verhüllt'); await vor(0.6); await passt(n); await bild(n); for (const w of Object.keys(T.hilfe)) { await klick(w); await vor(0.1); soll((await lage()).text === T.hilfe[w], `${n}: Hilfe ${w}`); } await passt(n + ' Hilfe'); await klick(f.schild); await vor(0.1); await steht(T.gut, n, true); await passt(n + ' gut'); await vor(1.4); soll((await lage()).saecke === 0, n + ': Schild bleibt verhüllt'); await bild(n + '-gut'); await fertig(n); await weiter(n); }
    await vor(1); soll((await lage()).titel === TEXT.ende1.frage[0], 'Ende Teil 1'); await passt('Ende Teil 1'); await bild('ende1');
  }

  // ---------- Teil 2
  if (teile.includes('2')) {
    await seite(); // jeder Teil beginnt am Wegweiser
    await p.click('#teil2'); await vor(0.8);
    for (const [n, f] of Object.entries(FAELLE)) {
      const T = TEXT[n]; await bis(T, n); await vor(0.6); await passt(n); await bild(n);
      const sicht = await p.evaluate(() => { const r = document.querySelector('.grossschild').getBoundingClientRect(); return [...document.querySelectorAll('.wegname')].map(e => e.getBoundingClientRect()).every((q, i, a) => !(q.right > r.left && q.top < r.bottom) && a.every((s, j) => j === i || q.right <= s.left || s.right <= q.left || q.bottom <= s.top || s.bottom <= q.top)); }); soll(sicht, n + ': Wegnamen liegen übereinander oder unter dem Schild');
      for (const w of Object.keys(T.hilfe)) { await p.click(w === 'ab' ? '#antworten [data-wert=ab]' : `[data-weg=${w}]`); await vor(0.1); soll((await lage()).text === T.hilfe[w], `${n}: Hilfe ${w}`); } await passt(n + ' Hilfe'); if (n === 'w2') await bild(n + '-hilfe');
      for (const [i, w] of f.gut.entries()) { // zur Hälfte auf den Weg selbst tippen, nicht auf den Namen
        if (w === 'ab') await klick('ab'); else if (n === 'w2' || n === 'w6' && i) { const o = await p.evaluate(x => { const s = radlSchilder.s, z = radlSchilder.FELD.z + 1.9; return s.aufSchirm(x, s.hoehe(x, z), z); }, f.felder[w][0]); await p.mouse.click(o.x, o.y); } else await p.click(`[data-weg=${w}]`);
        await vor(0.1); await steht(i < f.gut.length - 1 ? T.eins : T.gut, `${n} ${w}`, true); } await passt(n + ' gut'); await vor(0.5); await bild(n + '-gut'); await vor(0.4);
      let spur = await fahren(3.4, n); await bild(n + '-fahrt'); spur = spur.concat(await fertig(n)); await bild(n + '-schluss'); const h = spur.at(-1).h, w = f.gut.at(-1), schluss = spur.filter(o => o.h.z < 24);
      if (w === 'ab') soll(spur.every(o => o.h.z > 28.3 || o.h.ab === 1), n + ': der Fuchs fährt in der Fußgängerzone'); else { const [x, br] = f.felder[w]; soll(schluss.length > 3 && schluss.every(o => Math.abs(o.h.x - x) < br / 2 - 0.2 && !o.h.ab), `${n}: der Fuchs fährt nicht auf ${w} (x ${h.x.toFixed(2)})`); }
      if (n === 'w6') { const v = Math.max(...spur.map((o, i) => i && o.h.z < 25 ? tempo(spur, i) : 0)); soll(v < 2.1, `w6: auf dem Gehweg zu schnell (${v.toFixed(1)} m/s)`); }
      await weiter(n);
    }
    await vor(1); soll((await lage()).titel === TEXT.ende2.frage[0], 'Ende Teil 2'); await passt('Ende Teil 2');
  }

  // ---------- Teil 3
  if (teile.includes('3')) {
    await seite(); // jeder Teil beginnt am Wegweiser
    await p.click('#teil3'); await vor(0.7); await film('film3', 'Spielstraße'); await steht(TEXT.spiel.frage, 'Spielstraße'); await passt('Spielstraße'); await bild('spiel'); await weiter('spiel');
    for (const [n, gut] of [['tempo', 'gut'], ['kind', 'gut'], ['hinaus', 'auto']]) {
      const T = TEXT[n]; await bis(T, n); await vor(0.6); await passt(n); await bild(n); if (n === 'hinaus') soll(await p.evaluate(() => { const L = radlSchilder, x = L.s.autos.vorn.g.position.x, a = L.s.aufSchirm(x - 2.1, 0.7, 1.65), b = L.s.aufSchirm(x + 2.1, 0.7, 1.65); return a.x > -4 && b.x < innerWidth && a.y > 0; }), 'hinaus: das blaue Auto ist nicht ganz zu sehen'); for (const w of Object.keys(T.hilfe)) { await klick(w); await vor(0.1); soll((await lage()).text === T.hilfe[w], `${n}: Hilfe ${w}`); } await passt(n + ' Hilfe'); await klick(gut); await vor(0.1); await steht(T.gut, n, true); await passt(n + ' gut');
      let spur = await fahren(3, n); await bild(n + '-gut'); spur = spur.concat(await fahren(3, n)); await bild(n + '-gut'); spur = spur.concat(await fertig(n, 18)); await bild(n + '-schluss');
      if (n !== 'hinaus') { const v = Math.max(...spur.map((o, i) => i ? tempo(spur, i) : 0)); soll(v < 2.1, `${n}: in der Spielstraße zu schnell (${v.toFixed(1)} m/s)`); } else { soll(spur.every(o => o.h.z > 7.4 || o.auto === null && o.leute.every(m => m.x < -3)), 'hinaus: der Fuchs fährt los, bevor alle vorbei sind'); soll(spur.some(o => o.h.rechts === 1 && o.h.z > 7.4) && spur.every(o => o.h.dreh > 84 || o.h.rechts < 0.6), 'hinaus: Handzeichen'); soll(spur.at(-1).h.x > 18 && Math.abs(spur.at(-1).h.z - 2.45) < 0.2, 'hinaus: der Fuchs fährt nicht rechts weiter'); }
      await weiter(n);
    }
    await vor(1); soll((await lage()).titel === 'Geschafft', 'Ende'); await passt('Ende'); await bild('ende'); await vor(5); await bild('ende'); const k = p.locator('#antworten button', { hasText: 'Arbeitsblatt' }); soll(await k.count() === 1, 'Ende: Arbeitsblatt fehlt'); await k.click(); await p.waitForTimeout(350); soll(await p.isVisible('#blatt'), 'Ende: Arbeitsblatt geht nicht auf');
  }

  // ---------- Station, Pfeile, weniger Bewegung
  if (teile.includes('4')) {
    await seite(); // jeder Teil beginnt am Wegweiser
    await seite(); platz = ''; await passt('Station'); await bild('station'); soll((await lage()).offen === 0, 'Bild steht nicht'); await p.click('#zummerksatz'); await passt('Merksatz'); await bild('merksatz'); soll(await p.evaluate(() => [...document.querySelectorAll('#merksatz li')].map(l => l.querySelector('b').textContent + l.querySelector('p').textContent).join() === [...radlSchilder.FORMEN, radlSchilder.SPIEL].map(f => f.name + f.text).join() && [...document.querySelectorAll('#merksatz img')].every(i => i.naturalWidth)), 'Merksatz weicht von der Übersicht ab oder ein Schild fehlt'); await p.click('#merksatzzu'); await p.waitForTimeout(500);
    soll(await p.evaluate(() => { const L = radlSchilder, s = L.s, w = [...document.querySelectorAll('.wegweiser button')].map(e => e.getBoundingClientRect()), q = s.aufSchirm(s.haltung.x, 1, s.haltung.z); return q.x > L.sicht.links + 20 && q.x < innerWidth && q.y < innerHeight - L.sicht.unten && !w.some(r => q.x > r.left - 30 && q.x < r.right && q.y > r.top && q.y < r.bottom); }), 'Fuchs ist am Anfang verdeckt');
    await p.click('#zumblatt'); await p.waitForTimeout(350); await bild('blatt'); soll(await p.evaluate(() => { const z = document.getElementById('blatt').getBoundingClientRect(); return z.left >= 0 && z.top >= 0 && z.right <= innerWidth && z.bottom <= innerHeight; }), 'Zettel zum Arbeitsblatt läuft aus dem Bild'); await p.click('#blattzu'); await p.waitForTimeout(450);
    for (const [t, ende] of [['#teil1', TEXT.ende1], ['#teil2', TEXT.ende2], ['#teil3', TEXT.ende3]]) { await seite(); await p.click(t); await vor(0.8); let i = 0; for (; i < 90 && (await lage()).text !== ende.frage[1]; i++) { await vor(0.35 + (i % 4) * 0.3); await p.waitForTimeout(10); await p.click('#weiter', { timeout: 400 }).catch(() => {}); } soll(i < 90, t + ': mit dem Pfeil nicht bis zum Ende'); await vor(1); soll(!(await p.locator('.wortschild,.wegname,.grossschild,.blende').count()) && await p.isHidden('#tafel') && await p.isHidden('#zuordnen'), t + ': etwas bleibt liegen'); await p.click('#zurueckblaettern'); await vor(0.7); soll((await lage()).text !== ende.frage[1], t + ': Pfeil zurück'); }
    await p.close(); p = await neu({ reducedMotion: 'reduce' }); await seite(); for (const [t, T] of [['#teil1', TEXT.formen], ['#teil3', TEXT.spiel]]) { await p.click(t); await vor(14); await steht(T.frage, 'weniger Bewegung ' + t); await seite(); } await p.click('#teil2'); await vor(6); await steht(TEXT.w1.frage, 'weniger Bewegung Teil 2');
    await p.click('#zumplan'); await p.waitForURL(/stadtplan/, { timeout: 8000 }).catch(() => soll(false, 'Knopf zum Stadtplan führt nicht hin'));
  }
  await b.close(); console.log(fehler.length ? fehler.length + ' Fehler' : 'alles gut'); process.exit(fehler.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
