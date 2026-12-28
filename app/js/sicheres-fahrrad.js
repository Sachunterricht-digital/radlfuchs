/* Kleine Übung „Das verkehrssichere Fahrrad“. Der Fuchs verliert auf dem Platz Lampe und Klingel (platzfahrt.js), danach bringen die SuS alle Teile an.
   1. Klingel, Bremsen und Licht, 2. Reflektoren von vorn und hinten, 3. Reflektoren von der Seite, 4. weiße Reflexstreifen, 5. nützlich, aber nicht vorgeschrieben.
   Teile lassen sich ziehen oder erst antippen und dann auf die Stelle tippen. Mit den Pfeilen geht es jederzeit vor und zurück.
   Vorgeschrieben ist, was in der StVZO steht (§§ 64a, 65, 67, nachgelesen 26.12.2026). Das Fahrrad zeichnet fahrrad-bild.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), buehne = $('buehne'), halle = $('halle'), wand = $('wand'), leiste = $('leiste'), frage = $('frage'), titel = $('titel'), text = $('text'), antworten = $('antworten'), koerper = document.body;
  const F = window.RadlFahrradBild, ruhig = matchMedia('(prefers-reduced-motion: reduce)'), { start, blaettern, weiter, haken } = RadlUebung;

  // ---------- Texte. info: nach dem Anbringen, hilfe: wenn das Teil an der falschen Stelle liegt
  const TEIL = {
    klingel: { name: 'Klingel', titel: 'Die Klingel', info: 'Mit der Klingel warnst du andere. Sie muss hell klingen.', hilfe: 'Du musst die Klingel beim Fahren mit dem Daumen erreichen.' },
    'bremse-v': { name: 'Vorderradbremse', titel: 'Die Vorderradbremse', info: 'Sie bremst das Vorderrad. Ein Fahrrad braucht zwei Bremsen. Fällt eine aus, kannst du mit der anderen anhalten.', hilfe: 'Die Vorderradbremse sitzt am vorderen Rad. Das Fahrrad fährt nach rechts.' },
    'bremse-h': { name: 'Hinterradbremse', titel: 'Die Hinterradbremse', info: 'Sie bremst das Hinterrad. Das kann auch eine Rücktrittbremse sein.', hilfe: 'Die Hinterradbremse sitzt am hinteren Rad. Das Fahrrad fährt nach rechts.' },
    scheinwerfer: { name: 'Scheinwerfer', titel: 'Der Scheinwerfer', info: 'Er leuchtet weiß nach vorn. So siehst du im Dunkeln den Weg. Außerdem sehen dich die anderen besser.', hilfe: 'Der Scheinwerfer leuchtet nach vorn. Das Fahrrad fährt nach rechts.' },
    ruecklicht: { name: 'Rücklicht', titel: 'Das Rücklicht', info: 'Es leuchtet rot nach hinten. So sehen dich alle, die hinter dir fahren.', hilfe: 'Das Rücklicht leuchtet nach hinten. Das Fahrrad fährt nach rechts.' },
    weiss: { name: 'weißer Reflektor', titel: 'Der weiße Reflektor', info: 'Vorn ist der Reflektor weiß. Oft ist er schon im Scheinwerfer eingebaut.', hilfe: 'Denke an das Licht am Fahrrad: Vorn leuchtet es weiß, hinten rot.', glanz: '#ffffff' },
    rot: { name: 'roter Reflektor', titel: 'Der rote Reflektor', info: 'Hinten ist der Reflektor rot. Oft ist er schon im Rücklicht eingebaut.', hilfe: 'Denke an das Licht am Fahrrad: Vorn leuchtet es weiß, hinten rot.', glanz: '#ff5a5a' },
    pedale: { name: 'gelbe Pedalreflektoren', titel: 'Die gelben Pedalreflektoren', info: 'An jedem Pedal sitzt vorn und hinten ein gelber Reflektor. So bist du von vorn und von hinten zu sehen.', hilfe: 'Diese Reflektoren bewegen sich beim Treten auf und ab.', glanz: '#ffd23a' },
    speichen: { name: 'gelbe Speichen\u00adreflektoren', titel: 'Die gelben Speichenreflektoren', info: 'In jedem Rad sitzen mindestens zwei, genau gegenüber. Sie sind von der Seite zu sehen.', hilfe: '', glanz: '#ffd23a' }
  };
  const FRAGE = {
    teile: ['Welche Teile fehlen?', 'Ziehe jedes Teil an die richtige Stelle am Fahrrad.'],
    dunkel: ['Wohin gehören diese Reflektoren?', 'Reflektoren leuchten nicht selbst. Sie werfen Licht zurück, zum Beispiel das Licht von einem Auto. Ziehe sie an die richtige Stelle.'],
    seite: ['Welche Reflektoren sieht man von der Seite?', 'Ziehe die Speichenreflektoren an die richtige Stelle.'],
    ringe: ['Weiße Reflexstreifen', 'Sie sind statt der gelben Speichenreflektoren erlaubt. An beiden Reifen wirft dann ein weißer Ring das Licht zurück.'],
    suche: ['Was ist nützlich, aber nicht vorgeschrieben?', 'Tippe die drei passenden Teile an.'],
    ende: ['Geschafft', 'Reflektoren: vorn weiß, hinten rot, an Rädern und Pedalen gelb. Überprüfe jetzt dein eigenes Fahrrad.']
  }, NOCHMAL = 'Schau noch einmal genau hin.';
  const NUETZLICH = {
    traeger: ['Der Gepäckträger', 'Auf dem Gepäckträger kannst du etwas mitnehmen. Vorgeschrieben ist er nicht.'],
    bleche: ['Die Schutzbleche', 'Sie halten Wasser und Schmutz ab. Vorgeschrieben sind sie nicht.'],
    staender: ['Der Fahrradständer', 'Mit dem Ständer kannst du dein Fahrrad abstellen. Vorgeschrieben ist er nicht.']
  };
  const PFLICHT = { klingel: 'Die Klingel ist vorgeschrieben.', bremse: 'Zwei Bremsen sind vorgeschrieben.', scheinwerfer: 'Der Scheinwerfer ist vorgeschrieben.', ruecklicht: 'Das Rücklicht ist vorgeschrieben.', reflektor: 'Die Reflektoren sind vorgeschrieben.', fahren: 'Dieses Teil brauchst du zum Fahren.' };
  // Tippstellen am fertigen Fahrrad, in Einheiten von fahrrad-bild.js. Es gilt die nächste
  const bogen = ([x, y], von, bis) => { const p = []; for (let a = von; a <= bis; a += 14) p.push([x + 180 * Math.cos(a * Math.PI / 180), y - 180 * Math.sin(a * Math.PI / 180)]); return p; };
  const STELLEN = {
    traeger: [[-360, -376], [-320, -376], [-280, -376], [-240, -376], [-200, -376], [-150, -362], [-312, -318], [-262, -318]], bleche: [...bogen(F.H, 54, 150), ...bogen(F.H, 186, 196), ...bogen(F.V, 28, 128)], staender: [[-82, -120], [-94, -80], [-104, -40], [-116, -8]],
    klingel: [F.ORTE.klingel], bremse: [F.ORTE['bremse-v'], F.ORTE['bremse-h'], [40, -455], [190, -505]], scheinwerfer: [F.ORTE.scheinwerfer], ruecklicht: [F.ORTE.ruecklicht],
    reflektor: [[-437, -206], [230, -371], ...[[F.H, 128], [F.H, 308], [F.V, 92], [F.V, 272]].map(([[x, y], a]) => [x + 88 * Math.cos(a * Math.PI / 180), y - 88 * Math.sin(a * Math.PI / 180)])],
    fahren: [[-190, -445], [-130, -442], [-70, -446], [50, -488], [-28, -150], [-4, -230], [-56, -68], F.H, F.V, [0, -385], [80, -392], [60, -240], [160, -380], [150, -460], [-70, -270], [-140, -158], [-90, -400], [220, -240], [-250, -20], [262, -20], [-110, -200], [120, -150], [400, -165]]
  };

  // ---------- Bewegungen: lauf(sekunden, t => ...) läuft von 0 bis 1
  const klemm = t => Math.max(0, Math.min(1, t)), weich = t => t * t * (3 - 2 * t), laeufe = new Set();
  let film = null, fahrt = -1, dichte = Math.min(devicePixelRatio || 1, 2), langsam = 0, letzte = 0;
  const lauf = (dauer, tun) => new Promise(fertig => { laeufe.add({ t: 0, dauer: ruhig.matches ? 0.01 : dauer, tun, fertig }); });
  function schritt(dt) { for (const l of [...laeufe]) { if (!laeufe.has(l)) continue; l.t += dt / l.dauer; l.tun(klemm(l.t)); if (l.t >= 1) { laeufe.delete(l); l.fertig(); } } }
  function bild(zeit) {
    const echt = (zeit - letzte) / 1000 || 0; letzte = zeit;
    if (fahrt >= 0 && echt < 0.2) { langsam = langsam * 0.95 + echt * 0.05; if (langsam > 0.03 && dichte > 1) { dichte = Math.max(1, dichte - 0.5); langsam = 0; film.groesse(innerWidth, innerHeight, dichte); } }
    schritt(Math.min(0.1, echt)); requestAnimationFrame(bild);
  }

  // ---------- Leiste. Sie ist so hoch wie der längste Text, damit das Fahrrad beim Lesen nicht springt
  function sagen(t, u, richtig) { titel.textContent = t; text.textContent = u; frage.classList.remove('richtig'); if (richtig) { void frage.offsetWidth; frage.classList.add('richtig'); } }
  const ALLE = [...Object.values(FRAGE), ...Object.values(TEIL).flatMap(t => [[t.titel, t.info], [NOCHMAL, t.hilfe]]), ...Object.values(NUETZLICH), ...Object.values(PFLICHT).map(p => [NOCHMAL, p])];
  function messen() {
    const da = koerper.classList.contains('film'); koerper.classList.remove('film'); const m = frage.cloneNode(true); m.removeAttribute('id'); m.classList.add('richtig'); m.style.cssText = `position:absolute;visibility:hidden;width:${frage.clientWidth}px`; frage.parentNode.append(m); let hoch = 0;
    for (const [t, u] of ALLE) { m.children[0].textContent = t; m.children[1].textContent = u; hoch = Math.max(hoch, m.offsetHeight); }
    m.remove(); frage.style.minHeight = antworten.children.length ? '' : hoch + 'px'; koerper.style.setProperty('--unten', leiste.offsetHeight + 'px'); koerper.classList.toggle('film', da);
  }

  // ---------- Das Fahrrad mit leeren Stellen. da: Teile, die schon angebracht sind
  const FUNKTION = ['klingel', 'bremse-v', 'bremse-h', 'scheinwerfer', 'ruecklicht'], REFLEKTOR = ['speichen-h', 'speichen-v', 'weiss-s', 'rot-s'];
  const luecke = (teil, [x, y], r, stelle = teil) => `<circle class="luecke" data-nimmt="${teil}" data-stelle="${stelle}" cx="${x}" cy="${y}" r="${r}" tabindex="0" role="button" aria-label="leere Stelle"/>`;
  let da = new Set(), malen = () => {};
  function nachtbild(zeichne, stellen, luecken, kasten, name, mehr = {}) { // stellen: Reflektoren, die aufleuchten sollen
    const an = stellen.filter(s => da.has(s)), ohne = stellen, hilf = document.createElement('div'); hilf.innerHTML = '<svg>' + zeichne(mehr) + '</svg>';
    const hell = an.map(s => { const g = hilf.querySelector(`[data-teil="${s}"]`); return g ? `<g class="glanz" data-teil="${s}" style="color:${s === 'ringe' ? '#fff' : TEIL[s.replace(/-[hv]$/, '')].glanz}">${g.innerHTML}</g>` : ''; }).join('');
    return `<div class="sicht"><h2>${name}</h2>${F.bild(`<g class="grund">${zeichne({ ...mehr, ohne })}</g>${hell}${luecken}`, kasten, 'preserveAspectRatio="xMidYMax meet"')}</div>`;
  }
  const BILD = {
    teile() { halle.innerHTML = F.bild(F.seite({ ohne: [...FUNKTION.filter(t => !da.has(t)), ...REFLEKTOR] }) + FUNKTION.filter(t => !da.has(t)).map(t => luecke(t, F.ORTE[t], 43)).join(''), F.MASSE.seite, 'preserveAspectRatio="xMidYMax meet" id="rad"'); },
    dunkel() {
      const pedal = o => da.has('pedale') ? '' : luecke('pedale', o.pl, 50) + luecke('pedale', o.pr, 50);
      halle.innerHTML = nachtbild(F.vorn, ['weiss', 'pedale'], (da.has('weiss') ? '' : luecke('weiss', F.FRONT.weiss, 46)) + pedal(F.FRONT), F.MASSE.vorn, 'Von vorn') + nachtbild(F.hinten, ['rot', 'pedale'], (da.has('rot') ? '' : luecke('rot', F.HECK.rot, 50)) + pedal(F.HECK), F.MASSE.vorn, 'Von hinten');
    },
    seite() { halle.innerHTML = nachtbild(F.seite, ['speichen-h', 'speichen-v'], [['speichen-h', F.H], ['speichen-v', F.V]].filter(([s]) => !da.has(s)).map(([s, o]) => luecke('speichen', o, 96, s)).join(''), F.MASSE.seite, 'Von der Seite'); },
    ringe() { da.add('ringe'); halle.innerHTML = nachtbild(F.seite, ['ringe'], '', F.MASSE.seite, 'Von der Seite', { ringe: true }); },
    ganz() { halle.innerHTML = F.bild(F.seite(), F.MASSE.seite, 'preserveAspectRatio="xMidYMax meet" id="rad"'); for (const s of da) for (const g of halle.querySelectorAll(`[data-teil="${s}"]`)) g.classList.add('gefunden'); }
  };
  async function raum(art, klasse) { // Ansicht wechseln, dabei kurz ausblenden
    const war = koerper.dataset.art; aufraeumen(); da = new Set(); if (war && war !== art) { koerper.classList.add('blass'); await lauf(0.25, () => {}); }
    koerper.dataset.art = art; for (const k of ['nacht', 'breit', 'suche']) koerper.classList.toggle(k, klasse.includes(k)); malen = BILD[art]; malen(); koerper.classList.remove('blass');
  }

  // ---------- Werkzeugwand und Ziehen
  let zug = null, gewaehlt = null, legen = null;                          // legen(ding, luecke) entscheidet, ob ein Teil passt
  const luecken = () => [...halle.querySelectorAll('.luecke')], mitte = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width / 2]; };
  function naechste(x, y) { let b = null, d0 = 1e9; for (const l of luecken()) { const [a, c, r] = mitte(l), d = Math.hypot(a - x, c - y); if (d < Math.max(r * 1.4, 46) && d < d0) { b = l; d0 = d; } } return b; }
  const zeigeNah = l => { for (const e of luecken()) e.classList.toggle('nah', e === l); };
  function waehlen(d) { if (gewaehlt) gewaehlt.classList.remove('gewaehlt'); gewaehlt = d; if (d) d.classList.add('gewaehlt'); }
  function aufraeumen() { if (zug) { zug.geist.remove(); zug.ding.classList.remove('unterwegs'); zug = null; } for (const g of document.querySelectorAll('.zieht,.haken')) g.remove(); waehlen(null); legen = null; }
  function aufhaengen(namen) {
    wand.replaceChildren(...namen.map(n => { const d = document.createElement('button'); d.className = 'ding'; d.dataset.teil = n; d.innerHTML = F.bild(F.TEILE[n], [-60, -46, 120, 92], 'aria-hidden="true"') + '<b></b>'; d.lastChild.textContent = TEIL[n].name; return d; }));
  }
  const setze = (x, y) => { zug.x = x; zug.y = y - zug.hoch; zug.geist.style.transform = `translate(${zug.x}px,${zug.y}px)`; };
  wand.addEventListener('pointerdown', e => {
    const d = e.target.closest('.ding'); if (!d || zug || !legen || e.button) return; e.preventDefault();
    const h = document.createElement('div'); h.innerHTML = F.bild(F.TEILE[d.dataset.teil], [-60, -50, 120, 100]); const geist = h.firstChild; geist.setAttribute('class', 'zieht'); koerper.append(geist);
    zug = { ding: d, geist, id: e.pointerId, x0: e.clientX, y0: e.clientY, weit: false, hoch: e.pointerType === 'touch' ? 34 : 0 }; geist.style.visibility = 'hidden'; try { wand.setPointerCapture(e.pointerId); } catch (f) { /* Zeiger schon weg */ }
  });
  wand.addEventListener('pointermove', e => {
    if (!zug || e.pointerId !== zug.id) return;
    if (!zug.weit && Math.hypot(e.clientX - zug.x0, e.clientY - zug.y0) > 8) { zug.weit = true; waehlen(null); zug.geist.style.visibility = ''; zug.ding.classList.add('unterwegs'); }
    if (zug.weit) { setze(e.clientX, e.clientY); zeigeNah(naechste(zug.x, zug.y)); }
  });
  function heim(g, d) { const [x, y] = mitte(d.firstChild); g.classList.add('heim'); g.style.transform = `translate(${x}px,${y}px)`; setTimeout(() => { g.remove(); d.classList.remove('unterwegs'); }, 300); }
  function loslassen(e) {
    if (!zug || e.pointerId !== zug.id) return; const { ding: d, geist: g, weit, x, y } = zug; zug = null; zeigeNah(null);
    if (!weit) { g.remove(); if (e.type === 'pointerup') { RadlTon.tipp(); waehlen(gewaehlt === d ? null : d); } return; }
    const l = e.type === 'pointerup' ? naechste(x, y) : null; if (l && legen(d, l)) { g.remove(); d.classList.remove('unterwegs'); } else heim(g, d);
  }
  wand.addEventListener('pointerup', loslassen); wand.addEventListener('pointercancel', loslassen);
  wand.addEventListener('keydown', e => { const d = e.target.closest('.ding'); if (d && legen && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); waehlen(gewaehlt === d ? null : d); if (gewaehlt && luecken()[0]) luecken()[0].focus(); } });
  halle.addEventListener('click', e => { if (!gewaehlt || !legen) return; const l = naechste(e.clientX, e.clientY); if (l) { const d = gewaehlt; waehlen(null); legen(d, l); } });
  halle.addEventListener('keydown', e => { if (gewaehlt && legen && e.target.classList.contains('luecke') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const d = gewaehlt; waehlen(null); legen(d, e.target); if (wand.querySelector('.ding:not(.weg)')) wand.querySelector('.ding:not(.weg)').focus(); } });

  // ---------- Schritte
  async function anbringen(art, klasse, teile) {
    await raum(art, klasse); aufhaengen(teile); sagen(...FRAGE[art]);
    await new Promise(gut => {
      let offen = teile.length;
      legen = (d, l) => {
        const n = d.dataset.teil, t = TEIL[n]; if (l.dataset.nimmt !== n) { sagen(NOCHMAL, t.hilfe); return false; }
        const [x, y] = mitte(l), s = l.dataset.stelle; da.add(s); d.classList.add('weg'); malen(); for (const g of halle.querySelectorAll(`[data-teil="${s}"]`)) if (!g.closest('.grund')) g.classList.add('neu');
        haken(x + Math.min(54, innerWidth - x - 34), Math.max(36, y - 40), koerper); sagen(t.titel, t.info, true); if (!--offen) { legen = null; gut(); } return true;
      };
    });
    await weiter();
  }
  async function suchen() {
    await raum('ganz', ['breit', 'suche']); sagen(...FRAGE.suche);
    await new Promise(gut => {
      halle.onclick = e => {
        const m = $('rad').getScreenCTM(), x = (e.clientX - m.e) / m.a, y = (e.clientY - m.f) / m.d; let was = null, d0 = Math.max(48, 26 / m.a);
        for (const [n, p] of Object.entries(STELLEN)) for (const [a, b] of p) { const d = Math.hypot(a - x, b - y); if (d < d0) { d0 = d; was = n; } }
        if (!was || da.has(was)) return; if (PFLICHT[was]) { sagen(NOCHMAL, PFLICHT[was]); return; }
        da.add(was); malen(); haken(e.clientX, e.clientY, koerper); sagen(...NUETZLICH[was], true); if (da.size === 3) { halle.onclick = null; koerper.classList.remove('suche'); gut(); }
      };
    });
    await weiter();
  }
  async function ende(ganz) {
    await raum('ganz', ['breit']); if (ganz()) { sagen(...FRAGE.ende); RadlTon.ende(); } else sagen('Ende der Übung', FRAGE.ende[1]); $('startseite').hidden = false;
    await new Promise(gut => { const k = document.createElement('button'); k.className = 'knopf'; k.textContent = 'Noch einmal'; k.onclick = gut; antworten.replaceChildren(k); messen(); });
    schluss();
  }
  function schluss() { $('startseite').hidden = true; antworten.replaceChildren(); messen(); }

  // ---------- Einstieg: Fahrt auf dem Platz. Am Ende liegt das räumliche Fahrrad genau über dem gezeichneten
  function filmgroesse() {
    if (!film) return; BILD.teile(); const m = $('rad').getScreenCTM(), meter = m.a * 500, HOCH = 0.44, mitte = Math.min(innerHeight / 2, m.f - HOCH * meter);
    Object.assign(film.opt.ende, { halb: mitte / meter, x: (innerWidth / 2 - m.e) / meter, y: (m.f - mitte) / meter, unten: innerHeight - 2 * mitte });
    film.groesse(innerWidth, innerHeight, dichte); film.stand(Math.max(0, fahrt)); film.malen();
    const p = new THREE.Vector3(film.fuchs.position.x + 0.1, 1.28, film.fuchs.position.z).project(film.kamera); if (fahrt < 0) { koerper.style.setProperty('--sx', (p.x + 1) * innerWidth / 2 + 'px'); koerper.style.setProperty('--sy', (1 - p.y) * innerHeight / 2 + 'px'); }
  }
  async function einstieg() {
    if (!film || ruhig.matches) { filmEnde(); return; }
    aufraeumen(); koerper.classList.remove('nacht', 'breit', 'suche', 'blass'); koerper.dataset.art = 'teile'; da = new Set(); BILD.teile(); aufhaengen(FUNKTION); sagen(...FRAGE.teile); koerper.classList.add('film'); buehne.hidden = false; buehne.style.opacity = 1;
    const L = RadlPlatzfahrt.LANG, offen = new Set(Object.keys(RadlPlatzfahrt.KLAENGE));
    await lauf(L, t => { fahrt = t * L; film.stand(fahrt); film.malen(); for (const k of offen) if (fahrt >= RadlPlatzfahrt.KLAENGE[k]) { offen.delete(k); RadlTon[k](); } });
    halle.style.visibility = 'visible'; await lauf(0.6, t => { buehne.style.opacity = 1 - weich(t); }); filmEnde();
  }
  function filmEnde() { fahrt = -1; buehne.hidden = true; halle.style.visibility = ''; koerper.classList.remove('film'); messen(); }
  function abbrechen() { laeufe.clear(); aufraeumen(); halle.onclick = null; if (koerper.classList.contains('film')) filmEnde(); if (antworten.children.length) schluss(); }

  async function ablauf() {
    messen(); try { film = new RadlPlatzfahrt(buehne); } catch (e) { console.warn(e); koerper.classList.add('ohnefilm'); } filmgroesse(); await start(!!film && !ruhig.matches);
    let erstes = true;
    for (;;) {
      const fertig = new Set(), merke = (name, tun) => ({ spiel: async () => { await tun(); fertig.add(name); } });
      const liste = [...(erstes ? [{ spiel: einstieg }] : []), merke(1, () => anbringen('teile', [], FUNKTION)), merke(2, () => anbringen('dunkel', ['nacht'], ['weiss', 'rot', 'pedale'])), merke(3, () => anbringen('seite', ['nacht'], ['speichen', 'speichen'])),
        { spiel: async () => { await raum('ringe', ['nacht', 'breit']); sagen(...FRAGE.ringe); await weiter(); } }, merke(4, suchen), { spiel: () => ende(() => fertig.size === 4) }];
      await blaettern(liste, abbrechen); erstes = false;
    }
  }
  new ResizeObserver(() => { messen(); if (film && (koerper.classList.contains('film') || koerper.classList.contains('amstart'))) filmgroesse(); }).observe(koerper);
  window.radlFahrrad = { schritt, get film() { return film; }, get fahrt() { return fahrt; }, STELLEN, TEIL, FRAGE, NUETZLICH, PFLICHT };
  document.fonts.ready.then(ablauf).catch(e => { console.error(e); }); if (!window.radlFilm) requestAnimationFrame(bild);
})();
