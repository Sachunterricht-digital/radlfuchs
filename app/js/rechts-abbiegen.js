/* Station 8 Rechts abbiegen. Hier stehen Texte und Ablauf. Motor ist gefuehrt.js, Rahmen station.js, Einmündung und Ampelkreuzung rechts-szene.js.
   Kern: Rechtsabbiegen wirkt leicht, aber Fußgänger in der neuen Straße gehen vor. Manche sind neben dem Fuchs und wollen in dieselbe Richtung. Darum der Blick rechts nach hinten.
   Typischer Fehler: Wer ein Handzeichen gibt, glaubt, dass die anderen warten.
   Zwei Teile, frei wählbar am Wegweiser:
   1 Ruhige Straße    kurze Animation, dann die sechs Schritte als ruhige Bilder (schritte.js), dann sieben Stopps an einer Einmündung ohne Schilder. Stopp 1 bis 4 sind eine Fahrt, Stopp 5 bis 7 drei andere Fälle.
                      Stopp 3 und 5 unterscheiden sich nur darin, wohin die Joggerin läuft. Das ist immer am Bild zu sehen: Sie ist schon auf der Straße oder schon an der Ecke vorbei.
                      Stopp 7 ist der Grenzfall: Jemand steht an der Ecke, wohin er möchte, weiß niemand. Im Zweifel wartet der Fuchs
   2 Ampelkreuzung    Fuchs und Fußgänger haben zugleich Grün. Danach entscheiden die SuS jeden Schritt selbst. Die ersten vier Durchgänge werden schrittweise schwerer, danach entscheidet der Zufall
   Fachlich: StVO § 9 Absatz 1 (rechtzeitig ankündigen, möglichst weit rechts einordnen, auf nachfolgenden Verkehr achten), Absatz 3 (auf Fußgänger besonders Rücksicht nehmen, wenn nötig warten), § 37 (Ampel).
   Handzeichen vor dem Bogen, im Bogen beide Hände am Lenker. Der Fuchs wartet am Anfang des Bogens, an der Ampelkreuzung also zwischen den beiden Furten.
   Vor dem Abbiegen schaut er noch einmal nach hinten (§ 9 Absatz 1 Satz 4): Seit dem ersten Blick ist Zeit vergangen. Der tote Winkel ist Station 13, der grüne Pfeil Station 7.
   Eine falsche Antwort endet nie im Unfall: Der Fuchs bleibt, wo er ist. */
