/* Station 12 Radwege. Hier stehen Texte und Ablauf. Motor ist gefuehrt.js, Rahmen station.js, Straßen radwege-szene.js.
   Die blauen Schilder gehören zu Station 6 und werden hier nicht wiederholt, der Lastwagen und der tote Winkel gehören zu Station 13.
   Kern: Auf dem Radweg hat der Fuchs Vorrang, aber andere können ihn übersehen. Endet der Radweg, haben die anderen Vorrang.
   anfahrt     Vorspann: Fahrt auf dem Radweg, ein blaues Auto überholt und blinkt rechts. Sie endet beim Bild der ersten Frage
   rollt, steht      gleiche Lage, gleiche Frage, nur das Auto rollt einmal und wartet einmal
   gegen, fuer       Radweg auf der linken Seite: Das Schild zeigt einmal zu den Entgegenkommenden und einmal zum Fuchs
   ausfahrt    auf dem linken Radweg: Wohin schaut der Autofahrer zuerst?
   radende     Wer fährt zuerst? Danach macht der Fuchs vor, wie er auf die Straße fährt
   gehweg      Straße ohne Radweg: Wer darf auf dem Gehweg fahren? Thomas, 26.12.2026: Das gehört zu dieser Station
   suche       ohne Hilfen: drei Stellen auf dem ganzen Weg finden
   Fachlich: § 2 Abs. 4 StVO (linke Radwege), § 9 Abs. 3 (Abbiegende lassen Fahrräder durchfahren), § 10 (Ausfahrt, vom Radweg auf die Fahrbahn), § 2 Abs. 5 (Kinder auf dem Gehweg) */
