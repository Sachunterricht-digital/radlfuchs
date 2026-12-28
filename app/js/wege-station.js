/* Station 6 Straßenschilder 2, die blauen Schilder. Hier stehen Texte und Ablauf. Motor ist gefuehrt.js, Rahmen station.js, Straße und Wege wege-szene.js.
   Kern: Das Schild sagt, wo der Fuchs mit dem Rad fahren muss, wo er fahren darf und wo er absteigt.
   Teil 1 Blaue Schilder: Fahrt vom Radweg über den gemeinsamen Weg in die Fußgängerzone (film1), drei Gruppen als ruhiges Modell, sieben Schilder sortieren, dann umgekehrt: Welches Schild passt zu diesem Weg?
   Teil 2 Wo fahre ich?: sechs Fahrten (FAELLE). Schild ansehen, Weg antippen oder absteigen, der Fuchs macht es vor. Die letzte hat zwei Lösungen
   Teil 3 Spielstraße: Übersicht, Tempo, spielendes Kind, Herausfahren (dort gilt nicht rechts vor links, sondern § 10 StVO)
   KARTEN  Schilder zum Sortieren. gruppe: 'muss', 'darf' oder 'ab'
   FAELLE  art = Weg neben der Straße (wege-szene.js), schild, felder = { Name: [x, Breite, Aufschrift] }, gut = richtige Antworten. 'ab' ist immer der Knopf „Absteigen und schieben“
   Fachlich: StVO Anlage 2 (237, 239, 240, 241, 242.1, 244.1, 254, Zusatzzeichen Radverkehr frei: Schrittgeschwindigkeit), Anlage 3 (325.1, 325.2: Schrittgeschwindigkeit, Fußgänger weder gefährden noch behindern), § 10 beim Herausfahren.
   Der Gehweg ohne Zusatzschild ist nie selbst das Thema: Bis zum zehnten Geburtstag dürfen Kinder dort fahren, das gilt in der 4. Klasse nur noch für einen Teil. Neben der Fahrradstraße liegt einer, dort geht es um das Schild */
