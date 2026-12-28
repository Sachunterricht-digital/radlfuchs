/* Station 7 Ampel und Polizei. Hier stehen Texte und Ablauf. Motor ist gefuehrt.js, Rahmen station.js, Kreuzung, Ampel und Polizistin ampel-szene.js.
   Kern: Polizei vor Ampel vor Schild vor rechts vor links. Grün heißt „du darfst“, nicht „es ist frei“. Brust oder Rücken der Polizei heißt warten, Seite heißt fahren.
   Teil 1 Ampel: Der Fuchs wartet bei Rot und fährt bei Grün (film1). Danach die vier Ampelbilder als ruhiges Modell, ihre Reihenfolge, dann Paare, die sich in genau einem Punkt unterscheiden:
          Grün mit freier und mit besetzter Kreuzung, Gelb von weit weg und kurz vor der Linie, dasselbe Schild mit leuchtender und mit ausgeschalteter Ampel. Zum Schluss der grüne Pfeil.
   Teil 2 Polizei: Die Polizistin gibt den Weg frei (film2). Danach ihre Zeichen als ruhiges Modell, Brust, Arm hoch, Seite und Rücken, ein Blick von oben, Polizei gegen Ampel, die Rangfolge
          und vier Kreuzungen ohne Führung: Was gilt hier?
   FAELLE  auf = so steht das Bild, kommt = was bis zur Frage passiert, sieht = dasselbe als Text für VoiceOver, wahl = Antworten, gut = richtige Antwort, danach = was nach der Antwort passiert
   Eine falsche Antwort endet nie im Unfall, und niemand verstößt gegen eine Regel.
   Fachlich: StVO § 36 Absatz 1, 2 und 4 (Zeichen der Polizei gehen allen anderen vor), § 37 Absatz 1 und 2 (Ampel geht Schildern vor, Gelb: vor der Kreuzung auf das nächste Zeichen warten, grüner Pfeil: erst anhalten),
   § 11 Absatz 1 und 3 (auch bei Grün nicht in die Kreuzung, wenn sie nicht frei ist). Arm hoch heißt: vor der Kreuzung auf das nächste Zeichen warten */