(function () {
  'use strict';
  const { MITTE, AUSFAHRT, ENDE, BEGINN } = RadlRadwegeSzene, { Weg } = RadlLinks, $ = id => document.getElementById(id);

  // ---------- Texte
  const GENAU = 'Genau.', BIEGT = ['Was macht der Fuchs jetzt?', 'Schau genau auf das blaue Auto.'], WO = ['Wo fährt der Fuchs weiter?', 'Schau, wohin das Schild zeigt.'];
  const TEXT = {
    rollt: { stopp: 'Ein Auto biegt ab. 1 von 2', frage: BIEGT, hilfe: { weiter: 'Bewegt sich das blaue Auto noch? Wohin möchte es fahren?' }, gut: [GENAU, 'Der Fuchs hat Vorrang. Der Autofahrer hat ihn aber vielleicht nicht gesehen. Deshalb bremst der Fuchs.'] },
    steht: { stopp: 'Ein Auto biegt ab. 2 von 2', frage: BIEGT, hilfe: { bremst: 'Bewegt sich das blaue Auto noch? Schau auch auf seine Rücklichter.' }, gut: [GENAU, 'Das Auto wartet und der Fuchs hat Vorrang. Er fährt weiter und behält das Auto im Blick.'] },
    gegen: { stopp: 'Radweg auf der linken Seite. 1 von 2', frage: WO, hilfe: { links: 'Du siehst das Schild von hinten. Für wen ist es gedacht?' }, gut: [GENAU, 'Das Schild zeigt zu denen, die dem Fuchs entgegenkommen. Deshalb fährt er rechts auf der Fahrbahn weiter.'] },
    fuer: { stopp: 'Radweg auf der linken Seite. 2 von 2', frage: WO, hilfe: { rechts: 'Vergleiche mit der letzten Straße. Zu wem zeigt das Schild jetzt?' }, gut: [GENAU, 'Das Schild zeigt zum Fuchs. Er muss auf dem linken Radweg fahren. Zur Sicherheit steigt er ab und schiebt über die Straße.'] },
    ausfahrt: { stopp: 'Eine Ausfahrt', frage: ['Wohin schaut der Autofahrer?', 'Er möchte auf die Straße fahren und achtet auf das rote Auto. Tippe auf A oder B.'], hilfe: { b: 'Suche das rote Auto. Von welcher Seite kommt es?' }, gut: [GENAU, 'Das weiße Auto muss den Fuchs vorbeilassen. Der Fahrer schaut aber zum roten Auto. Deshalb hält der Fuchs lieber an.'] },
    radende: { stopp: 'Der Radweg endet', frage: ['Wer fährt zuerst?', 'Hier hört der Radweg auf. Von hinten kommt ein rotes Auto.'], hilfe: { fuchs: 'Der Fuchs fährt vom Radweg auf die Straße. Wer ist dort schon unterwegs?' }, gut: [GENAU, 'Das rote Auto hat Vorrang. Der Fuchs wartet, schaut über die linke Schulter, gibt links ein Handzeichen und fährt los.'] },
    gehweg: { stopp: 'Kein Radweg', frage: ['Wer darf hier auf dem Gehweg fahren?', 'Lena ist 9 Jahre alt, Tom ist 10 Jahre alt.'], hilfe: { tom: 'Auf dem Gehweg dürfen nur jüngere Kinder fahren. Wie alt sind die beiden?', beide: 'Die Regel gilt bis zum zehnten Geburtstag. Wer hat ihn schon gefeiert?' }, gut: [GENAU, 'Mit 8 oder 9 Jahren darf man auch auf dem Gehweg fahren. Ab 10 Jahren fährt man auf der Fahrbahn.'] },
    suche: { stopp: 'Der ganze Weg', frage: ['Wo muss der Fuchs besonders aufpassen?', 'Auf seinem Radweg gibt es drei solche Stellen. Tippe sie an.'],
      hilfe: { 2: 'Schau dir diese Stelle an: Kann hier ein Auto über den Radweg fahren?', 4: 'Schau dir diese Stelle an: Kann hier ein Auto über den Radweg fahren?' },
      eins: { 1: [GENAU, 'Das blaue Auto biegt ab. Es fährt gleich über den Radweg.'], 3: [GENAU, 'Aus der Ausfahrt kommt ein Auto. Es muss über den Radweg fahren.'], 5: [GENAU, 'Hier endet der Radweg. Der Fuchs muss die Autos auf der Straße vorlassen.'] } },
    ende: { frage: ['Geschafft', 'Auch wenn du Vorrang hast: Schau immer, ob die anderen dich sehen.'] }
  };
  for (const T of Object.values(TEXT)) T.hilfen = Object.values(T.hilfe || {}); TEXT.suche.hilfen.push(...Object.values(TEXT.suche.eins).map(p => p[1]));

  // ---------- Kamera: x, y, z Ziel, az Richtung (0 = von Süden, also hinter dem Fuchs, 90 = von Osten), el Höhe in Grad, halb = halbe Bildhöhe in Metern
  const hoch = () => innerWidth < innerHeight, klein = () => hoch() && innerHeight < 740; // klein: kurzes Handy
  const K = {
    station: { x: 6.2, y: 1.1, z: 7, az: -12, el: 15, halb: 4.6, fov: 34, breit: 1.35 },
    abbiegen: () => ({ x: hoch() ? 3.6 : 3.4, y: 0.6, z: 6.8, az: 4, el: 28, halb: hoch() ? 6.6 : 5.9, fov: 34, breit: hoch() ? 0.9 : 1.3 }),
    links: () => ({ x: hoch() ? -2.2 : -1.7, y: 1, z: 26.6, az: hoch() ? 2 : 5, el: 20, halb: hoch() ? 5.2 : 4.7, fov: 36, breit: klein() ? 1.75 : hoch() ? 1.42 : 1.3 }),
    ausfahrt: () => ({ x: hoch() ? -5.2 : -5.4, y: 0.2, z: hoch() ? -0.6 : 0.1, az: 6, el: 46, halb: hoch() ? 9.6 : 8.6, fov: 32, breit: hoch() ? 0.8 : 1.3 }),
    radende: () => ({ x: hoch() ? 3.2 : 3.4, y: 0.2, z: hoch() ? -23.5 : -22.2, az: -16, el: 34, halb: hoch() ? 9.2 : 7.4, fov: 32, breit: hoch() ? 0.72 : 1.3 }),
    zeichen: () => ({ x: 3.4, y: 0.7, z: -30.4, az: -14, el: 22, halb: hoch() ? 4.4 : 3.6, fov: 32, breit: hoch() ? 0.9 : 1.3 }),
    gehweg: () => ({ x: hoch() ? 3 : 3.2, y: klein() ? 1.5 : 0.8, z: 4.2, az: 0, el: 24, halb: hoch() ? 5.4 : 4.6, fov: 36, breit: klein() ? 1.25 : hoch() ? 0.95 : 1.3 }),
    suche: () => hoch() && !klein() ? { x: 4.4, y: 0, z: -10.5, az: 0, el: 60, halb: 25, fov: 26, breit: 0.42 } : { x: 3.2, y: 0, z: klein() ? -11.5 : -9.2, az: 90, el: 52, halb: 11, fov: 26, breit: klein() ? 2.55 : 2.5 } // auf kurzen Handys liegt der Weg quer, sonst wird es unter der Leiste zu eng
  };
  const folgt = (x, z, mehr) => ({ x: x * 0.6 + 0.9, y: 1, z: z - 3.6, az: 0, el: 19, halb: 4, fov: 36, breit: hoch() ? 0.95 : 1.3, ...mehr });
  const s = new RadlRadwegeSzene($('buehne')), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, flug, sagen, weich, misch, strecke, auflage, bewege } = U, RUHE = RadlStationsSzene.RUHE;
  const laden = () => RadlSchilderwelt.laden(['205', '237', '301']).then(() => true, () => false); let geladen = false, da = laden(); da.then(gut => { geladen = gut; if (gut && !RadlStation.uebt) { standbild(); U.zeichnen(); } });
  let dran = 0; const buehne = $('buehne'), ANFANG = buehne.getAttribute('aria-label'), beschreiben = text => buehne.setAttribute('aria-label', text);
  const bereit = async () => { const ich = dran; if (!await da) geladen = await (da = laden()); return ich === dran; }; // Fehlen die Schilder, wird noch einmal geladen
  function blende(tun, sek = 0.6) { U.zeichnen(); const c = document.createElement('canvas'), d = s.r.domElement; c.width = d.width; c.height = d.height; c.className = 'blende'; c.getContext('2d').drawImage(d, 0, 0); buehne.append(c); tun(); U.zeichnen(); return lauf(sek, t => { c.style.opacity = 1 - weich(t); }).then(() => c.remove()); }
  const sicht = k => { U.sicht = { k, ...RadlStation.rand() }; }, nachruecken = k => flug(k, 0.4); // Mit den Antworten wird die Leiste höher, das Bild rückt nach

  // ---------- Fuchs und Autos
  const fuchs = (x, z, mehr) => s.stelle({ x, z, dreh: 90, weg: -z, y: s.ebene(x, z) - 0.03, ...mehr });
  const aufWeg = (w, m, mehr) => { const p = w.bei(m); s.stelle({ ...p, weg: m, y: s.ebene(p.x, p.z) - 0.03, ...mehr }); return p; };
  const auto = (name, w, m, brems = false) => { const p = w.bei(m); s.fahr(name, p.x, p.z, p.dreh, brems); return p; };
  const blinkt = (name, m, von, halt) => s.blinken(s.autos[name].g, m, null, [von, 999], halt); // blinkt rechts, beim Halt leuchtet der Blinker
  const SPUR = 1.65, BOGEN = Weg([[SPUR, 70], [SPUR, SPUR], [60, SPUR]], 5), ROLLT = 63.6, WARTET = 66.2, VOR = 12.4, HALT = 5.9; // Meter des blauen Autos auf seinem Weg, Orte des Fuchses
  const ort = (wo, wie) => { s.platz(wo); if (geladen) s.beschildert(wie); };
  const frage = (T, liste, gut, k) => new Promise(fertig => { U.knoepfe(liste, (w, b) => { if (w !== gut) { U.blass(b); U.hinweis(T.hilfe[w]); return; } U.richtig(b); sagen(T.gut, true); fertig(); }); nachruecken(k); });
  const ruheWort = (text, x, y, z, immer) => { if (!U.ruhig && !immer) return; U.aufsBild(`<b class="wortschild">${text}</b>`, () => U.stelle(auflage.firstChild, s.aufSchirm(x, y, z))); }; // Ohne Bewegung sieht man nicht, ob das Auto rollt

  // ---------- 1 und 2: Ein Auto biegt ab
  function solange(bis) { // Während der Frage blinkt das Auto weiter und rollt langsam von ROLLT nach bis. Danach beginnt das Bild von vorn, sonst stünde das Auto. Gibt eine Funktion zurück, die es anhält und sagt, wo es ist
    const rollt = bis !== WARTET, von = rollt ? ROLLT : WARTET; let an = true, m = von; const hier = dran, gilt = () => an && hier === dran, setzen = () => auto('vorn', BOGEN, m, !rollt);
    (async () => {
      for (let eilig = U.ruhig; gilt() && !eilig;) {
        let vorher = 0; await lauf(8, t => { if (t - vorher > 0.3) eilig = true; vorher = t; if (!gilt()) return; m = misch(von, bis, t); setzen(); s.blinken(s.autos.vorn.g, 64 * t + 1, null, [0, 999], 1); }); // eilig: Der Pfeil weiter hat die Bewegung beendet, der nächste Tipp führt zum nächsten Schritt
        if (gilt() && rollt) await blende(() => { m = von; setzen(); blinkt('vorn', m, 40, von); }, eilig ? 0.01 : 0.5); if (gilt() && eilig && rollt) ruheWort('Auto rollt', SPUR, 2.4, 6, true);
      }
    })();
    return () => { an = false; return m; };
  }
  function anlauf(bis, brems) { // Der Fuchs fährt auf dem Radweg, das blaue Auto überholt ihn, blinkt und biegt zur Seitenstraße ein
    return lauf(7, t => {
      const z = misch(VOR + 26, VOR, 1 - (1 - t) ** 1.5), m = misch(12, bis, 1 - (1 - t) ** (brems ? 2 : 1.6)); fuchs(MITTE.rad, z); auto('vorn', BOGEN, m, brems && t > 0.6); blinkt('vorn', m, 40, bis);
      const w = weich((t - 0.45) / 0.55), a = folgt(MITTE.rad, z), b = K.abbiegen(); sicht(Object.fromEntries(Object.keys(b).map(n => [n, misch(a[n], b[n], w)])));
    });
  }
  const strasse = () => { ort('rechts'); s.stelle({ ...RUHE, fuss: 0 }); fuchs(MITTE.rad, VOR + 26); auto('vorn', BOGEN, 12); sicht(folgt(MITTE.rad, VOR + 26)); };
  async function anfahrt() { if (!await bereit()) return; beschreiben('Der Fuchs fährt auf dem Radweg. Links neben ihm überholt ein blaues Auto, blinkt rechts und fährt auf eine Seitenstraße zu'); await blende(() => { s.wegraeumen(); strasse(); }); await anlauf(ROLLT, false); }
  async function rollt(name) {
    if (!await bereit()) return; const T = TEXT[name]; U.beginn(name, {}); ort('rechts'); s.stelle({ fuss: 0 }); fuchs(MITTE.rad, VOR); auto('vorn', BOGEN, ROLLT); blinkt('vorn', ROLLT, 40, ROLLT); flug(K.abbiegen, 0.4); ruheWort('Auto rollt', SPUR, 2.4, 6); const halt = solange(65.9);
    beschreiben('Der Fuchs ist auf dem Radweg kurz vor einer Seitenstraße. Links neben ihm ist ein blaues Auto. Es blinkt rechts und rollt weiter');
    await frage(T, [['Er fährt weiter', 'weiter'], ['Er bremst', 'bremst']], 'bremst', K.abbiegen); const von = halt(); U.aufsBild(''); beschreiben('Der Fuchs hält vor der Seitenstraße. Das blaue Auto biegt vor ihm ab und fährt über den Radweg');
    await lauf(4.4, t => { const m = misch(von, 96, t * (0.45 + 0.55 * t)); fuchs(MITTE.rad, misch(VOR, HALT, 1 - (1 - Math.min(1, t * 1.6)) ** 2), { fuss: weich((t - 0.5) * 6) }); auto('vorn', BOGEN, m); blinkt('vorn', m, 40, ROLLT); if (m > 74) s.blinken(s.autos.vorn.g); });
    await lauf(0.5); beschreiben('Der Weg ist frei. Der Fuchs fährt über die Seitenstraße'); await lauf(4, t => fuchs(MITTE.rad, misch(HALT, -11, t * t * (1.7 - 0.7 * t)), { fuss: 1 - weich(t * 9) })); await U.geschafft(name);
  }
  async function steht(name) {
    if (!await bereit()) return; const T = TEXT[name]; beschreiben('Der Fuchs fährt auf dem Radweg auf eine Seitenstraße zu. Ein blaues Auto überholt ihn und blinkt rechts'); await blende(() => { U.beginn(name, {}); strasse(); }); await anlauf(WARTET, true); ruheWort('Auto steht', SPUR + 0.6, 2.4, 4); const halt = solange(WARTET);
    beschreiben('Der Fuchs ist auf dem Radweg kurz vor einer Seitenstraße. Das blaue Auto blinkt rechts. Es steht mit leuchtenden Bremslichtern vor dem Radweg');
    await frage(T, [['Er fährt weiter', 'weiter'], ['Er bremst', 'bremst']], 'weiter', K.abbiegen); halt(); blinkt('vorn', WARTET, 40, WARTET); U.aufsBild(''); beschreiben('Das blaue Auto wartet. Der Fuchs fährt vor ihm über die Seitenstraße');
    await lauf(4.6, t => { const z = misch(VOR, -9, t * t * (1.7 - 0.7 * t)); fuchs(MITTE.rad, z, { blick: -35 * weich(t * 4) * (1 - weich((t - 0.6) * 5)) }); });
    await lauf(3.4, t => { const m = misch(WARTET, 98, t * t); fuchs(MITTE.rad, misch(-9, -24, t)); auto('vorn', BOGEN, m); blinkt('vorn', m, 40, WARTET); if (m > 74) s.blinken(s.autos.vorn.g); }); await U.geschafft(name);
  }

  // ---------- 3 und 4: Radweg auf der linken Seite
  const START = 31.4;
  async function linkerWeg(name) {
    if (!await bereit()) return; const T = TEXT[name], gut = name === 'gegen' ? 'rechts' : 'links';
    await blende(() => { U.beginn(name, { fuss: 0 }); ort('links', name); fuchs(MITTE.strasse, START + 11); sicht({ ...K.links(), z: 36 }); });
    beschreiben('Der Fuchs fährt rechts auf der Straße. Auf der linken Seite beginnt ein roter Radweg. Daneben steht ein rundes Schild. ' + (name === 'gegen' ? 'Man sieht nur seine graue Rückseite' : 'Es zeigt zum Fuchs: blauer Kreis mit weißem Fahrrad'));
    flug(K.links, 2.6); await lauf(2.8, t => fuchs(MITTE.strasse, misch(START + 11, START, 1 - (1 - t) ** 2), { fuss: weich((t - 0.8) * 5) }));
    await frage(T, [['Auf dem Radweg', 'links'], ['Auf der Fahrbahn', 'rechts']], gut, K.links); await lauf(0.5);
    if (gut === 'rechts') { beschreiben('Der Fuchs fährt rechts auf der Fahrbahn weiter'); await lauf(5, t => { const z = misch(START, 8, t * t * (1.7 - 0.7 * t)); fuchs(MITTE.strasse, z, { fuss: 1 - weich(t * 8) }); sicht({ ...K.links(), z: 26.6 + (z - START) * 0.8 * weich(t * 2) }); }); return U.geschafft(name); }
    beschreiben('Der Fuchs hält gegenüber vom Anfang des Radwegs, steigt ab, schaut nach links und rechts und schiebt über die Straße zum Radweg'); const QUER = BEGINN - 0.1, w = Weg([[MITTE.strasse, QUER], [MITTE.strasse, BEGINN - 1.8], [MITTE.links, BEGINN - 1.8], [MITTE.links, 19]], 1.6), mit = z => sicht({ ...K.links(), x: misch(K.links().x, -2.6, weich((START - z) / 9)), z: 26.6 + (z - START) * 0.45 });
    await lauf(2.4, t => { const z = misch(START, QUER, strecke(t, 0.3, 0.5)); fuchs(MITTE.strasse, z, { fuss: Math.max(1 - weich(t * 8), weich((t - 0.85) * 7)) }); mit(z); }); await lauf(1.2, t => s.stelle({ ab: t })); s.stelle({ ab: 1, fuss: 0 });
    for (const b of [-70, 70, -70]) { await bewege(0.4, { blick: b }); await lauf(0.35); } await bewege(0.3, { blick: 0 });
    const weit = w.lang - 1.5, schiebt = (von, bis, sek) => lauf(sek, t => { const m = misch(von, bis, strecke(t, 0.12, 0.12)), p = aufWeg(w, m, { ab: 1, weit: m, gang: Math.min(1, t * 9, (1 - t) * 9) }); mit(p.z); });
    if (U.ruhig) { await schiebt(0, weit * 0.4, 1); ruheWort('Der Fuchs schiebt', MITTE.strasse - 2, 2.2, BEGINN - 1.8); await lauf(2); U.aufsBild(''); } // Ohne Bewegung zeigt ein Standbild, wie er hinüberkommt
    await schiebt(U.ruhig ? weit * 0.4 : 0, weit, 7); await lauf(1.2, t => s.stelle({ ab: 1 - t, fuss: 1 })); await U.geschafft(name);
  }

  // ---------- 5: Ausfahrt auf der linken Seite. Der Autofahrer möchte nach rechts, die Autos auf seiner Straßenseite kommen von links
  const AZ = AUSFAHRT.links, STEHT_X = -9.4, HINAUS = Weg([[-13.2, AZ], [-SPUR, AZ], [-SPUR, 60]], 3.4), STEHT_M = 13.2 + STEHT_X, AUF = [[-60, 'a', 'A', 'Weg vom Fuchs, zu den Autos'], [60, 'b', 'B', 'Zum Fuchs']];
  async function ausfahrt(name) {
    if (!await bereit()) return; const T = TEXT[name], halt = 3.4, rot = z => s.fahr('hinten', -SPUR, z, 270); beschreiben('Der Fuchs fährt auf dem Radweg auf der linken Seite. Vor ihm steht ein weißes Auto in einer Ausfahrt und blinkt rechts. Auf der Straße kommt dem Fuchs ein rotes Auto entgegen');
    const wagen = (m, brems) => { auto('wartet', HINAUS, m, brems); blinkt('wartet', m, -9, STEHT_M); };
    await blende(() => { U.beginn(name, { fuss: 0 }); ort('links', 'fuer'); fuchs(MITTE.links, 21); wagen(1); rot(-40); sicht({ ...K.ausfahrt(), z: 10, el: 30 }); });
    flug(K.ausfahrt, 3); await lauf(3.4, t => { fuchs(MITTE.links, misch(21, 7.4, 1 - (1 - t) ** 1.6), { fuss: weich((t - 0.8) * 5) }); wagen(misch(1, STEHT_M, 1 - (1 - t) ** 2), t > 0.6); rot(misch(-40, -10.6, 1 - (1 - t) ** 1.5)); });
    const nase = [STEHT_X + 1.2, AZ], malen = (richtig = '') => { s.leer(); for (const [m, w] of AUF) if (!richtig || w === richtig) s.blickfeld(...nase, 0, m, richtig ? 'richtig' : 'wahl', 56, richtig ? 12 : 5); }, mitte = m => { const a = m * Math.PI / 180, x = nase[0] + 3.4 * Math.cos(a), z = nase[1] + 3.4 * Math.sin(a); return [x, z]; }; malen();
    U.aufsBild(AUF.map(([, w, n, text]) => `<button class="wegname" data-weg="${w}" aria-label="${n}: ${text}">${n}</button>`).join(''), () => AUF.forEach(([m, w]) => { const [x, z] = mitte(m); U.stelle(auflage.querySelector(`[data-weg="${w}"]`), s.aufSchirm(x, 0.2, z)); }));
    await new Promise(fertig => {
      const antwort = w => { const k = auflage.querySelector(`[data-weg="${w}"]`); if (w === 'b') { k.classList.add('blass'); U.hinweis(T.hilfe.b); return; } U.beiTipp(null); for (const b of auflage.children) { b.disabled = true; b.classList.add(b === k ? 'richtig' : 'blass'); } malen('a'); RadlTon.richtig(); sagen(T.gut, true); fertig(); };
      for (const b of auflage.children) b.onclick = () => antwort(b.dataset.weg); U.beiTipp((x, y) => { const p = s.fund(x, y), n = p && AUF.map(([m, w]) => { const [a, b] = mitte(m); return [Math.hypot(p.x - a, p.z - b), w]; }).sort((a, b) => a[0] - b[0])[0]; if (n && n[0] < 1.9) antwort(n[1]); });
    });
    await lauf(1.6); s.leer(); U.aufsBild(''); beschreiben('Der Fuchs hält vor der Ausfahrt. Das rote Auto fährt vorbei, danach fährt das weiße Auto über den Radweg auf die Straße');
    await lauf(3, t => { fuchs(MITTE.links, misch(7.4, halt, 1 - (1 - Math.min(1, t * 1.4)) ** 2), { fuss: weich((t - 0.55) * 6) }); rot(misch(-10.6, 44, t * (0.5 + 0.5 * t))); }); s.fahr('hinten');
    await lauf(4.6, t => { const m = misch(STEHT_M, HINAUS.lang * 0.7, t * t * (1.4 - 0.4 * t)); wagen(m); if (m > 16) s.blinken(s.autos.wartet.g); }); s.fahr('wartet'); beschreiben('Der Radweg ist frei. Der Fuchs fährt weiter'); await lauf(4, t => { const z = misch(halt, -14, t * t * (1.7 - 0.7 * t)); fuchs(MITTE.links, z, { fuss: 1 - weich(t * 9) }); sicht({ ...K.ausfahrt(), z: K.ausfahrt().z + (z - halt) * 0.5 * weich(t * 3) }); }); await U.geschafft(name);
  }

  // ---------- 6: Der Radweg endet
  const HINUNTER = Weg([[MITTE.rad, -14], [MITTE.rad, ENDE + 0.6], [3.9, ENDE - 3.6], [MITTE.strasse, ENDE - 9], [MITTE.strasse, -72]], 4), WARTE_M = 15.4; // Meter bis zum Haltepunkt am Ende des Radwegs
  async function radende(name) {
    if (!await bereit()) return; const T = TEXT[name], rot = z => s.fahr('hinten', SPUR, z, 90); beschreiben('Der Radweg endet und führt auf die Straße. Dort steht der Fuchs, noch auf dem roten Weg. Auf der Straße kommt von hinten ein rotes Auto');
    await blende(() => { U.beginn(name, { fuss: 0 }); ort('rechts'); aufWeg(HINUNTER, 0); rot(26); sicht({ ...K.radende(), z: -15 }); });
    flug(K.radende, 3); await lauf(3.4, t => { aufWeg(HINUNTER, WARTE_M * (1 - (1 - t) ** 1.7), { fuss: weich((t - 0.8) * 5) }); rot(misch(26, -15.5, 1 - (1 - t) ** 1.5)); });
    await frage(T, [['Der Fuchs', 'fuchs'], ['Das rote Auto', 'auto']], 'auto', K.radende); beschreiben('Das rote Auto fährt vorbei. Der Fuchs schaut nach hinten, gibt links ein Handzeichen und fährt auf die Straße');
    flug(K.zeichen, 1.6); bewege(0.5, { blick: -122 }); await lauf(3.2, t => rot(misch(-15.5, -88, t * (0.4 + 0.6 * t)))); s.fahr('hinten'); ruheWort('Er schaut nach hinten', 4.4, 2.3, ENDE - 1.4); await lauf(U.ruhig ? 1.8 : 0.7); U.aufsBild(''); await bewege(0.4, { blick: 0 }); await bewege(0.4, { links: 1 }); ruheWort('Handzeichen links', 4.4, 2.3, ENDE - 1.4); await lauf(U.ruhig ? 1.8 : 1); U.aufsBild(''); await bewege(0.4, { links: 0 });
    await lauf(5, t => { const p = aufWeg(HINUNTER, misch(WARTE_M, 44, t * t * (1.7 - 0.7 * t)), { fuss: 1 - weich(t * 9) }); sicht({ ...K.zeichen(), z: K.zeichen().z + (p.z + 29) * 0.8 * weich(t * 2.5) }); }); await U.geschafft(name);
  }

  // ---------- 7: Kein Radweg, daneben ein Gehweg
  const GEHWEG = RadlWegeSzene.MITTE.geh, LEUTE = [[GEHWEG + 0.5, { jacke: '#d9574f', zopf: true }], [GEHWEG - 0.25, { k: 0.74, jacke: '#f0a63a', tasche: '#2f7fa8', haar: '#3a2a20' }]];
  async function gehweg(name) {
    if (!await bereit()) return; const T = TEXT[name]; let leute; beschreiben('Eine Straße ohne Radweg. Rechts daneben ist ein Gehweg, dort geht eine Frau mit einem Kind. Der Fuchs steht rechts auf der Fahrbahn');
    await blende(() => { U.beginn(name, { fuss: 0 }); s.wege([[95, 'geh']]); fuchs(MITTE.strasse, 19); leute = LEUTE.map(([x, f]) => s.fuss(x, 1, { ...f, dreh: 90 })); sicht({ ...K.gehweg(), z: 13 }); });
    flug(K.gehweg, 2.6); await lauf(2.8, t => { fuchs(MITTE.strasse, misch(19, 6.5, 1 - (1 - t) ** 2), { fuss: weich((t - 0.8) * 5) }); leute.forEach(p => s.geht(p, 1.2 * 2.8 * t, Math.min(1, (1 - t) * 6))); });
    await frage(T, [['Nur Lena', 'lena'], ['Nur Tom', 'tom'], ['Beide', 'beide']], 'lena', K.gehweg); await lauf(1);
    beschreiben('Der Fuchs fährt auf der Fahrbahn weiter'); await lauf(4.4, t => { const z = misch(6.5, -13, t * t * (1.7 - 0.7 * t)); fuchs(MITTE.strasse, z, { fuss: 1 - weich(t * 8) }); leute.forEach(p => s.geht(p, 3.36 + 1.2 * 4.4 * t, 1)); sicht({ ...K.gehweg(), z: K.gehweg().z + (z - 6.5) * 0.6 * weich(t * 2) }); }); await U.geschafft(name);
  }

  // ---------- 8: Der ganze Weg ohne Hilfen
  const L = -2.2, RE = 11.5, STELLEN = [[MITTE.rad, 0, 1, L, 1, 'Seitenstraße'], [MITTE.rad, -9.5, 2, RE, -8.5, 'freies Stück'], [MITTE.rad, AUSFAHRT.rechts, 3, L, -16, 'Ausfahrt'], [MITTE.rad, -23, 4, RE, -24.5, 'freies Stück'], [4.4, ENDE - 1.6, 5, L, ENDE - 1.6, 'Ende des Radwegs']], GUT = [1, 3, 5]; // x und z der Stelle, Zahl, x und z der Zahl, Name. Die Zahlen stehen daneben, damit sie nichts verdecken
  const ganzeStrasse = () => { ort('rechts'); fuchs(MITTE.rad, 11.5, { fuss: 1 }); auto('vorn', BOGEN, 61.5); blinkt('vorn', 61.5, 0, 61.5); s.fahr('wartet', 10, AUSFAHRT.rechts, 180); };
  async function suche(name) {
    if (!await bereit()) return; const T = TEXT[name], offen = new Set(GUT); beschreiben('Der ganze Weg von oben. Der Fuchs steht am Anfang auf dem Radweg. Zuerst kommt eine Seitenstraße, dort blinkt ein blaues Auto rechts. Dann kommt ein freies Stück. Danach steht ein weißes Auto in einer Ausfahrt. Nach einem zweiten freien Stück endet der Radweg');
    await blende(() => { U.beginn(name, {}); ganzeStrasse(); sicht(K.suche()); }); flug(K.suche, 0.3);
    U.aufsBild('<svg class="linien" aria-hidden="true">' + '<line/><circle r="7"/>'.repeat(STELLEN.length) + '</svg>' + STELLEN.map(([, , n, , , was]) => `<button class="stelle" data-stelle="${n}" aria-pressed="false" aria-label="Stelle ${n}, ${was}">${n}</button>`).join(''), () => {
      const teile = auflage.querySelector('.linien').children; STELLEN.forEach(([x, z, n, xx, zz], i) => { const a = s.aufSchirm(x, 0.15, z), b = s.aufSchirm(xx, 0.1, zz), l = teile[2 * i], c = teile[2 * i + 1]; for (const [k, v] of [['x1', a.x], ['y1', a.y], ['x2', b.x], ['y2', b.y]]) l.setAttribute(k, v); c.setAttribute('cx', a.x); c.setAttribute('cy', a.y); U.stelle(auflage.querySelector(`[data-stelle="${n}"]`), b); });
    });
    const alle = [...auflage.querySelectorAll('.stelle')], stand = $('stopp');
    await new Promise(fertig => { for (const b of alle) b.onclick = () => {
      const n = +b.dataset.stelle; if (!offen.size) return; if (!GUT.includes(n)) { b.classList.add('blass'); U.hinweis(T.hilfe[n]); return; } if (!offen.delete(n)) return;
      b.classList.add('richtig'); b.setAttribute('aria-pressed', true); RadlTon.richtig(); stand.textContent = `${T.stopp}. ${GUT.length - offen.size} von ${GUT.length} gefunden`; sagen(T.eins[n], true);
      if (!offen.size) { for (const a of alle) { a.setAttribute('aria-disabled', true); if (!a.classList.contains('richtig')) a.classList.add('blass'); } fertig(); } }; });
    await U.geschafft(name);
  }

  // ---------- Schluss
  async function fahrt() { if (!await bereit()) return; ort('rechts'); s.stelle({ ...RUHE, fuss: 0 }); beschreiben('Der Fuchs fährt auf dem Radweg über die Seitenstraße'); const los = z => { fuchs(MITTE.rad, z); sicht(folgt(MITTE.rad, z)); }; los(30); await lauf(9, t => los(misch(30, -9, strecke(t, 0.1, 0.35)))); }
  function standbild() { for (const e of document.querySelectorAll('.blende')) e.remove(); s.wegraeumen(); ort('rechts'); s.stelle({ ...RUHE, fuss: 1, neig: 0 }); fuchs(MITTE.rad, 9.6, { fuss: 1 }); auto('vorn', BOGEN, 65.4); blinkt('vorn', 65.4, 0, 65.4); beschreiben(ANFANG); }

  const schritte = Object.fromEntries(Object.entries({ rollt, steht, gegen: linkerWeg, fuer: linkerWeg, ausfahrt, radende, gehweg, suche, ende: n => U.ende(n, fahrt) }).map(([n, tun]) => [n, async () => { for (const e of document.querySelectorAll('.blende')) e.remove(); dran++; beschreiben(ANFANG); await tun(n); }]));
  if (window.radlFilm) window.radlRadwege = { schritt: U.schritt, zeichnen: U.zeichnen, U, s, K, TEXT, STELLEN, GUT, BOGEN, ROLLT, WARTET, VOR, ort, fuchs, auto, blinkt, ganzeStrasse, sicht, LEUTE, da: () => geladen }; // für die Prüfung und die Bilder des Arbeitsblatts
  U.starten({ standbild, vorspann: anfahrt, schritte });
})();