(function () {
  'use strict';
  const { MITTE, HOCH } = RadlWegeSzene, { Weg } = RadlLinks, { R } = RadlVorfahrt.MASSE, $ = id => document.getElementById(id);

  // ---------- Texte
  const GENAU = 'Genau.', WO = ['Wo fährt der Fuchs hier?', 'Schau auf das Schild. Tippe auf den Weg oder auf den Knopf.'], FREI = '1022-10';
  const TEXT = {
    formen: { stopp: 'Blaue Schilder', frage: ['Hier lernst du drei Gruppen kennen.', 'Schau dir die Schilder an. Danach sortierst du selbst.'] },
    sortieren: { stopp: 'Schilder sortieren', frage: ['Was gilt hier für dich mit dem Fahrrad?', 'Ziehe das Schild auf ein Feld oder tippe auf das Feld.'] },
    passt1: { stopp: 'Welches Schild? 1 von 2', frage: ['Welches Schild gehört zu diesem Weg?', 'Schau, wo der Fuchs fährt und wo die anderen gehen.'], hilfe: { 237: 'Bei diesem Schild ist der Weg nur für Fahrräder. Wer ist hier noch unterwegs?', 240: 'Bei diesem Schild benutzen alle denselben Weg. Achte auf die weiße Linie am Boden.' }, gut: [GENAU, 'Der Strich auf dem Schild steht senkrecht. Er trennt den Weg: links die Räder, rechts die Fußgänger.'] },
    passt2: { stopp: 'Welches Schild? 2 von 2', frage: ['Welches Schild gehört zu diesem Weg?', 'Schau, wo der Fuchs fährt und wo die anderen gehen.'], hilfe: { 237: 'Bei diesem Schild ist der Weg nur für Fahrräder. Wer ist hier noch unterwegs?', '241-30': 'Bei diesem Schild ist der Weg in zwei Seiten geteilt. Siehst du hier eine Linie am Boden?' }, gut: [GENAU, 'Das ist ein gemeinsamer Weg. Der Strich auf dem Schild liegt waagerecht, der Weg ist nicht geteilt.'] },
    ende1: { frage: ['Teil 1 geschafft', 'Du kennst die blauen Schilder für Fahrräder.'] },
    w1: { stopp: 'Fahrt 1 von 6', frage: WO, hilfe: { strasse: 'Dann fährt der Fuchs am blauen Schild vorbei. Für wen ist der rote Weg?', ab: 'Radfahren ist hier nicht verboten. Schau, was das Schild zeigt.' }, gut: [GENAU, 'Das ist ein Radweg. Bei diesem Schild muss der Fuchs auf dem Radweg fahren.'] },
    w2: { stopp: 'Fahrt 2 von 6', frage: WO, hilfe: { strasse: 'Dann fährt der Fuchs am blauen Schild vorbei. Für wen ist der Weg daneben?', rechts: 'Dort gehen die Fußgänger. Auf welcher Seite des Schildes ist das Fahrrad?', ab: 'Radfahren ist hier nicht verboten. Schau, was das Schild zeigt.' }, gut: [GENAU, 'Auf dem Schild ist das Fahrrad links. Deshalb fährt der Fuchs auf der linken Seite.'] },
    w3: { stopp: 'Fahrt 3 von 6', frage: WO, hilfe: { strasse: 'Dann fährt der Fuchs am blauen Schild vorbei. Wer ist auf dem Schild zu sehen?', ab: 'Radfahren ist hier nicht verboten. Schau, wer auf dem Schild zu sehen ist.' }, gut: [GENAU, 'Diesen Weg benutzen alle zusammen. Der Fuchs fährt langsam und mit Abstand vorbei.'] },
    w4: { stopp: 'Fahrt 4 von 6', frage: WO, hilfe: { zone: 'Suche das Fahrrad auf dem Schild. Findest du eines?' }, gut: [GENAU, 'In der Fußgängerzone ist Radfahren verboten. Der Fuchs steigt ab und schiebt.'] },
    w5: { stopp: 'Fahrt 5 von 6', frage: [WO[0], 'Der Fuchs ist schon zehn Jahre alt. Tippe auf den Weg oder auf den Knopf.'], hilfe: { geh: 'Nur Kinder unter zehn Jahren dürfen auf dem Gehweg fahren. Lies, was auf dem Schild steht.', ab: 'Radfahren ist hier nicht verboten. Lies, was auf dem Schild steht.' }, gut: [GENAU, 'Das ist eine Fahrradstraße. Hier fahren die Fahrräder auf der Fahrbahn.'] },
    w6: { stopp: 'Fahrt 6 von 6', frage: ['Wo darf der Fuchs hier fahren?', 'Lies auch das kleine Schild. Tippe auf alle Wege, auf denen er fahren darf.'], hilfe: { ab: 'Lies das kleine Schild. Was bedeutet es für den Fuchs?' }, eins: [GENAU, 'Dort darf der Fuchs fahren. Wo darf er auch fahren?'], gut: [GENAU, 'Der Fuchs darf auf der Fahrbahn fahren. Auf dem Gehweg darf er auch fahren, aber nur so langsam wie ein Fußgänger.'] },
    ende2: { frage: ['Teil 2 geschafft', 'Du weißt, wo du mit dem Fahrrad fährst.'] },
    spiel: { stopp: 'Spielstraße', frage: ['So sehen Anfang und Ende aus.', 'Der genaue Name ist „verkehrsberuhigter Bereich“. Viele sagen Spielstraße.'] },
    tempo: { stopp: 'In der Spielstraße', frage: ['Wie fährt der Fuchs hier weiter?', 'Vor ihm geht eine Frau auf der Straße.'], hilfe: { schnell: 'Hier dürfen alle auf der Straße gehen und spielen. Kann der Fuchs dann noch schnell genug anhalten?', ab: 'Absteigen muss er nicht. Radfahren ist hier erlaubt.' }, gut: [GENAU, 'In der Spielstraße fahren alle so langsam, wie ein Fußgänger geht. Das gilt auch für Autos.'] },
    kind: { stopp: 'In der Spielstraße', frage: ['Was macht der Fuchs jetzt?', 'Ein Kind spielt mitten auf der Straße.'], hilfe: { klingel: 'Schau auf das Schild: Darf das Kind hier spielen?', vorbei: 'Das Kind achtet auf seinen Ball. Es kann plötzlich loslaufen.' }, gut: [GENAU, 'Das Kind darf hier spielen. Der Fuchs wartet, bis der Weg frei ist.'] },
    hinaus: { stopp: 'Ende der Spielstraße', frage: ['Wer fährt zuerst?', 'Der Fuchs fährt aus der Spielstraße heraus. Von links kommt ein blaues Auto.'], hilfe: { fuchs: 'Hier gilt nicht rechts vor links. Woher kommt der Fuchs?' }, gut: [GENAU, 'Wer aus der Spielstraße kommt, muss alle anderen vorlassen, auch Fußgänger auf dem Gehweg.'] },
    ende3: { frage: ['Geschafft', 'Du weißt, wo du fahren musst, wo du fahren darfst und wo du absteigst.'] }
  };
  for (const T of Object.values(TEXT)) if (T.hilfe) T.hilfen = Object.values(T.hilfe);
  const GRUPPEN = [['muss', 'Du musst hier fahren'], ['darf', 'Du darfst, musst aber nicht'], ['ab', 'Du steigst ab']], KREIS = 'Ein blauer Kreis. ', KLEIN = 'Darunter hängt ein kleines weißes Schild mit einem Fahrrad und dem Wort frei.';
  const KARTEN = [
    { z: ['237'], gruppe: 'muss', sicht: KREIS + 'Darin ist ein weißes Fahrrad.', gut: 'Das ist ein Radweg. Auf ihm musst du fahren.', hilfe: 'Der Kreis ist blau und zeigt ein Fahrrad. Vergleiche mit der Übersicht.' },
    { z: ['254'], gruppe: 'ab', sicht: 'Ein weißer Kreis mit rotem Rand. Darin ist ein Fahrrad.', gut: 'Der rote Rand zeigt ein Verbot. Hier darfst du nur schieben.', hilfe: 'Achte auf die Farbe. Was bedeutet der rote Rand?' },
    { z: ['240'], gruppe: 'muss', sicht: KREIS + 'Oben sind eine Frau und ein Kind, unten ist ein Fahrrad. Der Strich dazwischen liegt waagerecht.', gut: 'Räder und Fußgänger benutzen denselben Weg. Du musst dort fahren.', hilfe: 'Suche das Fahrrad auf dem Schild. Welche Farbe hat der Kreis?' },
    { z: ['242.1'], gruppe: 'ab', sicht: 'Ein weißes Viereck. Darin sind ein blauer Kreis mit Frau und Kind und das Wort Zone.', gut: 'Das ist eine Fußgängerzone. Hier schiebst du dein Fahrrad.', hilfe: 'Suche das Fahrrad auf dem Schild. Findest du eines?' },
    { z: ['239', FREI], gruppe: 'darf', sicht: KREIS + 'Darin sind eine Frau und ein Kind. ' + KLEIN, gut: 'Das ist ein Gehweg. Das kleine Schild erlaubt dir, dort langsam zu fahren.', hilfe: 'Hier hängen zwei Schilder. Was bedeutet das Wort „frei“ für dich?' },
    { z: ['241-30'], gruppe: 'muss', sicht: KREIS + 'Links ist ein Fahrrad, rechts sind eine Frau und ein Kind. Der Strich dazwischen steht senkrecht.', gut: 'Der Strich trennt den Weg. Du musst auf der Seite mit dem Fahrrad fahren.', hilfe: 'Suche das Fahrrad auf dem Schild. Welche Farbe hat der Kreis?' },
    { z: ['242.1', FREI], gruppe: 'darf', sicht: 'Ein weißes Viereck. Darin sind ein blauer Kreis mit Frau und Kind und das Wort Zone. ' + KLEIN, gut: 'Das kleine Schild ändert alles: In dieser Fußgängerzone darfst du langsam fahren.', hilfe: 'Vergleiche mit der Fußgängerzone von vorhin. Was ist hier anders?' }
  ];
  TEXT.sortieren.hilfen = KARTEN.flatMap(k => [k.hilfe, k.gut]);
  const FORMEN = [
    { bild: ['237', '240', '241-30'], name: 'Du musst', text: 'Blauer Kreis mit Fahrrad. Du musst auf diesem Weg fahren.' },
    { bild: [['239', FREI], ['242.1', FREI]], name: 'Du darfst', text: 'Das kleine Schild erlaubt Radfahren. Fahre so langsam wie ein Fußgänger.' },
    { bild: ['242.1', '254'], name: 'Du steigst ab', text: 'Hier ist Radfahren verboten. Du kannst dein Fahrrad schieben.' }];
  const SPIEL = { bild: ['325.1', '325.2'], name: 'Spielstraße', text: 'Fahre so langsam wie ein Fußgänger. Beim Herausfahren musst du alle anderen vorlassen.' };
  const BEGINN = 28, START = 34, STRASSE = [1.65, 2.7, 'Fahrbahn']; // hier beginnt der Weg, hier steht der Fuchs bei der Frage
  const FAELLE = {
    w1: { art: 'rad', schild: ['237'], sx: 6.65, felder: { strasse: STRASSE, rad: [MITTE.rad, 1.7, 'Radweg'] }, gut: ['rad'], sieht: 'Rechts neben der Fahrbahn beginnt ein roter Weg. Das Schild ist ein blauer Kreis mit einem Fahrrad' },
    w2: { art: 'getrennt', schild: ['241-30'], sx: 9, felder: { strasse: STRASSE, links: [MITTE.links, 1.7, 'Links'], rechts: [MITTE.rechts, 2, 'Rechts'] }, gut: ['links'], menschen: [[MITTE.rechts, 17]], sieht: 'Rechts neben der Fahrbahn beginnt ein Weg mit einer weißen Linie in der Mitte. Das Schild ist ein blauer Kreis: links ein Fahrrad, rechts eine Frau mit Kind, dazwischen ein senkrechter Strich' },
    w3: { art: 'gemeinsam', schild: ['240'], sx: 7.65, felder: { strasse: STRASSE, weg: [MITTE.weg + 0.7, 2.7, 'Weg'] }, gut: ['weg'], menschen: [[6.6, 14]], sieht: 'Rechts neben der Fahrbahn beginnt ein grauer Weg ohne Linie. Das Schild ist ein blauer Kreis: oben eine Frau mit Kind, unten ein Fahrrad, dazwischen ein waagerechter Strich' },
    w4: { art: 'zone', schild: ['242.1'], sx: 6.9, felder: { zone: [MITTE.zone, 4.6, 'Weiterfahren'] }, gut: ['ab'], menschen: [[-1.6, 15], [4.4, 11]], sieht: 'Vor dem Fuchs beginnt ein gepflasterter Platz mit Fußgängern. Das Schild ist ein weißes Viereck mit blauem Kreis. Darin sind eine Frau und ein Kind, darunter steht Zone' },
    w5: { art: 'fahrradstrasse', schild: ['244.1'], sx: 6, felder: { strasse: STRASSE, geh: [MITTE.geh, 2, 'Gehweg'] }, gut: ['strasse'], menschen: [[MITTE.geh, 15]], sieht: 'Neben der Fahrbahn ist ein Gehweg. Das Schild ist ein weißes Viereck mit blauem Kreis. Darin ist ein Fahrrad, darunter steht Fahrradstraße' },
    w6: { art: 'geh', schild: ['239', FREI], sx: 6, felder: { strasse: STRASSE, geh: [MITTE.geh, 2, 'Gehweg'] }, gut: ['strasse', 'geh'], menschen: [[MITTE.geh + 0.35, 13]], sieht: 'Neben der Fahrbahn ist ein Gehweg. Das Schild ist ein blauer Kreis mit Frau und Kind. Darunter hängt ein kleines Schild mit einem Fahrrad und dem Wort frei' }
  };
  const PASST = { passt1: { art: 'getrennt', schild: '241-30', fuchs: MITTE.links, mensch: MITTE.rechts, sx: 9 }, passt2: { art: 'gemeinsam', schild: '240', fuchs: MITTE.weg, mensch: 6.6, sx: 7.65 } };
  const NAME = { 237: 'Radweg', 240: 'Gemeinsamer Weg', '241-30': 'Getrennter Weg' };

  // ---------- Kamera: x, y, z Ziel, az Richtung (0 = von Süden, also hinter dem Fuchs), el Höhe in Grad, halb = halbe Bildhöhe in Metern
  const hoch = () => innerWidth < innerHeight;
  const K = { station: { x: 5.6, y: 1.2, z: 28.5, az: -10, el: 13, halb: 4, fov: 34, breit: 1.35 }, wahl: () => ({ x: hoch() ? 4.4 : 4.7, y: 0.9, z: 29.2, az: -3, el: 24, halb: hoch() ? 5.6 : 4.7, fov: 36, breit: hoch() ? 0.92 : 1.3 }), hinaus: () => ({ x: hoch() ? -2.4 : -1.6, y: 0.3, z: hoch() ? 5.6 : 4.2, az: -6, el: 36, halb: hoch() ? 10.4 : 7, fov: 34, breit: hoch() ? 0.94 : 1.35 }) };
  const folgt = (x, z, mehr) => ({ x: x * 0.5 + 2.4, y: 1.15, z: z - 3.6, az: -5, el: 15, halb: 3.2, fov: 38, breit: hoch() ? 0.95 : 1.3, ...mehr });
  const s = new RadlWegeSzene($('buehne')), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, flug, sagen, weich, misch, klemm, strecke, auflage, bewege } = U, RUHE = RadlStationsSzene.RUHE;
  const ALLE = ['237', '239', '240', '241-30', '242.1', '244.1', '254', '325.1', '325.2', FREI];
  const laden = () => Promise.all([RadlSchilderwelt.laden(ALLE), RadlSchildbild.laden(ALLE)]).then(() => true, () => false); let da = laden(), geladen = false; da.then(gut => { geladen = gut; if (gut && !RadlStation.uebt) { standbild(); U.zeichnen(); } });
  let dran = 0; const buehne = $('buehne'), ANFANG = buehne.getAttribute('aria-label'), beschreiben = text => buehne.setAttribute('aria-label', text);
  async function schilderDa() { const ich = dran; if (!await da) await (da = laden()); return ich === dran; } // ohne Schilder geht hier nichts, darum notfalls noch einmal laden
  function blende(tun, sek = 0.6) { U.zeichnen(); const c = document.createElement('canvas'), d = s.r.domElement; c.width = d.width; c.height = d.height; c.className = 'blende'; c.getContext('2d').drawImage(d, 0, 0); buehne.append(c); tun(); U.zeichnen(); return lauf(sek, t => { c.style.opacity = 1 - weich(t); }).then(() => c.remove()); }
  const sicht = k => { U.sicht = { k, ...RadlStation.rand() }; }, nachruecken = k => { flug(k, 0.4); }; // Mit den Antworten wird die Leiste höher, das Bild rückt nach

  // ---------- Fuchs und Fußgänger
  const hebt = (x, z) => { const h = s.hoehe(x, z); return h > 0.1 ? 0.1 * weich((x - R + 0.25) / 0.7) : h - 0.03; }; // über den abgesenkten Bordstein
  const fuchs = (x, z, mehr) => s.stelle({ x, z, dreh: 90, weg: -z, y: hebt(x, z), ...mehr });
  const aufWeg = (w, m, mehr) => { const p = w.bei(m); s.stelle({ ...p, weg: m, y: hebt(p.x, p.z), ...mehr }); return p; };
  async function schieben(w, sek, k) { await lauf(1.5, t => s.stelle({ ab: t })); s.stelle({ ab: 1, fuss: 0 }); await lauf(sek, t => { const m = w.lang * strecke(t, 0.1, 0.06), g = Math.min(1, t * 9, (1 - t) * 9), p = aufWeg(w, m, { ab: 1, weit: m, gang: g }); if (k) sicht(k(p)); }); }
  const KIND = { k: 0.74, jacke: '#f0a63a', tasche: '#2f7fa8', haar: '#3a2a20' }, FRAU = { jacke: '#d9574f', zopf: true }, MANN = { jacke: '#4a7fb0', haar: '#5a3a22' };
  const paar = (x, z) => [s.fuss(x + 0.35, z, { ...FRAU, dreh: 90 }), s.fuss(x - 0.35, z + 0.15, { ...KIND, dreh: 90 })];
  const gehen = (leute, m, gang) => leute.forEach((p, i) => s.geht(p, m, gang)); // alle gehen nach Norden, wie der Fuchs
  const GANG = 1.2; // Meter in der Sekunde, so schnell geht ein Fußgänger

  // ---------- Animation 1: Die Schilder wechseln, der Fuchs wechselt mit
  function wort(text, x, y, z) { const e = document.createElement('b'); e.className = 'wortschild'; e.textContent = text; e.style.opacity = 0; auflage.append(e); return { e, z, stelle() { const p = s.aufSchirm(x, y, z), b = e.offsetWidth / 2 + 12; U.stelle(e, { x: Math.max(b, Math.min(innerWidth - b, p.x)), y: Math.max(56, p.y) }); } }; }
  const zeigeWorte = worte => { s.nach = () => { for (const w of worte) if (w.e.isConnected && w.e.style.opacity !== '0') w.stelle(); }; };
  async function film1() {
    if (!await schilderDa()) return; beschreiben('Der Fuchs fährt zuerst auf einem Radweg, dann auf einem gemeinsamen Weg und kommt zu einer Fußgängerzone'); let worte = [], leute = []; const w = Weg([[MITTE.strasse, 58], [MITTE.strasse, 49], [MITTE.rad, 43.4], [MITTE.rad, 24], [MITTE.weg, 19], [MITTE.weg, 3.6]], 3);
    await blende(() => { tafelWeg(); s.wegraeumen(); s.wege([[95, 'geh'], [46, 'rad'], [24, 'gemeinsam'], [1, 'zone']]); s.stelle({ ...RUHE, fuss: 0 }); aufWeg(w, 0);
      for (const [n, x, z] of [['237', 6.65, 45.5], ['240', 7.65, 23.5], ['242.1', 6.9, 0.8]]) s.tafel([n], x, z, 0); leute = [...paar(6.6, 13), ...paar(-1.5, -7)]; sicht(folgt(MITTE.strasse, 58)); worte = [wort('Radweg', 6.65, 3.05, 45.5), wort('Gemeinsamer Weg', 7.65, 3.05, 23.5), wort('Fußgängerzone', 6.9, 3.2, 0.8)]; });
    zeigeWorte(worte); let zeit = 0; await lauf(12.5, t => { const p = aufWeg(w, w.lang * strecke(t, 0.08, 0.2)); gehen(leute, t * 12.5 * 0.75); zeit = t; sicht(folgt(p.x, p.z)); for (const q of worte) { const weit = p.z - q.z; q.e.style.opacity = weich((12 - weit) / 2) * (q.z < 5 ? 1 : weich((weit - 2.4) / 1.4)); } });
    if (U.ruhig) await lauf(2.5); await schieben(Weg([[MITTE.weg, 3.6], [MITTE.weg - 0.4, 0], [MITTE.weg - 1, -3.4]], 2), 4, p => folgt(p.x, p.z)); for (const q of worte) q.e.remove(); s.nach = null;
  }

  // ---------- Ruhige Übersicht
  const tafel = $('tafel'), tafelWeg = () => { tafel.hidden = true; };
  function uebersicht(name, karten) {
    U.beginn(name, {}); const ul = tafel.firstElementChild; ul.style.setProperty('--n', karten.length); tafel.classList.toggle('eine', karten.length === 1);
    ul.replaceChildren(...karten.map(k => { const li = document.createElement('li'), b = document.createElement('b'), p = document.createElement('p'), c = RadlSchildbild.karte(k.bild, karten.length === 1 ? { b: 1040, h: 420, hoch: 0.8 } : { b: 560, h: 380, hoch: 0.84 }); c.setAttribute('aria-hidden', 'true'); b.textContent = k.name; p.textContent = k.text; li.append(c, b, p); return li; })); tafel.hidden = false; U.messen(); return U.geschafft(name);
  }
  const formen = async n => { if (await schilderDa()) await uebersicht(n, FORMEN); }, spiel = async n => { if (await schilderDa()) await uebersicht(n, [SPIEL]); };

  // ---------- Schilder sortieren
  let schonSortiert = false; // beim ersten Mal vom Bekannten zum Neuen, bei „Noch einmal“ gemischt
  const mischen = () => { const f = KARTEN.map((_, i) => i); if (!schonSortiert) { schonSortiert = true; return f; } for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; } const a = f.indexOf(3), b = f.indexOf(6); if (b < a) [f[a], f[b]] = [f[b], f[a]]; return f; }; // „Vergleiche mit der Fußgängerzone von vorhin“: Zeichen 242.1 muss ohne Zusatzschild zuerst kommen
  async function sortieren(name) {
    if (!await schilderDa()) return; U.beginn(name, {}); U.zeichnen();
    await RadlZuordnen.spielen({ ort: $('zuordnen'), felder: GRUPPEN, karten: U.ziehen(name, mischen).map(i => { const k = KARTEN[i]; return { bild: RadlSchildbild.karte([k.z.length > 1 ? k.z : k.z[0]], { b: 480, h: 358, hoch: 0.88 }), wert: k.gruppe, sicht: k.sicht, hilfe: k.hilfe, gut: k.gut }; }),
      zeigen: () => sagen(TEXT.sortieren.frage), falsch: k => U.hinweis(k.hilfe), richtig: async (k, x, y) => { RadlUebung.haken(x, y, document.body); sagen([GENAU, k.gut], true); await U.weiter(); } });
    await U.geschafft(name, true);
  }

  // ---------- Umgekehrt: Der Weg ist zu sehen, welches Schild gehört dazu?
  async function passt(name) {
    if (!await schilderDa()) return; const T = TEXT[name], F = PASST[name], k = () => ({ ...folgt(F.fuchs, 25.8), x: hoch() ? 5.4 : 5.8, el: 20, halb: hoch() ? 4.6 : 4.1 }); let leute;
    await blende(() => { U.beginn(name, { fuss: 0 }); s.wege([[95, F.art]]); s.verhuellt([F.schild], F.sx, 21); fuchs(F.fuchs, 33); leute = paar(F.mensch, 21.5); sicht({ ...folgt(F.fuchs, 29), x: 5.8 }); });
    beschreiben(name === 'passt1' ? 'Der Fuchs fährt auf dem linken, roten Teil des Weges. Rechts neben der weißen Linie gehen eine Frau und ein Kind. Das Schild ist verhüllt' : 'Der Fuchs fährt auf einem grauen Weg ohne Linie. Auf demselben Weg gehen eine Frau und ein Kind. Das Schild ist verhüllt');
    flug(k, 2.8); await lauf(3, t => { fuchs(F.fuchs, misch(33, 25.5, t * (1.6 - 0.6 * t)), { fuss: weich((t - 0.8) * 5) }); gehen(leute, 2.4 * t, 1 - weich((t - 0.85) * 7)); });
    await new Promise(gut => { U.bilder(['237', '240', '241-30'].map(z => [NAME[z], z, RadlSchildbild.karte([z], { hoch: 0.86 })]), (w, b) => { if (w !== F.schild) { U.blass(b); U.hinweis(T.hilfe[w]); return; } U.richtig(b); sagen(T.gut, true); gut(); }); nachruecken(k); });
    s.enthuellen(); beschreiben(`Das Schild ist jetzt zu sehen: ${NAME[F.schild]}. Der Fuchs fährt weiter`); await lauf(0.6); await lauf(3.6, t => { fuchs(F.fuchs, misch(25.5, 16, t * t * (2 - t)), { fuss: 1 - weich(t * 6) }); gehen(leute, 2.4 + 3.6 * t); }); await U.geschafft(name);
  }

  // ---------- Teil 2: Schild ansehen, Weg antippen, der Fuchs fährt ihn
  const FELD = { z: 24.2, tief: 4.6 };
  async function wahl(name) {
    if (!await schilderDa()) return; const T = TEXT[name], F = FAELLE[name]; let leute = []; beschreiben(F.sieht);
    await blende(() => { U.beginn(name, { fuss: 0 }); s.wege([[95, 'geh'], [BEGINN, F.art]]); s.tafel(F.schild, F.sx, BEGINN - 0.4, 0); fuchs(MITTE.strasse, 43); leute = (F.menschen || []).flatMap(m => paar(...m)); sicht(folgt(MITTE.strasse, 43)); });
    flug(K.wahl, 2.4); await lauf(2.6, t => { fuchs(MITTE.strasse, misch(43, START, 1 - (1 - t) ** 2), { fuss: weich((t - 0.75) * 5) }); });
    const namen = Object.entries(F.felder), offen = new Set(F.gut), malen = () => { s.leer(); for (const [n, [x, b]] of namen) s.feld(x, FELD.z, b, FELD.tief, F.gut.includes(n) && !offen.has(n) ? 'richtig' : 'wahl'); };
    malen(); U.aufsBild('<figure class="grossschild"></figure>' + namen.map(([n, [, , text]]) => `<button class="wegname" data-weg="${n}">${text}</button>`).join(''), () => { const eng = Math.min(innerWidth, innerHeight) <= 520; namen.forEach(([n, [x]], i) => { const o = s.aufSchirm(x, s.hoehe(x, FELD.z), FELD.z); U.stelle(auflage.querySelector(`[data-weg="${n}"]`), eng && namen.length > 1 ? { x: o.x, y: o.y + (i % 2 ? -26 : 26) } : o); }); }); // auf dem Handy stehen die Namen versetzt
    auflage.firstChild.append(RadlSchildbild.karte([F.schild.length > 1 ? F.schild : F.schild[0]], { b: 320, h: 300, hoch: 0.9 })); auflage.firstChild.setAttribute('aria-hidden', 'true');
    await new Promise(fertig => {
      const antwort = (w, k) => {
        if (!offen.size || F.gut.includes(w) && !offen.has(w)) return;
        if (!offen.has(w)) { if (k) k.classList.add('blass'); U.hinweis(T.hilfe[w]); return; }
        offen.delete(w); if (w !== 'ab') { k.classList.add('richtig'); malen(); }
        if (offen.size) { RadlTon.richtig(); sagen(T.eins, true); return; }
        for (const b of auflage.querySelectorAll('.wegname')) { b.disabled = true; if (!b.classList.contains('richtig')) b.classList.add('blass'); }
        if (w === 'ab') U.richtig(k); else { U.blass(); RadlTon.richtig(); } sagen(T.gut, true); fertig();
      };
      for (const b of auflage.querySelectorAll('.wegname')) b.onclick = () => antwort(b.dataset.weg, b);
      U.beiTipp((x, y) => { const p = s.fund(x, y), t = p && namen.find(([, [fx, b]]) => Math.abs(p.x - fx) < b / 2 && Math.abs(p.z - FELD.z) < FELD.tief / 2 + 0.5); if (t) antwort(t[0], auflage.querySelector(`[data-weg="${t[0]}"]`)); });
      U.knoepfe([['Absteigen und schieben', 'ab']], antwort); nachruecken(K.wahl);
    });
    U.beiTipp(null); await lauf(0.7); s.leer(); for (const b of auflage.querySelectorAll('.wegname')) b.remove(); await losfahren(name, F, leute); await U.geschafft(name);
  }
  async function losfahren(name, F, leute) { // Der Fuchs macht es richtig vor
    const k = p => folgt(p.x, p.z, { halb: 3.5, el: 17 });
    if (F.gut[0] === 'ab') { beschreiben('Der Fuchs steigt ab und schiebt sein Fahrrad durch die Fußgängerzone'); lauf(7, t => gehen(leute, 7 * GANG * 0.8 * t)); return schieben(Weg([[MITTE.strasse, START], [MITTE.strasse - 0.3, 24]], 1), 6, k); }
    const ziel = F.gut[F.gut.length - 1], x = { strasse: MITTE.strasse, rad: MITTE.rad, links: MITTE.links, weg: MITTE.weg, geh: MITTE.geh - 0.35 }[ziel], w = Weg(ziel === 'strasse' ? [[x, START], [x, 4]] : [[MITTE.strasse, START], [MITTE.strasse, 31.6], [x, 25.6], [x, 6]], 3);
    beschreiben('Der Fuchs fährt auf dem richtigen Weg weiter'); const langsam = name === 'w3' || name === 'w6'; // Rücksicht auf Fußgänger
    if (name === 'w6') { const lang = 17; return lauf(8.5, t => { const p = aufWeg(w, lang * (t < 0.35 ? 1.5 * t - 0.6 * t * t : 0.4515 + (t - 0.35) * 0.8438), { fuss: 1 - weich(t * 9) }); gehen(leute, 8.5 * GANG * t); sicht(k(p)); }); }
    return lauf(langsam ? 7.5 : 5.4, t => { const p = aufWeg(w, w.lang * (langsam ? strecke(t, 0.25, 0.01) : strecke(t, 0.4, 0.01)), { fuss: 1 - weich(t * 7) }); gehen(leute, (langsam ? 7.5 : 5.4) * GANG * t); sicht(k(p)); });
  }

  // ---------- Teil 3: Spielstraße
  const SP = 30, SPIELER = { k: 0.74, jacke: '#7a5bb5', haar: '#3a2a20', zopf: true };
  function spielstrasse() { s.wege([[95, 'geh'], [SP, 'spiel']]); s.tafel(['325.1'], 6.2, SP + 0.3, 0); }
  async function film3() { // Der Fuchs wird langsam und fährt dann so schnell, wie die Frau geht
    if (!await schilderDa()) return; let leute = [], q; await blende(() => { tafelWeg(); s.wegraeumen(); spielstrasse(); s.stelle({ ...RUHE, fuss: 0 }); fuchs(MITTE.strasse, 54); leute = [s.fuss(4.6, 27, { ...FRAU, dreh: 90 })]; q = wort('Spielstraße', 6.2, 3.3, SP + 0.3); sicht(folgt(MITTE.strasse, 54)); }); zeigeWorte([q]);
    await lauf(8, t => { const m = t < 0.6 ? 21.6 * (1 - (1 - t / 0.6) ** 1.7) + 1.8 * t / 0.6 : 23.4 + (t - 0.6) * 8 * GANG, z = 54 - m; fuchs(MITTE.strasse, z); gehen(leute, t * 8 * GANG * 0.9); sicht(folgt(MITTE.strasse, z)); q.e.style.opacity = weich((14 - z + SP) / 3) * weich((z - SP + 1) / 1.5); });
    if (U.ruhig) await lauf(2.5); q.e.remove(); s.nach = null;
  }
  const frage = (T, liste, gut, k) => new Promise(fertig => { U.knoepfe(liste, (w, b) => { if (w !== gut) { U.blass(b); U.hinweis(T.hilfe[w]); return; } U.richtig(b); sagen(T.gut, true); fertig(); }); nachruecken(k); });
  async function tempo(name) {
    if (!await schilderDa()) return; const T = TEXT[name], k = z => folgt(2, z, { x: 3, el: 16, halb: 3.4 }); let frau; beschreiben('Spielstraße ohne Gehweg. Vor dem Fuchs geht eine Frau auf der Straße');
    await blende(() => { U.beginn(name, { fuss: 0 }); spielstrasse(); fuchs(MITTE.spiel, 34); frau = [s.fuss(3.1, 24.5, { ...FRAU, dreh: 90 })]; sicht(k(34)); });
    await lauf(3, t => { const z = misch(34, 28.6, 1 - (1 - t) ** 2); fuchs(MITTE.spiel, z, { fuss: weich((t - 0.8) * 5) }); gehen(frau, 1.6 * t, 1 - weich((t - 0.85) * 7)); sicht(k(z)); });
    await frage(T, [['Er überholt schnell', 'schnell'], ['So langsam wie ein Fußgänger', 'gut'], ['Er steigt ab', 'ab']], 'gut', k(28.6)); beschreiben('Der Fuchs fährt hinter der Frau, beide sind gleich schnell');
    await lauf(6.5, t => { const z = 28.6 - 6.5 * GANG * (t + 0.2 * (1 - (1 - t) ** 3)); fuchs(MITTE.spiel, z, { fuss: 1 - weich(t * 8) }); gehen(frau, 1.6 + 6.5 * GANG * t); sicht(k(z)); }); await U.geschafft(name);
  }
  async function kind(name) {
    if (!await schilderDa()) return; const T = TEXT[name], k = z => folgt(2, z, { x: 1.4, el: 20, az: -13, halb: 3.5 }); let kind, ball; beschreiben('Spielstraße. Vor dem Fuchs spielt ein Kind mit einem Ball mitten auf der Straße');
    await blende(() => { U.beginn(name, { fuss: 0 }); spielstrasse(); fuchs(MITTE.spiel, 26); kind = s.fuss(0.3, 16.4, { ...SPIELER, dreh: 200 }); ball = s.ball(-0.4, 16.9); sicht(k(26)); });
    const rollt = (x, z) => { ball.rotation.z -= (x - ball.position.x) / 0.14; ball.position.set(x, 0.2, z); s.r.shadowMap.needsUpdate = true; };
    await lauf(4, t => { const z = misch(26, 21, 1 - (1 - t) ** 2); fuchs(MITTE.spiel, z, { fuss: weich((t - 0.8) * 5) }); rollt(-0.4 - 0.5 * Math.sin(t * Math.PI), 16.9 + 0.2 * Math.sin(t * Math.PI)); kind.gehen(t < 1 ? t * 16 : 0, 0.22 * (1 - t)); sicht(k(z)); });
    await frage(T, [['Er klingelt und fährt weiter', 'klingel'], ['Er wartet', 'gut'], ['Er fährt eng vorbei', 'vorbei']], 'gut', k(21)); beschreiben('Das Kind läuft mit dem Ball an den Rand. Dann fährt der Fuchs langsam weiter');
    kind.dreh = 180; kind.g.rotation.y = Math.PI; await lauf(3.4, t => { s.geht(kind, 3.9 * weich(t), Math.min(1, (1 - t) * 8)); rollt(misch(-0.4, -4.6, 1 - (1 - t) ** 2), 16.9); }); await lauf(0.4);
    await lauf(6, t => { const z = 21 - 6 * GANG * t * Math.min(1, 0.4 + t); fuchs(MITTE.spiel, z, { fuss: 1 - weich(t * 8) }); sicht(k(z)); }); await U.geschafft(name);
  }
  // Am Ende der Spielstraße: Der Fuchs wartet vor dem Gehweg, bis alle vorbei sind, und biegt dann nach rechts ab
  async function hinaus(name) {
    if (!await schilderDa()) return; const T = TEXT[name], halt = 7.6, x = 2.6, links = hoch() ? -7.6 : -11.5, // so weit fährt das Auto heran, es muss ganz zu sehen sein
      auto = m => s.fahr('vorn', m, 1.65, 0); let mann; beschreiben('Der Fuchs steht am Ende der Spielstraße vor dem Gehweg. Neben ihm steht das Schild mit dem roten Strich. Auf der Straße kommt von links ein blaues Auto, auf dem Gehweg geht ein Mann');
    await blende(() => { U.beginn(name, { fuss: 0 }); s.platz('hinaus'); s.tafel(['325.2'], 5.2, 7.2, 0); fuchs(x, 20, { y: 0.02 }); auto(-34); mann = [s.fuss(10.4, 4.5, { ...MANN, dreh: 180 })]; sicht(folgt(x, 20)); });
    flug(K.hinaus, 3); await lauf(3.6, t => { fuchs(x, misch(20, halt, 1 - (1 - t) ** 1.8), { fuss: weich((t - 0.8) * 5), y: 0.02 }); auto(misch(-34, links, 1 - (1 - t) ** 1.5)); s.geht(mann[0], 3.4 * t, 1 - weich((t - 0.9) * 10)); });
    await frage(T, [['Der Fuchs', 'fuchs'], ['Das blaue Auto', 'auto']], 'auto', K.hinaus);
    lauf(8.6, t => s.geht(mann[0], 3.4 + 12 * t)); await lauf(4.2, t => auto(links + 46 * t * t * (1.5 - 0.5 * t))); s.fahr('vorn'); beschreiben('Das blaue Auto und der Mann sind vorbei. Der Fuchs gibt ein Handzeichen nach rechts und biegt ab');
    await lauf(4, () => {}); await bewege(0.35, { blick: -60 }); await lauf(0.3); await bewege(0.6, { blick: 60 }); await lauf(0.3); await bewege(0.35, { blick: 0 }); await bewege(0.5, { rechts: 1 }); await lauf(0.4);
    const w = Weg([[x, halt], [x, 5], [x + 0.6, 2.75], [6.4, 2.45], [24, 2.45]], 2.6); await lauf(5.6, t => { const m = w.lang * t * t * (1.6 - 0.6 * t), p = w.bei(m); s.stelle({ ...p, weg: m, y: 0.02 * (1 - weich(m / 3)), rechts: 1 - weich((m - 0.5) / 0.9), fuss: 1 - weich(t * 9) }); }); await U.geschafft(name);
  }

  // ---------- Schluss
  async function fahrt() { // noch einmal über den Radweg
    if (!await schilderDa()) return; s.wege([[95, 'geh'], [46, 'rad']]); s.tafel(['237'], 6.65, 45.5, 0); const w = Weg([[MITTE.strasse, 56], [MITTE.strasse, 49], [MITTE.rad, 43.4], [MITTE.rad, 18]], 3); s.stelle({ ...RUHE, fuss: 0 }); beschreiben('Der Fuchs fährt auf dem Radweg'); aufWeg(w, 0); sicht(folgt(MITTE.strasse, 56)); await lauf(8, t => { const p = aufWeg(w, w.lang * strecke(t, 0.1, 0.35)); sicht(folgt(p.x, p.z)); });
  }
  function standbild() { tafelWeg(); for (const e of document.querySelectorAll('.blende,.wortschild')) e.remove(); s.wegraeumen(); s.wege([[95, 'geh'], [BEGINN, 'rad']]); s.stelle({ ...RUHE, fuss: 1, neig: 0 }); fuchs(MITTE.strasse, 31.5, { fuss: 1 }); if (geladen) s.tafel(['237'], 6.65, BEGINN - 0.4, 0); beschreiben(ANFANG); for (const i of [0, 1, 2]) $('teil' + (i + 1)).classList.toggle('fertig', U.fertig(i)); }

  const sauber = tun => async n => { for (const e of document.querySelectorAll('.blende')) e.remove(); RadlZuordnen.weg(); tafelWeg(); dran++; beschreiben(ANFANG); await tun(n); }, alle = o => Object.fromEntries(Object.entries(o).map(([n, tun]) => [n, sauber(tun)])), teil = n => [[`Weiter zu Teil ${n}`, () => $('teil' + n).click()]];
  if (window.radlFilm) window.radlSchilder = { schritt: U.schritt, zeichnen: U.zeichnen, U, s, TEXT, FAELLE, KARTEN, GRUPPEN, PASST, FORMEN, SPIEL, FELD, GANG, da: () => geladen, get sicht() { return U.sicht; }, get anzahl() { return U.anzahl; } }; // für die Prüfung
  U.starten({ standbild, teile: [
    { knopf: 'teil1', vorspann: film1, schritte: alle({ formen, sortieren, passt1: passt, passt2: passt, ende1: n => U.ende(n, fahrt, teil(2)) }) },
    { knopf: 'teil2', vorspann: null, schritte: alle({ w1: wahl, w2: wahl, w3: wahl, w4: wahl, w5: wahl, w6: wahl, ende2: n => U.ende(n, fahrt, teil(3)) }) },
    { knopf: 'teil3', vorspann: film3, schritte: alle({ spiel, tempo, kind, hinaus, ende3: n => U.ende(n, fahrt) }) }
  ] });
})();
