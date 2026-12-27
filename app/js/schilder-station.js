/* Station 5 Straßenschilder 1. Hier stehen Texte und Ablauf. Motor ist gefuehrt.js, Rahmen station.js, Kreuzung und Schilder schilder-szene.js.
   Kern: Form und Farbe eines Schildes zeigen, worum es geht. Das Quiz „Schilder erkennen“ fragt einzelne Schilder ab, hier geht es um das System dahinter.
   Teil 1 Gefahr und Verbot: Der Fuchs fährt an drei Schildern vorbei, zuerst sieht man nur die Form (film1). Danach die drei Gruppen als ruhiges Modell, neun Schilder sortieren, ein Gefahrzeichen in Aktion,
          dann drei Verbote: Gilt das auch für ein Fahrrad?
   Teil 2 Vorfahrt: Die vier Vorfahrtsschilder als ruhiges Modell. Vier Rätsel: Alle Schilder sind verhüllt, die SuS schließen aus dem Fahren auf das Schild (FAELLE). Danach ein Schild von hinten,
          eine Kreuzung nach dem Zeichen 301 und die abknickende Vorfahrtstraße.
   KARTEN  Schilder zum Sortieren. gruppe: 'gefahr', 'verbot' oder 'vorfahrt'
   FAELLE  Rätsel: arme = Schilder an der Kreuzung (der Fuchs kommt immer aus s), film = was passiert, sieht = dasselbe als Text für VoiceOver, wahl = Antworten, gut = richtige Antworten
   Eine falsche Antwort endet nie im Unfall, und niemand verstößt gegen eine Regel.
   Fachlich: StVO Anlage 1 (102, 123, 136, 138), Anlage 2 (205, 206, 250, 254, 260, 267), Anlage 3 (301, 306, Zusatzzeichen 1002). Wer der abknickenden Vorfahrtstraße folgt, muss das ankündigen.
   Zeichen 306 gilt, bis ein Zeichen 205, 206 oder 307 kommt, Zeichen 301 nur an der nächsten Kreuzung. Bei Zeichen 250 dürfen Fahrräder geschoben werden */
