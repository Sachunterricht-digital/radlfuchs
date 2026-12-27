/* Station 3 Hindernisse. Hier stehen Texte und Ablauf. Der Motor ist gefuehrt.js, der Rahmen station.js, die Straße mit Baustelle und Lieferwagen hindernis-szene.js.
   Ablauf: Beim Öffnen steht das Bild der Baustelle mit Wegweiser (ein Maulwurf mit Schutzhelm schaut aus dem Loch). „Übung“ startet eine kurze Kamerafahrt zum Fuchs, dann beginnt die geführte Übung:
   Stopp 1 Blick zurück, Stopp 2 Ist hinten frei? (mal kommt ein Auto, mal nicht), Stopp 3 Gegenverkehr, Stopp 4 nach dem Warten noch einmal nach hinten schauen,
   Stopp 5 Abstand, Stopp 6 Handzeichen rechts. Zum Schluss führen die SuS den Fuchs selbst an einem Lieferwagen vorbei. Der Verkehr wechselt, darum gibt es keine feste Reihenfolge.
   Fachlich: StVO § 6 (Gegenverkehr durchlassen, auf den nachfolgenden Verkehr achten, Ausscheren und Wiedereinordnen ankündigen), Leitfaden zur Radfahrausbildung Rheinland-Pfalz 2023
   (umsehen, Handzeichen, einordnen, Gegenverkehr durchlassen, nochmals umsehen, 1 m Abstand, Handzeichen rechts, einordnen). Autos überholen den Fuchs mit mindestens 1,5 m Abstand (§ 5 Absatz 4).
   Eine falsche Antwort endet nie im Unfall: Der Fuchs bleibt rechts oder wartet. */
