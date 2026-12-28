/* Station 10 Fußgänger. Hier stehen Texte und Ablauf. Motor ist gefuehrt.js, Rahmen station.js, Straße, Menschen und Bus fussgaenger-szene.js.
   Kern: Schon wer hinüber möchte, zählt, nicht erst, wer auf dem Zebrastreifen steht. Auf dem Rad hat der Fuchs dort selbst keinen Vorrang.
   Teil 1 Zebrastreifen: Zuschauen, wann der Fuchs bremst (zusehen). Vier Fälle mit derselben Frage (FAELLE), „vorbei“ und „dreht“ unterscheiden sich nur darin, ob sich die Frau zur Straße dreht.
          Ein Auto verdeckt den Zebrastreifen (auto). Dann bremsen die SuS selbst im richtigen Augenblick, das kann das Blatt nicht (bremsen, RUNDEN). Zum Schluss möchte der Fuchs selbst hinüber.
   Teil 2 Weg und Haltestelle: Dreimal dieselbe Frage mit denselben Antworten (AUF_DEM_WEG), nur die Lage ändert sich: Platz zum Vorbeifahren, Menschen steigen aus, kein Platz.
   Eine falsche Antwort endet nie im Unfall: Der Fuchs wartet.
   Fachlich: StVO § 26 (wer den Überweg erkennbar benutzen will, darf hinüber; mäßige Geschwindigkeit; warten; nicht überholen), § 20 Absatz 2 (Fahrgäste beim Ein- und Aussteigen nicht gefährden und nicht behindern, wenn nötig warten),
   Zeichen 240 (Rücksicht auf Fußgänger, wenn nötig Geschwindigkeit anpassen). Vorrang am Überweg haben Menschen zu Fuß und im Rollstuhl, nicht wer Rad fährt. Wer schiebt, geht zu Fuß */
