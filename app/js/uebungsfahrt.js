/* Station 14 Übungsfahrt: Texte und Ablauf. Der Motor ist gefuehrt.js, der Rahmen station.js. Der Verkehr kommt aus uebungsfahrt-platz.js, die Karte von oben zeichnet uebungsfahrt-karte.js,
   das Bild beim Öffnen und die Kamerafahrt uebungsfahrt-szene.js.
   Ablauf: Der Fuchs steht am Rand des Übungsplatzes. „Übung“ startet eine kurze Kamerafahrt nach oben, dann liegt der ganze Platz da und die Strecke zeichnet sich ein. Nach „Losfahren“ fährt der Fuchs die Runde.
   An jeder Stelle bleibt das Bild stehen, die Frage und die fünf Knöpfe sind immer gleich, nur die Lage wechselt. Nach der Antwort fährt der Fuchs weiter bis zur nächsten Stelle.
   Eine falsche Antwort endet nie im Unfall: Der Hinweis sagt, was dann wäre. Keine Punkte und kein Ankreuzen, das gehört in den Abschlusstest. Am Ende stehen nur die Stationen, die zu den Fehlern passen.
   Fachlich: StVO § 6 (Engstelle), § 8 (Vorfahrt), § 8 Absatz 1a (Kreisverkehr), § 9 (Abbiegen), § 10 (Anfahren), § 26 (Zebrastreifen), § 37 (Gelb), Zeichen 206, 237, 301.
   Eine Stelle ändern: STELLE (Texte, Antworten), UNTERWEGS (Blicke des Fuchses beim Fahren), der Verkehr in uebungsfahrt-platz.js */