(function () {
  'use strict';
  const MAULWURF = !/[?&]maulwurf=aus\b/.test(location.search); // false: Bild ohne Maulwurf. In der Übung selbst kommt er nie vor
  const { VORN, KANTE, VORBEI, WARTET, FAEHRT: F } = RadlHindernis.MASSE;

  // ---------- Texte
  const NOCHMAL = 'Schau noch einmal genau hin.', GENAU = 'Genau.', GENAUHIN = 'Sieh dir das Bild genau an.', LEER = [NOCHMAL, 'Achte auf die Straße hinter dem Fuchs. Kommt dort jemand?'];
  const TEXT = {
    zurueck: { stopp: 'Stopp 1 von 6', frage: ['Wohin schaut der Fuchs jetzt?', 'Vorn ist eine Baustelle. Er muss nach links ausweichen. Tippe auf ein helles Feld.'],
      gut: [GENAU, 'Der Fuchs schaut über die linke Schulter nach hinten. Dort kann ein Auto kommen, das ihn überholt.'],
      vorn: [NOCHMAL, 'Die Baustelle hat der Fuchs schon gesehen. Jetzt muss er wissen, ob von hinten jemand kommt.'],
      rechts: [NOCHMAL, 'Rechts hinter dem Fuchs ist der Gehweg. Er möchte aber nach links ausweichen.'] },
    ausweichen: { stopp: 'Stopp 2 von 6', frage: ['Darf der Fuchs jetzt nach links fahren?', GENAUHIN],
      warten: [GENAU, 'Das Auto ist schon nah. Der Fuchs bleibt rechts, bis es vorbei ist. Dann schaut er noch einmal nach hinten.'],
      auto: ['Der Fuchs bleibt rechts.', 'Das Auto ist schon nah. Wenn es vorbei ist, schaut der Fuchs noch einmal nach hinten.'],
      vorbei: ['Das Auto ist vorbei.', 'Jetzt schaut der Fuchs noch einmal nach hinten.'],
      frei: [GENAU, 'Hinter dem Fuchs ist die Straße frei. Er gibt ein Handzeichen nach links und fährt in seiner Spur weiter nach links.'], leer: LEER },
    gegen: { stopp: 'Stopp 3 von 6', frage: ['Wer fährt zuerst an der Baustelle vorbei?', 'Dem Fuchs kommt ein blaues Auto entgegen.'],
      gut: [GENAU, 'Die Baustelle ist auf der Straßenseite des Fuchses. Deshalb wartet er und lässt den Gegenverkehr durch.'],
      fuchs: ['Der Fuchs wartet.', 'Die Baustelle ist auf seiner Straßenseite. Deshalb fährt das Auto zuerst.'] },
    nochmal: { stopp: 'Stopp 4 von 6', frage: ['Das Auto ist vorbei. Was macht der Fuchs jetzt?', 'Er hat gewartet und möchte weiterfahren.'],
      los: [NOCHMAL, 'Während der Fuchs gewartet hat, kann von hinten jemand gekommen sein.'],
      schauen: ['Ist die Straße hinter dem Fuchs frei?', GENAUHIN],
      warten: [GENAU, 'Ein Auto überholt den Fuchs. Er wartet und schaut danach noch einmal nach hinten.'],
      auto: ['Der Fuchs wartet noch.', 'Hinter ihm ist ein Auto schon nah. Wenn es vorbei ist, schaut er noch einmal nach hinten.'],
      vorbei: ['Das Auto ist vorbei.', 'Jetzt schaut der Fuchs noch einmal nach hinten.'],
      frei: [GENAU, 'Hinter dem Fuchs ist die Straße frei. Er gibt noch einmal ein Handzeichen nach links.'], leer: LEER },
    abstand: { stopp: 'Stopp 5 von 6', frage: ['Wo fährt der Fuchs vorbei?', 'Achte auf den Abstand zur Baustelle. Tippe auf A, B oder C.'],
      gut: [GENAU, 'Der Fuchs hält mindestens 1 Meter Abstand zur Baustelle. Beide Hände sind am Lenker.'],
      A: [NOCHMAL, 'A ist zu weit links. Der Fuchs fährt nur so weit nach links, wie es nötig ist.'],
      C: [NOCHMAL, 'C ist zu nah an der Baustelle. Dort kann der Fuchs hängen bleiben.'] },
    zeichen: { stopp: 'Stopp 6 von 6', frage: ['Welches Handzeichen gibt der Fuchs jetzt?', 'Er ist an der Baustelle vorbei. Tippe auf ein Bild.'],
      faehrt: ['Der Fuchs fährt an der Baustelle vorbei.', 'Beide Hände sind am Lenker.'],
      gut: [GENAU, 'Der Fuchs streckt den rechten Arm aus. Danach ordnet er sich wieder rechts ein.'],
      links: [NOCHMAL, 'Der Fuchs möchte wieder auf die rechte Seite fahren.'],
      kein: [NOCHMAL, 'Die anderen müssen sehen können, wohin der Fuchs fährt.'] },
    selbst: { stopp: 'Zum Schluss', frage: ['Führe den Fuchs am Lieferwagen vorbei.', 'Was macht er zuerst? Tippe auf ein Bild.'],
      schaut: ['Der Fuchs schaut nach hinten.', 'Was macht er als Nächstes?'], links: ['Der Fuchs steht jetzt links in seiner Spur.', 'Was macht er als Nächstes?'], arm: ['Der Fuchs gibt ein Handzeichen nach links.', 'Was macht er als Nächstes?'],
      gewartet: ['Das Auto ist vorbei.', 'Was macht der Fuchs als Nächstes?'], vorbei: ['Der Fuchs ist am Lieferwagen vorbei.', 'Was macht er als Nächstes?'],
      gut: [GENAU, 'Der Fuchs ist sicher am Lieferwagen vorbeigefahren.'] },
    ende: { frage: ['Geschafft', 'Du weißt jetzt, wie du an einem Hindernis vorbeifährst. Beim nächsten Mal kommen andere Autos.'] }
  };
  const HILFE = {
    hinten: 'Der Fuchs weiß noch nicht, ob hinter ihm jemand kommt.', auto: 'Hinter dem Fuchs ist ein Auto schon nah.', gegen: 'Von vorn kommt ein Auto. Der Lieferwagen steht auf der Straßenseite des Fuchses.',
    wieder: 'Seit dem ersten Blick kann von hinten jemand gekommen sein.', inzwischen: 'Der Fuchs hat gewartet. Inzwischen kann von hinten jemand gekommen sein.', arm: 'Der Fuchs gibt das Handzeichen schon.', zeigen: 'Die anderen müssen sehen können, dass der Fuchs nach links fahren möchte.', niemand: 'Der Fuchs muss nicht warten. Die Straße ist frei.',
    rechts: 'Der Fuchs ist noch nicht am Lieferwagen vorbei.', einordnen: 'Der Fuchs ist schon vorbei. Er möchte wieder auf die rechte Seite fahren.'
  };
  TEXT.selbst.hilfen = Object.values(HILFE);

  // ---------- Kamera: x, y, z Ziel, az Richtung (-90 = genau hinter dem Fuchs), el Höhe in Grad, halb = halbe Bildhöhe in Metern
  const K = {
    station: { x: 5.5, y: 0.35, z: innerWidth < innerHeight ? 0.1 : 0.9, az: 100, el: 19, halb: 2.8, fov: 46, breit: 1.5 },
    folge: { x: 4.2, y: 0, z: 0.5, az: -90, el: 28, halb: 4.9, fov: 34, breit: 0.86 },     // x zählt ab dem Fuchs
    weit: { x: 5.2, y: 0, z: 0.2, az: -90, el: 26, halb: 4.3, fov: 34, breit: 0.9 },        // Gegenverkehr im Blick
    spur: { x: 6.4, y: 0, z: 0.1, az: -90, el: 50, halb: 4.7, fov: 28, breit: 0.86 },
    hand: { x: 0.05, y: 1.1, z: 0, az: -90, el: 20, halb: 1.18, fov: 24, breit: 1 }
  };
  const s = new RadlHindernis(document.getElementById('buehne')), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, bewege, flug, sagen, weich, misch, klemm, strecke, antworten, auflage } = U;
  const ab = (k, x) => ({ ...k, x: k.x + x }), UEBER = { x: -6.5, y: 0, z: 1.2, az: 190, el: 62, halb: 5.6 }, BLICK = -122, FELD = -150, START = -7, WARTEN = { ...WARTET, blick: 0, fuss: 1, dreh: 0 };

  // ---------- Fahren: der Fuchs rollt nach x, z und dreht das Rad dabei passend zum Bogen
  function fahre(sek, x1, z1 = s.haltung.z, { an = 0.01, aus = 0.01, k = null, tun = () => {} } = {}) {
    const { x: x0, z: z0 } = s.haltung, k0 = U.sicht.k;
    return lauf(sek, t => {
      const q = klemm(strecke(t, an, aus)), x = misch(x0, x1, q); s.stelle({ x, z: misch(z0, z1, weich(q)), dreh: -Math.atan(6 * q * (1 - q) * (z1 - z0) / (x1 - x0)) * 180 / Math.PI, weg: x, ...tun(t) });
      if (k) { const w = weich(Math.min(1, t * 1.6)), n = ab(k, x); U.sicht = { ...U.sicht, k: Object.fromEntries(Object.keys(n).map(i => [i, misch(k0[i], n[i], w)])) }; }
    });
  }
  const TEMPO = 8.3, NAH = -15;                                                  // Autos fahren 30 km/h. Beim Anhalten des Bilds ist das Auto 15 m hinter dem Fuchs
  const hintenKommt = (sek, auto) => { const x = s.haltung.x; return lauf(sek, t => { if (auto) s.von_hinten(x + NAH - TEMPO * sek * (1 - t), seite(), x); }); };
  const seite = () => s.haltung.z > 2 ? -0.7 : -2.1;                            // so weit links überholt das Auto: mindestens 1,5 m neben dem Fuchs
  async function hintenVorbei(rollt = 0) { // Auto überholt den Fuchs und das Hindernis
    const x0 = s.haltung.x, von = x0 + NAH, bis = x0 + 34, sei = seite();
    await lauf((bis - von) / TEMPO, t => { const x = misch(von, bis, t), n = x - x0; s.von_hinten(x, sei, x0); s.stelle({ x: x0 + rollt * weich(t * 1.6), weg: x0 + rollt * weich(t * 1.6), blick: n < -4 ? BLICK : misch(BLICK, -8, weich((n + 4) / 9)) }); }); s.von_hinten(null);
  }
  const vornKommt = (sek, bis = 19) => lauf(sek, t => { s.von_vorn(bis + TEMPO * sek * (1 - t)); });
  const vornVorbei = (von = 19) => lauf((von + 18) / TEMPO, t => { const x = misch(von, -18, t); s.von_vorn(x); s.stelle({ blick: -24 * weich((9 - x) / 8) * (1 - weich((-1 - x) / 6)) }); }).then(() => s.von_vorn(null));
  const beschreiben = (was, die) => document.getElementById('buehne').setAttribute('aria-label', `Der Fuchs fährt mit dem Fahrrad auf ${was} zu, ${die} auf seiner Straßenseite steht`);
  const JANEIN = [['Ja', 'ja'], ['Nein', 'nein']], spaeter = liste => { U.knoepfe(liste); antworten.classList.add('spaeter'); U.messen(); }; // Knöpfe halten ihren Platz frei, bis das Bild steht

  // ---------- Stopp 1: Blick zurück
  let einordnenAb = START + 1.1;
  const mitteFeld = g => s.aufSchirm(s.haltung.x + Math.cos(g * Math.PI / 180) * 2, 0.2, s.haltung.z + Math.sin(g * Math.PI / 180) * 2);
  const nah = () => U.hochkant() ? { ...K.folge, x: 3.2, z: 1.2, breit: 0.72 } : K.folge;
  async function zurueck() {
    const T = TEXT.zurueck, FELDER = [[FELD, 'gut', 'links nach hinten'], [0, 'vorn', 'nach vorn'], [150, 'rechts', 'rechts nach hinten']]; U.beginn('zurueck', { x: START, z: F, fuss: 0 }); await flug(() => ab(nah(), START), 0.8); for (const [g] of FELDER) s.faecher(g);
    await new Promise(gut => {
      const antwort = wie => { if (wie !== 'gut') { sagen(T[wie]); return; } U.beiTipp(null); sagen(T.gut, true); gut(); };
      U.beiTipp((x, y) => { const p = s.wohin(x, y); if (!p || p.weit < 0.85 || p.weit > 3.1) return; const f = FELDER.find(([g]) => Math.abs((p.grad - g + 540) % 360 - 180) < 27); if (f) antwort(f[1]); });
      U.aufsBild(FELDER.map(([, , name]) => `<button class="feld" aria-label="${name}"></button>`).join(''), () => FELDER.forEach(([g], i) => U.stelle(auflage.children[i], mitteFeld(g)))); [...auflage.children].forEach((k, i) => { k.onclick = () => antwort(FELDER[i][1]); });
    });
    const p = mitteFeld(FELD); s.leer(); s.faecher(FELD, 'richtig'); U.aufsBild(''); U.haken(p.x, p.y); await bewege(0.55, { blick: BLICK }); await U.geschafft('zurueck');
  }

  // ---------- Stopp 2 und 4: Kommt von hinten jemand? Vor dem freien Blick kommen null, ein oder zwei Autos
  const gezogen = {};
  function wuerfeln(wo) { const v = window.radlFilm && radlHindernisse.vorgabe; if (v && v[wo] >= 0) return v[wo]; let n; do { const w = Math.random(); n = w < 0.3 ? 0 : w < 0.85 ? 1 : 2; } while (n === gezogen[wo]); return gezogen[wo] = n; }
  async function hintenFrei(T, name, noch, rollt) { // rollt: Meter, die der Fuchs beim Schauen und beim Warten weiterfährt
    for (; ; noch--) {
      const auto = noch > 0, x0 = s.haltung.x; s.faecher(FELD, 'blick'); await U.fensterAuf(); s.leer(); await lauf(0.3);
      if (rollt) await Promise.all([lauf(2, t => { const x = x0 + rollt * strecke(t, 0.2, 0.3); s.stelle({ x, weg: x }); if (auto) s.von_hinten(x + NAH - TEMPO * 1.8 * (1 - t), seite(), x); })]); else await hintenKommt(2, auto); U.vonHinten(auto);
      s.faecher(FELD, 'blick');
      await new Promise(gut => {
        U.knoepfe(JANEIN, (wert, k) => {
          const passt = (wert === 'nein') === auto; if (!passt && !auto) { U.blass(k); sagen(T.leer); return; }
          if (passt) U.richtig(k); else U.blass(); sagen(passt ? auto ? T.warten : T.frei : T.auto, passt); gut();
        });
      });
      if (!auto) break;
      await lauf(0.7); s.leer(); await U.fensterZu(); await hintenVorbei(rollt * 0.6); sagen(T.vorbei); await U.weiter(); sagen(T.schauen || T.frage); spaeter(JANEIN); await bewege(0.5, { blick: BLICK });
    }
    await lauf(0.9); s.leer(); await U.fensterZu(); await bewege(0.4, { blick: 0 }); await bewege(0.4, { links: 1 }); await U.geschafft(name);
  }
  async function ausweichen() {
    U.beginn('ausweichen', { x: START, z: F, fuss: 0, blick: BLICK }); spaeter(JANEIN); await flug(ab(K.folge, START + 1), 0.8); await hintenFrei(TEXT.ausweichen, 'ausweichen', U.ziehen('hinten', () => wuerfeln('hinten')), 1.1); einordnenAb = s.haltung.x;
  }

  // ---------- Stopp 3: einordnen, dann kommt Gegenverkehr
  async function einordnen(gegen) { // Handzeichen, beide Hände an den Lenker, nach links fahren und vor dem Hindernis halten
    const x = s.haltung.x; if (s.haltung.links < 1) await bewege(0.4, { links: 1 }); const sek = 0.8 + 0.35 + 2.6; if (gegen) vornKommt(sek);
    await fahre(0.8, x + 0.8, F, { an: 0.4, k: K.folge }); await fahre(0.35, x + 1.3, F, { k: K.folge, tun: t => ({ links: 1 - weich(t) }) });
    await fahre(2.6, WARTET.x, WARTET.z, { aus: 0.6, k: K.weit, tun: t => ({ fuss: weich((t - 0.8) * 5) }) });
  }
  const WER = [['Der Fuchs', 'fuchs'], ['Das Auto', 'gut']];
  async function gegen() {
    const T = TEXT.gegen; U.beginn('gegen', { x: einordnenAb, z: F, fuss: 0, links: 1 }); spaeter(WER); await flug(ab(K.folge, einordnenAb), 0.5); await einordnen(true);
    await new Promise(gut => U.knoepfe(WER, (wie, k) => { if (wie === 'gut') U.richtig(k); else U.blass(); sagen(T[wie], wie === 'gut'); gut(); })); await lauf(0.6); await vornVorbei(); await U.geschafft('gegen');
  }

  // ---------- Stopp 4: Der erste Blick ist veraltet
  async function nochmal() {
    const T = TEXT.nochmal; U.beginn('nochmal', WARTEN); const wahl = new Promise(gut => U.knoepfe([['Weiterfahren', 'los'], ['Nach hinten schauen', 'gut']], (wie, k) => { if (wie !== 'gut') { U.blass(k); sagen(T.los); return; } U.richtig(k); gut(); })); U.messen();
    await flug(ab(K.folge, WARTET.x), 0.8); await wahl; await lauf(0.7); sagen(T.schauen); spaeter(JANEIN); await bewege(0.5, { blick: BLICK }); await hintenFrei(T, 'nochmal', U.ziehen('wieder', () => wuerfeln('wieder')), 0);
  }

  // ---------- Stopp 5: Abstand zur Baustelle. Gemessen vom Lenker: A gut 3 m, B gut 1 m, C 10 cm
  const SPUREN = [['A', VORBEI - 2.05, '3 Meter'], ['B', VORBEI, '1 Meter'], ['C', KANTE - 0.42, '10 Zentimeter']], spurbild = () => U.hochkant() ? { ...K.spur, breit: 0.71 } : K.spur, NEBEN = 9.4;
  const vorbeifahren = async (bis, k) => { await fahre(1.7, 6.3, VORBEI, { an: 0.5, k, tun: t => ({ fuss: 1 - weich(t * 4) }) }); await fahre((bis - 6.3) / 3.2, bis, VORBEI, { aus: 0.35, k }); };
  async function abstand() {
    const T = TEXT.abstand; U.beginn('abstand', { ...WARTEN, links: 1 }); flug(spurbild, 0.9); await lauf(0.4); await bewege(0.5, { links: 0 });
    const L = VORN + 0.3; for (const [, z] of SPUREN) { s.band(L, L + 2.6, z - 0.075, z + 0.075, '#ffffff'); s.band(L + 0.03, L + 2.57, z - 0.042, z + 0.042, '#11b4c8', 1, 0.075); }
    const p = () => SPUREN.map(([n, z]) => s.aufSchirm(n === 'C' && innerHeight < 520 ? L + 3.4 : L - 0.45, 0.05, z)); // auf dem quer gehaltenen Handy steht C am anderen Ende, sonst berühren sich die Knöpfe
    await lauf(0.1);
    await new Promise(gut => {
      const antwort = n => { if (n !== 'B') { sagen(T[n]); U.blass(auflage.querySelector(`[data-wert="${n}"]`)); return; } U.beiTipp(null); sagen(T.gut, true); gut(); };
      U.aufsBild(SPUREN.map(([n, , weit]) => `<button class="abc" data-wert="${n}" aria-label="Spur ${n}, ${weit} neben der Baustelle">${n}</button>`).join(''), () => p().forEach((q, i) => U.stelle(auflage.children[i], q))); for (const k of auflage.children) k.onclick = () => antwort(k.dataset.wert);
      U.beiTipp((x, y) => { const n = U.strich(x, y, SPUREN.map(([n, z]) => [n, L, L + 2.6, z])); if (n) antwort(n); });
    });
    const b = p()[1]; s.leer(); U.aufsBild(''); U.haken(b.x, b.y); const gruen = s.band(VORN, 12.5, KANTE - 1, KANTE, '#35b565', 0); lauf(1.6, t => { gruen.material.opacity = 0.85 * weich(t * 2 - 1); }); await vorbeifahren(NEBEN, { ...spurbild(), x: spurbild().x - NEBEN + 1.2 });
    const mass = () => { const [i, a] = [KANTE - 1, KANTE].map(z => s.aufSchirm(NEBEN + (U.hochkant() && innerHeight < 740 ? -0.6 : 2.5), 0.08, z)), y = i.y; for (const w of auflage.querySelectorAll('path')) w.setAttribute('d', `M${i.x + 3} ${y}H${a.x - 3}M${i.x + 12} ${y - 8}L${i.x + 3} ${y}l9 8M${a.x - 12} ${y - 8}L${a.x - 3} ${y}l-9 8`); const m = auflage.querySelector('.mass'); m.style.left = i.x - 12 - m.offsetWidth + 'px'; m.style.top = y + 'px'; };
    U.aufsBild('<svg class="masslinien" aria-hidden="true"><path/><path/></svg><p class="mass">1 Meter</p>', mass); await U.geschafft('abstand');
  }

  // ---------- Stopp 6: Handzeichen rechts und wieder einordnen
  const DANACH = 14.8, RECHTS = 21.5;
  async function wiederRechts(k) { if (s.haltung.rechts < 1) await bewege(0.4, { rechts: 1 }); await fahre(0.8, DANACH + 1.2, VORBEI, { an: 0.4, k }); await fahre(0.35, DANACH + 1.8, VORBEI, { k, tun: t => ({ rechts: 1 - weich(t) }) }); await fahre(1.9, RECHTS, F, { aus: 0.4, k }); }
  async function zeichen() {
    const T = TEXT.zeichen; U.beginn('zeichen', { x: NEBEN, z: VORBEI, fuss: 0 });
    const wahl = new Promise(gut => U.bilder([['Linker Arm', 'links', BILDER.hand[0]], ['Rechter Arm', 'gut', BILDER.hand[1]], ['Kein Handzeichen', 'kein', BILDER.hand[2]]], (wie, k) => { if (wie !== 'gut') { U.blass(k); sagen(T[wie]); return; } U.richtig(k); sagen(T.gut, true); gut(); }));
    // gefragt wird erst, wenn der Fuchs wirklich vorbei ist
    sagen(T.faehrt); antworten.classList.add('spaeter'); await flug(ab(K.folge, NEBEN), 0.7); await fahre(1.8, DANACH, VORBEI, { an: 0.3, aus: 0.4, k: K.folge }); sagen(T.frage); antworten.classList.remove('spaeter'); await wahl; await bewege(0.45, { rechts: 1 }); await lauf(0.5); await wiederRechts(K.folge); await U.geschafft('zeichen');
  }

  // ---------- Zum Schluss: Die SuS entscheiden jeden Schritt selbst. verkehr: Auto von hinten, Gegenverkehr, Auto von hinten nach dem Warten
  const FAELLE = [[0, 1, 1], [1, 1, 0], [1, 0, 0], [0, 1, 0]]; let fall = -1;
  function verkehrZiehen() { const v = window.radlFilm && radlHindernisse.vorgabe; if (v && v.fall) return v.fall.slice(); let n; do n = Math.floor(Math.random() * FAELLE.length); while (n === fall); fall = n; return FAELLE[n].slice(); }
  async function selbst() {
    const T = TEXT.selbst, [h1, g, h2] = U.ziehen('fall', verkehrZiehen), z = { ort: 'rechts', hinten: !!h1, nah: false, frisch: false, gegen: !!g, gewartet: false, arm: false }; document.body.classList.add('selbst'); U.beginn('selbst', { x: START - 4, z: F, fuss: 0 }); s.hindernis('lieferwagen'); beschreiben('einen Lieferwagen', 'der');
    let fertig, frei = false; const ende = new Promise(gut => { fertig = gut; }), sperren = zu => { frei = !zu; for (const k of antworten.children) k.disabled = zu; }, zu = async () => { if (s.fenster) { s.leer(); await U.fensterZu(); } if (s.haltung.blick) await bewege(0.3, { blick: 0 }); };
    const noch = () => z.ort === 'rechts' ? HILFE.hinten : z.gewartet ? HILFE.inzwischen : HILFE.wieder; // vor dem Vorbeifahren schaut der Fuchs immer noch einmal, auch wenn er nicht warten musste
    const TUN = {
      async schauen() { // schauen darf er immer, solange er noch nicht vorbei ist
        if (z.ort === 'vorbei') return HILFE.einordnen; if (s.fenster) return z.nah ? HILFE.auto : ''; if (z.arm) await bewege(0.3, { links: 0 }); z.arm = false; await bewege(0.45, { blick: BLICK }); await U.fensterAuf(); await hintenKommt(1.6, z.hinten); U.vonHinten(z.hinten); s.faecher(FELD, 'blick'); z.nah = z.hinten; z.frisch = !z.hinten; sagen(T.schaut);
      },
      async links() {
        if (z.ort === 'vorbei') return HILFE.einordnen; if (z.nah) return HILFE.auto; if (z.ort === 'mitte' && z.gegen) return HILFE.gegen; if (!z.frisch) return noch(); await zu();
        if (z.ort === 'rechts') { await einordnen(z.gegen); z.ort = 'mitte'; z.frisch = false; sagen(T.links); U.ansagen(z.gegen ? 'Von vorn kommt ein blaues Auto.' : 'Von vorn kommt kein Auto.'); } else if (z.arm) return HILFE.arm; else { await bewege(0.4, { links: 1 }); z.arm = true; sagen(T.arm); }
      },
      async warten() {
        if (z.nah) { s.leer(); await U.fensterZu(); await hintenVorbei(z.ort === 'rechts' ? 0.5 : 0); z.nah = z.hinten = z.frisch = false; z.gewartet = z.ort === 'mitte'; sagen(T.gewartet); return; }
        if (z.ort === 'mitte' && z.gegen) { await zu(); await vornVorbei(); U.ansagen(''); z.gegen = z.frisch = false; z.gewartet = true; z.hinten = !!h2; sagen(T.gewartet); return; }
        return z.ort === 'vorbei' ? HILFE.einordnen : z.frisch ? HILFE.niemand : noch();
      },
      async vorbei() {
        if (z.ort === 'vorbei') return HILFE.einordnen; if (z.nah) return HILFE.auto; if (z.ort === 'mitte' && z.gegen) return HILFE.gegen; if (!z.frisch) return noch(); if (z.ort === 'rechts' || z.gewartet && !z.arm) return HILFE.zeigen;
        await zu(); if (z.arm) await bewege(0.4, { links: 0 }); await vorbeifahren(DANACH, K.folge); z.ort = 'vorbei'; sagen(T.vorbei);
      },
      async rechts() { if (z.ort !== 'vorbei') return z.ort === 'rechts' && !z.frisch ? HILFE.hinten : HILFE.rechts; await wiederRechts(K.folge); z.ort = 'fertig'; sagen(T.gut, true); RadlTon.richtig(); fertig(); }
    };
    U.bilder([['Nach hinten schauen', 'schauen'], ['Handzeichen links', 'links'], ['Warten', 'warten'], ['Vorbeifahren', 'vorbei'], ['Handzeichen rechts', 'rechts']].map(([n, w]) => [n, w, BILDER.tun[w]]), async (wie, k) => { // was nicht geht, meldet sich sofort. Alles andere war richtig und bekommt gleich beim Losfahren seine Zahl
      if (!frei) return; sperren(true); RadlTon.tipp(); const tat = TUN[wie](), hilfe = await Promise.race([tat, lauf(0.1)]); if (hilfe === undefined) U.nummer(k); else if (hilfe) U.hinweis(hilfe); await tat; if (z.ort !== 'fertig') sperren(false);
    }); U.messen(); sperren(true);
    U.sicht = { ...U.sicht, k: ab(K.weit, START - 4) }; flug(ab(K.folge, START), 1.8); await fahre(1.8, START, F, { aus: 0.5 }); sperren(false); await ende; sperren(true); await U.geschafft('selbst');
  }

  // ---------- Ende: noch einmal die ganze Vorbeifahrt ohne Stopp
  async function fahrt() {
    const k = { ...K.folge, x: 2.6, el: 21, halb: 3.3, breit: 1 }, A = START - 8, hin = t => ({ blick: BLICK * weich(t) }), her = t => ({ blick: BLICK * (1 - weich(t * 2 - 1)) });
    s.stelle({ x: A, z: F, fuss: 0 }); U.sicht = { ...U.sicht, k: ab(K.folge, A) }; await flug(ab(k, A), 0.8); await fahre(0.8, A + 1.6, F, { an: 0.5, k, tun: hin }); await fahre(0.8, A + 3.4, F, { k, tun: her });
    await fahre(0.4, A + 4.4, F, { k, tun: t => ({ links: weich(t) }) }); await fahre(0.8, A + 6.4, F, { k }); await fahre(0.4, A + 7.4, F, { k, tun: t => ({ links: 1 - weich(t) }) });
    await fahre(1.6, -3, WARTET.z, { k }); await fahre(0.8, -0.6, WARTET.z, { k, tun: hin }); await fahre(0.8, 1.8, WARTET.z, { k, tun: her }); await fahre(1.5, 6.4, VORBEI, { k }); await fahre(2.6, DANACH, VORBEI, { k }); // links in der Spur schaut er noch einmal nach hinten
    await fahre(0.4, DANACH + 1.2, VORBEI, { k, tun: t => ({ rechts: weich(t) }) }); await fahre(0.8, DANACH + 3.6, VORBEI, { k }); await fahre(0.4, DANACH + 4.8, VORBEI, { k, tun: t => ({ rechts: 1 - weich(t) }) }); await fahre(2, DANACH + 10.8, F, { k }); await fahre(2.6, DANACH + 16, F, { aus: 0.8, k });
  }

  // ---------- Station: Das Bild beim Öffnen zeigt die Baustelle, der Fuchs kommt erst angefahren. Der Vorspann fliegt zu ihm und endet beim Bild der ersten Frage
  function standbild() { s.stelle({ ...RadlStationsSzene.RUHE, x: START - 2, z: F, fuss: 0, weg: 0 }); if (MAULWURF) s.maulwurf(1, 20); }
  async function vorspann() {
    if (MAULWURF) lauf(0.7, t => { s.maulwurf(1, 20 + 160 * weich(t)); }).then(() => lauf(0.4, t => { s.maulwurf(1 - weich(t), 180); })); // der Maulwurf sieht den Fuchs und verschwindet im Loch
    lauf(3.4, t => { const x = START - 2 * (1 - klemm(strecke(t, 0.2, 0.4))); s.stelle({ x, weg: x - START + 2 }); }); await flug({ ...ab(nah(), START), az: 270 }, 3.4, UEBER); U.sicht = { ...U.sicht, k: ab(nah(), START) };
  }
  const mitRaeumen = tun => async n => { document.body.classList.remove('selbst'); s.hindernis('baustelle'); beschreiben('eine Baustelle', 'die'); await tun(n); };

  // ---------- Bilder für die Auswahl, einmal gemalt
  const pose = (o, k) => s.karte(() => s.stelle({ ...RadlStationsSzene.RUHE, z: 0, fuss: 0, ...o }), k), LEER_X = 40, nahe = { ...ab(K.hand, LEER_X), az: -112, el: 22, halb: 1.12, z: -0.05, y: 1.4 };
  const BILDER = { hand: [{ links: 1 }, { rechts: 1 }, {}].map(o => pose({ x: LEER_X, ...o }, ab(K.hand, LEER_X))) }; s.hindernis('lieferwagen');
  BILDER.tun = { schauen: pose({ x: LEER_X, blick: BLICK }, nahe), links: pose({ x: LEER_X, links: 1 }, { ...ab(K.hand, LEER_X), halb: 1.12, y: 1.4 }), warten: pose({ x: WARTET.x, z: WARTET.z, fuss: 1 }, { x: 4, y: 1.25, z: 1.5, az: -128, el: 22, halb: 1.8, fov: 28, breit: 1 }), vorbei: pose({ x: 9.6, z: VORBEI }, { x: 9.6, y: 1, z: 0.6, az: -90, el: 30, halb: 1.8, fov: 28, breit: 1 }), rechts: pose({ x: LEER_X, rechts: 1 }, { ...ab(K.hand, LEER_X), halb: 1.12, y: 1.4 }) };
  s.hindernis('baustelle');

  if (window.radlFilm) window.radlHindernisse = { schritt: U.schritt, zeichnen: U.zeichnen, s, TEXT, HILFE, SPUREN, mitteFeld, get sicht() { return U.sicht; }, get anzahl() { return U.anzahl; }, vorgabe: null }; // für die Prüfung
  U.starten({ standbild, vorspann, schritte: Object.fromEntries(Object.entries({ zurueck, ausweichen, gegen, nochmal, abstand, zeichen, selbst, ende: n => U.ende(n, fahrt) }).map(([n, tun]) => [n, mitRaeumen(tun)])) }); s.schildDa.then(U.zeichnen);
})();
