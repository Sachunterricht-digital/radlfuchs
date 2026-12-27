/* Spielt app/rechts-vor-links.html im Browser durch (Playwright nötig).
   Aufruf: node werkzeuge/vorfahrt-pruefen.cjs [Ordner für Bilder oder -] [Breite] [Höhe]
   Die Uhr der Seite wird von Hand weitergestellt. Jede Frage wird zuerst falsch beantwortet.
   Geprüft: Reihenfolge jeder Kreuzung, hier unabhängig nach der Regel nachgerechnet. Straßen, aus denen jemand kommt oder in die jemand fährt, gibt es. Niemand fährt einem anderen zu nah oder verlässt seine Straßenseite.
   Texte passen zum Bild, die gelbe Straße liegt rechts vom angetippten Fahrzeug, Zahlen, Zuordnen durch Ziehen und Antippen, Pfeile mitten in jeder Bewegung, „Noch einmal“, Arbeitsblatt, Weg zum Stadtplan, nichts läuft aus dem Bild oder liegt übereinander */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const ordner = process.argv[2] === '-' ? '' : process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, fehler = [];
const soll = (gut, was) => { if (!gut) { fehler.push(was); console.error('FEHLER: ' + was); } };

// ---------- Die Regel, unabhängig von der App: Himmelsrichtung, aus der jemand kommt. Rechts davon ist die nächste gegen den Uhrzeigersinn
const HER = { s: [0, 1], o: [1, 0], n: [0, -1], w: [-1, 0] }, arm = ([x, z]) => Object.keys(HER).find(k => HER[k][0] === x && HER[k][1] === z);
const rechts = a => { const [x, z] = HER[a], vor = [-x, -z]; return arm([-vor[1] + 0, vor[0] + 0].map(v => v || 0)); }; // Fahrtrichtung vor = (x, z), z zeigt nach Süden: rechts davon ist (-z, x)
const nach = (a, ziel) => { const [x, z] = HER[a]; return ziel === 'gerade' ? arm([-x, -z].map(v => v || 0)) : arm(HER[rechts(a)].map(v => -v || 0)); };
function rechne(wer) { const da = wer.slice(), folge = []; while (da.length) { const frei = da.filter(([, a]) => !da.some(([, b]) => b === rechts(a))); if (!frei.length) return [...folge, null]; if (frei.length > 1) return [...folge, 'mehrere']; folge.push(frei[0][0]); da.splice(da.indexOf(frei[0]), 1); } return folge; }
soll(rechts('s') === 'o' && rechts('o') === 'n' && rechts('n') === 'w' && rechts('w') === 's', 'Regel in der Prüfung stimmt nicht');

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: W, height: H } }); p.setDefaultTimeout(6000);
  let bilder = 0; p.on('pageerror', e => !/^Transition was/.test(e.message) && soll(false, e.message)); p.on('console', m => m.type() === 'error' && soll(false, m.text()));
  const auf = async name => { await p.goto('file://' + path.resolve(__dirname, '../app/' + name)); }; await p.addInitScript(() => { window.radlFilm = true; });
  const seite = async () => { await auf('rechts-vor-links.html'); await p.waitForFunction('window.radlVorfahrt', null, { timeout: 20000 }); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => { radlVorfahrt.vorgabe = { orte: [0, 1, 2, 3, 4, 5] }; }); }; await seite();
  if (ordner) fs.mkdirSync(ordner, { recursive: true });
  const bild = async name => { if (!ordner) return; await p.evaluate(() => radlVorfahrt.zeichnen()); await p.screenshot({ path: `${ordner}/${String(++bilder).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 82 }); };
  const vor = sek => p.evaluate(async s => { for (let i = 0; i < s * 20; i++) { radlVorfahrt.schritt(1 / 20); for (let k = 0; k < 10; k++) await 0; } }, sek);
  const lage = () => p.evaluate(() => { const L = radlVorfahrt, s = L.s, f = document.getElementById('frage'), g = s.zusatz.find(o => o.material && o.material.color && o.material.color.getHexString() === 'ffd21a'), sch = document.querySelector('.schildchen'); const wer = { fuchs: { ...s.standort('fuchs'), dreh: s.haltung.dreh } }; for (const [n, a] of Object.entries({ rot: 'hinten', blau: 'vorn', gelb: 'quer', lieferwagen: 'lieferwagen' })) if (s.autos[a].g.visible) wer[n] = { ...s.standort(n), dreh: s.autos[a].g.rotation.y * 180 / Math.PI };
    return { titel: document.getElementById('titel').textContent, text: document.getElementById('text').textContent, gruen: f.classList.contains('richtig'), bereit: document.getElementById('weiter').classList.contains('bereit'), h: { ...s.haltung }, wer, gelb: g && { x: g.position.x, z: g.position.z }, schild: sch && sch.textContent, raenge: document.querySelectorAll('.rang').length, offen: L.anzahl, ort: s.wo, ohne: s.ohne }; });
  const steht = async (paar, wo, gruen) => { const l = await lage(); soll(l.titel === paar[0] && l.text === paar[1] && l.gruen === !!gruen, `${wo}: dort steht „${l.titel} ${l.text}“`); return l; };
  const TEXT = await p.evaluate(() => radlVorfahrt.TEXT), FAELLE = await p.evaluate(() => radlVorfahrt.FAELLE), ORTE = await p.evaluate(() => radlVorfahrt.ORTE), NAME = await p.evaluate(() => radlVorfahrt.NAME);
  let platz = ''; const zurueckDa = async wo => { // Weg zurück: beschriftet, frei erreichbar, in jedem Zustand an derselben Stelle
    const q = await p.evaluate(() => { const e = document.getElementById('zumplan'), r = e.getBoundingClientRect(), frei = [[.5, .5], [.08, .5], [.92, .5], [.5, .1], [.5, .9]].every(([x, y]) => document.elementFromPoint(r.x + r.width * x, r.y + r.height * y)?.closest('#zumplan')); return { ort: [r.x, r.y, r.width, r.height].map(Math.round).join(), gut: frei && r.height >= 48 && r.width >= 140 && /Stadtplan/.test(e.innerText) }; });
    soll(q.gut, wo + ': Knopf zum Stadtplan ist nicht frei'); soll(!platz || platz === q.ort, `${wo}: Knopf zum Stadtplan springt von ${platz} nach ${q.ort}`); platz = q.ort; };
  const passt = async wo => { for (const k of await p.evaluate(() => [...document.querySelectorAll('.antworten .knopf')].filter(k => k.scrollWidth > k.clientWidth + 1).map(k => k.textContent))) soll(false, wo + ': Text zu breit für den Knopf ' + k); await p.evaluate(() => radlVorfahrt.zeichnen()); await p.waitForTimeout(550); await zurueckDa(wo); (await p.evaluate(() => {
    const aus = [], sicht = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', r = e => e.getBoundingClientRect(), trifft = (a, c) => a.left < c.right - 1 && a.right > c.left + 1 && a.top < c.bottom - 1 && a.bottom > c.top + 1, name = e => e.id || e.className || e.textContent.slice(0, 24);
    const alle = [...document.querySelectorAll('.leiste *,.stationsleiste *,.wegweiser button,.zettel,.zettel *,#auflage>*:not(svg):not(.feld),.sammelfeld,.sammelfeld *,.ortskarte,.ortskarte span,.oben>*')].filter(e => sicht(e) && !e.closest('svg'));
    for (const e of alle) { const q = r(e); if (q.left < -1 || q.right > innerWidth + 1 || q.top < -1 || q.bottom > innerHeight + 1) aus.push('aus dem Bild: ' + name(e)); }
    for (const e of alle.filter(e => !e.matches('.zeile,.antworten,.antworten>*'))) if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && getComputedStyle(e).display !== 'inline') aus.push('zu breit: ' + name(e)); for (const f of document.querySelectorAll('.sammelfeld')) if (f.scrollHeight > f.clientHeight + 1) aus.push('zu hoch: ' + f.textContent); const k = document.querySelector('.ortskarte'); if (k) for (const f of document.querySelectorAll('.sammelfeld')) if (trifft(r(k), r(f))) aus.push('Bild liegt über dem Feld');
    const leiste = [...document.querySelectorAll('.leiste,.stationsleiste')].filter(sicht).map(r), oben = [...document.querySelectorAll('.oben>*')].filter(sicht).map(r), drauf = [...document.querySelectorAll('.wegweiser button,.zettel,#auflage>*:not(svg):not(.feld):not(.haken):not(.rang),.sammelfeld,.ortskarte')].filter(sicht);
    for (const e of drauf) for (const l of [...leiste, ...oben]) if (trifft(r(e), l)) aus.push('verdeckt: ' + name(e)); const knoepfe = [...document.querySelectorAll('.antworten>*,.blaettern,.wegweiser button,.sammelfeld')].filter(sicht);
    for (const e of [...knoepfe, ...document.querySelectorAll('.oben>*')]) if (sicht(e) && (r(e).width < 44 || r(e).height < 40)) aus.push(`zu klein: ${name(e)} ${Math.round(r(e).width)} x ${Math.round(r(e).height)}`);
    knoepfe.forEach((a, i) => knoepfe.slice(i + 1).forEach(c => { if (trifft(r(a), r(c)) && !a.closest('.wegweiser')) aus.push(`übereinander: ${name(a)}, ${name(c)}`); })); const t = document.getElementById('frage'); if (sicht(t)) for (const k of document.querySelectorAll('.antworten>*')) if (trifft(r(t), r(k))) aus.push('Text und Antwort übereinander');
    if (document.documentElement.scrollWidth > innerWidth) aus.push('Seite lässt sich seitlich schieben'); return [...new Set(aus)];
  })).forEach(x => soll(false, wo + ': ' + x)); };

  const klick = w => p.click(`#antworten [data-wert="${w}"]`), weiter = async wo => { soll((await lage()).bereit, wo + ': Pfeil weiter wird nicht dunkel'); await p.waitForTimeout(30); await p.click('#weiter'); };
  const tipp = async wer => { const q = await p.evaluate(w => { radlVorfahrt.zeichnen(); const s = radlVorfahrt.s, o = s.standort(w); return s.aufSchirm(o.x, 0.3, o.z); }, wer); soll(q.x > 0 && q.x < W && q.y > 0, wer + ' ist nicht im Bild'); await p.mouse.click(q.x, q.y); };
  // Umrisse als Rechtecke, zwei dürfen sich nie berühren
  const MASS = { fuchs: [0.95, 0.35], rot: [2.1, 1.08], blau: [2.1, 1.08], gelb: [2.1, 1.08], lieferwagen: [2.72, 1.1] };
  const ecken = (n, o, rand = 0) => { const [l, q] = MASS[n], a = o.dreh * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => { const v = i * (l + rand), w = j * (q + rand); return [o.x + v * c + w * s, o.z - v * s + w * c]; }); };
  const beruehren = (A, B) => { for (const P of [A, B]) for (let i = 0; i < 4; i++) { const n = [P[(i + 1) % 4][1] - P[i][1], P[i][0] - P[(i + 1) % 4][0]], m = Q => Q.map(q => q[0] * n[0] + q[1] * n[1]), a = m(A), c = m(B); if (Math.max(...a) <= Math.min(...c) || Math.max(...c) <= Math.min(...a)) return false; } return true; };
  const fahren = async (sek, wo) => { for (let k = 0; k < sek * 5; k++) { await vor(0.2); const { wer } = await lage(), n = Object.keys(wer);
    for (let i = 0; i < n.length; i++) { const e = ecken(n[i], wer[n[i]]); for (const [x, z] of e) if (Math.abs(x) > 6.4 && Math.abs(z) > 3.25 || Math.abs(z) > 6.4 && Math.abs(x) > 3.25) soll(false, `${wo}: ${n[i]} kommt von der Straße ab (${x.toFixed(1)}, ${z.toFixed(1)})`); const o = wer[n[i]], g = Math.round((o.dreh % 360 + 360) % 360 / 90) % 4, quer = [o.z, o.x, -o.z, -o.x][g]; if (Math.max(Math.abs(o.x), Math.abs(o.z)) > 6.5) soll(quer > 0.9, `${wo}: ${n[i]} fährt nicht rechts`);
      for (let j = i + 1; j < n.length; j++) soll(!beruehren(ecken(n[i], wer[n[i]], 0.25), ecken(n[j], wer[n[j]], 0.25)), `${wo}: ${n[i]} und ${n[j]} kommen sich zu nah`); } } };

  // Arbeitsblatt: Brett und Knopf zeigen denselben Zettel. Solange das Blatt noch nicht öffentlich liegt, als Muster ohne Link
  const blatt = async (knopf, wo) => {
    await p.click(knopf); await p.waitForTimeout(350); await bild(wo + '-blatt'); const q = await p.evaluate(() => { const r = e => e.getBoundingClientRect(), z = r(document.getElementById('blatt')), c = r(document.querySelector('.qr svg')), a = document.getElementById('blattauf'), st = RadlStationen.find(s => s.nr === 4); return { drin: z.left >= 0 && z.top >= 0 && z.right <= innerWidth && z.bottom <= innerHeight, code: Math.min(c.width, c.height), link: a ? a.href : '', da: RadlBlatt.da(st), soll: RadlBlatt.url(st.blatt) }; });
    soll(q.drin, wo + ': Zettel zum Arbeitsblatt läuft aus dem Bild'); soll(q.code >= 190, `${wo}: QR-Code ist nur ${q.code} Pixel groß`); soll(q.link === (q.da ? q.soll : ''), wo + ': Link zum Arbeitsblatt'); await p.click('#blattzu'); soll(await p.isHidden('#blatt'), wo + ': Arbeitsblatt geht nicht zu'); await p.waitForTimeout(450);
  };

  // ---------- Aufstellungen nachrechnen
  for (const [n, f] of Object.entries(FAELLE)) {
    const r = rechne(f.wer), arme = 'sonw'.split('').filter(a => a !== (f.platz === 'einmuendung' ? f.ohne : '')); for (const [w, a, z] of f.wer) { soll(arme.includes(a), `${n}: ${w} kommt aus einer Straße, die es nicht gibt`); soll(arme.includes(nach(a, z)), `${n}: ${w} fährt in eine Straße, die es nicht gibt`); if (w === 'fuchs') soll(z === 'gerade', n + ': Fuchs biegt ab'); }
    if (n === 'knobel') { soll(r[0] === null, 'Knobelaufgabe: jemand hätte freie Fahrt'); soll(JSON.stringify(rechne(f.wer.filter(w => w[0] !== f.folge[0]))) === JSON.stringify(f.folge.slice(1)), 'Knobelaufgabe: Reihenfolge nach der Einigung'); } else soll(JSON.stringify(r) === JSON.stringify(f.folge), `${n}: richtig wäre ${r}`);
  }

  // ---------- Station
  await passt('Station'); await bild('station'); soll((await lage()).offen === 0, 'Bild steht nicht'); await p.click('#zummerksatz'); await passt('Merksatz'); await bild('merksatz'); await p.click('#merksatzzu'); await p.waitForTimeout(500); await blatt('#zumblatt', 'Station');
  soll(await p.evaluate(() => { const L = radlVorfahrt, s = L.s, w = [...document.querySelectorAll('.wegweiser button')].map(e => e.getBoundingClientRect()), o = s.standort('fuchs'), q = s.aufSchirm(o.x, 1, o.z); return q.x > L.sicht.links && q.x < innerWidth && q.y < innerHeight - L.sicht.unten && !w.some(r => q.x > r.left && q.x < r.right && q.y > r.top && q.y < r.bottom); }), 'Fuchs ist am Anfang verdeckt');
  // Animation: läuft in gut zehn Sekunden durch, die gelbe Straße liegt rechts vom Fuchs, von hinten und von oben
  await p.click('#zuruebung'); let gelbVonHinten = false, gelbVonOben = false; for (let i = 0; i < 24; i++) { await fahren(0.6, 'Animation'); const l = await lage(); if (i % 3 === 0) { await zurueckDa('Animation'); await bild('animation'); } if (l.gelb && l.schild) { soll(l.schild === 'rechts vom Fuchs' && l.gelb.x > 8 && Math.abs(l.gelb.z) < 0.5, 'Animation: gelbe Straße liegt falsch'); const el = await p.evaluate(() => radlVorfahrt.sicht.k.el); if (el < 30) gelbVonHinten = true; if (el > 55) gelbVonOben = true; } if (!(await p.evaluate(() => document.body.classList.contains('steigt')))) break; }
  soll(gelbVonHinten && gelbVonOben, 'Animation: gelbe Straße fehlt von hinten oder von oben'); await vor(0.2);
  soll(!(await p.evaluate(() => document.body.classList.contains('steigt'))), 'Animation endet nicht');

  // Rückflug: Die gelbe Straße bleibt liegen, bis das Bild wieder von oben zu sehen ist
  const vonOben = async (gelbArm, wo) => { await vor(3); const l = await lage(), [gx, gz] = HER[gelbArm]; soll(await p.evaluate(() => radlVorfahrt.sicht.k.el) === 60, wo + ': noch nicht von oben'); soll(l.gelb && l.gelb.x * gx + l.gelb.z * gz > 8 && l.schild, wo + ': gelbe Straße fehlt von oben'); await passt(wo); };
  const mitschauen = async (n, wo) => { // hinter den Fuchs und zurück
    const a = FAELLE[n].wer[0][1]; await vor(3.7); const l = await lage(), [gx, gz] = HER[rechts(a)]; soll(l.gelb && l.gelb.x * gx + l.gelb.z * gz > 8 && l.schild === 'rechts vom Fuchs', wo + ': gelbe Straße liegt nicht rechts vom Fuchs'); soll(l.h.blick > 45, wo + ': Fuchs schaut nicht nach rechts');
    soll(await p.evaluate(([x, z]) => { radlVorfahrt.zeichnen(); const s = radlVorfahrt.s, o = s.standort('fuchs'), A = s.aufSchirm(o.x, 0.8, o.z), B = s.aufSchirm(9 * x, 0, 9 * z); return B.x > A.x && radlVorfahrt.sicht.k.el < 45; }, [gx, gz]), wo + ': Kamera ist nicht hinter dem Fuchs'); await passt(wo); await bild(wo); await vor(1.2); await vonOben(rechts(a), wo + ', Rückflug'); await bild(wo + '-oben'); await vor(1.4);
  };

  // ---------- Kreuzungen
  const falsch = async (wer, da, wo, zurueckZu) => {
    const [, a] = da.find(w => w[0] === wer), r = da.find(w => w[1] === rechts(a)); soll(r, `${wo}: ${wer} hätte freie Fahrt`); if (wo.startsWith('Knobel')) await klick(wer); else await tipp(wer); await vor(2.8);
    const l = await steht(['Schau noch einmal genau hin.', `Rechts ${NAME[wer][1]} kommt ${NAME[r[0]][2]}. Deshalb wartet ${NAME[wer][2]}.`], `${wo}, ${wer} falsch`); const [gx, gz] = HER[rechts(a)]; soll(l.gelb && l.gelb.x * gx + l.gelb.z * gz > 8, `${wo}: gelbe Straße liegt nicht rechts von ${wer}`); soll(l.schild === 'rechts ' + NAME[wer][1], wo + ': Beschriftung');
    const o = await p.evaluate(([w, r]) => { radlVorfahrt.zeichnen(); const s = radlVorfahrt.s, a = s.standort(w), b = s.standort(r), A = s.aufSchirm(a.x, 0.8, a.z), B = s.aufSchirm(b.x, 0.8, b.z), u = innerHeight - radlVorfahrt.sicht.unten; return { rechts: B.x > A.x, da: [A, B].every(q => q.x > 0 && q.x < innerWidth && q.y > 0 && q.y < u) }; }, [wer, r[0]]); soll(o.rechts, `${wo}: Auf dem Bild von hinten ist ${r[0]} nicht rechts von ${wer}`); soll(o.da, `${wo}: ${wer} oder ${r[0]} ist von hinten nicht zu sehen`);
    await passt(`${wo}, hinter ${wer}`); await bild(`${wo}-hinter-${wer}`); await klick('zurueck'); await vonOben(rechts(a), wo + ', Rückflug'); await vor(1.4); await steht(zurueckZu, wo + ' nach dem Zurück');
  };
  const kreuzung = async n => {
    const f = FAELLE[n], T = TEXT[n], da = f.wer.slice(); await vor(0.7); if (T.sicht) { await steht(T.sicht, n + ', Flug'); await vor(0.9); await mitschauen(n, n + '-flug'); } const l = await steht(T.frage, n); soll(l.ort === f.platz && (f.platz === 'kreuzung' || l.ohne === f.ohne), n + ': falscher Ort'); soll(Object.keys(l.wer).sort().join() === f.wer.map(w => w[0]).sort().join(), n + ': falsche Fahrzeuge');
    for (const [w, a] of f.wer) { const o = l.wer[w]; soll(o.x * HER[a][0] + o.z * HER[a][1] > 6.5, `${n}: ${w} steht in der falschen Straße`); } await passt(n); await bild(n);
    soll(await p.evaluate(w => { radlVorfahrt.zeichnen(); const s = radlVorfahrt.s, u = innerHeight - radlVorfahrt.sicht.unten; return w.every(n => { const o = s.standort(n), l = n === 'fuchs' ? 0.9 : n === 'lieferwagen' ? 2.7 : 2.1, quer = Math.abs(o.x) > Math.abs(o.z); return [-l, l].every(d => { const q = s.aufSchirm(o.x + (quer ? d : 0), 0.3, o.z + (quer ? 0 : d)); return q.x > 0 && q.x < innerWidth && q.y > 0 && q.y < u; }); }); }, f.wer.map(w => w[0])), n + ': ein Fahrzeug ist nicht im Bild');
    await klick('sicht'); await mitschauen(n, n + '-knopf'); await steht(T.frage, n + ' nach dem Mitschauen');
    for (let i = 0; i < f.folge.length - 1; i++) {
      for (const [w] of da.filter(w => w[0] !== f.folge[i])) await falsch(w, da, n, i ? T.dann : T.frage); await tipp(f.folge[i]); await vor(0.1); const letzter = i === f.folge.length - 2; await steht(letzter ? T.gut : T.dann, `${n}, ${f.folge[i]}`, letzter); da.splice(da.findIndex(w => w[0] === f.folge[i]), 1); await fahren(1.4, n); await bild(`${n}-${f.folge[i]}`); await fahren(1.6, n);
    }
    await fahren(8, n); const e = await lage(); soll(e.raenge === f.folge.length - (n === 'k1'), n + ': Zahlen fehlen'); if (n !== 'k1') soll(Object.keys(e.wer).join() === 'fuchs', n + ': Ein Fahrzeug ist noch da'); await bild(n + '-ende'); await weiter(n);
  };
  await kreuzung('k1');
  // Weiterfahren
  await vor(1.8); await steht(TEXT.weiter.frage, 'weiter'); await passt('weiter'); await bild('weiter'); await klick('los'); await steht(TEXT.weiter.los, 'zu früh losfahren'); const x0 = (await lage()).h.z; await vor(1); soll((await lage()).h.z === x0, 'Fuchs fährt nach falscher Antwort los'); await klick('gut'); await steht(TEXT.weiter.gut, 'noch einmal schauen', true);
  let links = 0, rechtsBlick = 0, wartet = true; for (let i = 0; i < 60; i++) { await fahren(0.2, 'weiter'); const l = await lage(); links = Math.min(links, l.h.blick); rechtsBlick = Math.max(rechtsBlick, l.h.blick); if (l.wer.blau && l.wer.blau.x > -6 && l.h.z < x0 - 0.2) wartet = false; if (i === 16) { await steht(TEXT.weiter.auto, 'blaues Auto'); await bild('weiter-auto'); } } soll(links < -45 && rechtsBlick > 45, 'Fuchs schaut nicht in beide Richtungen'); soll(wartet, 'Fuchs wartet nicht auf das blaue Auto'); await fahren(4, 'weiter'); await steht(TEXT.weiter.frei, 'frei'); soll((await lage()).h.z < -8, 'Fuchs fährt nicht weiter'); await weiter('weiter');
  for (const n of ['k2', 'k3', 'k4', 'k5', 'k6']) await kreuzung(n);

  // ---------- Knobelaufgabe
  await vor(0.7); await steht(TEXT.knobel.frage, 'Knobelaufgabe'); await passt('Knobelaufgabe'); await bild('knobel'); for (const w of ['fuchs', 'rot']) await falsch(w, FAELLE.knobel.wer, 'Knobelaufgabe', TEXT.knobel.frage); await klick('niemand'); await steht(TEXT.knobel.gut, 'Niemand', true); await vor(0.6); await weiter('Knobelaufgabe'); await vor(0.2); await steht(TEXT.knobel.einig, 'Einigung'); await fahren(1.4, 'Knobelaufgabe'); await bild('knobel-fahrt'); await fahren(17, 'Knobelaufgabe'); await steht(TEXT.knobel.fertig, 'Knobelaufgabe Ende'); await bild('knobel-ende');
  // Pfeil zurück beginnt dieselbe Aufgabe neu, noch einmal zurück die davor, dann wieder vor
  await p.click('#zurueckblaettern'); await vor(0.7); await steht(TEXT.knobel.frage, 'Pfeil zurück'); await p.click('#zurueckblaettern'); await vor(0.7); await steht(TEXT.k6.frage, 'Pfeil zurück zur Kreuzung 6'); await p.waitForTimeout(30); await vor(0.6); await p.click('#weiter'); await vor(0.8); await steht(TEXT.knobel.frage, 'Pfeil weiter'); await vor(0.6); await p.click('#weiter');

  // ---------- Orte zuordnen, abwechselnd durch Ziehen und Antippen
  await p.waitForSelector('.ortskarte', { timeout: 20000 }); const mitte = async w => { const r = await p.locator(w).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const ziehe = async wert => { const [x, y] = await mitte('.ortskarte'), [a, c] = await mitte(`.sammelfeld[data-wert=${wert}]`); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move((x + a) / 2, (y + c) / 2, { steps: 4 }); await p.mouse.move(a, c, { steps: 4 }); if (ordner) await bild('ziehen'); await p.mouse.up(); };
  for (const [i, o] of ORTE.entries()) {
    await vor(0.1); await steht(TEXT.orte.frage, 'Ort ' + o.art); soll((await p.textContent('.ortskarte span')) === o.text, 'Ort: falsches Bild'); await p.waitForTimeout(350); await passt('Ort ' + o.art); await bild('ort-' + o.art); const anders = o.gilt === 'ja' ? 'nein' : 'ja', tu = i % 2 ? w => p.click(`.sammelfeld[data-wert=${w}]`) : ziehe;
    await tu(anders); await steht(['Schau noch einmal genau hin.', o.hilfe], `Ort ${o.art} falsch`); await p.waitForTimeout(480); soll((await p.locator('.klein').count()) === i, 'falsches Bild wurde abgelegt'); soll((await p.evaluate(() => document.querySelector('.ortskarte').style.transform)) === '', 'Bild kehrt nicht zurück'); await tu(o.gilt); await steht([ 'Genau.', o.gut], `Ort ${o.art} richtig`, true); soll((await p.locator(`.sammelfeld[data-wert=${o.gilt}] .klein`).count()) === ORTE.slice(0, i + 1).filter(q => q.gilt === o.gilt).length, 'Bild liegt nicht im Feld'); await p.waitForTimeout(950); await passt(`Ort ${o.art} gelöst`); if (i > 3) await bild('ort-geloest'); await weiter('Ort');
  }
  // ---------- Schluss
  await vor(1); await p.waitForTimeout(100); const T = TEXT.ende.frage; await steht(await p.evaluate(() => document.getElementById('titel').textContent) === T[0] ? T : ['Ende der Übung', T[1]], 'Ende'); soll(await p.isHidden('#zuordnen'), 'Orte liegen noch über dem Ende'); await passt('Ende'); await fahren(16, 'letzte Fahrt'); await bild('ende'); soll((await lage()).h.z < -8, 'letzte Fahrt endet vor der Kreuzung'); await blatt('[data-wert=blatt]', 'Ende'); await klick(1); await vor(0.6); await steht(TEXT.k1.frage, 'Noch einmal');

  // ---------- Pfeil weiter mitten in jeder Bewegung: Es kommt immer bis ans Ende, nichts bleibt hängen
  await seite(); await p.click('#zuruebung'); await vor(0.8); await p.mouse.click(W / 2, H * 0.4); await vor(1); await steht(TEXT.k1.frage, 'Animation übersprungen'); for (let i = 0; i < 160 && await p.isEnabled('#weiter'); i++) { await vor(0.55); await p.waitForTimeout(20); await p.click('#weiter'); } await vor(0.6); soll((await p.textContent('#titel')) === 'Ende der Übung', 'mit dem Pfeil bis zum Ende: ' + await p.textContent('#titel'));
  for (let i = 0; i < 40 && await p.isEnabled('#zurueckblaettern'); i++) { await p.click('#zurueckblaettern'); await vor(0.3); } await steht(TEXT.k1.frage, 'mit dem Pfeil zurück an den Anfang'); soll(await p.isHidden('#zuordnen') && !(await p.locator('.blende').count()), 'Reste nach dem Zurückblättern');
  // Stadtplan führt hierher und zurück
  soll(await p.evaluate(() => RadlStationen.find(s => s.nr === 4).seite === 'rechts-vor-links.html'), 'Station ist im Stadtplan nicht angeschlossen'); await p.click('#zumplan'); await p.waitForURL(/stadtplan\.html#station-4/);
  // Bewegung reduzieren: Bild steht, die Frage kommt trotzdem
  await p.emulateMedia({ reducedMotion: 'reduce' }); await seite(); await p.click('#zuruebung'); await vor(7); await steht(TEXT.k1.frage, 'Bewegung reduzieren'); await tipp('rot'); await vor(3); await steht(TEXT.k1.gut, 'Bewegung reduzieren', true);
  await b.close(); console.log(fehler.length ? `${W} x ${H}: ${fehler.length} Fehler` : `${W} x ${H}: alles in Ordnung`); process.exit(fehler.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