(function () {
  'use strict';
  const { RECHTS: F, SPUR, HALT, HALT_X } = RadlRechts.MASSE, { BOGEN, beiX, Weg } = RadlRechts, $ = id => document.getElementById(id);

  // ---------- Texte
  const NOCHMAL = 'Schau noch einmal genau hin.', GENAU = 'Genau.', WARTEN = 'Muss der Fuchs noch warten?', NAECHST = 'Was macht er als Nächstes?', ZUSCHAUEN = 'Schau zu, wie der Fuchs nach rechts abbiegt.';
  const SCHRITTE = [...document.querySelectorAll('#merksatz li')].map(e => e.textContent); // eine Quelle für Merksatz und Bilder
  const TEXT = {
    // Teil 1
    film: { stopp: 'Zum Anfang', frage: ['Der Fuchs möchte nach rechts abbiegen.', ZUSCHAUEN],
      schaut: ['Er schaut rechts nach hinten.', ZUSCHAUEN], arm: ['Er gibt rechtzeitig ein Handzeichen nach rechts.', ZUSCHAUEN], bremst: ['Er nimmt beide Hände an den Lenker und bremst.', ZUSCHAUEN], vorfahrt: ['Er beachtet die Vorfahrt.', 'Hier gilt rechts vor links. Deshalb schaut er in die neue Straße.'],
      wartet: ['Er lässt die Joggerin zuerst über die Straße.', ZUSCHAUEN], biegt: ['Er schaut noch einmal nach hinten und biegt in einem engen Bogen ab.', ZUSCHAUEN] },
    schritte: { stopp: 'Die sechs Schritte', frage: ['So biegst du rechts ab.', 'Lies die sechs Schritte und schau dir die Bilder an. Lerne die Schritte auswendig.'],
      ueben: ['Kannst du die sechs Schritte auswendig?', 'Sprich den Schritt zuerst selbst. Tippe dann auf das Bild und vergleiche.'] },
    blick: { stopp: 'Stopp 1 von 7', frage: ['Wohin schaut der Fuchs zuerst?', 'Er möchte nach rechts abbiegen. Tippe auf ein helles Feld.'],
      gut: [GENAU, 'Der Fuchs schaut über die rechte Schulter nach hinten.'],
      vorn: [NOCHMAL, 'Nach vorn schaut der Fuchs auch. Zuerst muss er wissen, wer neben und hinter ihm ist.'],
      links: [NOCHMAL, 'So sieht der Fuchs nicht, wer rechts von ihm auf dem Gehweg ist.'],
      schauen: ['Wohin läuft die Joggerin?', 'Vergleiche ihre Richtung mit der Richtung des Fuchses.'],
      weg: [NOCHMAL, 'Du siehst nach hinten. Zeigt die Joggerin dir das Gesicht oder den Rücken?'],
      gleich: [GENAU, 'Die Joggerin läuft in dieselbe Richtung wie der Fuchs. Gleich kommt auch sie an die neue Straße.'] },
    zeichen: { stopp: 'Stopp 2 von 7', frage: ['Wo gibt der Fuchs das Handzeichen früh genug?', 'Er möchte nach rechts abbiegen. Tippe auf A, B oder C.'],
      gut: [GENAU, 'So sehen die anderen rechtzeitig, wohin der Fuchs möchte. Vor dem Bogen nimmt er wieder beide Hände an den Lenker und bremst.'],
      B: [NOCHMAL, 'B ist zu spät. Hier muss der Fuchs schon bremsen und braucht beide Hände.'], C: [NOCHMAL, 'C liegt im Bogen. Dort braucht der Fuchs beide Hände am Lenker.'] },
    mit: { stopp: 'Stopp 3 von 7', frage: [WARTEN, 'Schau genau: Wo ist die Joggerin und wohin läuft sie?'],
      wartet: [GENAU, 'Die Joggerin läuft über die neue Straße. Wer abbiegt, lässt Fußgänger und Jogger zuerst hinüber.'], faehrt: ['Der Fuchs muss warten.', 'Das Handzeichen zeigt nur, wohin er fahren möchte. Die Joggerin darf zuerst über die Straße.'] },
    bogen: { stopp: 'Stopp 4 von 7', frage: ['Welchen Weg fährt der Fuchs?', 'Die neue Straße ist frei. Tippe auf einen Pfeil.'],
      gut: [GENAU, 'Der Fuchs fährt in einem engen Bogen. So bleibt er auf der rechten Seite der neuen Straße.'], weit: [NOCHMAL, 'Dieser Pfeil führt auf die linke Seite der neuen Straße. Dort können dem Fuchs Autos entgegenkommen.'] },
    ecke: { stopp: 'Stopp 5 von 7', frage: [WARTEN, 'Schau wieder genau: Wo ist die Joggerin und wohin läuft sie?'],
      faehrt: [GENAU, 'Die Joggerin ist schon an der Ecke vorbei und läuft auf dem Gehweg weiter. Deshalb darf der Fuchs abbiegen.'], wartet: ['Der Fuchs darf abbiegen.', 'Die Joggerin ist schon an der Ecke vorbei und läuft auf dem Gehweg weiter.'] },
    entgegen: { stopp: 'Stopp 6 von 7', frage: [WARTEN, 'Diesmal kommt ein Fußgänger von der anderen Seite.'],
      wartet: [GENAU, 'Auch dieser Fußgänger überquert die neue Straße. Der Fuchs lässt ihn zuerst gehen.'], faehrt: ['Der Fuchs muss warten.', 'Der Fußgänger ist schon auf der neuen Straße. Wer abbiegt, lässt ihn zuerst gehen.'] },
    steht: { stopp: 'Stopp 7 von 7', frage: [WARTEN, 'Eine Frau steht an der Ecke. Sie geht noch nicht.'],
      wartet: [GENAU, 'Der Fuchs weiß nicht, ob die Frau über die Straße gehen möchte. Im Zweifel wartet er.'], faehrt: ['Der Fuchs muss warten.', 'Er weiß nicht, ob die Frau gleich über die Straße geht. Im Zweifel wartet er.'] },
    ende1: { frage: ['Geschafft', 'Du weißt jetzt, worauf der Fuchs beim Rechtsabbiegen achtet. In Teil 2 kommt eine Ampel dazu.'] },
    // Teil 2
    ampel: { stopp: 'Zuerst', frage: ['Der Fuchs hat Grün. Wer hat auch Grün?', 'Schau auf die Ampeln für die Fußgänger. Tippe auf A oder B.'],
      gut: [GENAU, 'A und der Fuchs haben zur gleichen Zeit Grün. Deshalb achtet der Fuchs auch bei Grün auf Fußgänger.'],
      B: [NOCHMAL, 'B möchte über die Straße gehen, auf der der Fuchs fährt. Was zeigt die Ampel dort?'] },
    selbst: { stopp: 'Jetzt du', frage: ['Hilf dem Fuchs beim Rechtsabbiegen.', 'Was macht er zuerst? Tippe auf ein Bild.'],
      schaut: ['Der Fuchs schaut rechts nach hinten.', NAECHST], arm: ['Der Fuchs gibt ein Handzeichen nach rechts.', NAECHST], ecke: ['Der Fuchs ist an der neuen Straße.', 'Beide Hände sind am Lenker. ' + NAECHST], frei: ['Die neue Straße ist frei.', NAECHST],
      gut: [GENAU, 'Der Fuchs ist sicher nach rechts abgebogen.'] },
    ende2: { frage: ['Geschafft', 'Auch bei Grün lässt du beim Rechtsabbiegen die Fußgänger zuerst gehen. Beim nächsten Mal ist die Situation anders.'] }
  };
  const HILFE = {
    hinten: 'Der Fuchs weiß noch nicht, wer neben und hinter ihm ist.', zeigen: 'Die anderen müssen sehen können, dass der Fuchs nach rechts fahren möchte.', arm: 'Das Handzeichen gibt der Fuchs schon.', haende: 'Zum Bremsen und im Bogen braucht der Fuchs beide Hände.',
    schon: 'Der Fuchs hat schon gebremst.', gezeigt: 'Das Handzeichen hat der Fuchs schon gegeben. Im Bogen braucht er beide Hände.', mensch: 'Der Fuchs hat Grün. Wer hat noch Grün und überquert die neue Straße?', niemand: 'Möchte hier wirklich jemand über die neue Straße?', noch: 'Ist inzwischen jemand neben oder hinter dem Fuchs?', nochnicht: 'Der Fuchs ist noch nicht an der neuen Straße.'
  };
  TEXT.selbst.hilfen = Object.values(HILFE);

  // ---------- Kamera: x, y, z Ziel, az Richtung (-90 = genau hinter dem Fuchs), el Höhe in Grad, halb = halbe Bildhöhe in Metern
  const hoch = () => innerWidth < innerHeight;
  const K = {
    station: { x: -5.6, y: 0, z: 5.2, az: -112, el: 25, halb: 6.4, fov: 36, breit: 1.1 },
    folge: { x: 3.7, y: 0, z: 3.5, az: -91, el: 28, halb: 4.9, fov: 34, breit: 0.86 },      // x zählt ab dem Fuchs
    blick: { x: 1.1, y: 0.3, z: 3.5, az: -90, el: 34, halb: 3.7, fov: 34, breit: 0.95 },     // näher heran, wenn der Fuchs nach hinten schaut
    ecke: { x: -2.6, y: 0, z: 5.2, az: -140, el: 36, halb: 5.6, fov: 34, breit: 0.95 },      // fester Ort: die neue Straße, wer sie überquert und wer auf ihrem Gehweg weitergeht. Von hier verdeckt der Baum niemanden
    bogen: { x: -1.5, y: 0, z: 4.8, az: -95, el: 46, halb: 5.8, fov: 34, breit: 0.95 },
    ampel: { x: -5.5, y: 0.3, z: 4.3, az: -122, el: 29, halb: 6.1, fov: 34, breit: 0.95 },
    hand: { x: 0.05, y: 1.1, z: 0, az: -90, el: 20, halb: 1.18, fov: 24, breit: 1 }
  };
  const s = new RadlRechts($('buehne')), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, bewege, flug, sagen, weich, misch, klemm, strecke, antworten, auflage } = U, RUHE = RadlStationsSzene.RUHE;
  const ab = (k, x) => ({ ...k, x: k.x + x }), BLICK = 122, FELD = 150, START = -21, TEMPO = 3; // der Fuchs fährt rund 11 km/h
  const mischK = (a, b, w) => Object.fromEntries(Object.keys(b).map(n => [n, misch(a[n], b[n], w)]));
  const eckeK = () => ({ ...K.ecke, ...(s.wo === 'kreuzung' ? { z: 4.1, az: -124, el: 36, halb: 5.6 } : {}), ...(hoch() ? { halb: 5.6, breit: 1.05 } : {}) }), nahe = () => hoch() ? { ...K.folge, x: 2.8, z: 3, breit: 0.84 } : K.folge;
  const sauber = tun => async n => { document.body.classList.remove('selbst'); for (const e of document.querySelectorAll('.blende,.augen')) e.remove(); A.weg(); await tun(n); };
  const an = (ort, ph = 0) => { s.ort(ort); $('buehne').setAttribute('aria-label', `Der Fuchs fährt mit dem Fahrrad auf eine ${ort === 'kreuzung' ? 'Kreuzung mit Ampeln' : 'Einmündung'} zu und möchte nach rechts abbiegen`); s.phase(ph); if (ort === 'kreuzung') s.quer(SPUR, 12.95, 90, true); }; // an der Ampelkreuzung wartet in der neuen Straße ein Auto bei Rot
  const auf = (m, mehr) => ({ ...BOGEN.bei(m), fuss: 0, weg: m, ...mehr }), WARTET = auf(HALT, { fuss: 1 });

  // ---------- Fahren: der Fuchs rollt auf seinem Weg bis zum Meter m. weg zählt mit, so weiß er immer, wo er ist
  function rolle(bis, sek, { an = 0.01, aus = 0.01, k = null, fest = false, tun = () => {} } = {}) { // k: Kamera zieht mit, fest: Kamera fliegt an einen festen Ort
    const von = s.haltung.weg, k0 = U.sicht.k;
    return lauf(sek, t => {
      const m = misch(von, bis, klemm(strecke(t, an, aus))), p = BOGEN.bei(m), legt = BOGEN.bei(m - 0.5).dreh - BOGEN.bei(m + 0.5).dreh; // im Bogen legt sich das Rad ein wenig hinein
      s.stelle({ ...p, weg: m, neig: Math.min(8, legt * 0.3) * Math.min(1, t * 5, (1 - t) * 5), ...tun(t) }); if (k) U.sicht = { ...U.sicht, k: mischK(k0, fest ? k : ab(k, p.x), weich(Math.min(1, t * (fest ? 1 : 1.6)))) };
    });
  }
  const bremsen = (von, k, tun = () => {}) => rolle(HALT, 2 * (HALT - von) / TEMPO, { aus: 0.99, k, fest: true, tun: t => ({ fuss: weich((t - 0.9) * 10), ...tun(t) }) }); // aus voller Fahrt gleichmäßig bis zum Stand
  const nachK = () => ({ x: -0.9, y: 0, z: 6.6, az: -132, el: 34, halb: 5.4, fov: 34, breit: hoch() ? 1.25 : 1 });
  async function umsehen() { await bewege(0.35, { blick: BLICK }); await lauf(0.5); await bewege(0.35, { blick: 0 }); } // zweiter Blick nach hinten, direkt vor dem Abbiegen
  async function abbiegen(geschaut) { // vom Haltepunkt durch den engen Bogen in die neue Straße. Die Kamera schwenkt mit und schaut in die neue Straße hinein
    if (!geschaut) await umsehen(); flug(nachK(), 3.4); await rolle(HALT + 8, 4.2, { an: 0.35, tun: t => ({ fuss: 1 - weich(t * 6) }) }); const z0 = s.haltung.z, k0 = nachK(); await rolle(HALT + 16, 3.4, { aus: 0.05, tun: () => { U.sicht = { ...U.sicht, k: { ...k0, z: k0.z + 0.7 * (s.haltung.z - z0) } }; } });
  }

  // ---------- Fußgänger. SCHNELL in Metern pro Sekunde, BORD: hier stehen sie am Bordstein, DRUEBEN: hier sind sie auf der anderen Seite
  const SCHNELL = { joggerin: 2.5, mann: 1.5, frau: 1.5 }, auf_x = (weg, x, ab = 0) => { for (let m = ab; m < weg.lang; m += 0.05) if (Math.abs(weg.bei(m).x - x) < 0.06 && weg.bei(m).z > 5.8) return m; return 0; };
  const punkte = (ort, art) => { const w = s.wege(ort)[art]; return art === 'mit' ? { w, wer: 'joggerin', bord: auf_x(w, -3.95), drueben: auf_x(w, 3.7) } : art === 'entgegen' ? { w, wer: 'mann', bord: auf_x(w, 2), drueben: auf_x(w, -3.7) } : { w, wer: 'joggerin', bord: w.lang - 23.6, drueben: w.lang - 19.4 }; }; // ecke: bord ist gut 4 Meter hinter der Stelle, an der man die neue Straße überquert
  const schonDrauf = P => ({ ...P, bord: auf_x(P.w, -3) }); // der erste Schritt auf die Straße ist schon zu sehen, sonst müssten die SuS raten
  const gehen = (P, von, bis, gang = 1) => lauf(Math.abs(bis - von) / SCHNELL[P.wer], t => { s.geht(P.wer, P.w, misch(von, bis, t), gang); });
  const kommt = (P, sek) => lauf(sek, t => { s.geht(P.wer, P.w, P.bord - SCHNELL[P.wer] * sek * (1 - t)); });   // ist nach sek Sekunden am Bordstein
  async function hinueber(P) { await gehen(P, P.bord, P.drueben); lauf(2.4, t => { s.geht(P.wer, P.w, P.drueben + SCHNELL[P.wer] * 2.4 * t); }); }

  // ---------- Antworten
  const FAHREN = [['Er muss warten', 'wartet'], ['Er darf abbiegen', 'faehrt']], spaeter = liste => { U.knoepfe(liste); antworten.classList.add('spaeter'); U.messen(); }; // Knöpfe halten ihren Platz frei, bis das Bild steht
  const entscheiden = (liste, T, gut) => new Promise(weiter => U.knoepfe(liste, (wie, k) => { if (wie === gut) U.richtig(k); else U.blass(); sagen(T[wie], wie === gut); weiter(); })); // Vorrang: Auch nach einem falschen Tipp geht es richtig weiter
  function abstand(p) { // auf kleinen Bildschirmen rücken A, B und C auseinander, bis sich die Knöpfe nicht mehr berühren
    const weit = Math.min(innerWidth, innerHeight) < 521 ? 58 : 66; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], d = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)), f = (weit - d) / (d || 1); if (f > 0) { b.x += (b.x - a.x) * f; b.y += (b.y - a.y) * f; } } return p;
  }
  function felder(namen, orte, treffer, T) { // Felder oder Pfeile auf dem Bild. namen [[Wert, Name für VoiceOver, Schrift]], treffer(x, y) gibt den Wert oder null
    return new Promise(gut => {
      const antwort = (wie, k) => { if (wie !== 'gut') { if (k && k.textContent) k.classList.add('blass'); sagen(T[wie]); return; } U.beiTipp(null); sagen(T.gut, true); gut(); };
      if (treffer) U.beiTipp((x, y) => { const w = treffer(x, y); if (w) antwort(w); });
      U.aufsBild(namen.map(([, name, schrift]) => `<button class="${schrift ? 'abc' : 'feld'}" aria-label="${name}">${schrift || ''}</button>`).join(''), () => (namen[0][2] ? abstand(orte()) : orte()).forEach((p, i) => U.stelle(auflage.children[i], p))); [...auflage.children].forEach((k, i) => { k.onclick = () => antwort(namen[i][0], k); });
    });
  }

  // ---------- Der Blick nach hinten: Kamera näher heran, Auge über dem Kopf, dazu das Fenster
  const AUGE = '<svg class="auge" viewBox="0 0 88 56" aria-hidden="true"><g stroke-linejoin="round" fill="#fff"><path d="M5 28Q20 5 44 5T83 28Q68 51 44 51T5 28Z" stroke="#fff" stroke-width="9"/><path d="M5 28Q20 5 44 5T83 28Q68 51 44 51T5 28Z" stroke="#12303f" stroke-width="4"/></g><circle cx="46" cy="28" r="18" fill="#ffd21a"/><circle cx="48" cy="28" r="9.5" fill="#12303f"/><circle cx="44.5" cy="24" r="3.2" fill="#fff"/></svg>'; // wie an Station 9, schaut hier nach rechts
  const A = RadlSchritte({ texte: SCHRITTE, malen: i => BILDER.schritte[i], zeichen: { 0: AUGE, 3: AUGE, 5: AUGE } });
  let auge = null; const augeStellen = () => { if (!auge || !auge.isConnected) return; const h = s.haltung; U.stelle(auge, s.aufSchirm(h.x - 0.06, 2.48, h.z)); }; addEventListener('resize', () => setTimeout(augeStellen));
  const nahK = () => ab(hoch() ? { ...K.blick, z: 1.9, halb: 4.2 } : { ...K.blick, z: 1.4 }, s.haltung.x);
  async function hintenAuf() { s.faecher(FELD, 'blick', 50, 4.2); await flug(nahK(), 0.7); auge = document.createElement('i'); auge.className = 'augen'; auge.innerHTML = AUGE; document.body.append(auge); U.zeichnen(); augeStellen(); const auf = U.fensterAuf(); document.querySelector('.fenster figcaption').insertAdjacentHTML('afterbegin', AUGE); await auf; }
  async function hintenWeg() { s.leer(); if (auge) auge.remove(); await U.fensterZu(); }
  const HINTER = 10, joggt = (sek, ort) => { const { w, wer } = punkte(ort, 'mit'), m0 = w.lang - s.wege(ort).mit.lang + 46 + s.haltung.x - HINTER; return lauf(sek, t => { s.geht(wer, w, m0 + SCHNELL.joggerin * sek * t); }); }; // läuft von hinten näher
  const vonHinten = da => U.ansagen(da ? 'Hinter dem Fuchs läuft eine Joggerin auf dem Gehweg. Du siehst ihr Gesicht.' : 'Hinter dem Fuchs ist niemand auf dem Gehweg.');

  // ---------- Die ganze Fahrt in einem Stück: am Anfang mit Joggerin und Text, am Ende jedes Teils noch einmal ohne Text
  async function fahrt(wo, T = null) {
    const sage = n => { if (T) sagen(T[n]); }, lesen = () => U.ruhig ? lauf(2.4) : null, P = punkte(wo, 'mit'), m0 = beiX(-27), k = nahe(); an(wo); s.stelle({ ...RUHE, ...auf(m0) }); await flug(ab(k, -27), 0.9);
    const da = kommt(P, 11.6); await rolle(m0 + 3, 1.7, { an: 0.6, k }); sage('schaut'); await rolle(m0 + 5, 0.7, { k, tun: t => ({ blick: BLICK * weich(t) }) }); await rolle(m0 + 7.4, 0.8, { k }); await lesen(); await rolle(m0 + 9, 0.6, { k, tun: t => ({ blick: BLICK * (1 - weich(t)) }) });
    sage('arm'); await rolle(m0 + 10.5, 0.5, { k, tun: t => ({ rechts: weich(t) }) }); await rolle(m0 + 14.7, 1.4, { k }); await lesen(); sage('bremst'); await rolle(m0 + 16.2, 0.5, { k, tun: t => ({ rechts: 1 - weich(t) }) }); await lesen();
    let q = 0; await bremsen(m0 + 16.2, eckeK(), t => { if (t > 0.45 && !q) { q = 1; sage('vorfahrt'); } const u = (t - 0.45) / 0.5; return { blick: u < 0 || u > 1 ? 0 : u < 0.5 ? -48 * Math.sin(u * 2 * Math.PI) : 52 * Math.sin((u - 0.5) * 2 * Math.PI) }; }); if (U.ruhig) { s.stelle({ blick: 50 }); await lesen(); s.stelle({ blick: 0 }); }
    sage('wartet'); await da; await hinueber(P); await lesen(); sage('biegt'); await lauf(0.3); await abbiegen(); await lesen();
  }
  async function film() { an('einmuendung'); U.beginn('film', auf(beiX(-27))); await fahrt('einmuendung', TEXT.film); await U.geschafft('film', true); }

  // ---------- Die sechs Schritte auf einen Blick, danach fliegt die Kamera zur ersten Frage
  async function schritte() {
    const T = TEXT.schritte; an('einmuendung'); U.beginn('schritte', auf(beiX(START)));
    const knopf = () => U.knoepfe([[A.offen() ? 'Sätze verdecken' : 'Alle Sätze zeigen', 'decken']], () => { RadlTon.tipp(); const zu = A.offen(); A.decken(zu); sagen(zu ? T.ueben : T.frage); knopf(); }); A.auf(knopf); knopf(); U.messen();
    await lauf(0.5); await U.geschafft('schritte'); /* kurze Pause: Ein Doppeltipp im Film überspringt so die Schritte nicht */ await U.steigen(zumFuchs);
  }
  async function zumFuchs() { // die Bilder blenden aus, dahinter steht schon die Straße
    const x0 = START - 8; s.wegraeumen(); s.stelle({ ...RUHE, ...auf(beiX(x0)) }); U.sicht = { k: { ...K.ecke, x: -6, z: 1.5, az: -130, el: 38, halb: 10.5, breit: 1.1 }, ...RadlStation.rand() }; await lauf(0.6, t => { A.ort.style.opacity = 1 - weich(t); }); A.weg();
    rolle(beiX(START), 3.2, { an: 0.1, aus: 0.4 }); await flug(ab(nahe(), START), 3.2, { el: 40 }); U.sicht = { ...U.sicht, k: ab(nahe(), START) };
  }

  // ---------- Stopp 1: Blick rechts nach hinten
  let zeichenAb = beiX(START) + 1.2;                                             // hier ist der Fuchs nach dem Blick
  const mitteFeld = g => s.aufSchirm(s.haltung.x + Math.cos(g * Math.PI / 180) * 2, 0.2, s.haltung.z + Math.sin(g * Math.PI / 180) * 2);
  async function blick() {
    const T = TEXT.blick, FELDER = [[FELD, 'gut', 'rechts nach hinten'], [0, 'vorn', 'nach vorn'], [-150, 'links', 'links nach hinten']]; an('einmuendung'); U.beginn('blick', auf(beiX(START))); await flug(() => ab(nahe(), START), 0.8); for (const [g] of FELDER) s.faecher(g);
    await felder(FELDER.map(([, w, n]) => [w, n]), () => FELDER.map(([g]) => mitteFeld(g)), (x, y) => { const p = s.wohin(x, y); if (!p || p.weit < 0.85 || p.weit > 3.1) return null; const f = FELDER.find(([g]) => Math.abs((p.grad - g + 540) % 360 - 180) < 27); return f && f[1]; }, T);
    const p = mitteFeld(FELD); s.leer(); s.faecher(FELD, 'richtig'); U.aufsBild(''); U.haken(p.x, p.y); await bewege(0.55, { blick: BLICK }); await lauf(1.3); await U.weiter(); s.leer(); sagen(T.schauen);
    const RICHTUNG = [['In dieselbe Richtung', 'gleich'], ['In die andere Richtung', 'weg']]; spaeter(RICHTUNG); await rolle(zeichenAb, 1.1, { an: 0.2, aus: 0.4 }); await hintenAuf(); await joggt(1.8, 'einmuendung'); vonHinten(true);
    await new Promise(gut => U.knoepfe(RICHTUNG, (wie, k) => { if (wie !== 'gleich') { U.blass(k); sagen(T.weg); return; } U.richtig(k); sagen(T.gleich, true); gut(); })); await U.geschafft('blick'); await hintenWeg(); await bewege(0.4, { blick: 0 });
  }

  // ---------- Stopp 2: Handzeichen früh genug, danach beide Hände an den Lenker und bremsen
  const ORTE = [['gut', beiX(-15.6)], ['B', beiX(-8.2)], ['C', HALT + 2.9]], ROLLT = beiX(-9.2);
  async function zeichen() {
    const T = TEXT.zeichen; an('einmuendung'); U.beginn('zeichen', auf(zeichenAb)); await flug(() => hoch() ? { x: -11.2, y: 0, z: 2.6, az: -100, el: 40, halb: 9, fov: 34, breit: 0.8 } : { x: -11.4, y: 0, z: 3.2, az: -128, el: 36, halb: 7, fov: 34, breit: 1.25 }, 0.9);
    const striche = art => ORTE.forEach(([w, m]) => { if (art && w !== 'gut') return; const q = [-1.3, -0.65, 0, 0.65, 1.3].map(d => { const o = BOGEN.bei(m + d); return [o.x, o.z]; }); s.spur(q, 1.25, art ? '#35b565' : '#ffffff', art ? 0.85 : 0.62, 0.05); }); striche();
    const orte = () => ORTE.map(([, m]) => { const o = BOGEN.bei(m); return s.aufSchirm(o.x, 0.05, o.z); }); await felder([['gut', 'A, ein gutes Stück vor der Ecke', 'A'], ['B', 'B, kurz vor der Ecke', 'B'], ['C', 'C, im Bogen', 'C']], orte, null, T);
    const p = orte()[0]; s.leer(); striche('gut'); U.aufsBild(''); U.haken(p.x, p.y); await rolle(beiX(-17.4), 1, { an: 0.4 }); U.aufsBild(''); await rolle(beiX(-16), 0.5, { tun: t => ({ rechts: weich(t) }) }); await rolle(beiX(-11.6), 1.5); s.leer(); await rolle(ROLLT, 1.1, { aus: 0.7, tun: t => ({ rechts: 1 - weich(t * 2) }) }); await U.geschafft('zeichen');
  }

  // ---------- Stopp 3, 5, 6 und 7: Überquert jemand die neue Straße?
  const STEHT = { ...punkte('einmuendung', 'mit'), wer: 'frau' }, SCHRAEG = -0.75, wartend = (t = 0) => { s.geht('frau', STEHT.w, STEHT.bord, 0); s.gehend.frau.g.rotation.y += SCHRAEG * (1 - t); }; // steht schräg an der Ecke, die Richtung verrät nichts
  async function mensch(name, dann) {
    const T = TEXT[name], P = name === 'mit' ? schonDrauf(punkte('einmuendung', 'mit')) : name === 'steht' ? STEHT : punkte('einmuendung', name); an('einmuendung'); U.beginn(name, auf(ROLLT)); spaeter(FAHREN); const sek = 2 * (HALT - ROLLT) / 2.4; if (name === 'steht') wartend(); else kommt(P, sek + 0.4); await Promise.all([rolle(HALT, sek, { aus: 0.99, k: eckeK(), fest: true, tun: t => ({ fuss: weich((t - 0.9) * 10) }) }), lauf(sek + 0.4)]);
    await entscheiden(FAHREN, T, name === 'ecke' ? 'faehrt' : 'wartet'); await lauf(0.5); await dann(P); await U.geschafft(name);
  }
  const mit = n => mensch(n, async P => { await bewege(0.3, { blick: 28 }); await hinueber(P); await bewege(0.3, { blick: 0 }); }), entgegen = n => mensch(n, async P => { await bewege(0.3, { blick: 28 }); await hinueber(P); await bewege(0.3, { blick: 0 }); await abbiegen(); });
  const ecke = n => mensch(n, async P => { lauf(6, t => { s.geht(P.wer, P.w, P.bord + SCHNELL.joggerin * 6 * t); }); await lauf(0.5); await abbiegen(); });

  const steht = n => mensch(n, async P => { await bewege(0.3, { blick: 28 }); await lauf(0.6); await lauf(0.5, t => wartend(weich(t))); await hinueber(P); await bewege(0.3, { blick: 0 }); await abbiegen(); });

  // ---------- Stopp 4: enger Bogen
  const WEIT = Weg([[HALT_X, F], [SPUR, F], [SPUR, 10.5]], 3.2), ENG = { lang: 8.2, bei: m => BOGEN.bei(HALT + m) };
  async function bogen() {
    const T = TEXT.bogen, ARTEN = [['gut', ENG], ['weit', WEIT]]; an('einmuendung'); U.beginn('bogen', WARTET); await flug(() => hoch() ? { ...K.bogen, breit: 1.15 } : K.bogen, 0.9); await lauf(0.3); for (const [, w] of ARTEN) s.pfeilWeg(w, 1.4); await lauf(0.1);
    const orte = () => ARTEN.map(([, w]) => { const o = w.bei(w.lang - 1); return s.aufSchirm(o.x, 0.1, o.z); }), weit = (w, x, y) => { let d = 1e9; for (let m = 1.6; m <= w.lang; m += 0.3) { const o = w.bei(m), q = s.aufSchirm(o.x, 0.1, o.z); d = Math.min(d, Math.hypot(q.x - x, q.y - y)); } return d; };
    const treffer = (x, y) => { const [a, b] = ARTEN.map(([n, w]) => ({ n, d: weit(w, x, y) })).sort((a, b) => a.d - b.d); return a.d < 46 && a.d < b.d * 0.5 ? a.n : null; }; // zwischen den Pfeilen zählt nicht
    await felder([['gut', 'rechter Pfeil'], ['weit', 'linker Pfeil']], orte, treffer, T); const p = orte()[0]; s.leer(); s.pfeilWeg(ENG, 1.4, '#35b565'); U.aufsBild(''); U.haken(p.x, p.y); await lauf(0.5); await abbiegen(); await U.geschafft('bogen');
  }

  // ---------- Teil 2: Wer hat auch Grün?
  const VORN = beiX(-12.2), ampelK = () => !hoch() ? K.ampel : innerHeight < 740 ? { ...K.ampel, x: -4.4, z: 4.4, az: -118, el: 36, halb: 8.2, breit: 1 } : { ...K.ampel, x: -4.2, z: 5.2, el: 31 }, /* beide Fußgängerampeln bleiben frei */ AB = [['gut', 'A, der Fußgänger an der neuen Straße', 'A', 'mann'], ['B', 'B, die Fußgängerin an der Straße des Fuchses', 'B', 'frau']];
  const stehen = () => { const w = s.wege('kreuzung'); s.geht('mann', w.mit, punkte('kreuzung', 'mit').bord, 0); s.geht('frau', w.neben, 0, 0); };
  async function ampel() {
    const T = TEXT.ampel; an('kreuzung'); U.beginn('ampel', auf(VORN)); an('kreuzung'); stehen(); await flug(ampelK, 0.9); const orte = () => AB.map(([, , , n]) => { const g = s.gehend[n].g.position; return s.aufSchirm(g.x, 2.5, g.z); });
    await felder(AB, orte, null, T); const p = orte()[0]; U.aufsBild(''); U.haken(p.x, p.y); await lauf(0.7); const P = { ...punkte('kreuzung', 'mit'), wer: 'mann' }; await gehen(P, P.bord, P.drueben + 1); await U.geschafft('ampel');
  }

  // ---------- Teil 2: Die SuS entscheiden jeden Schritt selbst. Bei jedem Durchgang sind andere Fußgänger da
  const FAELLE = [['mit'], ['entgegen'], ['mit', 'entgegen'], ['ecke']], FOLGE = [0, 1, 3, 2]; let fall = -1, durchgang = 0, gemischt = 0; // zuerst vom Bekannten zum Schwereren, zwei Fußgänger zugleich kommen zuletzt
  function ziehen() { const v = window.radlFilm && radlRechts.vorgabe; if (v >= 0) return FAELLE[v]; if (durchgang < FOLGE.length) return FAELLE[fall = FOLGE[durchgang++]]; let n; do n = Math.floor(Math.random() * FAELLE.length); while (n === fall); return FAELLE[fall = n]; }
  async function selbst() {
    const T = TEXT.selbst, leute = U.ziehen('fall', ziehen).map(n => ({ n, ...(n === 'mit' ? schonDrauf : P => P)(punkte('kreuzung', n)) })), jogger = leute.some(P => P.wer === 'joggerin'), z = { ecke: false, gesehen: false, nochmal: false, arm: false, warten: leute.some(P => P.n !== 'ecke') }; an('kreuzung'); document.body.classList.add('selbst'); U.beginn('selbst', auf(beiX(START - 3))); an('kreuzung');
    let fertig, frei = false; const ende = new Promise(gut => { fertig = gut; }), sperren = zu => { frei = !zu; for (const k of antworten.children) k.disabled = zu; }, weit = () => z.ecke ? eckeK() : ab(nahe(), s.haltung.x), zu = async () => { if (!s.fenster) return; await hintenWeg(); await Promise.all([bewege(0.3, { blick: 0 }), flug(weit(), 0.6)]); };
    const TUN = {
      async schauen() { // schauen darf er immer, auch nach dem Warten noch einmal
        if (s.fenster) return ''; if (z.arm) return HILFE.arm; if (z.ecke && z.warten) return HILFE.mensch; await bewege(0.45, { blick: BLICK }); await hintenAuf(); const da = jogger && !z.ecke; if (da) await joggt(1.4, 'kreuzung'); else await lauf(0.8); vonHinten(da); z.gesehen = true; z.nochmal = z.ecke; sagen(T.schaut);
      },
      async rechts() { if (z.ecke) return HILFE.gezeigt; if (!z.gesehen) return HILFE.hinten; if (z.arm) return HILFE.arm; await zu(); s.geht('joggerin'); await rolle(s.haltung.weg + 3, 1.4, { an: 0.4, aus: 0.2, k: nahe(), tun: t => ({ rechts: weich(t * 2.5) }) }); z.arm = true; sagen(T.arm); },
      async bremsen() {
        if (z.ecke) return HILFE.schon; if (!z.gesehen) return HILFE.hinten; if (!z.arm) return HILFE.zeigen; const m = s.haltung.weg, bis = beiX(-11), sek = 2 * (HALT - bis) / TEMPO, dauer = (bis - m) / TEMPO + sek + 0.6; for (const P of leute) kommt(P, dauer); const da = lauf(dauer);
        await rolle(bis, (bis - m) / TEMPO, { k: nahe(), tun: t => ({ rechts: 1 - weich((t - 0.4) * 2.5) }) }); await bremsen(bis, eckeK()); await da; z.arm = false; z.ecke = true; sagen(T.ecke);
      },
      async warten() {
        if (!z.ecke) return z.gesehen ? HILFE.nochnicht : HILFE.hinten; if (!z.warten) return HILFE.niemand; await zu(); await bewege(0.3, { blick: 28 }); await Promise.all(leute.map(hinueber)); await bewege(0.3, { blick: 0 }); z.warten = false; sagen(T.frei);
      },
      async abbiegen() {
        if (!z.ecke) return !z.gesehen ? HILFE.hinten : !z.arm ? HILFE.zeigen : HILFE.haende; if (z.warten) return HILFE.mensch; if (!z.nochmal) return HILFE.noch; await zu(); const E = leute.find(P => P.n === 'ecke'); if (E && !E.los) { E.los = true; lauf(6, t => { s.geht(E.wer, E.w, E.bord + SCHNELL.joggerin * 6 * t); }); } await abbiegen(true); sagen(T.gut, true); RadlTon.richtig(); fertig();
      }
    };
    const KARTEN = [['Rechts nach hinten schauen', 'schauen'], ['Handzeichen rechts', 'rechts'], ['Beide Hände, bremsen', 'bremsen'], ['Warten', 'warten'], ['Abbiegen', 'abbiegen']], karten = U.ziehen('karten', () => gemischt++ ? KARTEN.map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map(k => k[1]) : KARTEN); // beim ersten Mal liegen sie der Reihe nach, danach gemischt
    U.bilder(karten.map(([n, w]) => [n, w, BILDER.tun[w]]), async (wie, k) => { // was nicht geht, meldet sich sofort. Alles andere war richtig und bekommt gleich seine Zahl
      if (!frei) return; sperren(true); RadlTon.tipp(); let fort = true; ende.then(() => { fort = false; }); const tat = TUN[wie](), hilfe = await Promise.race([tat, lauf(0.1)]); if (hilfe === undefined) U.nummer(k); else if (hilfe) U.hinweis(hilfe); await tat; await 0; if (fort) sperren(false);
    }); U.messen(); sperren(true); await flug(() => ab(nahe(), s.haltung.x), 1.6, { el: 42, halb: 7 }); sperren(false); await ende; sperren(true); await U.geschafft('selbst');
  }

  // ---------- Station: Das Bild beim Öffnen zeigt die Einmündung. Teil 2 blendet zur Ampelkreuzung über
  function standbild() { an('einmuendung'); s.quer(); s.stelle({ ...RUHE, ...auf(beiX(-9.6), { rechts: 1 }) }); s.geht('joggerin', s.wege().mit, 46 - 7.4, 1); for (const i of [0, 1]) $('teil' + (i + 1)).classList.toggle('fertig', U.fertig(i)); }
  async function blende(tun) { U.zeichnen(); const c = document.createElement('canvas'), d = s.r.domElement; c.width = d.width; c.height = d.height; c.className = 'blende'; c.getContext('2d').drawImage(d, 0, 0); $('buehne').append(c); tun(); U.zeichnen(); await lauf(0.7, t => { c.style.opacity = 1 - weich(t); }); c.remove(); }
  async function vorspann2() { await blende(() => { s.wegraeumen(); an('kreuzung'); s.stelle({ ...RUHE, ...auf(VORN - 8) }); stehen(); U.sicht = { k: { ...ampelK(), el: 46, halb: 12 }, ...RadlStation.rand() }; }); rolle(VORN, 3, { an: 0.1, aus: 0.4 }); await flug(ampelK(), 3); }

  // ---------- Bilder für Schritte und Auswahl, einmal gemalt
  an('einmuendung'); const HINTEN = { y: 0.6, az: -96, el: 21, fov: 34, breit: 1 }, FERN = 40, pose = (o, k, tun = () => {}) => s.karte(() => { s.wegraeumen(); s.stelle({ ...RUHE, fuss: 0, ...o }); tun(); }, k, 280, 210), leut = (art, m, mehr = 0) => () => { const P = punkte('einmuendung', art); s.geht(P.wer, P.w, m == null ? P.bord + mehr : m, 1); };
  const BILDER = { schritte: [
    pose({ x: -15, z: F, blick: 125 }, { ...HINTEN, x: -14.2, z: 3.1, halb: 2.35, az: -90 }, leut('mit', 46 - 17)),
    pose({ x: -13, z: F, rechts: 1 }, { ...HINTEN, x: -11.4, z: 3.5, halb: 2.35 }),
    pose({ x: -8.4, z: F }, { ...HINTEN, x: -6.6, z: 3.6, halb: 2.35 }),
    pose({ x: -6.4, z: F, blick: 50 }, { ...HINTEN, x: -3.4, z: 4, halb: 3.3 }),
    pose(WARTET, { ...HINTEN, x: -2.4, z: 4.3, az: -104, el: 26, halb: 3 }, leut('mit', null, 1.9)),
    s.karte(() => { s.wegraeumen(); s.stelle({ ...RUHE, ...auf(HALT + 2.6) }); s.pfeilWeg({ lang: 9, bei: m => BOGEN.bei(HALT - 1 + m) }, 0); }, { x: -2.2, y: 0, z: 5, az: -112, el: 36, halb: 3.4, fov: 34, breit: 1 }, 280, 210)
  ] };
  const hand = { ...ab(K.hand, FERN), halb: 1.28, y: 1.42 }; BILDER.tun = { // ohne Fußgänger, denn mal warten SuS auf die Joggerin, mal auf den Mann
    schauen: pose({ x: FERN, z: 0, blick: BLICK }, { ...hand, az: -68, el: 22, z: 0.05 }), rechts: pose({ x: FERN, z: 0, rechts: 1 }, hand), bremsen: pose({ x: FERN, z: 0 }, { ...hand, az: -132, el: 26, halb: 1.25, y: 1.25 }), warten: pose({ x: FERN, z: F, fuss: 1 }, { x: FERN, y: 0.92, z: F, az: -125, el: 14, halb: 1.45, fov: 26, breit: 1 }),
    abbiegen: s.karte(() => { s.wegraeumen(); s.stelle({ ...RUHE, ...auf(HALT + 2.6) }); s.pfeilWeg({ lang: 9, bei: m => BOGEN.bei(HALT - 1 + m) }, 0); }, { x: -2.2, y: 0, z: 4.6, az: -96, el: 42, halb: 3.7, fov: 34, breit: 1 })
  }; s.wegraeumen(); s.stelle({ ...RUHE, neig: 0 }); s.beleuchten(0, 0);

  const schritteVon = o => Object.fromEntries(Object.entries(o).map(([n, tun]) => [n, sauber(tun)])), brett = i => () => $('teil' + i).click();
  if (window.radlFilm) window.radlRechts = { schritt: U.schritt, zeichnen: U.zeichnen, U, s, TEXT, HILFE, SCHRITTE, FAELLE, get sicht() { return U.sicht; }, get anzahl() { return U.anzahl; }, vorgabe: -1 }; // für die Prüfung
  U.starten({ standbild, teile: [
    { knopf: 'teil1', schritte: schritteVon({ film, schritte, blick, zeichen, mit, bogen, ecke, entgegen, steht, ende1: n => U.ende(n, () => fahrt('einmuendung'), [['Weiter zu Teil 2', brett(2)]]) }) },
    { knopf: 'teil2', vorspann: vorspann2, schritte: schritteVon({ ampel, selbst, ende2: n => U.ende(n, () => fahrt('kreuzung'), [['Zur Auswahl', () => U.auswahl()]]) }) }
  ] });
})();
