/* Freies Feld: zeichnet, was platz.js rechnet, und nimmt Tippen und Ziehen entgegen. */
(function () {
  'use strict';
  const { neu, ruhig, FARBEN, pfeilForm } = window.RadlKarte, { BILD, ZEICHNUNG } = window.RadlFiguren, P = window.RadlPlatz;
  const { Platz, RAND, ZEBRA_HALB, NEBEN } = P;
  const $ = id => document.getElementById(id), KERN = [370, 322], WELT = 520, SVG = 'http://www.w3.org/2000/svg';
  const FIGUREN = [['fuchs', 'Radlfuchs'], ['rad', 'Radfahrer'], ['auto', 'Auto'], ['transporter', 'Transporter'], ['lkw', 'Lkw'], ['fuss', 'Fußgänger'], ['ampel', 'Ampel'], ['zebra', 'Zebrastreifen']];
  // Namen nach der StVO, kurz gefasst. Reihenfolge und Gruppen wie im bisherigen Übungsplatz
  const GRUPPEN = [
    ['Vorfahrt', [['206', 'Stoppschild'], ['205', 'Vorfahrt gewähren'], ['306', 'Vorfahrtstraße'], ['301', 'Vorfahrt']]],
    ['Hier muss ich fahren', [['237', 'Radweg'], ['241-30', 'Getrennter Rad- und Gehweg'], ['240', 'Gemeinsamer Geh- und Radweg'], ['244.1', 'Fahrradstraße']]],
    ['Hier darf ich fahren', [['1022-10', 'Radverkehr frei'], ['239+1022-10', 'Gehweg, Radverkehr frei'], ['325.1', 'Verkehrsberuhigter Bereich'], ['242.1+1022-10', 'Fußgängerzone, Radverkehr frei']]],
    ['Hier darf ich nicht fahren', [['267', 'Verbot der Einfahrt'], ['254', 'Verbot für Radverkehr'], ['250', 'Verbot für Fahrzeuge aller Art'], ['331.1', 'Kraftfahrstraße'], ['242.1', 'Fußgängerzone'], ['239', 'Gehweg']]],
    ['Achtung', [['138-10', 'Radverkehr'], ['136-10', 'Kinder']]],
    ['Weitere', [['350', 'Fußgängerüberweg'], ['220-10', 'Einbahnstraße'], ['215', 'Kreisverkehr'], ['314', 'Parken']]]
  ];
  const DATEI = { 350: '350-10' }, MASS = { '220-10': [30, 10.6], '1022-10': [20, 15], '325.1': [25, 16.7], 314: [13, 19.5] };
  const NAME = Object.fromEntries([...FIGUREN, ...GRUPPEN.flatMap(g => g[1])]);
  const bildVon = nr => `bilder/schilder/${nr.startsWith('1022') ? 'Zusatzzeichen_' : 'Zeichen_'}${DATEI[nr] || nr}.svg`;
  const PFAD = {
    links: '<path d="M9 5 4 10l5 5M4.5 10H14q5 0 5 5v5"/>', gerade: '<path d="M12 21V4M6 9.5 12 3.5l6 6"/>', rechts: '<path d="M15 5l5 5-5 5M19.5 10H10q-5 0-5 5v5"/>',
    los: '<path class="voll" d="M7 4.5v15L19 12z"/>', drehen: '<path d="M19.5 12a7.5 7.5 0 1 1-2.5-5.6M19.5 3v5h-5"/>', weg: '<path d="M4 7h16M9.5 7V4h5v3M6 7l1 13h10l1-13"/>', zurueck: '<path d="M9 5 4 10l5 5M4.5 10H15a5 5 0 0 1 0 10h-3"/>', haken: '<path d="M4 12.5 9.5 18 20 6.5"/>'
  };
  // Zeichen 293: Balken und Lücken gleich breit, 0,5 m
  const BALKEN = [0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${(-RAND + 1.7 + i * 6.86).toFixed(2)}" y="${-ZEBRA_HALB}" width="3.43" height="${2 * ZEBRA_HALB}"/>`).join('');
  const ZEBRASTREIFEN = `<svg viewBox="${-RAND} ${-ZEBRA_HALB} ${2 * RAND} ${2 * ZEBRA_HALB}" aria-hidden="true"><g fill="#fff">${BALKEN}</g></svg>`;
  const zeichen = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${PFAD[n]}</svg>`;
  const AMPEL = '<svg viewBox="-6 -12.5 12 25" aria-hidden="true"><rect class="ampelkasten" x="-5" y="-11.5" width="10" height="23" rx="2.8"/><circle cy="-7" r="3"/><circle r="3"/><circle cy="7" r="3"/></svg>';

  const feld = $('platz'), platz = new Platz({ beiAenderung: () => { schmutzig = true; } });
  let schmutzig = true, gewaehlt = null, inHand = null, zug = null, pause = false, sicht = { k: 1, ox: 0, oy: 0 }, papierkorb = null, bedienung = null, geraeumt = null, uhr = 0;
  const boden = neu('img', 'boden', feld); boden.src = 'bilder/platz.svg'; boden.alt = ''; boden.draggable = false;
  const linien = feld.appendChild(document.createElementNS(SVG, 'svg')); linien.setAttribute('class', 'linien');
  const welt = linien.appendChild(document.createElementNS(SVG, 'g')), striche = welt.appendChild(document.createElementNS(SVG, 'g')), pfeile = welt.appendChild(document.createElementNS(SVG, 'g'));
  const bilder = new Map(); // Ding => { el, schatten, zweites }

  // ---------- Aussehen
  function masse(typ) {
    if (typ === 'ampel') return [12, 25];
    if (typ === 'zebra') return [2 * RAND, 2 * ZEBRA_HALB];
    if (typ === 'fuchs' || typ === 'rad') return [23.5, 28.2];
    if (typ === 'fuss') return [15, 15];
    if (BILD[typ]) return [BILD[typ][1], BILD[typ][2]];
    if (typ.includes('+')) { const t = typ.split('+').map(masse), h = t[0][1] + t[1][1] * 0.7 + 1; return [Math.max(t[0][0], t[1][0] * 0.7), h]; }
    return MASS[typ] || [19, 19];
  }
  function leib(typ) {
    if (typ === 'ampel') return AMPEL;
    if (typ === 'zebra') return ZEBRASTREIFEN;
    if (ZEICHNUNG[typ]) return ZEICHNUNG[typ]();
    if (BILD[typ]) return `<img src="bilder/${BILD[typ][0]}" alt="" draggable="false">`;
    if (typ.includes('+')) { // Schild mit Zusatzzeichen darunter
      const [a, b] = typ.split('+'), [w, h] = masse(typ), ma = masse(a), mb = masse(b).map(v => v * 0.7);
      return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><image href="${bildVon(a)}" x="${(w - ma[0]) / 2}" width="${ma[0]}" height="${ma[1]}"/><image href="${bildVon(b)}" x="${(w - mb[0]) / 2}" y="${ma[1] + 1}" width="${mb[0]}" height="${mb[1]}"/></svg>`;
    }
    return `<img src="${bildVon(typ)}" alt="" draggable="false">`;
  }
  function koerper(typ, klasse, eltern) {
    const e = neu('div', klasse, eltern), [b, h] = masse(typ);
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
    b.addEventListener('click', () => { if (b.gezogen) { b.gezogen = false; return; } if (!platz.darf(typ)) { if (!hinweis) hinweisen(NIE_NAH); return; } nehmen(inHand && inHand.b === b ? null : { typ, b }); });
    b.addEventListener('dragstart', e => e.preventDefault());
    return b;
  }
  FIGUREN.forEach(([t, n]) => teil(t, n, $('figurenwahl')));
  const zeichenwahl = document.querySelector('.zeichenwahl'), zeichenliste = $('zeichenliste');
  function gruppeZeigen(g) {
    nehmen(null); zeichenliste.textContent = ''; zeichenwahl.classList.toggle('offen', !!g);
    $('gruppenname').textContent = g ? g[0] : 'Verkehrszeichen'; $('zurgruppe').tabIndex = g ? 0 : -1;
    if (g) g[1].forEach(([t, n]) => teil(t, n, zeichenliste));
    else for (const x of GRUPPEN) { const b = neu('button', 'gruppe', zeichenliste, `<span>${x[0]}</span><svg viewBox="0 0 10 18" aria-hidden="true"><path d="M2 2l6.5 7L2 16"/></svg>`); b.type = 'button'; b.addEventListener('click', () => { gruppeZeigen(x); $('zurgruppe').focus({ preventScroll: true }); }); }
  }
  $('zurgruppe').addEventListener('click', () => gruppeZeigen(null));
  function nehmen(x) { // antippen statt ziehen: erst das Teil, dann die Stelle auf der Kreuzung
    if (inHand) inHand.b.classList.remove('inhand');
    inHand = x; if (x) { x.b.classList.add('inhand'); waehlen(null); }
  }

  const NIE_NAH = 'Zebrastreifen und Ampel stehen nie nah beieinander';
  let hinweis = null;
  function hinweisen(satz) {
    if (hinweis) hinweis.remove(); const h = hinweis = neu('p', 'hinweis', feld); h.textContent = satz; h.setAttribute('role', 'status');
    setTimeout(() => { h.remove(); if (hinweis === h) hinweis = null; }, 3500);
  }

  // ---------- Ziehen
  const zuWelt = (x, y) => { const r = feld.getBoundingClientRect(); return [(x - r.left - sicht.ox) / sicht.k, (y - r.top - sicht.oy) / sicht.k]; };
  const imFeld = (x, y) => { const r = feld.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
  function zugAusAuswahl(e, typ, b) {
    if (e.button || zug) return;
    if (!platz.darf(typ)) { hinweisen(NIE_NAH); return; }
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
    if (!zug.los) { if (Math.hypot(dx, dy) < 7) return; zugAnfangen(e); }
    const x = e.clientX + (zug.vx || 0), y = e.clientY + (zug.vy || 0) - (zug.neu ? zug.hoch : 0), drin = imFeld(x, y);
    if (zug.neu) {
      if (drin && !zug.d) { zug.d = platz.neu(zug.typ, ...zuWelt(x, y)); zug.vorhanden = zug.typ === 'ampel' && bilder.has(zug.d); }
      else if (!drin && zug.d) { platz.weg(zug.d); zug.d = null; }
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
    z.d.zieht = null; schmutzig = true;
    if (korb || abbruch && z.neu) { platz.weg(z.d); return; }
    if (abbruch) { platz.bewegen(z.d, ...z.vorher); return; }
    const b = bilder.get(z.d); if (b) { b.el.classList.add('gleitet'); setTimeout(() => b.el.classList.remove('gleitet'), 230); }
    if (z.d.art === 'fahrzeug' || z.d.art === 'fuss') waehlen(z.d);
  }
  addEventListener('pointerup', e => zugEnde(e, false)); addEventListener('pointercancel', e => zugEnde(e, true));
  function dingAnfassen(e, d) {
    if (e.button || zug) return; e.stopPropagation();
    if (inHand) return;
    if (d.stand !== 'steht') { waehlen(d); return; }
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
    if (inHand) { const t = inHand.typ, d = platz.neu(t, ...zuWelt(e.clientX, e.clientY)); nehmen(null); if (d && d.art !== 'schild') waehlen(d); e.preventDefault(); return; }
    waehlen(null);
  });
  feld.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { nehmen(null); waehlen(null); }
    if (inHand && (e.key === 'Enter') && e.target !== inHand.b) return;
    const d = gewaehlt; if (!d || e.target.closest && e.target.closest('.bedienung,.auswahl,.leiste')) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { platz.weg(d); waehlen(null); e.preventDefault(); }
    const s = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
    if (s && d.stand === 'steht') { platz.bewegen(d, d.x + s[0], d.y + s[1]); e.preventDefault(); }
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
    const stand = d ? [d.nr, d.stand, d.seite, d.wunsch, d.typ, d.art === 'ampel' && [platz.farbe(tippArm(d)), platz.ampel.auto, platz.ampel.ziel, tippArm(d)]].join() : '';
    if (!d && gewaehlt && gewaehlt.stand === 'weg') gewaehlt = null;
    if (bedienung && bedienung.stand === stand) { if (d) bedienungSetzen(d); return; }
    const frisch = !bedienung || bedienung.nr !== (d && d.nr);
    if (bedienung) { bedienung.remove(); bedienung = null; }
    if (!d) return;
    const b = bedienung = neu('div', 'bedienung', feld); b.stand = stand; b.nr = d.nr; if (!frisch) b.style.animation = 'none';
    b.setAttribute('role', 'group'); b.setAttribute('aria-label', NAME[d.typ]);
    if (d.art === 'schild' || d.art === 'zebra') neu('h2', '', b).textContent = NAME[d.typ];
    if (d.art === 'fahrzeug' && d.seite === 'rein' && d.stand === 'steht') {
      const r = neu('div', 'reihe', b); [['links', 'Links', -1], ['gerade', 'Geradeaus', 0], ['rechts', 'Rechts', 1]].forEach(([z, w, n]) => knopf(r, z, w, () => platz.wuenschen(d, n), d.wunsch === n));
    }
    if (d.art === 'ampel') {
      const r = neu('div', 'reihe', b), arm = tippArm(d), f = platz.farbe(arm);
      [['rot', 'Rot', '#f0352b'], ['gelb', 'Gelb', '#ffc414'], ['gruen', 'Grün', '#35c451']].forEach(([z, w, c]) => knopf(r, `<i class="licht" style="background:${c}"></i>`, w, () => platz.ampelStellen(arm, z), !platz.ampel.auto && f === z));
      const a = neu('div', 'reihe', b), k = knopf(a, `<i class="kasten">${zeichen('haken')}</i>`, 'Schaltet von selbst', () => platz.ampelAuto(!platz.ampel.auto), platz.ampel.auto); k.className = 'zeile';
      knopf(neu('div', 'reihe', b), 'weg', 'Löschen', () => { platz.weg(d); waehlen(null); }).className = 'zeile';
    } else {
      const r = neu('div', 'reihe', b), geht = d.art === 'fuss';
      if (d.art !== 'schild' && d.art !== 'zebra') {
        if (d.stand === 'steht') { knopf(r, 'los', geht ? 'Losgehen' : 'Losfahren', () => { pause = false; platz.los(d); waehlen(null); }); knopf(r, 'drehen', 'Drehen', () => platz.drehen(d)); }
        else knopf(r, 'zurueck', 'Zurück', () => { einzelnZurueck(d); waehlen(null); });
      }
      knopf(r, 'weg', 'Löschen', () => { platz.weg(d); waehlen(null); });
    }
    bedienungSetzen(d);
  }
  const tippArm = d => d.tipparm == null ? d.arm : d.tipparm;
  function einzelnZurueck(d) { d.stand = 'steht'; d.x = d.wx; d.y = d.wy; platz.einordnen(d); schmutzig = true; }
  function bedienungSetzen(d) { // auf den Rasen neben der Straße, damit Fahrbahn und Schilder frei bleiben
    const b = bedienung, w = b.offsetWidth, h = b.offsetHeight, W = feld.clientWidth, H = feld.clientHeight, { k, ox, oy } = sicht;
    const p = d.art === 'ampel' ? platz.ort(tippArm(d), 47, NEBEN) : d, x = p.x * k + ox, y = p.y * k + oy, frei = 60 * k; let best = null;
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

  // ---------- Zeichnen
  function lichter(e, farbe) { const c = e.querySelectorAll('circle'); if (e.farbe === farbe) return; e.farbe = farbe; const an = FARBEN[farbe]; ['rot-an', 'gelb-an', 'gruen-an'].forEach((n, i) => c[i].classList.toggle(n, !!an[i])); }
  const setze = (el, x, y, winkel = 0) => { el.style.transform = `translate(${(x * sicht.k + sicht.ox).toFixed(2)}px,${(y * sicht.k + sicht.oy).toFixed(2)}px)` + (winkel ? ` rotate(${winkel.toFixed(1)}deg)` : ''); };
  function griff(e, d, name, arm) {
    const g = neu('button', 'griff', e); g.type = 'button'; g.setAttribute('aria-label', name);
    g.addEventListener('pointerdown', ev => { if (arm !== undefined) d.tipparm = (d.arm + arm) % 4; dingAnfassen(ev, d); });
    g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); antippen(d); } });
    g.addEventListener('contextmenu', ev => { ev.preventDefault(); if (d.stand === 'steht') platz.drehen(d); });
    return g;
  }
  function bildFuer(d) {
    let b = bilder.get(d); if (b) return b;
    b = { el: koerper(d.typ, `ding ${d.art} ${d.art === 'fahrzeug' ? d.typ : ''}`, feld), mehr: [] }; griff(b.el, d, NAME[d.typ], d.art === 'ampel' ? 0 : undefined);
    if (d.art === 'ampel') for (const i of [1, 2, 3]) { const e = koerper('ampel', 'ding ampel schild', feld); griff(e, d, 'Ampel', i); b.mehr.push(e); }
    if (d.art === 'ampel') b.el.classList.add('schild');
    if (d.art === 'zebra') for (const i of [0, 1]) { const e = koerper('350', 'ding schild', feld); griff(e, d, NAME[350]); b.mehr.push(e); }
    bilder.set(d, b); return b;
  }
  function winkelVon(d) { return d.u ? Math.atan2(d.u.ort.dy, d.u.ort.dx) * 180 / Math.PI + 90 : d.winkel || 0; }
  function dingeZeichnen() {
    const da = new Set(platz.dinge), feldRand = feld.getBoundingClientRect();
    for (const [d, b] of bilder) if (!da.has(d)) { b.el.remove(); b.mehr.forEach(e => e.remove()); if (b.schatten) b.schatten.remove(); bilder.delete(d); }
    for (const d of platz.dinge) {
      const b = bildFuer(d), e = b.el, w = d.art === 'fahrzeug' || d.art === 'fuss' ? winkelVon(d) : 0;
      e.hidden = d.stand === 'weg';
      if (d.zieht) e.style.transform = `translate(${d.zieht[0] - feldRand.left}px,${d.zieht[1] - feldRand.top}px)` + (w ? ` rotate(${w.toFixed(1)}deg)` : ''); else setze(e, d.x, d.y, w);
      e.classList.toggle('gezogen', !!d.zieht); e.classList.toggle('gewaehlt', d === gewaehlt);
      if (d.art === 'fahrzeug') {
        const u = d.u, rad = d.typ === 'fuchs' || d.typ === 'rad', z = !u ? 0 : d.stand === 'steht' ? d.seite === 'rein' ? d.wunsch : 0 : rad ? u.zeichen || 0 : u.blinkt || 0;
        if (b.z !== z) { b.z = z; e.classList.toggle('links', z < 0); e.classList.toggle('rechts', z > 0); }
      }
      const rollt = !pause && d.stand === 'faehrt' && (d.art === 'fuss' ? d.geht : d.u && d.u.v > 4);
      if (b.rollt !== rollt) { b.rollt = rollt; e.classList.toggle('rollt', !!rollt); }
      if (d.art === 'ampel') [e, ...b.mehr].forEach((x, i) => { const arm = (d.arm + i) % 4; if (i || !d.zieht) { const p = platz.ort(arm, 47, NEBEN); setze(x, p.x, p.y); } lichter(x, platz.farbe(arm)); x.classList.toggle('gewaehlt', d === gewaehlt && tippArm(d) === arm); });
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
    for (const arm of [0, 1, 2, 3]) {
      const schild = platz.schildAn(arm), zebra = platz.zebraAn(arm), ab = platz.ampel ? 47 : 40;
      // Leitlinie, Zeichen 340: teilt die Fahrbahn auf allen Straßen, in der Kreuzung ist sie unterbrochen
      if (zebra) { strich(arm, ab, 0, zebra - ZEBRA_HALB - 5, 0, 2.2, '13 9'); strich(arm, zebra + ZEBRA_HALB + 5, 0, WELT, 0, 2.2, '13 9'); } else strich(arm, ab, 0, WELT, 0, 2.2, '13 9');
      if (platz.ampel) strich(arm, 45, 0, 45, RAND - 1, 4.5); // Haltlinie, Zeichen 294
      else if (schild === '206') strich(arm, 35, 0, 35, RAND - 1, 4.5);
      else if (schild === '205') strich(arm, 35, 1.5, 35, RAND - 1, 3.8, '4.8 2.6'); // Wartelinie, Zeichen 341
    }
    const neuer = s.join(''); if (striche.stand !== neuer) { striche.stand = neuer; striche.innerHTML = neuer; }
  }
  function pfeileZeichnen() { // Der Pfeil zeigt die Richtung, nie die Vorfahrt: am gewählten Fahrzeug und kurz beim Abbiegen
    const teile = [];
    for (const d of platz.dinge) {
      const u = d.u; if (!u || d.seite !== 'rein' || d.zieht) continue;
      const t = u.weg.tore.find(t => t.knoten === 'S'), spitze = u.s + u.typ.laenge / 2; let deckung = 0;
      if (d.stand === 'steht') { if (d === gewaehlt) deckung = 1; d.pfeilAb = null; }
      else if (d.wunsch && u.durch.has(t) && spitze < t.ende) {
        if (d.pfeilAb == null) d.pfeilAb = platz.verkehr.zeit; const a = platz.verkehr.zeit - d.pfeilAb; deckung = ruhig.matches ? 1 : Math.max(0, Math.min(1, a / 0.3, (2.3 - a) / 0.3));
      }
      const bis = t.ende + 14, von = Math.max(spitze + 5, d.stand === 'steht' ? t.s - 30 : 0); if (deckung > 0 && bis - von > 14) teile.push(`<path class="weg" opacity="${deckung.toFixed(2)}" d="${pfeilForm(u.weg, von, bis)}"/>`);
    }
    const g = gewaehlt; if (g && g.art === 'fuss' && g.stand === 'steht' && !g.zieht) { const l = g.tor ? g.tor.drueben + 6 : 50; teile.push(`<path class="weg" d="${pfeilForm(platz.V.mitLaenge([[g.x, g.y], [g.x + g.dx * l, g.y + g.dy * l]]), 10, l)}"/>`); }
    const neuer = teile.join(''); if (pfeile.stand !== neuer) { pfeile.stand = neuer; pfeile.innerHTML = neuer; }
  }
  function leisteZeichnen() {
    const faehrt = platz.faehrt, da = platz.dinge.some(d => (d.art === 'fahrzeug' || d.art === 'fuss') && d.stand === 'steht'), alle = $('alle');
    alle.classList.toggle('laeuft', faehrt && !pause); $('allewort').textContent = faehrt ? pause ? 'Weiter' : 'Anhalten' : 'Alle losfahren';
    alle.disabled = !faehrt && !da; alle.style.opacity = alle.disabled ? 0.45 : '';
    $('zurueck').disabled = !platz.dinge.some(d => d.stand !== 'steht');
    $('leeren').disabled = !platz.dinge.length && !geraeumt; $('leerenwort').textContent = geraeumt && !platz.dinge.length ? 'Zurückholen' : 'Alles wegräumen';
    for (const b of document.querySelectorAll('.teil')) if (['ampel', 'zebra', '350'].includes(b.dataset.typ)) b.setAttribute('aria-disabled', !platz.darf(b.dataset.typ));
    $('regeln').setAttribute('aria-checked', platz.regeln); $('regelwort').textContent = platz.regeln ? 'an' : 'aus';
  }
  function zeichnen() { dingeZeichnen(); linienZeichnen(); pfeileZeichnen(); bedienungBauen(); leisteZeichnen(); }

  // ---------- Leiste unten
  $('alle').addEventListener('click', () => { if (platz.faehrt) pause = !pause; else { pause = false; platz.alleLos(); } waehlen(null); });
  $('zurueck').addEventListener('click', () => { pause = false; platz.zurueck(); waehlen(null); });
  $('regeln').addEventListener('click', () => { platz.regeln = !platz.regeln; schmutzig = true; merken(); });
  $('leeren').addEventListener('click', () => {
    waehlen(null); pause = false;
    if (geraeumt && !platz.dinge.length) { laden(geraeumt); geraeumt = null; } else { geraeumt = sichern(); platz.leeren(); }
  });

  // ---------- Merken, solange die Seite offen ist (auch nach dem Neuladen)
  function sichern() { return { regeln: platz.regeln, auto: !!platz.ampel && platz.ampel.auto, dinge: platz.dinge.map(d => [d.typ, Math.round(d.wx), Math.round(d.wy), d.winkel, d.gedreht, d.wunsch]) }; }
  function laden(s) {
    platz.leeren(); platz.regeln = s.regeln !== false;
    for (const [typ, x, y, winkel, gedreht, wunsch] of s.dinge) { if (!NAME[typ]) continue; const d = platz.neu(typ, x, y); if (!d) continue; if (gedreht) { d.gedreht = true; d.winkel = winkel; } d.wunsch = wunsch || 0; platz.einordnen(d); }
    if (s.auto) platz.ampelAuto(true); schmutzig = true;
  }
  function merken() { try { sessionStorage.setItem('radlfuchs-feld', JSON.stringify(sichern())); } catch (e) { /* ohne Speicher */ } }

  // ---------- Takt
  function anordnen() {
    const b = feld.clientWidth || 1, h = feld.clientHeight || 1, k = Math.max(Math.min(b / KERN[0], h / KERN[1]), b / (2 * WELT), h / (2 * WELT));
    sicht = { k, ox: b / 2, oy: h / 2 }; feld.style.setProperty('--k', k + 'px');
    boden.style.width = boden.style.height = 2 * WELT * k + 'px'; boden.style.transform = `translate(${sicht.ox - WELT * k}px,${sicht.oy - WELT * k}px)`;
    welt.setAttribute('transform', `translate(${sicht.ox} ${sicht.oy}) scale(${k})`); schmutzig = true;
  }
  new ResizeObserver(() => { anordnen(); zeichnen(); }).observe(feld);
  let letzte = 0, gemerkt = '';
  function takt(jetzt) {
    requestAnimationFrame(takt);
    let dt = Math.min(0.1, (jetzt - letzte) / 1000 || 0); letzte = jetzt;
    const a = platz.ampel, schaltet = a && (a.auto || platz.verkehr.phase !== a.ziel), laeuft = platz.faehrt && !pause;
    if (laeuft || schaltet && !(platz.faehrt && pause)) { for (; dt > 0; dt -= 1 / 60) platz.schritt(Math.min(dt, 1 / 60)); schmutzig = true; }
    if (!schmutzig) return;
    schmutzig = false; zeichnen();
    if (jetzt - uhr > 700 && !zug) { uhr = jetzt; const s = JSON.stringify(sichern()); if (s !== gemerkt) { gemerkt = s; merken(); } }
  }
  addEventListener('pagehide', merken);
  gruppeZeigen(null); anordnen();
  try { const s = JSON.parse(sessionStorage.getItem('radlfuchs-feld')); if (s && s.dinge) laden(s); } catch (e) { /* nichts gemerkt */ }
  requestAnimationFrame(takt);
  window.radlfuchsFeld = { platz, waehlen, zeichnen, laden, get sicht() { return sicht; }, set pause(p) { pause = p; }, neuZeichnen() { schmutzig = true; } }; // für die Prüfung
})();