(function () {
  'use strict';
  const { HALT, AUTO, RAND, WEG, BUS, TUER, HOCH, FAEHRT: F, SPUR } = RadlFussgaenger.MASSE, { Weg } = RadlLinks, $ = id => document.getElementById(id);

  // ---------- Texte
  const GENAU = 'Genau.', WAS = ['Was macht der Fuchs jetzt?', 'Er fährt langsam auf den Zebrastreifen zu. Schau dir die Menschen am Rand an.'];
  const TEXT = {
    zusehen: { stopp: 'Zuschauen', film: ['Eine Frau möchte über die Straße.', 'Schau genau zu: Wo ist die Frau, wenn der Fuchs bremst?'], frage: ['Wo war die Frau, als der Fuchs gebremst hat?', 'Tippe auf das richtige Bild.'],
      nochmal: ['Schau noch einmal zu.', 'Achte auf die Frau, wenn der Fuchs langsamer wird.'], gut: [GENAU, 'Die Frau stand noch auf dem Gehweg. Der Fuchs hat gebremst, weil sie über die Straße gehen möchte.'] },
    links: { stopp: 'Fall 1 von 4', frage: WAS, hilfen: ['Der Mann links müsste stehen bleiben, wenn der Fuchs weiterfährt. Wohin schaut der Mann?'], gut: [GENAU, 'Links steht ein Mann am Rand und schaut zur Straße. Er möchte hinübergehen. Achte immer auf beide Straßenseiten.'] },
    vorbei: { stopp: 'Fall 2 von 4', frage: WAS, hilfen: ['Vorsichtig sein ist gut. Schau aber genau hin: Wohin geht die Frau?'], gut: [GENAU, 'Die Frau geht auf dem Gehweg weiter. Der Fuchs fährt trotzdem langsam und kann jederzeit bremsen.'] },
    reden: { stopp: 'Fall 3 von 4', frage: WAS, hilfen: ['Vorsichtig sein ist gut. Schau aber genau hin: Wohin schauen die beiden?'], gut: [GENAU, 'Die beiden reden miteinander und schauen nicht zur Straße. Der Fuchs fährt langsam und beobachtet sie.'] },
    dreht: { stopp: 'Fall 4 von 4', frage: WAS, hilfen: ['Die Frau müsste stehen bleiben, wenn der Fuchs weiterfährt. Wohin schaut sie jetzt?'], gut: [GENAU, 'Diesmal hat sich die Frau zur Straße gedreht. Sie möchte hinübergehen, obwohl sie noch auf dem Gehweg steht.'] },
    auto: { stopp: 'Ein Auto hält an', frage: ['Was macht der Fuchs?', 'Das rote Auto hält vor dem Zebrastreifen. So sieht es der Fuchs.'],
      hilfe: { links: 'Vor dem Auto kann jemand gehen, den der Fuchs nicht sieht.', rechts: 'Rechts neben dem Auto ist es eng. Vor dem Auto kann jemand gehen, den der Fuchs nicht sieht.' }, gut: [GENAU, 'Das Auto hat ein Kind verdeckt. Am Zebrastreifen darf niemand überholen.'] },
    bremsen: { stopp: 'Du bremst', frage: ['Jetzt bremst du für den Fuchs.', 'Tippe auf „Bremsen“, sobald jemand über die Straße gehen möchte.'], faehrt: ['Möchte jemand über die Straße gehen?', 'Dann tippe auf „Bremsen“.'],
      frueh: ['Noch möchte niemand hinüber.', 'Der Fuchs fährt weiter. Schau genau zu.'], spaet: ['Der Fuchs hat selbst gebremst.', 'Hier wollte jemand über die Straße gehen. Versuche es noch einmal und bremse früher.'],
      gutFrau: [GENAU, 'Du hast gebremst, als sich die Frau zur Straße gedreht hat.'], gutMann: [GENAU, 'Der Mann kam aus dem Haus und ging zum Zebrastreifen. Du hast rechtzeitig gebremst.'], gutKeiner: [GENAU, 'Niemand wollte über die Straße gehen. Der Fuchs ist langsam weitergefahren.'],
      dochKeiner: ['Niemand wollte über die Straße gehen.', 'Der Junge ist auf dem Gehweg vorbeigegangen. Achte darauf, ob sich jemand zur Straße dreht.'] },
    selbst: { stopp: 'Der Fuchs möchte hinüber', frage: ['Wann müssen die Autos auf den Fuchs warten?', 'Jetzt möchte der Fuchs selbst über den Zebrastreifen. Tippe auf ein Bild.'],
      hilfen: ['Am Zebrastreifen müssen Autos auf Fußgänger warten. Ist der Fuchs auf dem Rad ein Fußgänger?'], gut: [GENAU, 'Wer sein Fahrrad schiebt, ist Fußgänger. Darum steigt der Fuchs ab. Er geht erst los, wenn beide Autos anhalten.'] },
    ende1: { frage: ['Teil 1 geschafft', 'Du erkennst, wann jemand über den Zebrastreifen gehen möchte.'] },
    weg: { stopp: 'Situation 1 von 3', frage: ['Was macht der Fuchs jetzt?', 'Hier teilen sich Fußgänger und Radfahrer den Weg. Zwei Kinder gehen vor dem Fuchs.'],
      hilfe: { schnell: 'Die Kinder sehen den Fuchs nicht. Sie könnten erschrecken oder zur Seite gehen.', halt: 'Dann kommt der Fuchs nicht weiter. Wie merken die Kinder, dass er hinter ihnen ist?' }, gut: [GENAU, 'Die Kinder haben den Fuchs nicht bemerkt. Darum klingelt er. Dann fährt er langsam und mit Abstand vorbei.'] },
    haltestelle: { stopp: 'Situation 2 von 3', frage: ['Was macht der Fuchs jetzt?', 'Ein Bus hält an der Haltestelle. Schau dir den Bus genau an.'],
      hilfe: { schnell: 'Aus der offenen Tür steigen Menschen aus. Der Fuchs würde ihnen in den Weg fahren.', klingelt: 'Beim Aussteigen können die Menschen nicht ausweichen. Der Fuchs darf sie nicht behindern.' }, gut: [GENAU, 'Der Fuchs wartet, bis niemand mehr ein- oder aussteigt. Er beobachtet die Türen.'] },
    voll: { stopp: 'Situation 3 von 3', frage: ['Was macht der Fuchs jetzt?', 'Dem Fuchs kommen Menschen entgegen. Schau genau, wie viel Platz auf dem Weg ist.'],
      hilfe: { schnell: 'Neben dem Kinderwagen ist kein Platz. Der Fuchs würde jemanden streifen.', klingelt: 'Alle haben den Fuchs schon gesehen. Ist neben dem Kinderwagen Platz für ihn?' }, gut: [GENAU, 'Zum Vorbeifahren ist kein Platz. Der Fuchs hält am Rand an und lässt die Menschen vorbeigehen.'] },
    ende2: { frage: ['Geschafft', 'Du weißt jetzt, wie du auf Fußgänger Rücksicht nimmst.'] }
  };
  const HALTEN = [['Anhalten', 'halt'], ['Langsam weiterfahren', 'weiter']], AUF_DEM_WEG = [['Er fährt schnell vorbei', 'schnell'], ['Er klingelt und fährt langsam vorbei', 'klingelt'], ['Er hält an', 'halt']];

  // ---------- Kamera: x zählt ab dem Fuchs, az -90 = genau hinter ihm
  const hoch = () => innerWidth < innerHeight;
  const K = {
    station: { x: -0.8, y: 0.9, z: 4, az: -74, el: 14, halb: 2.8, fov: 36, breit: 1.5 },
    folge: () => ({ x: 5, y: 0.6, z: hoch() ? 1 : 1.3, az: -90, el: 16, halb: hoch() ? 5.2 : 3.4, fov: 36, breit: hoch() ? 0.92 : 1.35 }),
    fuchssicht: () => ({ x: 5, y: 1.2, z: 1.75, az: -90, el: 4, halb: hoch() ? 2.6 : 1.9, fov: 44, breit: hoch() ? 0.86 : 1.2 }), // aus den Augen des Fuchses, er selbst ist dann nicht zu sehen
    bus: () => ({ x: hoch() ? 3 : 3.6, y: 1.1, z: 4.2, az: -40, el: 21, halb: hoch() ? 4.2 : 3.1, fov: 36, breit: hoch() ? 1.05 : 1.6 }),
    weg: () => ({ x: 4.6, y: 0.8, z: 4.1, az: -96, el: 17, halb: hoch() ? 4.2 : 3, fov: 36, breit: hoch() ? 0.86 : 1.3 })
  };
  const fest = () => hoch() ? -8.5 : -6; // weiter fährt die Kamera nicht mit, so bleiben beide Straßenseiten im Bild
  const ab = (k, x) => ({ ...k, x: k.x + x });
  const s = new RadlFussgaenger($('buehne')), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, bewege, flug, sagen, weich, misch, klemm, strecke, antworten } = U, RUHE = RadlStationsSzene.RUHE;
  const buehne = $('buehne'), ANFANG = buehne.getAttribute('aria-label'), beschreiben = text => buehne.setAttribute('aria-label', text); let geladen = false, dran = 0;
  const da = RadlSchilderwelt.laden(['350-10', '240', '224']).then(() => { geladen = true; s.schilder(); U.zeichnen(); }, () => {});
  let kam = null, fliegt = 0, innen = false;                                      // kam: Kamera als Funktion, damit sie nach dem Drehen des iPads neu rechnet. innen: Blick aus den Augen des Fuchses
  const sicht = k => { kam = k; U.sicht = { k: k(), ...RadlStation.rand() }; };
  const raus = k => { U.blass(k); k.onclick = null; k.setAttribute('aria-disabled', true); };  // falsche Antwort, auch für die Tastatur zu
  function blende(tun, sek = 0.6) { s.fuchs.visible = !innen; U.zeichnen(); const c = document.createElement('canvas'), d = s.r.domElement; c.width = d.width; c.height = d.height; c.className = 'blende'; c.getContext('2d').drawImage(d, 0, 0); buehne.append(c); innen = false; s.fuchs.visible = true; tun(); U.zeichnen(); return lauf(sek, t => { c.style.opacity = 1 - weich(t); }).then(() => c.remove()); }

  // Fuchs auf der Straße oder auf dem Weg. folgt: Die Kamera fährt mit, weitwinklig bis zum Zebrastreifen
  const fuchs = (x, mehr) => s.stelle({ x, weg: x, ...mehr });
  const rolle = (von, nach, sek, an, aus, mehr, kam) => lauf(sek, t => { const x = misch(von, nach, klemm(strecke(t, an, aus))); fuchs(x, mehr && mehr(t)); if (kam) sicht(() => ab(kam(), Math.min(x, kam === K.folge ? fest() : 999))); });
  const geht = (name, w, m, gang = 1) => { const p = w.bei(m); s.mensch(name, p.x, p.z, p.dreh, m, gang); };                      // m Meter auf einem Weg
  const gang = t => Math.min(1, t * 8, (1 - t) * 8);
  const laeuft = (name, w, sek = w.lang / 1.35, tun = () => {}) => lauf(sek, t => { geht(name, w, w.lang * strecke(t, 0.06, 0.06), gang(t)); tun(t); });
  const HINUEBER = (von, x = 0) => Weg([[x, von * RAND], [x, -von * RAND], [x, -von * 4.6], [x + 2.6, -von * 4.6]], 0.7);        // quer über die Straße, drüben auf dem Gehweg weiter. von: 1 = von rechts, -1 = von links

  // ---------- Teil 1, Zuschauen: Der Fuchs bremst, als die Frau am Rand ankommt
  const START = -29, BREMST = -13, zumRand = Weg([[7.5, 4.6], [0, 4.6], [0, RAND]], 0.6);
  async function vorfuehren(ganz) {
    s.mensch('frau', 7.5, 4.6, 180); fuchs(START, { z: F, fuss: 0, blick: 0, y: 0 }); sicht(() => ab(K.folge(), START));
    if (U.ruhig) { for (const [sek, tun] of [[1.8, () => { fuchs(BREMST); geht('frau', zumRand, zumRand.lang, 0); }], [1.8, () => fuchs(HALT, { fuss: 1 })], [1.8, () => s.mensch('frau', 0, 0, 90)], [1.2, () => s.mensch('frau', 0, -4.6, 0)]]) { await lauf(0.01, tun); sicht(() => ab(K.folge(), Math.min(s.haltung.x, fest()))); await lauf(sek); } return; }
    lauf(4.6, t => geht('frau', zumRand, zumRand.lang * strecke(t, 0.05, 0.1), gang(t))); await rolle(START, BREMST, 4.9, 0.01, 0.01, null, K.folge);
    await rolle(BREMST, HALT, 4.4, 0.01, 0.98, t => ({ fuss: weich((t - 0.86) * 8), blick: 8 * weich(t * 2) }), K.folge); await lauf(0.5); if (!ganz) return;
    const w = HINUEBER(1); await laeuft('frau', w, w.lang / 1.6, t => s.stelle({ blick: misch(8, -26, weich(t * 1.6)) })); await bewege(0.3, { blick: 0 });
  }
  async function zusehen(name) {
    const T = TEXT[name]; beschreiben('Der Fuchs fährt auf einen Zebrastreifen zu. Rechts geht eine Frau zum Rand der Straße. Der Fuchs bremst und hält an, dann geht die Frau über den Zebrastreifen');
    await blende(() => { U.beginn(name, { z: F, x: START, fuss: 0 }); sagen(T.film); s.mensch('frau', 7.5, 4.6, 180); fuchs(START); sicht(() => ab(K.folge(), START)); }); await lauf(1.2); await vorfuehren(true); sagen(T.frage);
    await new Promise(gut => {
      const fragen = () => { U.bilder([['Auf dem Zebrastreifen', 'strasse', BILDER.strasse], ['Auf dem Gehweg', 'rand', BILDER.rand]], async (wie, k) => {
        if (wie === 'rand') { U.richtig(k); sagen(T.gut, true); gut(); return; }
        const ich = dran; raus(k); antworten.dataset.zu = 1; sagen(T.nochmal); await lauf(1.4); if (ich !== dran) return; await vorfuehren(false); if (ich !== dran) return; delete antworten.dataset.zu; sagen(T.frage); });
        nachruecken(() => ab(K.folge(), fest())); }; fragen();
    });
    if (s.haltung.fuss > 0.5) { s.mensch('frau', 0, RAND, 90); U.zeichnen(); } // Das Bild zeigt noch einmal den Augenblick aus der Antwort
    await U.geschafft(name);
  }
  const nachruecken = k => { kam = k; const ich = ++fliegt; flug(k, 0.4).then(() => { if (ich === fliegt) fliegt = 0; }); }; // Mit den Antworten wird die Leiste höher, das Bild rückt nach

  // ---------- Vier Fälle: Wer möchte hinüber? steht(t) stellt die Menschen, während der Fuchs heranrollt, danach geht es mit weiter() oder hinueber() weiter
  const gerade = Weg([[9, 4.6], [-7, 4.6]]), abgebogen = Weg([[9, 4.6], [0, 4.6], [0, RAND]], 0.6);
  const FAELLE = {
    links: { halt: true, steht: () => s.mensch('mann', 0, -RAND, 270), weiter: () => laeuft('mann', HINUEBER(-1)), sicht: 'Links steht ein Mann am Rand der Straße und schaut zum Zebrastreifen' },
    vorbei: { halt: false, steht: t => geht('frau', gerade, 6.2 + 4.6 * t, 1), weiter: () => lauf(4, t => geht('frau', gerade, 10.8 + 5.2 * t, gang(t))), sicht: 'Rechts geht eine Frau auf dem Gehweg. Sie ist schon am Zebrastreifen vorbei und geht weiter' },
    reden: { halt: false, steht: () => { s.mensch('herr', -0.5, 4.45, -39); s.mensch('oma', 0.5, 5.25, 141); }, weiter: () => lauf(3), sicht: 'Rechts auf dem Gehweg stehen ein Mann und eine alte Frau. Sie schauen sich an und reden' },
    dreht: { halt: true, steht: t => geht('frau', abgebogen, 5.2 + (abgebogen.lang - 5.2) * strecke(t, 0.01, 0.2), 1 - weich(t * 6 - 5)), weiter: () => laeuft('frau', HINUEBER(1)), sicht: 'Rechts steht eine Frau am Rand der Straße. Sie hat sich zum Zebrastreifen gedreht' }
  };
  async function fall(name) {
    const T = TEXT[name], f = FAELLE[name], von = -21, hier = -11; beschreiben('Der Fuchs fährt auf einen Zebrastreifen zu. ' + f.sicht);
    await blende(() => { U.beginn(name, { x: von, z: F, fuss: 0 }); f.steht(0); fuchs(von); sicht(() => ab(K.folge(), von)); });
    await Promise.all([rolle(von, hier, 4, 0.01, 0.5, null, K.folge), lauf(4, t => f.steht(t))]);
    await new Promise(gut => { U.knoepfe(HALTEN, (wie, k) => { if ((wie === 'halt') !== f.halt) { raus(k); U.hinweis(T.hilfen[0]); return; } U.richtig(k); sagen(T.gut, true); gut(); }); nachruecken(() => ab(K.folge(), hier)); });
    if (f.halt) { const l = name === 'links' ? -20 : 14; await rolle(hier, HALT, 3, 0.2, 0.5, t => ({ fuss: weich((t - 0.85) * 7), blick: l * weich(t * 2) }), K.folge); await lauf(0.3); await f.weiter(); await bewege(0.3, { blick: 0 }); }
    else { f.weiter(); await rolle(hier, 9, 6, 0.2, 0.01, null, K.folge); }
    await U.geschafft(name);
  }

  // ---------- Ein Auto hält vor dem Zebrastreifen und verdeckt ein Kind
  async function auto(name) {
    const T = TEXT[name], von = -20, hier = -11.4; beschreiben('Vor dem Fuchs hält ein rotes Auto. Was vor dem Auto ist, kann man nicht sehen');
    await blende(() => { U.beginn(name, { x: von, z: 1.95, fuss: 0 }); s.wagen(AUTO, SPUR); s.bremst('rot', true); s.mensch('kind', -0.4, 1.7, 90); fuchs(von); innen = true; s.fuchs.visible = false; sicht(() => ab(K.fuchssicht(), von)); });
    await rolle(von, hier, 3.4, 0.01, 0.6, null, K.fuchssicht);
    await new Promise(gut => { U.knoepfe([['Links vorbeifahren', 'links'], ['Dahinter warten', 'warten'], ['Rechts vorbeifahren', 'rechts']], (wie, k) => { if (wie !== 'warten') { raus(k); U.hinweis(T.hilfe[wie]); return; } U.richtig(k); sagen(T.gut, true); gut(); }); nachruecken(() => ab(K.fuchssicht(), hier)); });
    await lauf(0.5); await blende(() => sicht(() => ({ ...ab(K.folge(), -9.5), el: 20 }))); await rolle(hier, -8.9, 1.8, 0.01, 0.8, t => ({ fuss: weich((t - 0.8) * 5) })); beschreiben('Vor dem Auto geht ein Kind über den Zebrastreifen. Der Fuchs wartet hinter dem Auto');
    const w = Weg([[-0.4, 1.7], [-0.4, -4.6], [4, -4.6]], 0.7); await laeuft('kind', w, w.lang / 1.25); await U.geschafft(name);
  }

  // ---------- Selbst bremsen. RUNDEN: weg = Weg des Menschen, los = Sekunde, in der er losgeht, ab = Weg in Metern, ab dem klar ist, dass er hinüber möchte (null = nie)
  const V = 2.6, VON = -27, SPAET = -8.2, TEMPO = 1.35;                       // Fuchs 9 km/h. Bis SPAET muss gebremst sein, sonst bremst er selbst
  const RUNDEN = {
    frau: { weg: Weg([[8.6, 4.6], [0, 4.6], [0, RAND]], 0.6), los: 0, ab: 7.9, wer: 'frau', von: 1, gut: 'gutFrau', anfang: 'Rechts geht eine Frau auf dem Gehweg.', sicht: 'Eine Frau dreht sich zur Straße.' },
    keiner: { weg: Weg([[8.6, 4.6], [-9, 4.6]]), los: 0, ab: null, wer: 'junge', gut: 'gutKeiner', anfang: 'Rechts geht ein Junge auf dem Gehweg. Er geht am Zebrastreifen vorbei.', sicht: '' },
    mann: { weg: Weg([[-0.3, -6.3], [0, -RAND]]), los: 3.6, ab: 0.35, wer: 'mann', von: -1, gut: 'gutMann', anfang: 'Links steht ein Mann vor seinem Haus.', sicht: 'Von links kommt ein Mann aus dem Haus zum Zebrastreifen.' }
  };
  const FOLGEN = [['frau', 'keiner', 'mann'], ['frau', 'mann', 'keiner'], ['mann', 'frau', 'keiner'], ['mann', 'keiner', 'frau']];
  const aufstellen = r => { for (const n of ['frau', 'mann', 'junge']) s.mensch(n); geht(r.wer, r.weg, 0, 0); U.ansagen(r.anfang); fuchs(VON, { z: F, fuss: 0, blick: 0 }); sicht(() => ab(K.folge(), VON)); };
  async function eineFahrt(r) { // Ergebnis: true = rechtzeitig gebremst oder richtig vorbeigefahren
    const T = TEXT.bremsen, ende = r.ab === null ? 9 : SPAET, dauer = (ende - VON) / V, wegBei = t => Math.max(0, Math.min(r.weg.lang, (t - r.los) * TEMPO)); let zeit = 0, tb = null, frueh = null, zuFrueh = false;
    if (U.ruhig) return standbildFahrt(r);
    const ort = t => { if (tb === null) return VON + V * t; const xb = VON + V * tb, d = 2 * (HALT - xb) / V, u = Math.min(d, t - tb); return xb + V * u - V * u * u / d / 2; };
    U.knoepfe([['Bremsen', 'bremsen']], (w, k) => { if (tb !== null) return; if (r.ab === null || wegBei(zeit) < r.ab) { frueh = zeit; zuFrueh = true; sagen(T.frueh); return; } tb = zeit; U.richtig(k); sagen(T[r.gut], true); }); antworten.firstChild.classList.add('bremse');
    const zeigen = t => { zeit = t; const x = ort(t), m = wegBei(t); if (frueh !== null && tb === null && (t > frueh + 1.8 || r.ab !== null && m >= r.ab)) { frueh = null; sagen(T.faehrt); } const steht = m >= r.weg.lang || m <= 0; geht(r.wer, r.weg, m, steht ? 0 : 1); const rest = tb === null ? 0 : (t - tb) / (2 * (HALT - VON - V * tb) / V); fuchs(x, { fuss: weich((rest - 0.86) * 8) }); sicht(() => ab(K.folge(), Math.min(x, fest()))); if (r.ab !== null && m >= r.ab && !gesagt) { gesagt = true; U.ansagen(r.sicht); } }; let gesagt = false;
    await lauf(dauer, t => zeigen(t * dauer)); const rechtzeitig = tb !== null || r.ab === null; if (tb === null) { if (r.ab === null) { U.blass(); sagen(zuFrueh ? T.dochKeiner : T.gutKeiner, !zuFrueh); return true; } tb = dauer; U.blass(); sagen(T.spaet); }
    const bis = tb + 2 * (HALT - VON - V * tb) / V, fertig = Math.max(bis, r.los + r.weg.lang / TEMPO); if (fertig > dauer) await lauf(fertig - dauer, t => zeigen(misch(dauer, fertig, t))); await lauf(0.3); await laeuft(r.wer, HINUEBER(r.von), 6); return rechtzeitig;
  }
  async function standbildFahrt(r) { // „Bewegung reduzieren“: zwei ruhige Bilder statt der Fahrt
    const T = TEXT.bremsen, stand = [[-17, r.ab === null ? 5 : Math.min(3, r.ab * 0.5)], [-11, r.ab === null ? 13 : r.weg.lang]]; if (r.wer === 'mann') stand[0][1] = 0;
    for (const [i, [x, m]] of stand.entries()) { fuchs(x); geht(r.wer, r.weg, m, 0); sicht(() => ab(K.folge(), x)); if (i && r.sicht) U.ansagen(r.sicht); sagen(T.faehrt); const jetzt = i === 1 && r.ab !== null;
      await new Promise(gut => { U.knoepfe([['Bremsen', 'bremsen'], ['Weiterfahren', 'weiter']], (w, k) => { if ((w === 'bremsen') !== jetzt) { raus(k); sagen(w === 'bremsen' ? T.frueh : T.spaet); return; } if (i) U.richtig(k); gut(); }); U.messen(); U.zeichnen(); }); }
    sagen(T[r.gut], true); return true;
  }
  async function bremsen(name) {
    const T = TEXT[name], folge = U.ziehen(name, () => FOLGEN[Math.floor(Math.random() * FOLGEN.length)]); beschreiben('Der Fuchs fährt auf einen Zebrastreifen zu. Du entscheidest, wann er bremst');
    for (const [i, n] of folge.entries()) {
      const r = RUNDEN[n];
      for (let gut = false, neu = !i; !gut; neu = false) {
        $('weiter').disabled = true; await blende(() => { if (!i && !s.menschen[r.wer].g.visible) U.beginn(name, { x: VON, z: F, fuss: 0 }); aufstellen(r); }); $('weiter').disabled = false; $('stopp').textContent = `${T.stopp}, Fahrt ${i + 1} von 3`;
        if (neu) { sagen(T.frage); await new Promise(los => { U.knoepfe([['Losfahren', 'los']], los); nachruecken(() => ab(K.folge(), VON)); }); } sagen(T.faehrt); gut = await eineFahrt(r); if (i < 2 || !gut) await U.weiter();
      }
    }
    await U.geschafft(name);
  }

  // ---------- Der Fuchs möchte selbst hinüber
  const DRUEBEN = () => ({ x: 0, y: 0.7, z: 1.1, az: 7, el: 25, halb: hoch() ? 4.6 : 3.9, fov: 38, breit: hoch() ? 1.05 : 1.6 });
  async function selbst(name) {
    const T = TEXT[name], z0 = 4.75; beschreiben('Der Fuchs steht mit dem Fahrrad auf dem Gehweg am Zebrastreifen. Von beiden Seiten kommen Autos');
    await blende(() => { U.beginn(name, { x: 0.2, z: z0, dreh: 90, y: HOCH, fuss: 1 }); s.wagen(-22, SPUR); s.gegen(23); sicht(DRUEBEN); });
    await lauf(1.6, t => { s.wagen(misch(-22, -9.6, t * (1.4 - 0.4 * t)), SPUR); s.gegen(misch(23, 9.9, t * (1.4 - 0.4 * t))); });
    await new Promise(gut => { U.bilder([['Er fährt', 'faehrt', BILDER.faehrt], ['Er schiebt sein Rad', 'schiebt', BILDER.schiebt]], (wie, k) => { if (wie !== 'schiebt') { raus(k); U.hinweis(T.hilfen[0]); return; } U.richtig(k); sagen(T.gut, true); gut(); }); nachruecken(DRUEBEN); });
    await Promise.all([lauf(1.5, t => s.stelle({ ab: t, fuss: 1 - weich(t * 2) })), lauf(2.6, t => { const w = 1 - (1 - t) ** 2; s.wagen(misch(-9.6, AUTO, w), SPUR); s.gegen(misch(9.9, -AUTO, w)); s.bremst('rot', t > 0.05); s.bremst('blau', t > 0.05); })]);
    await bewege(0.4, { blick: -62 }); await lauf(0.35); await bewege(0.7, { blick: 62 }); await lauf(0.35); await bewege(0.4, { blick: 0 }); // links, rechts
    const lang = 9.7; await lauf(lang / 1.45, t => { const m = lang * strecke(t, 0.08, 0.06), z = z0 - m; s.stelle({ z, weg: m, weit: m, gang: gang(t), y: HOCH * weich((Math.abs(z) - 2.5) / 0.6) }); }); await U.geschafft(name);
  }

  // ---------- Teil 2: gemeinsamer Geh- und Radweg. Dreimal dieselbe Frage
  const fahreWeg = (von, nach, sek, an, aus, mehr) => rolle(von, nach, sek, an, aus, mehr, K.weg), WEGHALTUNG = { z: WEG.rechts, y: HOCH, fuss: 0 };
  const waehlen = (T, richtig, k) => new Promise(gut => { U.knoepfe(AUF_DEM_WEG, (wie, b) => { if (wie !== richtig) { raus(b); U.hinweis(T.hilfe[wie]); return; } U.richtig(b); sagen(T.gut, true); gut(); }); antworten.classList.add('untereinander'); U.messen(); nachruecken(k); });
  const KINDER = 68; // hier gehen die beiden Kinder, wenn der Fuchs losfährt
  const kinder = (weg, gang, l = 4.25, r = 5.15) => { s.mensch('kind', KINDER + weg, l, 0, weg, gang); s.mensch('junge', KINDER + 0.15 + weg, r, 0, weg + 0.3, gang); };
  async function film2() {
    beschreiben('Der Fuchs fährt auf einem Weg neben der Straße. Am Anfang steht ein rundes blaues Schild mit Fußgängern und einem Fahrrad'); await blende(() => { s.wegraeumen(); s.stelle({ ...RUHE, ...WEGHALTUNG }); fuchs(52); kinder(0, 0); sicht(() => ab(K.weg(), 53)); });
    lauf(4.4, t => kinder(3.4 * t, 1)); await fahreWeg(52, 63.5, 4.6, 0.01, 0.4);
  }
  async function weg(name) {
    const T = TEXT[name], hier = 63.5; beschreiben('Vor dem Fuchs gehen zwei Kinder nebeneinander auf dem Weg. Sie schauen nicht nach hinten'); const nah = () => ab(K.weg(), hier), auf = () => { U.beginn(name, WEGHALTUNG); fuchs(hier); kinder(3.4, 0); }; if (Math.abs(U.sicht.k.x - nah().x) > 0.5) await blende(() => { auf(); sicht(nah); }); else auf(); await waehlen(T, 'klingelt', nah);
    RadlTon.pling(); await lauf(0.7, t => fuchs(hier + 0.7 * t)); beschreiben('Die Kinder gehen nach rechts. Der Fuchs fährt links mit Abstand vorbei');
    await Promise.all([lauf(1.5, t => { const w = weich(t), a = 40 * Math.sin(Math.PI * t); s.mensch('kind', KINDER + 3.4 + 0.3 * t, misch(4.25, 5.75, w), -a, 4 * t, gang(t)); s.mensch('junge', KINDER + 3.55 + 1.6 * t, misch(5.15, 5.75, w), -a / 2, 3 * t, gang(t)); }), lauf(1.5, t => { fuchs(hier + 0.7 + 1.4 * t, { z: misch(WEG.rechts, WEG.links, weich(t)), dreh: 22 * Math.sin(Math.PI * t) }); })]);
    lauf(6, t => { s.mensch('kind', KINDER + 3.7 + 3 * t, 5.75, 0, 3 * t, 1); s.mensch('junge', KINDER + 5.15 + 3 * t, 5.75, 0, 3 * t, 1); }); await fahreWeg(hier + 2.1, 77, 6, 0.1, 0.1); await U.geschafft(name);
  }
  const AUS = [['frau', TUER[1], 0], ['kind', TUER[1], 1.1], ['herr', TUER[0], 0.4]], VORM_BUS = 84.5;
  async function haltestelle(name) {
    const T = TEXT[name], nah = () => ab(K.bus(), VORM_BUS); beschreiben('Links neben dem Weg hält ein Bus. Die Türen sind offen, in den Türen stehen Menschen'); await blende(() => { U.beginn(name, WEGHALTUNG); fuchs(78); s.bus(66, 0); sicht(() => ab(K.bus(), 78)); });
    await Promise.all([lauf(3.6, t => s.bus(misch(66, BUS, 1 - (1 - t) ** 2), 0)), lauf(3.8, t => { const x = misch(78, VORM_BUS, klemm(strecke(t, 0.01, 0.7))); fuchs(x); sicht(() => ab(K.bus(), x)); })]);
    const drin = () => { for (const [n, x] of AUS.filter(a => a[0] !== 'kind')) s.mensch(n, BUS + x, 3.34, 270); }; await lauf(1, t => { s.bus(BUS, t); if (t > 0.3) drin(); });
    await waehlen(T, 'halt', nah); await lauf(0.5, t => s.stelle({ fuss: weich(t) })); s.stelle({ fuss: 1 });
    const wege = AUS.map(([n, x, los]) => ({ n, los, w: Weg([[BUS + x, 3.34], [BUS + x, 6.9 - los * 0.3], [BUS + x + (n === 'herr' ? 6 : -0.2 + los), n === 'herr' ? 6.1 : 7.1]], 0.5) })), ZEIT = 6; // aussteigen, über den Weg zum Wartehäuschen oder nach vorn
    await lauf(ZEIT, t => { const T0 = t * ZEIT; for (const { n, los, w } of wege) { const m = klemm((T0 - los) / 4.4) * w.lang; if (T0 >= los) geht(n, w, m, m > 0 && m < w.lang ? 1 : 0); } }); s.mensch('herr'); await lauf(0.8, t => s.bus(BUS, 1 - t)); lauf(5, t => s.bus(BUS + 45 * t * t, 0)); await lauf(1.4); await fahreWeg(VORM_BUS, 96, 6, 0.2, 0.1, t => ({ fuss: 1 - weich(t * 6) })); await U.geschafft(name);
  }
  const VOLL = (x, z = [3.85, 4.75, 5.65], gang = 1) => { s.mensch('oma', x, z[0], 180, -x, gang); s.mitWagen('mann', x - 0.1, z[1], 180, -x + 0.3, gang); s.mensch('junge', x + 0.1, z[2], 180, -x + 0.5, gang); };
  async function voll(name) {
    const T = TEXT[name], hier = 105, nah = () => ab(K.weg(), hier); beschreiben('Drei Menschen kommen dem Fuchs nebeneinander entgegen: eine alte Frau, ein Mann mit einem Kinderwagen und ein Junge. Der Weg ist voll');
    await blende(() => { U.beginn(name, WEGHALTUNG); fuchs(98); VOLL(117, undefined, 0); sicht(() => ab(K.weg(), 98)); }); await Promise.all([fahreWeg(98, hier, 3.6, 0.01, 0.5), lauf(3.6, t => VOLL(misch(117, 112.4, t)))]);
    await waehlen(T, 'halt', nah); await lauf(0.8, t => fuchs(hier + 0.35 * (1 - (1 - t) ** 2), { z: misch(WEG.rechts, 5.7, weich(t)), fuss: weich(t * 2 - 1) }));
    await lauf(8.5, t => { const x = misch(112.4, 100.5, t), e = weich((112.4 - x) / 4.2); VOLL(x, [misch(3.85, 3.6, e), misch(4.75, 4.25, e), misch(5.65, 4.1, e)]); s.mensch('junge', x + 0.1 + 1.5 * e, misch(5.65, 4.2, e), 180, -x, 1); s.stelle({ blick: -40 * weich((109 - x) / 4) }); });
    for (const n of ['oma', 'mann', 'junge']) s.mensch(n); s.kinderwagen.visible = false; await bewege(0.3, { blick: 0 }); await fahreWeg(hier + 0.35, 116, 5, 0.3, 0.1, t => ({ fuss: 1 - weich(t * 6), z: misch(5.7, WEG.rechts, weich(t * 3)) })); await U.geschafft(name);
  }

  // ---------- Schluss: noch einmal ohne Frage
  async function fahrt1() { beschreiben('Der Fuchs lässt eine Frau über den Zebrastreifen gehen und fährt dann weiter'); await vorfuehren(true); await rolle(HALT, 12, 6.5, 0.3, 0.3, t => ({ fuss: 1 - weich(t * 6) }), K.folge); }
  async function fahrt2() { beschreiben('Der Fuchs fährt langsam auf dem Weg neben der Straße'); s.stelle(WEGHALTUNG); fuchs(105); s.mensch('oma', 129, 3.8, 180); await lauf(9, t => { const x = misch(105, 123, strecke(t, 0.05, 0.3)); fuchs(x); s.mensch('oma', 129 - 10 * t, 3.8, 180, 10 * t, 1); sicht(() => ab(K.weg(), x)); }); }
  function standbild() { kam = null; fliegt = 0; innen = false; s.fuchs.visible = true; $('weiter').disabled = false; for (const e of document.querySelectorAll('.blende')) e.remove(); s.wegraeumen(); s.stelle({ ...RUHE, x: HALT, z: F, fuss: 1, blick: 14 }); s.mensch('frau', 0, RAND, 90); s.mensch('kind', -0.75, RAND + 0.1, 90); beschreiben(ANFANG); for (const i of [0, 1]) $('teil' + (i + 1)).classList.toggle('fertig', U.fertig(i)); }
  async function film1() { await flug(ab(K.folge(), fest()), 1.8, { el: 26 }); }

  // ---------- Bilder für die Auswahl, einmal gemalt
  const NAH = { x: -0.4, y: 0.75, z: 2.6, az: -62, el: 17, halb: 1.75, fov: 30, breit: 1 }, DORT = { x: 0.2, y: 0.95, z: 1.6, az: -28, el: 14, halb: 1.45, fov: 30, breit: 1 };
  const bild = (tun, k) => { const c = s.karte(() => { s.stelle({ ...RUHE, x: -90, z: F, fuss: 0 }); tun(); }, k); s.wegraeumen(); return c; };
  const BILDER = {
    rand: bild(() => s.mensch('frau', 0, RAND, 90, 0.1, 1), NAH), strasse: bild(() => s.mensch('frau', 0, 1.6, 90, 0.2, 1), NAH),
    faehrt: bild(() => s.stelle({ x: 0.2, z: 1.8, dreh: 90, fuss: 0 }), DORT), schiebt: bild(() => s.stelle({ x: 0.2, z: 1.8, dreh: 90, fuss: 0, ab: 1, weit: 0.35, gang: 1 }), DORT)
  };

  const sauber = tun => async n => { kam = null; fliegt = 0; $('weiter').disabled = false; for (const e of document.querySelectorAll('.blende')) e.remove(); dran++; beschreiben(ANFANG); await tun(n); }, alle = o => Object.fromEntries(Object.entries(o).map(([n, tun]) => [n, sauber(tun)]));
  if (window.radlFilm) window.radlFussgaenger = { schritt: U.schritt, zeichnen: U.zeichnen, U, s, TEXT, FAELLE, RUNDEN, FOLGEN, AUF_DEM_WEG, da: () => geladen, get sicht() { return U.sicht; }, get anzahl() { return U.anzahl; } }; // für die Prüfung
  U.starten({ standbild, teile: [
    { knopf: 'teil1', vorspann: film1, schritte: alle({ zusehen, links: fall, vorbei: fall, reden: fall, dreht: fall, auto, bremsen, selbst, ende1: n => U.ende(n, fahrt1, [['Weiter zu Teil 2', () => $('teil2').click()]]) }) },
    { knopf: 'teil2', vorspann: film2, schritte: alle({ weg, haltestelle, voll, ende2: n => U.ende(n, fahrt2) }) }
  ] });
  addEventListener('resize', () => { if (kam && !fliegt) { sicht(kam); U.zeichnen(); } }); // auch mitten in einer Bewegung
})();
