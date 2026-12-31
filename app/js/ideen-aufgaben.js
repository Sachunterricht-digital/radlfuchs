/* Freies Feld, „Ideen für eine Übung“: die Aufgaben je Straße. Nur Texte und Prüfungen, gezeichnet wird in ideen.js.
   titel, kurz    stehen auf der Karte in der Auswahl
   frage          steht auf der gewählten, schwarzen Karte
   schritte       was aufgestellt wird. da(p) gibt zurück, was schon richtig steht (Liste) oder null.
                  rat(p, d) gibt einen Satz zurück, wenn das eben abgelegte Ding d zwar gemeint, aber noch nicht richtig ist
   rasten(p, d)   Stelle [x, y], an die ein ungefähr richtig abgelegter Fußgänger rückt, sonst null. So geht er rechtzeitig los
   gesehen(p)     ist passiert, worum es in der Frage geht? Erst dann gibt es den Knopf „Erklärung“
   erklaerung     muss für jede Aufstellung stimmen, die da(p) gelten lässt. Das prüft werkzeuge/ideen-pruefen.js
   Fachlich: StVO § 8 (Vorfahrt, Kreisverkehr), § 9 Absatz 3 (Abbiegen), § 6 (Hindernis), § 25 Absatz 3 und § 26 (Fußgänger), § 37 Absatz 1 (Ampel vor Schildern), § 41 (Zeichen 205, 206) */