(function () {
  'use strict';
  const { SPUR, SPUR_RAD: F, HALT, HALB } = RadlVorfahrt.MASSE, { Weg } = RadlLinks, $ = id => document.getElementById(id);

  // ---------- Texte
  const GENAU = 'Genau.', VERHUELLT = 'Die Schilder sind nur für dich verhüllt.', NAME = { 101: 'Gefahrstelle', 205: 'Vorfahrt gewähren', 206: 'Stopp\u00adschild', 301: 'Vorfahrt', 306: 'Vorfahrt\u00adstraße' };
  const TEXT = {
    formen: { stopp: 'Form und Farbe', frage: ['Hier lernst du drei Gruppen kennen.', 'Schau dir die Formen an. Danach sortierst du selbst.'] },
    sortieren: { stopp: 'Schilder sortieren', frage: ['Zu welcher Gruppe gehört das Schild?', 'Ziehe es auf ein Feld oder tippe auf das Feld.'], besonders: ['Zu welcher Gruppe gehört das Schild?', 'Jetzt kommt ein besonderes Dreieck. Schau genau auf das Zeichen in der Mitte.'] },
    kinder: { stopp: 'Achtung, Gefahr', frage: ['Was macht der Fuchs jetzt?', 'Das Schild warnt: Hier können Kinder sein. Auf der Straße ist noch niemand.'],
      hilfen: ['Ein Kind kann plötzlich auf die Straße laufen. Dann muss der Fuchs schnell anhalten können.'], gut: [GENAU, 'Der Fuchs fährt langsamer und ist bereit zu bremsen.'], ball: ['Ein Ball rollt auf die Straße.', 'Der Fuchs kann sofort anhalten. Nach einem Ball kommt oft ein Kind.'] },
    v254: { stopp: 'Verbot 1 von 3', frage: ['Darf der Fuchs hier weiterfahren?', 'Schau, was im roten Kreis zu sehen ist.'], hilfen: ['Im Kreis ist ein Fahrrad. Wer darf hier also nicht fahren?'], gut: [GENAU, 'Das Fahrrad im Kreis zeigt: Radfahren ist hier verboten. Der Fuchs steigt ab und schiebt auf dem Gehweg.'] },
    v260: { stopp: 'Verbot 2 von 3', frage: ['Darf der Fuchs hier weiterfahren?', 'Schau, was im roten Kreis zu sehen ist.'], hilfen: ['Autos und Motorräder haben einen Motor. Hat das Fahrrad vom Fuchs auch einen?'], gut: [GENAU, 'Das Verbot gilt für Kraftfahrzeuge, zum Beispiel für Autos und Motorräder. Der Fuchs darf mit dem Fahrrad weiterfahren.'] },
    v250: { stopp: 'Verbot 3 von 3', frage: ['Darf der Fuchs hier weiterfahren?', 'In diesem Kreis ist kein Bild.'], hilfen: ['Kein Bild heißt: Das Verbot gilt für alle Fahrzeuge. Ist ein Fahrrad ein Fahrzeug?'], gut: [GENAU, 'Ein leerer Kreis verbietet alle Fahrzeuge, auch Fahrräder. Schieben darf der Fuchs sein Rad.'] },
    ende1: { frage: ['Teil 1 geschafft', 'Du erkennst Gefahr und Verbot an der Form.'] },
    vier: { stopp: 'Vorfahrtsschilder', frage: ['Wer hat Vorfahrt?', 'Vergleiche die vier Schilder. Danach löst du damit vier Rätsel.'] },
    r1: { stopp: 'Rätsel 1 von 4', film: [VERHUELLT, 'Alle halten sich genau an ihr Schild. Schau zu, wie der Fuchs fährt.'], frage: ['Welches Schild steht beim Fuchs?', 'Die Straße war frei. Der Fuchs musste trotzdem anhalten.'],
      hilfe: { 205: 'Bei diesem Schild darf der Fuchs weiterfahren, wenn die Straße frei ist.', 306: 'Auf der Vorfahrtstraße muss der Fuchs nicht anhalten, wenn die Straße frei ist.' }, gut: [GENAU, 'Am Stoppschild muss der Fuchs immer an der weißen Linie anhalten, auch wenn niemand kommt.'] },
    r2: { stopp: 'Rätsel 2 von 4', film: [VERHUELLT, 'Alle halten sich genau an ihr Schild. Schau zu, wer hier wartet.'], frage: ['Welches Schild steht beim Fuchs?', 'Das rote Auto kam von rechts. Es musste auf den Fuchs warten.'],
      hilfe: { 205: 'Bei diesem Schild hätte der Fuchs das rote Auto zuerst fahren lassen.', 206: 'Am Stoppschild hätte der Fuchs angehalten.' }, gut: [GENAU, 'Das rote Auto hat gewartet, obwohl es von rechts kam. Der Fuchs ist auf der Vorfahrtstraße.'] },
    r3: { stopp: 'Rätsel 3 von 4', film: [VERHUELLT, 'Alle halten sich genau an ihr Schild. Schau zu, wie der Fuchs fährt.'], frage: ['Welches Schild steht beim Fuchs?', 'Die anderen haben hier Vorfahrt. Es kam niemand, deshalb durfte der Fuchs ohne Halt weiterfahren.'],
      hilfe: { 206: 'Am Stoppschild muss der Fuchs immer anhalten. Hat er angehalten?', 306: 'Auf der Vorfahrtstraße hat der Fuchs Vorfahrt. Wer hat hier Vorfahrt?' }, gut: [GENAU, 'Der Fuchs ist langsam gefahren und hat nach links und rechts geschaut. Anhalten musste er nicht.'] },
    r4: { stopp: 'Rätsel 4 von 4', film: [VERHUELLT, 'Alle halten sich genau an ihr Schild. Dieses Rätsel hat zwei Lösungen.'], frage: ['Welche zwei Schilder passen?', 'Das blaue Auto hatte Vorfahrt. Der Fuchs musste warten. Tippe zwei Schilder an.'],
      hilfe: { 301: 'Mit diesem Schild hätte der Fuchs Vorfahrt. Er musste aber warten.', 306: 'Auf der Vorfahrtstraße hätte das blaue Auto gewartet.' }, eins: [GENAU, 'Dieses Schild passt. Welches passt auch?'], gut: [GENAU, 'Bei beiden Schildern haben die anderen Vorfahrt. Am Stoppschild muss der Fuchs auch dann anhalten, wenn niemand kommt.'] },
    hinten: { stopp: 'Von hinten', frage: ['Welches Schild sieht das rote Auto?', 'Du siehst es nur von hinten. Achte auf die Form.'], hilfe: { 301: 'Bei diesem Dreieck zeigt die Spitze nach oben. Wohin zeigt sie auf dem Bild?', 206: 'Das Stoppschild hat acht Ecken. Zähle die Ecken auf dem Bild.' },
      gut: [GENAU, 'Die Spitze zeigt nach unten. Das rote Auto muss Vorfahrt gewähren, das heißt: Es lässt den Fuchs zuerst fahren.'] },
    naechste: { stopp: 'Ein Stück weiter', film: ['An dieser Kreuzung hat der Fuchs Vorfahrt.', 'Das rote Auto wartet. Der Fuchs fährt weiter.'], frage: ['Wer fährt hier zuerst?', 'An dieser Einmündung steht kein Schild. Von rechts kommt ein blaues Auto.'],
      hilfen: ['Das Schild mit dem breiten Pfeil galt nur für die erste Kreuzung. Welche Regel gilt ohne Schild?'], gut: [GENAU, 'Das Schild galt nur für die erste Kreuzung. An der Einmündung gilt rechts vor links.'] },
    abknickend: { stopp: 'Vorfahrtstraße mit Kurve', frage: ['Was macht der Fuchs vor der Kurve?', 'Die dicke Linie zeigt, wohin die Vorfahrtstraße führt. Der Fuchs bleibt auf ihr.'],
      hilfen: ['Die anderen müssen wissen, wohin der Fuchs fährt. Das gilt auch auf der Vorfahrtstraße.', 'Folge der dicken Linie mit dem Finger. Wohin führt sie?'], gut: [GENAU, 'Der Fuchs hat Vorfahrt. Trotzdem zeigt er den anderen, dass er nach rechts fährt.'] },
    ende2: { frage: ['Geschafft', 'Du erkennst Schilder an der Form und weißt, wer Vorfahrt hat.'] }
  };
  const GRUPPEN = [['gefahr', 'Gefahr'], ['verbot', 'Verbot'], ['vorfahrt', 'Vorfahrt']];
  const DREIECK = 'Ein weißes Dreieck mit rotem Rand, die Spitze zeigt nach oben. ', RUND = 'Ein weißer Kreis mit rotem Rand. ';
  const KARTEN = [
    { z: '138-10', gruppe: 'gefahr', sicht: DREIECK + 'Darin ist ein Fahrrad.', gut: 'Das Schild warnt: Hier sind Fahrräder unterwegs.', hilfe: 'Achte auf die Form. Wohin zeigt die Spitze?' },
    { z: '254', gruppe: 'verbot', sicht: RUND + 'Darin ist ein Fahrrad.', gut: 'Das gleiche Bild, aber eine andere Form: Hier ist Radfahren verboten.', hilfe: 'Achte auf die Form. Das Schild ist rund und hat einen roten Rand.' },
    { z: '206', gruppe: 'vorfahrt', sicht: 'Ein rotes Schild mit acht Ecken. Darauf steht Stop.', gut: 'Acht Ecken hat nur das Stoppschild.', hilfe: 'Zähle die Ecken. Ist das Schild wirklich rund?' },
    { z: '102', gruppe: 'gefahr', sicht: DREIECK + 'Darin ist ein schwarzes Kreuz.', gut: 'Das Schild warnt vor einer Kreuzung. Dort gilt rechts vor links.', hilfe: 'Dieses Schild gibt niemandem Vorfahrt, es warnt nur. Wohin zeigt die Spitze?' },
    { z: '306', gruppe: 'vorfahrt', sicht: 'Ein gelbes Viereck mit weißem Rand. Es steht auf der Spitze.', gut: 'Das gelbe Viereck auf der Spitze zeigt die Vorfahrtstraße.', hilfe: 'Das Schild ist kein Dreieck und nicht rund. Es hat eine eigene Form.' },
    { z: '267', gruppe: 'verbot', sicht: 'Ein roter Kreis mit einem weißen Balken.', gut: 'Rund und rot: Hier darf kein Fahrzeug hineinfahren.', hilfe: 'Achte auf Form und Farbe. Das Schild ist rund und rot.' },
    { z: '123', gruppe: 'gefahr', sicht: DREIECK + 'Darin arbeitet ein Mensch mit einer Schaufel.', gut: 'Das Schild warnt vor einer Baustelle.', hilfe: 'Achte auf die Form. Wohin zeigt die Spitze?' },
    { z: '205', gruppe: 'vorfahrt', sicht: 'Ein weißes Dreieck mit rotem Rand, die Spitze zeigt nach unten. Es ist leer.', gut: 'Die Spitze zeigt nach unten. Die anderen haben Vorfahrt.', hilfe: 'Vergleiche mit der Baustelle: Wohin zeigt die Spitze hier?' },
    { z: '301', gruppe: 'vorfahrt', sicht: DREIECK + 'Darin ist ein breiter schwarzer Pfeil nach oben, ein dünner Strich kreuzt ihn.', gut: 'Das ist die Ausnahme. Das Dreieck sieht aus wie eine Warnung, aber der breite Pfeil gibt dir Vorfahrt.', hilfe: 'Vorsicht, eine Ausnahme! Der breite Pfeil bist du. Der dünne Strich ist die andere Straße.' }
  ];
  KARTEN[8].frage = TEXT.sortieren.besonders; TEXT.sortieren.hilfen = KARTEN.flatMap(k => [k.hilfe, k.gut]);
  const FORMEN = [
    { bild: ['136-10', '123'], name: 'Gefahr', text: 'Dreieck mit der Spitze nach oben. Pass gut auf!' },
    { bild: ['254', '267'], name: 'Verbot', text: 'Rund und rot. Hier ist etwas verboten.' },
    { bild: ['205', '206', '306'], name: 'Vorfahrt', text: 'Jedes Schild hat eine eigene Form. Es zeigt, wer Vorfahrt hat.' }];
  const VIER = [
    { bild: ['306'], name: 'Vorfahrtstraße', text: 'Du hast an jeder Kreuzung Vorfahrt, bis ein Schild etwas anderes zeigt.' },
    { bild: ['301'], name: 'Vorfahrt', text: 'Du hast Vorfahrt, aber nur an der nächsten Kreuzung.' },
    { bild: ['205'], name: 'Vorfahrt gewähren', text: 'Die anderen haben Vorfahrt. Halte an, wenn es nötig ist.' },
    { bild: ['206'], name: 'Stoppschild', text: 'Halte immer an. Die anderen haben Vorfahrt.' }];
  const neben = z => ({ s: [z], n: [z], w: ['306'], o: ['306'] }), vorn = z => ({ s: [z], n: [z], w: ['205'], o: ['205'] });
  const FAELLE = {
    r1: { arme: neben('206'), wahl: ['205', '206', '306'], gut: ['206'], film: haeltAn, sieht: 'Der Fuchs hält vor der Kreuzung an. Es kommt niemand. Dann fährt er weiter.' },
    r2: { arme: vorn('306'), wahl: ['205', '206', '306'], gut: ['306'], film: autoWartet, sieht: 'Von rechts kommt das rote Auto und wartet. Der Fuchs fährt ohne Halt über die Kreuzung.' },
    r3: { arme: neben('205'), wahl: ['205', '206', '306'], gut: ['205'], film: rolltDurch, sieht: 'Der Fuchs fährt langsam, schaut nach links und rechts und fährt ohne Halt weiter. Es kommt niemand.' },
    r4: { arme: neben('205'), wahl: ['301', '205', '306', '206'], gut: ['205', '206'], film: fuchsWartet, sieht: 'Von links kommt das blaue Auto und fährt durch. Der Fuchs hält an und wartet. Dann fährt er weiter.' }
  };
  const VERBOTE = { v254: { z: '254', darf: false }, v260: { z: '260', darf: true }, v250: { z: '250', darf: false } };

  // ---------- Kamera: x, y, z Ziel, az Richtung (0 = von Süden, also hinter dem Fuchs), el Höhe in Grad, halb = halbe Bildhöhe in Metern
  const hoch = () => innerWidth < innerHeight;
  const K = {
    station: { x: 5.6, y: 1.1, z: 5.2, az: -10, el: 13, halb: 3.5, fov: 34, breit: 1.35 },
    kreuz: () => ({ x: 1.4, y: 0.4, z: hoch() ? 3.4 : 2.4, az: -14, el: 32, halb: hoch() ? 8.4 : 6.6, fov: 34, breit: hoch() ? 0.86 : 1.2 })
  };
  const folgt = (z, mehr) => ({ x: 2.6, y: 1.25, z: z - 3.4, az: -7, el: 13, halb: 3, fov: 38, breit: hoch() ? 0.95 : 1.3, ...mehr });
  const s = new RadlSchilderSzene($('buehne')), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, bewege, flug, sagen, weich, misch, klemm, strecke, auflage, antworten } = U, RUHE = RadlStationsSzene.RUHE;
  const ALLE = ['102', '123', '136-10', '138-10', '205', '206', '250', '254', '260', '267', '274-30', '301', '306', '1002-10', '1002-11', '1002-20', '1002-21'];
  const laden = () => Promise.all([RadlSchilderwelt.laden(ALLE), RadlSchildbild.laden(ALLE)]).then(() => true, () => false); let da = laden(), geladen = false; da.then(gut => { geladen = gut; if (gut && !RadlStation.uebt) { standbild(); U.zeichnen(); } });
  let dran = 0; const buehne = $('buehne'), ANFANG = buehne.getAttribute('aria-label'), beschreiben = text => buehne.setAttribute('aria-label', text);
  async function schilderDa() { const ich = dran; if (!await da) await (da = laden()); return ich === dran; } // ohne Schilder geht hier nichts, darum notfalls noch einmal laden
  function blende(tun, sek = 0.6) { U.zeichnen(); const c = document.createElement('canvas'), d = s.r.domElement; c.width = d.width; c.height = d.height; c.className = 'blende'; c.getContext('2d').drawImage(d, 0, 0); buehne.append(c); tun(); U.zeichnen(); return lauf(sek, t => { c.style.opacity = 1 - weich(t); }).then(() => c.remove()); }
  const nachruecken = k => { flug(k, 0.4); }; // Mit den Antworten wird die Leiste höher, das Bild rückt nach
  async function bilderfolge(...liste) { for (const [sek, tun] of liste) { await lauf(0.01, tun); await lauf(sek); } } // „Bewegung reduzieren“: Standbilder statt Fahrt
  const sicht = k => { U.sicht = { k, ...RadlStation.rand() }; };

  // Fuchs auf seiner Spur, von Süden nach Norden. z = Ort, fährt mit gleichmäßig wechselnder Geschwindigkeit
  const fuchs = (z, mehr) => s.setze('fuchs', 's', -z, mehr);
  async function schauen() { await bewege(0.35, { blick: -55 }); await lauf(0.15); await bewege(0.55, { blick: 55 }); await lauf(0.15); await bewege(0.3, { blick: 0 }); }

  // ---------- Animation 1: drei Schilder am Straßenrand. Zuerst sieht man nur die Form, dann das Bild und dann, was es bedeutet
  const FILM1 = [['136-10', 50, 'Achtung, Gefahr'], ['274-30', 35, 'Verbot'], ['306', 7.6, 'Vorfahrt']];
  function wort(text, x, y, z) { const e = document.createElement('b'); e.className = 'wortschild'; e.textContent = text; e.style.opacity = 0; auflage.append(e); return { e, stelle() { const p = s.aufSchirm(x, y, z), b = e.offsetWidth / 2 + 12; U.stelle(e, { x: Math.max(b, Math.min(innerWidth - b, p.x)), y: Math.max(56, p.y) }); } }; }
  async function film1() {
    if (!await schilderDa()) return; const start = 61; let worte = [];
    await blende(() => { tafelWeg(); s.wegraeumen(); s.platz('kreuzung'); s.stelle({ ...RUHE, fuss: 0 }); fuchs(start); s.beschildern({ n: ['306'], w: ['205'], o: ['205'] }); sicht(folgt(start)); worte = FILM1.map(([n, z, text]) => ({ zeigen: s.umriss(n, 4.3, z), z, w: wort(text, 4.3, 3.35, z) })); });
    s.nach = () => { for (const { w } of worte) if (w.e.isConnected && w.e.style.opacity !== '0') w.stelle(); };
    const ziel = 13.5; await lauf(11.5, t => {
      const z = misch(start, ziel, strecke(t, 0.06, 0.18)); fuchs(z); sicht(folgt(z, { halb: misch(3, 3.5, weich(t * 1.4 - 0.4)) }));
      for (const w of worte) { const weit = z - w.z; w.zeigen(weich((13.5 - weit) / 3)); w.w.e.style.opacity = weich((11 - weit) / 2) * weich((weit - 2.4) / 1.4 + (w.z < 10 ? 2 : 0)); }
    });
    if (U.ruhig) await lauf(2.5); await lauf(1.1); for (const { w } of worte) w.e.remove(); s.nach = null;
  }

  // ---------- Ruhige Übersicht
  const tafel = $('tafel'), tafelWeg = () => { tafel.hidden = true; };
  function uebersicht(name, karten) {
    U.beginn(name, {}); const ul = tafel.firstElementChild; ul.style.setProperty('--n', karten.length); tafel.classList.toggle('vier', karten.length > 3);
    ul.replaceChildren(...karten.map(k => { const li = document.createElement('li'), b = document.createElement('b'), p = document.createElement('p'), c = RadlSchildbild.karte(k.bild, { b: 560, h: 380 }); c.setAttribute('aria-hidden', 'true'); b.textContent = k.name; p.textContent = k.text; li.append(c, b, p); return li; })); tafel.hidden = false; U.messen(); return U.geschafft(name);
  }
  const formen = async n => { if (await schilderDa()) await uebersicht(n, FORMEN); }, vier = async n => { if (await schilderDa()) await uebersicht(n, VIER); };

  // ---------- Schilder sortieren
  let schonSortiert = false; // beim ersten Mal vom Bekannten zum Neuen, die Ausnahme zum Schluss. Bei „Noch einmal“ gemischt
  const mischen = () => { const f = KARTEN.map((_, i) => i); if (!schonSortiert) { schonSortiert = true; return f; } for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; } for (const [erst, dann] of [[6, 7], [0, 1]]) { const a = f.indexOf(erst), b = f.indexOf(dann); if (b < a) { f[b] = erst; f[a] = dann; } } return f; }; // Zeichen 205 vergleicht mit der Baustelle, 254 mit dem Fahrrad im Dreieck. Diese beiden müssen vorher kommen
  async function sortieren(name) {
    if (!await schilderDa()) return; U.beginn(name, {}); s.platz('kreuzung'); U.zeichnen();
    await RadlZuordnen.spielen({ ort: $('zuordnen'), felder: GRUPPEN, karten: U.ziehen(name, mischen).map(i => { const k = KARTEN[i]; return { bild: RadlSchildbild.karte([k.z], { b: 480, h: 358, hoch: 0.86 }), wert: k.gruppe, sicht: k.sicht, frage: k.frage, hilfe: k.hilfe, gut: k.gut }; }),
      zeigen: k => sagen(k.frage || TEXT.sortieren.frage), falsch: k => U.hinweis(k.hilfe), richtig: async (k, x, y) => { RadlUebung.haken(x, y, document.body); sagen([GENAU, k.gut], true); await U.weiter(); } });
    await U.geschafft(name, true);
  }

  // ---------- Gefahr: Der Fuchs wird langsamer, dann rollt ein Ball auf die Straße
  async function kinder(name) {
    if (!await schilderDa()) return; const T = TEXT[name], von = 46, steht = 34, k = z => folgt(z, { x: 2, z: z - 3.6, el: 15, halb: 3, y: 1.1 }); beschreiben('Blick von hinten auf den Fuchs. Rechts am Straßenrand steht ein Dreieck mit rotem Rand, darin sind zwei Kinder');
    await blende(() => { U.beginn(name, { fuss: 0 }); s.platz('kreuzung'); s.tafel(['136-10'], 4.2, 41, 0); fuchs(von + 8, { fuss: 0 }); sicht(k(von + 8)); });
    await lauf(2, t => { const z = von + 8 * (1 - t * (1.3 - 0.3 * t)); fuchs(z); sicht(k(z)); });
    await new Promise(gut => { U.knoepfe([['Er fährt schnell vorbei', 'schnell'], ['Er fährt langsamer', 'gut'], ['Er klingelt nur', 'klingel']], (w, b) => { if (w !== 'gut') { U.blass(b); U.hinweis(T.hilfen[0]); return; } U.richtig(b); sagen(T.gut, true); gut(); }); nachruecken(k(von)); });
    const ball = s.ball(4.6, 29); ball.visible = false; const kind = s.kind(6.6, 28.6, 180); await lauf(3.2, t => { const z = misch(von, steht + 3, t * (1.25 - 0.25 * t)); fuchs(z); sicht(k(z)); }); if (U.ruhig) await lauf(2.5); ball.visible = true; sagen(T.ball);
    lauf(3.2, t => { const w = 1 - (1 - t) ** 2, x = misch(4.6, -1.6, w); ball.position.set(x, (Math.abs(x) < 3.25 ? 0.17 : 0.27) + Math.abs(Math.sin(t * 9)) * 0.22 * (1 - t), 29 - 0.6 * w); ball.rotation.z = w * 26; });
    await lauf(1.5, t => { const z = misch(steht + 3, steht, 1 - (1 - t) ** 2); fuchs(z, { fuss: weich((t - 0.6) * 3) }); sicht(k(z)); }); await lauf(1.6, t => { kind.g.position.x = misch(6.6, 4.1, weich(t)); kind.gehen(t < 1 ? t * 13 : 0, 0.42 * (1 - t)); s.schatten(); }); beschreiben('Der Fuchs steht. Vor ihm ist ein Ball auf die Straße gerollt, rechts am Rand steht ein Kind');
    await U.geschafft(name);
  }

  // ---------- Verbote: Gilt das Schild für ein Fahrrad?
  async function verbot(name) {
    if (!await schilderDa()) return; const T = TEXT[name], V = VERBOTE[name], schildZ = 27.4, steht = 30.5, k = z => folgt(z, { x: 3.4, z: z - 2.6, y: 1.55, el: 9, halb: 2.3 }); beschreiben(`Blick von hinten auf den Fuchs. Rechts neben ihm steht ein rundes Schild mit rotem Rand. ${{ 254: 'Darin ist ein Fahrrad', 260: 'Darin sind ein Motorrad und ein Auto', 250: 'Es ist leer' }[V.z]}`);
    await blende(() => { U.beginn(name, { fuss: 0 }); s.platz('kreuzung'); s.tafel([V.z], 4, schildZ, 0); fuchs(steht + 7); sicht(k(steht + 7)); });
    await lauf(2.2, t => { const z = steht + 7 * (1 - t) ** 2; fuchs(z, { fuss: weich((t - 0.7) * 4) }); sicht(k(z)); });
    await new Promise(gut => { U.knoepfe([['Ja', 'ja'], ['Nein', 'nein']], (w, b) => { if ((w === 'ja') !== V.darf) { U.blass(b); U.hinweis(T.hilfen[0]); return; } U.richtig(b); sagen(T.gut, true); gut(); }); nachruecken(k(steht)); }); beschreiben(V.darf ? 'Der Fuchs fährt an dem Schild vorbei weiter' : 'Der Fuchs steigt ab und schiebt sein Fahrrad auf dem Gehweg weiter');
    if (V.darf) await lauf(4, t => { const z = misch(steht, 8, t * t * (2 - t)); fuchs(z, { fuss: 1 - weich(t * 6) }); sicht(k(misch(steht, 14, weich(t)))); });
    else { // absteigen, auf den Gehweg und dort schieben. Der Fuchs geht links neben seinem Rad
      const w = Weg([[F, steht], [F + 0.15, steht - 0.8], [5.1, steht - 3.2], [5.1, 14]], 1.4); await lauf(1.5, t => s.stelle({ ab: t })); s.stelle({ ab: 1, fuss: 0 });
      await lauf(w.lang / 1.9, t => { const m = w.lang * strecke(t, 0.1, 0.06), p = w.bei(m), g = Math.min(1, t * 9, (1 - t) * 9), a = { ab: 1, weit: m, gang: g, y: 0.1 * weich((p.x - 3.1) / 0.5) }; s.stelle({ ...p, ...a }); sicht(k(misch(steht, 18, weich(t)))); });
    }
    await U.geschafft(name);
  }

  // ---------- Teil 2: Kreuzung mit Schildern. Der Fuchs kommt von unten
  const START = 21; 
  const blinkt = m => s.blinken(s.autos.vorn.g, m, [-99, 13], null, 0); // das blaue Auto blinkt links, m = Weg ab seinem Halt
  function aufstellen(arme, wie, autos = []) { blinkt(-999); s.platz('kreuzung'); s.beschildern(arme, wie); fuchs(START, { fuss: 0, blick: 0 }); for (const [w, arm, vor] of autos) s.setze(w, arm, vor); }
  const rolle = (von, nach, sek, an, ab, mehr) => lauf(sek, t => fuchs(misch(von, nach, klemm(strecke(t, an, ab))), mehr && mehr(t))); // Fuchs von z nach z
  async function haeltAn() {
    if (U.ruhig) return bilderfolge([2.5, () => fuchs(HALT.fuchs, { fuss: 1, blick: -55 })], [1.5, () => fuchs(HALT.fuchs, { blick: 55 })], [1.5, () => fuchs(0, { fuss: 0, blick: 0 })]);
    await rolle(START, HALT.fuchs, 3.2, 0.01, 0.55, t => ({ fuss: weich((t - 0.85) * 7) })); await lauf(0.7); await schauen(); await lauf(0.3); await rolle(HALT.fuchs, -16, 4, 0.5, 0.01, t => ({ fuss: 1 - weich(t * 6) })); }
  async function rolltDurch() { // wird langsam, schaut nach beiden Seiten und fährt weiter, der Fuß bleibt oben
    if (U.ruhig) return bilderfolge([1.8, () => fuchs(9.5, { blick: -55 })], [1.8, () => fuchs(7, { blick: 55 })], [1.8, () => fuchs(0, { blick: 0 })]);
    lauf(3.9, t => { const b = t < 0.42 ? 0 : t < 0.6 ? -55 * weich((t - 0.42) / 0.1) : misch(-55, 55, weich((t - 0.6) / 0.14)) * (1 - weich((t - 0.86) / 0.12)); s.stelle({ blick: b }); });
    await lauf(3.9, t => fuchs(START + (5.2 - START) * (0.78 * (1 - (1 - t) ** 2.4) + 0.22 * t))); await rolle(5.2, -16, 3.4, 0.6, 0.01, () => ({ blick: 0 }));
  }
  async function autoWartet() { // Das rote Auto von rechts bremst und bleibt stehen
    if (U.ruhig) { await bilderfolge([1.8, () => { fuchs(12, { blick: 45 }); s.setze('rot', 'o'); }], [2.2, () => fuchs(0, { blick: 0 })], [1.8, () => { fuchs(-16); s.setze('rot', 'o', 0); }]); return s.fort('rot'); }
    const auto = lauf(3.4, t => s.setze('rot', 'o', -HALT.rot - 15 * (1 - klemm(strecke(t, 0.01, 0.6))))); await lauf(5.2, t => fuchs(misch(START, -16, t), { blick: -45 * weich((t - 0.06) * 12) * (1 - weich((t - 0.18) * 12)) + 45 * weich((t - 0.2) * 12) * (1 - weich((t - 0.36) * 9)) })); await auto; await lauf(0.3); await lauf(3, t => s.setze('rot', 'o', -HALT.rot + 30 * klemm(strecke(t, 0.6, 0.01)))); s.fort('rot');
  }
  async function fuchsWartet() { // Das blaue Auto hat Vorfahrt und fährt durch, der Fuchs hält an
    if (U.ruhig) { await bilderfolge([2, () => { fuchs(HALT.fuchs, { fuss: 1, blick: -50 }); s.setze('blau', 'w', -13); }], [2, () => s.setze('blau', 'w', 1)], [1.8, () => { s.fort('blau'); fuchs(0, { fuss: 0, blick: 0 }); }]); return; }
    const auto = lauf(5.6, t => s.setze('blau', 'w', misch(-46, 34, t))).then(() => s.fort('blau')); lauf(3.4, t => s.stelle({ blick: -50 * weich((t - 0.4) * 5) })); await rolle(START, HALT.fuchs, 3.2, 0.01, 0.55, t => ({ fuss: weich((t - 0.85) * 7) })); await auto; await schauen(); await rolle(HALT.fuchs, -16, 4, 0.5, 0.01, t => ({ fuss: 1 - weich(t * 6) }));
  }
  // Vorspann: Der Fuchs fährt auf der Vorfahrtstraße, das rote Auto wartet
  async function film2() {
    if (!await schilderDa()) return; await blende(() => { s.wegraeumen(); tafelWeg(); s.stelle({ ...RUHE, fuss: 0 }); aufstellen(vorn('306'), '', [['rot', 'o', -HALT.rot - 15]]); fuchs(27); sicht(folgt(27, { halb: 3.3 })); });
    flug(K.kreuz, 3.6); if (U.ruhig) return bilderfolge([2.5, () => { fuchs(0); s.setze('rot', 'o'); }]); lauf(4, t => s.setze('rot', 'o', -HALT.rot - 15 * (1 - klemm(strecke(t, 0.01, 0.6))))); await lauf(6.2, t => fuchs(misch(27, -14, t))); await lauf(0.5);
  }

  const NOCHMAL = (() => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 472; c.height = 352; x.strokeStyle = x.fillStyle = '#1f5b69'; x.lineWidth = 26; x.lineCap = 'round'; x.beginPath(); x.arc(236, 176, 92, -0.6, 4.3); x.stroke(); x.beginPath(); x.moveTo(330, 60); x.lineTo(330, 150); x.lineTo(248, 128); x.closePath(); x.fill(); return c; })();
  const bilder = wahl => wahl.map(z => [NAME[z], z, RadlSchildbild.karte([z], { hoch: 0.84 })]);
  const LAGE = 'Kreuzung von schräg oben. Alle Schilder sind mit einem Sack verhüllt.';
  async function raetsel(name) {
    if (!await schilderDa()) return; const T = TEXT[name], f = FAELLE[name], ich = dran; const autos = name === 'r2' ? [['rot', 'o', -HALT.rot - 15]] : name === 'r4' ? [['blau', 'w', -46]] : [];
    const spielen = async () => { await blende(() => { s.wegraeumen(); s.stelle({ ...RUHE, fuss: 0 }); aufstellen(f.arme, 'huelle', autos); sicht(K.kreuz()); }, 0.4); await lauf(0.3); await f.film(); await lauf(0.3); };
    U.beginn(name, { fuss: 0 }); aufstellen(f.arme, 'huelle', autos); sicht(K.kreuz()); beschreiben(LAGE + ' Der Fuchs kommt von unten'); sagen(T.film); await flug(K.kreuz, 0.01); await lauf(1.6); await f.film(); await lauf(0.3); fuchsZurueck(f, autos);
    sagen(T.frage); U.ansagen(f.sieht); beschreiben(`${LAGE} ${f.sieht}`); const noch = new Set(f.gut); let zu = false;
    await new Promise(gut => {
      U.bilder([...bilder(f.wahl), ['Noch einmal ansehen', 'film', NOCHMAL]], async (w, k) => {
        if (zu) return; if (w === 'film') { zu = true; for (const b of antworten.children) b.disabled = true; sagen(T.film); await spielen(); if (ich !== dran) return; fuchsZurueck(f, autos); for (const b of antworten.children) b.disabled = false; if (document.activeElement === document.body) k.focus({ preventScroll: true }); zu = false; nachruecken(K.kreuz); U.ansagen(''); U.ansagen(f.sieht); sagen(noch.size === f.gut.length ? T.frage : T.eins); return; }
        if (!noch.has(w)) { if (!f.gut.includes(w)) { U.blass(k); U.hinweis(T.hilfe[w]); } return; }
        noch.delete(w); if (noch.size) { k.classList.add('richtig'); RadlTon.richtig(); sagen(T.eins, true); return; } U.richtig(k); for (const b of antworten.children) if (f.gut.includes(b.dataset.wert)) { b.classList.remove('blass'); b.classList.add('richtig'); } sagen(T.gut, true); gut();
      }); antworten.lastChild.classList.add('nochmal'); nachruecken(K.kreuz);
    });
    s.enthuellen(); beschreiben(`Die Schilder sind jetzt zu sehen. Neben dem Fuchs steht: ${NAME[f.arme.s[0]].replace(/\u00ad/g, '')}`); await flug(() => ({ x: 3.4, y: 1.7, z: 7.4, az: -9, el: 12, halb: hoch() ? 3.6 : 2.7, fov: 34, breit: 1.1 }), 1.5, { el: 24 }); await U.geschafft(name);
  }
  const fuchsZurueck = (f, autos) => { fuchs(HALT.fuchs + 1.6, { fuss: 1, blick: 0 }); for (const [w, arm] of autos) s.fort(w, arm); U.zeichnen(); }; // zur Frage steht der Fuchs wieder neben seinem Schild

  // ---------- Von hinten: Die Form verrät das Schild der anderen Straße
  async function hinten(name) {
    if (!await schilderDa()) return; const T = TEXT[name], von = { x: 7.2, y: 1.75, z: -3.9, az: -78, el: 7, halb: hoch() ? 3 : 2.5, fov: 34, breit: 1.25 }, vornK = { x: 6.2, y: 1.8, z: -3.6, az: 62, el: 10, halb: hoch() ? 3 : 2.5, fov: 34, breit: 1.25 }; beschreiben('Ein Schild von hinten, es ist grau. Es hat drei Ecken, die Spitze zeigt nach unten. Dahinter steht das rote Auto');
    const auf = () => { U.beginn(name, { fuss: 1 }); aufstellen(vorn('306'), '', [['rot', 'o', -HALT.rot - 0.6]]); fuchs(HALT.fuchs); sicht({ ...K.kreuz(), x: 2.4 }); }; await blende(auf);
    const wahl = new Promise(gut => U.bilder(bilder(['301', '205', '206']), (w, k) => { if (w !== '205') { U.blass(k); U.hinweis(T.hilfe[w]); return; } U.richtig(k); sagen(T.gut, true); gut(); })); await flug(von, 1.8); await wahl;
    await flug(vornK, 2.4, { x: 9.4, az: 0, el: 34, halb: 6 }); beschreiben('Dasselbe Schild von vorn: ein weißes Dreieck mit rotem Rand, die Spitze zeigt nach unten'); await lauf(1); await flug(K.kreuz, 1.6); await schauen(); await rolle(HALT.fuchs, -16, 3.6, 0.5, 0.01, t => ({ fuss: 1 - weich(t * 6) })); await lauf(2.6, t => s.setze('rot', 'o', -HALT.rot - 0.6 + 32 * klemm(strecke(t, 0.6, 0.01)))); s.fort('rot'); await U.geschafft(name);
  }

  // ---------- Zeichen 301 gilt nur an der nächsten Kreuzung
  async function naechste(name) {
    if (!await schilderDa()) return; const T = TEXT[name]; beschreiben('Kreuzung von schräg oben. Neben dem Fuchs steht das Schild mit dem breiten Pfeil');
    await blende(() => { U.beginn(name, { fuss: 0 }); aufstellen(vorn('301'), '', [['rot', 'o', -HALT.rot]]); sicht(folgt(START, { halb: 3 })); sagen(T.film); }); flug(K.kreuz, 3.2); if (U.ruhig) await bilderfolge([2.5, () => fuchs(9)], [2, () => fuchs(0)]); else await lauf(6, t => fuchs(misch(START, -19, t), { blick: -45 * weich((t - 0.06) * 12) * (1 - weich((t - 0.17) * 12)) + 45 * weich((t - 0.19) * 12) * (1 - weich((t - 0.31) * 10)) }));
    await blende(() => { s.wegraeumen(); s.stelle({ ...RUHE, fuss: 0 }); s.platz('einmuendung', 'w'); fuchs(START, { blick: 0 }); s.setze('blau', 'o', -HALT.blau - 13); blinkt(-13); sicht(K.kreuz()); }, 0.8); beschreiben('Einmündung ohne Schilder. Von rechts kommt das blaue Auto und blinkt links');
    lauf(3, t => { const m = -13 * (1 - klemm(strecke(t, 0.01, 0.55))); s.setze('blau', 'o', -HALT.blau + m); blinkt(m); }); await rolle(START, HALT.fuchs, 3, 0.01, 0.55, t => ({ fuss: weich((t - 0.85) * 7) })); sagen(T.frage);
    await new Promise(gut => { U.knoepfe([['Der Fuchs', 'fuchs'], ['Das blaue Auto', 'auto']], (w, k) => { if (w !== 'auto') { U.blass(k); U.hinweis(T.hilfen[0]); return; } U.richtig(k); sagen(T.gut, true); gut(); }); nachruecken(K.kreuz); });
    const w = s.weg('blau', 'o', 'links'); await lauf(3.4, t => s.aufWeg('blau', w, w.lang * klemm(strecke(t, 0.5, 0.01)), 'links')); s.fort('blau'); await schauen(); await rolle(HALT.fuchs, -16, 3.8, 0.5, 0.01, t => ({ fuss: 1 - weich(t * 6) })); await U.geschafft(name);
  }

  // ---------- Abknickende Vorfahrtstraße: Der Fuchs folgt ihr nach rechts und gibt ein Handzeichen
  const KURVE = { s: ['306', '1002-20'], o: ['306', '1002-10'], w: ['205', '1002-21'], n: ['205', '1002-11'] };
  async function abknickend(name) {
    if (!await schilderDa()) return; const T = TEXT[name], halt = 12, nah = () => ({ x: 3.5, y: 1.6, z: 9.4, az: -8, el: 12, halb: hoch() ? 3.8 : 3, fov: 34, breit: 1.2 }); beschreiben('Neben dem Fuchs steht das gelbe Schild der Vorfahrtstraße. Darunter hängt ein kleines Schild, seine dicke Linie führt von unten nach rechts');
    await blende(() => { U.beginn(name, { fuss: 0 }); aufstellen(KURVE, '', [['blau', 'w', -HALT.blau]]); sicht(folgt(START, { halb: 3 })); }); flug(nah, 2.6); await rolle(START, halt, 2.8, 0.01, 0.5);
    await new Promise(gut => { U.knoepfe([['Handzeichen links', 'links'], ['Handzeichen rechts', 'rechts'], ['Kein Handzeichen', 'kein']], (w, k) => { if (w !== 'rechts') { U.blass(k); U.hinweis(T.hilfen[w === 'links' ? 1 : 0]); return; } U.richtig(k); sagen(T.gut, true); gut(); }); nachruecken(nah); });
    const band = s.gelb('s', 'o'), w = Weg([[F, halt], [F, 6.2], [F + 0.9, F + 1.6], [6.6, F], [26, F]], 1.7); flug(() => ({ ...K.kreuz(), x: 3, el: 40 }), 1.8); await lauf(1.2, t => band(0.85 * weich(t))); await schauen(); await bewege(0.5, { rechts: 1 });
    await lauf(6.4, t => { const m = w.lang * t * t * (1.6 - 0.6 * t), p = w.bei(m); s.stelle({ ...p, weg: m, rechts: 1 - weich((m - 2.7) / 1.1), neig: p.dreh < 88 && p.dreh > 2 ? 5 : 0 }); }); s.stelle({ neig: 0 }); await lauf(3, t => s.setze('blau', 'w', -HALT.blau + 28 * klemm(strecke(t, 0.6, 0.01)))); s.fort('blau'); await U.geschafft(name);
  }

  // ---------- Schluss
  async function fahrt() { // noch einmal an der Vorfahrtstraße
    if (!await schilderDa()) return; aufstellen(vorn('306'), '', [['rot', 'o', -HALT.rot - 12]]); fuchs(27, { fuss: 0 }); sicht(folgt(27, { halb: 3.3 })); flug(K.kreuz, 3.6); lauf(4, t => s.setze('rot', 'o', -HALT.rot - 12 * (1 - klemm(strecke(t, 0.01, 0.6))))); await lauf(6.6, t => fuchs(misch(27, -20, t))); await lauf(3, t => s.setze('rot', 'o', -HALT.rot + 34 * klemm(strecke(t, 0.6, 0.01)))); s.fort('rot');
  }
  async function strasse() { if (!await schilderDa()) return; beschreiben('Der Fuchs fährt auf einer Straße. Rechts steht ein Dreieck mit rotem Rand, darin sind zwei Kinder'); s.platz('kreuzung'); s.tafel(['136-10'], 4.3, 40, 0); fuchs(52, { fuss: 0 }); sicht(folgt(52)); await lauf(7, t => { const z = misch(52, 30, strecke(t, 0.3, 0.4)); fuchs(z); sicht(folgt(Math.max(z, 41))); }); }
  function standbild() { tafelWeg(); for (const e of document.querySelectorAll('.blende,.wortschild')) e.remove(); s.wegraeumen(); s.platz('kreuzung'); s.stelle({ ...RUHE, fuss: 0, neig: 0 }); fuchs(HALT.fuchs + 0.5, { fuss: 1 }); s.setze('rot', 'o', -9.4); if (geladen) s.beschildern(vorn('306')); beschreiben(ANFANG); for (const i of [0, 1]) $('teil' + (i + 1)).classList.toggle('fertig', U.fertig(i)); }

  const sauber = tun => async n => { for (const e of document.querySelectorAll('.blende')) e.remove(); RadlZuordnen.weg(); tafelWeg(); dran++; beschreiben(ANFANG); await tun(n); }, alle = o => Object.fromEntries(Object.entries(o).map(([n, tun]) => [n, sauber(tun)]));
  if (window.radlFilm) window.radlSchilder = { schritt: U.schritt, zeichnen: U.zeichnen, U, s, TEXT, FAELLE, KARTEN, GRUPPEN, VERBOTE, FORMEN, VIER, KURVE, NAME, da: () => geladen, get sicht() { return U.sicht; }, get anzahl() { return U.anzahl; } }; // für die Prüfung
  U.starten({ standbild, teile: [
    { knopf: 'teil1', vorspann: film1, schritte: alle({ formen, sortieren, kinder, v254: verbot, v260: verbot, v250: verbot, ende1: n => U.ende(n, strasse, [['Weiter zu Teil 2', () => $('teil2').click()]]) }) },
    { knopf: 'teil2', vorspann: film2, schritte: alle({ vier, r1: raetsel, r2: raetsel, r3: raetsel, r4: raetsel, hinten, naechste, abknickend, ende2: n => U.ende(n, fahrt) }) }
  ] });
})();
