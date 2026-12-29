/* Station 9 Links abbiegen. Hier stehen Texte und Ablauf. Motor ist gefuehrt.js, Rahmen station.js, Einmündung und Ampelkreuzung links-szene.js.
   Drei Teile, frei wählbar am Wegweiser:
   1 Ruhige Straße    zuerst die acht Schritte als ruhige Bilder zum Einprägen (links-schritte.js), dann acht Stopps an einer Einmündung ohne Schilder, danach vier Bilder ordnen
   2 Ampelkreuzung    der Fuchs hat Grün, der Gegenverkehr auch. Die SuS entscheiden jeden Schritt selbst, der Verkehr wechselt
   3 Zu Fuß           absteigen, an zwei Fußgängerampeln über die Straßen schieben, am rechten Rand der neuen Straße losfahren. Vor allem zum Zuschauen: Die Schritte gehen ohne Pfeil ineinander über, nur die beiden Fragen halten an
   Kern: Der Fuchs schaut zweimal nach hinten, jedes Mal mit einer anderen Frage. Vor dem Einordnen: Kann ich nach links fahren? Vor dem Bogen: Warten alle hinter mir? Beim zweiten Blick wartet ein Auto hinter dem Fuchs und niemand überholt. Ein Auto, das den eingeordneten Fuchs verbotenerweise links überholt, war schon eingebaut und hat nur verwirrt (Thomas, 27.12.2026)
   Fachlich: StVO § 9 Absatz 1 (ankündigen, bis zur Mitte einordnen, zweimal auf den nachfolgenden Verkehr achten), Absatz 3 (Gegenverkehr und Fußgänger zuerst), § 8 Absatz 1 (Rechts vor Links), § 37 (Ampel),
   § 5 Absatz 4 (1,5 m Abstand).
   Reihenfolge nach dem Leitfaden zur Radfahrausbildung Rheinland-Pfalz. Das Handzeichen gibt der Fuchs einmal, vor dem Einordnen. Beim zweiten Blick bleiben beide Hände am Lenker. Wer in Teil 2 trotzdem noch einmal ein Handzeichen gibt, macht keinen Fehler.
   Soll der Fuchs auch vor dem Bogen eins geben: NOCH_EIN_HANDZEICHEN = true, sonst nichts ändern.
   Eine falsche Antwort endet nie im Unfall: Der Fuchs bleibt, wo er ist. */
