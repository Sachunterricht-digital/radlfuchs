/* Spielt app/uebungsfahrt.html im Browser durch (Playwright nötig). Die Verkehrslagen selbst rechnet uebungsfahrt-rechnen.cjs nach.
   Aufruf: node werkzeuge/uebungsfahrt-pruefen.cjs [Ordner für Bilder oder -] [Breite] [Höhe] [Abschnitt: durch, pfeile oder ruhig, sonst alle]
   Die Uhr der Seite wird von Hand weitergestellt. Jede Frage wird zuerst mit allen falschen Knöpfen beantwortet.
   Geprüft: Der Fuchs hält an jeder Stelle, wer in der Frage vorkommt, ist frei zu sehen und trägt als Einziger diese Helmfarbe. Während der Fahrt taucht kein Rad im Bild auf oder verschwindet, und die Karte ruckt nicht.
   Falsche Antworten geben einen Hinweis und führen nie weiter. Doppeltipp, Pfeile zurück und vor, Liste der Stationen am Ende, Weg zum Stadtplan, weniger Bewegung, nichts läuft aus dem Bild */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const ordner = process.argv[2] === '-' ? '' : process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, NUR = process.argv[5] || '', fehler = [];
const soll = (gut, was) => { if (!gut && !fehler.includes(was)) { fehler.push(was); console.error('FEHLER: ' + was); } }, dran = n => !NUR || NUR === n;
const WER = { links: 'rot', gegen: 'blau', kreis: 'gelb', schild: 'lila', rechts: 'gelb', hindernis: 'gruen' }, WO = { schild: [166, 119], radweg: [30, 104] }, WERTE = ['schauen', 'links', 'rechts', 'anhalten', 'weiter'];

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let p, bilder = 0;
  const seite = async mehr => {
    if (p) await p.close(); p = await b.newPage({ viewport: { width: W, height: H }, ...mehr }); p.setDefaultTimeout(8000); p.on('pageerror', e => soll(false, e.message)); p.on('console', m => m.type() === 'error' && soll(false, m.text())); await p.addInitScript(() => { window.radlFilm = true; });
    await p.goto('file://' + path.resolve(__dirname, '../app/uebungsfahrt.html')); await p.waitForFunction('window.radlUebungsfahrt && radlUebungsfahrt.da', null, { timeout: 40000 }); await p.evaluate(() => document.fonts.ready);
  };
  if (ordner) fs.mkdirSync(ordner, { recursive: true });
  const bild = async name => { if (!ordner) return; await p.evaluate(() => radlUebungsfahrt.U.zeichnen()); await p.waitForTimeout(400); await p.screenshot({ path: `${ordner}/${W}-${NUR || 'alle'}-${String(++bilder).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 84 }); };
  const vor = sek => p.evaluate(async s => { for (let i = 0; i < s * 20; i++) { radlUebungsfahrt.U.schritt(1 / 20); for (let k = 0; k < 12; k++) await 0; } }, sek);
  const lage = () => p.evaluate(() => { const f = document.getElementById('frage'), t = i => document.getElementById(i).textContent; return { stopp: t('stopp'), titel: t('titel'), text: t('text'), gruen: f.classList.contains('richtig'), bereit: document.getElementById('weiter').classList.contains('bereit'), steht: radlUebungsfahrt.steht }; });
  // Weiterfahren bis zur nächsten Stelle. Bild für Bild wird nachgesehen, ob Räder auftauchen oder verschwinden
  const fahren = nr => p.evaluate(async nr => {
    const R = radlUebungsfahrt, aus = []; let alt = new Map(), kam = null, n = 0; const leiste = document.getElementById('leiste');
    for (; n < 60 * 45; n++) {
      R.U.schritt(1 / 30); for (let k = 0; k < 12; k++) await 0; if (document.getElementById('stopp').textContent.startsWith(`Stopp ${nr} `) || document.getElementById('titel').textContent === 'Geschafft') break;
      const S = R.k.sicht, da = new Map(), hoch = innerHeight - leiste.offsetHeight, im = q => q.x > 4 && q.x < innerWidth - 4 && q.y > 4 && q.y < hoch - 4; if (R.k.f !== R.f) break;
      for (const r of R.f.raeder) da.set(r, R.k.aufSchirm(r.u.ort.x, r.u.ort.y)); const fu = R.k.aufSchirm(R.f.fuchs.u.ort.x, R.f.fuchs.u.ort.y); if (!im(fu)) aus.push('Fuchs fährt aus dem Bild');
      if (n) { for (const [r, q] of da) if (!alt.has(r) && im(q)) aus.push(`Rad ${r.helm} taucht im Bild auf`); for (const [r, q] of alt) if (!da.has(r) && im(q)) aus.push(`Rad ${r.helm} verschwindet im Bild`); if (kam && (Math.hypot(S.x - kam.x, S.y - kam.y) > 9 || Math.abs(S.dreh - kam.dreh) > 15)) aus.push(`Karte springt ${Math.hypot(S.x - kam.x, S.y - kam.y).toFixed(1)}`); }
      alt = da; kam = { ...S };
    } return { aus: [...new Set(aus)], sek: n / 30 };
  }, nr);
  const sichtbar = async n => (await p.evaluate(({ n, WER, WO }) => {
    radlUebungsfahrt.U.zeichnen(); const { k, f } = radlUebungsfahrt, aus = [], unten = document.getElementById('leiste').getBoundingClientRect().top, frei = (name, x, y) => { const s = k.aufSchirm(x, y); if (s.x < 14 || s.x > innerWidth - 14 || s.y < 14 || s.y > unten - 14) aus.push(name + ' ist nicht im Bild'); for (const e of document.querySelectorAll('.oben>*,#auflage>*')) { const b = e.getBoundingClientRect(); if (s.x > b.left - 6 && s.x < b.right + 6 && s.y > b.top - 6 && s.y < b.bottom + 6) aus.push(`${name} liegt unter ${e.id || e.textContent}`); } };
    frei('Fuchs', f.fuchs.u.ort.x, f.fuchs.u.ort.y); if (WER[n]) { const l = f.raeder.filter(r => r.helm === WER[n]).filter(r => { const s = k.aufSchirm(r.u.ort.x, r.u.ort.y); return s.x > -20 && s.x < innerWidth + 20 && s.y > -20 && s.y < unten + 20; }); if (l.length !== 1) aus.push(`${l.length} Räder mit Helm ${WER[n]}`); for (const r of l) frei('Helm ' + r.helm, r.u.ort.x, r.u.ort.y); }
    if (n === 'zebra') frei('Kind', f.frau.x, f.frau.y); if (WO[n]) frei('Schild', ...WO[n]); if (n === 'stopp') { const o = f.schildOrt('hO+'); frei('Stoppschild', o.x, o.y); } if (n === 'ampel') { const an = [0, 1, 2, 3].filter(a => f.farbe(a) === 'gelb').map(a => f.ort(a, 47, 46)); if (!an.length) aus.push('keine Ampel ist gelb'); for (const o of an) frei('Ampel', o.x, o.y); }
    return aus;
  }, { n, WER, WO })).forEach(x => soll(false, `${n}: ${x}`));
  let platz = ''; const passt = async wo => {
    await p.evaluate(() => radlUebungsfahrt.U.zeichnen()); await p.waitForTimeout(450); const q = await p.evaluate(() => { const e = document.getElementById('zumplan'), r = e.getBoundingClientRect(); return { ort: [r.x, r.y, r.width, r.height].map(Math.round).join(), gut: !!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('#zumplan') }; }); soll(q.gut, wo + ': Knopf zum Stadtplan ist nicht frei'); soll(!platz || platz === q.ort, wo + ': Knopf zum Stadtplan springt'); platz = q.ort;
    (await p.evaluate(() => {
      const aus = [], sicht = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', r = e => e.getBoundingClientRect(), trifft = (a, c) => a.left < c.right - 1 && a.right > c.left + 1 && a.top < c.bottom - 1 && a.bottom > c.top + 1, name = e => e.id || e.className || e.textContent.slice(0, 24);
      const alle = [...document.querySelectorAll('.leiste *,.stationsleiste *,.wegweiser button,.zettel,.zettel *,#auflage>*,#auflage a,.oben>*')].filter(e => sicht(e) && !e.closest('svg'));
      for (const e of alle) { const q = r(e); if (q.left < -1 || q.right > innerWidth + 1 || q.top < -1 || q.bottom > innerHeight + 1) aus.push('aus dem Bild: ' + name(e)); if (!e.matches('.zeile,.antworten,.antworten>*') && e.scrollWidth > e.clientWidth + 1 && e.clientWidth && getComputedStyle(e).display !== 'inline') aus.push('zu breit: ' + name(e)); }
      const fest = [...document.querySelectorAll('.leiste,.stationsleiste,.oben>*')].filter(sicht).map(r); for (const e of [...document.querySelectorAll('.wegweiser button,.zettel,#auflage>*:not(.haken)')].filter(sicht)) for (const l of fest) if (trifft(r(e), l)) aus.push('verdeckt: ' + name(e));
      const knoepfe = [...document.querySelectorAll('.antworten>*,.blaettern,.wegweiser button,#auflage button,#auflage a')].filter(sicht); for (const e of knoepfe) if (r(e).width < 44 || r(e).height < 43) aus.push(`zu klein: ${name(e)} ${Math.round(r(e).width)} x ${Math.round(r(e).height)}`);
      knoepfe.forEach((a, i) => knoepfe.slice(i + 1).forEach(c => { if (trifft(r(a), r(c)) && !a.closest('.wegweiser')) aus.push(`übereinander: ${name(a)}, ${name(c)}`); })); const t = document.getElementById('frage'); if (sicht(t)) for (const k of document.querySelectorAll('.antworten>*')) if (trifft(r(t), r(k))) aus.push('Text und Antwort übereinander');
      if (document.documentElement.scrollWidth > innerWidth) aus.push('Seite lässt sich seitlich schieben'); return [...new Set(aus)];
    })).forEach(x => soll(false, `${wo}: ${x}`));
  };
  const klick = w => p.evaluate(w => document.querySelector(`#antworten [data-wert="${w}"],#auflage [data-wert="${w}"]`).click(), w), pfeil = id => p.evaluate(id => document.getElementById(id).click(), id);
  const beginnen = async () => { await p.click('#zuruebung'); await vor(4.2); soll((await lage()).titel.startsWith('Das ist die Strecke'), 'nach der Kamerafahrt kommt die Strecke'); };
  await seite(); const { STELLE, namen } = await p.evaluate(() => ({ STELLE: radlUebungsfahrt.STELLE, namen: Object.keys(radlUebungsfahrt.STELLE) }));

  if (dran('durch')) {
    await passt('Startbild'); await bild('start'); await p.click('#zummerksatz'); await passt('Merksatz'); await bild('merksatz'); await p.click('#merksatzzu');
    await p.click('#zuruebung'); await vor(1.7); await bild('flug'); await vor(2.4); await vor(4.2); await passt('Strecke'); await bild('strecke'); await p.click('#antworten button');
    let ganz = 0; for (const [i, n] of namen.entries()) {
      const S = STELLE[n], q = await fahren(i + 1); ganz += q.sek; if (i) q.aus.forEach(x => soll(false, `vor ${n}: ${x}`)); await vor(1.4); const l = await lage(); soll(l.stopp === `Stopp ${i + 1} von ${namen.length}` && l.titel === S.frage[0] && l.text === S.frage[1], `${n}: dort steht „${l.stopp} ${l.titel} ${l.text}“`); soll(l.steht === n, `${n}: der Fuchs steht bei ${l.steht}`);
      await sichtbar(n); await passt(n); await bild(n);
      const falsch = n === 'radweg' ? ['B'] : WERTE.filter(w => w !== S.richtig && w !== S.zuerst && w !== S.darf); if (S.zuerst) falsch.push(S.richtig);
      for (const w of falsch) { await klick(w); await vor(0.1); const h = await lage(); soll(h.text === S.falsch[w] && !h.gruen && h.steht === n, `${n}, ${w}: Hinweis fehlt, dort steht „${h.text}“`); if (S.drehen === w) { await vor(1); await sichtbar(n); await passt(n + ' aus Sicht des Fuchses'); await bild(n + '-gedreht'); } }
      const erst = S.zuerst || S.darf; if (erst) { await klick(erst); await vor(2.6); const h = await lage(); soll(h.text === S.dann[1], `${n}: nach dem ersten Schritt steht dort „${h.text}“`); await klick(erst); await vor(0.1); soll((await lage()).text === S.falsch[erst], `${n}: zweimal ${erst}`); }
      const g = n === 'radweg' ? 'A' : S.richtig; await klick(g); await klick(g).catch(() => {}); await vor(0.05); const r = await lage(); soll(r.text === S.gut && r.gruen, `${n}: nach der richtigen Antwort steht dort „${r.text}“`); if (n === 'start') await vor(0.8); await passt(n + ' gelöst'); await bild(n + '-gut');
      if (n === 'radweg') { await vor(6); soll((await lage()).titel === 'Der Radweg endet.', 'radweg: Text zum Ende des Radwegs fehlt'); await bild('radende'); }
    }
    const q = await fahren(99); ganz += q.sek; q.aus.forEach(x => soll(false, 'vor dem Ende: ' + x)); await vor(2.5); const l = await lage(); soll(l.titel === 'Geschafft', 'Ende: dort steht ' + l.titel); const liste = await p.$$eval('.nachholen a', a => a.map(x => x.textContent + ' ' + x.getAttribute('href'))); soll(liste.length === new Set(namen.map(n => STELLE[n].station)).size, 'Ende: Liste ' + liste.join(', ')); await passt('Ende'); await bild('ende'); console.log(`Fahrzeit ohne Nachdenken ${Math.round(ganz)} s. Liste am Ende: ${liste.join(', ')}`);
    await p.evaluate(() => document.querySelector('#antworten .knopf').click()); await vor(0.5); soll((await lage()).titel.startsWith('Das ist die Strecke'), 'Noch einmal führt nicht an den Anfang');
  }
  if (dran('pfeile')) {
    if (NUR !== 'pfeile') await seite(); await beginnen(); const ort = () => p.evaluate(() => { const { f, k } = radlUebungsfahrt; return [f.fuchs.u, ...f.raeder.map(r => r.u)].map(u => [u.ort.x, u.ort.y].map(Math.round).join()).join(' ') + ` | ${Math.round(k.sicht.x)} ${Math.round(k.sicht.y)} ${k.sicht.dreh}`; }), hin = async nr => { for (let i = 0; i < 6 && !(await lage()).stopp.startsWith(`Stopp ${nr} `); i++) { await vor(0.6); await p.waitForTimeout(20); await pfeil('weiter'); await vor(0.1); } await vor(1.6); soll((await lage()).stopp.startsWith(`Stopp ${nr} `), `Stopp ${nr} ist mit dem Pfeil nicht erreichbar`); };
    const gemerkt = {}; for (let nr = 1; nr <= 13; nr++) { await hin(nr); gemerkt[nr] = await ort(); }
    for (let nr = 12; nr >= 1; nr--) { await pfeil('zurueckblaettern'); await vor(1.6); soll(await ort() === gemerkt[nr], `Pfeil zurück zeigt bei Stopp ${nr} eine andere Situation`); }
    await hin(2); await klick('weiter'); await vor(2.2); await pfeil('zurueckblaettern'); await vor(1.2); soll((await lage()).stopp.startsWith('Stopp 2 ') && await ort() === gemerkt[2], 'Pfeil zurück während der Fahrt zeigt nicht dieselbe Stelle');
    await klick('weiter'); await vor(1.2); await pfeil('weiter'); await pfeil('weiter'); await vor(2.5); soll((await lage()).stopp.startsWith('Stopp 3 '), 'Doppeltipp auf den Pfeil überspringt eine Stelle: ' + (await lage()).stopp); soll(await ort() === gemerkt[3], 'Nach dem Vorspulen steht bei Stopp 3 eine andere Situation');
    await p.setViewportSize({ width: H, height: W }); await p.waitForTimeout(300); await sichtbar('zebra'); await bild('gedreht'); await p.setViewportSize({ width: W, height: H });
  }
  if (dran('ruhig')) {
    await seite({ reducedMotion: 'reduce' }); await p.click('#zuruebung'); await vor(0.5); await vor(1); await p.click('#antworten button'); await vor(2);
    for (const [i, n] of namen.entries()) { const S = STELLE[n], l = await lage(); soll(l.stopp === `Stopp ${i + 1} von ${namen.length}`, `ruhig, ${n}: dort steht ${l.stopp}`); await sichtbar(n); if (S.zuerst) { await klick(S.zuerst); await vor(2); } await klick(n === 'radweg' ? 'A' : S.richtig); await vor(6); const r = await lage(); soll(r.bereit && r.gruen && r.text === S.gut, `ruhig, ${n}: Erklärung bleibt nicht stehen`); if (i === 6) await bild('ruhig'); await p.waitForTimeout(950); await pfeil('weiter'); await vor(1.5); }
    soll((await lage()).titel === 'Geschafft', 'ruhig: Ende fehlt'); soll(!(await p.$('.nachholen')), 'Ohne Fehler steht am Ende trotzdem eine Liste'); await passt('ruhig, Ende'); await bild('ruhig-ende');
  }
  await b.close(); console.log(fehler.length ? `${fehler.length} Fehler` : `Alles in Ordnung (${W} x ${H}${NUR ? ', ' + NUR : ''})`); process.exit(fehler.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
