/* Ablauf eines Tests: Start, Aufgaben mit direkter Rückmeldung, Ergebnis, Lösungen. Zwischentest (zwischentest.js) und Abschlusstest (abschlusstest.js) geben nur ihre Aufgaben und Texte hinein.
   Kein Ton und keine Hilfe. Gemerkt wird der Stand nur in diesem Tab: Er kommt nach „Zurück“ im Browser und nach dem Neuladen wieder, ein neuer Aufruf beginnt von vorn.
   Die SuS ändern ihre Antwort, bis sie auf „Prüfen“ tippen. Dann steht gleich da, was stimmt und warum, und die Aufgabe ist fest. Übersprungene Aufgaben kommen am Ende noch einmal dran.
   RadlTest({ name, anker (Sprungmarke im Stadtplan und Name im Speicher), ordner (Bilder in bilder/<ordner>), aufgaben, aufgabe und ziel = Texte am Start, schluss = Station zum Üben für Aufgaben mit st 0,
              bestanden und sehrgut = Punkte. Damit gibt es Punkte und das Ergebnis der Prüfung, sonst zählt jede Aufgabe eins. punkte = Text dazu am Start, gruppen = Namen der Zeilen im Ergebnis })
   Aufgabe:  st = Station (0 = Schluss), frage, dazu (Zusatz), bild = Name des Bildes, alt = was darauf zu sehen ist, schild = groß oben rechts im Bild (schildLinks: true = oben links), ki = mit KI erstellt
             film: true = zum Bild gehört <bild>.mp4, das Bild ist dann das letzte Bild des Films
             art 'wahl'     antworten = Texte, gut = Nummer der richtigen (0 = erste). Als Liste [0, 2] zum Ankreuzen, dann können mehrere richtig sein
             art 'bilder'   antworten = [Bild, Beschreibung], gut wie oben
             art 'schilder' antworten = [Zeichen, Beschreibung], gut wie oben. Ein Schild mit Zusatzschild: '242.1+1022-10'
             art 'reihe'    antworten = Texte oder [Bild, Beschreibung], gut = Nummern in der richtigen Reihenfolge
             warum = Erklärung nach dem Prüfen
             punkte, thema = nur mit Punkten: wie viele, und worum es geht. gruppe = Nummer in opt.gruppen (Zeilen im Ergebnis statt der Stationen). ueben = { seite, name }, wenn statt einer Station etwas anderes passt */
