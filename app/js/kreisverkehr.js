/* Station 11 Kreisverkehr. Hier stehen Texte und Ablauf. Motor ist gefuehrt.js, Rahmen station.js, Kreisverkehr, Autos und Fußgänger kreisverkehr-szene.js.
   Kern: Hinein ohne Handzeichen, hinaus mit Handzeichen. Wer schon im Kreis fährt, hat Vorfahrt.
   Typischer Fehler: Handzeichen beim Hineinfahren, keines beim Hinausfahren.
   Ablauf: kurze Animation, die fünf Schritte als ruhige Bilder (schritte.js), dreimal dieselbe Frage an der Einfahrt (links, rechts, blinkt), dann das Handzeichen selbst im richtigen Augenblick geben (zeichen), Fußgänger beim Hinausfahren, zuletzt eine ganze Fahrt ohne Hilfen (selbst).
          „links“ und „blinkt“ unterscheiden sich nur im Blinker. „rechts“ ist der Gegensatz zu Station 4: Hier gilt nicht rechts vor links.
          Bei zeichen wird nur die Ausfahrt schwerer: zweite, dritte, dann gleich die erste. Das kann das Blatt nicht: Der Augenblick zählt.
   Fachlich: StVO § 8 Absatz 1a (mit Zeichen 205 und 215 hat Vorfahrt, wer im Kreis fährt; beim Hineinfahren nicht blinken), § 9 Absatz 1 (Hinausfahren ist Abbiegen: rechtzeitig ankündigen, vorher nach hinten schauen), Absatz 3 (Fußgänger zuerst).
   Ein Kreisverkehr ohne diese Schilder kommt hier nicht vor. Dort gilt rechts vor links, das würde beim Lernen der Regel stören.
   Eine falsche Antwort endet nie im Unfall: Der Fuchs wartet selbst oder fährt noch eine Runde.
   Eine Fahrt ist ein Zustand z, den reise() Schritt für Schritt weiterrechnet: Ort m auf dem Weg w, Tempo v, Arm, Blick, dazu Autos und Fußgänger. plan: Liste [wann, was], jeder Punkt gilt einmal */