(function () {
  'use strict';
  const { SPUR, RECHTS: F } = RadlLinks.MASSE, { Weg } = RadlLinks, $ = id => document.getElementById(id);
  const HALT = -11.9, LINIE = 13.05; // Fuchs und Autos (Mitte) mit der Spitze an der Haltlinie

  // ---------- Texte
  const GENAU = 'Genau.', JETZT = 'Was macht der Fuchs jetzt?', GRUEN = 'Die Ampel ist gerade grün geworden. Schau dir die Kreuzung an.', GELB = 'Der Fuchs fährt auf die Kreuzung zu. Die Ampel wird gerade gelb. Schau, wie weit es noch bis zur Haltlinie ist.', BEIDES = 'Am Mast hängen eine Ampel und ein Schild. Schau dir beide an.', DUNKEL = 'Die Ampel ist aus. Schau zur Polizistin.', STREIT = 'Schau zur Ampel und zur Polizistin.';
  const TEXT = {
    bilder: { stopp: 'Ampelbilder', frage: ['Was zeigt die Ampel?', 'Vergleiche die vier Bilder. Danach ordnest du sie selbst.'] },
    folge: { stopp: 'Reihenfolge', frage: ['Wie schaltet die Ampel?', 'Am Anfang ist die Ampel grün. Lege die Bilder in die richtige Reihenfolge.'], gut: [GENAU, 'Danach wird die Ampel wieder grün.'] },
    frei: { stopp: 'Grün, Kreuzung 1', frage: [JETZT, GRUEN], hilfen: ['Dann würde der Fuchs bei Grün stehen bleiben, obwohl die Kreuzung frei ist.'], gut: [GENAU, 'Der Fuchs schaut nach links und rechts. Die Kreuzung ist frei, deshalb fährt er los.'] },
    besetzt: { stopp: 'Grün, Kreuzung 2', frage: [JETZT, GRUEN], hilfen: ['Dann würde der Fuchs auf das blaue Auto zufahren.'], gut: [GENAU, 'Das blaue Auto biegt noch ab. Auch bei Grün darf der Fuchs erst fahren, wenn die Kreuzung frei ist.'] },
    gelb1: { stopp: 'Gelb, Bild 1', frage: [JETZT, GELB], hilfen: ['Bis der Fuchs an der Kreuzung ist, zeigt die Ampel schon Rot.'], gut: [GENAU, 'Der Fuchs ist noch weit weg. Er kann ruhig bremsen und an der Haltlinie anhalten.'] },
    gelb2: { stopp: 'Gelb, Bild 2', frage: [JETZT, GELB], hilfen: ['Der Fuchs ist schon fast an der Haltlinie. Er würde erst dort stehen, wo die Fußgänger über die Straße gehen.'], gut: [GENAU, 'Der Fuchs kann vor der Linie nicht mehr sicher anhalten. Deshalb fährt er zügig über die Kreuzung.'] },
    schild1: { stopp: 'Ampel und Schild, Bild 1', frage: [JETZT, BEIDES], hilfen: ['Dann würde der Fuchs bei Grün anhalten, obwohl das gelbe Auto links Rot hat.'], gut: [GENAU, 'Die Ampel leuchtet. Dann gilt die Ampel und nicht das Schild.'] },
    schild2: { stopp: 'Ampel und Schild, Bild 2', frage: [JETZT, BEIDES], hilfen: ['Dann müsste das gelbe Auto plötzlich bremsen. Schau noch einmal zur Ampel.'], gut: [GENAU, 'Die Ampel ist aus. Jetzt gilt das Schild: Der Fuchs lässt das gelbe Auto zuerst fahren.'] },
    pfeil: { stopp: 'Grüner Pfeil', frage: ['Was macht der Fuchs zuerst?', 'Der Fuchs will nach rechts abbiegen. Neben dem roten Licht hängt ein Schild mit einem grünen Pfeil.'], hilfen: ['Dann würde der Fuchs vor den Fußgänger fahren. Die Ampel zeigt immer noch Rot.'], gut: [GENAU, 'Mit dem grünen Pfeil darf der Fuchs bei Rot rechts abbiegen. Vorher muss er anhalten und alle anderen durchlassen.'] },
    ende1: { frage: ['Teil 1 geschafft', 'Du weißt, was du bei Grün, Gelb und Rot machst.'] },
    zeichen: { stopp: 'Zeichen der Polizei', frage: ['Was zeigt die Polizistin?', 'Achte auf ihren Körper und ihre Arme. Danach regelt sie den Verkehr.'] },
    brust: { stopp: 'Zeichen 1 von 4', frage: [JETZT, DUNKEL], hilfen: ['Dann würde der Fuchs dem gelben Auto in den Weg fahren.'], gut: [GENAU, 'Der Fuchs sieht die Brust der Polizistin. Er muss warten, das gelbe Auto darf fahren.'] },
    arm: { stopp: 'Zeichen 2 von 4', frage: [JETZT, DUNKEL], hilfen: ['Dann würde der Fuchs zu früh losfahren. Die Polizistin hat den Weg noch nicht freigegeben.'], gut: [GENAU, 'Arm hoch heißt: Alle warten vor der Kreuzung. Gleich kommt ein neues Zeichen.'] },
    seite: { stopp: 'Zeichen 3 von 4', frage: [JETZT, DUNKEL], hilfen: ['Dann würden alle stehen. Die Autos links und rechts müssen jetzt auch warten.'], gut: [GENAU, 'Der Fuchs sieht die Polizistin von der Seite. Er schaut nach links und rechts und fährt los.'] },
    ruecken: { stopp: 'Zeichen 4 von 4', frage: [JETZT, DUNKEL], hilfen: ['Dann würde der Fuchs dem weißen Auto in den Weg fahren.'], gut: [GENAU, 'Der Fuchs sieht den Rücken der Polizistin. Das heißt dasselbe wie die Brust: Er muss warten.'] },
    oben: { stopp: 'Von oben', frage: ['Wer darf jetzt fahren?', 'Die Ampel ist aus. Schau, wohin die Polizistin schaut.'], hilfen: ['Dann würden die beiden Autos fahren, obwohl sie die Brust oder den Rücken der Polizistin sehen.'], gut: [GENAU, 'Der Fuchs und das blaue Auto sehen die Polizistin von der Seite. Sie dürfen fahren.'] },
    gegen1: { stopp: 'Ampel und Polizei, Bild 1', frage: [JETZT, STREIT], hilfen: ['Dann würde der Fuchs dem gelben Auto in den Weg fahren. Die Polizistin lässt jetzt das gelbe Auto fahren.'], gut: [GENAU, 'Die Polizei gilt vor der Ampel. Der Fuchs hält an, obwohl die Ampel grün ist.'] },
    gegen2: { stopp: 'Ampel und Polizei, Bild 2', frage: [JETZT, STREIT], hilfen: ['Dann würde der Fuchs stehen, obwohl die Polizistin ihm den Weg freigibt.'], gut: [GENAU, 'Die Polizei gilt vor der Ampel. Der Fuchs darf fahren, obwohl die Ampel rot ist.'] },
    rang: { stopp: 'Rangfolge', frage: ['Was gilt zuerst?', 'Zuerst gilt die Polizei, dann die Ampel, dann das Schild. Sonst gilt rechts vor links.'] },
    ende2: { frage: ['Geschafft', 'Du weißt, welches Zeichen an der Kreuzung gilt.'] }
  };
  const AMPELN = [
    { bild: ['ampel-rot'], name: 'Rot', text: 'Halte an der Haltlinie an und warte.' },
    { bild: ['ampel-rotgelb'], name: 'Rot und Gelb', text: 'Warte noch. Gleich wird die Ampel grün.' },
    { bild: ['ampel-gruen'], name: 'Grün', text: 'Du darfst fahren, wenn die Kreuzung frei ist.' },
    { bild: ['ampel-gelb'], name: 'Gelb', text: 'Halte an, wenn du noch sicher bremsen kannst.' }];
  const FOLGE = [
    { bild: 'ampel-gruen', text: 'Grün', hilfe: 'Am Anfang ist die Ampel grün. Grün gehört also auf das erste Feld.' },
    { bild: 'ampel-gelb', text: 'Gelb', hilfe: 'Gelb allein kündigt an: Gleich wird die Ampel rot.' },
    { bild: 'ampel-rot', text: 'Rot', hilfe: 'Vor Rot leuchtet immer zuerst Gelb.' },
    { bild: 'ampel-rotgelb', text: 'Rot und Gelb', hilfe: 'Rot und Gelb zusammen kündigen an: Gleich wird die Ampel grün.' }];
  const ZEICHEN = [
    { bild: ['polizei-brust', 'polizei-ruecken'], name: 'Brust oder Rücken', text: 'Halte vor der Kreuzung an und warte.' },
    { bild: ['polizei-seite'], name: 'Seite', text: 'Du darfst fahren, wenn die Kreuzung frei ist.' },
    { bild: ['polizei-arm'], name: 'Arm hoch', text: 'Warte vor der Kreuzung. Gleich kommt ein neues Zeichen.' }];
  const RANG = [
    { bild: ['polizei-brust', 'polizei-seite'], name: '1 Polizei', text: 'Brust oder Rücken: Warte. Seite: Du darfst fahren.' },
    { bild: ['ampel-gruen'], name: '2 Ampel', text: 'Schau auch bei Grün, ob die Kreuzung frei ist.' },
    { bild: ['schilder/Zeichen_205', 'schilder/Zeichen_306'], name: '3 Schild', text: 'Es gilt, wenn keine Ampel leuchtet.' },
    { bild: ['rechts-vor-links'], name: '4 Rechts vor links', text: 'Das gilt, wenn nichts anderes da ist.' }];
  const WAS = [['Polizei', 'polizei', 'polizei-brust'], ['Ampel', 'ampel', 'ampel-gruen'], ['Schild', 'schild', 'schilder/Zeichen_205'], ['Rechts vor links', 'rechts', 'rechts-vor-links']];
  // Vier Kreuzungen ohne Führung. da: was zu sehen ist, das erste davon gilt
  const KREUZUNGEN = {
    dunkel: { da: ['schild'], sieht: 'Kreuzung. Die Ampel ist aus. Am Mast hängt das Schild Vorfahrt gewähren.', gut: 'Die Ampel ist aus und keine Polizei regelt den Verkehr. Deshalb gilt das Schild.', auf() { s.ampel('aus'); s.beschildern(NEBEN); } },
    alles: { da: ['polizei', 'ampel', 'schild'], sieht: 'Kreuzung. Die Ampel zeigt Grün. Am Mast hängt das Schild Vorfahrt gewähren. Mitten auf der Kreuzung steht eine Polizistin.', gut: 'Polizei, Ampel und Schild sind da. Die Polizei gilt vor allem anderen.', auf() { gruen(); s.beschildern(NEBEN); s.polizei(180); } },
    leer: { da: ['rechts'], sieht: 'Kleine Straße im Wohngebiet. Von links kommt eine andere Straße dazu. Dort steht ein gelbes Auto. Es gibt keine Ampel und kein Schild.', gut: 'Hier gibt es keine Polizei, keine Ampel und kein Schild. Deshalb gilt rechts vor links.', wo: 'einmuendung', auf() { s.quer(-SPUR, -8.4, -90); } },
    leuchtet: { da: ['ampel', 'schild'], sieht: 'Kreuzung. Die Ampel zeigt Rot. Am Mast hängt das Schild Vorfahrtstraße.', gut: 'Die Ampel leuchtet. Sie gilt vor dem Schild.', auf() { rot(); s.beschildern(VORN); } }
  };
  const FRAGE = ['Was gilt hier für den Fuchs?', 'Schau dir die ganze Kreuzung an.'], FEHLT = { polizei: 'An dieser Kreuzung steht keine Polizei.', ampel: 'Hier leuchtet keine Ampel.', schild: 'Hier hängt kein Schild.' };
  const hilfeZu = (k, w) => w === 'rechts' ? 'Rechts vor links gilt nur, wenn nichts anderes da ist.' : !k.da.includes(w) ? FEHLT[w] : `${w === 'ampel' ? 'Die Ampel' : 'Das Schild'} ist auch da. Hier gilt aber ein anderes Zeichen zuerst.`;
  Object.keys(KREUZUNGEN).forEach((k, i) => { TEXT['was' + (i + 1)] = { stopp: `Kreuzung ${i + 1} von 4`, frage: FRAGE, hilfen: [...Object.values(FEHLT), hilfeZu(KREUZUNGEN.dunkel, 'rechts'), hilfeZu(KREUZUNGEN.alles, 'schild'), ...Object.values(KREUZUNGEN).map(q => q.gut)] }; });

  // ---------- Kamera: x, y, z Ziel, az Richtung (-90 = genau hinter dem Fuchs), el Höhe in Grad, halb = halbe Bildhöhe in Metern
  const hoch = () => innerWidth < innerHeight;
  const K = {
    station: { x: -7.2, y: 2, z: 3.6, az: -91, el: 10, halb: 3.7, fov: 34, breit: 1.35 },
    linie: () => hoch() ? { x: -7, y: 2.4, z: 0.7, az: -91, el: 14, halb: 5.4, fov: 36, breit: 0.84 } : { x: -7, y: 1.95, z: 0.6, az: -91, el: 10, halb: 4.1, fov: 36, breit: 1.5 },
    weit: () => ({ x: -21.5, y: 2, z: 1.6, az: -92, el: 11, halb: hoch() ? 4.6 : 4, fov: 30, breit: hoch() ? 0.72 : 1.3 }),
    schild: () => ({ ...K.linie(), ...(hoch() ? {} : { z: -0.4, halb: 4.5 }) }), // mehr von der Straße links
    oben: () => ({ x: -1.2, y: 0, z: 0.3, az: -90, el: 46, halb: hoch() ? 14.5 : 10.4, fov: 34, breit: hoch() ? 0.98 : 1.25 }),
    wohnen: () => ({ x: -4.5, y: 1.2, z: -0.8, az: -84, el: 20, halb: hoch() ? 5.8 : 4.4, fov: 34, breit: hoch() ? 0.84 : 1.35 })
  };
  const folgt = (x, ansicht = K.linie) => () => { const k = ansicht(); return { ...k, x: Math.min(k.x, x + HALT * -1 + k.x) }; }; // Bei x = HALT ist es die Ansicht selbst, weiter hinten fährt die Kamera mit
  const s = new RadlAmpel($('buehne')), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, bewege, flug, sagen, weich, misch, klemm, strecke } = U, RUHE = RadlStationsSzene.RUHE;

  // ---------- Bilder für Karten und Knöpfe
  const BILD = {}, DATEIEN = [...new Set([...AMPELN, ...ZEICHEN, ...RANG].flatMap(k => k.bild))];
  async function einzeln(n) { // Fehlt ein Bild oder hängt das WLAN, geht es ohne dieses Bild weiter. Der nächste Schritt versucht es wieder
    if (BILD[n]) return; const i = new Image(); i.src = `bilder/${n}.${/^polizei/.test(n) ? 'webp' : 'svg'}`; try { await Promise.race([i.decode(), new Promise((_, zuspaet) => setTimeout(zuspaet, 6000))]); BILD[n] = i; } catch (e) { /* ohne Bild */ }
  }
  const laden = () => Promise.all([RadlSchilderwelt.laden(['205', '306']), document.fonts ? document.fonts.load('700 98px Poppins').catch(() => 0).then(() => s.beschriften()) : 0, ...DATEIEN.map(einzeln)]).then(() => DATEIEN.every(n => BILD[n]), () => false);
  let da = laden(), geladen = false; da.then(gut => { geladen = gut; if (gut && !RadlStation.uebt) { standbild(); U.zeichnen(); } });
  let dran = 0; async function schilderDa() { const ich = dran; if (!await da) await (da = laden()); return ich === dran; }
  function karte(namen, { b = 472, h = 352, anteil = 0.84 } = {}) { // nebeneinander, alle gleich hoch
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = b; c.height = h; x.fillStyle = '#e4f3f8'; x.fillRect(0, 0, b, h); c.setAttribute('aria-hidden', 'true');
    namen = namen.filter(n => BILD[n]); if (!namen.length) return c; const m = namen.map(n => { const i = BILD[n], q = /^schilder/.test(n) ? 0.6 : 1, eng = /^polizei/.test(n) ? (namen.length > 1 ? 0.64 : 0.8) : 0; return { i, eng, h: q, b: (eng || i.width / i.height) * q }; }), luecke = namen.length > 1 ? 0.08 : 0, breit = m.reduce((n, q) => n + q.b, 0) + luecke * (m.length - 1), k = Math.min(h * anteil, b * 0.94 / breit); let l = (b - breit * k) / 2;
    for (const q of m) { const w = q.i.width / q.i.height * q.h * k; x.drawImage(q.i, l + (q.b * k - w) / 2, (h - q.h * k) / 2, w, q.h * k); l += (q.b + luecke) * k; } return c;
  }

  const buehne = $('buehne'), ANFANG = buehne.getAttribute('aria-label'), beschreiben = text => buehne.setAttribute('aria-label', text);
  function blende(tun, sek = 0.5) { U.zeichnen(); const c = document.createElement('canvas'), d = s.r.domElement; c.width = d.width; c.height = d.height; c.className = 'blende'; c.getContext('2d').drawImage(d, 0, 0); buehne.append(c); tun(); U.zeichnen(); return lauf(sek, t => { c.style.opacity = 1 - weich(t); }).then(() => c.remove()); }
  async function bilderfolge(...liste) { for (const [sek, tun] of liste) { await lauf(0.01, tun); await lauf(sek); } } // „Bewegung reduzieren“: Standbilder statt Fahrt
  const sicht = k => { U.sicht = { k: typeof k === 'function' ? k() : k, ...RadlStation.rand() }; };

  // ---------- Bewegungen
  const NEBEN = { w: ['205'], o: ['205'], n: ['306'], s: ['306'] }, VORN = { w: ['306'], o: ['306'], n: ['205'], s: ['205'] };
  const gruen = () => s.ampel('gruen', 'rot', { nebenFuchs: true }), rot = () => s.ampel('rot', 'gruen', { nebenAuto: true });
  const fuchs = (x, mehr) => s.stelle({ x, z: F, dreh: 0, weg: x, ...mehr });
  const rolle = (von, nach, sek, an, ab, mehr, mit) => lauf(sek, t => { const x = misch(von, nach, klemm(strecke(t, an, ab))); fuchs(x, mehr && mehr(t)); if (mit) sicht(folgt(x, mit)); });
  const haelt = (von = -24, sek = 3.4, ansicht = K.linie) => rolle(von, HALT, sek, 0.01, 0.6, t => ({ fuss: weich((t - 0.85) * 7) }), ansicht); // rollt aus und setzt den Fuß an der Haltlinie ab
  const faehrt = (sek = 4.6, von = HALT) => rolle(von, 26, sek, 0.4, 0.01, t => ({ fuss: von === HALT ? 1 - weich(t * 6) : 0, blick: 0 }));
  const heran = (nach, ansicht = K.linie) => rolle(-26, nach, 1.9, 0.01, 0.01, () => ({ fuss: 0 }), ansicht); // fährt gleichmäßig, dann bleibt das Bild stehen
  async function schauen() { await bewege(0.35, { blick: -60 }); await lauf(0.15); await bewege(0.55, { blick: 60 }); await lauf(0.15); await bewege(0.3, { blick: 0 }); }
  const gelb = z => z == null ? s.quer() : s.quer(-SPUR, z, -90), weiss = z => z == null ? s.wartet() : s.wartet(SPUR, z, 90), blau = x => x == null ? s.vorn() : s.vorn(x, -SPUR, 180);
  const durch = (auto, von, nach, sek, an = 0.01) => lauf(sek, t => auto(misch(von, nach, klemm(strecke(t, an, 0.01))))).then(() => auto()); // fährt über die Kreuzung und verschwindet
  const anLinie = (auto, von, nach, sek) => lauf(sek, t => auto(misch(von, nach, klemm(strecke(t, 0.01, 0.6)))));
  const dreht = (von, nach, sek = 0.8) => lauf(sek, t => s.polizei(misch(von, nach, weich(t))));
  const armHoch = (grad, auf, sek = 0.7) => lauf(sek, t => s.polizei(grad, 1, auf ? weich(t) : 1 - weich(t)));
  // Das blaue Auto ist noch bei Grün in die Kreuzung gefahren und biegt nach links ab
  const RAEUMT = Weg([[SPUR, 8], [SPUR, -SPUR], [-34, -SPUR]], 4.4), STAND = 5.2, raeumt = m => { const p = RAEUMT.bei(m); s.vorn(p.x, p.z, p.dreh); s.blinken(s.autos.vorn.g, m, [-99, 13], null, STAND); };

  // ---------- Animationen: zuerst das richtige Modell
  async function film1() { // Rot, anhalten, Grün, schauen, fahren
    if (!await schilderDa()) return; const start = -34; beschreiben('Der Fuchs fährt an die Kreuzung. Die Ampel zeigt Rot, er hält an der Haltlinie an. Bei Grün schaut er nach links und rechts und fährt los.');
    await blende(() => { tafelWeg(); s.wegraeumen(); s.ort('kreuzung'); s.stelle({ ...RUHE, fuss: 0 }); s.ampel('gelb', 'rot'); gelb(-LINIE); fuchs(start); sicht(folgt(start)); });
    if (U.ruhig) return bilderfolge([2.4, () => { rot(); gelb(-4); fuchs(HALT, { fuss: 1 }); sicht(K.linie); }], [1.6, () => { gelb(); s.ampel('rotgelb', 'rot'); }], [2, () => { gruen(); s.stelle({ blick: -60 }); }], [2, () => fuchs(-2, { blick: 0, fuss: 0 })]);
    lauf(1.1).then(() => s.ampel('rot', 'rot')); lauf(2.4).then(async () => { s.ampel('rot', 'rotgelb'); await lauf(0.8); rot(); await durch(gelb, -LINIE, 32, 4.2, 0.5); });
    await haelt(start, 4.6); await lauf(2.6); s.ampel('rot', 'gelb'); await lauf(0.8); s.ampel('rot', 'rot'); await lauf(0.5); s.ampel('rotgelb', 'rot'); await lauf(1); gruen(); await lauf(0.4); await schauen(); await faehrt(4); }
  async function film2() { // Brust, Arm hoch, Seite
    if (!await schilderDa()) return; const start = -30; beschreiben('Die Ampel ist aus. Der Fuchs sieht die Brust der Polizistin und hält an. Sie hebt den Arm und dreht sich zur Seite. Dann fährt der Fuchs los.');
    await blende(() => { tafelWeg(); s.wegraeumen(); s.ort('kreuzung'); s.stelle({ ...RUHE, fuss: 0 }); s.ampel('aus'); s.polizei(180); gelb(-34); fuchs(start); sicht(folgt(start)); });
    if (U.ruhig) return bilderfolge([2.4, () => { fuchs(HALT, { fuss: 1 }); gelb(-4); sicht(K.linie); }], [2, () => { gelb(); s.polizei(180, 0, 1); }], [2, () => s.polizei(90)], [2, () => fuchs(-2, { fuss: 0 })]);
    durch(gelb, -34, 32, 6.4); await haelt(start, 4.4); await lauf(2.2); await armHoch(180, true); await lauf(1.1); lauf(0.7, t => s.polizei(misch(180, 90, weich(t)), 1, 1 - weich(t))); await lauf(1.2); await schauen(); await faehrt(4.2); }

  // ---------- Ruhige Übersicht
  const tafel = $('tafel'), tafelWeg = () => { tafel.hidden = true; };
  async function uebersicht(name, karten) {
    if (!await schilderDa()) return; U.beginn(name, {}); s.ort('kreuzung'); const ul = tafel.firstElementChild; ul.style.setProperty('--n', karten.length); tafel.classList.toggle('vier', karten.length > 3);
    ul.replaceChildren(...karten.map(k => { const li = document.createElement('li'), b = document.createElement('b'), p = document.createElement('p'); b.textContent = k.name; p.textContent = k.text; li.append(karte(k.bild, { b: 560, h: 380, anteil: 0.94 }), b, p); return li; })); tafel.hidden = false; U.messen(); await U.geschafft(name);
  }
  async function folge(name) { if (await schilderDa()) await U.ordnen(name, FOLGE.map(k => ({ ...k, bild: karte([k.bild], { anteil: 0.9 }) }))); }

  // ---------- Fälle: immer dieselbe Frage, nur das Bild ändert sich
  // „Bewegung reduzieren“: was nach der Antwort passiert, als Standbilder
  const STEHT = { fuss: 1, blick: 0 }, FAEHRT = { fuss: 0, blick: 0 }, sicher = (x = -2, mit = () => {}) => [[1.3, () => s.stelle({ blick: -60 })], [1.3, () => s.stelle({ blick: 60 })], [2.2, () => { fuchs(x, FAEHRT); mit(); }]];
  const haeltAn = (ansicht, mit) => [2.4, () => { fuchs(HALT, STEHT); sicht(ansicht); mit(); }], faehrtWeiter = (ansicht, mit = () => {}) => [[1.6, () => { fuchs(HALT - 1, FAEHRT); sicht(ansicht); }], [2.2, () => { fuchs(-2, FAEHRT); mit(); }]];
  const LOS = [['Er fährt los', 'faehrt'], ['Er wartet', 'steht']], WEITER = [['Er fährt weiter', 'faehrt'], ['Er hält an', 'steht']], VOR = -15.5;
  const wartend = () => { gelb(-LINIE); weiss(LINIE); };
  const FAELLE = {
    frei: { ruhig: () => sicher(), wahl: LOS, gut: 'faehrt', sieht: 'Der Fuchs steht an der Haltlinie. Die Ampel zeigt Grün. Auf der Kreuzung ist niemand. Die Autos links und rechts stehen an ihrer Haltlinie.', auf() { s.ampel('rot', 'rot'); fuchs(HALT, { fuss: 1 }); wartend(); sicht(K.linie); }, async kommt() { await lauf(0.8); s.ampel('rotgelb', 'rot'); await lauf(1); gruen(); await lauf(0.3); }, async danach() { await schauen(); await faehrt(); } },
    besetzt: { ruhig: () => [[2, () => {}], [2, () => raeumt(14)], [0.6, () => s.vorn()], ...sicher()], wahl: LOS, gut: 'steht', sieht: 'Der Fuchs steht an der Haltlinie. Die Ampel zeigt Grün. Mitten auf der Kreuzung steht noch ein blaues Auto und blinkt. Die Autos links und rechts stehen an ihrer Haltlinie.', auf() { s.ampel('rot', 'rot'); fuchs(HALT, { fuss: 1 }); wartend(); raeumt(STAND); sicht(K.linie); }, async kommt() { await FAELLE.frei.kommt(); }, async danach() { await lauf(4, t => raeumt(misch(STAND, RAEUMT.lang, klemm(strecke(t, 0.5, 0.01))))); s.vorn(); await schauen(); await faehrt(); } },
    gelb1: { ruhig: () => [haeltAn(K.linie, () => {}), [1.6, () => s.ampel('rot', 'rot')], [1.2, () => s.ampel('rot', 'rotgelb')], [2.2, () => { rot(); gelb(-4); }], [0.4, () => gelb()]], wahl: WEITER, gut: 'steht', sieht: 'Der Fuchs fährt auf die Ampel zu. Sie zeigt Gelb. Bis zur Haltlinie sind es noch 15 Meter.', kamera: K.weit, auf() { gruen(); fuchs(-34, { fuss: 0 }); wartend(); sicht(K.weit); }, async kommt() { await rolle(-34, -27, 1.8, 0.01, 0.01); s.ampel('gelb', 'rot'); }, async danach() { lauf(2.6).then(() => s.ampel('rot', 'rot')); flug(K.linie, 3.6); await rolle(-27, HALT, 4.4, 0.01, 0.65, t => ({ fuss: weich((t - 0.85) * 7) })); s.ampel('rot', 'rotgelb'); await lauf(1); rot(); await durch(gelb, -LINIE, 32, 4, 0.5); } },
    gelb2: { ruhig: () => [[2.2, () => fuchs(-4, FAEHRT)], [2, () => { s.ampel('rot', 'rot'); fuchs(12, FAEHRT); }]], wahl: WEITER, gut: 'faehrt', sieht: 'Der Fuchs fährt auf die Ampel zu. Sie zeigt Gelb. Sein Vorderrad ist schon kurz vor der Haltlinie.', kamera: K.linie, auf() { gruen(); fuchs(-26, { fuss: 0 }); wartend(); sicht(folgt(-26)); }, async kommt() { await rolle(-26, -12.6, 3, 0.01, 0.01, null, K.linie); s.ampel('gelb', 'rot'); }, async danach() { lauf(2.8).then(() => s.ampel('rot', 'rot')); await rolle(-12.6, 26, 6.4, 0.01, 0.01, null); } },
    schild1: { ruhig: () => faehrtWeiter(K.schild), wahl: WEITER, gut: 'faehrt', ansicht: K.schild, sieht: 'Der Fuchs fährt auf die Kreuzung zu. Die Ampel zeigt Grün. Am Mast hängt das Schild Vorfahrt gewähren. Links steht ein gelbes Auto an seiner Haltlinie.', auf() { gruen(); s.beschildern(NEBEN); fuchs(-26, { fuss: 0 }); gelb(-LINIE); sicht(folgt(-26, K.schild)); }, async kommt() { await heran(VOR, K.schild); }, async danach() { flug(K.schild, 1); await rolle(VOR, HALT - 1, 0.9, 0.01, 0.01); await faehrt(5, HALT - 1); } },
    schild2: { ruhig: () => [haeltAn(K.schild, () => gelb(-2)), [0.6, () => gelb()], ...sicher()], wahl: WEITER, gut: 'steht', ansicht: K.schild, sieht: 'Der Fuchs fährt auf die Kreuzung zu. Die Ampel ist aus. Am Mast hängt das Schild Vorfahrt gewähren. Von links kommt ein gelbes Auto.', auf() { s.ampel('aus'); s.beschildern(NEBEN); fuchs(-26, { fuss: 0 }); gelb(-25); sicht(folgt(-26, K.schild)); }, async kommt() { lauf(1.9, t => gelb(misch(-25, -6, t))); await heran(VOR, K.schild); }, async danach() { durch(gelb, -6, 34, 3.6); await haelt(VOR, 2.2, K.schild); await lauf(1.4); await schauen(); await faehrt(); } },
    pfeil: { ruhig: () => [haeltAn(K.linie, () => { s.stelle({ rechts: 0 }); geht(0); }), [0.6, () => s.mensch()], ...sicher().slice(0, 2), [2.4, () => { const p = RECHTS.bei(RECHTS.lang * 0.45); s.stelle({ ...p, ...FAEHRT }); }]], wahl: [['Er hält an', 'steht'], ['Er biegt sofort ab', 'faehrt']], gut: 'steht', sieht: 'Der Fuchs fährt auf die Kreuzung zu und gibt Handzeichen nach rechts. Die Ampel zeigt Rot. Daneben hängt ein schwarzes Schild mit einem grünen Pfeil nach rechts. Ein Fußgänger geht vor dem Fuchs über die Straße.', auf() { rot(); s.gruenpfeil(true); fuchs(-26, { fuss: 0, rechts: 1 }); s.mensch(GEHT, 4.6, 90); gelb(-40); sicht(folgt(-26)); }, async kommt() { lauf(1.9, t => geht(misch(4.6, 2.6, t))); await heran(VOR); },
      async danach() { lauf(5.6, t => geht(misch(2.6, -5, t))).then(() => s.mensch()); lauf(1.4).then(() => durch(gelb, -40, 34, 5)); s.stelle({ rechts: 0 }); await haelt(VOR, 2.2); await lauf(4.4); await schauen(); await bewege(0.4, { rechts: 1 }); await lauf(0.5); await bewege(0.3, { rechts: 0 }); await lauf(5, t => { const m = RECHTS.lang * klemm(strecke(t, 0.5, 0.01)), p = RECHTS.bei(m); s.stelle({ ...p, weg: HALT + m, fuss: 1 - weich(t * 6), neig: p.dreh < -3 && p.dreh > -87 ? 5 : 0 }); }); s.stelle({ neig: 0 }); } },
    brust: { ruhig: () => [haeltAn(K.linie, () => gelb(-4.4)), [0.6, () => gelb()]], wahl: WEITER, gut: 'steht', sieht: 'Die Ampel ist aus. Die Polizistin steht auf der Kreuzung, ihr Gesicht zeigt zum Fuchs. Sie streckt beide Arme zur Seite aus. Von links kommt ein gelbes Auto.', auf() { s.ampel('aus'); s.polizei(180); fuchs(-26, { fuss: 0 }); gelb(-19); sicht(folgt(-26)); }, async kommt() { lauf(1.9, t => gelb(misch(-19, -5.6, t))); await heran(VOR); }, async danach() { durch(gelb, -5.6, 34, 3.6); await haelt(VOR, 2.2); await lauf(0.8); } },
    arm: { ruhig: () => [[2.4, () => gelb(-LINIE)]], wahl: LOS, gut: 'steht', sieht: 'Die Ampel ist aus. Der Fuchs steht an der Haltlinie. Die Polizistin schaut zum Fuchs und streckt einen Arm nach oben.', auf() { s.ampel('aus'); s.polizei(180); fuchs(HALT, { fuss: 1 }); gelb(-40); sicht(K.linie); }, async kommt() { await lauf(0.5); await armHoch(180, true); await lauf(0.2); }, async danach() { await anLinie(gelb, -40, -LINIE, 3); await lauf(0.4); } },
    seite: { ruhig: () => sicher(), wahl: LOS, gut: 'faehrt', sieht: 'Die Ampel ist aus. Der Fuchs steht an der Haltlinie. Die Polizistin schaut nach links zum gelben Auto. Der Fuchs sieht sie von der Seite. Das gelbe und das weiße Auto stehen an ihrer Haltlinie.', auf() { s.ampel('aus'); s.polizei(180, 1, 1); fuchs(HALT, { fuss: 1 }); wartend(); sicht(K.linie); }, async kommt() { await lauf(0.6); await lauf(0.9, t => s.polizei(misch(180, 90, weich(t)), 1, 1 - weich(t))); await lauf(0.2); }, async danach() { await schauen(); await faehrt(); } },
    ruecken: { ruhig: () => [haeltAn(K.linie, () => weiss(4.4)), [0.6, () => weiss()]], wahl: WEITER, gut: 'steht', sieht: 'Die Ampel ist aus. Die Polizistin steht auf der Kreuzung und streckt beide Arme zur Seite aus. Der Fuchs sieht ihren Rücken. Von rechts kommt ein weißes Auto.', auf() { s.ampel('aus'); s.polizei(0); fuchs(-26, { fuss: 0 }); weiss(19); sicht(folgt(-26)); }, async kommt() { lauf(1.9, t => weiss(misch(19, 5.6, t))); await heran(VOR); }, async danach() { durch(weiss, 5.6, -34, 3.6); await haelt(VOR, 2.2); await lauf(0.8); } },
    oben: { ruhig: () => sicher(4, () => blau(-4)), wahl: [['Der Fuchs und das blaue Auto', 'gerade'], ['Das gelbe und das weiße Auto', 'quer']], gut: 'gerade', kamera: K.oben, sieht: 'Kreuzung von schräg oben. Alle stehen an ihrer Haltlinie: unten der Fuchs, oben das blaue Auto, links das gelbe Auto, rechts das weiße Auto. Die Polizistin in der Mitte schaut zum gelben Auto.', auf() { s.ampel('aus'); s.polizei(90, 1, 0, 1.5); fuchs(HALT, { fuss: 1 }); wartend(); blau(LINIE); sicht(K.oben); }, async danach() { lauf(1.6).then(() => durch(blau, LINIE, -36, 5, 0.5)); await schauen(); await faehrt(); await lauf(1); } },
    gegen1: { ruhig: () => FAELLE.brust.ruhig(), wahl: WEITER, gut: 'steht', sieht: 'Die Ampel zeigt Grün. Die Polizistin steht auf der Kreuzung, ihr Gesicht zeigt zum Fuchs. Sie streckt beide Arme zur Seite aus. Von links kommt ein gelbes Auto.', auf() { gruen(); s.polizei(180); fuchs(-26, { fuss: 0 }); gelb(-19); sicht(folgt(-26)); }, kommt: () => FAELLE.brust.kommt(), danach: () => FAELLE.brust.danach() },
    gegen2: { ruhig: () => faehrtWeiter(K.linie), wahl: WEITER, gut: 'faehrt', sieht: 'Die Ampel zeigt Rot. Die Polizistin steht auf der Kreuzung und schaut nach links. Der Fuchs sieht sie von der Seite. Das gelbe und das weiße Auto stehen an ihrer Haltlinie.', auf() { rot(); s.polizei(90); fuchs(-26, { fuss: 0 }); wartend(); sicht(folgt(-26)); }, async kommt() { await heran(VOR); }, async danach() { flug(K.linie, 1); await rolle(VOR, HALT - 1, 0.9, 0.01, 0.01); await faehrt(5, HALT - 1); } }
  };
  const GEHT = -7.5, geht = z => s.mensch(GEHT, z, 90, 4.6 - z, 1), RECHTS = Weg([[HALT, F], [-F, F], [-F, 26]], 3.3);
  async function fall(name) {
    if (!await schilderDa()) return; const T = TEXT[name], f = FAELLE[name], ich = dran; beschreiben(f.sieht);
    await blende(() => { U.beginn(name, { fuss: 0 }); s.ort('kreuzung'); f.auf(); }); if (f.kommt) await f.kommt(); U.ansagen(f.sieht); if (ich !== dran) return;
    await new Promise(gut => { U.knoepfe(f.wahl, (w, k) => { if (w !== f.gut) { U.blass(k); U.hinweis(T.hilfen[0]); return; } U.richtig(k); sagen(T.gut, true); gut(); }); U.messen(); flug(f.kamera || folgt(s.haltung.x, f.ansicht), 0.4); }); U.ansagen('');
    if (U.ruhig) await bilderfolge(...f.ruhig()); else await f.danach(); await U.geschafft(name);
  }

  // ---------- Vier Kreuzungen: Was gilt hier? Bei „Noch einmal“ in anderer Reihenfolge
  let schonGefragt = false; const reihe = () => { const f = Object.keys(KREUZUNGEN); if (!schonGefragt) { schonGefragt = true; return f; } for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; } return f; };
  async function was(name) {
    if (!await schilderDa()) return; const k = KREUZUNGEN[U.ziehen('reihe', reihe)[name.slice(-1) - 1]], ansicht = k.wo ? K.wohnen : K.linie; beschreiben(k.sieht);
    await blende(() => { U.beginn(name, { fuss: 1 }); s.ort(k.wo || 'kreuzung'); fuchs(k.wo ? -8.6 : HALT, { fuss: 1 }); k.auf(); sicht(ansicht); }); U.ansagen(k.sieht);
    await new Promise(gut => { U.bilder(WAS.map(([n, w, b]) => [n, w, karte([b], { anteil: 0.9 })]), (w, b) => { if (w !== k.da[0]) { U.blass(b); U.hinweis(hilfeZu(k, w)); return; } U.richtig(b); sagen([GENAU, k.gut], true); gut(); }); flug(ansicht, 0.4); });
    await U.geschafft(name);
  }

  // ---------- Schluss
  async function fahrt1() { if (!await schilderDa()) return; beschreiben('Der Fuchs fährt bei Grün über die freie Kreuzung.'); s.ort('kreuzung'); gruen(); fuchs(-30, { fuss: 0 }); wartend(); sicht(folgt(-30)); await rolle(-30, HALT, 3.6, 0.01, 0.01, null, K.linie); await rolle(HALT, 26, 6.6, 0.01, 0.01); }
  async function fahrt2() { if (!await schilderDa()) return; beschreiben('Die Ampel zeigt Rot. Der Fuchs sieht die Polizistin von der Seite und fährt über die Kreuzung.'); s.ort('kreuzung'); rot(); s.polizei(90); fuchs(-30, { fuss: 0 }); wartend(); sicht(folgt(-30)); await rolle(-30, HALT, 3.6, 0.01, 0.01, null, K.linie); await rolle(HALT, 26, 6.6, 0.01, 0.01); }
  function standbild() { tafelWeg(); for (const e of document.querySelectorAll('.blende')) e.remove(); s.wegraeumen(); s.ort('kreuzung'); s.stelle({ ...RUHE, neig: 0 }); fuchs(HALT, { fuss: 1 }); gruen(); s.polizei(180); if (geladen) s.beschildern(NEBEN); beschreiben(ANFANG); for (const i of [0, 1]) $('teil' + (i + 1)).classList.toggle('fertig', U.fertig(i)); }

  const sauber = tun => async n => { for (const e of document.querySelectorAll('.blende')) e.remove(); tafelWeg(); dran++; beschreiben('Eine Kreuzung mit Ampeln. Davor liegen Bilder.'); await tun(n); }, alle = o => Object.fromEntries(Object.entries(o).map(([n, tun]) => [n, sauber(tun)]));
  if (window.radlFilm) window.radlAmpel = { schritt: U.schritt, zeichnen: U.zeichnen, U, s, TEXT, FAELLE, KREUZUNGEN, AMPELN, FOLGE, ZEICHEN, RANG, da: () => geladen, get sicht() { return U.sicht; }, get anzahl() { return U.anzahl; } }; // für die Prüfung
  U.starten({ standbild, teile: [
    { knopf: 'teil1', vorspann: film1, schritte: alle({ bilder: n => uebersicht(n, AMPELN), folge, frei: fall, besetzt: fall, gelb1: fall, gelb2: fall, schild1: fall, schild2: fall, pfeil: fall, ende1: n => U.ende(n, fahrt1, [['Weiter zu Teil 2', () => $('teil2').click()]]) }) },
    { knopf: 'teil2', vorspann: film2, schritte: alle({ zeichen: n => uebersicht(n, ZEICHEN), brust: fall, arm: fall, seite: fall, ruecken: fall, oben: fall, gegen1: fall, gegen2: fall, rang: n => uebersicht(n, RANG), was1: was, was2: was, was3: was, was4: was, ende2: n => U.ende(n, fahrt2) }) }
  ] });
})();
