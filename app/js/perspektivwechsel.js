/* Kleine Übung „Perspektivwechsel“: 1. vermuten und kippen, 2. hinter dem Auto mitfahren, 3. von oben üben.
   Die Szene steht in strasse.js. Rechts und links rechnet nur die Szene aus, hier steht der Ablauf und jeder Text. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), buehne = $('buehne'), leiste = $('leiste'), titel = $('titel'), text = $('text'), antworten = $('antworten'), karten = $('karten'), merk = $('merkbild'), kipp = $('kipp'), griff = $('griff');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)'), { SPUR, PLATZ, LAGE } = RadlStrasse.MASSE, { stueck, fertig, haken, UEBERSPRUNGEN } = RadlUebung;
  const klemm = (t, a = 0, b = 1) => Math.max(a, Math.min(b, t)), weich = t => { t = klemm(t); return t * t * (3 - 2 * t); }, misch = (a, b, t) => a + (b - a) * t;
  const SERIE = 3, HOECHSTENS = 9;         // geschafft nach drei Aufgaben ohne Hilfe auf dem Platz, spätestens nach neun
  const GRUEN = '#35b565';                 // richtig gelöst. Gelb zeigt beim Erklären die rechte Seite
  const PFEIL_SPAETER = 8;                 // Sekunden, dann erscheint auf dem Platz der Richtungspfeil als Hilfe

  const TEXTE = {
    raten: ['Wie sieht die Straße von oben aus?', 'Tippe auf ein Bild.'],
    kippen: ['Prüfe deine Vermutung.', 'Schiebe die Ansicht mit dem Finger nach oben.'],
    passt: ['Passt dein Bild?', 'Vergleiche es mit der Ansicht von oben.'],
    haus: ['Vergleiche noch einmal.', 'Auf welcher Straßenseite steht das Haus?'],
    tausch: ['Vergleiche noch einmal.', 'Wo ist der Fuchs und wo ist das Auto?'],
    doch: ['Vergleiche noch einmal.', 'Haus, Fuchs und Auto sind auf beiden Bildern an derselben Stelle.'],
    richtig: ['Genau.', 'Haus, Fuchs und Auto sind auf beiden Bildern an derselben Stelle.'],
    tippen: ['Tippe auf das Auto.', 'Dann fährst du hinter dem Auto mit.'],
    hinten: ['Ansicht von hinten', 'Du schaust in dieselbe Richtung wie das Auto. Die gelbe Fläche liegt rechts vom Auto.'],
    oben: ['Ansicht von oben', 'Die gelbe Fläche liegt immer noch rechts vom Auto. Rechts richtet sich nach der Fahrtrichtung.'],
    aufgabe: ['Tippe auf die rechte Seite des Autos.', 'Der Pfeil zeigt die Fahrtrichtung.'],
    platz: ['Tippe auf die rechte Seite des Autos.', 'Achte darauf, wohin das Auto fährt.'],
    hilfe: ['Fahre hinter dem Auto mit.', 'Tippe jetzt auf die rechte Seite des Autos.'],
    hand: ['Schau in die Fahrtrichtung.', 'Hebe deine rechte Hand. Tippe auf diese Seite.'],
    ende: ['Geschafft', 'Du findest die rechte Seite des Autos auch in der Ansicht von oben.'],
    weiterUeben: ['Ende der Übung', 'Nimm ein Spielzeugauto und drehe es auf dem Tisch. Zeige jedes Mal auf seine rechte Seite.']
  };
  // Wohin das Auto auf dem Bild fährt, wo dort seine rechte Seite liegt
  const GENAU = {
    hoch: 'Das Auto fährt auf dem Bild nach oben. Seine rechte Seite liegt auch auf dem Bild rechts.',
    links: 'Das Auto fährt auf dem Bild nach links. Deshalb liegt seine rechte Seite auf dem Bild oben.',
    rechts: 'Das Auto fährt auf dem Bild nach rechts. Deshalb liegt seine rechte Seite auf dem Bild unten.',
    runter: 'Das Auto kommt dir entgegen. Deshalb liegt seine rechte Seite auf dem Bild links.'
  };

  let s, kam, verdeckt = 0, jetztZeit = 0, dichte = Math.min(devicePixelRatio || 1, 2), neu = true, langsam = 0; const laeufe = new Set();

  // ---------- Bewegungen: lauf(sekunden, t => ...) läuft von 0 bis 1
  function lauf(dauer, tun) { return new Promise(fertig => { laeufe.add({ t: 0, dauer: ruhig.matches ? 0.01 : dauer, tun, fertig }); }); }
  const pause = sek => lauf(sek, () => {});
  function schritt(dt) {
    jetztZeit += dt; for (const l of [...laeufe]) { l.t += dt / l.dauer; l.tun(klemm(l.t)); neu = true; if (l.t >= 1) { laeufe.delete(l); l.fertig(); } }
  }
  function malen() { s.sehen(kam, verdeckt); s.malen(); neu = false; }
  let letzte = 0;
  function bild(zeit) {
    const dt = Math.min(0.05, (zeit - letzte) / 1000 || 0), echt = (zeit - letzte) / 1000; letzte = zeit; if (laeufe.size && echt < 0.2) { langsam = langsam * 0.95 + echt * 0.05; if (langsam > 0.03 && dichte > 1) { dichte = Math.max(1, dichte - 0.5); langsam = 0; groesse(); } }
    schritt(dt); if (neu) malen(); requestAnimationFrame(bild);
  }
  function groesse() { s.groesse(buehne.clientWidth, buehne.clientHeight, dichte); neu = true; }
  function leisteMessen(dauer = 0) { const von = verdeckt, nach = leiste.offsetHeight; if (Math.abs(von - nach) < 1) return; if (!dauer) { verdeckt = nach; neu = true; } else lauf(dauer, t => { verdeckt = misch(von, nach, weich(t)); }); }

  // ---------- Kamera
  const oben = (x = 0, z = -3.4, az = 0, halb = 9.4, breit = 1.62) => ({ x, y: 0, z, az, el: 90, halb, fov: 16, breit });
  function gekippt(el) { const q = weich((el - 8) / 82), a = oben(); return { x: misch(0.3, 0, q), y: misch(1.9, 0, q), z: misch(0, a.z, q), az: 0, el, halb: Math.exp(misch(Math.log(4.5), Math.log(a.halb), q)), fov: misch(30, 16, q), breit: misch(1.85, a.breit, q) }; }
  function hinten() { const v = s.vorn, a = s.auto.position; return { x: a.x + v.x * 5, y: 0.7, z: a.z + v.z * 5, az: s.richtung - 90, el: 13.3, halb: 6.6, fov: 46, breit: 1.3 }; }
  const drehung = (von, nach) => ((nach - von) % 360 + 540) % 360 - 180;  // kürzester Weg
  // erst drehen, dann sinken; auf dem Rückweg erst steigen, dann drehen
  function fliegen(ziel, dauer) {
    const a = Object.assign({}, kam), weg = drehung(a.az, ziel.az), steigt = ziel.el > a.el, dreht = Math.abs(weg) > 1 && Math.abs(a.el - ziel.el) > 5;
    return lauf(dauer, t => {
      const d = weich(!dreht ? t : steigt ? (t - 0.5) / 0.5 : t / 0.5), e = weich(!dreht ? t : steigt ? t / 0.62 : (t - 0.38) / 0.62);
      kam = { x: misch(a.x, ziel.x, e), y: misch(a.y, ziel.y, e), z: misch(a.z, ziel.z, e), az: a.az + weg * d, el: misch(a.el, ziel.el, e), halb: Math.exp(misch(Math.log(a.halb), Math.log(ziel.halb), e)), fov: misch(a.fov, ziel.fov, e), breit: misch(a.breit, ziel.breit, e) };
    });
  }

  // ---------- Leiste und Fingertipps
  function sagen(t, zusatz, richtig) { RadlVorlesen.still(); titel.parentNode.classList.toggle('richtig', !!richtig); titel.textContent = t[0]; text.textContent = zusatz || t[1]; antworten.replaceChildren(); leisteMessen(0.35); }
  function knoepfe(...namen) { // löst mit der Nummer des Knopfs auf
    return new Promise(gut => { antworten.replaceChildren(...namen.map((n, i) => { const b = document.createElement('button'); b.className = 'knopf' + (i < namen.length - 1 ? ' hell' : ''); b.textContent = n; b.onclick = () => { antworten.replaceChildren(); gut(i); }; return b; })); leisteMessen(0.35); });
  }
  let tipp = null;
  buehne.addEventListener('click', e => { if (!tipp) return; const r = buehne.getBoundingClientRect(), wo = s.treffer(e.clientX - r.left, e.clientY - r.top), w = wo && tipp.pruefen(wo); if (w) { if (w === 'rechts') haken(e.clientX - r.left, e.clientY - r.top, document.body); const g = tipp.gut; tipp = null; g(w); } });
  const tippen = pruefen => new Promise(gut => { tipp = { pruefen, gut }; });
  const seiteGetippt = w => Math.abs(w.vor) < 3.4 && Math.abs(w.rechts) > 0.95 && Math.abs(w.rechts) < 4.4 ? (w.rechts > 0 ? 'rechts' : 'links') : null;
  function merken(bild, unterschrift) { merk.hidden = !bild; merk.classList.remove('richtig'); if (bild) { merk.querySelector('img').src = bild; merk.querySelector('p').textContent = unterschrift; } }
  function foto() { malen(); const c = document.createElement('canvas'), q = s.r.domElement, h = q.height * (1 - verdeckt / s.h); c.width = 540; c.height = Math.round(540 * Math.min(0.62, h / q.width)); const b = Math.min(q.width, h * c.width / c.height); c.getContext('2d').drawImage(q, (q.width - b) / 2, h - b * c.height / c.width, b, b * c.height / c.width, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.85); }

  // ---------- Schritt 1: vermuten und kippen
  let hoehe = 8, kippbar = false, ganzOben = null;
  function neigen(el) { hoehe = klemm(el, 8, 90); if (hoehe > 86.5) hoehe = 90; kam = gekippt(hoehe); neu = true; griff.style.top = (1 - (hoehe - 8) / 82) * 100 + '%'; kipp.setAttribute('aria-valuenow', Math.round(hoehe)); if (hoehe === 90 && ganzOben) { const g = ganzOben; ganzOben = null; g(); } }
  for (const feld of [buehne, kipp]) {
    let ab = null;
    feld.addEventListener('pointerdown', e => { if (!kippbar) return; ab = { y: e.clientY, el: hoehe }; feld.setPointerCapture(e.pointerId); });
    feld.addEventListener('pointermove', e => { if (ab && kippbar) neigen(ab.el + (ab.y - e.clientY) / (feld === kipp ? kipp.querySelector('.bahn').clientHeight : (s.h - verdeckt) * 0.62) * 82); });
    for (const n of ['pointerup', 'pointercancel']) feld.addEventListener(n, () => { ab = null; });
  }
  kipp.addEventListener('keydown', e => { const d = { ArrowUp: 6, ArrowRight: 6, ArrowDown: -6, ArrowLeft: -6, Home: -90, End: 90 }[e.key]; if (d && kippbar) { e.preventDefault(); neigen(hoehe + d); } });

  async function vermuten() {
    s.anfang(); s.fuchs.visible = true; merken(); kipp.hidden = true; hoehe = 8; kam = gekippt(8);
    const bilder = mischen([...karten.children]); karten.replaceChildren(...bilder); bilder.forEach((b, i) => { b.querySelector('b').textContent = 'ABC'[i]; b.classList.remove('gewaehlt'); });
    for (;;) {
      karten.hidden = false; sagen(TEXTE.raten); leisteMessen(0.5);
      const wahl = await new Promise(gut => { for (const b of karten.children) b.onclick = () => gut(b); });
      for (const b of karten.children) { b.onclick = null; b.classList.toggle('gewaehlt', b === wahl); } await pause(0.45);
      karten.hidden = true; merken(wahl.querySelector('img').src, 'Deine Vermutung'); sagen(TEXTE.kippen); neigen(8); kipp.hidden = false; kippbar = true;
      await new Promise(gut => { ganzOben = gut; });
      const art = wahl.dataset.art; sagen(TEXTE.passt); let sagtJa = await knoepfe('Nein, neu wählen', 'Ja') === 1;
      if (art === 'richtig') { fertig(); merk.classList.add('richtig'); sagen(sagtJa ? TEXTE.richtig : TEXTE.doch, '', sagtJa); await knoepfe('Weiter'); break; }
      if (sagtJa) { sagen(TEXTE[art]); await knoepfe('Neu wählen'); }
      kippbar = false; kipp.hidden = true; const von = hoehe; await lauf(1.6, t => neigen(misch(von, 8, weich(t)) > 86.4 ? 86.4 : misch(von, 8, weich(t)))); merken();
    }
    kippbar = false; kipp.hidden = true; merken(); const von = hoehe; if (von < 90) await lauf(1, t => neigen(misch(von, 90, weich(t))));
  }
  function mischen(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ---------- Schritt 2: mitfahren
  async function mitfahren() {
    sagen(TEXTE.tippen); let ring = true; (async () => { while (ring) await lauf(1.5, t => s.ringStand(1, Math.sin(t * Math.PI * 2))); await lauf(0.25, t => s.ringStand(1 - t)); })();
    await tippen(w => Math.hypot(w.vor, w.rechts) < 3.6); ring = false; titel.textContent = 'Mitfahren'; text.textContent = 'Du fährst jetzt hinter dem Auto mit.';
    await fliegen(hinten(), 4);
    lauf(0.8, t => s.seite('rechts', 0, weich(t)));
    const a = s.auto.position.x, f = s.fuchs.position.x; await lauf(4.6, t => { const w = weich(t); s.autoNach(a - 9 * w, -SPUR, 180); s.fuchsNach(f + 7 * w); kam = hinten(); });
    s.beleuchten(0, 0); sagen(TEXTE.hinten); await knoepfe('Von oben'); const b = foto();
    titel.textContent = 'Ansicht von oben'; text.textContent = 'Achte auf die gelbe Fläche.'; await fliegen(oben(-1.6), 5.2);
    merken(b, 'Von hinten'); lauf(0.4, t => s.pfeilDeckung(t)); sagen(TEXTE.oben); await knoepfe('Weiter'); merken(); await lauf(0.3, t => { s.seite('rechts', 0, 1 - t); s.pfeilDeckung(1 - t); });
  }

  // ---------- Schritt 3: von oben üben. bild: wohin das Auto auf dem Bild fährt
  const AZ = { hoch: 0, rechts: 90, runter: 180, links: 270 };           // Drehung des Bildes gegenüber „hinter dem Auto“
  const STRASSE = [{ bild: 'hoch', richtung: 180 }, { bild: 'rechts', richtung: 0 }, { bild: 'runter', richtung: 180 }];
  const NORDEN_OBEN = { hoch: 90, links: 180, rechts: 0, runter: 270 };  // auf dem Platz bleibt Norden oben, das Auto dreht sich
  async function aufgabe(a, nr) {
    const platz = !!a.platz, richtung = platz ? NORDEN_OBEN[a.bild] : a.richtung, r = richtung * Math.PI / 180, v = { x: Math.cos(r), z: -Math.sin(r) };
    const ziel = platz ? { x: PLATZ.x, z: PLATZ.z } : { x: 1.4, z: richtung ? -SPUR : SPUR }, weg = platz ? 5 : 6.5;
    s.fuchs.visible = false; s.autoNach(ziel.x - v.x * weg, ziel.z - v.z * weg, richtung); s.beleuchten(ziel.x, ziel.z);
    const sicht = () => platz ? oben(PLATZ.x, PLATZ.z, 0, 9, 1.5) : oben(ziel.x + v.x * 1.2, ziel.z / 2 + v.z * 1.2, a.az, 7.6, 1.3);
    a.az = platz ? 0 : richtung - 90 + AZ[a.bild]; kam = sicht(); neu = true;
    sagen(platz ? TEXTE.platz : TEXTE.aufgabe, 'Aufgabe ' + nr + ': ' + (platz ? TEXTE.platz : TEXTE.aufgabe)[1]);
    await lauf(platz ? 2 : 1.8, t => { const w = 1 - (1 - t) ** 2; s.autoNach(ziel.x - v.x * weg * (1 - w), ziel.z - v.z * weg * (1 - w), richtung); });
    let offen = true; const zeigeSeiten = () => lauf(0.35, t => { s.seite('rechts', t, 0); s.seite('links', t, 0); }), zeigePfeil = () => s.pfeil.visible || lauf(0.4, t => s.pfeilDeckung(t));
    if (platz) pause(PFEIL_SPAETER).then(() => { if (offen) zeigePfeil(); }); else zeigePfeil();
    await zeigeSeiten(); let wahl = await tippen(seiteGetippt), ohneHilfe = wahl === 'rechts'; offen = false;
    if (!ohneHilfe) {
      const pf = s.pfeil.visible; sagen(TEXTE.hilfe); if (pf) lauf(0.4, t => s.pfeilDeckung(1 - t)); await fliegen(hinten(), 3.8);
      while (await tippen(seiteGetippt) !== 'rechts') sagen(TEXTE.hand);
    }
    fertig(); await lauf(0.4, t => { s.seite('rechts', 1, t, GRUEN); s.seite('links', 1 - t, 0); });
    if (!ohneHilfe) { await pause(0.5); await fliegen(sicht(), 4.6); }
    zeigePfeil(); sagen(['Genau.', GENAU[a.bild]], '', true); await knoepfe('Weiter'); s.seite('rechts', 0, 0); s.pfeilDeckung(0); return ohneHilfe;
  }
  async function ueben() {
    let nr = 0, serie = 0, vorher = 'runter', hatRunter = false; let ausgelassen = false;
    const naechste = async a => { const gut = await stueck(aufgabe(a, ++nr)); if (gut === UEBERSPRUNGEN) { abbrechen(); ausgelassen = true; return true; } return gut; }; // Übersprungenes zählt mit, damit ein Ende kommt
    for (const a of STRASSE) await naechste(a);
    while (serie < SERIE && nr < HOECHSTENS) {
      let bild = serie === SERIE - 1 && !hatRunter ? 'runter' : mischen(['links', 'rechts', 'runter', 'runter', 'hoch']).find(b => b !== vorher); // „nach unten“ kommt in jeder Serie vor
      if (await naechste({ bild, platz: true })) { serie++; hatRunter = hatRunter || bild === 'runter'; } else { serie = 0; hatRunter = false; } vorher = bild;
    }
    return serie >= SERIE && !ausgelassen;
  }

  // Nach dem Überspringen alles abräumen. Der alte Abschnitt wartet danach für immer und wird vergessen
  function abbrechen() { laeufe.clear(); tipp = ganzOben = null; kippbar = false; kipp.hidden = karten.hidden = true; merken(); s.ringStand(0); s.pfeilDeckung(0); s.seite('rechts', 0, 0); s.seite('links', 0, 0); antworten.replaceChildren(); leisteMessen(); }
  async function ablauf() {
    for (;;) {
      if (await stueck(vermuten()) === UEBERSPRUNGEN) { abbrechen(); neigen(90); } if (await stueck(mitfahren()) === UEBERSPRUNGEN) abbrechen();
      const gut = await ueben(); fertig(); sagen(gut ? TEXTE.ende : TEXTE.weiterUeben, '', false); $('startseite').hidden = false; await knoepfe('Noch einmal'); $('startseite').hidden = true;
    }
  }

  const laut = $('vorlesen'); laut.hidden = !RadlVorlesen.moeglich;
  laut.onclick = () => { if (laut.getAttribute('aria-pressed') === 'true') RadlVorlesen.still(); else RadlVorlesen.lies(titel.textContent.replace(/([^.?!])$/, '$1.') + ' ' + text.textContent, an => laut.setAttribute('aria-pressed', an)); };

  try {
    s = new RadlStrasse(buehne); kam = gekippt(8); groesse(); new ResizeObserver(() => { groesse(); leisteMessen(); }).observe(buehne);
    window.radlPerspektive = { s, schritt, malen, neigen, get kam() { return kam; }, get verdeckt() { return verdeckt; } }; ablauf(); leisteMessen(); if (!window.radlFilm) requestAnimationFrame(bild);
  } catch (e) { console.error(e); titel.textContent = 'Die Übung lässt sich auf diesem Gerät nicht anzeigen.'; text.textContent = 'Bitte Safari oder Chrome aktualisieren.'; karten.hidden = true; }
})();
