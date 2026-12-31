/* Freies Feld: zeichnet, was platz.js rechnet, und nimmt Tippen und Ziehen entgegen. */
(function () {
  'use strict';
  const { neu, ruhig, FARBEN, pfeilForm } = window.RadlKarte, { BILD, ZEICHNUNG } = window.RadlFiguren, P = window.RadlPlatz;
  const { Platz, SZENEN, RAND, ZEBRA_HALB, NEBEN, KREIS } = P, { Uebungsplatz } = window.RadlUebungsplatz;
  const $ = id => document.getElementById(id), WELT = 520, SVG = 'http://www.w3.org/2000/svg';
  const NAME = { fuchs: 'Radlfuchs', rad: 'Radfahrer', auto: 'Auto', transporter: 'Transporter', lkw: 'Lkw', fuss: 'Fußgänger', ampel: 'Ampel', zebra: 'Zebrastreifen', parkt: 'Parkendes Auto',
    206: 'Stoppschild', 205: 'Vorfahrt gewähren', 306: 'Vorfahrtstraße', 301: 'Vorfahrt', 350: 'Fußgängerüberweg', 215: 'Kreisverkehr', 237: 'Radweg' }; // Zeichen nach der StVO, kurz gefasst
  // Name, Bodenbild, so viel ist mindestens zu sehen, womit es beginnt, und was fest dazugehört: [Teil, x, y, Größe oder Winkel]
  const rundum = f => [0, 1, 2, 3].flatMap(f);
  const STRASSEN = {
    kreuzung: { name: 'Kreuzung', boden: 'platz', kern: [370, 322] },
    einmuendung: { name: 'Einmündung', boden: 'platz-einmuendung', kern: [370, 322] },
    // Zeichen 215 unter 205 an jeder Einfahrt. Zeichen 350 nur für die Ausfahrten, vor der Einfahrt ist es entbehrlich (VwV-StVO zu § 26, Randnummer 13)
    kreisverkehr: { name: 'Kreisverkehr', boden: 'platz-kreisverkehr', kern: [440, 404], fest: P => rundum(a => { const e = P.ort(a, 104, 57), r = P.ort(a, 111, -56), i = P.ort(a, 109, 0); return [['205', e.x, e.y - 8.5], ['215', e.x, e.y + 9], ['350', r.x, r.y], ['350', i.x, i.y, 12]]; }) },
    gerade: { name: 'Gerade Straße', boden: 'platz-gerade', kern: [370, 322], anfang: { dinge: [['zebra', 0, 0]] }, fest: () => [['auto', 117, 35.2, 90], ['auto', 167, 35.2, 90]] },
    // mitte: was in der Bildmitte liegt. Feste Zeichen am Kreisverkehr, am Zebrastreifen, am Radweg und an den beiden Einmündungen unten
    uebungsplatz: { name: 'Verkehrsübungsplatz', boden: 'platz-uebungsplatz', kern: [684, 562], mitte: [0, -45], gross: 1.25, // der ganze Platz ist zu sehen, deshalb alles darauf etwas größer
      anfang: { dinge: [['fuchs', -10, 134], ['rad', -210, 14], ['rad', -145, -100], ['rad', 0, -150], ['rad', 288, 70], ['rad', 125, 95], ['fuss', 34, -205]] },
      fest: () => [...[[56, 82], [-56, -82], [82, -56], [-82, 56]].flatMap(([x, y]) => [['205', 110 + x, y - 10], ['215', 110 + x, y + 11, 20]]), ['205', -177, 103], ['205', 63, 119], ['301', -186, 210], ['301', 54, 210], ['301', 166, 119], ['301', -68, 104], ['350', 10, -120], ['350', 58, -210], ['237', 30, 104]] }
  };
  const DATEI = { 350: '350-10' };
  const bildVon = nr => `bilder/schilder/Zeichen_${DATEI[nr] || nr}.svg`;
  const PFAD = {
    links: '<path d="M9 5 4 10l5 5M4.5 10H14q5 0 5 5v5"/>', gerade: '<path d="M12 21V4M6 9.5 12 3.5l6 6"/>', rechts: '<path d="M15 5l5 5-5 5M19.5 10H10q-5 0-5 5v5"/>',
    los: '<path class="voll" d="M7 4.5v15L19 12z"/>', drehen: '<path d="M19.5 12a7.5 7.5 0 1 1-2.5-5.6M19.5 3v5h-5"/>', weg: '<path d="M4 7h16M9.5 7V4h5v3M6 7l1 13h10l1-13"/>', zurueck: '<path d="M9 5 4 10l5 5M4.5 10H15a5 5 0 0 1 0 10h-3"/>', haken: '<path d="M4 12.5 9.5 18 20 6.5"/>'
  };
  // Zeichen 293: Balken und Lücken gleich breit, 0,5 m
  const BALKEN = [0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${(-RAND + 1.7 + i * 6.86).toFixed(2)}" y="${-ZEBRA_HALB}" width="3.43" height="${2 * ZEBRA_HALB}"/>`).join('');
  const ZEBRASTREIFEN = `<svg viewBox="${-RAND} ${-ZEBRA_HALB} ${2 * RAND} ${2 * ZEBRA_HALB}" aria-hidden="true"><g fill="#fff">${BALKEN}</g></svg>`;
  const zeichen = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${PFAD[n]}</svg>`;
  const AMPEL = '<svg viewBox="-6 -12.5 12 25" aria-hidden="true"><rect class="ampelkasten" x="-5" y="-11.5" width="10" height="23" rx="2.8"/><circle cy="-7" r="3"/><circle r="3"/><circle cy="7" r="3"/></svg>';

  const feld = $('platz'), neuZeichnen = { beiAenderung: () => { schmutzig = true; } }, strassenplatz = new Platz(neuZeichnen);
  let platz = strassenplatz, uebungsplatz = null; // der Verkehrsübungsplatz hat eigene Wege, siehe uebungsplatz.js
  let schmutzig = true, gewaehlt = null, inHand = null, zug = null, pause = false, sicht = { k: 1, ox: 0, oy: 0 }, papierkorb = null, bedienung = null, geraeumt = null, uhr = 0;
  const boden = neu('img', 'boden', feld); boden.alt = ''; boden.draggable = false;
  const linien = feld.appendChild(document.createElementNS(SVG, 'svg')); linien.setAttribute('class', 'linien');
  const welt = linien.appendChild(document.createElementNS(SVG, 'g')), striche = welt.appendChild(document.createElementNS(SVG, 'g')), pfeile = welt.appendChild(document.createElementNS(SVG, 'g'));
  const bilder = new Map(); // Ding => { el, schatten, zweites }

  // ---------- Aussehen
  function masse(typ) {
    if (typ === 'ampel') return [12, 25];
    if (typ === 'zebra') return [2 * RAND, 2 * ZEBRA_HALB];
    if (typ === 'fuchs' || typ === 'rad') return [23.5, 28.2];
    if (typ === 'fuss') return [15, 15];
    if (typ === 'parkt') typ = 'auto';
    if (BILD[typ]) return [BILD[typ][1], BILD[typ][2]];
    return [19, 19];
  }
  function leib(typ) {
    if (typ === 'ampel') return AMPEL;
    if (typ === 'zebra') return ZEBRASTREIFEN;
    if (typ === 'parkt') typ = 'auto';
    if (ZEICHNUNG[typ]) return ZEICHNUNG[typ]();
    if (BILD[typ]) return `<img src="bilder/${BILD[typ][0]}" alt="" draggable="false">`;
    return `<img src="${bildVon(typ)}" alt="" draggable="false">`;
  }
  function koerper(typ, klasse, eltern) {
    const e = neu('div', klasse, eltern), [b, h] = masse(typ).map(m => m * (STRASSEN[strasse].gross || 1));
    e.style.setProperty('--b', b); e.style.setProperty('--h', h);
    const l = neu('div', 'leib', e, leib(typ));
    if (BILD[typ]) neu('b', 'blink l', e), neu('b', 'blink r', e);
    e.leib = l; return e;
  }

  // ---------- Auswahl links
  function teil(typ, name, eltern) {
    const b = neu('button', 'teil', eltern, `<span class="bild">${leib(typ)}</span><span>${name}</span>`); b.type = 'button'; b.dataset.typ = typ;
    if (typ === 'ampel') lichter(b, 'rot');
    b.addEventListener('pointerdown', e => zugAusAuswahl(e, typ, b));
    b.addEventListener('click', () => { if (b.gezogen) { b.gezogen = false; return; } if (!platz.darf(typ)) { if (!hinweis) hinweisen(warumNicht(typ)); return; } nehmen(inHand && inHand.b === b ? null : { typ, b }); });
    b.addEventListener('dragstart', e => e.preventDefault());
    return b;
  }
  function nehmen(x) { // antippen statt ziehen: erst das Teil, dann die Stelle auf der Kreuzung
    if (inHand) inHand.b.classList.remove('inhand');
    inHand = x; if (x) { x.b.classList.add('inhand'); waehlen(null); }
  }

  const warumNicht = typ => platz.sz.uebung ? 'Der Platz ist voll. Erst ein Rad wegnehmen, dann passt wieder eines dazu' : typ === 'parkt' && platz.faehrt ? 'Das parkende Auto kommt vor dem Losfahren dazu' : platz.sz.gerade ? 'Am Zebrastreifen parkt niemand, dort bleibt die Sicht frei' : 'Zebrastreifen und Ampel stehen nie nah beieinander';
  let hinweis = null; const melder = { gezeichnet() {}, abgelegt() {}, geraten() {}, gewechselt() {} }; // hier hängt sich ideen.js ein
  function hinweisen(satz) {
    if (hinweis) hinweis.remove(); const h = hinweis = neu('p', 'hinweis', feld); h.textContent = satz; h.setAttribute('role', 'status');
    setTimeout(() => { h.remove(); if (hinweis === h) hinweis = null; }, 2000 + satz.length * 45);
  }

  // ---------- Ziehen
  const zuWelt = (x, y) => { const r = feld.getBoundingClientRect(); return [(x - r.left - sicht.ox) / sicht.k, (y - r.top - sicht.oy) / sicht.k]; };
  const imFeld = (x, y) => { const r = feld.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
  function zugAusAuswahl(e, typ, b) {
    if (e.button || zug) return;
    if (!platz.darf(typ)) { hinweisen(warumNicht(typ)); return; }
    b.gezogen = false;
    zug = { id: e.pointerId, typ, x: e.clientX, y: e.clientY, neu: true, los: false, b, hoch: e.pointerType === 'mouse' ? 0 : 34 };
  }
  function zugAnfangen(ev) {
    zug.los = true; if (zug.b) { zug.b.gezogen = true; try { zug.b.setPointerCapture(zug.id); } catch (e) { /* schon losgelassen */ } }
    nehmen(null); waehlen(null);
    if (zug.neu) { zug.geist = koerper(zug.typ, 'geist', document.body); zug.geist.style.setProperty('--k', sicht.k + 'px'); if (zug.typ === 'ampel') lichter(zug.geist, 'rot'); }
    if (!papierkorb) papierkorb = neu('div', 'papierkorb', feld, '<svg viewBox="0 0 24 24"><path d="M4 7h16M9.5 7V4.2h5V7M6 7l1 13h10l1-13M10 11v5.5M14 11v5.5"/></svg>');
    papierkorb.hidden = zug.neu; ev.preventDefault();
  }
  const ueberKorb = (x, y) => { if (zug.neu || !papierkorb) return false; const r = papierkorb.getBoundingClientRect(); return x > r.left - 8 && x < r.right + 8 && y > r.top - 8 && y < r.bottom + 8; };
  addEventListener('pointermove', e => {
    if (!zug || e.pointerId !== zug.id) return;
    const dx = e.clientX - zug.x, dy = e.clientY - zug.y;
    if (!zug.los) { if (Math.hypot(dx, dy) < 7 || zug.d && zug.d.fest) return; zugAnfangen(e); }
    const x = e.clientX + (zug.vx || 0), y = e.clientY + (zug.vy || 0) - (zug.neu ? zug.hoch : 0), drin = imFeld(x, y);
    if (zug.neu) {
      if (drin && !zug.d) { zug.d = platz.neu(zug.typ, ...zuWelt(x, y), true); zug.vorhanden = bilder.has(zug.d); }
      else if (!drin && zug.d) { if (zug.vorhanden) zug.d.zieht = null; else platz.weg(zug.d); zug.d = null; }
      zug.geist.style.transform = `translate(${x}px,${y}px)`; zug.geist.style.visibility = zug.d ? 'hidden' : 'visible';
    }
    if (zug.d) { zug.d.zieht = [x, y]; platz.bewegen(zug.d, ...zuWelt(x, y)); if (zug.neu && zug.typ === 'ampel' && !zug.vorhanden) platz.ampelRot(zug.d); if (!zug.neu) papierkorb.classList.toggle('drueber', ueberKorb(e.clientX, e.clientY) || !imFeld(e.clientX, e.clientY)); }
  });
  function zugEnde(e, abbruch) {
    if (!zug || e.pointerId !== zug.id) return;
    const z = zug, korb = z.los && !z.neu && (ueberKorb(e.clientX, e.clientY) || !imFeld(e.clientX, e.clientY)); zug = null;
    if (z.geist) z.geist.remove();
    if (papierkorb) { papierkorb.remove(); papierkorb = null; }
    if (!z.los) { if (z.d && !abbruch) antippen(z.d); return; }
    if (z.b) setTimeout(() => { z.b.gezogen = false; }, 60);
    if (!z.d) return;
    z.d.zieht = null; schmutzig = true; if (!korb && !abbruch && platz.festmachen) platz.festmachen(z.d);
    if (!korb && !abbruch) melder.abgelegt(z.d);
    if (korb || abbruch && z.neu && !z.vorhanden) { platz.weg(z.d); return; }
    if (abbruch) { platz.bewegen(z.d, ...z.vorher); return; }
    const b = bilder.get(z.d); if (b) for (const e of b.el ? [b.el] : b.mehr) { e.classList.add('gleitet'); setTimeout(() => e.classList.remove('gleitet'), 230); }
    if (z.d.art === 'fahrzeug' || z.d.art === 'fuss') waehlen(z.d);
    if (z.d.art === 'schild' && z.neu && !z.vorhanden) hinweisen(ZUSAMMEN);
    if (!korb && !abbruch) melder.geraten(z.d);
  }
  addEventListener('pointerup', e => zugEnde(e, false)); addEventListener('pointercancel', e => zugEnde(e, true));
  const ZUSAMMEN = 'Vorfahrtsschilder gehören zusammen: Die anderen Straßen bekommen das passende Schild dazu';
  function dingAnfassen(e, d) {
    if (e.button || zug || inHand) return; // mit einem Teil in der Hand legt der Tipp es ab, auch dicht neben etwas anderem
    e.stopPropagation();
    if (d.stand !== 'steht') { waehlen(d); return; }
    if (d.art === 'schild') { const a = d.tipparm; d.arm = a; d.typ = d.typen[a]; d.basis = { ...d.typen, [a]: undefined }; Object.assign(d, platz.schildOrt(a)); d.wx = d.x; d.wy = d.y; }
    if (d.art === 'parkt' && platz.faehrt) { hinweisen('Das parkende Auto bleibt während der Fahrt stehen'); return; }
    const r = feld.getBoundingClientRect(); // am Griffpunkt festhalten, nicht an der Mitte
    zug = { id: e.pointerId, typ: d.typ, d, x: e.clientX, y: e.clientY, los: false, vx: d.x * sicht.k + sicht.ox + r.left - e.clientX, vy: d.y * sicht.k + sicht.oy + r.top - e.clientY, vorher: [d.wx, d.wy] };
    try { e.target.setPointerCapture(e.pointerId); } catch (f) { /* Prüfung ohne echten Finger */ }
  }
  function antippen(d) {
    if (d.art === 'ampel' && gewaehlt === d) { const arm = d.tipparm == null ? d.arm : d.tipparm; platz.ampelStellen(arm, platz.farbe(arm) === 'gruen' ? 'rot' : 'gruen'); schmutzig = true; return; }
    waehlen(gewaehlt === d ? null : d);
  }
  feld.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('.bedienung,.griff') && !inHand) return;
    if (inHand) { const t = inHand.typ, erstes = !platz.finde('schild'), d = platz.neu(t, ...zuWelt(e.clientX, e.clientY)); nehmen(null); if (d && d.art !== 'schild') waehlen(d); else if (d && erstes) hinweisen(ZUSAMMEN); if (d) { melder.abgelegt(d); melder.geraten(d); } e.preventDefault(); return; }
    waehlen(null);
  });
  feld.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { nehmen(null); waehlen(null); }
    if (inHand && (e.key === 'Enter') && e.target !== inHand.b) return;
    const d = gewaehlt; if (!d || e.target.closest && e.target.closest('.bedienung,.auswahl,.leiste')) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && !d.fest) { platz.weg(d); waehlen(null); e.preventDefault(); }
    const s = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
    if (s && d.stand === 'steht' && !d.fest) { platz.bewegen(d, d.x + s[0], d.y + s[1]); e.preventDefault(); }
  });

  // ---------- Bedienung am gewählten Ding
  function waehlen(d) {
    if (gewaehlt === d && d) { schmutzig = true; return; }
    gewaehlt = d; schmutzig = true;
  }
  function knopf(eltern, bild, wort, tun, an) {
    const b = neu('button', '', eltern, (bild.startsWith('<') ? bild : zeichen(bild)) + `<span>${wort}</span>`); b.type = 'button';
    if (an !== undefined) b.setAttribute('aria-pressed', an);
    b.addEventListener('click', () => { tun(); schmutzig = true; }); return b;
  }
  function bedienungBauen() {
    const d = gewaehlt && platz.dinge.includes(gewaehlt) && gewaehlt.stand !== 'weg' && !(zug && zug.los) ? gewaehlt : null;
    const stand = d ? [d.nr, d.stand, d.seite, d.wunsch, d.typ, d.art === 'schild' && [d.tipparm, ...Object.values(d.typen)], d.art === 'fahrzeug' && [d.arm, d.kante, lenkt(d) && platz.sz.uebung && platz.knotenVor(d)], d.art === 'ampel' && [platz.farbe(tippArm(d)), platz.ampel.auto, platz.ampel.ziel, tippArm(d)]].join() : '';
    if (!d && gewaehlt && gewaehlt.stand === 'weg') gewaehlt = null;
    if (bedienung && bedienung.stand === stand) { if (d) bedienungSetzen(d); return; }
    const frisch = !bedienung || bedienung.nr !== (d && d.nr);
    if (bedienung) { bedienung.remove(); bedienung = null; }
    if (!d) return;
    const b = bedienung = neu('div', 'bedienung', feld); b.stand = stand; b.nr = d.nr; if (!frisch) b.style.animation = 'none';
    b.setAttribute('role', 'group'); b.setAttribute('aria-label', NAME[d.typ]);
    const tafel = d.art === 'schild' && d.typen[tippArm(d)];
    if (['schild', 'zebra', 'parkt'].includes(d.art)) neu('h2', '', b).textContent = NAME[tafel || d.typ];
    if (tafel) { // auf derselben Straße gibt es immer zwei Möglichkeiten
      const r = neu('div', 'reihe', b), arm = tippArm(d); for (const t of P.VORFAHRT[tafel] > 0 ? ['306', '301'] : ['205', '206']) knopf(r, `<img src="${bildVon(t)}" alt="">`, NAME[t], () => { const o = platz.schildOrt(arm); d.typ = t; d.basis = { ...d.typen }; platz.bewegen(d, o.x, o.y); }, t === tafel);
    }
    if (d.art === 'fahrzeug' && d.seite === 'rein' && lenkt(d)) {
      const wege = [['links', 'Links', -1], ['gerade', 'Geradeaus', 0], ['rechts', 'Rechts', 1]].filter(w => platz.wuensche(d).includes(w[2])); let r;
      if (imKreis(d)) wege.reverse().forEach((w, i) => { w[1] = `${i + 1}. Ausfahrt`; });
      if (wege.length > 1) { r = neu('div', 'reihe', b); wege.forEach(([z, w, n]) => knopf(r, z, w, () => platz.wuenschen(d, n), d.wunsch === n)); }
    }
    if (d.art === 'ampel') {
      const r = neu('div', 'reihe', b), arm = tippArm(d), f = platz.farbe(arm);
      [['rot', 'Rot', '#f0352b'], ['gelb', 'Gelb', '#ffc414'], ['gruen', 'Grün', '#35c451']].forEach(([z, w, c]) => knopf(r, `<i class="licht" style="background:${c}"></i>`, w, () => platz.ampelStellen(arm, z), !platz.ampel.auto && f === z));
      const a = neu('div', 'reihe', b), k = knopf(a, `<i class="kasten">${zeichen('haken')}</i>`, 'Schaltet von selbst', () => platz.ampelAuto(!platz.ampel.auto), platz.ampel.auto); k.className = 'zeile';
      if (!d.fest) knopf(neu('div', 'reihe', b), 'weg', 'Löschen', () => { platz.weg(d); waehlen(null); }).className = 'zeile';
    } else {
      const r = neu('div', 'reihe', b), geht = d.art === 'fuss';
      if (d.art === 'fahrzeug' || geht) {
        if (d.stand === 'steht') { knopf(r, 'los', geht ? 'Losgehen' : 'Losfahren', () => { pause = false; platz.los(d); waehlen(null); }); knopf(r, 'drehen', 'Drehen', () => platz.drehen(d)); }
        else knopf(r, 'zurueck', 'Zurück', () => { einzelnZurueck(d); waehlen(null); });
      }
      knopf(r, 'weg', tafel ? 'Alle Schilder löschen' : 'Löschen', () => { platz.weg(d); waehlen(null); });
    }
    bedienungSetzen(d);
  }
  const lenkt = d => d.stand === 'steht' || !!platz.lenkbar && d.stand === 'faehrt' && platz.lenkbar(d); // auf dem Übungsplatz lässt sich die Richtung auch unterwegs wählen
  const imKreis = d => platz.imKreis ? platz.imKreis(d) : !!platz.sz.kreis;
  const tippArm = d => d.tipparm == null ? d.arm : d.tipparm;
  function einzelnZurueck(d) { if (platz.zurueckstellen) { platz.zurueckstellen(d); return; } d.stand = 'steht'; d.x = d.wx; d.y = d.wy; platz.einordnen(d); schmutzig = true; }
  function bedienungSetzen(d) { // auf den Rasen neben der Straße, damit Fahrbahn und Schilder frei bleiben
    const b = bedienung, w = b.offsetWidth, h = b.offsetHeight, W = feld.clientWidth, H = feld.clientHeight, { k, ox, oy } = sicht;
    const p = d.art === 'ampel' ? platz.ort(tippArm(d), 47, NEBEN) : d.art === 'schild' ? platz.schildOrt(tippArm(d)) : d, x = p.x * k + ox, y = p.y * k + oy, frei = 60 * k; let best = null;
    if (platz.sz.uebung) { danebenSetzen(d, b, x, y); return; }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const l0 = sx > 0 ? ox + frei : ox - frei - w, t0 = sy > 0 ? oy + frei : oy - frei - h;
      const l = Math.max(10, Math.min(W - w - 10, sx > 0 ? Math.max(l0, Math.min(x + 40, W)) : Math.min(l0, Math.max(x - w - 40, 0))));
      const t = Math.max(10, Math.min(H - h - 10, sy > 0 ? Math.max(t0, y - h / 2) : Math.min(t0, y - h / 2)));
      const deckt = platz.dinge.filter(e => { const f = e.art === 'schild' || e.art === 'ampel' ? 12 : 16, ex = e.x * k + ox, ey = e.y * k + oy; return ex > l - f * k && ex < l + w + f * k && ey > t - f * k && ey < t + h + f * k; });
      const eng = Math.max(0, sx > 0 ? l0 - l : l - l0) + Math.max(0, sy > 0 ? t0 - t : t - t0);
      const wert = Math.hypot(l + w / 2 - x, t + h / 2 - y) + eng * 0.6 + deckt.length * 160 + (deckt.includes(d) ? 900 : 0);
      if (!best || wert < best[0]) best = [wert, l, t];
    }
    b.style.transform = `translate(${best[1].toFixed(0)}px,${best[2].toFixed(0)}px)`;
    const seite = x < best[1] - 14 ? 'links' : x > best[1] + w + 14 ? 'rechts' : '', auf = y - best[2]; // Spitze zeigt zum Ding, wenn es daneben liegt
    if (seite && auf > 26 && auf < h - 26) { b.dataset.spitze = seite; b.style.setProperty('--spitze', auf.toFixed(0) + 'px'); } else delete b.dataset.spitze;
  }

  function danebenSetzen(d, b, x, y) { // Übungsplatz: neben das Ding, dort, wo am wenigsten verdeckt wird. Fährt es weiter, bleibt das Feld stehen
    if (d.stand === 'faehrt' && b.ort) return;
    const w = b.offsetWidth, h = b.offsetHeight, W = feld.clientWidth, H = feld.clientHeight, { k, ox, oy } = sicht, a = 34 * k; let best = null;
    for (const [l0, t0, seite] of [[x + a, y - h / 2, 'links'], [x - a - w, y - h / 2, 'rechts'], [x - w / 2, y + a, ''], [x - w / 2, y - a - h, '']]) {
      const l = Math.max(10, Math.min(W - w - 10, l0)), t = Math.max(10, Math.min(H - h - 10, t0));
      const deckt = platz.dinge.filter(e => { const ex = e.x * k + ox, ey = e.y * k + oy; return ex > l - 14 * k && ex < l + w + 14 * k && ey > t - 14 * k && ey < t + h + 14 * k; });
      const wert = Math.abs(l - l0) + Math.abs(t - t0) * (seite ? 0.1 : 1) + deckt.length * 60 + (deckt.includes(d) ? 900 : 0) + (seite ? 0 : 20);
      if (!best || wert < best[0]) best = [wert, l, t, seite];
    }
    const [, l, t, seite] = b.ort = best, auf = y - t; b.style.transform = `translate(${l.toFixed(0)}px,${t.toFixed(0)}px)`;
    if (seite && d.stand === 'steht' && auf > 26 && auf < h - 26) { b.dataset.spitze = seite; b.style.setProperty('--spitze', auf.toFixed(0) + 'px'); } else delete b.dataset.spitze;
  }

  // ---------- Zeichnen
  function lichter(e, farbe) { const c = e.querySelectorAll('circle'); if (e.farbe === farbe) return; e.farbe = farbe; const an = FARBEN[farbe]; ['rot-an', 'gelb-an', 'gruen-an'].forEach((n, i) => c[i].classList.toggle(n, !!an[i])); }
  const setze = (el, x, y, winkel = 0) => { el.style.transform = `translate(${(x * sicht.k + sicht.ox).toFixed(2)}px,${(y * sicht.k + sicht.oy).toFixed(2)}px)` + (winkel ? ` rotate(${winkel.toFixed(1)}deg)` : ''); };
  function griff(e, d, name, arm) { // arm: bei der Ampel von der ersten aus gezählt, bei Schildern die Straße selbst
    const g = neu('button', 'griff', e); g.type = 'button'; g.setAttribute('aria-label', name);
    g.addEventListener('pointerdown', ev => { if (arm !== undefined) d.tipparm = d.art === 'schild' ? arm() : (d.arm + arm) % 4; dingAnfassen(ev, d); });
    g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); antippen(d); } });
    g.addEventListener('contextmenu', ev => { ev.preventDefault(); if (d.stand === 'steht') platz.drehen(d); });
    return g;
  }
  function bildFuer(d) {
    let b = bilder.get(d); if (b) return b;
    if (d.art === 'schild') { // eine Tafel je Straße
      b = { mehr: (platz.armeVon ? platz.armeVon(d) : platz.sz.arme).map(a => { const e = koerper(d.typen[a], 'ding schild', feld); e.arm = a; griff(e, d, NAME[d.typen[a]], () => e.arm); e.typ = d.typen[a]; return e; }) }; bilder.set(d, b); return b;
    }
    b = { el: koerper(d.typ, `ding ${d.art} ${d.art === 'fahrzeug' ? d.typ : ''}`, feld), mehr: [] }; if (d.fest) b.el.classList.add('fix'); if (platz.sz.uebung && d.typ === 'rad') b.el.style.setProperty('--helm', HELM[d.nr % HELM.length]); griff(b.el, d, NAME[d.typ], d.art === 'ampel' ? 0 : undefined);
    if (d.art === 'ampel') for (const i of [1, 2, 3]) { const e = koerper('ampel', 'ding ampel schild', feld); griff(e, d, 'Ampel', i); b.mehr.push(e); }
    if (d.art === 'ampel') b.el.classList.add('schild');
    if (d.art === 'zebra') for (const i of [0, 1]) { const e = koerper('350', 'ding schild', feld); griff(e, d, NAME[350]); b.mehr.push(e); }
    bilder.set(d, b); return b;
  }
  const HELM = ['#3b8fd1', '#d8584d', '#3f9d5a', '#8e5bb5', '#f4c20d']; // auf dem Übungsplatz fahren viele, am Helm lassen sie sich auseinanderhalten
  function winkelVon(d) { return d.u ? Math.atan2(d.u.ort.dy, d.u.ort.dx) * 180 / Math.PI + 90 : d.winkel || 0; }
  function dingeZeichnen() {
    const da = new Set(platz.dinge), feldRand = feld.getBoundingClientRect();
    for (const [d, b] of bilder) if (!da.has(d)) { if (b.el) b.el.remove(); b.mehr.forEach(e => e.remove()); if (b.schatten) b.schatten.remove(); bilder.delete(d); }
    for (const d of platz.dinge) {
      const b = bildFuer(d), e = b.el, w = d.art === 'fahrzeug' || d.art === 'fuss' || d.art === 'parkt' ? winkelVon(d) : 0;
      if (d.art === 'schild') {
        const arme = platz.armeVon && platz.armeVon(d); // auf dem Übungsplatz wandert die Beschilderung beim Ziehen von Einmündung zu Einmündung
        if (arme && !arme.includes(b.mehr[0].arm)) b.mehr.forEach((x, i) => { x.arm = arme[i]; });
        for (const x of b.mehr) {
          x.hidden = !!platz.verdeckt && platz.verdeckt(d);
          const t = d.typen[x.arm], o = platz.schildOrt(x.arm), zieht = d.zieht && x.arm === d.arm;
          if (x.typ !== t) { x.typ = t; x.leib.innerHTML = leib(t); x.querySelector('.griff').setAttribute('aria-label', NAME[t]); const m = masse(t).map(m => m * (STRASSEN[strasse].gross || 1)); x.style.setProperty('--b', m[0]); x.style.setProperty('--h', m[1]); }
          if (zieht) x.style.transform = `translate(${d.zieht[0] - feldRand.left}px,${d.zieht[1] - feldRand.top}px)`; else setze(x, o.x, o.y);
          x.classList.toggle('gezogen', !!zieht); x.classList.toggle('gewaehlt', d === gewaehlt && tippArm(d) === x.arm);
        }
        continue;
      }
      e.hidden = d.stand === 'weg';
      if (d.zieht) e.style.transform = `translate(${d.zieht[0] - feldRand.left}px,${d.zieht[1] - feldRand.top}px)` + (w ? ` rotate(${w.toFixed(1)}deg)` : ''); else setze(e, d.x, d.y, w);
      e.classList.toggle('gezogen', !!d.zieht); e.classList.toggle('gewaehlt', d === gewaehlt);
      if (d.art === 'fahrzeug') {
        const u = d.u, rad = d.typ === 'fuchs' || d.typ === 'rad', z = !u ? 0 : d.stand === 'steht' ? d.seite === 'rein' && !imKreis(d) ? d.wunsch : 0 : // in den Kreis fährt niemand mit Zeichen ein (StVO § 8 Absatz 1a)
          rad ? u.zeichen || 0 : u.blinkt || 0;
        if (b.z !== z) { b.z = z; e.classList.toggle('links', z < 0); e.classList.toggle('rechts', z > 0); }
      }
      const rollt = !pause && d.stand === 'faehrt' && (d.art === 'fuss' ? d.geht : d.u && d.u.v > 4);
      if (b.rollt !== rollt) { b.rollt = rollt; e.classList.toggle('rollt', !!rollt); }
      if (d.art === 'ampel') [e, ...b.mehr].forEach((x, i) => { const arm = (d.arm + i) % 4; x.hidden = !platz.sz.arme.includes(arm); if (i || !d.zieht) { const p = platz.ort(arm, 47, NEBEN); setze(x, p.x, p.y); } lichter(x, platz.farbe(arm)); x.classList.toggle('gewaehlt', d === gewaehlt && tippArm(d) === arm); });
      if (d.art === 'zebra') { setze(e, d.x, d.y, d.arm % 2 ? 90 : 0); b.mehr.forEach((x, i) => setze(x, d.schilder[i].x, d.schilder[i].y)); }
      // Während der Fahrt bleibt am Start ein blasses Bild stehen
      const weg = d.stand !== 'steht' && d.start;
      if (weg && !b.schatten) { b.schatten = koerper(d.typ, `ding ${d.art} schatten`, null); feld.insertBefore(b.schatten, linien.nextSibling); }
      if (b.schatten) { if (weg) { setze(b.schatten, d.start[0], d.start[1], d.start[2]); b.schatten.classList.toggle('verdeckt', platz.dinge.some(e => e.art !== 'schild' && e.stand !== 'weg' && Math.hypot(e.x - d.start[0], e.y - d.start[1]) < 32)); } else { b.schatten.remove(); b.schatten = null; } }
      if (d.stand === 'steht') d.start = [d.x, d.y, w];
    }
  }
  // Linien auf der Fahrbahn, passend zu Schildern und Ampel
  function linienZeichnen() {
    const s = [], p = (arm, l, q) => { const o = platz.ort(arm, l, q); return `${o.x} ${o.y}`; };
    const strich = (arm, l0, q0, l1, q1, breite, muster = '') => s.push(`<path class="strich" d="M${p(arm, l0, q0)}L${p(arm, l1, q1)}" stroke="#fff" stroke-width="${breite}" ${muster && `stroke-dasharray="${muster}"`}/>`);
    // Leitlinie, Zeichen 340. 30 m vor und hinter einem Zebrastreifen ist sie durchgezogen, Zeichen 295 (R-FGÜ 2001, Abschnitt 3.1)
    const mitte = (arm, von, bis) => {
      const z = platz.zebraAn(arm), a = z === null ? bis : z - ZEBRA_HALB - 5, b = z === null ? bis : z + ZEBRA_HALB + 5;
      for (const [l0, l1, voll] of z === null ? [[von, bis, false]] : [[von, a - 200, false], [Math.max(von, a - 200), a, true], [b, b + 200, true], [b + 200, bis, false]]) if (l1 > l0) strich(arm, l0, 0, l1, 0, 2.2, voll ? '' : '13 9');
    };
    if (platz.linien) for (const [x0, y0, x1, y1, breite, muster] of platz.linien()) s.push(`<path class="strich" d="M${x0} ${y0}L${x1} ${y1}" stroke="#fff" stroke-width="${breite}" ${muster && `stroke-dasharray="${muster}"`}/>`);
    else if (platz.sz.gerade) mitte(1, -WELT, WELT);
    else if (!platz.sz.kreis) for (const arm of platz.sz.arme) {
      mitte(arm, platz.ampel ? 64 : 40, WELT);
      if (platz.ampel) strich(arm, 61, 0, 61, RAND - 1, 4.5); // Haltlinie, Zeichen 294
      else if (platz.schildAn(arm) === '206') strich(arm, 35, 0, 35, RAND - 1, 4.5);
    }
    if (platz.szene === 'einmuendung' && !platz.ampel && platz.finde('schild')) strich(1, -27, 0, 32, 0, 2.2, '13 9'); // die Vorfahrtstraße läuft an der Einmündung durch
    const neuer = s.join(''); if (striche.stand !== neuer) { striche.stand = neuer; striche.innerHTML = neuer; }
  }
  function pfeileZeichnen() { // Der Pfeil zeigt die Richtung, nie die Vorfahrt: am gewählten Fahrzeug und kurz beim Abbiegen
    const teile = [];
    for (const d of platz.dinge) {
      const u = d.u; if (!u || d.seite !== 'rein' || d.zieht) continue;
      const t = platz.kreuzTor ? platz.kreuzTor(d) : u.weg.tore.find(t => t.knoten === 'S'), spitze = u.s + u.typ.laenge / 2; let deckung = 0;
      if (!t) continue; if (d.pfeilTor !== t.knoten) { d.pfeilTor = t.knoten; d.pfeilAb = null; }
      if (d.stand === 'steht') { if (d === gewaehlt) deckung = 1; d.pfeilAb = null; }
      else if (d === gewaehlt && platz.sz.uebung) deckung = 1;
      else if (d.wunsch && !imKreis(d) && u.durch.has(t) && spitze < t.ende && (!platz.sz.uebung || d.typ === 'fuchs')) { // auf dem Übungsplatz nur beim Fuchs, sonst wird es zu voll
        if (d.pfeilAb == null) d.pfeilAb = platz.verkehr.zeit; const a = platz.verkehr.zeit - d.pfeilAb; deckung = ruhig.matches ? 1 : Math.max(0, Math.min(1, a / 0.3, (2.3 - a) / 0.3));
      }
      const bis = t.ende + 14, von = Math.max(spitze + 5, d.stand === 'steht' ? t.s - 30 : 0); if (deckung > 0 && bis - von > 14) teile.push(`<path class="weg" opacity="${deckung.toFixed(2)}" d="${pfeilForm(u.weg, von, bis)}"/>`);
    }
    const g = gewaehlt; if (g && g.art === 'fuss' && g.stand === 'steht' && !g.zieht) { const l = g.tore.length ? g.tore[g.tore.length - 1].drueben + 6 : 50; teile.push(`<path class="weg" d="${pfeilForm(platz.V.mitLaenge([[g.x, g.y], [g.x + g.dx * l, g.y + g.dy * l]]), 10, l)}"/>`); }
    const neuer = teile.join(''); if (pfeile.stand !== neuer) { pfeile.stand = neuer; pfeile.innerHTML = neuer; }
  }
  function leisteZeichnen() {
    const faehrt = platz.faehrt, lose = platz.dinge.some(d => !d.fest), da = platz.dinge.some(d => (d.art === 'fahrzeug' || d.art === 'fuss') && d.stand === 'steht'), alle = $('alle');
    alle.classList.toggle('laeuft', faehrt && !pause); $('allewort').textContent = faehrt ? pause ? 'Weiter' : 'Anhalten' : 'Alle losfahren';
    alle.disabled = !faehrt && !da; alle.style.opacity = alle.disabled ? 0.45 : '';
    $('zurueck').disabled = !platz.dinge.some(d => d.stand !== 'steht');
    $('leeren').disabled = !lose && !geraeumt; $('leerenwort').textContent = geraeumt && !lose ? 'Zurückholen' : 'Alles wegräumen';
    for (const b of document.querySelectorAll('.teil')) b.setAttribute('aria-disabled', !platz.darf(b.dataset.typ));
    $('regeln').setAttribute('aria-checked', platz.regeln); $('regelwort').textContent = platz.regeln ? 'an' : 'aus';
  }
  function zeichnen() { dingeZeichnen(); linienZeichnen(); pfeileZeichnen(); bedienungBauen(); leisteZeichnen(); melder.gezeichnet(); }

  // ---------- Leiste unten
  $('alle').addEventListener('click', () => { if (platz.faehrt) pause = !pause; else { pause = false; platz.alleLos(); } waehlen(null); });
  $('zurueck').addEventListener('click', () => { pause = false; platz.zurueck(); waehlen(null); });
  $('regeln').addEventListener('click', () => { platz.regeln = !platz.regeln; schmutzig = true; merken(); });
  $('leeren').addEventListener('click', () => {
    waehlen(null); pause = false;
    if (geraeumt && !platz.dinge.some(d => !d.fest)) { laden(geraeumt); geraeumt = null; } else { geraeumt = sichern(); platz.leeren(); }
  });

  // ---------- Merken, solange die Seite offen ist (auch nach dem Neuladen)
  let strasse = 'kreuzung', merkzettel = {}; // je Straße, was dort zuletzt stand
  function sichern() { return { regeln: platz.regeln, auto: !!platz.ampel && platz.ampel.auto, dinge: platz.dinge.map(d => [d.typ, Math.round(d.wx), Math.round(d.wy), d.winkel, d.gedreht, d.wunsch, d.typen]) }; }
  function laden(s) {
    platz.leeren(); platz.regeln = s.regeln !== false;
    for (const [typ, x, y, winkel, gedreht, wunsch, typen] of s.dinge) { if (!NAME[typ]) continue; const d = platz.neu(typ, x, y); if (!d) continue; if (typen) { d.basis = typen; } if (gedreht) { d.gedreht = true; d.winkel = winkel; } d.wunsch = wunsch || 0; platz.einordnen(d); }
    if (s.auto) platz.ampelAuto(true); schmutzig = true;
  }
  function merken() { if (!strasse) return; merkzettel[strasse] = sichern(); try { sessionStorage.setItem('radlfuchs-feld', JSON.stringify({ strasse, merkzettel })); } catch (e) { /* ohne Speicher */ } }

  // ---------- Straße auswählen
  const auswahl = $('strassen');
  function strasseZeigen(name) {
    if (strasse && strasse !== name && gestartet) merken();
    const S = STRASSEN[strasse = name], sz = SZENEN[name]; nehmen(null); waehlen(null); geraeumt = null; pause = false;
    const regeln = platz.regeln; platz = sz.uebung ? uebungsplatz = uebungsplatz || new Uebungsplatz(neuZeichnen) : strassenplatz; platz.szeneSetzen(name); platz.regeln = regeln; for (const [d, b] of bilder) { [b.el, b.schatten, ...b.mehr].forEach(e => e && e.remove()); bilder.delete(d); }
    boden.src = `bilder/${S.boden}.svg`; $('strassenname').textContent = S.name; feld.setAttribute('aria-label', S.name); document.title = 'Radlfuchs: ' + S.name;
    feste.forEach(f => f.e.remove());
    feste = (S.fest ? S.fest(platz) : []).map(([typ, x, y, mass]) => { const auto = !!BILD[typ], e = koerper(typ, 'ding fest ' + (auto ? 'fahrzeug ' + typ : 'schild'), null); if (mass && !auto) { e.style.setProperty('--b', mass); e.style.setProperty('--h', mass); } feld.insertBefore(e, linien.nextSibling); return { e, x, y, winkel: auto ? mass : 0 }; });
    $('figurenwahl').textContent = $('zeichenliste').textContent = ''; $('zeichenwahl').hidden = !sz.schilder.length;
    sz.teile.forEach(t => teil(t, NAME[t], $('figurenwahl'))); sz.schilder.forEach(t => teil(t, NAME[t], $('zeichenliste')));
    laden(merkzettel[name] || S.anfang || { dinge: [] }); anordnen(); zeichnen(); gestartet = true; melder.gewechselt();
  }
  function wechseln(an) { auswahl.hidden = !an; for (const e of document.querySelectorAll('.auswahl,.platz,.leiste')) e.inert = an; if (an) { if (gestartet) { merken(); pause = true; auswahl.querySelector(`[data-strasse=${strasse}]`).focus({ preventScroll: true }); } } }
  let feste = [], gestartet = false;
  for (const b of auswahl.querySelectorAll('button[data-strasse]')) b.addEventListener('click', () => { if (b.dataset.strasse !== strasse || !gestartet) strasseZeigen(b.dataset.strasse); pause = false; wechseln(false); merken(); $('wechseln').focus({ preventScroll: true }); });
  $('wechseln').addEventListener('click', () => wechseln(true));

  // ---------- Takt
  function anordnen() {
    const b = feld.clientWidth || 1, h = feld.clientHeight || 1, { kern, mitte = [0, 0] } = STRASSEN[strasse], voll = platz.sz.uebung ? 0 : Math.max(b, h) / (2 * WELT), k = Math.max(Math.min(b / kern[0], h / kern[1]), voll); // die Straßen reichen immer bis zum Rand, vom Übungsplatz ist immer alles zu sehen
    sicht = { k, ox: b / 2 - mitte[0] * k, oy: h / 2 - mitte[1] * k }; feld.style.setProperty('--k', k + 'px');
    boden.style.width = boden.style.height = 2 * WELT * k + 'px'; boden.style.transform = `translate(${sicht.ox - WELT * k}px,${sicht.oy - WELT * k}px)`;
    welt.setAttribute('transform', `translate(${sicht.ox} ${sicht.oy}) scale(${k})`); schmutzig = true;
    for (const f of feste) setze(f.e, f.x, f.y, f.winkel);
  }
  new ResizeObserver(() => { anordnen(); zeichnen(); }).observe(feld);
  let letzte = 0, gemerkt = '', verstaendigt = 0;
  function takt(jetzt) {
    requestAnimationFrame(takt);
    let dt = Math.min(0.1, (jetzt - letzte) / 1000 || 0); letzte = jetzt;
    const a = platz.ampel, schaltet = a && (a.auto || platz.verkehr.phase !== a.ziel), laeuft = platz.faehrt && !pause;
    if (laeuft || schaltet && !(platz.faehrt && pause)) { for (; dt > 0; dt -= 1 / 60) platz.schritt(Math.min(dt, 1 / 60)); schmutzig = true; }
    if (platz.verkehr.verstaendigt > verstaendigt) { verstaendigt = platz.verkehr.zeit + 8; hinweisen('Alle müssen warten. Dann hilft Verständigung: Ein Handzeichen lässt jemanden zuerst fahren'); }
    if (!schmutzig) return;
    schmutzig = false; zeichnen();
    if (jetzt - uhr > 700 && !zug) { uhr = jetzt; const s = JSON.stringify(sichern()); if (s !== gemerkt) { gemerkt = s; merken(); } }
  }
  addEventListener('pagehide', () => { if (gestartet) merken(); });
  try { const s = JSON.parse(sessionStorage.getItem('radlfuchs-feld')); if (s && s.merkzettel && STRASSEN[s.strasse]) { merkzettel = s.merkzettel; strasseZeigen(s.strasse); } } catch (e) { /* nichts gemerkt */ }
  if (!gestartet) { anordnen(); wechseln(true); }
  requestAnimationFrame(takt);
  function raeumen() { waehlen(null); pause = false; if (platz.dinge.some(d => !d.fest)) { geraeumt = sichern(); platz.leeren(); return true; } return false; }
  window.radlfuchsFeld = { melder, hinweisen, raeumen, get strasse() { return gestartet ? strasse : null; }, get platz() { return platz; }, strasseZeigen, wechseln, waehlen, zeichnen, laden, get sicht() { return sicht; }, set pause(p) { pause = p; }, neuZeichnen() { schmutzig = true; } }; // für die Prüfung
})();
