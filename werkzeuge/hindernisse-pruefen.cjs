/* Spielt app/hindernisse.html im Browser durch (Playwright nötig).
   Aufruf: node werkzeuge/hindernisse-pruefen.cjs [Ordner für Bilder oder -] [Breite] [Höhe] [Autos vor dem ersten freien Blick] [Autos vor dem zweiten] [Verkehr am Lieferwagen, z. B. 111]
   Die Uhr der Seite wird von Hand weitergestellt. Jede Frage wird zuerst falsch beantwortet.
   Geprüft: Einstieg, Wegweiser, Merksatz, alle Hinweise, Abstände (Autos zum Fuchs, Fuchs zur Baustelle, Autos zum Hindernis), kein Maulwurf in der Übung, nichts läuft aus dem Bild oder liegt übereinander,
   Schlussaufgabe mit falschen Schritten, Pfeile mitten in jeder Bewegung, „Noch einmal“, Weg zum Stadtplan und von dort zurück. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const ordner = process.argv[2] === '-' ? '' : process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, HINTEN = +(process.argv[5] ?? 1), WIEDER = +(process.argv[6] ?? 1), FALL = [...(process.argv[7] || '111')].map(Number), fehler = [];
const soll = (gut, was) => { if (!gut) { fehler.push(was); console.error('FEHLER: ' + was); } };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: W, height: H } }); p.setDefaultTimeout(6000);
  let hier = true, bilder = 0; p.on('pageerror', e => hier && !/^Transition was/.test(e.message) && soll(false, e.message)); p.on('console', m => hier && m.type() === 'error' && soll(false, m.text()));
  const seite = async name => { await p.goto('file://' + path.resolve(__dirname, '../app/' + name)); };
  await p.addInitScript(() => { window.radlFilm = true; }); await seite('hindernisse.html'); await p.waitForFunction('window.radlHindernisse', null, { timeout: 20000 }); await p.evaluate(() => document.fonts.ready); await p.evaluate(v => { radlHindernisse.vorgabe = v; }, { hinten: HINTEN, wieder: WIEDER, fall: FALL });
  if (ordner) fs.mkdirSync(ordner, { recursive: true });
  const bild = async name => { if (!ordner) return; await p.evaluate(() => radlHindernisse.zeichnen()); await p.screenshot({ path: `${ordner}/${String(++bilder).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 82 }); };
  const vor = sek => p.evaluate(async s => { for (let i = 0; i < s * 20; i++) { radlHindernisse.schritt(1 / 20); for (let k = 0; k < 10; k++) await 0; } }, sek);
  const lage = () => p.evaluate(() => { const L = radlHindernisse, f = document.getElementById('frage'); return { titel: document.getElementById('titel').textContent, text: document.getElementById('text').textContent, gruen: f.classList.contains('richtig'), bereit: document.getElementById('weiter').classList.contains('bereit'), h: { ...L.s.haltung }, auto: L.s.auto.visible && [L.s.auto.position.x, L.s.auto.position.z], gegen: L.s.gegen.visible && [L.s.gegen.position.x, L.s.gegen.position.z], maul: L.s.maul.visible, offen: L.anzahl }; });
  const steht = async (paar, wo, gruen) => { const l = await lage(); soll(l.titel === paar[0] && l.text === paar[1] && l.gruen === !!gruen, `${wo}: dort steht „${l.titel} ${l.text}“`); return l; };
  const TEXT = await p.evaluate(() => radlHindernisse.TEXT), HILFE = await p.evaluate(() => radlHindernisse.HILFE);
  const passt = async wo => { await p.waitForTimeout(550); (await p.evaluate(() => {
    const aus = [], sicht = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', r = e => e.getBoundingClientRect(), trifft = (a, c) => a.left < c.right - 1 && a.right > c.left + 1 && a.top < c.bottom - 1 && a.bottom > c.top + 1, name = e => e.id || e.className || e.textContent.slice(0, 24);
    const alle = [...document.querySelectorAll('.leiste *,.stationsleiste *,.wegweiser button,.zettel,.zettel *,#auflage>*:not(svg):not(.feld),.platz,.bildkarte,.bildkarte span,.oben>*')].filter(e => sicht(e) && !e.closest('svg'));
    for (const e of alle) { const q = r(e); if (q.left < -1 || q.right > innerWidth + 1 || q.top < -1 || q.bottom > innerHeight + 1) aus.push('aus dem Bild: ' + name(e)); }
    for (const e of alle.filter(e => !e.matches('.zeile,.antworten,.antworten>*'))) if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && getComputedStyle(e).display !== 'inline') aus.push('zu breit: ' + name(e)); for (const e of document.querySelectorAll('.bildkarte span')) if (e.scrollHeight > e.clientHeight + 1) aus.push('zu hoch: ' + e.textContent);
    const leiste = [...document.querySelectorAll('.leiste,.stationsleiste')].filter(sicht).map(r), oben = [...document.querySelectorAll('.oben>*')].filter(sicht).map(r), drauf = [...document.querySelectorAll('.wegweiser button,.zettel,#auflage>*:not(svg):not(.feld):not(.haken),.platz,.bildkarte')].filter(sicht);
    for (const e of drauf) for (const l of [...leiste, ...oben]) if (trifft(r(e), l)) aus.push('verdeckt: ' + name(e)); const knoepfe = [...document.querySelectorAll('.abc,.antworten>*,.blaettern,.wegweiser button')].filter(sicht);
    for (const e of [...knoepfe, ...document.querySelectorAll('.oben>*')]) if (sicht(e) && (r(e).width < 44 || r(e).height < 40)) aus.push(`zu klein: ${name(e)} ${Math.round(r(e).width)} x ${Math.round(r(e).height)}`);
    knoepfe.forEach((a, i) => knoepfe.slice(i + 1).forEach(c => { if (trifft(r(a), r(c)) && !a.closest('.wegweiser')) aus.push(`übereinander: ${name(a)}, ${name(c)}`); })); const t = document.getElementById('frage'); if (sicht(t)) for (const k of document.querySelectorAll('.antworten>*')) if (trifft(r(t), r(k))) aus.push('Text und Antwort übereinander');
    if (document.documentElement.scrollWidth > innerWidth) aus.push('Seite lässt sich seitlich schieben'); return [...new Set(aus)];
  })).forEach(x => soll(false, wo + ': ' + x)); };
  const imBild = async wo => { const q = await p.evaluate(() => { const s = radlHindernisse.s, h = s.haltung, u = radlHindernisse.sicht.unten; s.sehen(radlHindernisse.sicht.k, u, radlHindernisse.sicht.links); return [[0, 2.05, 0], [-.85, .1, 0], [.85, .1, 0]].map(([x, y, z]) => s.aufSchirm(h.x + x, y, h.z + z)).every(p => p.x > radlHindernisse.sicht.links && p.x < innerWidth && p.y > 0 && p.y < innerHeight - u); }); soll(q, wo + ': Fuchs ist nicht ganz zu sehen'); };
  const klick = w => p.click(`#antworten [data-wert="${w}"]`), weiter = async wo => { soll((await lage()).bereit, wo + ': Pfeil weiter wird nicht dunkel'); await p.click('#weiter'); };
  // Fährt weiter und misst dabei: Autos zum Lenker des Fuchses (mindestens 1,5 m), Autos und Lenker zum Hindernis
  const messen = async (sek, wo) => { let auto = 99, gegen = 99; for (let k = 0; k < sek * 5; k++) { await vor(0.2); const l = await lage(), h = l.h; if (l.auto && Math.abs(l.auto[0] - h.x) < 3.2) auto = Math.min(auto, h.z - 0.32 - (l.auto[1] + 1.08)); if (l.gegen && Math.abs(l.gegen[0] - h.x) < 3.2) gegen = Math.min(gegen, h.z - 0.32 - (l.gegen[1] + 1.08)); if (l.auto && l.auto[0] > 5 && l.auto[0] < 14.5) soll(1 - (l.auto[1] + 1.08) >= 0.5, `${wo}: Auto streift das Hindernis`); if (h.x > 6 && h.x < 13.4) soll(1 - (h.z + 0.32) >= 1, `${wo}: Fuchs ist zu nah am Hindernis`); } return { auto, gegen }; };
  const nein = async (w, hilfe) => { await klick(w); await vor(0.6); await steht(['Schau noch einmal genau hin.', hilfe], 'Hinweis bei ' + w); };

  // Station
  await bild('einstieg'); soll(await p.isHidden('#zuruebung'), 'Wegweiser steht zu früh'); await vor(2.6); await bild('maulwurf'); await vor(3); await p.waitForTimeout(600); await passt('Station'); await imBild('Station'); await bild('station');
  soll((await lage()).maul, 'Maulwurf fehlt'); soll((await lage()).offen === 0, 'Bild steht nicht'); await p.click('#zummerksatz'); await passt('Merksatz'); await bild('merksatz'); await p.click('#merksatzzu'); await p.waitForTimeout(700); await p.click('#zuruebung'); await vor(0.6); soll(!(await lage()).maul, 'Maulwurf in der Übung'); await vor(2.4);
  // Stopp 1
  await steht(TEXT.zurueck.frage, 'Stopp 1'); await passt('Stopp 1'); await imBild('Stopp 1'); await bild('stopp1');
  const feld = async g => { const q = await p.evaluate(g => radlHindernisse.mitteFeld(g), g); await p.mouse.click(q.x, q.y); }; await feld(0); await steht(TEXT.zurueck.vorn, 'nach vorn'); await feld(150); await steht(TEXT.zurueck.rechts, 'rechts'); await feld(-150); await vor(0.7); soll(Math.abs((await steht(TEXT.zurueck.gut, 'links', true)).h.blick + 122) < 1, 'Fuchs schaut nicht zurück'); await bild('stopp1-gut'); await weiter('Stopp 1');
  // Stopp 2 und 4: jedes Auto erst falsch, dann richtig beantworten
  const blicke = async (T, soviele, wo) => {
    let kamen = 0; for (let i = 0; i < 8; i++) {
      await vor(4.6); await steht(T.schauen && (i || wo === 'Stopp 4') ? T.schauen : T.frage, wo); await passt(wo); await imBild(wo); const l = await lage(), auto = l.auto; await bild(`${wo}-${auto ? 'auto' : 'frei'}`);
      const f = await p.evaluate(() => { const f = radlHindernisse.s.fenster, r = document.querySelector('.fenster i').getBoundingClientRect(); return f && f.x > r.x && f.y > r.y && f.x + f.b < r.right && Math.abs(f.y + f.h - r.bottom) < 3; }); soll(f, wo + ': Fenster nach hinten sitzt falsch');
      if (!auto) { await klick('nein'); await steht(T.leer, wo + ' frei und Nein'); await klick('ja'); await steht(T.frei, wo + ' frei und Ja', true); await vor(0.2); await bild(wo + '-frei-gut'); break; }
      soll(Math.abs(auto[0] - l.h.x + 15) < 1.5, `${wo}: Auto steht beim Fragen ${l.h.x - auto[0]} m hinter dem Fuchs`); kamen++; const richtig = kamen % 2 === 0; await klick(richtig ? 'nein' : 'ja'); await steht(richtig ? T.warten : T.auto, wo + ' Auto', richtig); await vor(2.6); await bild(wo + '-vorbei');
      const { auto: eng } = await messen(5.6, wo); soll(eng >= 1.5, `${wo}: Auto fährt mit ${eng.toFixed(2)} m Abstand vorbei`); soll(!(await lage()).auto, 'Auto ist noch da'); await passt(wo + ' gewartet'); await weiter(wo + ' Auto');
    } soll(kamen === soviele, `${wo}: ${kamen} Autos statt ${soviele}`); await vor(3); soll((await lage()).h.links === 1, wo + ': kein Handzeichen links'); await bild(wo + '-zeichen'); await weiter(wo);
  };
  await blicke(TEXT.ausweichen, HINTEN, 'Stopp 2');
  // Stopp 3
  await vor(5); let l = await steht(TEXT.gegen.frage, 'Stopp 3'); soll(Math.abs(l.h.x - 2.6) < 0.01 && l.h.fuss === 1 && l.gegen, 'Fuchs wartet nicht vor der Baustelle'); await passt('Stopp 3'); await imBild('Stopp 3'); await bild('stopp3'); await klick('fuchs'); await steht(TEXT.gegen.fuchs, 'Fuchs zuerst'); const g = await messen(5.4, 'Stopp 3'); soll(g.gegen >= 1 && g.gegen < 9, `Gegenverkehr fährt mit ${g.gegen.toFixed(2)} m Abstand vorbei`); soll(!(await lage()).gegen, 'Gegenverkehr ist noch da'); await weiter('Stopp 3');
  // Stopp 4
  await vor(1); await steht(TEXT.nochmal.frage, 'Stopp 4'); await passt('Stopp 4'); await bild('stopp4'); await klick('los'); await steht(TEXT.nochmal.los, 'gleich los'); await klick('gut'); await blicke(TEXT.nochmal, WIEDER, 'Stopp 4');
  // Stopp 5
  await vor(1.6); await steht(TEXT.abstand.frage, 'Stopp 5'); await passt('Stopp 5'); await imBild('Stopp 5'); await bild('stopp5'); for (const n of ['A', 'C']) { await p.click(`.abc[data-wert="${n}"]`); await steht(TEXT.abstand[n], 'Spur ' + n); }
  await p.click('.abc[data-wert="B"]'); await messen(4, 'Stopp 5'); await steht(TEXT.abstand.gut, 'Spur B', true); await passt('Stopp 5 gut'); await imBild('Stopp 5 gut'); await bild('stopp5-gut'); await weiter('Stopp 5');
  // Stopp 6
  await vor(3); await steht(TEXT.zeichen.frage, 'Stopp 6'); await passt('Stopp 6'); await imBild('Stopp 6'); await bild('stopp6'); await klick('links'); await steht(TEXT.zeichen.links, 'linker Arm'); await klick('kein'); await steht(TEXT.zeichen.kein, 'kein Handzeichen'); soll((await lage()).h.rechts === 0, 'Arm hebt sich zu früh'); await klick('gut'); await vor(0.8); l = await steht(TEXT.zeichen.gut, 'rechter Arm', true); soll(l.h.rechts === 1 && l.h.links === 0, 'Handzeichen stimmt nicht'); await bild('stopp6-gut'); await messen(4, 'Stopp 6'); l = await lage(); soll(l.h.z === 2.45 && l.h.rechts === 0, 'Fuchs ordnet sich nicht rechts ein'); await imBild('Stopp 6 gut'); await weiter('Stopp 6');
  // Schlussaufgabe
  await vor(2.2); await steht(TEXT.selbst.frage, 'Schluss'); await passt('Schluss'); await imBild('Schluss'); await bild('selbst'); soll(await p.evaluate(() => radlHindernisse.s.art === 'lieferwagen'), 'Lieferwagen fehlt');
  for (const w of ['links', 'warten', 'vorbei', 'rechts']) await nein(w, HILFE.hinten);
  const schaut = async auto => { await klick('schauen'); await vor(3); await steht(TEXT.selbst.schaut, 'schaut'); soll(!!(await lage()).auto === auto, 'Auto von hinten falsch'); await passt('schaut'); await bild('selbst-schaut'); };
  const warten = async wo => { await klick('warten'); const m = await messen(6.4, wo); soll(Math.min(m.auto, m.gegen) >= 1, wo + ': zu eng'); await steht(TEXT.selbst.gewartet, wo); };
  await schaut(!!FALL[0]); if (FALL[0]) { for (const w of ['links', 'vorbei', 'schauen']) await nein(w, HILFE.auto); await warten('wartet rechts'); await nein('links', HILFE.hinten); await schaut(false); }
  await nein('warten', HILFE.niemand); await nein('vorbei', HILFE.zeigen); await nein('rechts', HILFE.rechts); await klick('links'); await vor(6); l = await steht(TEXT.selbst.links, 'links eingeordnet'); soll(Math.abs(l.h.x - 2.6) < 0.01 && !!l.gegen === !!FALL[1], 'Fuchs wartet nicht am Lieferwagen'); await imBild('eingeordnet'); await passt('eingeordnet'); await bild('selbst-links');
  if (FALL[1]) {
    for (const w of ['links', 'vorbei']) await nein(w, HILFE.gegen); await warten('wartet links'); for (const w of ['links', 'vorbei', 'warten']) await nein(w, HILFE.inzwischen);
    await schaut(!!FALL[2]); if (FALL[2]) { await nein('vorbei', HILFE.auto); await warten('wartet noch einmal'); await schaut(false); } await nein('vorbei', HILFE.zeigen); await klick('links'); await vor(1.4); soll((await steht(TEXT.selbst.arm, 'Arm')).h.links === 1, 'Arm links'); await bild('selbst-arm');
  }
  await nein('rechts', HILFE.rechts); await klick('vorbei'); await messen(6, 'Vorbeifahrt'); await steht(TEXT.selbst.vorbei, 'vorbei'); await bild('selbst-vorbei'); for (const w of ['schauen', 'links', 'warten', 'vorbei']) await nein(w, HILFE.einordnen); await klick('rechts'); await messen(5, 'einordnen'); await steht(TEXT.selbst.gut, 'geschafft', true); await passt('geschafft'); await imBild('geschafft'); await bild('selbst-gut'); await weiter('Schluss');
  // Ende
  await vor(0.1); await steht(TEXT.ende.frage, 'Ende'); soll(await p.evaluate(() => !document.body.classList.contains('selbst') && radlHindernisse.s.art === 'baustelle'), 'Lieferwagen ist noch da'); await passt('Ende'); await vor(5); await bild('ende'); await messen(12, 'Schlussfahrt'); await imBild('Ende'); l = await lage(); soll(l.offen === 0 && l.h.z === 2.45 && l.h.x > 20, 'Schlussfahrt'); soll(await p.isDisabled('#weiter'), 'Pfeil am Ende');
  // Noch einmal, nur mit den Pfeilen, mitten in den Bewegungen
  await klick('1'); const folge = ['zurueck', 'ausweichen', 'gegen', 'nochmal', 'abstand', 'zeichen', 'selbst']; await vor(0.3);
  for (let runde = 0; runde < 2; runde++) { for (const n of folge) { const l = await lage(); soll(l.titel === TEXT[n].frage[0], `Blättern: ${n} erwartet, dort steht ${l.titel}`); await vor([0.2, 1.7][runde]); await p.click('#weiter'); await vor(0.15); await p.click('#zurueckblaettern'); await vor([0.4, 3.1][runde]); soll((await lage()).titel === TEXT[n].frage[0], 'zurück zu ' + n); await p.click('#weiter'); await vor(0.1); } soll((await lage()).titel === 'Ende der Übung', 'nach dem Blättern: ' + (await lage()).titel); if (!runde) { await klick('1'); await vor(0.3); } }
  soll(await p.evaluate(() => !document.querySelector('.fenster,.abc,.mass') && !radlHindernisse.s.fenster && !document.body.classList.contains('selbst')), 'nach dem Blättern liegt noch etwas auf dem Bild');
  // Stadtplan
  await Promise.all([p.waitForURL('**/stadtplan.html#station-3'), p.click('#zumplan')]); await p.waitForFunction('window.radlfuchs'); await p.waitForTimeout(400); soll(await p.isVisible('#los') && (await p.textContent('#los')) === 'Ansehen', 'Stadtplan: Knopf Ansehen'); if (ordner) await p.screenshot({ path: `${ordner}/99-stadtplan.jpg`, type: 'jpeg', quality: 82 });
  await Promise.all([p.waitForURL('**/hindernisse.html'), p.click('#los')]); await p.waitForFunction('window.radlHindernisse'); hier = false; await b.close(); console.log(fehler.length ? fehler.length + ' Fehler' : `Alles in Ordnung (${W} x ${H}, ${HINTEN} und ${WIEDER} Autos, Schluss ${FALL.join('')})`); process.exitCode = fehler.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