window.RadlTest = function (opt) {
  'use strict';
  const AUFGABEN = opt.aufgaben, $ = id => document.getElementById(id), inhalt = $('inhalt'), fuss = $('fuss'), weiter = $('weiter'), zurueck = $('zurueck'), N = AUFGABEN.length;
  const neu = (was, wo, werte = {}, klasse) => { const e = Object.assign(document.createElement(was), werte); if (klasse) e.className = klasse; if (wo) wo.append(e); return e; };
  const pfad = z => `bilder/schilder/${/^10\d\d/.test(z) ? 'Zusatzzeichen' : 'Zeichen'}_${z}.svg`, liste = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];
  let antwort, geprueft, wo, fertig, nachholen, seit = 0, letzter = {}; const SPEICHER = 'radlfuchs-' + opt.anker, DOPPELT = 400; // Millisekunden: der zweite Tipp eines Doppeltipps zählt nicht
  const merken = ort => { try { sessionStorage.setItem(SPEICHER, JSON.stringify({ antwort, geprueft, wo, fertig, nachholen, ort })); } catch (e) { /* ohne Speicher */ } };

  const mehr = a => a.art !== 'reihe' && Array.isArray(a.gut), PUNKTE = opt.bestanden ? AUFGABEN.reduce((n, a) => n + a.punkte, 0) : 0; // mehr: zum Ankreuzen, mehrere Antworten können richtig sein
  const voll = i => AUFGABEN[i].art === 'reihe' ? antwort[i].length === AUFGABEN[i].antworten.length : mehr(AUFGABEN[i]) ? antwort[i].length > 0 : antwort[i] != null;
  const stimmt = i => { const { gut } = AUFGABEN[i]; return mehr(AUFGABEN[i]) ? gut.length === antwort[i].length && gut.every(n => antwort[i].includes(n)) : Array.isArray(gut) ? gut.join() === antwort[i].join() : antwort[i] === gut; };
  const leeren = () => { antwort = AUFGABEN.map(a => Array.isArray(a.gut) ? [] : null); geprueft = AUFGABEN.map(() => false); wo = 0; fertig = nachholen = false; };
  const auf = i => fertig || geprueft[i], naechste = () => { if (!nachholen || fertig) return wo + 1 < N ? wo + 1 : -1; return geprueft.findIndex((g, i) => i > wo && !g); }; // auf: Die Lösung ist zu sehen. naechste: beim Nachholen nur die offenen Aufgaben, -1 = keine mehr

  function oben(text, wegDa) { $('stand').textContent = text; $('stand').hidden = !text; $('weg').hidden = !wegDa; if (wegDa) $('weg').replaceChildren(...AUFGABEN.map((_, i) => neu('i', null, {}, (i === wo ? 'hier ' : '') + (auf(i) ? stimmt(i) ? 'gut' : voll(i) ? 'voll' : '' : '')))); }
  function seite(klasse) { inhalt.replaceChildren(); inhalt.className = klasse; scrollTo(0, 0); return inhalt; }
  const fokus = h => { h.tabIndex = -1; h.focus({ preventScroll: true }); };

  // ---------- Start
  function start() {
    leeren(); merken(''); oben('', false); fuss.hidden = true; const s = seite('start'), t = neu('div', s); neu('h1', t, { textContent: opt.name });
    neu('h2', t, { textContent: 'Aufgabe' }); neu('p', t, { textContent: opt.aufgabe });
    if (opt.ziel) { neu('h2', t, { textContent: 'Ziel' }); neu('p', t, { textContent: opt.ziel }); }
    if (opt.bestanden) { neu('h2', t, { textContent: 'Punkte' }); neu('p', t, { textContent: opt.punkte }); }
    neu('button', t, { textContent: 'Los geht’s', onclick: () => zeigen(0) }, 'knopf'); neu('img', s, { src: 'bilder/fuchs.webp', alt: '' });
  }

  // Überschrift der Lösung, wenn noch nicht alles stimmt. Beim Ankreuzen sagt sie auch, ob nur etwas fehlt
  const fehlt = (a, i) => { const n = mehr(a) && antwort[i].every(x => a.gut.includes(x)) ? a.gut.length - antwort[i].length : 0; return n ? n > 1 ? `Es fehlen noch ${n} Antworten` : 'Es fehlt noch eine Antwort' : 'So ist es richtig'; };
  let pruefen; // macht die gezeigte Aufgabe fest und zeigt die Lösung

  // ---------- Eine Aufgabe. Nach „Prüfen“ zeigt dieselbe Seite die Lösung
  function zeigen(i) {
    wo = i; const a = AUFGABEN[i], s = seite('aufgabe ' + a.art + (mehr(a) ? ' mehr' : '') + (a.bild ? '' : ' ohnebild')), zahl = `Aufgabe ${i + 1} von ${N}` + (a.punkte ? `, ${a.punkte} ${a.punkte > 1 ? 'Punkte' : 'Punkt'}` : ''); fuss.hidden = false;
    $('hinweis').replaceChildren(); if (fertig) neu('button', $('hinweis'), { textContent: 'Zum Ergebnis', onclick: ergebnis }, 'zumergebnis'); else if (!auf(i)) $('hinweis').textContent = a.art === 'reihe' ? 'Tippst du eine Antwort noch einmal an, verschwindet die Zahl.' : mehr(a) ? 'Es können mehrere Antworten richtig sein.' : 'Eine Antwort ist richtig.';
    if (a.bild) { const f = neu('figure', s); if (a.film) film(f, a, auf(i)); else neu('img', f, { src: `bilder/${opt.ordner}/${a.bild}.webp`, alt: a.alt, width: 1080, height: 810 }); if (a.schild) { const k = neu('div', f, {}, 'schild' + (a.schildLinks ? ' links' : '')); for (const z of a.schild) neu('img', k, { src: pfad(z), alt: '' }); } if (a.ki) neu('figcaption', f, { textContent: 'Bild mit KI erstellt' }); }
    const t = neu('div', s, {}, 'worte'), h = neu('h1', t, { textContent: a.frage }); if (a.dazu) neu('p', t, { textContent: a.dazu }, /^Tippe/.test(a.dazu) ? 'tippe' : '');
    const g = neu('div', t, {}, 'antworten'), reihe = a.art === 'reihe', viele = Array.isArray(a.gut); g.style.setProperty('--n', a.antworten.length); g.setAttribute('role', 'group'); g.setAttribute('aria-label', a.frage);
    const knoepfe = a.antworten.map((w, n) => {
      const b = neu('button', g, { type: 'button' }), z = neu('i', b); z.setAttribute('aria-hidden', 'true'); b.dataset.n = n;
      if (Array.isArray(w)) { if (a.art === 'schilder') { const d = neu('div', b); for (const x of w[0].split('+')) neu('img', d, { src: pfad(x), alt: '' }); } else neu('img', b, { src: `bilder/${opt.ordner}/${w[0]}.webp`, alt: '', width: 640, height: 480 }); b.dataset.name = w[1]; } else { neu('span', b, { textContent: w }); b.dataset.name = w; }
      b.onclick = e => { const jetzt = performance.now(), zuFrueh = e.detail && (jetzt - seit < DOPPELT || (letzter.n === n && jetzt - letzter.um < DOPPELT)); if (zuFrueh) return; letzter = { n, um: jetzt }; if (viele) { const l = antwort[i], p = l.indexOf(n); if (p < 0) l.push(n); else l.splice(p, 1); } else antwort[i] = n; malen(); fussText(); merken('aufgabe'); }; return b;
    });
    function malen() {
      knoepfe.forEach((b, n) => {
        const p = reihe ? antwort[i].indexOf(n) : -1, an = viele ? antwort[i].includes(n) : antwort[i] === n, richtig = reihe ? a.gut.indexOf(n) + 1 : viele ? a.gut.includes(n) : a.gut === n; b.classList.toggle('an', an);
        if (reihe) b.firstChild.textContent = auf(i) ? richtig : p < 0 ? '' : p + 1; if (auf(i)) { b.classList.toggle('gut', !!richtig); b.disabled = true; if (reihe && p !== richtig - 1) { b.classList.add('anders'); if (p >= 0) neu('em', b, { textContent: `bei dir ${p + 1}` }); } }
        b.setAttribute('aria-label', b.dataset.name + (auf(i) ? reihe ? `, richtig ist Platz ${richtig}` + (an && p !== richtig - 1 ? `, bei dir Platz ${p + 1}` : '') : (richtig ? ', richtige Antwort' : '') + (an ? ', deine Antwort' : '') : reihe && an ? `, Platz ${p + 1}` : '')); b.setAttribute('aria-pressed', an);
      });
      oben(zahl, true);
    }
    function loesung() { const l = neu('section', t, {}, 'loesung' + (stimmt(i) ? ' gut' : '')); const kopf = neu('h2', l, { textContent: stimmt(i) ? 'Richtig gelöst' : voll(i) ? fehlt(a, i) : 'Nicht gelöst. So ist es richtig' }); neu('p', l, { textContent: a.warum }); return kopf; }
    function fussText() { const offen = !auf(i) && !voll(i); weiter.classList.toggle('hell', offen); weiter.textContent = auf(i) ? naechste() >= 0 || !fertig && geprueft.includes(false) ? 'Weiter' : 'Zum Ergebnis' : offen ? 'Überspringen' : 'Prüfen'; }
    pruefen = () => { geprueft[i] = true; malen(); $('hinweis').replaceChildren(); s.classList.add('geloest'); const l = loesung(); fussText(); fokus(l); l.parentNode.scrollIntoView({ block: 'nearest' }); seit = performance.now(); merken('aufgabe'); };
    malen(); if (auf(i)) { s.classList.add('geloest'); loesung(); } zurueck.disabled = !i && !fertig; fussText(); fokus(h); seit = performance.now(); letzter = {}; merken('aufgabe');
  }

  // ---------- Kurzer Film: läuft einmal und bleibt auf dem letzten Bild stehen. Bei „Bewegung reduzieren“ und bei einer geprüften Aufgabe steht dieses Bild gleich da
  function film(f, a, still) {
    const datei = `bilder/${opt.ordner}/${a.bild}`, v = neu('video', f, { muted: true, playsInline: true, preload: 'auto', src: datei + '.mp4', width: 1080, height: 810 }), b = neu('button', f, { type: 'button' }, 'nochmal'), bild = () => { v.poster = datei + '.webp'; }; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('role', 'img'); v.setAttribute('aria-label', a.alt);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7.500 7.500 0 1 0 2.300-5.400M5 3.500V8h4.500"/></svg><span></span>'; const text = t => { b.lastChild.textContent = t; }; text('Noch einmal ansehen');
    const los = () => { v.currentTime = 0; const p = v.play(); if (p) p.catch(() => { bild(); text('Film ansehen'); }); text('Noch einmal ansehen'); }; b.onclick = los; v.onerror = () => { bild(); b.hidden = true; }; // ohne Film reicht das letzte Bild
    if (still || matchMedia('(prefers-reduced-motion: reduce)').matches) { bild(); text('Film ansehen'); } else los();
  }

  // ---------- Am Ende: Ist noch etwas offen? Sonst geht es gleich zum Ergebnis
  function abgeben() {
    const offen = AUFGABEN.map((_, i) => i).filter(i => !geprueft[i]); if (!offen.length) return ergebnis(); oben('', false); fuss.hidden = true; const s = seite('abgabe'), h = neu('h1', s, { textContent: 'Möchtest du den Test abgeben?' });
    neu('p', s, { textContent: `${offen.length === 1 ? 'Diese Aufgabe ist' : 'Diese Aufgaben sind'} noch offen: ${liste(offen.map(i => i + 1))}.` }); merken('abgabe');
    const g = neu('div', s, {}, 'knoepfe'), k = (text, hell, tun) => neu('button', g, { textContent: text, onclick: tun }, 'knopf' + (hell ? ' hell' : ''));
    k(offen.length === 1 ? 'Zur offenen Aufgabe' : 'Zu den offenen Aufgaben', false, () => { nachholen = true; zeigen(offen[0]); }); k('Trotzdem abgeben', true, ergebnis); fokus(h);
  }

  // ---------- Ergebnis: eine Zeile je Station oder je Gruppe (opt.gruppen). Mit Punkten zählt eine Aufgabe nur, wenn alles darin stimmt
  function ergebnis() {
    fertig = true; merken('ergebnis'); oben('', false); fuss.hidden = true; const s = seite('ergebnis'), zahl = AUFGABEN.reduce((n, a, i) => n + (stimmt(i) ? PUNKTE ? a.punkte : 1 : 0), 0), h = neu('h1', s, { textContent: PUNKTE ? `Du hast ${zahl} von ${PUNKTE} Punkten.` : `Du hast ${zahl} von ${N} Aufgaben richtig gelöst.` });
    if (PUNKTE) neu('p', s, { textContent: zahl >= opt.sehrgut ? 'Hervorragend! Damit hast du den Test bestanden.' : zahl >= opt.bestanden ? 'Damit hast du den Test bestanden.' : `Zum Bestehen brauchst du ${opt.bestanden} Punkte. Übe noch einmal und mache den Test danach neu.` }, 'urteil');
    const ul = neu('ul', s), mitNr = AUFGABEN.map((a, i) => [a, i]), station = nr => RadlStationen.find(x => x.nr === nr);
    const zeilen = opt.gruppen ? opt.gruppen.map((name, g) => ({ name, alle: mitNr.filter(([a]) => a.gruppe === g) })) : [...new Set(AUFGABEN.map(a => a.st))].map(nr => ({ nr, name: nr ? station(nr).name : 'Zum Schluss', alle: mitNr.filter(([a]) => a.st === nr) }));
    ul.style.setProperty('--punkte', Math.max(...zeilen.map(z => z.alle.length)) * 36 - 4 + 'px');
    for (const { nr, name, alle } of zeilen) {
      const offen = alle.filter(([, i]) => !stimmt(i)), gut = alle.length - offen.length, li = neu('li', ul), w = neu('b', li); if (nr) neu('i', w, { textContent: nr }); w.append(name);
      const p = neu('span', li, {}, 'punkte'); p.setAttribute('role', 'img'); p.setAttribute('aria-label', `${gut} von ${alle.length} richtig`); alle.forEach((_, i) => neu('i', p, {}, i < gut ? 'gut' : ''));
      if (!offen.length) neu('em', li, { textContent: 'Das kannst du schon.' }); else ueben(li, offen);
    }
    danach(s); fokus(h);
  }
  // Was hilft beim Üben? Zuerst die Stationen, dann eine Kleine Übung, sonst die Lösung der Aufgabe
  function ueben(li, offen) {
    const nrn = [...new Set(offen.map(([a]) => a.st === 0 ? opt.schluss : a.st).filter(Boolean))].sort((a, b) => a - b), extra = offen.find(([a]) => a.ueben), seiteVon = nr => RadlStationen.find(x => x.nr === nr).seite;
    const mehrere = (wort, l, tun) => { const d = neu('div', li, {}, 'mehrere'); d.append(wort); for (const n of l) tun(n, d); };
    if (nrn.length === 1) neu('a', li, { href: seiteVon(nrn[0]), textContent: `Schau dir Station ${nrn[0]} noch einmal an.` });
    else if (nrn.length) mehrere('Übe Station', nrn, (n, d) => neu('a', d, { href: seiteVon(n), textContent: n }).setAttribute('aria-label', 'Station ' + n));
    else if (extra) neu('a', li, { href: extra[0].ueben.seite, textContent: extra[0].ueben.name });
    else if (offen.length === 1) neu('button', li, { type: 'button', textContent: `Schau dir Aufgabe ${offen[0][1] + 1} noch einmal an.`, onclick: () => zeigen(offen[0][1]) });
    else mehrere('Lies noch einmal Aufgabe', offen, ([, i], d) => neu('button', d, { type: 'button', textContent: i + 1, onclick: () => zeigen(i) }).setAttribute('aria-label', 'Aufgabe ' + (i + 1)));
  }
  function danach(s) { const g = neu('div', s, {}, 'knoepfe'); neu('button', g, { textContent: 'Lösungen ansehen', onclick: () => zeigen(0) }, 'knopf'); neu('button', g, { textContent: 'Test noch einmal machen', onclick: start }, 'knopf hell'); neu('a', g, { textContent: 'Zum Stadtplan', href: 'stadtplan.html#' + opt.anker }, 'knopf hell'); }

  weiter.onclick = e => { if (e.detail && performance.now() - seit < DOPPELT) return; if (!auf(wo) && voll(wo)) return pruefen(); const n = naechste(); if (n >= 0) zeigen(n); else if (fertig) ergebnis(); else abgeben(); };
  zurueck.onclick = () => { if (wo > 0) zeigen(wo - 1); else if (fertig) ergebnis(); };
  for (const a of AUFGABEN) for (const n of [a.bild, ...(a.antworten.filter(w => Array.isArray(w) && a.art !== 'schilder').map(w => w[0]))]) if (n) new Image().src = `bilder/${opt.ordner}/${n}.webp`; // beim Blättern sofort da
  window.radlTest = { AUFGABEN, get antwort() { return antwort; } }; // für die Prüfung
  function zurueckgekehrt() { // „Zurück“ aus einer Station oder neu geladen: dort weiter, wo der Test war
    const n = performance.getEntriesByType('navigation')[0]; if (!n || n.type === 'navigate') return false;
    try { const g = JSON.parse(sessionStorage.getItem(SPEICHER)); if (!g || !g.ort || g.antwort.length !== N || !g.geprueft) return false; ({ antwort, geprueft, wo, fertig, nachholen } = g); ({ aufgabe: () => zeigen(wo), abgabe: abgeben, ergebnis })[g.ort](); return true; } catch (e) { return false; }
  }
  if (!zurueckgekehrt()) start();
};