(function () {
  'use strict';
  const { weg, ueberweg } = RadlKreis, $ = id => document.getElementById(id);

  // ---------- Texte
  const GENAU = 'Genau.', NOCH = 'Noch nicht.', MUSS = 'Der Fuchs muss warten.', FRAGE = ['Muss der Fuchs warten?', 'Er möchte in den Kreis fahren. Schau, wo das Auto ist.'], WANN = ['Wann gibt der Fuchs das Handzeichen?', 'Der blaue Pfeil zeigt dir seinen Weg.'];
  const SCHRITTE = [...document.querySelectorAll('#merksatz li')].map(e => e.textContent); // eine Quelle für Merksatz und Bilder
  const DAVOR = [NOCH, 'Beim Hineinfahren gibt der Fuchs kein Handzeichen.'], FRUEH = [NOCH, 'Vorher kommt noch eine andere Ausfahrt. Die anderen denken sonst, dass der Fuchs schon dort hinausfährt.'], ZUSPAET = ['Der Fuchs fährt noch eine Runde.', 'Er hat das Handzeichen nicht rechtzeitig gegeben. Deshalb bleibt er im Kreis.'];
  const TEXT = {
    film: { stopp: 'Zum Anfang', frage: ['Der Fuchs fährt durch einen Kreisverkehr.', 'Beobachte ihn: Wann gibt er ein Handzeichen?'],
      heran: ['Der Fuchs fährt langsam heran.', 'Er gibt kein Handzeichen.'], links: ['Er schaut nach links.', 'Im Kreis kommt ein Auto. Es hat Vorfahrt, deshalb wartet der Fuchs.'], hinein: ['Die Einfahrt ist frei.', 'Der Fuchs fährt nach rechts in den Kreis.'],
      zeichen: ['Er schaut nach hinten und gibt ein Handzeichen nach rechts.', 'So zeigt er, dass er bei der nächsten Ausfahrt hinausfahren möchte.'], fuss: ['Er schaut noch einmal nach hinten und achtet auf Fußgänger.', 'Die Frau geht zuerst über die Straße.'], weiter: ['Der Fuchs fährt weiter.', 'Er hat den Kreisverkehr verlassen.'] },
    schritte: { stopp: 'Die fünf Schritte', frage: ['So fährst du durch den Kreisverkehr.', 'Lies die fünf Schritte und schau dir die Bilder an. Lerne die Schritte auswendig.'],
      ueben: ['Kannst du die fünf Schritte auswendig?', 'Sprich den Schritt zuerst selbst. Tippe dann auf das Bild und vergleiche.'] },
    links: { stopp: 'An der Einfahrt, 1 von 3', frage: FRAGE, wartet: [GENAU, 'Das Auto ist schon im Kreis. Wer im Kreis fährt, hat Vorfahrt.'], faehrt: [MUSS, 'Das Auto ist schon im Kreis. Es hat Vorfahrt.'], vorbei: ['Das Auto ist vorbei.', 'Jetzt ist die Einfahrt frei. Der Fuchs fährt in den Kreis.'] },
    rechts: { stopp: 'An der Einfahrt, 2 von 3', frage: FRAGE, faehrt: [GENAU, 'Rechts vor links gilt hier nicht. Das Auto steht noch vor dem Kreis und von links kommt niemand.'], wartet: ['Der Fuchs darf fahren.', 'Rechts vor links gilt hier nicht. Das Auto steht noch vor dem Kreis und von links kommt niemand.'] },
    blinkt: { stopp: 'An der Einfahrt, 3 von 3', frage: FRAGE, wartet: [GENAU, 'Verlass dich nicht nur auf den Blinker. Der Fuchs wartet, bis das Auto wirklich hinausfährt.'], faehrt: [MUSS, 'Verlass dich nicht nur auf den Blinker. Das Auto ist noch im Kreis und hat Vorfahrt.'], vorbei: ['Das Auto ist hinausgefahren.', 'Jetzt ist die Einfahrt frei. Der Fuchs fährt in den Kreis.'] },
    zeichen: { stopp: 'Du gibst das Handzeichen', frage: WANN, faehrt: WANN, davor: DAVOR, frueh: FRUEH, spaet: ZUSPAET,
      los: [['Gib das Handzeichen für den Fuchs.', 'Er möchte bei der zweiten Ausfahrt hinausfahren. Tippe im richtigen Augenblick.'], ['Jetzt möchte der Fuchs nach links.', 'Auch dafür fährt er nach rechts in den Kreis. Er fährt bei der dritten Ausfahrt hinaus.'], ['Jetzt fährt der Fuchs gleich bei der ersten Ausfahrt hinaus.', 'Achte darauf, wann er im Kreis ist.']],
      gut: [[GENAU, 'Der Fuchs ist an der ersten Ausfahrt vorbei. Jetzt zeigt er, dass er bei der nächsten hinausfahren möchte.'], [GENAU, 'Der Fuchs ist an der zweiten Ausfahrt vorbei. Erst danach gibt er das Handzeichen.'], [GENAU, 'Der Fuchs ist im Kreis und die nächste Ausfahrt ist schon seine. Deshalb gibt er das Handzeichen sofort.']],
      still: ['Schau noch einmal genau hin.', 'Bei der nächsten Ausfahrt möchte der Fuchs hinausfahren.'] },
    fuss: { stopp: 'An der Ausfahrt', frage: ['Darf der Fuchs jetzt hinausfahren?', 'Sein Handzeichen hat er schon gegeben.'], wartet: [GENAU, 'Die Frau geht über die Straße. Wer aus dem Kreis hinausfährt, lässt Fußgänger zuerst gehen.'], faehrt: [MUSS, 'Das Handzeichen zeigt nur, wohin er fahren möchte. Die Frau darf zuerst über die Straße gehen.'] },
    selbst: { stopp: 'Jetzt du', frage: ['Fahre mit dem Fuchs durch den Kreisverkehr.', ''], zwei: ['Der Fuchs möchte bei der zweiten Ausfahrt hinausfahren.', 'Merke dir den blauen Pfeil, beim Losfahren verschwindet er. Du sagst, wann der Fuchs wartet und wann er das Handzeichen gibt.'], drei: ['Der Fuchs möchte bei der dritten Ausfahrt hinausfahren.', 'Merke dir den blauen Pfeil, beim Losfahren verschwindet er. Du sagst, wann der Fuchs wartet und wann er das Handzeichen gibt.'],
      faehrt2: ['Der Fuchs möchte zur zweiten Ausfahrt.', 'Tippe im richtigen Augenblick.'], faehrt3: ['Der Fuchs möchte zur dritten Ausfahrt.', 'Tippe im richtigen Augenblick.'], davor: DAVOR, frueh: FRUEH, spaet: ZUSPAET,
      wartet: [GENAU, 'Im Kreis kommt ein Auto. Es hat Vorfahrt.'], wartetFuss: [GENAU, 'Der Fuchs lässt den Jungen zuerst über die Straße gehen.'], zeigt: [GENAU, 'Der Fuchs zeigt, dass er bei der nächsten Ausfahrt hinausfahren möchte.'], frei: ['Der Weg ist frei.', 'Der Fuchs fährt weiter.'], niemand: ['Der Weg ist frei.', 'Hier muss der Fuchs nicht warten.'], einfahrtFrei: ['Die Einfahrt ist frei.', 'Von links kommt niemand. Der Fuchs darf in den Kreis fahren.'], achte: ['Achte jetzt auf die Ausfahrt.', 'Geht dort jemand über die Straße?'], schon: [MUSS, 'Das Handzeichen hat er schon gegeben. Der Junge geht über die Straße.'], imKreis: ['Der Fuchs hat Vorfahrt.', 'Er ist schon im Kreis und muss nicht warten.'],
      selbstAuto: ['Der Fuchs hat selbst gebremst.', 'Im Kreis kommt ein Auto. Es hat Vorfahrt.'], selbstFuss: ['Der Fuchs hat selbst gebremst.', 'Ein Junge geht über die Straße. Er darf zuerst gehen.'],
      gut: [GENAU, 'Du hast den Fuchs sicher durch den Kreisverkehr geführt.'], fast: ['Der Fuchs ist am Ziel.', 'Mit dem Pfeil zurück kannst du die Fahrt noch einmal üben.'] },
    ende: { frage: ['Geschafft', 'Hinein fährst du ohne Handzeichen, hinaus mit Handzeichen. Das gilt für jede Ausfahrt.'] }
  };
  TEXT.zeichen.alle1 = TEXT.zeichen.los[0]; TEXT.zeichen.alle2 = TEXT.zeichen.los[1]; TEXT.zeichen.alle3 = TEXT.zeichen.los[2]; TEXT.zeichen.alle4 = TEXT.zeichen.gut[0]; TEXT.zeichen.alle5 = TEXT.zeichen.gut[2]; // damit die Leiste für jeden Text hoch genug ist

  // ---------- Kamera: x, y, z Ziel, az Richtung (-90 = genau hinter dem Fuchs, wenn er nach Osten fährt), el Höhe in Grad, halb = halbe Bildhöhe in Metern
  const hoch = () => innerWidth < innerHeight, G = Math.PI / 180;
  const K = {
    station: { x: -12.6, y: 0.4, z: 5.4, az: -99, el: 24, halb: 4.9, fov: 38, breit: 1.35 },
    einfahrt: o => { const zu = Math.min(0, o.x + 15.5) * 0.75 + Math.min(0, o.x + 27) * 0.25; return hoch() ? { x: -9 + zu, y: 0, z: 2.4, az: -90, el: 36, halb: 9.8, fov: 42, breit: 1.12 } : { x: -8.8 + zu, y: 0, z: 1.2, az: -90, el: 27, halb: 6.6, fov: 42, breit: 1.75 }; }, // o: Ort des Fuchses
    oben: () => ({ x: 0, y: 0, z: 0, az: -90, el: 56, halb: hoch() ? 17 : 14.5, fov: 34, breit: hoch() ? 0.98 : 1.1 }), // der ganze Kreis
    kreis: o => ({ x: o.x * 0.58, y: 0, z: o.z * 0.58, az: -90, el: 48, halb: hoch() ? 9.5 : 7.6, fov: 36, breit: 0.95 }) // schräg von oben, zieht mit dem Fuchs mit
  };
  const nah = (o, dreh) => { const vor = hoch() ? 3.2 : 4, a = dreh * G; return { x: o.x + Math.cos(a) * vor, y: 0.4, z: o.z - Math.sin(a) * vor, az: dreh - 90, el: hoch() ? 32 : 27, halb: hoch() ? 6 : 4.5, fov: 38, breit: hoch() ? 0.95 : 1.3 }; }; // hinter dem Fuchs her
  const s = new RadlKreis($('buehne')), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, flug, sagen, weich, misch, klemm, antworten } = U, RUHE = RadlStationsSzene.RUHE;
  const buehne = $('buehne'), ANFANG = buehne.getAttribute('aria-label'), beschreiben = text => buehne.setAttribute('aria-label', text); let geladen = false, kam = null;
  const sicht = k => { kam = k; U.sicht = { k: k(), ...RadlStation.rand() }; }, raus = k => { U.blass(k); k.onclick = null; k.setAttribute('aria-disabled', true); };
  addEventListener('resize', () => setTimeout(() => { if (kam && RadlStation.uebt) { sicht(kam); U.zeichnen(); } }));
  const mischK = (a, b, w) => Object.fromEntries(Object.keys(b).map(n => [n, misch(a[n], b[n], w)]));
  function blende(tun, sek = 0.6) { U.zeichnen(); const c = document.createElement('canvas'), d = s.r.domElement; c.width = d.width; c.height = d.height; c.className = 'blende'; c.getContext('2d').drawImage(d, 0, 0); buehne.append(c); tun(); U.zeichnen(); return lauf(sek, t => { c.style.opacity = 1 - weich(t); }).then(() => c.remove()); }

  // ---------- Die Fahrt
  const V = 2.5, BREMST = 1.4, SCHULTER = 118;                                   // Fuchs 9 km/h
  const neu = (w, m, mehr) => ({ w, m, v: V, arm: 0, armZiel: 0, blick: 0, blickZiel: 0, fuss: 0, uhr: 0, halt: null, autos: [], leute: [], plan: [], hoch: 0, hochZiel: 0, kamera: null, richtung: w.bei(m).dreh, ...mehr });
  const auto = (name, w, m, mehr) => ({ name, w, m, v: 4.6, vmax: 4.6, blinkt: 0, halt: null, ...mehr }), mensch = (name, w, m, mehr) => ({ name, w, m, bis: m, tempo: 1.35, ...mehr });
  function rollt(o, d, vmax, an = 1.2) { // anfahren, rollen, bis zum Haltepunkt sanft bremsen
    const weit = o.halt == null ? 1e9 : Math.max(0, o.halt - o.m), grenze = Math.min(vmax, Math.sqrt(2 * BREMST * weit)); o.bremst = grenze < o.v - 0.01 || weit < 0.05; o.v = grenze < o.v ? grenze : Math.min(grenze, o.v + an * d); o.m += Math.min(o.v * d, weit); if (weit < 0.02) { o.m = o.halt; o.v = 0; }
  }
  const nach = (wert, ziel, stueck) => wert < ziel ? Math.min(ziel, wert + stueck) : Math.max(ziel, wert - stueck);
  function rechne(z, d) {
    z.uhr += d; rollt(z, d, z.vmax || V); z.arm = nach(z.arm, z.armZiel, d * 3.2); z.blick = nach(z.blick, z.blickZiel, d * 260); z.fuss = nach(z.fuss, z.v < 0.4 && z.halt != null ? 1 : 0, d * 4); z.hoch = nach(z.hoch, z.hochZiel, d / 2.6);
    z.richtung += (z.w.bei(z.m + 1.2).dreh - z.richtung) * (1 - Math.exp(-d / 0.75)); for (const a of z.autos) rollt(a, d, a.vmax, 2); for (const p of z.leute) { p.geht = p.m < p.bis; p.m = Math.min(p.bis, p.m + p.tempo * d); }
    while (z.plan.length && z.plan[0][0](z)) z.plan.shift()[1](z);
  }
  const blinkt = a => (a.blinkt || a.m > a.w.kreis(a.w.ausfahrt - 86)) && a.m > a.w.linie && a.m < a.w.raus + 2.5 ? 1 : 0; // auch die Autos blinken vor ihrer Ausfahrt, nie beim Hineinfahren
  function zeige(z) {
    const o = z.w.bei(z.m), legt = z.w.bei(z.m - 0.5).dreh - z.w.bei(z.m + 0.5).dreh; s.stelle({ ...o, weg: z.m, neig: Math.max(-8, Math.min(8, legt * 0.7)) * klemm(z.v / V), rechts: weich(z.arm), blick: z.blick, fuss: weich(z.fuss) });
    for (const a of z.autos) s.fahrzeug(a.name, a.w, a.m, { blinkt: blinkt(a), brems: a.bremst, uhr: a.steht ? 0 : z.uhr }); for (const p of z.leute) s.mensch(p.name, p.w, p.m, p.geht ? 1 : 0);
  }
  const kamera = z => z.kamera ? z.kamera(z.w.bei(z.m)) : mischK(nah(z.w.bei(z.m), z.richtung), K.kreis(z.w.bei(z.m)), weich(z.hoch));
  const schwenk = (z, k) => { z.k0 = U.sicht.k; z.u0 = z.uhr; z.kamera = k; }; // andere Kamera mitten in der Fahrt, sanft
  const DAUER = 240; // länger dauert keine Fahrt
  function reise(z, ende) { // läuft, bis ende(z) wahr ist. Die Kamera kommt aus dem Bild davor sanft dazu
    let alt = 0, fertig = false, da = 0; z.k0 = U.sicht.k; z.u0 = z.uhr; z.eilig = false;
    return lauf(DAUER, t => {
      let dt = (t - alt) * DAUER; alt = t; if (dt > 5) z.eilig = true; while (dt > 1e-6 && !fertig) { const d = Math.min(dt, 1 / 30); dt -= d; rechne(z, d); fertig = !!ende(z); }
      zeige(z); da = U.ruhig || z.eilig ? 1 : weich((z.uhr - z.u0) / 1.6); kam = () => kamera(z); U.sicht = { k: da < 1 ? mischK(z.k0, kam(), da) : kam(), ...RadlStation.rand() }; return fertig;
    });
  }
  const steht = z => z.v === 0;
  const armRunter = (tun = () => {}) => [[z => z.m > z.w.raus - 1.6, z => { z.armZiel = 0; }], [z => z.arm === 0, z => { z.blickZiel = SCHULTER; tun(z); }], [z => z.blick === SCHULTER, z => { z.blickZiel = 0; z.vmax = V; }]]; // vor dem Bogen: beide Hände an den Lenker, noch einmal nach hinten schauen
  const linksSchauen = [[z => z.m > z.w.linie - 5, z => { z.blickZiel = -52; }], [z => z.m > z.w.linie - 0.5, z => { z.blickZiel = 0; }]]; // vor jeder Einfahrt, auch wenn niemand kommt

  // ---------- Die ganze Fahrt: am Anfang mit Text, am Ende der Übung noch einmal ohne
  const W2 = weg(0, 2);
  function ganz(T) {
    const sage = n => { if (T) sagen(T[n]); }, w = W2, a = auto('blau', weg(2, 3, 'auto'), 23.8), frau = mensch('frau', ueberweg(2), 0), z = neu(w, 25, { autos: [a], leute: [frau], kamera: K.einfahrt }); frau.m = frau.bis = frau.w.bord; frau.geht = false;
    z.plan = [[z => z.m > 34, () => sage('heran')], [z => z.m > 39.5, z => { sage('links'); z.blickZiel = -58; z.halt = w.halt; }], [z => a.m > a.w.kreis(395) && steht(z), z => { z.blickZiel = 0; sage('hinein'); }], [z => z.blick === 0, z => { z.halt = null; z.hoch = z.hochZiel = 1; schwenk(z, null); }],
      [z => z.m > w.kreis(268), z => { sage('zeichen'); z.blickZiel = SCHULTER; }], [z => z.blick === SCHULTER, z => { z.t = z.uhr; }], [z => z.uhr > z.t + 0.35, z => { z.blickZiel = 0; z.armZiel = 1; z.halt = w.rand; }], [z => z.m > w.raus - 4, () => { frau.bis = frau.w.drueben + 3; }],
      ...armRunter(z => { z.hoch = z.hochZiel = 0; schwenk(z, null); sage('fuss'); }), [z => steht(z) && frau.m > frau.w.drueben, z => { z.halt = null; sage('weiter'); }]];
    return z;
  }
  const fahrtBild = z => { zeige(z); sicht(() => kamera(z)); };
  async function fahrt(T) {
    beschreiben('Der Fuchs fährt mit dem Fahrrad durch einen Kreisverkehr. Zuerst lässt er ein Auto vorbei, das schon im Kreis fährt. Vor seiner Ausfahrt gibt er ein Handzeichen nach rechts. Dann lässt er eine Frau über die Straße gehen');
    const z = ganz(T); if (T) fahrtBild(z);
    if (U.ruhig) { if (T) await lauf(2.4); for (const [n, bis] of [['heran', z => z.m > 37], ['links', z => steht(z)], ['hinein', z => z.m > W2.kreis(225)], ['zeichen', z => z.arm === 1], ['fuss', z => z.m >= W2.rand], ['weiter', z => z.m > W2.raus + 12]]) { await reise(z, bis); if (T) sagen(T[n]); await lauf(2.4); } return; }
    await reise(z, z => z.m > W2.raus + 15);
  }
  async function film(name) { U.beginn(name, {}); await fahrt(TEXT.film); await U.geschafft(name, true); }

  // ---------- Die fünf Schritte auf einen Blick
  const A = RadlSchritte({ texte: SCHRITTE, malen: i => BILDER()[i] });
  async function schritte(name) {
    const T = TEXT[name]; await da; U.beginn(name, {}); const knopf = () => U.knoepfe([[A.offen() ? 'Sätze verdecken' : 'Alle Sätze zeigen', 'decken']], () => { RadlTon.tipp(); const zu = A.offen(); A.decken(zu); sagen(zu ? T.ueben : T.frage); knopf(); }); A.auf(knopf); knopf(); U.messen();
    await lauf(0.5); await U.geschafft(name); // kurze Pause: Ein Doppeltipp in der Animation überspringt so die Schritte nicht
  }

  // ---------- An der Einfahrt: dreimal dieselbe Frage. Rechts und links sind hier aus den Augen des Fuchses
  const FAHREN = [['Er muss warten', 'wartet'], ['Er darf fahren', 'faehrt']], spaeter = liste => { U.knoepfe(liste); antworten.classList.add('spaeter'); U.messen(); }; // Knöpfe halten ihren Platz frei, bis das Bild steht
  const entscheiden = (T, gut) => new Promise(weiter => U.knoepfe(FAHREN, (wie, k) => { if (wie === gut) U.richtig(k); else U.blass(); sagen(T[wie], wie === gut); weiter(); })); // Vorrang: Auch nach einem falschen Tipp geht es richtig weiter
  const HIER = 42.6, KOMMT = 312;                                                  // hier steht das Bild bei der Frage: Ort des Fuchses, Winkel des Autos auf seinem Weg
  const FAELLE = { // auto: Weg und Ort bei der Frage. frei: ab diesem Winkel ist der Weg für den Fuchs frei
    links: { gut: 'wartet', auto: () => { const w = weg(2, 3, 'auto'); return auto('rot', w, w.kreis(KOMMT)); }, frei: a => a.m > a.w.kreis(398), sicht: 'Links im Kreis fährt ein rotes Auto auf den Fuchs zu. Es blinkt nicht' },
    rechts: { gut: 'faehrt', auto: () => { const w = weg(1, 1, 'auto'); return auto('rot', w, w.halt, { halt: w.halt, v: 0, faehrtNach: true }); }, sicht: 'Rechts steht ein rotes Auto vor dem Kreis und möchte hineinfahren. Der Kreis ist leer' },
    blinkt: { gut: 'wartet', auto: () => { const w = weg(2, 2, 'auto'); return auto('rot', w, w.kreis(KOMMT), { blinkt: 1 }); }, frei: a => a.m > a.w.raus + 3.5, sicht: 'Links im Kreis fährt ein rotes Auto auf den Fuchs zu. Es blinkt rechts' }
  };
  async function einfahrt(name) {
    const T = TEXT[name], f = FAELLE[name], a = f.auto(), von = HIER - 7, sek = 7 / V; let z; beschreiben('Der Fuchs fährt auf den Kreisverkehr zu. ' + f.sicht); if (!f.auto().faehrtNach) a.m -= a.vmax * sek * 0.55;
    await blende(() => { U.beginn(name, {}); z = neu(W2, von, { autos: [a], kamera: K.einfahrt, plan: [[z => z.m > HIER - 2.5, z => { z.blickZiel = -52; }]] }); spaeter(FAHREN); fahrtBild(z); });
    const ziel = f.auto().m, tempo = a.vmax; if (!a.faehrtNach) a.vmax = a.v = tempo * 0.55; await reise(z, z => z.m >= HIER); a.m = ziel; a.steht = true; zeige(z); U.zeichnen(); a.steht = false;
    await entscheiden(T, f.gut); a.vmax = f.gut === 'wartet' ? 3.4 : tempo; await lauf(0.5);
    if (f.gut === 'wartet') { z.halt = W2.halt; z.blickZiel = -52; await reise(z, z => z.fuss === 1 && f.frei(a)); sagen(T.vorbei); z.blickZiel = 0; z.halt = null; await reise(z, z => z.m > W2.kreis(246)); }
    else { z.blickZiel = 0; await reise(z, z => z.m > W2.kreis(300)); }
    z.v = 0; await U.geschafft(name);
  }

  // ---------- Hauptübung: Handzeichen im richtigen Augenblick. ab: vorher ist es zu früh, zuSpaet: danach reicht der Weg nicht mehr für Blick, Handzeichen und beide Hände am Lenker, der Fuchs fährt weiter im Kreis
  const abHier = (w, bis) => bis === 1 ? w.linie + 0.4 : w.kreis(180 + 90 * (bis - 1) - 6), zuSpaet = w => w.raus - 4.8, HAND = [['Handzeichen', 'hand']];
  const gross = () => { for (const k of antworten.children) k.classList.add('gross'); };
  const armHoch = (z, T = []) => { z.vmax = 1.6; z.plan = [[z => z.blick === z.blickZiel, z => { z.t = z.uhr; }], [z => z.uhr > z.t + 0.2, z => { z.blickZiel = 0; z.armZiel = 1; }], ...T, ...armRunter()]; z.blickZiel = SCHULTER; };
  // Zu früh getippt: Der Arm bleibt unten, der Knopf ist kurz gesperrt. Wer weitertippt, verlängert die Pause. So führt Dauertippen nie zu „Genau“
  const gesperrt = z => { if (!z.irr) return false; z.irr = Math.max(z.irr, z.uhr + 0.8); return true; }, irrtum = (z, k) => { z.irr = z.uhr + 1.2; k.classList.add('pause'); };
  const sperreAuf = z => { if (z.irr && z.uhr > z.irr) { z.irr = 0; for (const k of antworten.children) k.classList.remove('pause'); } };
  async function eineFahrt(z, bis, i, T) { // Ergebnis: true = rechtzeitig
    const ab = abHier(z.w, bis + (z.runde || 0) * 4), ende = zuSpaet(z.w); let gezeigt = false; z.signal = false; z.irr = 0;
    const tipp = (w, k) => { if (z.signal || gesperrt(z)) return; if (z.m < ab) { irrtum(z, k); gezeigt = z.uhr; sagen(z.m < z.w.linie + 0.4 ? T.davor : T.frueh); return; } z.signal = true; U.richtig(k); sagen(T.gut[i], true); armHoch(z); };
    U.knoepfe(HAND, tipp); gross(); U.messen(); sagen(T.faehrt);
    await reise(z, z => { sperreAuf(z); if (gezeigt && !z.signal && z.uhr > gezeigt + 3) { gezeigt = false; sagen(T.faehrt); } return z.signal ? z.m > z.w.raus + 12 : z.m > ende; });
    return z.signal;
  }
  async function standbilder(w, bis, i, T) { // „Bewegung reduzieren“: ruhige Bilder statt der Fahrt
    const ab = abHier(w, bis), orte = [[w.linie - 6, 'davor'], ...(bis > 1 ? [[ab - 5, 'frueh']] : []), [ab + (bis > 1 ? 2.5 : 1.5), 'gut']];
    for (const [m, was] of orte) { const z = neu(w, m, { v: 0 }); fahrtBild(z); sagen(T.faehrt); await new Promise(gut => { U.knoepfe([...HAND, ['Weiterfahren', 'weiter']], (wie, k) => { if ((wie === 'hand') !== (was === 'gut')) { raus(k); sagen(was === 'gut' ? T.still : T[was]); return; } if (was === 'gut') { z.arm = 1; U.richtig(k); zeige(z); U.zeichnen(); } gut(); }); U.messen(); fahrtBild(z); U.zeichnen(); }); }
    sagen(T.gut[i], true);
  }
  const AUSFAHRT = [2, 3, 1], vonOben = (mehr = 0) => () => { const k = K.oben(); return { ...k, x: k.x - 4 - mehr, halb: k.halb + (hoch() ? 1 : 3) + mehr }; };
  let teilfahrt = 0; // hier geht es nach dem Pfeil zurück weiter. Jeder andere Schritt stellt sie auf 0
  async function zeichen(name) {
    const T = TEXT[name], erste = teilfahrt; beschreiben('Der Fuchs fährt durch den Kreisverkehr. Du entscheidest, wann er das Handzeichen gibt');
    for (const [i, bis] of AUSFAHRT.entries()) {
      if (i < erste) continue; teilfahrt = i;
      for (let gut = false; !gut;) {
        const w = weg(0, bis); let z = neu(w, 41, { v: 0.5, plan: [...linksSchauen] }); $('weiter').disabled = true;
        await blende(() => { if (i === erste) U.beginn(name, {}); s.wegraeumen(); s.wegpfeil(w, w.linie - 5, w.raus + 10); zeige(z); sicht(vonOben()); }); $('weiter').disabled = false; $('stopp').textContent = `${T.stopp}, Fahrt ${i + 1} von 3`;
        sagen(T.los[i]); await new Promise(los => { U.knoepfe([['Losfahren', 'los']], los); U.messen(); sicht(vonOben()); U.zeichnen(); }); U.angefangen();
        if (U.ruhig) { await standbilder(w, bis, i, T); gut = true; break; }
        while (!gut) { gut = await eineFahrt(z, bis, i, T); if (gut) break; U.blass(); sagen(T.spaet); z.v = 0; const eilig = z.eilig; await U.weiter(); if (eilig) break; // Die Runde selbst sieht man nicht, das Bild springt kurz vor die richtige Stelle
          const lang = weg(0, bis + 4); $('weiter').disabled = true; z = neu(lang, abHier(lang, bis + 4) - 7, { runde: 1 }); await blende(() => fahrtBild(z)); $('weiter').disabled = false; }
      }
      if (i < 2) await U.weiter();
    }
    await U.geschafft(name);
  }

  // ---------- An der Ausfahrt: Eine Frau geht schon über die Straße
  async function fuss(name) {
    const T = TEXT[name], w = W2, p = mensch('frau', ueberweg(2), 0); let z; beschreiben('Der Fuchs ist an der Ausfahrt. Vor ihm geht eine Frau von rechts über die Straße'); p.m = p.w.bord; p.bis = p.w.drauf;
    await blende(() => { U.beginn(name, {}); z = neu(w, w.raus - 6.5, { arm: 1, armZiel: 1, leute: [p] }); spaeter(FAHREN); z.plan = armRunter(); z.vmax = 2.2; fahrtBild(z); });
    z.halt = w.raus + 3; await reise(z, z => steht(z) && !p.geht); await entscheiden({ ...T }, 'wartet'); await lauf(0.4); p.bis = p.w.lang; z.halt = w.rand; await reise(z, z => steht(z) && p.m > p.w.drueben); z.halt = null; z.vmax = V; await reise(z, z => z.m > w.raus + 15); await U.geschafft(name);
  }

  // ---------- Zum Schluss: eine ganze Fahrt. Der Pfeil zeigt den Weg nur vor dem Losfahren
  const LAGEN = [{ bis: 3, auto: true, junge: false }, { bis: 2, auto: false, junge: true }, { bis: 2, auto: true, junge: true }, { bis: 3, auto: true, junge: true }]; let lage = -1;
  const KNOEPFE = [['Warten', 'warten'], ['Handzeichen', 'hand']];
  async function selbst(name) {
    const T = TEXT[name], L = LAGEN[U.ziehen(name, () => window.radlFilm && radlKreis.vorgabe >= 0 ? radlKreis.vorgabe : lage = (lage + 1) % LAGEN.length)], los = L.bis === 2 ? T.zwei : T.drei, faehrt = L.bis === 2 ? T.faehrt2 : T.faehrt3;
    let w = weg(0, L.bis), fehler = 0, seit = null; const a = auto('gelb', weg(2, 3, 'auto'), 0), p = mensch('junge', ueberweg(L.bis, -1), 0); a.m = a.w.kreis(396) - 3.6 * 7.6; a.vmax = a.v = 3.6; p.m = p.bis = p.w.bord; beschreiben('Der Fuchs fährt durch den Kreisverkehr. Du entscheidest, wann er wartet und wann er das Handzeichen gibt');
    const z = neu(w, 35, { v: 0.5, kamera: K.einfahrt, plan: [...linksSchauen], autos: L.auto ? [a] : [], leute: L.junge ? [p] : [] }), sage = (paar, gut) => { seit = z.uhr; sagen(paar, gut); };
    await blende(() => { U.beginn(name, {}); s.wegpfeil(w, w.linie - 5, w.raus + 10); zeige(z); sicht(vonOben(3)); }); sagen(los); await new Promise(gut => { U.knoepfe([['Losfahren', 'los']], gut); U.messen(); sicht(vonOben(3)); U.zeichnen(); }); U.angefangen(); await blende(() => s.leer(), 0.5); // den Weg sehen die SuS vor dem Losfahren, danach fahren sie ihn aus dem Kopf
    if (U.ruhig) { await selbstStill(L, T, w); await U.geschafft(name); return; }
    z.irr = 0; let runde = 0; const kommt = () => L.auto && a.m < a.w.kreis(398);
    const tun = (wie, k) => {
      if (wie === 'hand') {
        if (z.signal || gesperrt(z)) return; const ab = abHier(z.w, L.bis + runde * 4); if (z.m < ab) { fehler++; irrtum(z, k); sage(z.m < z.w.linie + 0.4 ? T.davor : T.frueh); return; }
        z.signal = true; RadlTon.richtig(); sage(T.zeigt, true); armHoch(z, [[z => z.m > z.w.raus - 4, () => { if (L.junge) p.bis = p.w.lang; }]]); return;
      }
      if (z.halt != null) return; if (z.m < z.w.halt) { if (kommt()) { z.halt = z.w.halt; z.blickZiel = -52; RadlTon.richtig(); sage(T.wartet, true); } else sage(T.einfahrtFrei); return; }
      if (z.m < z.w.linie) { sage(T.einfahrtFrei); return; } if (z.signal && p.bis < p.w.lang && z.m < z.w.raus - 1) { sage(T.achte); return; } // erst wenn der Junge losgeht, ist zu sehen, dass der Fuchs warten muss
      if (z.signal && L.junge && p.m < p.w.drueben) { z.halt = z.w.rand; RadlTon.richtig(); sage(T.wartetFuss, true); return; } sage(z.signal ? T.niemand : T.imKreis);
    };
    U.knoepfe(KNOEPFE, tun); gross(); U.messen(); sagen(faehrt); $('zurueckblaettern').disabled = false;
    for (;;) {
      const ende = zuSpaet(z.w);
      await reise(z, z => {
        sperreAuf(z); if (seit !== null && z.uhr > seit + 3.2 && z.halt == null && !z.signal) { seit = null; sagen(faehrt); }
        if (z.kamera && z.m > z.w.linie + 1) schwenk(z, null);
        if (z.signal && L.junge) z.vmax = p.m < p.w.drueben ? 1.6 : V; // langsam bleiben, solange der Junge auf der Straße ist. So bleibt Zeit zum Tippen
        const weit = z.v * z.v / 2 / BREMST + 0.15;
        if (z.m < z.w.halt && z.halt == null && kommt() && z.w.halt - z.m < weit) { fehler++; z.halt = z.w.halt; z.blickZiel = -52; sage(T.selbstAuto); }
        if (z.halt === z.w.halt && steht(z) && !kommt()) { z.halt = null; z.blickZiel = 0; sage(T.frei); }
        if (z.signal && z.m > z.w.raus && z.halt == null && L.junge && p.m < p.w.drueben && z.w.rand - z.m < weit) { fehler++; z.halt = z.w.rand; sage(T.selbstFuss); }
        if (z.halt === z.w.rand && steht(z) && p.m >= p.w.drueben) { z.halt = null; sage(T.frei); }
        return z.signal ? z.m > z.w.raus + 14 : z.m > ende;
      });
      // eilig: mit dem Pfeil übersprungen, dann fährt der Fuchs nicht von selbst weiter
      if (z.signal) break; fehler++; runde = 1; U.blass(); sagen(T.spaet); if (z.eilig) { await new Promise(gut => { U.knoepfe([['Noch einmal fahren', 'neu']], gut); U.messen(); }); return selbst(name); } await lauf(2.6); const lang = weg(0, L.bis + 4); await blende(() => { z.w = lang; z.m = abHier(lang, L.bis + 4) - 7; z.richtung = lang.bei(z.m).dreh; Object.assign(z, { autos: [], kamera: null, plan: [], irr: 0, arm: 0, armZiel: 0, blick: 0, blickZiel: 0 }); s.fahrzeug('gelb'); s.leer(); s.wegpfeil(lang, lang.raus - 9, lang.raus + 10); fahrtBild(z); }); U.knoepfe(KNOEPFE, tun); gross(); sagen(faehrt);
    }
    U.blass(); if (fehler) sagen(T.fast); else { sagen(T.gut, true); RadlTon.richtig(); } await U.geschafft(name);
  }
  async function selbstStill(L, T, w) {
    const ab = abHier(w, L.bis), a = auto('gelb', weg(2, 3, 'auto'), 0), p = mensch('junge', ueberweg(L.bis, -1), 0); a.m = a.w.kreis(KOMMT); p.m = p.bis = p.w.drauf;
    const orte = [[HIER, L.auto ? 'warten' : 'weiter', 'hinein'], [ab - 5, 'weiter', 'kreis'], [ab + 2.5, 'hand', 'hand'], [w.raus + 2.5, L.junge ? 'warten' : 'weiter', 'hinaus']];
    for (const [m, gut, wo] of orte) {
      const z = neu(w, m, { v: 0, autos: wo === 'hinein' && L.auto ? [a] : [], blick: wo === 'hinein' ? -52 : 0, leute: L.junge && wo !== 'hinein' ? [p] : [], kamera: wo === 'hinein' ? K.einfahrt : null }); s.fahrzeug('gelb'); s.mensch('junge'); fahrtBild(z); sagen(L.bis === 2 ? T.faehrt2 : T.faehrt3);
      await new Promise(fertig => { U.knoepfe([...KNOEPFE, ['Weiterfahren', 'weiter']], (wie, k) => {
        if (wie === gut) { RadlTon.richtig(); if (gut === 'hand') { z.arm = 1; zeige(z); U.zeichnen(); sagen(T.zeigt, true); U.knoepfe([['Weiterfahren', 'weiter']], fertig); return; } fertig(); return; } raus(k);
        sagen(wie === 'hand' ? (wo === 'hinein' ? T.davor : wo === 'kreis' ? T.frueh : L.junge ? T.schon : T.niemand) : wie === 'warten' ? (wo === 'hinein' ? T.einfahrtFrei : wo === 'hinaus' ? T.niemand : T.imKreis) : wo === 'hand' ? TEXT.zeichen.still : wo === 'hinein' ? [MUSS, T.wartet[1]] : [MUSS, T.wartetFuss[1]]);
      }); U.messen(); fahrtBild(z); U.zeichnen(); });
    }
    U.blass(); sagen(T.gut, true);
  }

  // ---------- Station: Das Bild beim Öffnen zeigt den Fuchs vor dem Kreisverkehr
  function standbild() { kam = null; $('weiter').disabled = false; for (const e of document.querySelectorAll('.blende')) e.remove(); s.wegraeumen(); const w = weg(2, 3, 'auto'), z = neu(W2, 41.6, { v: 0, autos: [auto('rot', w, w.kreis(300))] }); z.blick = -30; zeige(z); beschreiben(ANFANG); }

  // ---------- Bilder zu den Schritten, einmal gemalt, sobald die Schilder da sind
  let gemalt = null; function BILDER() {
    if (gemalt) return gemalt; const male = (z, k, tun = () => {}) => { const c = s.karte(() => { s.wegraeumen(); zeige({ ...neu(W2, z.m), v: 0, ...z }); tun(); }, k, k.halbesBild ? 138 : 280, 210); s.wegraeumen(); return c; }, wa = weg(2, 3, 'auto'), p = mensch('frau', ueberweg(2), 0); p.m = p.w.drauf + 1.2; p.geht = true;
    const oben = { fov: 34, breit: 1 }, schmal = { ...oben, y: 0.85, az: -58, el: 24, halb: 1.65, halbesBild: true };
    const neben = (a, b) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = a.width + b.width + 8; c.height = a.height; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(a, 0, 0); g.drawImage(b, a.width + 8, 0); return c; };
    return gemalt = [
      male({ m: 41.5 }, { ...oben, x: -15.6, y: 1.55, z: 3.5, az: -96, el: 14, halb: 2.6 }),
      male({ m: W2.halt, fuss: 1, blick: -58, autos: [auto('blau', wa, wa.kreis(330))] }, { ...oben, x: -11, y: 0.4, z: -0.9, az: -84, el: 28, halb: 4.6 }),
      male({ m: W2.kreis(211) }, { ...oben, x: -9.4, y: 0.6, z: 4.6, az: -112, el: 34, halb: 3.7 }, () => s.wegpfeil(W2, W2.linie - 1, W2.kreis(238))),
      neben(male({ m: W2.raus - 6.6, blick: SCHULTER }, { ...schmal, ...W2.bei(W2.raus - 6.6) }), male({ m: W2.raus - 5, arm: 1 }, { ...schmal, ...W2.bei(W2.raus - 5) })), // erst schauen, dann das Handzeichen
      male({ m: W2.rand, fuss: 1, leute: [p] }, { ...oben, x: 16, y: 0.8, z: 1.4, az: -96, el: 24, halb: 2.7 })
    ];
  }
  const sauber = tun => async n => { kam = null; if (n !== 'zeichen') teilfahrt = 0; $('weiter').disabled = n === 'ende'; for (const e of document.querySelectorAll('.blende')) e.remove(); A.weg(); beschreiben(ANFANG); await tun(n); }, alle = o => Object.fromEntries(Object.entries(o).map(([n, tun]) => [n, sauber(tun)]));
  const da = RadlSchilderwelt.laden(['205', '215']).then(() => { s.schilder(); geladen = true; U.zeichnen(); }, () => {});
  if (window.radlFilm) window.radlKreis = { schritt: U.schritt, zeichnen: U.zeichnen, U, s, TEXT, FAELLE, LAGEN, AUSFAHRT, SCHRITTE, weg, abHier, zuSpaet, vorgabe: -1, da: () => geladen, get sicht() { return U.sicht; }, get anzahl() { return U.anzahl; } }; // für die Prüfung
  U.starten({ standbild, schritte: alle({ film, schritte, links: einfahrt, rechts: einfahrt, blinkt: einfahrt, zeichen, fuss, selbst, ende: n => U.ende(n, () => { fahrt(null); }) }) });
})();