(function () {
  'use strict';
  const { RECHTS: F, MITTE: M, WARTET, UEBERWEG, HAELT, SPUR, R } = RadlLinks.MASSE, STEHT = RadlStationsSzene.MASSE.STEHT, { Weg, AMPEL } = RadlLinks, E = RadlLinksEinstieg;

  const NOCH_EIN_HANDZEICHEN = false;

  // ---------- Texte
  const NOCHMAL = 'Schau noch einmal genau hin.', GENAU = 'Genau.', GENAUHIN = 'Sieh dir das Bild genau an.', LEER = [NOCHMAL, 'Achte auf die Straße hinter dem Fuchs. Kommt dort jemand?'];
  const FRAGE1 = 'Erster Blick: Kann ich nach links fahren?', FRAGE2 = 'Zweiter Blick: Warten alle hinter mir?';
  const TEXT = {
    // Teil 1
    schritte: { stopp: 'Die acht Schritte', frage: ['So biegst du links ab.', 'Lies die acht Schritte und schau dir die Bilder an. Lerne die Schritte auswendig.'],
      ueben: ['Kannst du die acht Schritte auswendig?', 'Sprich den Schritt zuerst selbst. Tippe dann auf das Bild und vergleiche.'] },
    blick: { stopp: 'Stopp 1 von 8', frage: ['Wohin schaut der Fuchs zuerst?', 'Er möchte nach links abbiegen. Tippe auf ein helles Feld.'],
      gut: [GENAU, 'Der Fuchs schaut über die linke Schulter nach hinten.'],
      vorn: [NOCHMAL, 'Nach vorn schaut der Fuchs auch. Zuerst muss er wissen, ob von hinten jemand kommt.'],
      rechts: [NOCHMAL, 'Rechts hinter dem Fuchs ist der Gehweg. Der Fuchs möchte aber nach links fahren.'],
      schauen: ['Fährt der Fuchs jetzt nach links oder wartet er?', GENAUHIN],
      warten: [GENAU, 'Das Auto ist schon nah. Der Fuchs bleibt rechts, bis es vorbei ist. Dann schaut er noch einmal nach hinten.'],
      auto: ['Der Fuchs bleibt rechts.', 'Das Auto ist schon nah. Wenn es vorbei ist, schaut der Fuchs noch einmal nach hinten.'],
      vorbei: ['Das Auto ist vorbei.', 'Jetzt schaut der Fuchs noch einmal nach hinten.'],
      frei: [GENAU, 'Hinter dem Fuchs ist die Straße frei.'], leer: LEER },
    zeichen: { stopp: 'Stopp 2 von 8', frage: ['Welches Handzeichen gibt der Fuchs?', 'Er möchte nach links abbiegen. Tippe auf ein Bild.'],
      gut: [GENAU, 'Der Fuchs streckt den linken Arm aus. So sehen die anderen, wohin er fahren möchte.'],
      rechts: [NOCHMAL, 'Der Fuchs möchte nach links abbiegen.'], kein: [NOCHMAL, 'Die anderen müssen sehen können, wohin der Fuchs fahren möchte.'] },
    mitte: { stopp: 'Stopp 3 von 8', frage: ['Wo ordnet sich der Fuchs ein?', 'Er möchte nach links abbiegen. Tippe auf ein helles Feld.'],
      gut: [GENAU, 'Der Fuchs ordnet sich links in seiner Spur ein, nah an der Mitte der Straße.'],
      gegen: [NOCHMAL, 'Auf dieser Straßenseite kommen dem Fuchs Autos entgegen.'], rand: [NOCHMAL, 'Am rechten Rand fährt der Fuchs jetzt schon. Zum Abbiegen ordnet er sich weiter links ein.'] },
    regel: { stopp: 'Stopp 4 von 8', frage: ['Welche Regel gilt hier?', 'Achte auf Ampeln und Schilder.'],
      gut: [GENAU, 'Hier gibt es keine Ampel und keine Vorfahrtsschilder. Deshalb gilt Rechts vor Links. Rechts ist hier keine Straße, also muss der Fuchs auf niemanden von rechts warten.'],
      ampel: [NOCHMAL, 'Hier steht keine Ampel.'], schild: [NOCHMAL, 'Hier steht kein Vorfahrtsschild.'] },
    gegen: { stopp: 'Stopp 5 von 8', frage: ['Wer fährt zuerst?', 'Dem Fuchs kommt ein blaues Auto entgegen. Es fährt geradeaus.'],
      gut: [GENAU, 'Wer links abbiegt, lässt den Gegenverkehr zuerst durch. Deshalb wartet der Fuchs.'],
      fuchs: ['Der Fuchs wartet.', 'Er möchte links abbiegen. Deshalb lässt er den Gegenverkehr zuerst durch.'] },
    nochmal: { stopp: 'Stopp 6 von 8', frage: ['Das Auto ist vorbei. Was macht der Fuchs jetzt?', 'Er hat gewartet und möchte abbiegen.'],
      los: [NOCHMAL, 'Während der Fuchs gewartet hat, kann von hinten jemand gekommen sein.'],
      frei: [GENAU, 'Ein weißes Auto wartet hinter dem Fuchs. Niemand überholt ihn. ' + (NOCH_EIN_HANDZEICHEN ? 'Der Fuchs gibt noch einmal ein Handzeichen nach links.' : 'Mit beiden Händen am Lenker kann er abbiegen.')] },
    bogen: { stopp: 'Stopp 7 von 8', frage: ['Welchen Weg fährt der Fuchs?', 'Tippe auf einen Pfeil.'],
      gut: [GENAU, 'Mit beiden Händen am Lenker fährt der Fuchs in einem großen Bogen. So kommt er auf die rechte Seite der neuen Straße.'],
      eng: [NOCHMAL, 'Dieser Pfeil führt auf die linke Seite der neuen Straße. Dort kommen dem Fuchs Autos entgegen.'] },
    fuss: { stopp: 'Stopp 8 von 8', frage: ['Wer wartet hier?', 'Ein Fußgänger möchte die neue Straße überqueren.'],
      gut: [GENAU, 'Wer abbiegt, lässt die Fußgänger zuerst über die Straße gehen.'],
      mensch: ['Der Fuchs wartet.', 'Wer abbiegt, lässt die Fußgänger zuerst über die Straße gehen.'] },
    reihe: { stopp: 'Zum Schluss', frage: ['Bringe die Bilder in die richtige Reihenfolge.', 'Ziehe jedes Bild auf ein Feld.'],
      gut: [GENAU, 'Der Fuchs schaut zweimal nach hinten: vor dem Einordnen und vor dem Abbiegen.'] },
    ende1: { frage: ['Geschafft', 'Du weißt jetzt, worauf der Fuchs beim Linksabbiegen achtet. In Teil 2 ist mehr Verkehr.'] },
    // Teil 2
    ampel: { stopp: 'Zuerst', frage: ['Der Fuchs hat Grün. Welches Auto hat auch Grün?', 'Achte darauf, woher die Autos kommen.'],
      gut: [GENAU, 'Das blaue Auto kommt dem Fuchs entgegen und hat auch Grün. Das gelbe Auto muss bei Rot warten.'],
      gelb: [NOCHMAL, 'Das gelbe Auto kommt von links. Seine Ampel zeigt Rot.'] },
    selbst: { stopp: 'Jetzt du', frage: ['Führe den Fuchs nach links über die Kreuzung.', 'Was macht er zuerst? Tippe auf ein Bild.'],
      schaut: ['Der Fuchs schaut nach hinten.', 'Was macht er als Nächstes?'], wartet: ['Ein weißes Auto wartet hinter dem Fuchs.', 'Niemand überholt ihn. Was macht der Fuchs als Nächstes?'], arm: ['Der Fuchs gibt ein Handzeichen nach links.', 'Was macht er als Nächstes?'], mitte: ['Der Fuchs steht links in seiner Spur.', 'Was macht er als Nächstes?'],
      gewartet: ['Das Auto ist vorbei.', 'Was macht der Fuchs als Nächstes?'], nocheins: ['Noch ein Auto kommt.', 'Der Fuchs wartet weiter.'], autos: ['Die Autos sind vorbei.', 'Was macht der Fuchs als Nächstes?'], mensch: ['Ein Fußgänger möchte über die Straße gehen.', 'Was macht der Fuchs jetzt?'],
      gut: [GENAU, 'Der Fuchs ist sicher nach links abgebogen.'] },
    ende2: { frage: ['Geschafft', 'Bei Grün lässt du beim Linksabbiegen den Gegenverkehr und die Fußgänger zuerst durch. Beim nächsten Mal kommen andere Autos.'] },
    // Teil 3
    ab: { stopp: 'Der Weg zu Fuß', frage: ['Der Fuchs steigt ab.', 'Vor der Kreuzung hält er am rechten Fahrbahnrand an. Dann schiebt er sein Rad auf den Gehweg.'] },
    erste: { stopp: 'Erste Ampel', frage: ['Welche Ampel gilt jetzt für den Fuchs?', 'Er schiebt sein Rad. Tippe auf ein Bild.'],
      gut: [GENAU, 'Wer sein Rad schiebt, ist Fußgänger. Deshalb gilt die Fußgängerampel.'], auto: [NOCHMAL, 'Diese Ampel gilt für alle, die auf der Straße fahren.'],
      rot: ['Die Fußgängerampel zeigt Rot.', 'Der Fuchs wartet auf dem Gehweg.'], gruen: ['Die Fußgängerampel zeigt Grün.', 'Der Fuchs schaut nach links und rechts. Dann schiebt er sein Rad über die erste Straße.'] },
    zweite: { stopp: 'Zweite Ampel', frage: ['Der Fuchs wartet wieder auf Grün.', 'Er möchte nach links über die zweite Straße.'],
      gruen: ['Die Fußgängerampel zeigt Grün.', 'Der Fuchs schaut nach links und rechts. Dann schiebt er sein Rad über die zweite Straße.'] },
    auf: { stopp: 'Aufsteigen', frage: ['Wo steigt der Fuchs wieder auf?', 'Er möchte auf der neuen Straße weiterfahren. Tippe auf ein helles Feld.'],
      gut: [GENAU, 'Der Fuchs steigt am rechten Fahrbahnrand auf.'], links: [NOCHMAL, 'Auf dieser Straßenseite kommen dem Fuchs Autos entgegen.'] },
    los: { stopp: 'Losfahren', frage: ['Der Fuchs schaut nach hinten.', 'Er lässt das Auto vorbeifahren.'], frei: ['Jetzt ist die Straße frei.', 'Der Fuchs gibt ein Handzeichen nach links und fährt los.'] },
    ende3: { frage: ['Geschafft', 'Fahren und Schieben sind beide richtig. Ist dir eine Kreuzung zu schwierig, steigst du ab und schiebst.'] }
  };
  const HILFE = {
    hinten: 'Der Fuchs weiß noch nicht, ob hinter ihm jemand kommt.', auto: 'Hinter dem Fuchs ist ein Auto schon nah.', zeigen: 'Die anderen müssen sehen können, dass der Fuchs nach links fahren möchte.',
    einordnen: 'Der Fuchs fährt noch am rechten Rand. Er muss sich zuerst links einordnen.', gegen: 'Von vorn kommt ein Auto. Es hat auch Grün und fährt geradeaus.', inzwischen: 'Der Fuchs hat gewartet. Inzwischen kann von hinten jemand gekommen sein.',
    schon: 'Der Fuchs ist schon eingeordnet.', arm: 'Das Handzeichen gibt der Fuchs schon.', niemand: 'Der Fuchs muss nicht warten. Die Straße ist frei.', mensch: 'Der Fußgänger hat auch Grün. Wer abbiegt, lässt ihn zuerst gehen.'
  };
  TEXT.selbst.hilfen = Object.values(HILFE);
  const KARTEN = [
    { text: 'Am rechten Rand nach hinten schauen', hilfe: 'Auf diesem Bild fährt der Fuchs noch am rechten Rand.' },
    { text: 'Den Gegenverkehr durchlassen', hilfe: 'Auf diesem Bild ist der Fuchs schon eingeordnet und wartet auf das blaue Auto.' },
    { text: 'In der Mitte nach hinten schauen', hilfe: 'Auf diesem Bild hat der Fuchs schon gewartet. Das blaue Auto ist vorbei.' },
    { text: 'In einem großen Bogen abbiegen', hilfe: 'Vor dem Bogen schaut der Fuchs noch einmal nach hinten.' }
  ];

  // ---------- Kamera: x, y, z Ziel, az Richtung (-90 = genau hinter dem Fuchs), el Höhe in Grad, halb = halbe Bildhöhe in Metern
  const hoch = () => innerWidth < innerHeight;
  const K = {
    station: { x: -3, y: 0, z: 0.5, az: -62, el: 27, halb: 8.6, fov: 36, breit: 1.15 },
    folge: { x: 3.7, y: 0, z: 0.5, az: -90, el: 28, halb: 4.9, fov: 34, breit: 0.86 },      // x zählt ab dem Fuchs
    blick: { x: 1.1, y: 0.3, z: 0.2, az: -90, el: 34, halb: 3.7, fov: 34, breit: 0.95 },     // näher heran, wenn der Fuchs nach hinten schaut
    kreuz: { x: 1.6, y: 0, z: -1.9, az: -76, el: 33, halb: 6, fov: 34, breit: 0.86 },        // fester Ort: Einmündung und Gegenverkehr
    bogen: { x: 0.9, y: 0, z: -3, az: -84, el: 44, halb: 5.4, fov: 34, breit: 0.92 },
    ampel: { x: -5.8, y: 0, z: -1.4, az: -70, el: 34, halb: 9.4, fov: 36, breit: 0.95 },
    hand: { x: 0.05, y: 1.1, z: 0, az: -90, el: 20, halb: 1.18, fov: 24, breit: 1 }
  };
  const s = new RadlLinks(document.getElementById('buehne')), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, bewege, flug, sagen, weich, misch, klemm, strecke, antworten, auflage } = U;
  const ab = (k, x) => ({ ...k, x: k.x + x }), BLICK = -122, FELD = -150, START = -27, VORN = -12.8, TEMPO = 8.3, NAH = -15; // Autos fahren 30 km/h, beim Anhalten des Bilds ist das Auto 15 m hinter dem Fuchs
  const mischK = (a, b, w) => Object.fromEntries(Object.keys(b).map(n => [n, misch(a[n], b[n], w)])), warteStelle = () => ({ x: WARTET[s.wo], z: M, fuss: 1 });
  const wackelfrei = tun => async n => { document.body.classList.remove('selbst'); for (const e of document.querySelectorAll('.blende,.augen')) e.remove(); RadlLinksSchritte.weg(); await tun(n); };
  const an = (ort, ph = 0) => { s.ort(ort); s.phase(ph); };

  // ---------- Fahren
  function fahre(sek, x1, z1 = s.haltung.z, { an = 0.01, aus = 0.01, k = null, fest = false, tun = () => {} } = {}) { // rollt nach x1, z1. k: Kamera zieht mit, fest: Kamera fliegt an einen festen Ort
    const { x: x0, z: z0 } = s.haltung, k0 = U.sicht.k;
    return lauf(sek, t => {
      const q = klemm(strecke(t, an, aus)), x = misch(x0, x1, q); s.stelle({ x, z: misch(z0, z1, weich(q)), dreh: -Math.atan(6 * q * (1 - q) * (z1 - z0) / (x1 - x0)) * 180 / Math.PI, weg: x, ...tun(t) });
      if (k) U.sicht = { ...U.sicht, k: mischK(k0, fest ? k : ab(k, x), weich(Math.min(1, t * (fest ? 1 : 1.6)))) };
    });
  }
  function aufWeg(weg, von, bis, sek, { an = 0.01, aus = 0.01, k = null, zu = null, geht = false, tun = () => {} } = {}) { // fährt oder schiebt auf einem Weg. k(ort, t): Kamera
    const k0 = U.sicht.k, w0 = s.haltung.weg;
    return lauf(sek, t => {
      const m = misch(von, bis, klemm(strecke(t, an, aus))), p = weg.bei(m), a = weg.bei(m - 0.5), b = weg.bei(m + 0.5), rand = Math.min(Math.abs(p.x), Math.abs(p.z)) - R;
      const mehr = geht ? { ab: 1, weit: m, gang: Math.min(1, t * 7, (1 - t) * 7), y: 0.1 * weich(rand / 0.5 + 0.5) } : { neig: -Math.max(-9, Math.min(9, (b.dreh - a.dreh) * 0.35)) * Math.min(1, t * 5, (1 - t) * 5) }; // im Bogen legt sich das Rad ein wenig hinein
      s.stelle({ ...p, weg: w0 + m - von, ...mehr, ...tun(t) }); if (k) U.sicht = { ...U.sicht, k: mischK(k0, k(p, t), weich(Math.min(1, t * 1.5))) };
    });
  }

  // ---------- Verkehr
  const lautlos = () => s.hinten();
  const erst = x => [x, F - 0.32 - 1.75 - 1.08];                                // überholt den Fuchs am rechten Rand mit gut 1,5 m Abstand
  const blinkt = (x, x0) => s.blinken(s.autos.hinten.g, x, [x0 - 27, x0 - 7], [x0 + 1, x0 + 15], x0 + NAH);
  const hintenKommt = (sek, auto) => { const x = s.haltung.x; return lauf(sek, t => { if (auto) { const a = x + NAH - TEMPO * sek * (1 - t); s.hinten(a, 1.65); blinkt(a, x); } }); };
  async function hintenVorbei(rollt = 0) { // überholt den Fuchs am rechten Rand mit genug Abstand
    const x0 = s.haltung.x, von = x0 + NAH, bis = x0 + 30, sei = erst(0)[1], z = x => misch(misch(1.65, sei, weich((x - von) / 8)), 1.65, weich((x - x0 - 5) / 10));
    await lauf((bis - von) / TEMPO, t => { const x = misch(von, bis, t), n = x - x0, dz = z(x + 0.1) - z(x - 0.1); s.hinten(x, z(x), -Math.atan2(dz, 0.2) * 180 / Math.PI); blinkt(x, x0); const r = x0 + rollt * weich(t * 1.6); s.stelle({ x: r, weg: r, blick: n < -4 ? BLICK : misch(BLICK, -8, weich((n + 4) / 9)) }); }); lautlos();
  }
  const vornKommt = (sek, bis = 13) => lauf(sek, t => { s.vorn(bis + TEMPO * sek * (1 - t), -SPUR, 180); });
  const vornVorbei = (von = 13) => lauf((von + 30) / TEMPO, t => { const x = misch(von, -30, t), h = s.haltung.x; s.vorn(x, -SPUR, 180); s.stelle({ blick: -26 * weich((h + 9 - x) / 8) * (1 - weich((h - 1 - x) / 6)) }); }).then(() => s.vorn());
  const FAHREN = [['Er fährt', 'ja'], ['Er wartet', 'nein']], spaeter = liste => { U.knoepfe(liste); antworten.classList.add('spaeter'); U.messen(); }; // Knöpfe halten ihren Platz frei, bis das Bild steht
  const waehlen = (liste, T, tun = () => {}) => new Promise(gut => U.knoepfe(liste, (wie, k) => { if (wie !== 'gut') { U.blass(k); sagen(T[wie]); return; } U.richtig(k); sagen(T.gut, true); tun(); gut(); }));
  const entscheiden = (liste, T) => new Promise(gut => U.knoepfe(liste, (wie, k) => { if (wie === 'gut') U.richtig(k); else U.blass(); sagen(T[wie], wie === 'gut'); gut(); })); // Vorrang: Auch nach einem falschen Tipp geht es richtig weiter

  // ---------- Der Blick nach hinten: Kamera näher heran, Auge über dem Kopf, Fenster mit der Frage dazu
  const AUGE = '<svg class="auge" viewBox="0 0 88 56" aria-hidden="true"><g stroke-linejoin="round" fill="#fff"><path d="M5 28Q20 5 44 5T83 28Q68 51 44 51T5 28Z" stroke="#fff" stroke-width="9"/><path d="M5 28Q20 5 44 5T83 28Q68 51 44 51T5 28Z" stroke="#12303f" stroke-width="4"/></g><circle cx="42" cy="28" r="18" fill="#ffd21a"/><circle cx="40" cy="28" r="9.5" fill="#12303f"/><circle cx="36.5" cy="24" r="3.2" fill="#fff"/></svg>'; // Form von Codex Astra. Dasselbe Auge steht über dem Kopf und am Fenster
  let auge = null; const augeStellen = () => { if (!auge || !auge.isConnected) return; const h = s.haltung, a = h.dreh * Math.PI / 180, p = s.aufSchirm(h.x - 0.06 * Math.cos(a), 2.48, h.z); U.stelle(auge, p); };
  function augeAuf() { auge = document.createElement('i'); auge.className = 'augen'; auge.innerHTML = AUGE; document.body.append(auge); U.zeichnen(); augeStellen(); }
  addEventListener('resize', () => setTimeout(augeStellen));
  const nahK = () => ab(U.hochkant() ? { ...K.blick, z: s.haltung.z - 1.6, halb: 4.2 } : { ...K.blick, z: s.haltung.z - (s.haltung.z > 2 ? 1.9 : 1.1) }, s.haltung.x);
  async function hintenAuf(frage) { s.faecher(FELD, 'blick', 50, 4.2); await flug(nahK(), 0.7); augeAuf(); const auf = U.fensterAuf(frage); document.querySelector('.fenster figcaption').insertAdjacentHTML('afterbegin', AUGE); await auf; }
  async function hintenWeg() { s.leer(); if (auge) auge.remove(); await U.fensterZu(); }

  const wuerfeln = () => U.ziehen('hinten', () => { const v = window.radlFilm && radlLinks.vorgabe; return v && v.hinten >= 0 ? v.hinten : +(Math.random() < 0.7); }); // Autos vor dem ersten freien Blick
  const dahinter = (brems = true) => s.wartet(s.haltung.x - 8.5, 1.4, 0, brems); // ein weißes Auto bleibt hinter dem eingeordneten Fuchs und wartet
  async function hintenFrei(T, frage, noch, rollt) { // rollt: Meter, die der Fuchs beim Schauen und beim Warten weiterfährt
    for (; ; noch--) {
      const auto = noch > 0, x0 = s.haltung.x; if (rollt) await lauf(1.1, t => { const x = x0 + rollt * strecke(t, 0.2, 0.4); s.stelle({ x, weg: x }); }); await hintenAuf(frage); await hintenKommt(1.8, auto); U.vonHinten(auto);
      await new Promise(gut => { U.knoepfe(FAHREN, (wert, k) => { const passt = (wert === 'nein') === auto; if (!passt && !auto) { U.blass(k); sagen(T.leer); return; } if (passt) U.richtig(k); else U.blass(); sagen(passt ? auto ? T.warten : T.frei : T.auto, passt); gut(); }); });
      if (!auto) break;
      await lauf(0.7); await hintenWeg(); flug(ab(K.folge, s.haltung.x + rollt), 0.8); await hintenVorbei(rollt); sagen(T.vorbei); await U.weiter(); sagen(T.schauen); spaeter(FAHREN); await bewege(0.5, { blick: BLICK });
    }
    await lauf(0.9); await hintenWeg(); await bewege(0.4, { blick: 0 });
  }

  // ---------- Teil 1 beginnt ruhig: alle acht Schritte auf einen Blick. Danach fliegt die Kamera zur ersten Frage
  async function schritte() {
    const T = TEXT.schritte, A = RadlLinksSchritte; an('einmuendung'); U.beginn('schritte', { x: START, z: F, fuss: 0 }); let uebt = false;
    const knopf = () => U.knoepfe([[A.offen() ? 'Sätze verdecken' : 'Alle Sätze zeigen', 'decken']], () => { RadlTon.tipp(); uebt = A.offen(); A.decken(uebt); sagen(uebt ? T.ueben : T.frage); knopf(); }); A.auf(s, AUGE, knopf); s.stelle({ ...RadlStationsSzene.RUHE, x: START, z: F, fuss: 0 }); knopf(); U.messen();
    await U.geschafft('schritte'); await U.steigen(vorspann1);
  }

  // ---------- Schritt 1: Blick nach hinten
  let imTakt = { zeichen: START + 1.2 };                                       // wo der Fuchs nach dem ersten Blick ist
  const mitteFeld = g => s.aufSchirm(s.haltung.x + Math.cos(g * Math.PI / 180) * 2, 0.2, s.haltung.z + Math.sin(g * Math.PI / 180) * 2);
  const nah = () => U.hochkant() ? { ...K.folge, x: 2.8, z: 1.5, breit: 0.84 } : K.folge;
  async function blick() {
    const T = TEXT.blick, FELDER = [[FELD, 'gut', 'links nach hinten'], [0, 'vorn', 'nach vorn'], [150, 'rechts', 'rechts nach hinten']]; an('einmuendung'); U.beginn('blick', { x: START, z: F, fuss: 0, weg: START }); await flug(() => ab(nah(), START), 0.8); for (const [g] of FELDER) s.faecher(g);
    await new Promise(gut => {
      const antwort = wie => { if (wie !== 'gut') { sagen(T[wie]); return; } U.beiTipp(null); sagen(T.gut, true); gut(); };
      U.beiTipp((x, y) => { const p = s.wohin(x, y); if (!p || p.weit < 0.85 || p.weit > 3.1) return; const f = FELDER.find(([g]) => Math.abs((p.grad - g + 540) % 360 - 180) < 27); if (f) antwort(f[1]); });
      U.aufsBild(FELDER.map(([, , name]) => `<button class="feld" aria-label="${name}"></button>`).join(''), () => FELDER.forEach(([g], i) => U.stelle(auflage.children[i], mitteFeld(g)))); [...auflage.children].forEach((k, i) => { k.onclick = () => antwort(FELDER[i][1]); });
    });
    const p = mitteFeld(FELD); s.leer(); s.faecher(FELD, 'richtig'); U.aufsBild(''); U.haken(p.x, p.y); await bewege(0.55, { blick: BLICK }); await lauf(1.3); await U.weiter(); s.leer(); sagen(T.schauen); spaeter(FAHREN);
    await hintenFrei(T, FRAGE1, wuerfeln(), 1.2); imTakt.zeichen = s.haltung.x; await U.geschafft('blick');
  }

  // ---------- Schritt 2 und 3: Handzeichen und einordnen
  async function zeichen() {
    const T = TEXT.zeichen, x = imTakt.zeichen; an('einmuendung'); U.beginn('zeichen', { x, z: F, fuss: 0, weg: x });
    const wahl = new Promise(gut => U.bilder([['Linker Arm', 'gut', BILDER.hand[0]], ['Rechter Arm', 'rechts', BILDER.hand[1]], ['Kein Handzeichen', 'kein', BILDER.hand[2]]], (wie, k) => { if (wie !== 'gut') { U.blass(k); sagen(T[wie]); return; } U.richtig(k); sagen(T.gut, true); gut(); }));
    await flug(ab(K.folge, x), 0.7); await wahl; await bewege(0.45, { links: 1 }); await U.geschafft('zeichen');
  }
  const PLAETZE = [['gegen', -SPUR, 'linke Straßenseite'], ['gut', M, 'nah an der Mitte'], ['rand', F, 'am rechten Rand']];
  async function mitte() {
    const T = TEXT.mitte, x = imTakt.zeichen, W = 1.15; an('einmuendung'); U.beginn('mitte', { x, z: F, fuss: 0, links: 1, weg: x }); await flug(ab({ ...K.folge, el: 36, z: 0.35 }, x), 0.6); const X = x + 4.4, L = 3.4;
    for (const [, z] of PLAETZE) s.platte(X, z, L, W); const orte = () => PLAETZE.map(([, z]) => s.aufSchirm(X, 0.05, z));
    await new Promise(gut => {
      const antwort = wie => { if (wie !== 'gut') { sagen(T[wie]); return; } U.beiTipp(null); sagen(T.gut, true); gut(); };
      U.beiTipp((px, py) => { const p = s.wohin(px, py); if (!p) return; const q = p.weit * Math.cos(p.grad * Math.PI / 180) + s.haltung.x, z = p.weit * Math.sin(p.grad * Math.PI / 180) + s.haltung.z; if (Math.abs(q - X) > L / 2 + 0.4) return; const f = PLAETZE.find(([, m]) => Math.abs(z - m) < 0.82); if (f) antwort(f[0]); });
      U.aufsBild(PLAETZE.map(([, , n]) => `<button class="feld platz3" aria-label="${n}"></button>`).join(''), () => orte().forEach((p, i) => U.stelle(auflage.children[i], p))); [...auflage.children].forEach((k, i) => { k.onclick = () => antwort(PLAETZE[i][0]); });
    });
    const p = orte()[1]; s.leer(); s.platte(X, M, L, W, 'richtig'); U.aufsBild(''); U.haken(p.x, p.y); await lauf(1); U.aufsBild(''); await einordnen(x + 12, K.folge); await U.geschafft('mitte');
  }
  async function einordnen(bis, k, aus = 0.3) { // Der Arm bleibt draußen, bis der Fuchs eingeordnet ist. Zum Bremsen sind beide Hände am Lenker
    const x = s.haltung.x; if (s.haltung.links < 1) await bewege(0.4, { links: 1 }); await fahre(2.4, x + 7, M, { an: 0.4, k }); s.leer(); await fahre(0.4, x + 8.4, M, { k, tun: t => ({ links: 1 - weich(t) }) }); await fahre(Math.max(0.8, (bis - x - 8.4) / 3), bis, M, { aus, k });
  }

  // ---------- Schritt 4 und 5: Vorfahrt und Gegenverkehr
  const HALB = -9.5;
  async function regel() {
    const T = TEXT.regel, x = imTakt.zeichen + 12; an('einmuendung'); U.beginn('regel', { x, z: M, fuss: 0, weg: x }); const wahl = waehlen([['Rechts vor Links', 'gut'], ['Ampel', 'ampel'], ['Vorfahrtsschild', 'schild']], T); U.messen();
    await fahre(1.9, HALB, M, { an: 0.2, aus: 0.5, k: { ...K.kreuz, x: innerHeight < 520 ? -6.4 : -5.1, z: -0.9, halb: 7 }, fest: true }); await wahl; await bewege(0.4, { blick: 48 }); await lauf(0.5); await bewege(0.4, { blick: 0 }); await U.geschafft('regel');
  }
  const WER = [['Der Fuchs', 'fuchs'], ['Das Auto', 'gut']], kreuzK = () => ({ ...K.kreuz, x: K.kreuz.x + (s.wo === 'kreuzung' ? 1 : 0) });
  async function gegen() {
    const T = TEXT.gegen; an('einmuendung'); U.beginn('gegen', { x: HALB, z: M, fuss: 0, weg: HALB }); spaeter(WER); vornKommt(2.4); await fahre(2.4, WARTET.einmuendung, M, { an: 0.2, aus: 0.6, k: kreuzK(), fest: true, tun: t => ({ fuss: weich((t - 0.8) * 5) }) });
    await entscheiden(WER, T); await lauf(0.6); await vornVorbei(); await U.geschafft('gegen');
  }

  // ---------- Schritt 6: Der erste Blick ist veraltet
  async function nochmal() {
    const T = TEXT.nochmal; an('einmuendung'); U.beginn('nochmal', warteStelle()); dahinter(); const wahl = new Promise(gut => U.knoepfe([['Abbiegen', 'los'], ['Nach hinten schauen', 'gut']], (wie, k) => { if (wie !== 'gut') { U.blass(k); sagen(T.los); return; } U.richtig(k); gut(); })); U.messen();
    await flug(kreuzK(), 0.8); await wahl; await bewege(0.5, { blick: BLICK }); await hintenAuf(FRAGE2); sagen(T.frei, true); await U.geschafft('nochmal'); await hintenWeg(); await bewege(0.4, { blick: 0 }); if (NOCH_EIN_HANDZEICHEN) await bewege(0.4, { links: 1 });
  }

  // ---------- Schritt 7: großer Bogen
  const HALBWEGS = 0.62, mensch = (t = 0, wo = s.wo) => s.mensch(-R - 1.15 + 0.35 * weich(t), UEBERWEG[wo], 0, 0.35 * t, weich(t)); // geht einen Schritt an den Bordstein heran
  const bogenK = () => hoch() ? { ...K.bogen, z: -3.4, breit: 1.12 } : K.bogen;
  async function bogen() {
    const T = TEXT.bogen; an('einmuendung'); U.beginn('bogen', { ...warteStelle(), links: +NOCH_EIN_HANDZEICHEN }); dahinter(); mensch(); const weg = RadlLinks.bogenAb('einmuendung'), eng = Weg([[WARTET.einmuendung, M], [-SPUR, M - 0.2], [-SPUR, HAELT.einmuendung - 0.2]], 2.4), ARTEN = [['gut', weg], ['eng', eng]]; flug(bogenK(), 0.9); await lauf(0.5); if (NOCH_EIN_HANDZEICHEN) await bewege(0.4, { links: 0 });
    for (const [, w] of ARTEN) s.pfeilWeg(w, 1.3); await lauf(0.1); const orte = () => ARTEN.map(([, w]) => { const p = w.punkte[w.punkte.length - 1]; return s.aufSchirm(p[0], 0.1, p[1] + 0.9); });
    await new Promise(gut => {
      const antwort = wie => { if (wie !== 'gut') { sagen(T[wie]); return; } U.beiTipp(null); sagen(T.gut, true); gut(); };
      U.beiTipp((x, y) => { let wer = null, d0 = 46; for (const [n, w] of ARTEN) for (let m = 1.6; m <= w.lang; m += 0.3) { const o = w.bei(m), q = s.aufSchirm(o.x, 0.1, o.z), d = Math.hypot(q.x - x, q.y - y); if (d < d0) { d0 = d; wer = n; } } if (wer) antwort(wer); });
      U.aufsBild('<button class="feld" aria-label="rechter Pfeil"></button><button class="feld" aria-label="linker Pfeil"></button>', () => orte().forEach((p, i) => U.stelle(auflage.children[i], p))); [...auflage.children].forEach((k, i) => { k.onclick = () => antwort(ARTEN[i][0]); });
    });
    const p = orte()[0]; s.leer(); s.pfeilWeg(weg, 1.3, '#35b565'); U.aufsBild(''); U.haken(p.x, p.y); await lauf(0.5); lauf(1.6, t => mensch(t)); await aufWeg(weg, 0, weg.lang * HALBWEGS, 2.2, { an: 0.5, aus: 0.3, tun: t => ({ fuss: 1 - weich(t * 4) }) }); await U.geschafft('bogen');
  }

  // ---------- Schritt 8: Fußgänger
  const abFuss = k => ({ x: 0.6, y: 0, z: -5.4, az: -52, el: 34, halb: 5.4, fov: 34, breit: hoch() ? 1.25 : 1, ...k });
  async function menschGeht(weg) { // Der Fuchs hält vor ihm an, wartet, bis er drüben ist, und fährt weiter
    const wo = s.wo, x0 = -R - 0.8, x1 = R + 1.3, w0 = s.haltung.weg; const geht = lauf(5.6, t => { const x = misch(x0, x1, t); s.mensch(x, UEBERWEG[wo], 0, x - x0 + 0.35, Math.min(1, (1 - t) * 9)); });
    await aufWeg(weg, weg.lang * HALBWEGS, weg.lang, 1.5, { aus: 0.6, tun: t => ({ fuss: weich((t - 0.8) * 5) }) }); await bewege(0.4, { blick: -34 }); await lauf(1.6); await bewege(1.2, { blick: 0 }); await geht;
    const { z } = s.haltung, k0 = U.sicht.k; await lauf(3, t => { const q = strecke(t, 0.4, 0.05), n = z - 11 * q; s.stelle({ z: n, dreh: 90, weg: w0 + weg.lang * (1 - HALBWEGS) + z - n, fuss: 1 - weich(t * 5) }); U.sicht = { ...U.sicht, k: { ...k0, z: k0.z - 6 * weich(q) } }; });
  }
  const aufBogen = (wo, mehr) => { const w = RadlLinks.bogenAb(wo); return { weg: w, h: { ...w.bei(w.lang * HALBWEGS), fuss: 0, weg: w.lang * HALBWEGS, neig: 0, ...mehr } }; };
  async function fuss() {
    const T = TEXT.fuss; an('einmuendung'); const { weg, h } = aufBogen('einmuendung'); U.beginn('fuss', h); s.stelle(h); mensch(1); const wahl = entscheiden([['Der Fuchs', 'gut'], ['Der Fußgänger', 'mensch']], T); U.messen(); await flug(abFuss(), 0.8); await wahl; await lauf(0.4); await menschGeht(weg); await U.geschafft('fuss');
  }

  // ---------- Teil 2: Wer hat Grün?
  async function ampel() {
    const T = TEXT.ampel; an('kreuzung'); U.beginn('ampel', { x: VORN, z: F, fuss: 0, weg: 0 }); s.quer(-SPUR, -13, -90, true); s.vorn(9, -SPUR, 180); const wahl = waehlen([['Das blaue Auto', 'gut'], ['Das gelbe Auto', 'gelb']], T); U.messen(); await flug(hoch() ? { ...K.ampel, x: -4.5 } : K.ampel, 0.9); await wahl; await vornVorbei(9); await U.geschafft('ampel');
  }

  // ---------- Teil 2: Die SuS entscheiden jeden Schritt selbst. Auto von hinten vor dem Einordnen, Zahl der Autos im Gegenverkehr
  const FAELLE = [[0, 1], [1, 1], [0, 2], [1, 2]]; let fall = -1; // bei jedem Durchgang ein anderer
  function verkehrZiehen() { const v = window.radlFilm && radlLinks.vorgabe; if (v && v.fall) return v.fall.slice(); let n; do n = Math.floor(Math.random() * FAELLE.length); while (n === fall); fall = n; return FAELLE[n].slice(); }
  async function selbst() {
    const T = TEXT.selbst, [h1, g] = U.ziehen('fall', verkehrZiehen), z = { ort: 'rechts', hinten: !!h1, nah: false, frisch: false, gegen: g, gewartet: false, arm: false }; an('kreuzung'); document.body.classList.add('selbst'); U.beginn('selbst', { x: E.ende, z: F, fuss: 0, weg: E.ende });
    let fertig, frei = false; const bogenW = RadlLinks.bogenAb('kreuzung'), ende = new Promise(gut => { fertig = gut; }), sperren = zu => { frei = !zu; for (const k of antworten.children) k.disabled = zu; }, zu = async () => { if (s.fenster) await hintenWeg(); if (s.haltung.blick) await bewege(0.3, { blick: 0 }); };
    const zweiter = () => z.ort === 'mitte', noch = () => zweiter() ? HILFE.inzwischen : HILFE.hinten, weit = () => zweiter() ? kreuzK() : ab(K.folge, s.haltung.x);
    const TUN = {
      async schauen() { // schauen darf er immer
        if (z.ort === 'bogen') return HILFE.mensch; if (s.fenster) return z.nah ? HILFE.auto : ''; if (zweiter() && z.gegen) return HILFE.gegen; if (z.arm) await bewege(0.3, { links: 0 }); z.arm = false; await bewege(0.45, { blick: BLICK }); await hintenAuf(zweiter() ? FRAGE2 : FRAGE1); if (zweiter()) await lauf(0.6); else { await hintenKommt(1.6, z.hinten); U.vonHinten(z.hinten); } z.nah = z.hinten; z.frisch = !z.hinten; sagen(zweiter() ? T.wartet : T.schaut);
      },
      async links() {
        if (z.ort === 'bogen') return HILFE.mensch; if (z.nah) return HILFE.auto; if (!z.frisch && !zweiter()) return HILFE.hinten; if (z.arm) return HILFE.arm; const war = !!s.fenster; await zu(); if (war) await flug(weit(), 0.6); await bewege(0.4, { links: 1 }); z.arm = true; sagen(T.arm);
      },
      async ordnen() {
        if (z.ort === 'bogen') return HILFE.mensch; if (zweiter()) return HILFE.schon; if (z.nah) return HILFE.auto; if (!z.frisch) return HILFE.hinten; if (!z.arm) return HILFE.zeigen; await einordnen(-8, K.folge, 0.1);
        vornKommt(1.9); await fahre(1.9, WARTET.kreuzung, M, { aus: 0.6, k: kreuzK(), fest: true, tun: t => { dahinter(t > 0.4); return { fuss: weich((t - 0.8) * 5) }; } }); dahinter(); z.ort = 'mitte'; z.arm = z.frisch = false; sagen(T.mitte);
      },
      async warten() {
        if (z.nah) { await hintenWeg(); await flug(weit(), 0.6); await hintenVorbei(0.6); z.nah = z.hinten = z.frisch = false; sagen(T.gewartet); return; }
        if (zweiter() && z.gegen) { if (z.arm) { await bewege(0.3, { links: 0 }); z.arm = false; } await vornVorbei(); if (z.gegen > 1) { sagen(T.nocheins); await vornKommt(1.2, 22); await vornVorbei(22); sagen(T.autos); } else sagen(T.gewartet); z.gegen = 0; z.frisch = false; return; }
        if (z.ort === 'bogen') { await menschGeht(bogenW); z.ort = 'fertig'; sagen(T.gut, true); RadlTon.richtig(); fertig(); return; }
        return z.frisch ? HILFE.niemand : noch();
      },
      async abbiegen() {
        if (z.ort === 'bogen') return HILFE.mensch; if (z.nah) return HILFE.auto; if (!zweiter()) return !z.frisch ? HILFE.hinten : z.arm ? HILFE.einordnen : HILFE.zeigen; if (z.gegen) return HILFE.gegen; if (!z.frisch) return HILFE.inzwischen;
        await zu(); flug(abFuss({ x: 0.2, z: -4.6, halb: 6 }), 1.6); if (z.arm) await bewege(0.4, { links: 0 }); lauf(1.8, t => mensch(t)); await aufWeg(bogenW, 0, bogenW.lang * HALBWEGS, 2.2, { an: 0.5, aus: 0.3, tun: t => ({ fuss: 1 - weich(t * 4) }) }); z.ort = 'bogen'; sagen(T.mensch);
      }
    };
    U.bilder([['Nach hinten schauen', 'schauen'], ['Handzeichen links', 'links'], ['Links einordnen', 'ordnen'], ['Warten', 'warten'], ['Abbiegen', 'abbiegen']].map(([n, w]) => [n, w, BILDER.tun[w]]), async (wie, k) => { // was nicht geht, meldet sich sofort. Alles andere war richtig und bekommt gleich seine Zahl
      if (!frei) return; sperren(true); RadlTon.tipp(); const tat = TUN[wie](), hilfe = await Promise.race([tat, lauf(0.1)]); if (hilfe === undefined) U.nummer(k); else if (hilfe) U.hinweis(hilfe); await tat; if (z.ort !== 'fertig') sperren(false);
    }); U.messen(); sperren(true);
    // Kamerafahrt von der Kreuzung zurück bis hinter den Fuchs
    const vonOben = t => { U.sicht = { k: E.bild(s, t * E.dauer), ...RadlStation.rand() }; }; await blende(() => { mensch(); vonOben(0); }); await lauf(E.dauer, vonOben); s.vorn(); sperren(false); await ende; sperren(true); await U.geschafft('selbst');
  }

  // ---------- Ende von Teil 1 und 2: noch einmal die ganze Fahrt ohne Stopp
  async function fahrt(wo) {
    an(wo); const k = { ...K.folge, x: 2.4, el: 24, halb: 3.8, breit: 1 }, w = RadlLinks.bogenAb(wo); if (wo === 'kreuzung') s.quer(-SPUR, -13, -90, true); s.stelle({ x: START, z: F, fuss: 0, weg: START }); await flug(ab(k, START), 0.8);
    await fahre(0.8, START + 2.2, F, { an: 0.5, k, tun: t => ({ blick: BLICK * weich(t) }) }); await fahre(0.8, START + 4.4, F, { k, tun: t => ({ blick: BLICK * (1 - weich(t * 2 - 1)) }) }); await fahre(0.5, START + 6, F, { k, tun: t => ({ links: weich(t) }) }); await fahre(2, START + 12.5, M, { k }); await fahre(0.5, START + 14, M, { k, tun: t => ({ links: 1 - weich(t) }) });
    await fahre((WARTET[wo] - START - 14) / 3.4, WARTET[wo], M, { aus: 0.5, k: { ...kreuzK(), halb: 5.4 }, fest: true, tun: t => ({ fuss: weich((t - 0.85) * 7) }) }); await bewege(0.45, { blick: BLICK }); await lauf(0.5); await bewege(0.45, { blick: 0 }); if (NOCH_EIN_HANDZEICHEN) { await bewege(0.4, { links: 1 }); await lauf(0.3); await bewege(0.4, { links: 0 }); }
    flug(abFuss(), 2); await aufWeg(w, 0, w.lang, 3, { an: 0.4, tun: t => ({ fuss: 1 - weich(t * 5) }) }); const z = s.haltung.z, g = s.haltung.weg, k0 = U.sicht.k; await lauf(3, t => { const q = 9 * strecke(t, 0.05, 0.6); s.stelle({ z: z - q, dreh: 90, weg: g + q }); U.sicht = { ...U.sicht, k: { ...k0, z: k0.z - 7 * q / 9 } }; });
  }

  // ---------- Teil 3: der Weg zu Fuß. Alle Wege gelten für das Rad, der Fuchs geht links daneben
  const ANKUNFT = -14.4, P1 = Weg([[ANKUNFT, STEHT], [-13.1, STEHT], [-11.2, 5.15], [-5.35, 5.15], [-5.35, 7.5], [-4.4, 7.5]], 1.3), P2 = Weg([[-4.4, 7.5], [5.1, 7.5], [5.1, 5.2], [7.5, 5.2], [7.5, 4.4]], 1.1), P3 = Weg([[7.5, 4.4], [7.5, -5.1], [4.75, -5.1], [4.75, -11]], 1.3), P4 = Weg([[4.75, -11], [4.75, -12.6], [STEHT, -14.6], [STEHT, -16]], 1.4), GEHT = 1.7;
  const zuFuss = (w, k, mehr) => aufWeg(w, 0, w.lang, w.lang / GEHT, { an: 0.12, aus: 0.12, geht: true, k, ...mehr }), steht = (w, m = 0) => ({ ...w.bei(m), fuss: 0, ab: 1, gang: 0, weit: m, y: 0.1, weg: 0 });
  const seitlich = (p, k) => ({ x: p.x + 0.6, y: 0.4, z: p.z - 0.6, az: -78, el: 30, halb: 4.4, fov: 34, breit: 0.95, ...k });
  async function phasen(bis, sek = {}) { while (s.ph !== bis) { await lauf(sek[s.ph] ?? AMPEL[s.ph].sek); s.phase((s.ph + 1) % AMPEL.length); } } // schaltet nur in der echten Reihenfolge weiter
  async function absteigen() {
    an('kreuzung', 5); U.beginn('ab', { x: -25, z: F, fuss: 0, weg: -25 }); await flug(ab(K.folge, -25), 0.6); await fahre(3.4, ANKUNFT, STEHT, { aus: 0.55, k: { ...K.folge, halb: 4 }, tun: t => ({ fuss: weich((t - 0.85) * 7) }) }); await lauf(0.4);
    const n = s.haltung; await flug(seitlich(n, { x: n.x + 0.5, az: -120, el: 22, halb: 2.4, y: 0.8, z: n.z - 0.2 }), 0.9); await lauf(1.7, t => { s.stelle({ ab: t }); }); s.stelle({ ab: 1, fuss: 0 }); await lauf(0.4); await zuFuss(P1, (p, t) => seitlich(p, { az: misch(-120, -58, weich(t * 2.6)), z: p.z, halb: 4.6 })); await U.geschafft('ab', true);
  }
  const wartK1 = { x: 0, y: 0.7, z: 7.4, az: -82, el: 17, halb: 4, fov: 36, breit: 1 };
  async function erste() {
    const T = TEXT.erste; an('kreuzung', 5); U.beginn('erste', steht(P2)); s.stelle(steht(P2)); await flug(wartK1, 0.8);
    await new Promise(gut => U.bilder([['Ampel für Autos', 'auto', BILDER.ampel[0]], ['Fußgänger\u00adampel', 'gut', BILDER.ampel[1]]], (wie, k) => { if (wie !== 'gut') { U.blass(k); sagen(T[wie]); return; } U.richtig(k); sagen(T.gut, true); gut(); })); await lauf(2.2); await U.weiter();
    antworten.replaceChildren(); sagen(T.rot); await phasen(7, { 5: 0.8, 6: 1.6 }); lauf(2.6, t => { s.quer(SPUR, 12.95 + 16 * (1 - weich(0.5 + t / 2)) * 2, 90, true); }); await phasen(0); // das gelbe Auto kommt an und hält bei Rot
    sagen(T.gruen); await bewege(0.4, { blick: -58 }); await lauf(0.35); await bewege(0.6, { blick: 58 }); await lauf(0.35); await bewege(0.35, { blick: 0 }); const raeumt = lauf(6.8).then(() => s.phase(1)); await zuFuss(P2, (p, t) => seitlich(p, { az: -100 + 22 * weich(t), el: 26, halb: 4.6 })); await raeumt; await U.geschafft('erste', true);
  }
  const wartK2 = { x: 6.3, y: 0.9, z: 0.6, az: 18, el: 21, halb: 4.6, fov: 36, breit: 1 };
  async function zweite() {
    const T = TEXT.zweite; an('kreuzung', 1); U.beginn('zweite', steht(P3)); s.stelle(steht(P3)); s.quer(SPUR, 12.95, 90, true); await flug(wartK2, 1.5, { el: 52, halb: 8, z: -1 }); await phasen(2, { 1: 1 }); lauf(2.8, t => { s.vorn(13.1 + 34 * (1 - weich(0.5 + t / 2)), -SPUR, 180, true); }); await phasen(5); // das blaue Auto hält bei Rot
    sagen(T.gruen); lauf(5.2, t => { const q = 46 * t * t; s.quer(SPUR, 12.95 - q, 90); }).then(() => s.quer()); await bewege(0.4, { blick: -58 }); await lauf(0.35); await bewege(0.6, { blick: 58 }); await lauf(0.35); await bewege(0.35, { blick: 0 }); const raeumt = lauf(6).then(() => s.phase(6));
    await zuFuss(P3, (p, t) => ({ ...wartK2, x: misch(6.3, 3.4, weich(t * 1.3 - 0.3)), z: p.z - 3.6, az: misch(18, 0, weich(t * 1.6)), el: 27 })); await raeumt; await U.geschafft('zweite', true);
  }
  const aufK = () => ({ x: hoch() ? 1.1 : 0.6, y: 0, z: -14.6, az: 6, el: 37, halb: 5, fov: 34, breit: hoch() ? 1.16 : 1 }), SEITEN = [['links', -STEHT + 0.1, 'linker Fahrbahnrand'], ['gut', STEHT - 0.1, 'rechter Fahrbahnrand']], AUFZ = -15.4;
  async function aufsteigen() {
    const T = TEXT.auf; an('kreuzung', 6); U.beginn('auf', steht(P4)); s.stelle(steht(P4)); s.vorn(13.1, -SPUR, 180, true); await flug(aufK(), 0.9); for (const [, x] of SEITEN) s.platte(x, AUFZ, 0.95, 2.8); const orte = () => SEITEN.map(([, x]) => s.aufSchirm(x, 0.05, AUFZ));
    await new Promise(gut => {
      const antwort = wie => { if (wie !== 'gut') { sagen(T[wie]); return; } U.beiTipp(null); sagen(T.gut, true); gut(); };
      U.beiTipp((px, py) => { const p = s.wohin(px, py); if (!p) return; const x = s.haltung.x + p.weit * Math.cos(p.grad * Math.PI / 180), z = s.haltung.z + p.weit * Math.sin(p.grad * Math.PI / 180), f = SEITEN.find(([, m]) => Math.abs(x - m) < 0.75 && Math.abs(z - AUFZ) < 1.7); if (f) antwort(f[0]); }); // nur das Feld selbst, daneben beginnt die Spur der Autos
      U.aufsBild(SEITEN.map(([, , n]) => `<button class="feld" aria-label="${n}"></button>`).join(''), () => orte().forEach((p, i) => { const k = auflage.children[i], x = SEITEN[i][1], b = s.aufSchirm(x + 0.5, 0.05, AUFZ).x - s.aufSchirm(x - 0.5, 0.05, AUFZ).x; k.style.width = b + 'px'; k.style.marginLeft = -b / 2 + 'px'; U.stelle(k, p); })); [...auflage.children].forEach((k, i) => { k.onclick = () => antwort(SEITEN[i][0]); });
    });
    const p = orte()[1]; s.leer(); s.platte(SEITEN[1][1], AUFZ, 0.95, 2.8, 'richtig'); U.aufsBild(''); U.haken(p.x, p.y); await lauf(1); U.aufsBild(''); await zuFuss(P4, q => ({ ...aufK(), x: 1.4, z: q.z - 1.2, halb: 4 })); s.leer(); await lauf(0.3); await lauf(1.6, t => { s.stelle({ ab: 1 - t, fuss: 1, y: 0 }); }); s.stelle({ ab: 0 }); await U.geschafft('auf', true);
  }
  const LOS = { x: STEHT, z: -16, dreh: 90, fuss: 1, weg: 0 }, losK = { x: 1.2, y: 0, z: -18.4, az: 4, el: 30, halb: 4.4, fov: 34, breit: 0.95 };
  async function losfahren() { // wie in Station 2: schauen, Auto vorbeilassen, noch einmal schauen, Handzeichen, beide Hände, los
    const T = TEXT.los; an('kreuzung', 6); U.beginn('los', LOS); s.vorn(13.1, -SPUR, 180, true); await flug(losK, 0.7); await bewege(0.5, { blick: BLICK }); s.faecherBei(-150, 90); augeAuf(); const X = STEHT - 0.32 - 1.75 - 1.08; await lauf(4.4, t => { const z = misch(12, -44, t), q = weich((8 - z) / 14) * (1 - weich((-22 - z) / 10)); s.hinten(misch(SPUR, X, q), z, 90); s.blinken(s.autos.hinten.g, -z, [-12, 7], [20, 33]); s.stelle({ blick: misch(BLICK, -20, weich((-12 - z) / 8) * (1 - weich((-26 - z) / 8))) }); }); lautlos();
    await lauf(0.8); s.leer(); auge.remove(); sagen(T.frei); await bewege(0.4, { blick: 0 }); await bewege(0.4, { links: 1 }); await lauf(0.8); await bewege(0.4, { links: 0 }); await wegfahren(14, losK); await U.geschafft('los', true);
  }
  const wegfahren = (weit, k) => lauf(4.2, t => { const q = weit * strecke(t, 0.4, 0.2), e = klemm(q / 4); s.stelle({ z: LOS.z - q, x: misch(STEHT, F, weich(e)), dreh: 90 + Math.atan(6 * e * (1 - e) * (STEHT - F) / 4) * 180 / Math.PI, weg: q, fuss: 1 - weich(t * 5) }); U.sicht = { ...U.sicht, k: { ...k, z: k.z - q * 0.8 } }; });
  // Ende von Teil 3: noch einmal der ganze Weg in einem Stück. Der Fuchs zieht ein gelbes Band hinter sich her, zuletzt ist der ganze Weg von oben zu sehen
  const vonOben = () => ({ x: hoch() ? -3 : -4.5, y: 0, z: -4, az: -28, el: 56, halb: 13.5, fov: 34, breit: hoch() ? 1.3 : 1.05 });
  const HIN = Weg([[-25, F], [-18.6, F], [-16.6, STEHT], [ANKUNFT, STEHT]], 1.6), FORT = Weg([[STEHT, -16], [STEHT, -17.5], [F, -21], [F, -28]], 1.6), mitgehen = p => ({ x: p.x + 0.8, y: 0.3, z: p.z - 0.8, az: -52, el: 38, halb: hoch() ? 6.6 : 5.6, fov: 34, breit: 1 });
  async function ganzerWeg() {
    an('kreuzung', 5); s.stelle({ x: -25, z: F, fuss: 0, weg: -25 }); const p = [], malen = q => { s.leer(); s.spur(q, 0.75, '#ffffff', 1, 0.2); s.spur(q, 0.46, '#ffd21a', 1, 0.22).renderOrder = 2; }, band = () => { // endet 1,2 m hinter dem Fuchs
      const { x, z } = s.haltung, l = p[p.length - 1]; if (l && Math.hypot(x - l[0], z - l[1]) < 0.2) return {}; p.push([x, z]); if (p.length < 9) return {}; malen(p.slice(0, -6)); return {};
    };
    const gehe = w => aufWeg(w, 0, w.lang, w.lang / 2.1, { an: 0.1, aus: 0.1, geht: true, k: mitgehen, tun: band }), schaut = async () => { await bewege(0.3, { blick: -58 }); await bewege(0.5, { blick: 58 }); await bewege(0.3, { blick: 0 }); };
    await flug(mitgehen(s.haltung), 0.9); const gruen = phasen(0, { 5: 3, 6: 2.5, 7: 1.8, 8: 1, 9: 0.6 });
    await aufWeg(HIN, 0, HIN.lang, 3.2, { aus: 0.5, k: mitgehen, tun: t => { band(); return { fuss: weich((t - 0.85) * 7) }; } }); await lauf(1.5, t => { s.stelle({ ab: t }); }); s.stelle({ ab: 1, fuss: 0 }); await gehe(P1);
    await gruen; await schaut(); await gehe(P2); s.phase(1); await phasen(5, { 1: 0.8, 2: 1.2, 3: 0.6, 4: 0.4 }); await schaut(); await gehe(P3); s.phase(6); await gehe(P4);
    await lauf(1.4, t => { s.stelle({ ab: 1 - t, fuss: 1, y: 0 }); }); s.stelle({ ab: 0 }); await bewege(0.4, { blick: BLICK }); await lauf(0.4); await bewege(0.4, { blick: 0 }); await bewege(0.3, { links: 1 }); await lauf(0.5); await bewege(0.3, { links: 0 });
    await aufWeg(FORT, 0, FORT.lang, 3.4, { an: 0.4, aus: 0.4, k: mitgehen, tun: t => { band(); return { fuss: 1 - weich(t * 5) }; } }); if (U.ruhig) malen([...[HIN, P1, P2, P3, P4, FORT].flatMap(w => w.punkte).slice(0, -1), [F, -26.8]]); await flug(vonOben(), 1.8); // ohne Bewegung gibt es unterwegs keine Punkte
  }

  // ---------- Station: Das Bild beim Öffnen zeigt die Ampelkreuzung. Teil 1 blendet in die ruhige Straße über
  function standbild() { an('kreuzung'); s.stelle({ ...RadlStationsSzene.RUHE, x: VORN, z: F, fuss: 0, weg: 0 }); s.vorn(8, -SPUR, 180); s.quer(-SPUR, -13, -90, true); for (const i of [0, 1, 2]) document.getElementById('teil' + (i + 1)).classList.toggle('fertig', U.fertig(i)); }
  async function blende(tun) { U.zeichnen(); const c = document.createElement('canvas'), d = s.r.domElement; c.width = d.width; c.height = d.height; c.className = 'blende'; c.getContext('2d').drawImage(d, 0, 0); document.getElementById('buehne').append(c); tun(); U.zeichnen(); await lauf(0.7, t => { c.style.opacity = 1 - weich(t); }); c.remove(); }
  async function vorspann1() { // die Bilder blenden aus, dahinter steht schon die Straße
    const A = RadlLinksSchritte; s.wegraeumen(); s.stelle({ ...RadlStationsSzene.RUHE, x: START - 9, z: F, weg: START - 9, fuss: 0 }); U.sicht = { k: { ...K.kreuz, x: -4, z: -1, az: -40, el: 40, halb: 11, breit: 1.1 }, ...RadlStation.rand() }; await lauf(0.6, t => { A.ort.style.opacity = 1 - weich(t); }); A.weg();
    lauf(3.2, t => { const x = START - 9 * (1 - klemm(strecke(t, 0.1, 0.4))); s.stelle({ x, weg: x }); }); await flug(ab(nah(), START), 3.2, { el: 40 }); U.sicht = { ...U.sicht, k: ab(nah(), START) };
  }
  async function vorspann2() { // vom Ende von Teil 1 aus steht noch die Einmündung da
    if (U.sicht.k !== K.station) await blende(() => { s.wegraeumen(); standbild(); U.sicht = { k: K.station, ...RadlStation.rand() }; });
    lauf(3.4, t => { s.vorn(8 - 38 * t, -SPUR, 180); }).then(() => s.vorn()); await flug(hoch() ? { ...K.ampel, x: -4.5 } : K.ampel, 3.4, { el: 46, halb: 11 });
  }
  const vorspann3 = async () => { const k = vonOben(); await blende(() => { an('kreuzung', 5); s.wegraeumen(); s.stelle({ ...RadlStationsSzene.RUHE, x: -25, z: F, fuss: 0, weg: -25 }); U.sicht = { k: { ...k, halb: 16, x: -9 }, ...RadlStation.rand() }; }); await flug(k, 1.4); };

  // ---------- Bilder für die Auswahl, einmal gemalt
  an('einmuendung'); const pose = (o, k, tun = () => {}) => s.karte(() => { s.stelle({ ...RadlStationsSzene.RUHE, z: 0, fuss: 0, ab: 0, ...o }); tun(); }, k), LEER_X = 40, hand = o => pose({ x: LEER_X, ...o }, ab(K.hand, LEER_X)), nahe = { ...ab(K.hand, LEER_X), az: -112, el: 22, halb: 1.12, z: -0.05, y: 1.4 }, weg1 = () => { s.vorn(); s.quer(); s.mensch(); };
  const BILDER = { hand: [{ links: 1 }, { rechts: 1 }, {}].map(hand) }, W1 = WARTET.einmuendung, quer = { x: -1, y: 0.3, z: 0.2, az: -84, el: 34, halb: 3.4, fov: 34, breit: 1 };
  BILDER.reihe = [
    pose({ x: -14, z: F, blick: BLICK }, { x: -14, y: 0.6, z: 1, az: -90, el: 34, halb: 2.4, fov: 30, breit: 1 }),
    pose({ x: W1, z: M, fuss: 1 }, quer, () => s.vorn(3.4, -SPUR, 180)), pose({ x: W1, z: M, fuss: 1, blick: BLICK }, { ...quer, x: W1 + 0.4, halb: 2.4 }, weg1),
    s.karte(() => { const w = RadlLinks.bogenAb('einmuendung'), p = w.bei(w.lang * 0.6); s.stelle({ ...RadlStationsSzene.RUHE, ...p, fuss: 0 }); s.pfeilWeg(w, 0.2, '#11b4c8'); }, { x: 0.4, y: 0, z: -2, az: -84, el: 42, halb: 4, fov: 34, breit: 1 })
  ];
  an('kreuzung', 0); BILDER.tun = { schauen: pose({ x: LEER_X, blick: BLICK }, nahe), links: pose({ x: LEER_X, links: 1 }, { ...ab(K.hand, LEER_X), halb: 1.12, y: 1.4 }), ordnen: pose({ x: -24, z: M }, { x: -23.4, y: 0.7, z: 1.3, az: -90, el: 32, halb: 2, fov: 30, breit: 1 }), warten: pose({ x: LEER_X, z: F, fuss: 1 }, { x: LEER_X, y: 0.92, z: F, az: -55, el: 14, halb: 1.45, fov: 26, breit: 1 }), // ohne Auto, denn mal wartet der Fuchs auf das rote von hinten, mal auf das blaue von vorn oder den Fußgänger
    abbiegen: s.karte(() => { weg1(); const w = RadlLinks.bogenAb('kreuzung'); s.stelle({ ...RadlStationsSzene.RUHE, ...w.bei(w.lang * 0.55), fuss: 0 }); s.pfeilWeg(w, 0.2, '#11b4c8'); }, { x: 0.8, y: 0, z: -1.8, az: -84, el: 40, halb: 3.8, fov: 34, breit: 1 }) };
  s.phase(8); BILDER.ampel = [s.karte(() => s.stelle({ x: 60 }), { x: -9.85, y: 3.85, z: 4, az: -72, el: 6, halb: 1.45, fov: 26, breit: 1 }), s.karte(() => s.stelle({ x: 60 }), { x: 3.8, y: 2.55, z: 8.6, az: -72, el: 6, halb: 1.05, fov: 26, breit: 1 })]; weg1(); s.stelle({ ...RadlStationsSzene.RUHE, neig: 0 }); s.beleuchten(0, 0);

  const nurSchritte = o => Object.fromEntries(Object.entries(o).map(([n, tun]) => [n, wackelfrei(tun)])), brett = i => () => document.getElementById('teil' + i).click();
  if (window.radlFilm) window.radlLinks = { schritt: U.schritt, zeichnen: U.zeichnen, U, s, TEXT, HILFE, KARTEN, PLAETZE, SEITEN, mitteFeld, get sicht() { return U.sicht; }, get anzahl() { return U.anzahl; }, vorgabe: null }; // für die Prüfung
  U.starten({ standbild, teile: [
    { knopf: 'teil1', schritte: nurSchritte({ schritte, blick, zeichen, mitte, regel, gegen, nochmal, bogen, fuss, reihe: n => { an('einmuendung'); return U.ordnen(n, KARTEN.map((k, i) => ({ ...k, bild: BILDER.reihe[i] }))); }, ende1: n => U.ende(n, () => fahrt('einmuendung'), [['Weiter zu Teil 2', brett(2)]]) }) },
    { knopf: 'teil2', vorspann: vorspann2, schritte: nurSchritte({ ampel, selbst, ende2: n => U.ende(n, () => fahrt('kreuzung'), [['Weiter zu Teil 3', brett(3)]]) }) },
    { knopf: 'teil3', vorspann: vorspann3, schritte: nurSchritte({ ab: absteigen, erste, zweite, auf: aufsteigen, los: losfahren, ende3: n => U.ende(n, ganzerWeg, [['Zur Auswahl', () => U.auswahl()]]) }) }
  ] });
})();
