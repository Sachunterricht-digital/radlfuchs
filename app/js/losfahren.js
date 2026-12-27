/* Station 2 Losfahren, Vorlage für alle weiteren Stationen. Hier stehen Texte und Ablauf. Der Motor ist gefuehrt.js, der Rahmen station.js, die Straße losfahren-szene.js.
   Ablauf: Einstieg (Fuchs schaut zurück, eine Entenfamilie watschelt vorbei, Bild steht), dann über den Wegweiser zur geführten Übung:
   Stopp 1 Blick zurück, Stopp 2 Straße frei? (mal kommt ein Auto, mal nicht), Stopp 3 Handzeichen, Stopp 4 Abstand zum Bordstein, zum Schluss die Schritte ordnen.
   Fachlich: StVO § 10 (Anfahren), Radfahrausbildung der Polizei (Blick zurück, Handzeichen, beide Hände am Lenker, 50 bis 100 cm Abstand). Autos fahren mit mehr als 1,5 m Abstand vorbei (§ 5 Absatz 4).
   Eine falsche Antwort endet nie im Unfall: Der Fuchs bleibt stehen. */
(function () {
  'use strict';
  const ENTEN = !/[?&]enten=aus\b/.test(location.search); // false: Einstieg ohne Entenfamilie. In der Übung selbst kommen nie Enten vor
  const { R, STEHT: S, FAEHRT: F } = RadlStationsSzene.MASSE;

  // ---------- Texte
  const NOCHMAL = 'Schau noch einmal genau hin.', GENAU = 'Genau.';
  const TEXT = {
    blick: { stopp: 'Stopp 1 von 4', frage: ['Wohin schaut der Fuchs zuerst?', 'Er möchte losfahren. Tippe auf ein helles Feld.'],
      gut: [GENAU, 'Der Fuchs schaut über die linke Schulter nach hinten. Von dort kommen Autos und Fahrräder.'],
      vorn: [NOCHMAL, 'Nach vorn schaut der Fuchs auch. Zuerst muss er wissen, ob von hinten jemand kommt.'],
      rechts: [NOCHMAL, 'Rechts hinter dem Fuchs ist der Gehweg. Die Autos fahren links vom Fuchs.'] },
    strasse: { stopp: 'Stopp 2 von 4', frage: ['Darf der Fuchs jetzt losfahren?', 'Sieh dir das Bild genau an.'],
      warten: [GENAU, 'Das Auto ist schon nah. Wenn es vorbei ist, schaut der Fuchs noch einmal nach hinten.'],
      auto: ['Der Fuchs wartet.', 'Das Auto war schon nah. Wenn es vorbei ist, schaut der Fuchs noch einmal nach hinten.'],
      frei: [GENAU, 'Hinter dem Fuchs ist die Straße frei.'],
      leer: [NOCHMAL, 'Achte auf die Straße hinter dem Fuchs. Kommt dort jemand?'] },
    zeichen: { stopp: 'Stopp 3 von 4', frage: ['Welches Handzeichen gibt der Fuchs?', 'Die Straße ist frei. Tippe auf ein Bild.'],
      gut: [GENAU, 'Der Fuchs streckt den linken Arm aus. So sehen die anderen, dass er losfahren möchte.'],
      rechts: [NOCHMAL, 'Der Fuchs steht am rechten Fahrbahnrand. Beim Losfahren fährt er ein Stück nach links.'],
      kein: [NOCHMAL, 'Die anderen müssen sehen können, dass der Fuchs losfahren möchte.'] },
    abstand: { stopp: 'Stopp 4 von 4', frage: ['Wo fährt der Fuchs weiter?', 'Achte auf den Abstand zum Bordstein. Tippe auf A, B oder C.'],
      gut: [GENAU, 'Der Fuchs hält 50 bis 100 Zentimeter Abstand zum Bordstein. So kann er ausweichen.'],
      A: [NOCHMAL, 'Fahrräder fahren möglichst weit rechts. A ist zu weit links.'],
      C: [NOCHMAL, 'C ist zu nah am Bordstein. Dort kann der Fuchs nicht ausweichen.'] },
    ordnen: { stopp: 'Zum Schluss', frage: ['Bringe die Schritte in die richtige Reihenfolge.', 'Ziehe jedes Bild auf ein Feld.'],
      gut: [GENAU, 'In dieser Reihenfolge fährst du sicher los.'] },
    ende: { frage: ['Geschafft', 'Erst nach hinten schauen, dann das Handzeichen geben und mit beiden Händen am Lenker losfahren.'] }
  };
  const SCHRITTE = [
    { text: 'Über die linke Schulter nach hinten schauen', hilfe: 'Zuerst muss der Fuchs wissen, ob die Straße frei ist.' },
    { text: 'Handzeichen nach links geben', hilfe: 'Das Handzeichen gibt der Fuchs, wenn die Straße frei ist. Dabei steht er noch.' },
    { text: 'Mit beiden Händen am Lenker losfahren', hilfe: 'Beim Losfahren sind beide Hände am Lenker. Das Handzeichen hat der Fuchs schon gegeben.' },
    { text: 'Rechts fahren und Abstand halten', hilfe: 'Auf den Abstand zum Bordstein achtet der Fuchs, wenn er schon fährt.' }
  ];

  // ---------- Kamera: x, y, z Ziel, az Richtung (-90 = genau hinter dem Fuchs), el Höhe in Grad, halb = halbe Bildhöhe in Metern
  const K = {
    station: { x: 0.1, y: 1, z: 3.35, az: -122, el: 14, halb: 2.55, fov: 34, breit: 1 },
    oben: { x: 0, y: 0, z: 0.9, az: -90, el: 50, halb: 3.3, fov: 26, breit: 1.12 },
    spur: { x: 1.8, y: 0, z: 1.15, az: -90, el: 62, halb: 2.75, fov: 24, breit: 1.12 },  // x zählt ab dem Fuchs
    hand: { x: 0.05, y: 1.1, z: S, az: -90, el: 20, halb: 1.18, fov: 24, breit: 1 },
    schritt: { x: 0.1, y: 0.95, z: S - 0.25, az: -118, el: 26, halb: 1.3, fov: 26, breit: 1 },
    abstand: { x: 0.2, y: 0.5, z: F + 0.15, az: -90, el: 44, halb: 1.65, fov: 26, breit: 1 }
  };

  const s = new RadlLos(document.getElementById('buehne')), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, bewege, flug, sagen, weich, misch, klemm, strecke, antworten, auflage } = U;
  const wahlbild = () => U.hochkant() ? { ...K.oben, z: 2.2, breit: 1.25 } : K.oben; // hochkant rückt der Fuchs zur Mitte, sonst ist das rechte Feld angeschnitten
  const BLICK = -122, FELD = -150;                                               // so weit dreht der Fuchs den Kopf, dort liegt das Feld

  // ---------- Stopp 1: Blick zurück
  async function blick() {
    const T = TEXT.blick, FELDER = [[FELD, 'gut', 'links nach hinten'], [0, 'vorn', 'nach vorn'], [150, 'rechts', 'rechts nach hinten']]; U.beginn('blick'); await flug(wahlbild()); for (const [g] of FELDER) s.faecher(g);
    await new Promise(gut => {
      const antwort = wie => { if (wie !== 'gut') { sagen(T[wie]); return; } U.beiTipp(null); sagen(T.gut, true); gut(); };
      U.beiTipp((x, y) => { const p = s.wohin(x, y); if (!p || p.weit < 0.7 || p.weit > 3.3) return; const f = FELDER.find(([g]) => Math.abs((p.grad - g + 540) % 360 - 180) < 32); if (f) antwort(f[1]); });
      // für Tastatur und Bildschirmleser liegt auf jedem Feld ein unsichtbarer Knopf
      U.aufsBild(FELDER.map(([, , name]) => `<button class="feld" aria-label="${name}"></button>`).join(''), () => FELDER.forEach(([g], i) => U.stelle(auflage.children[i], mitteFeld(g)))); [...auflage.children].forEach((k, i) => { k.onclick = () => antwort(FELDER[i][1]); });
    });
    const p = mitteFeld(FELD); s.leer(); s.faecher(FELD, 'richtig'); U.aufsBild(''); U.haken(p.x, p.y); await bewege(0.55, { blick: BLICK }); await U.geschafft('blick');
  }
  const mitteFeld = g => s.aufSchirm(Math.cos(g * Math.PI / 180) * 2, 0.2, S + Math.sin(g * Math.PI / 180) * 2);

  // ---------- Stopp 2: Ist die Straße frei? Vor dem freien Blick kommen null, ein oder zwei Autos, beim nächsten Mal andere
  const spaeter = () => { U.knoepfe(JANEIN); antworten.classList.add('spaeter'); }; // Ja und Nein halten ihren Platz frei, bis das Bild steht
  const JANEIN = [['Ja', 'ja'], ['Nein', 'nein']], TEMPO = 8.3, NAH = -15; // 30 km/h
  let autos = -1;
  function wuerfeln() { if (window.radlFilm && radlLosfahren.vorgabe >= 0) return autos = radlLosfahren.vorgabe; let n; do { const w = Math.random(); n = w < 0.2 ? 0 : w < 0.7 ? 1 : 2; } while (n === autos); return autos = n; }
  const spur = x => misch(1.35, -0.2, weich((x - NAH) / 10));                    // das Auto weicht aus: mehr als 1,5 m Abstand zum Fuchs
  async function strasse() {
    const T = TEXT.strasse; U.beginn('strasse', { blick: BLICK }); spaeter(); U.messen(); s.faecher(FELD, 'blick'); await flug(K.oben);
    for (let noch = wuerfeln(); ; noch--) {
      const auto = noch > 0; await U.fensterAuf(); await lauf(0.35); await lauf(2.2, t => { if (auto) s.wagen(NAH - TEMPO * 2.2 * (1 - t), 1.35); }); // Bild läuft und bleibt stehen
      const gut = await new Promise(gut => {
        U.knoepfe(JANEIN, (wert, k) => {
          const passt = (wert === 'nein') === auto; if (!passt && !auto) { U.blass(k); sagen(T.leer); return; }
          if (passt) U.richtig(k); else U.blass();
          sagen(passt ? auto ? T.warten : T.frei : T.auto, passt); gut(passt);
        });
      });
      if (!auto) break;
      if (!gut && noch === 1 && Math.random() < 0.5) noch++;                     // nach einem Fehler kommt manchmal noch ein Auto
      await lauf(0.7); await U.fensterZu();
      await lauf((14 - NAH) / TEMPO, t => { const x = misch(NAH, 14, t); s.wagen(x, spur(x)); s.stelle({ blick: x < -4 ? BLICK : misch(BLICK, -12, weich((x + 4) / 9)) }); }); s.wagen(null);
      await U.weiter(); sagen(T.frage); spaeter(); await bewege(0.5, { blick: BLICK });
    }
    await U.geschafft('strasse');
  }

  // ---------- Stopp 3: Handzeichen
  async function zeichen() {
    const T = TEXT.zeichen; U.beginn('zeichen');
    const wahl = new Promise(gut => U.bilder([['Linker Arm', 'gut', BILDER.hand[0]], ['Rechter Arm', 'rechts', BILDER.hand[1]], ['Kein Handzeichen', 'kein', BILDER.hand[2]]], (wie, k) => {
      if (wie !== 'gut') { U.blass(k); sagen(T[wie]); return; } U.richtig(k); sagen(T.gut, true); gut();
    }));
    await flug(K.oben, 0.8); await wahl; await bewege(0.5, { links: 1 }); await U.geschafft('zeichen');
  }

  // ---------- Stopp 4: Abstand zum Bordstein. A, B und C liegen 2,60 m, 0,80 m und 0,20 m daneben
  const einschwenken = (q, lang) => { q = klemm(q); return { z: misch(S, F, weich(q)), dreh: -Math.atan(6 * q * (1 - q) * (F - S) / lang) * 180 / Math.PI }; }; // in sanftem Bogen vom Rand auf die Spur
  const HALT = 1.7, SPUREN = [['A', R - 2.6], ['B', F], ['C', R - 0.2]], hinter = (x, dx = K.spur.x) => ({ ...K.spur, z: U.hochkant() ? 1.8 : K.spur.z, x: x + dx });
  async function abstand() {
    const T = TEXT.abstand; U.beginn('abstand', { links: 1 }); flug(K.oben, 0.5); await bewege(0.45, { links: 0 }); // erst beide Hände an den Lenker, dann los
    flug(hinter(HALT), 1.9); await lauf(1.9, t => { const x = HALT * strecke(t, 0.55, 0.35); s.stelle({ x, weg: x, fuss: 1 - weich(t * 2.6) }); });
    for (const [, z] of SPUREN) { s.band(HALT + 1.8, HALT + 3.55, z - 0.075, z + 0.075, '#ffffff'); s.band(HALT + 1.83, HALT + 3.52, z - 0.042, z + 0.042, '#11b4c8', 1, 0.075); }
    const p = () => { const q = SPUREN.map(([, z]) => s.aufSchirm(HALT + 3.72, 0.05, z)), k = auflage.querySelector('.abc'); if (k) q[2].x = Math.max(q[2].x, q[1].x + k.offsetWidth + 4); return q; }; // auf schmalen Geräten rückt C etwas nach rechts
    await new Promise(gut => {
      const antwort = n => { if (n !== 'B') { sagen(T[n]); U.blass(auflage.querySelector(`[data-wert="${n}"]`)); return; } U.beiTipp(null); sagen(T.gut, true); gut(); };
      U.aufsBild(SPUREN.map(([n]) => `<button class="abc" data-wert="${n}" aria-label="Spur ${n}">${n}</button>`).join(''), () => p().forEach((q, i) => U.stelle(auflage.children[i], q))); for (const k of auflage.children) k.onclick = () => antwort(k.dataset.wert);
      U.beiTipp((x, y) => { // auch die Striche selbst lassen sich antippen
        let wer = null, d0 = 40; for (const [n, z] of SPUREN) for (let i = 0; i <= 8; i++) { const q = s.aufSchirm(HALT + 1.8 + i * 0.22, 0.05, z), d = Math.hypot(q.x - x, q.y - y); if (d < d0) { d0 = d; wer = n; } } if (wer) antwort(wer);
      });
    });
    const b = p()[1]; s.leer(); U.aufsBild(''); U.haken(b.x, b.y);
    const WEG = 6.5, gruen = s.band(HALT - 6, HALT + 20, R - 1, R - 0.5, '#35b565', 0);
    await lauf(2.7, t => { const x = HALT + WEG * strecke(t); s.stelle({ x, ...einschwenken((x - HALT) / 3.4, 3.4), weg: x, fuss: 0 }); U.sicht = { ...U.sicht, k: hinter(x, misch(K.spur.x, 0.5, weich(t))) }; gruen.material.opacity = 0.85 * weich((t - 0.25) * 2); });
    const x0 = HALT + WEG - 1.55, strich = '<path/><path/>', eins = () => { const [k, i, a] = [R, R - 0.5, R - 1].map(z => s.aufSchirm(x0, 0.08, z)), [e, z] = auflage.querySelectorAll('g'); [[e, i, k.y - 22], [z, a, k.y + 18]].forEach(([g, von, y], n) => { for (const w of g.children) w.setAttribute('d', `M${von.x + 3} ${y}H${k.x - 3}M${von.x + 12} ${y - 8}L${von.x + 3} ${y}l9 8M${k.x - 12} ${y - 8}L${k.x - 3} ${y}l-9 8`); const m = auflage.querySelectorAll('.mass')[n]; m.style.left = (k.x + 22 + m.offsetWidth < innerWidth ? k.x + 16 : von.x - 14 - m.offsetWidth) + 'px'; m.style.top = y + 'px'; }); };
    U.aufsBild(`<svg class="masslinien" aria-hidden="true"><g>${strich}</g><g>${strich}</g></svg><p class="mass">50 cm</p><p class="mass">100 cm</p>`, eins); await U.geschafft('abstand');
  }

  // ---------- Ende: noch einmal alles ohne Stopp, dabei fährt der Fuchs los
  async function losfahren() {
    const k = { ...K.station, z: 2.9 }; await flug(k, 0.9); await bewege(0.5, { blick: BLICK }); await lauf(0.8); await bewege(0.45, { blick: 0 }); await bewege(0.4, { links: 1 }); await lauf(0.9); await bewege(0.4, { links: 0 });
    await lauf(4.2, t => { const x = 11 * strecke(t); s.stelle({ x, ...einschwenken(x / 4, 4), weg: x, fuss: 1 - weich(t * 5) }); U.sicht = { ...U.sicht, k: { ...k, x: k.x + x * 0.86 } }; });
  }

  // ---------- Station: Einstieg, Standbild und der Weg in die Übung
  async function einstieg() {
    if (ENTEN) s.enten(6); await lauf(0.6); await bewege(0.55, { blick: BLICK }); if (!ENTEN) { await lauf(0.6); return; }
    await Promise.all([lauf(3.4, t => { s.enten(5.6 * (1 - t) ** 1.5); }), bewege(0.2, { staunen: 1 })]); await bewege(0.2, { staunen: 0 });
  }
  function standbild() { s.stelle({ blick: BLICK, staunen: 0 }); if (ENTEN) s.enten(0); }
  async function hinein() { // die Kamera steigt hinter den Fuchs, die Enten laufen derweil aus dem Bild. Erst dann kommt die erste Frage
    if (ENTEN) lauf(2.1, t => { s.enten(-10.5 * t * (0.3 + 0.7 * t)); }); bewege(0.5, { blick: 0, staunen: 0 }); await lauf(0.3); await flug(wahlbild(), 1.9);
  }

  // ---------- Bilder für die Auswahl, einmal gemalt
  const pose = (o, k) => s.karte(() => s.stelle({ ...RadlStationsSzene.RUHE, ...o }), k), BILDER = {
    hand: [{ links: 1 }, { rechts: 1 }, {}].map(o => pose(o, K.hand)),
    schritte: [pose({ blick: BLICK }, K.schritt), pose({ links: 1 }, K.schritt), pose({ fuss: 0, weg: 0.35 }, K.schritt), s.karte(() => { s.stelle({ ...RadlStationsSzene.RUHE, z: F, fuss: 0, weg: 0.9 }); s.band(-6, 9, R - 1, R - 0.5, '#ffd21a', 0.85); }, K.abstand)]
  };
  U.starten({ einstieg, standbild, hinein, schritte: { blick, strasse, zeichen, abstand, ordnen: n => U.ordnen(n, SCHRITTE.map((k, i) => ({ ...k, bild: BILDER.schritte[i] }))), ende: n => U.ende(n, losfahren) } });
  if (window.radlFilm) window.radlLosfahren = { U, s, TEXT, SCHRITTE, mitteFeld, schritt: U.schritt, zeichnen: U.zeichnen, get sicht() { return U.sicht; }, get anzahl() { return U.anzahl; }, vorgabe: -1 }; // für die Prüfung
})();