(function () {
  'use strict';
  const { Fahrt, NAMEN, START } = RadlFahrt, M = RadlPlatzSzene.M, G = Math.PI / 180;

  // ---------- Texte. frage: Lage, gut: Erklärung, falsch: Hinweis je Knopf, zuerst: dieser Knopf kommt davor
  const WAS = 'Was macht der Fuchs jetzt?', DANN = 'Was macht der Fuchs als Nächstes?', GENAU = 'Genau.';
  const DENKEN = 'Dann denken die anderen, dass der Fuchs abbiegt. Er fährt aber geradeaus.', GERADE = { links: DENKEN, rechts: DENKEN }, VORN = 'Achte jetzt auf das, was vor dem Fuchs passiert.', SCHON = 'Das Handzeichen hat der Fuchs schon gegeben.';
  const STELLE = {
    start: { frage: ['Was macht der Fuchs zuerst?', 'Er steht am Straßenrand und möchte losfahren.'], richtig: 'schauen', mitte: [-60, 20], pfeil: 78, station: 2,
      gut: 'Hinter dem Fuchs ist die Straße frei. Er gibt ein Handzeichen nach links und fährt los.',
      falsch: { links: 'Der Fuchs weiß noch nicht, ob auf der Straße jemand kommt.', rechts: 'Der Fuchs steht schon ganz rechts. Er möchte auf die Straße fahren.', anhalten: 'Der Fuchs steht schon.', weiter: 'Der Fuchs weiß noch nicht, ob auf der Straße jemand kommt.' } },
    links: { frage: [WAS, 'Er möchte geradeaus fahren. Hier steht kein Schild.'], richtig: 'weiter', mitte: [-46, 28], pfeil: 92, station: 4,
      gut: 'Hier gilt Rechts vor Links. Das Kind mit dem roten Helm kommt von links und wartet.',
      falsch: { ...GERADE, schauen: VORN, anhalten: 'Dann warten beide. Von welcher Seite kommt das Kind mit dem roten Helm?' }, drehen: 'anhalten' },
    zebra: { frage: [WAS, 'Vor ihm ist ein Zebrastreifen.'], richtig: 'anhalten', mitte: [-36, 26], pfeil: 92, station: 10,
      gut: 'Das Kind möchte über die Straße gehen. Am Zebrastreifen darf es zuerst gehen.',
      falsch: { ...GERADE, schauen: VORN, weiter: 'Dann kann das Kind nicht über die Straße gehen.' } },
    abbiegen: { frage: [WAS, 'Er möchte an der nächsten Straße links abbiegen.'], zuerst: 'schauen', richtig: 'links', mitte: [24, 66], pfeil: 190, station: 9,
      dann: ['Hinter dem Fuchs ist die Straße frei.', DANN], gut: 'So wissen die anderen, dass der Fuchs links abbiegen möchte. Danach nimmt er beide Hände an den Lenker.',
      falsch: { schauen: 'Nach hinten hat der Fuchs schon geschaut.', links: 'Der Fuchs weiß noch nicht, ob hinter ihm jemand fährt.', rechts: 'Der Fuchs möchte nach links abbiegen.', anhalten: 'Vor dem Fuchs ist noch genug Platz. Er muss hier nicht anhalten.', weiter: 'Die anderen wissen noch nicht, dass der Fuchs abbiegen möchte.' } },
    gegen: { frage: [WAS, 'Er möchte links abbiegen. Das Handzeichen hat er schon gegeben.'], richtig: 'anhalten', mitte: [26, 72], pfeil: 118, station: 9,
      gut: 'Wer links abbiegt, lässt den Gegenverkehr durch. Danach schaut der Fuchs noch einmal nach hinten und biegt ab.',
      falsch: { schauen: 'Das macht der Fuchs auch noch. Schau zuerst, wer ihm entgegenkommt.', links: SCHON, rechts: 'Der Fuchs möchte nach links abbiegen.', weiter: 'Dann muss das Kind mit dem blauen Helm bremsen.' } },
    ampel: { frage: [WAS, 'Er möchte geradeaus fahren. Die Ampel ist gerade gelb geworden.'], richtig: 'anhalten', mitte: [62, -4], pfeil: 150, station: 7,
      gut: 'Gelb heißt: Halte an. Gleich wird die Ampel rot.',
      falsch: { ...GERADE, schauen: VORN, weiter: 'Gleich wird die Ampel rot. Dann ist der Fuchs noch auf der Kreuzung.' } },
    kreis: { frage: [WAS, 'Vor ihm ist ein Kreisverkehr. Er möchte geradeaus weiterfahren.'], richtig: 'anhalten', mitte: [74, -10], pfeil: 212, station: 11,
      gut: 'Das Kind mit dem gelben Helm ist schon im Kreis. Wer im Kreis fährt, hat Vorfahrt.',
      falsch: { schauen: 'Achte jetzt auf den Kreis. Wer fährt dort?', links: 'Beim Hineinfahren gibt der Fuchs kein Handzeichen.', rechts: 'Beim Hineinfahren gibt der Fuchs kein Handzeichen.', weiter: 'Dann muss das Kind mit dem gelben Helm bremsen.' } },
    hinaus: { frage: [WAS, 'Er möchte bei der nächsten Ausfahrt hinausfahren. Nach hinten hat er schon geschaut.'], richtig: 'rechts', mitte: [30, -32], pfeil: 92, station: 11,
      gut: 'Beim Hinausfahren gibt der Fuchs ein Handzeichen nach rechts.',
      falsch: { schauen: 'Nach hinten hat der Fuchs schon geschaut.', links: 'Der Fuchs möchte rechts aus dem Kreis hinausfahren.', anhalten: 'Die Ausfahrt ist frei. Der Fuchs muss nicht anhalten.', weiter: 'Die anderen wissen noch nicht, dass der Fuchs hinausfahren möchte.' } },
    stopp: { frage: [WAS, 'Er möchte rechts abbiegen. Das Handzeichen hat er schon gegeben.'], richtig: 'anhalten', mitte: [30, 26], pfeil: 104, station: 5,
      gut: 'Am Stoppschild muss der Fuchs immer anhalten, auch wenn niemand kommt.',
      falsch: { schauen: 'Achte jetzt auf das Schild vor dem Fuchs.', links: 'Der Fuchs möchte nach rechts abbiegen.', rechts: SCHON, weiter: 'Dann hält sich der Fuchs nicht an das Schild. Welches Schild ist das?' } },
    schild: { frage: [WAS, 'Er möchte geradeaus fahren. Sieh dir das Schild vor der Kreuzung an.'], richtig: 'weiter', mitte: [-64, -16], pfeil: 104, station: 5,
      gut: 'Das Schild zeigt: Der Fuchs hat hier Vorfahrt. Das Kind mit dem lila Helm kommt von rechts und muss warten.',
      falsch: { ...GERADE, schauen: 'Achte jetzt auf das Schild vor dem Fuchs.', anhalten: 'Dann warten beide. Was bedeutet das Schild?' } },
    radweg: { frage: ['Wo fährt der Fuchs weiter?', 'Tippe auf A oder B.'], mitte: [-46, 6], station: 12,
      gut: 'Das blaue Schild mit dem Fahrrad bedeutet: Hier ist ein Radweg. Der Fuchs muss ihn benutzen.', falsch: { B: 'Dann fährt der Fuchs auf der Fahrbahn weiter. Sieh dir das blaue Schild an.' }, ende: ['Der Radweg endet.', 'Der Fuchs schaut nach hinten, gibt ein Handzeichen nach links und fährt auf die Straße.'] },
    rechts: { frage: [WAS, 'Er möchte geradeaus fahren. Hier steht kein Schild.'], richtig: 'anhalten', mitte: [42, -40], pfeil: 104, station: 4,
      gut: 'Hier gilt Rechts vor Links. Das Kind mit dem gelben Helm kommt von rechts und fährt zuerst.',
      falsch: { ...GERADE, schauen: VORN, weiter: 'Dann muss das Kind mit dem gelben Helm bremsen. Von welcher Seite kommt es?' }, drehen: 'weiter', gelb: [[-243, -27], [-130, -27], [-130, 27], [-243, 27]] },
    hindernis: { frage: [WAS, 'Auf seiner Seite ist eine Baustelle. Nach hinten hat er schon geschaut.'], darf: 'links', richtig: 'anhalten', mitte: [10, -72], pfeil: 128, station: 3,
      dann: ['Der Fuchs gibt ein Handzeichen nach links.', DANN], gut: 'Die Baustelle ist auf der Seite des Fuchses. Deshalb lässt er das Kind mit dem grünen Helm zuerst vorbei.',
      falsch: { schauen: 'Nach hinten hat der Fuchs schon geschaut. Schau, wer von vorn kommt.', links: SCHON, rechts: 'Rechts ist die Baustelle. Der Fuchs muss links daran vorbei.', weiter: 'Dann kommt das Kind mit dem grünen Helm nicht vorbei.' } }
  };
  const FRAGEN = Object.keys(STELLE), TEXT = { runde: { frage: ['Das ist die Strecke für den Fuchs.', 'Du entscheidest unterwegs, was er macht.'] }, ende: { frage: ['Geschafft', 'Du bist mit dem Fuchs über den ganzen Übungsplatz gefahren.'] } };
  FRAGEN.forEach((n, i) => { const S = STELLE[n]; TEXT[n] = { stopp: `Stopp ${i + 1} von ${FRAGEN.length}`, frage: S.frage, gut: [GENAU, S.gut], ...(S.dann && { dann: S.dann }), ...(S.ende && { ende: S.ende }), hilfen: FRAGEN.flatMap(q => [STELLE[q].gut, ...Object.values(STELLE[q].falsch)]) }; }); // alle Hinweise überall, dann ist die Leiste an jeder Stelle gleich hoch
  const KNOEPFE = [['Nach hinten schauen', 'schauen'], ['Handzeichen links', 'links'], ['Handzeichen rechts', 'rechts'], ['Anhalten', 'anhalten'], ['Weiterfahren', 'weiter']];
  // Blicke unterwegs: [von, bis, Grad] in Sekunden der Fahrt, minus = links. Die Fahrt läuft immer gleich ab
  const UNTERWEGS = [[1.8, 2.7, -55], [24, 24.9, -122], [43.4, 45.2, -58], [47.9, 48.8, 122], [52.2, 52.8, -60], [52.8, 53.3, 60], [67.5, 68.5, -122], [74.2, 76.4, 58], [77.8, 78.9, -122], [81.7, 82.6, -122]];

  // ---------- Szene und Karte
  const K = { station: { x: START_ORT().x * M - 0.5, y: 0.75, z: START_ORT().y * M, az: -50, el: 13, halb: 2.1, fov: 40, breit: 1.35 } };
  const buehne = document.getElementById('buehne'), s = new RadlPlatzSzene(buehne), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, sagen, weich, misch, antworten, auflage } = U, k = new RadlFahrtKarte(buehne);
  function START_ORT() { return new Fahrt().fuchs.u.ort; }
  s.ueberzug = () => { if (k.el.style.visibility !== 'visible') return; k.rahmen(innerWidth, innerHeight - unten); k.male(); if (nachruecken) nachruecken(); };
  function sichtbar(t) { k.el.style.visibility = t > 0 ? 'visible' : 'hidden'; k.el.style.opacity = t; s.verdeckt = t >= 1; }
  let f = null, steht = null, nachruecken = null, ziel = null, ZEIT = null, fehler = new Set(), nebenbei = null, tempo = 1, unten = 0; const leiste = () => RadlStation.rand().unten; // unten: so viel verdeckt die Leiste gerade, gleitet mit

  // ---------- Kamera über der Karte. Neben dem Fuchs ist nie mehr zu sehen, als WEIT in uebungsfahrt-platz.js erlaubt
  const platz = () => [innerWidth, innerHeight - leiste()];
  const nah = () => { const [w, h] = platz(); return Math.max(w / 690, h / 480, Math.min(w / 300, h / Math.min(262, Math.max(200, h * 0.52)))); };
  const GANZ = () => { const [w, h] = platz(); return { x: 14, y: -22, masstab: Math.min(w / 690, h / 500), dreh: 0 }; };
  const amFuchs = () => { const u = f.fuchs.u.ort; return { x: u.x + u.dx * 42, y: u.y + u.dy * 42, masstab: nah(), dreh: 0 }; };
  const anStelle = n => { const u = n === 'start' ? f.fuchs.u.ort : ORT[n], [dx, dy] = STELLE[n].mitte; return { x: u.x + dx, y: u.y + dy, masstab: nah(), dreh: 0 }; };
  const zwischen = (a, b, t) => ({ x: misch(a.x, b.x, t), y: misch(a.y, b.y, t), masstab: a.masstab * (b.masstab / a.masstab) ** t, dreh: misch(a.dreh, b.dreh, t) });
  const schwenk = (hin, sek) => { const a = { ...k.sicht }, u = unten; return lauf(sek, t => { unten = misch(u, leiste(), weich(t)); k.sicht = zwischen(a, hin(), weich(t)); }); };
  let ORT = null; // wo der Fuchs an jeder Stelle steht, einmal vorweg gerechnet
  function vorweg() { const p = new Fahrt(); ORT = {}; for (const n of NAMEN) { p.vor(n); ORT[n] = { ...p.fuchs.u.ort }; } ZEIT = { ...p.wann }; }
  addEventListener('resize', () => setTimeout(() => { if (ziel && !U.anzahl) { unten = leiste(); k.sicht = ziel(); U.zeichnen(); } }));

  // ---------- Fahren: rechnet in festen Schritten, damit die Fahrt jedes Mal gleich ist
  function schritte(dt, bis) { k.rest += dt; while (k.rest >= 1 / 60) { k.rest -= 1 / 60; f.schritt(1 / 60); if (bis && f.stelle(bis)) { k.rest = 0; return true; } } return false; }
  async function reise(bis, tun = () => {}) {
    const hin = () => STELLE[bis] ? anStelle(bis) : amFuchs(), ende = ZEIT[bis]; let alt = 0, uhr = 0; steht = null; k.leer(); ziel = null; f.los();
    await lauf(240, t => {
      const dt = (t - alt) * 240; alt = t;
      if (dt > 5) { f.vor(bis); k.rest = 0; k.kopf = k.arm = null; k.sicht = hin(); unten = leiste(); k.zeige(f); tun(); return true; }
      uhr += dt; const noch = ende - f.zeit, wartet = f.fuchs.u.v < 3 && uhr > 0.8; tempo += ((wartet ? 1.8 : 1.25) - tempo) * Math.min(1, dt * 3);
      const da = schritte(dt * tempo * Math.min(1, 0.1 + uhr / 0.5) * Math.min(1, 0.12 + noch / 0.8), bis), b = UNTERWEGS.find(([v, w]) => f.zeit > v && f.zeit < w); k.kopf = (k.kopf || 0) + ((b ? b[2] : 0) - (k.kopf || 0)) * Math.min(1, dt * 9); if (k.arm != null && uhr > 0.3) k.arm = null;
      k.sicht = zwischen(k.sicht, zwischen(amFuchs(), hin(), weich(1.15 - noch / 2.6)), 1 - Math.exp(-dt * 2.6 * Math.min(1, uhr))); k.zeige(f); tun(); return da;
    }); steht = bis;
  }
  function herstellen(n) { // Fuchs und Verkehr stehen genau so da wie beim ersten Mal, auch nach den Pfeilen
    if (steht === n && f) return; f = new Fahrt(); if (n !== 'start') f.vor(n); steht = n; k.rest = 0; k.kopf = k.arm = null; k.zeige(f); unten = leiste(); k.sicht = anStelle(n);
  }
  function nebenher(tun) { // Verkehr, der im Hintergrund weiterfährt
    const ich = nebenbei = {}; let alt = performance.now(); if (U.ruhig) return;
    requestAnimationFrame(function bild(jetzt) { if (nebenbei !== ich) return; tun(Math.max(0, Math.min(0.1, (jetzt - alt) / 1000))); alt = jetzt; U.zeichnen(); requestAnimationFrame(bild); });
  }

  // ---------- Der ganze Platz mit der Strecke
  let STRECKE = null; const strecke = () => { if (STRECKE) return STRECKE; const p = new Fahrt(), l = []; p.los(); p.verkehr.alle.filter(u => u !== p.fuchs.u).forEach(u => p.verkehr.weg(u)); p.raeder = []; p.plan = []; for (let i = 0; i < 9000 && !p.stelle('ziel'); i++) { p.schritt(1 / 60); const { x, y } = p.fuchs.u.ort, z = l[l.length - 1]; if (!z || Math.hypot(x - z[0], y - z[1]) > 3) l.push([x, y]); } return STRECKE = l; };
  function treiben() { f = new Fahrt(); f.verkehr.weg(f.fuchs.u); steht = null; k.rest = 0; k.kopf = k.arm = null; k.zeige(f); } // alle fahren, nur der Fuchs steht noch
  async function runde() {
    fehler = new Set(); U.beginn('runde'); if (!f || steht !== 'treiben') { treiben(); steht = 'treiben'; } k.leer(); k.nurFuchs = 1; ziel = GANZ; sichtbar(1); k.sicht = GANZ();
    nebenher(dt => { schritte(dt); k.zeige(f); }); const los = new Promise(gut => { U.knoepfe([['Losfahren', 1]], gut); antworten.firstChild.className = 'knopf'; U.messen(); }); unten = leiste(); k.sicht = GANZ();
    const p = strecke(); await lauf(0.3); lauf(3.4, t => { k.runde(p, Math.max(0.01, weich(t))); }); await los; RadlTon.tipp(); k.runde(p, 1); await U.geschafft('runde', true);
  }

  // ---------- Eine Stelle: Bild steht, Frage, Antwort, weiterfahren bis zur nächsten
  const bilderDa = Promise.all(s.laedt).then(() => { s.schatten(); const X = -70 * M, Z = 14 * M, hand = { x: X + 0.05, y: 1.4, z: Z, az: -90, el: 20, halb: 1.12, fov: 24, breit: 1 }, pose = (o, kam = hand) => s.karte(() => s.stelle({ ...RadlStationsSzene.RUHE, x: X, z: Z, dreh: 0, fuss: 0, ...o }), kam, 236, 150);
    const UNTEN = { x: -20 * M, z: 166 * M }, seite = { x: UNTEN.x + 0.3, y: 1.04, z: UNTEN.z, az: 0, el: 12, halb: 1.42, fov: 40, breit: 1 }, los = pose({ ...UNTEN, fuss: 0, weg: 0.6 }, seite), g = los.getContext('2d'), P = (x, y) => [x * los.width / 100, y * los.height / 100];
    g.beginPath(); for (const p of [[73, 62], [83, 62], [83, 52], [97, 69], [83, 86], [83, 76], [73, 76]]) g.lineTo(...P(...p)); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#11b4c8'; g.fill(); // Pfeil: Er fährt
    const b = { schauen: pose({ blick: -122 }, { ...hand, az: -112, el: 22, z: Z - 0.05 }), links: pose({ links: 1 }), rechts: pose({ rechts: 1 }), anhalten: pose({ ...UNTEN, fuss: 1 }, seite), weiter: los }; standort(); return b; });
  let BILDER = null; bilderDa.then(b => { BILDER = b; U.zeichnen(); });
  const armHeben = (seite, sek = 0.25) => { k.arm = seite; return lauf(sek); }, schauen = async (grad, halten = 0.9) => { const a = k.kopf || 0; await lauf(0.35, t => { k.kopf = misch(a, grad, weich(t)); }); await lauf(halten); };
  const falsch = (n, wert, knopf) => { fehler.add(STELLE[n].station); if (knopf) U.blass(knopf); U.hinweis(STELLE[n].falsch[wert]); };
  function seiten() { // Schilder „links“ und „rechts“ neben dem Fuchs
    U.aufsBild('<p class="seite">links</p><p class="seite">rechts</p>', () => {}); nachruecken = () => { const o = f.fuchs.u.ort; if (auflage.children.length < 2) { nachruecken = null; return; } [-1, 1].forEach((q, i) => U.stelle(auflage.children[i], k.aufSchirm(o.x - o.dy * q * 46 - o.dx * 14, o.y + o.dx * q * 46 - o.dy * 14))); };
  }
  async function ausFuchssicht(n) { // Von oben sind rechts und links schwer: Das Bild dreht sich, bis der Fuchs nach oben fährt
    const S = STELLE[n], o = f.fuchs.u.ort, dreh = -Math.atan2(o.dx, -o.dy) / G; if (S.gelb && !k.felder.firstChild) k.feld(S.gelb); seiten(); ziel = () => ({ ...anStelle(n), dreh }); await schwenk(ziel, 0.9);
  }
  async function stelle(n) {
    const S = STELLE[n], T = TEXT[n], erst = S.zuerst || S.darf; if (!BILDER) await bilderDa; U.beginn(n); let schon = false, bereit = false, gut; const antwort = new Promise(g => { gut = g; });
    U.bilder(KNOEPFE.map(([name, w]) => [name, w, BILDER[w]]), async (wert, kn) => {
      if (!bereit) return;
      if (!schon && wert === erst) { // erster von zwei Schritten
        schon = true; bereit = false; U.nummer(kn); RadlTon.tipp(); for (const b of antworten.children) b.classList.remove('blass'); if (wert === 'schauen') await schauen(-122, 0.8); else await armHeben(-1, 0.5);
        sagen(T.dann); if (wert === 'schauen') await schauen(0, 0); bereit = true; return;
      }
      const fehlt = S.zuerst && !schon; if (wert !== S.richtig || fehlt) { falsch(n, wert, fehlt || wert === erst ? null : kn); if (S.drehen === wert) ausFuchssicht(n); return; }
      bereit = false; U.richtig(kn); if (schon) U.nummer(kn); sagen(T.gut, true); gut(wert);
    });
    const ausRunde = n === 'start' && steht === 'treiben'; if (ausRunde) k.nurFuchs = 0; else k.nurFuchs = 1; k.leer(); sichtbar(1); ziel = () => anStelle(n);
    if (ausRunde) { const zu = schwenk(ziel, 1.1); await lauf(0.35); const { sicht } = k, u = unten; herstellen(n); k.sicht = sicht; unten = u; k.nurFuchs = 1; await zu; }
    else { herstellen(n); if (Math.hypot(k.sicht.x - ziel().x, k.sicht.y - ziel().y) > 1 || k.sicht.dreh || Math.abs(unten - leiste()) > 1) schwenk(ziel, 0.5); }
    k.weg(f, S.pfeil); bereit = true; const knopf = await antwort;
    if (S.gelb && !k.felder.firstChild) { k.feld(S.gelb); seiten(); }
    if (n === 'start') { await schauen(-122, 0.9); await schauen(0, 0); await armHeben(-1, 0.7); } else if (knopf === 'links' || knopf === 'rechts') await armHeben(knopf === 'links' ? -1 : 1, 0.7); else await lauf(knopf === 'weiter' ? 0.5 : 0.3);
    await weiterfahren(n);
  }
  async function weiterfahren(n, tun) {
    const danach = FRAGEN[FRAGEN.indexOf(n) + 1] || 'ziel'; if (U.ruhig) { await U.geschafft(n); return; } // „Bewegung reduzieren“: Die Erklärung bleibt stehen, bis jemand auf den Pfeil tippt
    nachruecken = null; U.aufsBild(''); await reise(danach, tun); await U.geschafft(n, true);
  }
  async function radweg(n) { // zwei Wege zum Antippen
    const T = TEXT[n]; U.beginn(n); sichtbar(1); k.nurFuchs = 1; ziel = () => anStelle(n); herstellen(n); k.leer(); const u = f.fuchs.u, V = RadlVerkehr, a = u.s + u.typ.laenge / 2 + 6, bei = q => V.punktBei(u.weg, a + q), A = [], B = [];
    for (let i = 0; i <= 40; i++) { const p = bei(i * 2.8), q = bei(0); A.push([p.x, p.y]); B.push([q.x - i * 2.8, q.y]); } const { pfeilForm } = RadlKarte, zeichne = (p, name) => { const w = V.mitLaenge(p); return k.pfeil(pfeilForm(w, name === 'b' ? 26 : 20, w.laenge), name); }, pa = zeichne(A, 'a'), pb = zeichne(B, 'b');
    antworten.replaceChildren(); U.messen(); if (!U.ruhig) schwenk(ziel, 0.4);
    U.aufsBild('<button class="abc" data-wert="A" aria-label="Weg A">A</button><button class="abc" data-wert="B" aria-label="Weg B">B</button>', () => {}); const enden = [A[40], B[40]]; nachruecken = () => { if (auflage.children.length < 2) { nachruecken = null; return; } const q = enden.map(p => k.aufSchirm(p[0] - 14, p[1])), halb = auflage.firstChild.offsetHeight / 2 + 3, m = (q[0].y + q[1].y) / 2, [o, z] = q[0].y < q[1].y ? [0, 1] : [1, 0]; if (Math.abs(q[0].y - q[1].y) < 2 * halb) { q[o].y = m - halb; q[z].y = m + halb; } q.forEach((p, i) => U.stelle(auflage.children[i], p)); };
    U.zeichnen(); await new Promise(gut => { for (const kn of auflage.children) kn.onclick = () => { if (kn.dataset.wert === 'A') { gut(); return; } fehler.add(STELLE[n].station); kn.classList.add('blass'); pb.style.opacity = 0.35; U.hinweis(STELLE[n].falsch.B); }; });
    const p = auflage.firstChild; U.haken(p.offsetLeft, p.offsetTop); U.angefangen(); pb.style.opacity = 0; auflage.children[1].remove(); p.remove(); sagen(T.gut, true); await lauf(0.7); pa.remove(); let gesagt = false;
    await weiterfahren(n, () => { if (!gesagt && f.zeit > 67.2 && f.zeit < 72) { gesagt = true; sagen(T.ende); } });
  }

  // ---------- Ende: alle fahren weiter. Dazu die Stationen, die zu den Fehlern passen
  async function fahrt() {
    const liste = [...fehler].sort((a, b) => a - b).map(nr => RadlStationen.find(st => st.nr === nr)); sichtbar(1); k.nurFuchs = 1; if (!f || steht !== 'ziel') { f = new Fahrt().vor('ziel'); steht = 'ziel'; k.zeige(f); k.sicht = amFuchs(); } k.leer(); k.kopf = k.arm = null; ziel = GANZ;
    if (liste.length) U.aufsBild(`<nav class="nachholen" aria-label="Stationen zum Üben"><h2>Das kannst du noch üben:</h2>${liste.map(st => `<a href="${st.seite}"><b>${st.nr}</b>${st.name}</a>`).join('')}</nav>`); nebenher(dt => { schritte(dt); k.zeige(f); }); steht = null; await schwenk(GANZ, 2);
  }

  // ---------- Beim Öffnen und Kamerafahrt nach oben
  function standort() { const o = START_ORT(); s.ort(o.x, o.y, Math.atan2(o.dy, o.dx) / G); }
  function standbild() { nebenbei = null; standort(); sichtbar(0); k.leer(); }
  async function vorspann() {
    nebenbei = null; vorweg(); standort(); sichtbar(0); treiben(); steht = 'treiben'; const [, h] = [innerWidth, innerHeight - RadlStation.rand().unten], g = Math.min(innerWidth / 690, h / 500), fov = 26; unten = leiste();
    const oben = { x: 14 * M, y: 0, z: -22 * M, az: 0, el: 88.5, halb: h / 2 / g * M, fov, breit: 0.01 }; lauf(3.6, t => { if (t > 0.92) { k.sicht = GANZ(); sichtbar(Math.min(0.999, (t - 0.92) / 0.08)); } });
    await U.flug(oben, 3.6, { az: -28, el: 46, halb: 7, x: START_ORT().x * M - 3, z: START_ORT().y * M + 2 }); k.sicht = GANZ(); sichtbar(1);
  }
  const mit = (tun, fuenf) => async n => { if (!ZEIT) vorweg(); nebenbei = null; nachruecken = null; document.body.classList.toggle('selbst', !!fuenf); await tun(n); };
  if (window.radlFilm) window.radlUebungsfahrt = { get da() { return !!BILDER; }, U, k, s, STELLE, TEXT, get f() { return f; }, get steht() { return steht; } };
  U.starten({ standbild, vorspann, schritte: Object.fromEntries([['runde', mit(runde)], ...FRAGEN.map(n => [n, n === 'radweg' ? mit(radweg) : mit(stelle, true)]), ['ende', mit(n => U.ende(n, fahrt))]]) });
  RadlSchilderwelt.laden(['205', '215', '206', '301', '306', '350-10', '237']).then(() => { s.schilder(); U.zeichnen(); });
})();