(function (global) {
  'use strict';
  const NORD = 0, OST = 1, SUED = 2, WEST = 3, LINKS = -1, GERADE = 0, RECHTS = 1;
  const suche = (p, typ, passt = () => true) => { const d = p.dinge.find(d => d.typ === typ && !d.fest && !d.zieht && passt(d)); return d ? [d] : null; };
  const wort = { fuchs: 'Der Radlfuchs', auto: 'Das Auto', rad: 'Der Radfahrer' }, wen = { fuchs: 'den Radlfuchs', auto: 'das Auto', rad: 'den Radfahrer' };
  const UMDREHEN = (typ, wovon) => `${wort[typ]} fährt hier von ${wovon} weg. Tippe auf „Drehen“`;
  // Ein Fahrzeug, das auf einer bestimmten Straße zur Kreuzung fährt. wege: welche Richtungen gelten, sonst sagt richtung, was zu tun ist
  function fahrzeug(text, typ, arm, wege, richtung, mehr = () => true, sonst = null) {
    return {
      text, typ, da: p => suche(p, typ, d => d.arm === arm && d.seite === 'rein' && wege.includes(d.wunsch) && mehr(d)),
      rat(p, d) { if (d.typ !== typ || d.arm !== arm) return null; if (d.seite !== 'rein') return UMDREHEN(typ, p.sz.kreis ? 'dem Kreisverkehr' : 'der Kreuzung'); return !wege.includes(d.wunsch) ? text.includes('Tippe') ? null : richtung : mehr(d) ? null : sonst; }
    };
  }
  // Auf der geraden Straße: richtung 1 fährt nach rechts, -1 nach links
  const strasse = (text, typ, passt, rat) => ({ text, typ, da: p => suche(p, typ, d => passt(p, d)), rat: (p, d) => d.typ === typ && !passt(p, d) ? rat(p, d) : null });
  const schild = (text, nr, passt, rat) => ({ text, typ: nr, da: p => suche(p, nr, d => passt(p, d)), rat: (p, d) => d.typ === nr && !passt(p, d) ? rat : null });
  const vonUnten = (wege = [GERADE], richtung = 'Der Radlfuchs soll geradeaus fahren. Tippe auf „Geradeaus“', text = 'Stelle den Radlfuchs auf die untere Straße.') => fahrzeug(text, 'fuchs', SUED, wege, richtung);
  const fuchs = p => p.dinge.find(d => d.typ === 'fuchs'), weg = d => !d || d.stand === 'weg';
  const durch = (d, passt) => weg(d) || !!d.u && [...d.u.durch].some(t => passt(t) && d.u.s + d.u.typ.laenge / 2 > t.s + 1);
  const eingefahren = p => durch(fuchs(p), t => t.knoten === 'S'); // der Fuchs ist in der Kreuzung oder im Kreis

  const AUFGABEN = {
    kreuzung: [
      { id: 'rechts-vor-links', titel: 'Rechts vor links', kurz: 'An der Kreuzung stehen keine Schilder', frage: 'Wer fährt zuerst? Vermute.',
        schritte: [vonUnten(), fahrzeug('Stelle ein Auto auf die rechte Straße.', 'auto', OST, [LINKS, GERADE, RECHTS])], gesehen: eingefahren,
        erklaerung: 'Das Auto fährt zuerst, denn es kommt von rechts. An einer Kreuzung ohne Schilder und ohne Ampel gilt rechts vor links.' },
      { id: 'links-abbiegen', titel: 'Links abbiegen', kurz: 'Ein Auto kommt dem Radlfuchs entgegen', frage: 'Muss der Radlfuchs warten? Vermute.',
        schritte: [vonUnten([LINKS], 'Der Radlfuchs soll links abbiegen. Tippe auf „Links“', 'Stelle den Radlfuchs auf die untere Straße. Tippe auf „Links“.'), fahrzeug('Stelle ein Auto auf die obere Straße.', 'auto', NORD, [GERADE, RECHTS], 'Das Auto soll geradeaus fahren. Tippe auf „Geradeaus“')], gesehen: eingefahren,
        erklaerung: 'Ja, der Radlfuchs lässt das Auto zuerst fahren. Wer links abbiegt, muss auf den Gegenverkehr warten.' },
      { id: 'stoppschild', titel: 'Stoppschild', kurz: 'Ein Auto kommt von links', frage: 'Wer fährt zuerst? Vermute.',
        schritte: [schild('Stelle das Stoppschild an die untere Straße.', '206', (p, d) => p.schildAn(SUED) === '206', 'Das Stoppschild gehört an die untere Straße'), vonUnten(), fahrzeug('Stelle ein Auto auf die linke Straße.', 'auto', WEST, [LINKS, GERADE], 'Das Auto soll geradeaus fahren. Tippe auf „Geradeaus“')], gesehen: eingefahren,
        erklaerung: 'Das Auto fährt zuerst, denn es hat Vorfahrt. Am Stoppschild muss der Radlfuchs immer anhalten. Rechts vor links gilt hier nicht.' }
    ],
    einmuendung: [
      { id: 'ohne-schilder', titel: 'Einmündung ohne Schilder', kurz: 'Von unten kommt ein Auto', frage: 'Der Radlfuchs fährt geradeaus. Muss er warten? Vermute.',
        schritte: [fahrzeug('Stelle den Radlfuchs auf die linke Straße.', 'fuchs', WEST, [GERADE], 'Der Radlfuchs soll geradeaus fahren. Tippe auf „Geradeaus“'), fahrzeug('Stelle ein Auto auf die untere Straße.', 'auto', SUED, [LINKS, RECHTS])], gesehen: eingefahren,
        erklaerung: 'Ja, der Radlfuchs lässt das Auto zuerst fahren. Auch an einer Einmündung ohne Schilder gilt rechts vor links. Das Auto kommt von rechts.' },
      { id: 'rechts-abbiegen', titel: 'Rechts abbiegen', kurz: 'Ein Fußgänger will über die Straße gehen', frage: 'Wer hat Vorrang? Vermute.',
        schritte: [fahrzeug('Stelle den Radlfuchs auf die linke Straße. Tippe auf „Rechts“.', 'fuchs', WEST, [RECHTS], 'Der Radlfuchs soll rechts abbiegen. Tippe auf „Rechts“'),
          { text: 'Stelle einen Fußgänger links neben die untere Straße.', typ: 'fuss', da: p => suche(p, 'fuss', d => d.x < 0 && d.tore.some(t => t.arm === SUED && t.art === 'furt')), rat: () => null }],
        rasten: (p, d) => d.wx > -100 && d.wx < -15 && d.wy > 20 && d.wy < 170 ? [-45, 62] : null, gesehen: eingefahren,
        erklaerung: 'Der Fußgänger hat Vorrang. Beim Abbiegen musst du auf Fußgänger warten, die über die neue Straße gehen.' },
      { id: 'ampel-und-stoppschild', titel: 'Ampel und Stoppschild', kurz: 'Beide stehen an derselben Straße', frage: 'Muss der Radlfuchs am Stoppschild anhalten? Vermute.',
        schritte: [{ text: 'Stelle die Ampel an die untere Straße. Tippe auf „Grün“.', typ: 'ampel', da: p => p.farbe(SUED) === 'gruen' && !p.ampel.auto ? suche(p, 'ampel') : null, rat: () => null },
          schild('Stelle das Stoppschild an dieselbe Straße.', '206', (p, d) => p.schildAn(SUED) === '206', 'Das Stoppschild gehört an die untere Straße'), vonUnten([LINKS, RECHTS])], gesehen: eingefahren,
        erklaerung: 'Nein, bei Grün darf der Radlfuchs fahren. Die Ampel gilt vor den Schildern. Ist die Ampel aus, gilt das Stoppschild.' }
    ],
    kreisverkehr: [
      { id: 'handzeichen', titel: 'Handzeichen geben', kurz: 'Der Radlfuchs fährt hinein und wieder hinaus', frage: 'Wann gibt der Radlfuchs Handzeichen? Beobachte.',
        schritte: [vonUnten([LINKS], 'Der Radlfuchs soll fast ganz herumfahren. Tippe auf „3. Ausfahrt“', 'Stelle den Radlfuchs auf die untere Straße. Tippe auf „3. Ausfahrt“.')], gesehen: p => { const f = fuchs(p); return weg(f) || !!f.u && f.u.zeichen === 1; },
        erklaerung: 'Vor seiner Ausfahrt gibt der Radlfuchs rechts Handzeichen. Beim Einfahren gibt er kein Handzeichen.' },
      { id: 'einfahren', titel: 'In den Kreisverkehr einfahren', kurz: 'Ein Auto kommt von links', frage: 'Muss der Radlfuchs warten? Vermute.',
        schritte: [Object.assign(vonUnten([LINKS, GERADE, RECHTS], '', 'Stelle den Radlfuchs unten vor den Zebrastreifen.'), { da: p => suche(p, 'fuchs', d => d.arm === SUED && d.seite === 'rein' && d.r > 148),
          rat: (p, d) => d.typ !== 'fuchs' || d.arm !== SUED ? null : d.seite !== 'rein' ? UMDREHEN('fuchs', 'dem Kreisverkehr') : d.r > 148 ? null : 'Der Radlfuchs ist schon über den Zebrastreifen gefahren. Stelle ihn davor' }),
        fahrzeug('Stelle ein Auto auf die linke Straße.', 'auto', WEST, [LINKS, GERADE], 'Das Auto soll am Radlfuchs vorbeifahren. Tippe auf „2. Ausfahrt“', d => d.r < 200, 'Stelle das Auto näher an den Kreisverkehr')], gesehen: eingefahren,
        erklaerung: 'Ja, das Auto ist schon im Kreisverkehr und hat Vorfahrt. Das zeigen dir die Schilder an der Einfahrt.' },
      { id: 'ausfahren', titel: 'Den Kreisverkehr verlassen', kurz: 'An der Ausfahrt geht ein Fußgänger über die Straße', frage: 'Wo hält der Radlfuchs an? Vermute.',
        schritte: [vonUnten([RECHTS], 'Der Radlfuchs soll gleich wieder hinausfahren. Tippe auf „1. Ausfahrt“', 'Stelle den Radlfuchs auf die untere Straße. Tippe auf „1. Ausfahrt“.'),
          { text: 'Stelle einen Fußgänger oben an den rechten Zebrastreifen.', typ: 'fuss', da: p => suche(p, 'fuss', d => d.y < 0 && d.tore.some(t => t.arm === OST && t.art === 'zebra')), rat: (p, d) => d.typ === 'fuss' && d.y > 0 && d.tore.some(t => t.arm === OST) ? 'Der Fußgänger soll auf der oberen Seite stehen. Tippe auf „Drehen“' : null }],
        rasten: (p, d) => d.wx > 40 && d.wy > -d.wx - 40 && d.wy < -8 ? [135, -44] : null, gesehen: p => durch(fuchs(p), t => t.zebra === OST && !t.herein),
        erklaerung: 'Der Radlfuchs hält in der Ausfahrt vor dem Zebrastreifen an. Dort hat der Fußgänger Vorrang.' }
    ],
    gerade: [
      { id: 'zebrastreifen', titel: 'Zebrastreifen', kurz: 'Ein Fußgänger will über die Straße gehen', frage: 'Wer hat Vorrang? Vermute.',
        schritte: [{ text: 'Lege den Zebrastreifen auf die Straße.', typ: 'zebra', da: p => suche(p, 'zebra'), rat: () => null },
          { text: 'Stelle einen Fußgänger an den Zebrastreifen.', typ: 'fuss', da: p => p.finde('zebra') ? suche(p, 'fuss', d => d.tore.some(t => t.art === 'zebra')) : null, rat: () => null },
          strasse('Stelle den Radlfuchs links auf die Straße.', 'fuchs', (p, d) => { const z = p.finde('zebra'); return !!z && d.dir > 0 && d.x < z.r; }, (p, d) => { const z = p.finde('zebra'); return !z ? null : d.dir < 0 && d.x < z.r ? UMDREHEN('fuchs', 'dem Zebrastreifen') : 'Der Radlfuchs soll links vom Zebrastreifen stehen'; })],
        rasten: (p, d) => { const z = p.finde('zebra'); return z ? [z.r, d.wy < 0 ? -46 : 46] : null; }, gesehen: p => durch(fuchs(p), t => t.zebra !== undefined),
        erklaerung: 'Der Fußgänger hat Vorrang. Am Zebrastreifen müssen Fahrräder und Autos anhalten, wenn jemand über die Straße gehen will.' },
      { id: 'ohne-zebrastreifen', titel: 'Straße ohne Zebrastreifen', kurz: 'Ein Auto kommt, ein Fußgänger will hinüber', frage: 'Wer muss warten? Vermute.',
        schritte: [{ text: 'Stelle unten in der Mitte einen Fußgänger an die Straße.', typ: 'fuss', da: p => p.finde('zebra') ? null : suche(p, 'fuss', d => d.y > 0 && Math.abs(d.x) < 110), rat: (p, d) => d.typ !== 'fuss' ? null : d.y < 0 ? 'Der Fußgänger soll unten stehen. Tippe auf „Drehen“' : Math.abs(d.x) < 110 ? null : 'Stelle den Fußgänger weiter in die Mitte' },
          strasse('Stelle ein Auto links auf die Straße.', 'auto', (p, d) => { const f = p.finde('fuss'); return d.dir > 0 && (!f || d.x < f.x - 40); }, (p, d) => d.dir < 0 ? 'Das Auto soll nach rechts fahren. Tippe auf „Drehen“' : 'Stelle das Auto weiter nach links')],
        rasten: (p, d) => [d.wx, d.wy < 0 ? -50 : 50], gesehen: p => { const f = p.finde('fuss'); return weg(f) || f.quert || !f.tore.length; },
        erklaerung: 'Der Fußgänger muss warten, bis die Straße frei ist. Ohne Zebrastreifen haben die Fahrzeuge Vorrang.' },
      { id: 'parkendes-auto', titel: 'Parkendes Auto', kurz: 'Neben dem parkenden Auto ist es eng', frage: 'Wer fährt zuerst vorbei? Vermute.',
        schritte: [{ text: 'Stelle das parkende Auto an den unteren Straßenrand.', typ: 'parkt', da: p => suche(p, 'parkt', d => d.dir > 0), rat: (p, d) => d.typ === 'parkt' && d.dir < 0 ? 'Das parkende Auto gehört an den unteren Straßenrand' : null },
          strasse('Stelle den Radlfuchs links davon auf die Straße.', 'fuchs', (p, d) => { const a = p.finde('parkt'); return !!a && d.dir > 0 && d.x < a.x; }, (p, d) => { const a = p.finde('parkt'); return !a ? null : d.dir < 0 && d.x < a.x ? UMDREHEN('fuchs', 'dem parkenden Auto') : 'Der Radlfuchs soll links vom parkenden Auto stehen'; }),
          strasse('Stelle ein Auto rechts auf die Straße. Es kommt dem Radlfuchs entgegen.', 'auto', (p, d) => { const a = p.finde('parkt'); return !!a && d.dir < 0 && d.x > a.x + 20; }, (p, d) => { const a = p.finde('parkt'); return !a ? null : d.dir > 0 ? 'Das Auto soll dem Radlfuchs entgegenkommen. Tippe auf „Drehen“' : 'Stelle das Auto weiter nach rechts'; })],
        gesehen: p => durch(fuchs(p), t => t.art === 'halt'),
        erklaerung: 'Das Auto fährt zuerst. Das parkende Auto steht auf der Seite des Radlfuchses, deshalb muss er warten. Danach fährt er mit Abstand vorbei.' }
    ],
    uebungsplatz: [
      { id: 'radweg', titel: 'Radweg', kurz: 'Vom Radweg geht es zurück auf die Fahrbahn', frage: 'Was macht der Radlfuchs am Ende des Radwegs? Beobachte.',
        schritte: [{ text: 'Stelle den Radlfuchs auf den roten Radweg.', typ: 'fuchs', da: p => suche(p, 'fuchs', d => d.kante === 'unten-' && d.x < 40 && d.wunsch === GERADE),
          rat: (p, d) => d.typ !== 'fuchs' ? null : d.kante !== 'unten-' || d.x >= 40 ? 'Der rote Radweg ist unten auf dem Platz' : d.wunsch === GERADE ? null : 'Der Radlfuchs soll geradeaus fahren. Tippe auf „Geradeaus“' }],
        gesehen: p => { const f = fuchs(p); return !!f && !!f.u && f.x < -150 && f.x > -215 && f.y > 100 && f.u.zeichen === -1; },
        erklaerung: 'Er gibt links Handzeichen und fährt zurück auf die Fahrbahn. Schau im Verkehr vorher nach hinten und warte, bis die Fahrbahn frei ist.' },
      { id: 'vorfahrt-gewaehren', titel: 'Vorfahrt gewähren', kurz: 'Ein Schild regelt die Einmündung', frage: 'Wer hat Vorfahrt? Vermute.',
        schritte: [schild('Stelle „Vorfahrt gewähren“ an die Einmündung ganz links.', '205', (p, d) => d.knoten === 'L1' && !p.verdeckt(d), 'Das Schild gehört an die Einmündung ganz links'),
          { text: 'Stelle einen Radfahrer vor das Schild.', typ: 'rad', da: p => suche(p, 'rad', d => d.kante === 'hW-'), rat: (p, d) => d.typ !== 'rad' || d.kante !== 'hW+' ? null : UMDREHEN('rad', 'dem Schild') },
          { text: 'Stelle den Radlfuchs links unten auf die Straße. Er fährt nach oben.', typ: 'fuchs', da: p => suche(p, 'fuchs', d => d.kante === 'untenL+' && d.y < 125 && d.wunsch === GERADE), rat: (p, d) => d.typ !== 'fuchs' ? null : d.kante === 'untenL-' ? 'Der Radlfuchs soll nach oben fahren. Tippe auf „Drehen“' : d.kante === 'untenL+' && d.y >= 125 ? 'Stelle den Radlfuchs etwas weiter nach oben' : d.kante === 'untenL+' && d.wunsch !== GERADE ? 'Der Radlfuchs soll geradeaus fahren. Tippe auf „Geradeaus“' : null }],
        gesehen: p => { const r = p.dinge.find(d => d.typ === 'rad'); return !!r && !!r.folge && (r.folge[0] !== 'hW-' || durch(r, t => t.knoten === 'L1')); },
        erklaerung: 'Der Radlfuchs hat Vorfahrt, der Radfahrer muss ihn vorbeilassen. Ohne das Schild gilt rechts vor links. Dann hätte der Radfahrer Vorfahrt.' },
      { id: 'rundfahrt', titel: 'Rundfahrt', kurz: 'Lenke den Radlfuchs über den ganzen Platz', frage: 'Tippe unterwegs auf den Radlfuchs und wähle die Richtung.', fahrt: true,
        schritte: [{ text: 'Stelle den Radlfuchs und zwei Radfahrer auf den Platz.', da: p => { const l = p.dinge.filter(d => d.typ === 'rad' && !d.zieht), f = suche(p, 'fuchs'); return f && l.length > 1 ? [...f, ...l] : null; }, rat: () => null }],
        ziele: [['Fahre über die Ampelkreuzung.', f => Math.hypot(f.x + 130, f.y) < 24], ['Fahre durch den Kreisverkehr.', f => Math.hypot(f.x - 110, f.y) < 62], ['Fahre über den Radweg.', f => !!f.folge && f.folge[0] === 'unten-' && f.x < -60]],
        erklaerung: 'Geschafft. Der Radlfuchs ist über die Ampelkreuzung, durch den Kreisverkehr und über den Radweg gefahren.' }
    ]
  };

  // Was steht schon richtig? { fertig: [ja/nein je Schritt], alle, zuviel: steht noch etwas da, das nicht zur Aufgabe gehört }
  function stand(p, a) {
    const funde = a.schritte.map(s => s.da(p)), gemeint = new Set(funde.flatMap(f => f || []));
    return { fertig: funde.map(f => !!f), alle: funde.every(Boolean), zuviel: !a.fahrt && p.dinge.some(d => !d.fest && !gemeint.has(d)) };
  }
  global.RadlIdeen = { AUFGABEN, stand };
})(typeof window !== 'undefined' ? window : globalThis);
