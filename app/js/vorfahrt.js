/* Station 4 Rechts vor Links. Hier stehen Texte und Ablauf. Motor ist gefuehrt.js, Rahmen station.js, Kreuzungen vorfahrt-szene.js.
   Ablauf: Eine kurze Animation zeigt einmal, was „rechts vom Fuchs“ heißt, zuerst von hinten, dann von oben (film). Danach entscheiden die SuS sechs Kreuzungen und eine Knobelaufgabe.
   Zum Schluss ordnen sie sechs Orte zu: Gilt hier rechts vor links? Dann folgt das Arbeitsblatt.
   Vor der dritten Kreuzung kommt der Fuchs zum ersten Mal von oben ins Bild: Die Kamera fliegt hinter ihn und wieder nach oben, die Straße rechts von ihm bleibt dabei gelb (mitschauen). An jeder Kreuzung können die SuS diesen Flug selbst starten.
   Kern: Rechts zählt vom Fahrzeug aus, nicht auf dem Bild. Bei einer falschen Antwort fährt die Kamera hinter das angetippte Fahrzeug, dort ist die Straße rechts davon gelb.
   FAELLE  je Kreuzung: wer aus welcher Straße kommt [Name, Straße, Ziel], platz, ohne (fehlende Straße) und die richtige Reihenfolge (folge). Die Prüfung rechnet sie nach
   ORTE    Schlussaufgabe. gilt: 'ja' oder 'nein'
   Der Fuchs fährt hier immer geradeaus, links abbiegen lernen die SuS an Station 8. Eine falsche Antwort endet nie im Unfall.
   Fachlich: StVO § 8 Absatz 1 (rechts vor links, Ausnahmen Vorfahrtsschilder sowie Feld- und Waldweg), § 10 (Ausfahrt, abgesenkter Bordstein), § 11 Absatz 3 (sich verständigen, wenn alle warten müssen), Zeichen 102, 205, 306 */
