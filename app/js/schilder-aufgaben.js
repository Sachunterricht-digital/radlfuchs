/* Aufgaben für „Schilder erkennen“: Texte, Szenen und richtige Antworten. Den Ablauf macht schilder-erkennen.js, die Orte baut schilderwelt.js.
   Vorschriften: StVO Anlage 2 (Zeichen 205, 206, 215, 220, 237, 239, 240, 241, 254, 267), Anlage 3 (301, 306, 325.1, 350), Anlage 1 (102, 123).
   Jede Aufgabe:
     schild    Schilder auf der Karte von oben nach unten, name steht nach der richtigen Antwort darunter
     karte     rechts oder links: Karte liegt unten statt oben links, damit sie keine Straße verdeckt
     frage     Überschrift und Satz darunter
     antworten Knöpfe, richtig ist die Nummer. Bei tippen: true ist richtig der Name der Fläche auf der Straße
     hilfe     Hinweis nach einer falschen Antwort, genau: Erklärung nach der richtigen
     ort, bauen(s), kamera, anfahrt(s, t), danach(b)   Szene, b ist die Bühne aus schilder-erkennen.js
     foto(s)   richtet die Szene für das Vergleichsbild ein und gibt die Kamera zurück */
(function (global) {
  'use strict';
  const { RADWEG } = global.RadlSchilderwelt, SPUR = 1.75, RADSPUR = RADWEG.von + RADWEG.rad / 2;
  const misch = (a, b, t) => a + (b - a) * t, klemm = t => Math.max(0, Math.min(1, t)), weich = t => { t = klemm(t); return t * t * (3 - 2 * t); }, bremsen = t => 1 - (1 - t) ** 2, losfahren = t => t * t;

  // ---------- Kameras. az -90: Blick nach Osten, also in Fahrtrichtung des Fuchses
  const HINTER = { x: -7.2, y: 1.75, z: 1.5, az: -90, el: 9, halb: 2.75, fov: 42, breit: 1.3 };
  const HOCH = { x: -1.2, y: 0, z: 0.6, az: -90, el: 34, halb: 8.6, fov: 36, breit: 1.7 };
  const OBEN = { x: -0.5, y: 0, z: 0, az: -90, el: 90, halb: 11.5, fov: 16, breit: 1 };
  const WEGBLICK = { x: -0.2, y: 1.25, z: 6, az: -90, el: 15, halb: 2.9, fov: 42, breit: 1.3 };
  const STRASSENBLICK = { x: 0, y: 1.2, z: 2.9, az: -90, el: 13, halb: 3.1, fov: 42, breit: 1.35 };
  const HALT = -6.95;                                                      // Mitte des Rads, wenn der Fuchs vor der Kreuzung steht

  // ---------- Bausteine
  const heran = (von, nach, z = SPUR) => (s, t) => s.fuchsNach(misch(von, nach, bremsen(t)), z);
  const mitfahren = (k, weg) => (s, t) => Object.assign({}, k, { x: k.x - weg * (1 - bremsen(t)) });
  const VORFAHRT = { w: ['306'], o: ['306'], n: ['205'], s: ['205'] }, NEBEN = n => ({ w: [n], o: [n], n: ['306'], s: ['306'] });
  const NACH_LINKS = { w: ['306', '1002-10'], n: ['306', '1002-20'], o: ['205', '1002-21'], s: ['205', '1002-11'] };
  const NACH_RECHTS = { w: ['306', '1002-20'], s: ['306', '1002-10'], n: ['205', '1002-21'], o: ['205', '1002-11'] };
  const FUCHS_WARTET = { w: ['205', '1002-11'], o: ['306', '1002-20'], n: ['306', '1002-10'], s: ['205', '1002-21'] };
  const autoVonRechts = (s, z = 9.4) => s.autoNach(1.65, z, 90), autoVonLinks = (s, z = -9.4) => s.autoNach(-1.65, z, 270);
  const fuchsFaehrt = (b, von, nach, dauer, z = SPUR) => b.lauf(dauer, t => b.s.fuchsNach(misch(von, nach, losfahren(t) * 0.5 + t * 0.5), z));
  // Der Fuchs hat Vorfahrt und fährt zuerst, das Auto wartet
  async function fuchsZuerst(b, von) { await fuchsFaehrt(b, von, 13, 3.4); await b.pause(0.2); await b.lauf(2.4, t => autoVonRechts(b.s, misch(9.4, -16, losfahren(t)))); }
  // Straßenverlauf von oben, die Vorfahrtstraße wird gelb
  async function verlauf(b, von, nach) { for (const f of Object.keys(b.s.felder)) b.s.feldStand(f, 'weg'); await b.fliegen(OBEN, 2.4); const band = b.s.band(von, nach); await b.lauf(0.7, t => band(weich(t))); }
  const verlaufsbild = (arme, von, nach) => s => { s.schilder(arme); s.linien(); s.band(von, nach)(1); s.fuchsNach(-7.6, SPUR); return Object.assign({}, OBEN, { halb: 9 }); };
  const kreuzung = (arme, mehr) => s => { s.schilder(arme); s.linien(); if (mehr) mehr(s); };
  const menschen = (s, z, x = 4.4) => { s.familie(x, z); s.leute.forEach(p => { p.x0 = p.g.position.x; }); };
  const gehen = (s, weg) => s.leute.forEach((p, i) => { if (p.x0 == null) return; p.g.position.x = p.x0 + weg; p.gehen(1.2 + i * 3 + weg * 4.4); });

  // ---------- Runde 1
  const A = {};
  A.gewaehren = {
    schild: ['205'], name: 'Vorfahrt gewähren', frage: ['Musst du hier anhalten?', 'Die Straße ist frei.'], antworten: ['Nur wenn jemand kommt', 'Ja, immer'], richtig: 0,
    hilfe: 'Das Dreieck steht auf der Spitze. Du musst die anderen vorlassen. Was machst du, wenn niemand kommt?',
    genau: 'Fahre langsam heran und schau nach links und rechts. Kommt niemand, darfst du weiterfahren.',
    ort: 'kreuzung', bauen: kreuzung(NEBEN('205')), kamera: mitfahren(HINTER, 6), anfahrt: heran(-16.4, -10.4),
    async danach(b) { await b.lauf(3, t => b.s.fuchsNach(misch(-10.4, -5.4, t), SPUR)); await b.lauf(3, t => b.s.fuchsNach(misch(-5.4, 14, t * 0.45 + losfahren(t) * 0.55), SPUR)); },
    foto(s) { s.schilder(NEBEN('205')); s.linien(); s.fuchsNach(-10.4, SPUR); return Object.assign({}, HINTER, { z: 2.1, breit: 0.8 }); }
  };
  A.stopp = {
    schild: ['206'], name: 'Stoppschild', frage: ['Musst du hier anhalten?', 'Die Straße ist frei.'], antworten: ['Nur wenn jemand kommt', 'Ja, immer'], richtig: 1,
    hilfe: 'Dieses Schild hat acht Ecken. Lies das Wort auf dem Schild.',
    genau: 'Am Stoppschild musst du immer an der Haltlinie anhalten, auch wenn niemand kommt.',
    ort: 'kreuzung', bauen: kreuzung(NEBEN('206'), s => s.haltlinie()), kamera: mitfahren(HINTER, 6), anfahrt: heran(-16.4, -10.4),
    async danach(b) { await b.lauf(2.2, t => b.s.fuchsNach(misch(-10.4, -7.45, bremsen(t)), SPUR)); await b.pause(2.2); await fuchsFaehrt(b, -7.45, 14, 3.6); },
    foto(s) { s.schilder(NEBEN('206')); s.linien(); s.haltlinie(); s.fuchsNach(-10.4, SPUR); return Object.assign({}, HINTER, { z: 2.1, breit: 0.8 }); }
  };
  A.gewaehrenAuto = {
    schild: ['205'], name: 'Vorfahrt gewähren', frage: ['Wer darf zuerst fahren?', 'Das rote Auto kommt von links.'], antworten: ['Das rote Auto', 'Ich'], richtig: 0,
    hilfe: 'Das Dreieck steht auf der Spitze. Wen musst du hier vorlassen?',
    genau: 'Das Auto hat Vorfahrt. Du wartest, bis es vorbeigefahren ist.',
    ort: 'kreuzung', bauen: kreuzung(NEBEN('205')), kamera: () => HOCH, anfahrt(s, t) { heran(-15, HALT)(s, t); autoVonLinks(s, misch(-17, -9.4, bremsen(t))); },
    async danach(b) { await b.lauf(2.6, t => autoVonLinks(b.s, misch(-9.4, 18, losfahren(t) * 0.6 + t * 0.4))); await fuchsFaehrt(b, HALT, 14, 3.4); }
  };

  // ---------- Runde 2
  const TIPPE = 'Du kommst von unten. Tippe auf die Straße, in die sie führt.';
  A.vorfahrtstrasse = {
    schild: ['306'], karte: 'rechts', name: 'Vorfahrt\u00adstraße', frage: ['Wie verläuft die Vorfahrtstraße?', TIPPE], tippen: true, richtig: 'geradeaus',
    hilfe: 'Unter dem Schild hängt kein Zusatzzeichen. Dann knickt die Vorfahrtstraße nicht ab.',
    genau: 'Ohne Zusatzzeichen führt die Vorfahrtstraße geradeaus weiter.',
    ort: 'kreuzung', bauen: kreuzung(VORFAHRT, s => s.arme()), kamera: () => HOCH, anfahrt: heran(-16, -10.6), danach: b => verlauf(b, 'w', 'o')
  };
  A.abknickendLinks = {
    schild: ['306', '1002-10'], karte: 'rechts', name: 'Abknickende Vorfahrt\u00adstraße', frage: ['Wie verläuft die Vorfahrtstraße?', TIPPE], tippen: true, richtig: 'links',
    hilfe: 'Die dicke Linie auf dem Zusatzzeichen beginnt unten. Dort bist du. Wohin führt sie?',
    genau: 'Die dicke Linie auf dem Zusatzzeichen zeigt die Vorfahrtstraße. Hier führt sie nach links.',
    ort: 'kreuzung', bauen: kreuzung(NACH_LINKS, s => s.arme()), kamera: () => HOCH, anfahrt: heran(-16, -10.6), danach: b => verlauf(b, 'w', 'n'), foto: verlaufsbild(NACH_LINKS, 'w', 'n')
  };
  A.abknickendAuto = {
    schild: ['306', '1002-10'], karte: 'rechts', name: 'Abknickende Vorfahrt\u00adstraße', frage: ['Wer hat Vorfahrt?', 'Das rote Auto kommt von rechts.'], antworten: ['Das rote Auto', 'Ich'], richtig: 1,
    hilfe: 'Schau auf das Zusatzzeichen. Aus welcher Straße kommt das Auto, mit dicker oder dünner Linie?',
    genau: 'Du bist auf der Vorfahrtstraße. Das Auto kommt aus einer Straße mit dünner Linie und muss warten.',
    ort: 'kreuzung', bauen: kreuzung(NACH_LINKS), kamera: () => HOCH, anfahrt(s, t) { heran(-15, -9.6)(s, t); autoVonRechts(s, misch(17, 9.4, bremsen(t))); }, danach: b => verlauf(b, 'w', 'n')
  };
  A.abknickendRechts = {
    schild: ['306', '1002-20'], karte: 'links', name: 'Abknickende Vorfahrt\u00adstraße', frage: ['Wie verläuft die Vorfahrtstraße?', TIPPE], tippen: true, richtig: 'rechts',
    hilfe: 'Die dicke Linie auf dem Zusatzzeichen beginnt unten. Dort bist du. Wohin führt sie?',
    genau: 'Die dicke Linie auf dem Zusatzzeichen führt nach rechts. So verläuft auch die Vorfahrtstraße.',
    ort: 'kreuzung', bauen: kreuzung(NACH_RECHTS, s => s.arme()), kamera: () => HOCH, anfahrt: heran(-16, -10.6), danach: b => verlauf(b, 'w', 's'), foto: verlaufsbild(NACH_RECHTS, 'w', 's')
  };
  A.abknickendWarten = {
    schild: ['205', '1002-11'], karte: 'rechts', name: 'Vorfahrt gewähren', frage: ['Hast du hier Vorfahrt?', 'Schau auf beide Schilder.'], antworten: ['Ja', 'Nein'], richtig: 1,
    hilfe: 'Du kommst auf dem Zusatzzeichen von unten. Ist die Linie dort dick oder dünn?',
    genau: 'Deine Straße hat auf dem Zusatzzeichen eine dünne Linie. Du musst die anderen vorlassen.',
    ort: 'kreuzung', bauen: kreuzung(FUCHS_WARTET), kamera: () => HOCH, anfahrt: heran(-15, HALT), danach: b => verlauf(b, 'o', 'n')
  };
  A.vorfahrt = {
    schild: ['301'], name: 'Vorfahrt', frage: ['Wer hat Vorfahrt?', 'Das rote Auto kommt von rechts.'], antworten: ['Das rote Auto', 'Ich'], richtig: 1,
    hilfe: 'Der breite Pfeil auf dem Schild ist deine Straße. Was bedeutet das für dich?',
    genau: 'Der breite Pfeil zeigt: Du hast an dieser Kreuzung Vorfahrt.',
    ort: 'kreuzung', bauen: kreuzung({ w: ['301'], o: ['301'], n: ['205'], s: ['205'] }), kamera: () => HOCH, anfahrt(s, t) { heran(-15, -9.6)(s, t); autoVonRechts(s, misch(17, 9.4, bremsen(t))); },
    danach: b => fuchsZuerst(b, -9.6), foto(s) { s.schilder({ w: ['301'], o: ['301'], n: ['205'], s: ['205'] }); s.linien(); s.fuchsNach(-9.6, SPUR); autoVonRechts(s); return Object.assign({}, HOCH, { breit: 1.4 }); }
  };
  const KREUZ = s => { for (const [x, z, d] of [[-9, 4, -90], [9, -4, 90], [-4, -9, 180], [4, 9, 0]]) s.schild(['102'], x, z, d); };
  A.rechtsVorLinks = {
    schild: ['102'], name: 'Kreuzung mit Rechts vor Links', frage: ['Wer hat Vorfahrt?', 'Das rote Auto kommt von rechts.'], antworten: ['Das rote Auto', 'Ich'], richtig: 0,
    hilfe: 'Das Kreuz bedeutet: An dieser Kreuzung gilt Rechts vor Links. Woher kommt das Auto?',
    genau: 'An dieser Kreuzung gilt Rechts vor Links. Das Auto kommt von rechts und fährt zuerst.',
    ort: 'kreuzung', bauen: KREUZ, kamera: () => HOCH, anfahrt(s, t) { heran(-15, HALT)(s, t); autoVonRechts(s, misch(17, 9.4, bremsen(t))); },
    async danach(b) { await b.lauf(2.6, t => autoVonRechts(b.s, misch(9.4, -18, losfahren(t) * 0.6 + t * 0.4))); await fuchsFaehrt(b, HALT, 14, 3.4); },
    foto(s) { KREUZ(s); s.fuchsNach(HALT, SPUR); autoVonRechts(s); return Object.assign({}, HOCH, { breit: 1.4 }); }
  };

  // ---------- Runde 3
  const ZWEI_WEGE = ['Auf demselben Weg', 'Auf eigenen Seiten'], WO = ['Wo fahren Räder und wo gehen Fußgänger?', 'Schau genau auf das Schild.'];
  const WEGE = { gemeinsam: { z: RADWEG.von + 0.95, schild: 7.55, leute: 5.9 }, getrennt: { z: RADSPUR, schild: 8.95, leute: 7.2 } };
  const wegBauen = (art, zeichen, leute = WEGE[art].leute) => s => { s.zeigeWeg(art); s.schild([zeichen], 0.6, WEGE[art].schild, -90); menschen(s, leute); };
  const heranfahren = (b, z) => { b.s.fuchs.visible = true; return b.lauf(2.6, t => { b.s.fuchsNach(misch(-11, -3.2, bremsen(t)), z, 0.16); gehen(b.s, 1.6 + 2.4 * t); }); };
  const nurMenschen = (s, t) => { s.fuchs.visible = false; s.fuchsNach(-11, SPUR); gehen(s, 1.6 * bremsen(t)); };
  const wegfoto = (art, zeichen) => s => { wegBauen(art, zeichen)(s); s.fuchsNach(-3.4, WEGE[art].z, 0.16); return Object.assign({}, WEGBLICK, { z: art === 'getrennt' ? 6.6 : 6.2, halb: 3.35, breit: 0.8 }); };
  A.gemeinsam = {
    schild: ['240'], name: 'Gemeinsamer Geh- und Radweg', frage: WO, antworten: ZWEI_WEGE, richtig: 0,
    hilfe: 'Der weiße Strich liegt waagrecht. Er teilt den Weg nicht in zwei Seiten.',
    genau: 'Räder und Fußgänger benutzen denselben Weg. Nimm Rücksicht und fahre langsam an Fußgängern vorbei.',
    ort: 'weg', bauen: wegBauen('gemeinsam', '240'), kamera: mitfahren(WEGBLICK, 5), anfahrt: nurMenschen, danach: b => heranfahren(b, WEGE.gemeinsam.z), foto: wegfoto('gemeinsam', '240')
  };
  A.getrennt = {
    schild: ['241-30'], name: 'Getrennter Geh- und Radweg', frage: WO, antworten: ZWEI_WEGE, richtig: 1,
    hilfe: 'Der weiße Strich steht senkrecht. Er trennt das Fahrrad von den Fußgängern.',
    genau: 'Räder und Fußgänger haben eigene Seiten. Das Schild zeigt, wer auf welche Seite gehört.',
    ort: 'weg', bauen: wegBauen('getrennt', '241-30'), kamera: mitfahren(WEGBLICK, 5), anfahrt: nurMenschen, danach: b => heranfahren(b, RADSPUR), foto: wegfoto('getrennt', '241-30')
  };
  A.getrenntSeite = {
    schild: ['241-30'], karte: 'rechts', name: 'Getrennter Geh- und Radweg', frage: ['Wo fährst du?', 'Tippe auf die richtige Stelle.'], tippen: true, richtig: 'rad',
    hilfe: 'Schau, auf welcher Seite des Schildes das Fahrrad ist.',
    genau: 'Auf dem Schild ist das Fahrrad links. Deshalb fährst du auf der linken Seite des Weges.',
    ort: 'weg', bauen(s) { wegBauen('getrennt', '241-30')(s); s.feld('strasse', 1.4, 1.65, 4.6, 2.7, 0.06); s.feld('rad', 1.4, RADSPUR, 4.6, 1.75, 0.17); s.feld('geh', 1.4, 7.5, 4.6, 2.05, 0.17); },
    kamera: () => Object.assign({}, WEGBLICK, { y: 0.9, z: 5.6, el: 19, halb: 3 }), anfahrt: nurMenschen, async danach(b) { b.s.feldStand('strasse', 'weg'); b.s.feldStand('geh', 'weg'); b.s.feldStand('rad', 'gelb'); await b.pause(0.5); await heranfahren(b, RADSPUR); }
  };
  const DARFST = 'Darfst du hier mit dem Rad fahren?';
  const radweg = s => { s.zeigeWeg('rad'); s.schild(['237'], 0.6, 6.6, -90); }, verbot = s => { s.zeigeWeg('geh'); s.schild(['254'], 0.6, 3.75, -90); };
  A.radweg = {
    schild: ['237'], name: 'Radweg', frage: [DARFST, 'Du bist auf dem roten Weg.'], antworten: ['Ja', 'Nein'], richtig: 0,
    hilfe: 'Das Schild ist blau und zeigt nur ein Fahrrad. Für wen ist der Weg?',
    genau: 'Das ist ein Radweg. Bei diesem Schild musst du ihn benutzen.',
    ort: 'weg', bauen: radweg, kamera: mitfahren(Object.assign({}, WEGBLICK, { z: 5 }), 6), anfahrt(s, t) { s.fuchsNach(misch(-9.6, -3.6, bremsen(t)), RADSPUR, 0.16); },
    danach: b => b.lauf(4, t => b.s.fuchsNach(misch(-3.6, 26, losfahren(t)), RADSPUR, 0.16)), foto(s) { radweg(s); s.fuchsNach(-3.6, RADSPUR, 0.16); return Object.assign({}, WEGBLICK, { z: 5, halb: 3.2, breit: 0.8 }); }
  };
  A.verbot = {
    schild: ['254'], name: 'Verbot für Radverkehr', frage: [DARFST, 'Du bist auf der Straße.'], antworten: ['Ja', 'Nein'], richtig: 1,
    hilfe: 'Das Schild ist rund und hat einen roten Rand. So sehen viele Verbotsschilder aus.',
    genau: 'Auf dieser Straße ist Radfahren verboten. Du darfst dein Rad auf dem Gehweg schieben.',
    ort: 'weg', bauen: verbot, kamera: mitfahren(STRASSENBLICK, 6), anfahrt: heran(-9.6, -3.6), danach: b => b.pause(0.3),
    foto(s) { verbot(s); s.fuchsNach(-3.6, SPUR); return Object.assign({}, STRASSENBLICK, { halb: 3.2, breit: 0.8 }); }
  };
  A.gehweg = {
    schild: ['239'], name: 'Gehweg', frage: ['Für wen ist dieser Weg?', 'Schau genau auf das Schild.'], antworten: ['Für Radfahrer', 'Für Fußgänger'], richtig: 1,
    hilfe: 'Wen siehst du auf dem Schild?',
    genau: 'Das ist ein Gehweg. Kinder dürfen dort bis zum zehnten Geburtstag mit dem Rad fahren.',
    ort: 'weg', bauen(s) { s.zeigeWeg('geh'); s.schild(['239'], 0.6, 6.95, -90); menschen(s, 5); }, kamera: mitfahren(Object.assign({}, WEGBLICK, { z: 5.3 }), 5), anfahrt: nurMenschen, danach: b => b.lauf(2.4, t => gehen(b.s, 1.6 + 2.4 * t))
  };
  A.einfahrt = {
    schild: ['267'], name: 'Verbot der Einfahrt', frage: ['Darfst du hier geradeaus weiterfahren?', 'Das Schild steht auf der anderen Seite der Kreuzung.'], antworten: ['Ja', 'Nein'], richtig: 1,
    hilfe: 'Der rote Kreis mit dem weißen Balken ist ein Verbotsschild.',
    genau: 'Hier darf niemand hineinfahren, auch nicht mit dem Rad. Die Autos kommen dir entgegen.',
    ort: 'kreuzung', bauen(s) { s.linien('ns'); for (let x = -8.1; x > -90; x -= 9) s.streifen(3, 0.14, x, 0); s.schild(['267'], 6.3, 4, -90); s.schild(['267'], 6.3, -4, -90); },
    kamera: () => Object.assign({}, HOCH, { x: -0.6, y: 0.6, el: 20, halb: 6 }), anfahrt: heran(-14, HALT),
    danach: b => b.lauf(4.6, t => b.s.autoNach(misch(34, -26, t), -1.65, 180))
  };

  // ---------- Runde 4
  A.zebrastreifen = {
    schild: ['350-10'], name: 'Zebrastreifen', frage: ['Wer darf zuerst?', 'Das Kind möchte über die Straße gehen.'], antworten: ['Das Kind', 'Ich'], richtig: 0,
    hilfe: 'Das Schild zeigt einen Fußgänger auf einem Zebrastreifen. Wen musst du vorlassen?',
    genau: 'Am Zebrastreifen haben Fußgänger Vorrang. Halte an und lass das Kind über die Straße gehen.',
    ort: 'weg', bauen(s) { s.zeigeWeg('geh', false); s.zebra(4); s.flaeche(4, 1, '#f3e3c3', 4, 3.75, 0.14, s.extra); s.kind = s.person(4, 4.6, { k: 0.78, jacke: '#f0a63a', tasche: '#2f7fa8', haar: '#3a2a20', dreh: 90, schritt: 0 }); },
    kamera: mitfahren(Object.assign({}, STRASSENBLICK, { x: 1.4, y: 0.8, z: 2, el: 19, halb: 3.7 }), 5), anfahrt: heran(-9, -2.4),
    async danach(b) { await b.lauf(3.8, t => { const k = b.s.kind; k.g.position.z = misch(4.6, -4.9, t); k.g.position.y = Math.abs(k.g.position.z) < 3.25 ? 0.04 : 0.13; k.gehen(t < 1 ? t * 30 : 0); }); await fuchsFaehrt(b, -2.4, 20, 3.4); }
  };
  A.kreisverkehr = {
    schild: ['205', '215'], karte: 'rechts', name: 'Kreisverkehr', frage: ['Wer hat Vorfahrt?', 'Das rote Auto fährt schon im Kreisverkehr.'], antworten: ['Das rote Auto', 'Ich'], richtig: 0,
    hilfe: 'Schau auf das obere Schild. Es steht an deiner Straße.',
    genau: 'Wer im Kreisverkehr fährt, hat Vorfahrt. Du wartest und fährst dann nach rechts hinein.',
    ort: 'kreisel', bauen(s) { s.schilder(); }, kamera: () => ({ x: -9.5, y: 0, z: 0.4, az: -90, el: 34, halb: 8.6, fov: 36, breit: 1.6 }),
    anfahrt(s, t) { heran(-24, -16.4)(s, t); const p = s.imKreis(misch(82, 122, bremsen(t))); s.autoNach(p.x, p.z, p.richtung); },
    async danach(b) {
      const weg = [[-16.4, SPUR], [-14.2, 1.9], [-12.2, 3], [-10.6, 4.7], ...[210, 222, 235, 248, 262, 276].map(w => { const p = b.s.imKreis(w, 10.4); return [p.x, p.z]; })], k = new global.THREE.CatmullRomCurve3(weg.map(([x, z]) => new global.THREE.Vector3(x, 0, z)));
      const auto = w => { const p = b.s.imKreis(w); b.s.autoNach(p.x, p.z, p.richtung); }; await b.lauf(3, t => auto(misch(122, 236, t * 0.6 + losfahren(t) * 0.4)));
      await b.lauf(3.6, t => { auto(misch(236, 400, t)); const p = k.getPointAt(weich(t)), d = k.getTangentAt(weich(t)); b.s.fuchsNach(p.x, p.z, 0.05, Math.atan2(-d.z, d.x)); });
    }
  };
  A.einbahn = {
    schild: ['220-10'], karte: 'rechts breit', name: 'Einbahn\u00adstraße', frage: ['In welche Straße darfst du abbiegen?', 'Tippe auf die richtige Straße.'], tippen: true, richtig: 'links',
    hilfe: 'Der Pfeil zeigt die einzige erlaubte Fahrtrichtung.',
    genau: 'In einer Einbahnstraße dürfen alle nur in die Richtung des Pfeils fahren. Hier ist das links.',
    ort: 'kreuzung', bauen(s) { s.linien('wo'); s.schild(['220-10'], 4.3, 4.3, -90); s.schild(['220-10'], 4.3, -4.3, -90); s.schild(['267'], -4, 7.4, 180); s.schild(['267'], 4, 7.4, 180); s.feld('links', 0, -11, 5.6, 6.6); s.feld('rechts', 0, 11, 5.6, 6.6); },
    kamera: () => HOCH, anfahrt: heran(-16, -10.6), async danach(b) { b.s.feldStand('rechts', 'weg'); b.s.feldStand('links', 'gelb'); b.s.autoNach(1.65, 26, 90); await b.lauf(4, t => b.s.autoNach(1.65, misch(26, -24, t), 90)); }
  };
  A.schritt = {
    schild: ['325.1'], name: 'Verkehrs\u00adberuhigter Bereich', frage: ['Wie schnell darfst du hier fahren?', 'Ein Kind spielt auf der Straße.'], antworten: ['So schnell wie ein Auto', 'So langsam wie ein Fußgänger'], richtig: 1,
    hilfe: 'Auf dem Schild siehst du ein spielendes Kind auf der Straße. Wie fährst du dort?',
    genau: 'Hier fahren alle Schrittgeschwindigkeit, also so langsam wie ein Fußgänger. Kinder dürfen überall spielen.',
    ort: 'weg', bauen(s) { s.zeigeWeg('spiel'); s.schild(['325.1'], 0.6, 4.9, -90); s.kind = s.person(6.4, 0.4, { k: 0.74, y: 0.05, jacke: '#d9574f', haar: '#3a2a20', dreh: 200, schritt: 0.8 }); s.rund = s.ball(5.5, 0.9); },
    kamera: mitfahren(Object.assign({}, STRASSENBLICK, { z: 2.6, y: 1.3 }), 5), anfahrt: heran(-8.6, -3.6), danach: b => b.lauf(4, t => { b.s.fuchsNach(misch(-3.6, 1.2, t), SPUR + 0.8 * weich(t)); b.s.rund.position.set(misch(5.5, 8.6, bremsen(t)), 0.2, misch(0.9, -2, bremsen(t))); })
  };
  A.baustelle = {
    schild: ['123'], name: 'Baustelle', frage: ['Womit musst du hier rechnen?', 'Schau genau auf das Schild.'], antworten: ['Mit Kindern auf der Straße', 'Mit einer Baustelle'], richtig: 1,
    hilfe: 'Der Mensch auf dem Schild arbeitet mit einer Schaufel.',
    genau: 'Das Schild warnt dich vor einer Baustelle. Fahre langsam und achte auf Hindernisse.',
    ort: 'weg', bauen(s) { s.zeigeWeg('geh'); s.schild(['123'], 0.6, 3.75, -90); }, kamera: mitfahren(STRASSENBLICK, 6), anfahrt: heran(-9.6, -3.6),
    async danach(b) { b.s.baustelle(27); await b.lauf(4.4, t => { const w = 20 * weich(t); b.s.fuchsNach(-3.6 + w, SPUR); b.kamera(Object.assign({}, STRASSENBLICK, { x: STRASSENBLICK.x + w + 2 * weich(t), halb: misch(3.1, 3.9, weich(t)) })); }); }
  };

  // ---------- Runden. Eine Gruppe wird gemischt, danach kommt der Vergleich
  const v = (links, rechts, text, l, r) => ({ bilder: [[links, l], [rechts, r]], text });
  global.RadlSchilderAufgaben = {
    A,
    RUNDEN: [
      { name: 'Anhalten oder nicht?', gruppen: [
        { mischen: ['gewaehren', 'stopp'], vergleich: v('gewaehren', 'stopp', 'Bei beiden Schildern haben die anderen Vorfahrt. Am Stoppschild musst du immer anhalten, auch wenn niemand kommt.', 'Anhalten, wenn jemand kommt', 'Immer anhalten') }, { folge: ['gewaehrenAuto'] }] },
      { name: 'Wer hat Vorfahrt?', gruppen: [
        { folge: ['vorfahrtstrasse', 'abknickendLinks', 'abknickendAuto', 'abknickendRechts'], vergleich: v('abknickendLinks', 'abknickendRechts', 'Die dicke Linie auf dem Zusatzzeichen zeigt dir, wohin die Vorfahrtstraße führt. Du kommst immer von unten.', 'Nach links', 'Nach rechts') }, { folge: ['abknickendWarten'] },
        { mischen: ['vorfahrt', 'rechtsVorLinks'], vergleich: v('vorfahrt', 'rechtsVorLinks', 'Beim Schild mit dem breiten Pfeil hast du an dieser Kreuzung Vorfahrt. Beim Schild mit dem Kreuz gilt Rechts vor Links.', 'Du fährst zuerst', 'Wer von rechts kommt, fährt zuerst') }] },
      { name: 'Wo darf ich fahren?', gruppen: [
        { mischen: ['gemeinsam', 'getrennt'], vergleich: v('gemeinsam', 'getrennt', 'Waagrechter Strich: Alle benutzen denselben Weg. Senkrechter Strich: Räder und Fußgänger haben eigene Seiten.', 'Derselbe Weg für alle', 'Eigene Seiten') }, { folge: ['getrenntSeite'] },
        { mischen: ['radweg', 'verbot'], vergleich: v('radweg', 'verbot', 'Beide Schilder zeigen ein Fahrrad. Blau bedeutet: Hier musst du fahren. Der rote Rand bedeutet: Radfahren verboten.', 'Hier musst du fahren', 'Hier darfst du nicht fahren') }, { mischen: ['gehweg', 'einfahrt'] }] },
      { name: 'Alles gemischt', wiederholen: true, gruppen: [{ mischen: ['zebrastreifen', 'kreisverkehr', 'einbahn', 'schritt', 'baustelle'] }] }
    ]
  };
})(window);