(function () {
  'use strict';
  const { SPUR, SPUR_RAD: F, HALT, HALB, DREH, RECHTS } = RadlVorfahrt.MASSE;

  // ---------- Texte
  const NOCHMAL = 'Schau noch einmal genau hin.', GENAU = 'Genau.', TIPPE = 'Tippe auf ein helles Feld.';
  const NAME = { fuchs: ['Der Fuchs', 'vom Fuchs', 'der Fuchs'], rot: ['Das rote Auto', 'vom roten Auto', 'das rote Auto'], blau: ['Das blaue Auto', 'vom blauen Auto', 'das blaue Auto'], gelb: ['Das gelbe Auto', 'vom gelben Auto', 'das gelbe Auto'], lieferwagen: ['Der Lieferwagen', 'vom Lieferwagen', 'der Lieferwagen'] };
  const hilfe = (wer, rechts) => `Rechts ${NAME[wer][1]} kommt ${NAME[rechts][2]}. Deshalb wartet ${NAME[wer][2]}.`;
  const TEXT = {
    k1: { stopp: 'Kreuzung 1 von 6', frage: ['Wer fährt zuerst?', 'Hier gibt es keine Ampel und keine Schilder. ' + TIPPE],
      gut: [GENAU, 'Das rote Auto kommt von rechts und fährt zuerst. Der Fuchs wartet.'] },
    weiter: { stopp: 'Kreuzung 1 von 6', frage: ['Das rote Auto ist vorbei. Was macht der Fuchs jetzt?', 'Er hat gewartet und möchte weiterfahren.'],
      los: [NOCHMAL, 'Während der Fuchs gewartet hat, kann ein neues Auto gekommen sein.'],
      gut: [GENAU, 'Der Fuchs schaut noch einmal nach links und rechts.'], auto: ['Von rechts kommt ein blaues Auto.', 'Der Fuchs wartet noch einmal.'], frei: ['Jetzt ist alles frei.', 'Der Fuchs fährt weiter.'] },
    k2: { stopp: 'Kreuzung 2 von 6', frage: ['Wer fährt zuerst?', 'Der Lieferwagen ist viel größer als der Fuchs. ' + TIPPE],
      gut: [GENAU, 'Rechts vom Fuchs kommt niemand. Wie groß ein Fahrzeug ist, spielt keine Rolle.'] },
    k3: { stopp: 'Kreuzung 3 von 6', sicht: ['Der Fuchs kommt jetzt von oben.', 'Zeige mit dem Finger: Wo ist für ihn rechts? Gleich schaust du mit ihm auf die Kreuzung.'],
      frage: ['Wer fährt zuerst?', 'Das blaue Auto biegt ab. Der Fuchs fährt geradeaus. ' + TIPPE],
      gut: [GENAU, 'Auf dem Bild kommt das blaue Auto von links. Für den Fuchs kommt es von rechts.'] },
    k4: { stopp: 'Kreuzung 4 von 6', frage: ['Wer fährt zuerst?', 'Überlege bei jedem Fahrzeug: Kommt rechts davon jemand? ' + TIPPE],
      gut: [GENAU, 'Rechts vom Fuchs kommt niemand. Das rote Auto wartet, denn von rechts kommt der Fuchs.'] },
    k5: { stopp: 'Kreuzung 5 von 6', frage: ['Wer fährt zuerst?', 'Drei Fahrzeuge kommen gleichzeitig an die Kreuzung. ' + TIPPE],
      los: [GENAU, 'Das blaue Auto fährt zuerst.'], dann: ['Wer fährt als Nächstes?', 'Das blaue Auto hat die Kreuzung verlassen.'], gut: [GENAU, 'Rechts vom Fuchs kommt niemand mehr. Der Lieferwagen fährt zuletzt.'] },
    k6: { stopp: 'Kreuzung 6 von 6', frage: ['Wer fährt zuerst?', 'Das gelbe Auto biegt ab. Der Fuchs und der Lieferwagen fahren geradeaus. ' + TIPPE],
      los: [GENAU, 'Der Lieferwagen fährt zuerst.'], dann: ['Wer fährt als Nächstes?', 'Rechts vom Lieferwagen ist keine Straße. Deshalb ist er zuerst gefahren.'], gut: [GENAU, 'Rechts vom gelben Auto kommt niemand mehr. Der Fuchs fährt zuletzt.'] },
    knobel: { stopp: 'Knobelaufgabe', frage: ['Wer darf zuerst fahren?', 'Aus jeder Straße kommt ein Fahrzeug. Alle fahren geradeaus.'],
      gut: [GENAU, 'Rechts von jedem Fahrzeug kommt ein anderes. Alle halten an und einigen sich, wer zuerst fährt.'],
      einig: ['Der Fuchs lässt das blaue Auto vor.', 'Alle sind einverstanden. Danach gilt wieder rechts vor links.'], fertig: ['Alle haben die Kreuzung verlassen.', 'Der Fuchs hat gewartet, bis rechts von ihm niemand mehr kam.'] },
    orte: { stopp: 'Zum Schluss', frage: ['Gilt hier rechts vor links?', 'Das rote Auto kommt von rechts. Ziehe das Bild auf ein Feld oder tippe auf das Feld.'] },
    ende: { frage: ['Geschafft', 'Du weißt jetzt, wer an Kreuzungen ohne Ampel und Vorfahrtsschild zuerst fährt.'] }
  };
  const FAELLE = {
    k1: { platz: 'kreuzung', wer: [['fuchs', 's', 'gerade'], ['rot', 'o', 'gerade']], folge: ['rot', 'fuchs'] },
    k2: { platz: 'kreuzung', wer: [['fuchs', 's', 'gerade'], ['lieferwagen', 'w', 'gerade']], folge: ['fuchs', 'lieferwagen'] },
    k3: { platz: 'einmuendung', ohne: 'o', wer: [['fuchs', 'n', 'gerade'], ['blau', 'w', 'links']], folge: ['blau', 'fuchs'] },
    k4: { platz: 'kreuzung', wer: [['fuchs', 'w', 'gerade'], ['rot', 'n', 'gerade']], folge: ['fuchs', 'rot'] },
    k5: { platz: 'kreuzung', wer: [['fuchs', 'w', 'gerade'], ['blau', 's', 'gerade'], ['lieferwagen', 'n', 'gerade']], folge: ['blau', 'fuchs', 'lieferwagen'] },
    k6: { platz: 'einmuendung', ohne: 'n', wer: [['fuchs', 'w', 'gerade'], ['gelb', 's', 'links'], ['lieferwagen', 'o', 'gerade']], folge: ['lieferwagen', 'gelb', 'fuchs'] },
    knobel: { platz: 'kreuzung', wer: [['fuchs', 's', 'gerade'], ['rot', 'o', 'gerade'], ['gelb', 'n', 'gerade'], ['blau', 'w', 'gerade']], folge: ['blau', 'gelb', 'rot', 'fuchs'] } // blau erst, wenn sich alle geeinigt haben
  };
  for (const [n, f] of Object.entries(FAELLE)) TEXT[n].hilfen = f.wer.map(([wer, arm]) => { const r = f.wer.find(w => w[1] === RECHTS[arm]); return r && hilfe(wer, r[0]); }).filter(Boolean);
  const ORTE = [
    { art: 'kreuzung', gilt: 'ja', text: 'Kreuzung', sicht: 'Eine Kreuzung mit vier Straßen, ohne Ampel und ohne Schild. Von rechts kommt das rote Auto.', gut: 'Hier gibt es keine Ampel und kein Vorfahrtsschild. Das rote Auto fährt zuerst.', hilfe: 'Suche nach einer Ampel und nach Schildern.' },
    { art: 'einmuendung', gilt: 'ja', text: 'Einmündung', sicht: 'Von rechts mündet eine Straße ein, ohne Ampel und ohne Schild. Dort steht das rote Auto.', gut: 'Auch hier gibt es keine Ampel und kein Vorfahrtsschild. Das rote Auto fährt zuerst.', hilfe: 'Suche nach einer Ampel und nach Schildern.' },
    { art: 'vorfahrt', gilt: 'nein', text: 'Kreuzung mit Schildern', sicht: 'Eine Kreuzung. Neben dem Fuchs steht ein gelbes Viereck mit weißem Rand auf der Spitze. Von rechts kommt das rote Auto.', gut: 'Das gelbe Schild zeigt: Der Fuchs hat Vorfahrt. Das rote Auto muss warten.', hilfe: 'Sieh dir das gelbe Schild neben dem Fuchs an.' },
    { art: 'ausfahrt', gilt: 'nein', text: 'Ausfahrt', sicht: 'Rechts neben der Straße liegt ein Hof mit Garage. Dort steht das rote Auto, zwischen Hof und Straße ist der Gehweg.', gut: 'Wer aus einer Ausfahrt kommt, muss warten. Schau trotzdem, ob das Auto wirklich anhält.', hilfe: 'Das rote Auto kommt nicht aus einer Straße. Es fährt vom Hof über den Gehweg.' },
    { art: 'warnung', gilt: 'ja', text: 'Kreuzung mit einem Schild', sicht: 'Eine Kreuzung. Neben dem Fuchs steht ein Dreieck mit rotem Rand und schwarzem Kreuz. Von rechts kommt das rote Auto.', gut: 'Dieses Schild kündigt an: An der nächsten Kreuzung gilt rechts vor links.', hilfe: 'Das Schild neben dem Fuchs ist kein Vorfahrtsschild. Es warnt vor der Kreuzung.' },
    { art: 'feldweg', gilt: 'nein', text: 'Feldweg', sicht: 'Eine Straße zwischen Feldern. Rechts steht das rote Auto auf einem Weg aus Erde.', gut: 'Wer aus einem Feldweg auf eine Straße kommt, muss warten.', hilfe: 'Sieh dir den Weg an, auf dem das rote Auto steht.' }
  ];
  TEXT.orte.hilfen = ORTE.flatMap(o => [o.hilfe, o.gut]);

  // ---------- Kamera: x, y, z Ziel, az Richtung (0 = von Süden), el Höhe in Grad, halb = halbe Bildhöhe in Metern
  const hoch = () => innerWidth < innerHeight;
  const K = {
    station: { x: 7.4, y: 0, z: 2.6, az: -16, el: 34, halb: 8.6, fov: 34, breit: 1.2 },
    oben: { x: 0, y: 0, z: 0.3, az: 0, el: 60, halb: 11, fov: 28, breit: 1.13 }                 // Norden oben, damit „rechts auf dem Bild“ und „rechts vom Fahrzeug“ klar zu trennen sind
  };
  const s = new RadlVorfahrt(document.getElementById('buehne')), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, bewege, flug, sagen, weich, misch, klemm, strecke, auflage, antworten } = U, RUHE = RadlStationsSzene.RUHE;
  const schilder = () => RadlSchilderwelt.laden(['102', '205', '306']).then(() => true, () => false); let schilderDa = schilder();
  let dran = 0;                                                          // zählt bei jedem Schritt hoch. Wer auf etwas gewartet hat, merkt daran, dass schon ein anderer Schritt läuft
  // Was auf dem Bild zu sehen ist, für VoiceOver
  const buehne = document.getElementById('buehne'), HER = { s: 'unten', o: 'rechts', n: 'oben', w: 'links' }, ANFANG = buehne.getAttribute('aria-label'), beschreiben = text => buehne.setAttribute('aria-label', text);
  const woher = ([wer, arm, ziel]) => `${NAME[wer][0]} kommt auf dem Bild von ${HER[arm]} und ${ziel === 'links' ? 'biegt links ab' : 'fährt geradeaus'}`;
  function hinter(wer, arm, mehr) { // hinter dem Fahrzeug, rechts davon ist die Straße gut zu sehen
    const [x, z] = s.punkt(arm, -HALT[wer] + 5.2, wer === 'fuchs' ? 4.1 : 3.6), az = DREH[arm] - 90; return { x, y: 0, z, az, el: s.ohne ? 38 : wer === 'lieferwagen' ? 33 : 26, halb: 5.6, fov: 34, breit: hoch() ? 1.12 : 0.95, ...mehr };
  }
  const mitFuchs = m => { const k = hinter('fuchs', 's'); return { ...k, z: k.z - m }; }; // fährt hinter dem Fuchs her, auch nach dem Drehen des iPads richtig
  function blende(tun, sek = 0.6) { // Das letzte Bild blendet in das nächste über. tun() stellt es hin
    U.zeichnen(); const c = document.createElement('canvas'), d = s.r.domElement; c.width = d.width; c.height = d.height; c.className = 'blende'; c.getContext('2d').drawImage(d, 0, 0); document.getElementById('buehne').append(c); tun(); U.zeichnen(); return lauf(sek, t => { c.style.opacity = 1 - weich(t); }).then(() => c.remove());
  }

  // ---------- Gelbe Straße mit Beschriftung: rechts vom Fuchs
  let gelb = null;
  function rechtsZeigen(wer, arm) {
    const m = s.rechts(arm, 0); if (!m) return Promise.resolve(); const e = document.createElement('b'), [x, z] = s.punkt(RECHTS[arm], -11.6, GEGENSPUR); e.className = 'schildchen'; e.textContent = 'rechts ' + NAME[wer][1]; auflage.append(e); gelb = m;
    s.nach = () => { if (!e.isConnected) { s.nach = null; return; } const p = s.aufSchirm(x, 0.05, z), b = e.offsetWidth / 2 + 10; U.stelle(e, { x: Math.max(b, Math.min(innerWidth - b, p.x)), y: Math.max(28, Math.min(innerHeight - U.sicht.unten - 28, p.y)) }); };
    return lauf(0.6, t => { m.material.opacity = 0.85 * weich(t); e.style.opacity = weich(t * 1.4 - 0.4); });
  }
  const GEGENSPUR = -1.6;                                                  // Die Beschriftung liegt auf der Gegenspur und verdeckt das Auto nicht
  function gelbWeg() { gelb = s.nach = null; s.leer(); for (const e of auflage.querySelectorAll('.schildchen')) e.remove(); }

  // ---------- Animation am Anfang: Der Fuchs fährt heran, von rechts kommt ein Auto, beide halten an. Erst sieht man die gelbe Straße von hinten, dann dieselbe von oben
  const ANFAHRT = 17, AUTO = 24;
  const heran = (wer, arm, weit, t, mehr) => s.setze(wer, arm, -HALT[wer] - weit * (1 - klemm(strecke(t, 0.02, 0.5))), mehr);
  function standbild() { s.platz('kreuzung'); s.stelle({ ...RUHE, fuss: 0, neig: 0 }); s.setze('fuchs', 's', -8.8, { fuss: 0 }); s.setze('rot', 'o', -9.4); }
  async function film() {
    await blende(() => { s.wegraeumen(); s.platz('kreuzung'); s.stelle({ ...RUHE, fuss: 0 }); heran('fuchs', 's', ANFAHRT, 0); heran('rot', 'o', AUTO, 0); U.sicht = { k: { x: 4.5, y: 0, z: 10.5, az: -30, el: 34, halb: 10.5, fov: 34, breit: 1.15 }, ...RadlStation.rand() }; });
    lauf(5, t => { heran('fuchs', 's', ANFAHRT, t, { fuss: weich((t - 0.9) * 9) }); heran('rot', 'o', AUTO, t); }); await flug(() => hinter('fuchs', 's'), 4.6); await lauf(0.4);
    await bewege(0.5, { blick: 58 }); await rechtsZeigen('fuchs', 's'); await lauf(1.7); await bewege(0.4, { blick: 0 }); await flug(K.oben, 2.2); await lauf(1.3);
  }

  // ---------- Kreuzungen: Die SuS tippen an, wer fährt. Wer dran ist, fährt los und bekommt seine Zahl
  let steht = [], zahlen = [];                                                  // wer noch wartet und welche Zahlen schon dastehen
  function hinstellen(name) { const f = FAELLE[name]; s.platz(f.platz, f.ohne); steht = f.wer.slice(); for (const [wer, arm, ziel] of steht) { if (wer === 'fuchs') s.setze(wer, arm, undefined, { fuss: 1, blick: 0 }); else s.aufWeg(wer, s.weg(wer, arm, ziel), 0, ziel); } }
  const pfeil = (wer, arm, ziel) => s.pfeilWeg(s.weg(wer, arm, ziel, -HALT[wer] + HALB[wer] + 0.9, ziel === 'links' ? 2.6 : -HALT[wer] + HALB[wer] + 5.4), 0);
  function marken(felder) { // Pfeile zeigen nur, wohin jemand fährt. Helle Felder sind zum Antippen
    beschreiben(`${s.ohne ? `Einmündung ohne Ampel und Schilder, nach ${HER[s.ohne]} geht keine Straße ab` : 'Kreuzung ohne Ampel und Schilder'}, von oben gesehen. ${steht.map(w => woher(w) + '.').join(' ')}`);
    s.leer(); for (const [wer, arm, ziel] of steht) { pfeil(wer, arm, ziel); if (felder) { const { x, z } = s.standort(wer), l = 2 * HALB[wer] + 1, b = wer === 'fuchs' ? 1.5 : 2.9; s.platte(x, z, ...(DREH[arm] % 180 ? [b, l] : [l, b])); } }
    U.aufsBild(zahlen.map((_, i) => `<b class="rang">${i + 1}</b>`).join('') + (felder ? steht.map(w => `<button class="feld" aria-label="${woher(w)}"></button>`).join('') : ''), () => { zahlen.forEach(([x, z], i) => U.stelle(auflage.children[i], s.aufSchirm(x, 0.1, z))); if (felder) steht.forEach(([wer], i) => { const p = s.standort(wer); U.stelle(auflage.children[zahlen.length + i], s.aufSchirm(p.x, 0.6, p.z)); }); });
  }
  const tippAuf = () => new Promise(gut => { // Name des angetippten Fahrzeugs
    const fertig = wer => { U.beiTipp(null); RadlTon.tipp(); gut(wer); };
    U.beiTipp((px, py) => { const w = s.wohin(px, py); if (!w) return; const x = s.haltung.x + w.weit * Math.cos(w.grad * Math.PI / 180), z = s.haltung.z + w.weit * Math.sin(w.grad * Math.PI / 180); let wer = null, d0 = 1.1; for (const [n, arm] of steht) { const p = s.standort(n), quer = DREH[arm] % 180, l = HALB[n] + 0.5, b = n === 'fuchs' ? 0.75 : 1.45, d = Math.hypot(Math.max(0, Math.abs(x - p.x) - (quer ? b : l)), Math.max(0, Math.abs(z - p.z) - (quer ? l : b))); if (d < d0) { d0 = d; wer = n; } } if (wer) fertig(wer); });
    [...auflage.querySelectorAll('.feld')].forEach((k, i) => { k.onclick = () => fertig(steht[i][0]); }); if (steht.some(w => w[0] === 'fuchs')) schauKnopf(() => fertig('sicht'));
  });
  let gezeigt = ''; // neue Kreuzung: weich überblenden. Dieselbe noch einmal: gleich hinstellen
  function zeigen(name) { zahlen = []; const auf = () => { U.beginn(name, { fuss: 1, neig: 0 }); hinstellen(name); if (name !== 'knobel') { schauKnopf(null); U.messen(); } U.sicht = { k: K.oben, ...RadlStation.rand() }; marken(false); }, gleich = name === 'k1' || name === gezeigt; gezeigt = name; return gleich ? auf() : blende(auf); } // antippen geht erst, wenn das neue Bild ganz da ist
  const rechtsVon = arm => { const r = steht.find(w => w[1] === RECHTS[arm]); return r && r[0]; };
  async function ansehen(wer) { // falsche Antwort: hinter das Fahrzeug fahren, rechts davon kommt jemand
    const arm = steht.find(w => w[0] === wer)[1]; U.aufsBild(''); s.leer(); U.hinweis(hilfe(wer, rechtsVon(arm))); await flug(() => hinter(wer, arm), 1.5, { el: 44, halb: 9 }); await rechtsZeigen(wer, arm);
    await new Promise(gut => { U.knoepfe([['Zurück zur Kreuzung', 'zurueck']], gut); }); await zurueckNachOben();
  }
  const schauKnopf = tun => { U.knoepfe([['Mit dem Fuchs schauen', 'sicht']], tun || undefined); if (!tun) antworten.firstChild.style.visibility = 'hidden'; }; // ohne tun hält er nur den Platz frei, damit die Leiste nicht springt
  // Die gelbe Straße bleibt auf dem Rückflug liegen: Was von hinten rechts war, liegt von oben manchmal links im Bild
  async function zurueckNachOben() { schauKnopf(null); await flug(K.oben, 2.2, { el: 48 }); await lauf(1.4); gelbWeg(); }
  async function mitschauen() { // einmal hinter den Fuchs und wieder nach oben. An Kreuzung 3 von selbst, sonst auf Wunsch
    const arm = steht.find(w => w[0] === 'fuchs')[1]; U.aufsBild(''); s.leer(); await flug(() => hinter('fuchs', arm), 2.2, { el: 44, halb: 9 }); await bewege(0.4, { blick: 55 }); await rechtsZeigen('fuchs', arm); await lauf(1.5); await bewege(0.3, { blick: 0 }); await zurueckNachOben();
  }
  async function losfahren(wer, dauer) { // fährt über die Kreuzung, die Zahl bleibt neben dem Platz auf dem Gehweg stehen
    const i = steht.findIndex(w => w[0] === wer), [, arm, ziel] = steht[i], w = s.weg(wer, arm, ziel); steht.splice(i, 1); zahlen.push(s.punkt(arm, -HALT[wer], 4.7)); marken(false); U.ansagen(`${NAME[wer][0]} fährt.`);
    if (wer === 'fuchs') { await bewege(0.35, { blick: -52 }); await lauf(0.15); await bewege(0.5, { blick: 52 }); await lauf(0.15); await bewege(0.3, { blick: 0 }); }
    const weit = wer === 'fuchs' ? 24 : 34, sek = wer === 'fuchs' ? 5.6 : 4.4; const faehrt = lauf(sek, t => s.aufWeg(wer, w, weit * klemm(strecke(t, 0.55, 0.01)), ziel, wer === 'fuchs' ? { fuss: 1 - weich(t * 6) } : null)).then(() => s.fort(wer)); await (dauer ? lauf(dauer) : faehrt);
  }
  async function kreuzung(name) {
    const f = FAELLE[name], T = TEXT[name], folge = f.folge.slice(), fuchsBleibt = name === 'k1'; const da = zeigen(name); if (T.sicht) sagen(T.sicht); await da; if (!T.sicht) marken(true); else { await lauf(4.5); await mitschauen(); marken(true); sagen(T.frage); }
    while (folge.length > 1) {
      const wer = await tippAuf(); schauKnopf(null); if (wer === 'sicht') { await mitschauen(); marken(true); continue; } if (wer !== folge[0]) { await ansehen(wer); marken(true); sagen(folge.length === f.folge.length ? T.frage : T.dann); continue; }
      RadlTon.richtig(); folge.shift(); const letzter = folge.length === 1; sagen(letzter ? T.gut : T.los, true); await losfahren(wer, !letzter ? 3 : fuchsBleibt ? 0 : 2.6); if (!letzter) { marken(true); sagen(T.dann); }
    }
    if (!fuchsBleibt) await losfahren(folge[0]); await U.geschafft(name);
  }

  // ---------- Nach dem Warten: Der erste Blick ist veraltet
  async function weiterfahren() {
    const T = TEXT.weiter; U.beginn('weiter', {}); s.platz('kreuzung'); s.setze('fuchs', 's', undefined, { fuss: 1 });
    const wahl = new Promise(gut => U.knoepfe([['Losfahren', 'los'], ['Noch einmal schauen', 'gut']], (wie, k) => { if (wie !== 'gut') { U.blass(k); sagen(T.los); return; } U.richtig(k); sagen(T.gut, true); gut(); })); U.messen();
    await flug(() => hinter('fuchs', 's'), 1.4, { el: 40 }); await wahl; const kommt = lauf(3, t => s.setze('blau', 'o', -HALT.blau - 26 * (1 - t))); await bewege(0.5, { blick: -58 }); await lauf(0.4); await bewege(0.7, { blick: 58 }); sagen(T.auto); await kommt; if (U.ruhig) await lauf(2.5);
    await lauf(3.6, t => { s.setze('blau', 'o', -HALT.blau + 34 * t); s.stelle({ blick: misch(58, -50, weich(t * 2.6 - 0.25)) }); }); s.fort('blau'); await bewege(0.6, { blick: 58 }); await lauf(0.5); sagen(T.frei); await bewege(0.4, { blick: 0 });
    const w = s.weg('fuchs', 's'); await lauf(5, t => { const m = 19 * klemm(strecke(t, 0.5, 0.05)); s.aufWeg('fuchs', w, m, 'gerade', { fuss: 1 - weich(t * 6) }); U.sicht = { ...U.sicht, k: mitFuchs(0.75 * m) }; }); await U.geschafft('weiter');
  }

  // ---------- Knobelaufgabe: vier Fahrzeuge
  async function knobel() {
    const T = TEXT.knobel, name = 'knobel'; await zeigen(name);
    const LISTE = [['Der Fuchs', 'fuchs'], ['Das rote Auto', 'rot'], ['Niemand', 'niemand']];
    for (; ;) { const wie = await new Promise(gut => U.knoepfe(LISTE, (wert, k) => { if (wert === 'niemand') U.richtig(k); else for (const b of antworten.children) b.style.visibility = 'hidden'; gut(wert); })); if (wie === 'niemand') break; await ansehen(wie); antworten.replaceChildren(); marken(false); sagen(T.frage); }
    sagen(T.gut, true); await lauf(0.4); await U.weiter(); antworten.replaceChildren(); sagen(T.einig); await losfahren('blau', 3); for (const w of ['gelb', 'rot']) await losfahren(w, 2.8); await losfahren('fuchs'); sagen(T.fertig); await U.geschafft(name);
  }

  // ---------- Sechs Orte zuordnen. Gemalt wird beim ersten Mal, wenn die Schilder geladen sind
  const ORTSBILD = { x: 3.5, y: 1.1, z: 3.1, az: -7, el: 25, halb: 5.1, fov: 34, breit: 1.36 };
  function ortsbild(art) {
    s.wegraeumen(); const c = s.karte(() => {
      const weit = { ausfahrt: 8.6, feldweg: 7.2 }[art] || HALT.fuchs + 1.8; s.stelle({ ...RUHE, fuss: 0, neig: 0 });
      if (art === 'ausfahrt' || art === 'feldweg') s.platz(art); else if (art === 'einmuendung') s.platz('einmuendung', 'w'); else s.platz('kreuzung');
      if (art === 'vorfahrt') { s.tafel(['306'], 4.05, 6.5, 0); s.tafel(['205'], 6.5, -4.05, 90); } if (art === 'warnung') s.tafel(['102'], 4.05, 7, 0);
      s.setze('fuchs', 's', -weit); if (art === 'ausfahrt') s.fahr('hinten', 8.6, 0, 180); else if (art === 'feldweg') s.fahr('hinten', 7.6, 0, 180); else s.setze('rot', 'o', -HALT.rot);
    }, ORTSBILD, 480, 353); s.wegraeumen(); return c;
  }
  const gemalt = [];
  let schonGeordnet = false;                                            // Beim ersten Mal in fester Reihenfolge vom Bekannten zum Neuen, bei „Noch einmal“ gemischt
  const mischen = () => { const v = window.radlFilm && radlVorfahrt.vorgabe; if (v && v.orte) return v.orte.slice(); const f = ORTE.map((_, i) => i); if (!schonGeordnet) { schonGeordnet = true; return f; } for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; } return f; };
  async function orte() {
    const T = TEXT.orte; const ich = dran; U.beginn('orte', {}); let da = await schilderDa; if (!da) da = await (schilderDa = schilder()); if (ich !== dran) return; const zahl = o => da || !['vorfahrt', 'warnung'].includes(o.art); // ohne geladenes Schild wäre die Lösung falsch, dann fehlt der Ort
    ORTE.forEach((o, i) => { if (zahl(o) && !gemalt[i]) gemalt[i] = ortsbild(o.art); }); s.platz('kreuzung'); U.zeichnen();
    await RadlZuordnen.spielen({ ort: document.getElementById('zuordnen'), felder: [['ja', 'Ja, rechts vor links gilt.'], ['nein', 'Nein, hier gilt es nicht.']], karten: U.ziehen('orte', mischen).filter(i => zahl(ORTE[i])).map(i => ({ ...ORTE[i], wert: ORTE[i].gilt, bild: gemalt[i] })),
      zeigen: () => sagen(T.frage), falsch: k => U.hinweis(k.hilfe), richtig: async (k, x, y) => { RadlUebung.haken(x, y, document.body); sagen([GENAU, k.gut], true); await U.weiter(); } });
    await U.geschafft('orte', true);
  }

  // ---------- Schluss: noch einmal die ganze Fahrt ohne Stopp
  async function fahrt() {
    s.platz('kreuzung'); heran('fuchs', 's', ANFAHRT, 0, { fuss: 0, blick: 0 }); heran('rot', 'o', AUTO, 0); U.sicht = { k: { ...hinter('fuchs', 's'), z: 22 }, ...RadlStation.rand() }; flug(() => hinter('fuchs', 's'), 4.4); await lauf(4.8, t => { heran('fuchs', 's', ANFAHRT, t, { fuss: weich((t - 0.9) * 9), blick: 55 * weich((t - 0.45) * 5) }); heran('rot', 'o', AUTO, t); });
    const auto = lauf(4, t => s.setze('rot', 'o', -HALT.rot + 34 * klemm(strecke(t, 0.5, 0.01)))).then(() => s.fort('rot')); await lauf(1.4); await bewege(0.9, { blick: -52 }); await auto; await bewege(0.6, { blick: 55 }); await lauf(0.3); await bewege(0.4, { blick: 0 });
    const w = s.weg('fuchs', 's'); await lauf(5.4, t => { const m = 21 * klemm(strecke(t, 0.45, 0.4)); s.aufWeg('fuchs', w, m, 'gerade', { fuss: 1 - weich(t * 6) }); U.sicht = { ...U.sicht, k: mitFuchs(0.85 * m) }; });
  }

  const BILD = { weiter: 'Blick von hinten auf den Fuchs. Er steht an der Kreuzung', orte: 'Bilder von sechs Orten', ende: 'Der Fuchs fährt noch einmal über die Kreuzung' };
  const sauber = tun => async n => { for (const e of document.querySelectorAll('.blende')) e.remove(); RadlZuordnen.weg(); gelb = null; dran++; beschreiben(BILD[n] || ANFANG); await tun(n); };
  if (window.radlFilm) window.radlVorfahrt = { schritt: U.schritt, zeichnen: U.zeichnen, U, s, TEXT, FAELLE, ORTE, NAME, hilfe, get steht() { return steht; }, get sicht() { return U.sicht; }, get anzahl() { return U.anzahl; }, ortsbild, vorgabe: null }; // für die Prüfung
  U.starten({ standbild, vorspann: film, schritte: Object.fromEntries(Object.entries({ k1: kreuzung, weiter: weiterfahren, k2: kreuzung, k3: kreuzung, k4: kreuzung, k5: kreuzung, k6: kreuzung, knobel, orte, ende: n => U.ende(n, fahrt) }).map(([n, tun]) => [n, sauber(tun)])) });
})();
