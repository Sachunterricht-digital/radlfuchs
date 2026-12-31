/* Ablauf eines Tests: Start, Aufgaben, Abgeben, Ergebnis, Lösungen. Zwischentest (zwischentest.js) und Abschlusstest (abschlusstest.js) geben nur ihre Aufgaben und Texte hinein.
   Kein Ton und keine Hilfe. Gemerkt wird der Stand nur in diesem Tab: Er kommt nach „Zurück“ im Browser und nach dem Neuladen wieder, ein neuer Aufruf beginnt von vorn.
   Die SuS dürfen blättern und ihre Antworten ändern, bis sie den Test abgeben. Erst danach steht da, was stimmt.
   RadlTest({ name, anker (Sprungmarke im Stadtplan und Name im Speicher), ordner (Bilder in bilder/<ordner>), aufgaben, aufgabe und ziel = Texte am Start, schluss = Station zum Üben für Aufgaben mit st 0,
              bestanden und sehrgut = Punkte. Damit gibt es Punkte und das Ergebnis der Prüfung, sonst zählt jede Aufgabe eins. punkte = Text dazu am Start })
   Aufgabe:  st = Station (0 = Schluss), frage, dazu (Zusatz), bild = Name des Bildes, alt = was darauf zu sehen ist, schild = groß oben rechts im Bild (schildLinks: true = oben links), ki = mit KI erstellt
             film: true = zum Bild gehört <bild>.mp4, das Bild ist dann das letzte Bild des Films
             art 'wahl'     antworten = Texte, gut = Nummer der richtigen (0 = erste). Als Liste [0, 2] zum Ankreuzen, dann können mehrere richtig sein
             art 'bilder'   antworten = [Bild, Beschreibung], gut wie oben
             art 'schilder' antworten = [Zeichen, Beschreibung], gut wie oben. Ein Schild mit Zusatzschild: '242.1+1022-10'
             art 'reihe'    antworten = Texte oder [Bild, Beschreibung], gut = Nummern in der richtigen Reihenfolge
             warum = Erklärung nach dem Abgeben
             punkte, thema = nur mit Punkten: wie viele, und worum es geht. ueben = { seite, name }, wenn etwas anderes als eine Station passt */
window.RadlTest = function (opt) {
  'use strict';
  const AUFGABEN = opt.aufgaben, $ = id => document.getElementById(id), inhalt = $('inhalt'), fuss = $('fuss'), weiter = $('weiter'), zurueck = $('zurueck'), N = AUFGABEN.length;
  const neu = (was, wo, werte = {}, klasse) => { const e = Object.assign(document.createElement(was), werte); if (klasse) e.className = klasse; if (wo) wo.append(e); return e; };
  const pfad = z => `bilder/schilder/${/^10\d\d/.test(z) ? 'Zusatzzeichen' : 'Zeichen'}_${z}.svg`, liste = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];
  let antwort, wo, fertig, seit = 0, letzter = {}; const SPEICHER = 'radlfuchs-' + opt.anker, DOPPELT = 400; // Millisekunden: der zweite Tipp eines Doppeltipps zählt nicht
  const merken = ort => { try { sessionStorage.setItem(SPEICHER, JSON.stringify({ antwort, wo, fertig, ort })); } catch (e) { /* ohne Speicher */ } };

  const mehr = a => a.art !== 'reihe' && Array.isArray(a.gut), PUNKTE = opt.bestanden ? AUFGABEN.reduce((n, a) => n + a.punkte, 0) : 0; // mehr: zum Ankreuzen, mehrere Antworten können richtig sein
  const voll = i => AUFGABEN[i].art === 'reihe' ? antwort[i].length === AUFGABEN[i].antworten.length : mehr(AUFGABEN[i]) ? antwort[i].length > 0 : antwort[i] != null;
  const stimmt = i => { const { gut } = AUFGABEN[i]; return mehr(AUFGABEN[i]) ? gut.length === antwort[i].length && gut.every(n => antwort[i].includes(n)) : Array.isArray(gut) ? gut.join() === antwort[i].join() : antwort[i] === gut; };
  const leeren = () => { antwort = AUFGABEN.map(a => Array.isArray(a.gut) ? [] : null); wo = 0; fertig = false; };

  function oben(text, wegDa) { $('stand').textContent = text; $('stand').hidden = !text; $('weg').hidden = !wegDa; if (wegDa) $('weg').replaceChildren(...AUFGABEN.map((_, i) => neu('i', null, {}, (i === wo ? 'hier ' : '') + (fertig ? stimmt(i) ? 'gut' : 'offen' : voll(i) ? 'voll' : '')))); }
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

  // ---------- Eine Aufgabe. Nach dem Abgeben zeigt dieselbe Seite die Lösung
  function zeigen(i) {
    wo = i; const a = AUFGABEN[i], s = seite('aufgabe ' + a.art + (mehr(a) ? ' mehr' : '') + (a.bild ? '' : ' ohnebild')), zahl = `Aufgabe ${i + 1} von ${N}` + (a.punkte ? `, ${a.punkte} ${a.punkte > 1 ? 'Punkte' : 'Punkt'}` : ''); fuss.hidden = false;
    $('hinweis').replaceChildren(); if (opt.bestanden && fertig) neu('button', $('hinweis'), { textContent: 'Zum Ergebnis', onclick: ergebnis }, 'zumergebnis'); else if (opt.bestanden) $('hinweis').textContent = a.art === 'reihe' ? 'Tippst du eine Antwort noch einmal an, verschwindet die Zahl.' : 'Es können mehrere Antworten richtig sein.';
    if (a.bild) { const f = neu('figure', s); if (a.film) film(f, a); else neu('img', f, { src: `bilder/${opt.ordner}/${a.bild}.webp`, alt: a.alt, width: 1080, height: 810 }); if (a.schild) { const k = neu('div', f, {}, 'schild' + (a.schildLinks ? ' links' : '')); for (const z of a.schild) neu('img', k, { src: pfad(z), alt: '' }); } if (a.ki) neu('figcaption', f, { textContent: 'Bild mit KI erstellt' }); }
    const t = neu('div', s, {}, 'worte'), h = neu('h1', t, { textContent: a.frage }); if (a.dazu) neu('p', t, { textContent: a.dazu });
    const g = neu('div', t, {}, 'antworten'), reihe = a.art === 'reihe', viele = Array.isArray(a.gut); g.style.setProperty('--n', a.antworten.length); g.setAttribute('role', 'group'); g.setAttribute('aria-label', a.frage);
    const knoepfe = a.antworten.map((w, n) => {
      const b = neu('button', g, { type: 'button' }), z = neu('i', b); z.setAttribute('aria-hidden', 'true'); b.dataset.n = n;
      if (Array.isArray(w)) { if (a.art === 'schilder') { const d = neu('div', b); for (const x of w[0].split('+')) neu('img', d, { src: pfad(x), alt: '' }); } else neu('img', b, { src: `bilder/${opt.ordner}/${w[0]}.webp`, alt: '', width: 640, height: 480 }); b.dataset.name = w[1]; } else { neu('span', b, { textContent: w }); b.dataset.name = w; }
      if (fertig) b.disabled = true; else b.onclick = e => { const jetzt = performance.now(), zuFrueh = e.detail && (jetzt - seit < DOPPELT || (letzter.n === n && jetzt - letzter.um < DOPPELT)); if (zuFrueh) return; letzter = { n, um: jetzt }; if (viele) { const l = antwort[i], p = l.indexOf(n); if (p < 0) l.push(n); else l.splice(p, 1); } else antwort[i] = n; malen(); merken('aufgabe'); }; return b;
    });
    function malen() {
      knoepfe.forEach((b, n) => {
        const p = reihe ? antwort[i].indexOf(n) : -1, an = viele ? antwort[i].includes(n) : antwort[i] === n, richtig = reihe ? a.gut.indexOf(n) + 1 : viele ? a.gut.includes(n) : a.gut === n; b.classList.toggle('an', an);
        if (reihe) b.firstChild.textContent = fertig ? richtig : p < 0 ? '' : p + 1; if (fertig) b.classList.toggle('gut', !!richtig);
        b.setAttribute('aria-label', b.dataset.name + (fertig ? reihe ? `, richtig ist Platz ${richtig}` : (richtig ? ', richtige Antwort' : '') + (an ? ', deine Antwort' : '') : reihe && an ? `, Platz ${p + 1}` : '')); b.setAttribute('aria-pressed', an);
      });
      oben(zahl, true);
    }
    if (fertig) { const l = neu('section', t, {}, 'loesung' + (stimmt(i) ? ' gut' : '')); neu('h2', l, { textContent: stimmt(i) ? 'Richtig gelöst' : voll(i) ? 'So ist es richtig' : 'Nicht gelöst. So ist es richtig' }); neu('p', l, { textContent: a.warum }); if (!stimmt(i) && reihe && antwort[i].length) neu('p', l, { textContent: a.bild ? 'Du hast so getippt: ' + antwort[i].map(n => a.antworten[n]).join(', ') + '.' : 'Du hast ' + ['zuerst', 'dann', 'zuletzt'].slice(0, antwort[i].length).map((w, k) => `${w} Bild ${antwort[i][k] + 1}`).join(', ') + ' angetippt.' }); }
    malen(); zurueck.disabled = !i && !fertig; weiter.textContent = i < N - 1 ? 'Weiter' : fertig ? 'Zum Ergebnis' : 'Test abgeben'; fokus(h); seit = performance.now(); letzter = {}; merken('aufgabe');
  }

  // ---------- Kurzer Film: läuft einmal und bleibt auf dem letzten Bild stehen. Bei „Bewegung reduzieren“ und nach dem Abgeben steht dieses Bild gleich da
  function film(f, a) {
    const datei = `bilder/${opt.ordner}/${a.bild}`, v = neu('video', f, { muted: true, playsInline: true, preload: 'auto', src: datei + '.mp4', width: 1080, height: 810 }), b = neu('button', f, { type: 'button' }, 'nochmal'), bild = () => { v.poster = datei + '.webp'; }; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('role', 'img'); v.setAttribute('aria-label', a.alt);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7.500 7.500 0 1 0 2.300-5.400M5 3.500V8h4.500"/></svg><span></span>'; const text = t => { b.lastChild.textContent = t; }; text('Noch einmal ansehen');
    const los = () => { v.currentTime = 0; const p = v.play(); if (p) p.catch(() => { bild(); text('Film ansehen'); }); text('Noch einmal ansehen'); }; b.onclick = los; v.onerror = () => { bild(); b.hidden = true; }; // ohne Film reicht das letzte Bild
    if (fertig || matchMedia('(prefers-reduced-motion: reduce)').matches) { bild(); text('Film ansehen'); } else los();
  }

  // ---------- Vor dem Abgeben: Ist noch etwas offen?
  function abgeben() {
    const offen = AUFGABEN.map((_, i) => i).filter(i => !voll(i)); oben('', false); fuss.hidden = true; const s = seite('abgabe'), h = neu('h1', s, { textContent: 'Möchtest du den Test abgeben?' });
    neu('p', s, { textContent: offen.length ? `${offen.length === 1 ? 'Diese Aufgabe ist' : 'Diese Aufgaben sind'} noch offen: ${liste(offen.map(i => i + 1))}.` : 'Du hast alle Aufgaben gelöst. Danach kannst du nichts mehr ändern.' }); merken('abgabe');
    const g = neu('div', s, {}, 'knoepfe'), k = (text, hell, tun) => neu('button', g, { textContent: text, onclick: tun }, 'knopf' + (hell ? ' hell' : ''));
    if (offen.length) { k('Zu den offenen Aufgaben', false, () => zeigen(offen[0])); k('Trotzdem abgeben', true, ergebnis); } else { k('Test abgeben', false, ergebnis); k('Noch einmal durchsehen', true, () => zeigen(0)); } fokus(h);
  }

  // ---------- Ergebnis je Station
  function ergebnis() {
    fertig = true; merken('ergebnis'); oben('', false); fuss.hidden = true; if (opt.bestanden) return pruefung(); const s = seite('ergebnis'), punkte = AUFGABEN.filter((_, i) => stimmt(i)).length, h = neu('h1', s, { textContent: `Du hast ${punkte} von ${N} Aufgaben richtig gelöst.` }), ul = neu('ul', s);
    for (const nr of [...new Set(AUFGABEN.map(a => a.st))]) {
      const alle = AUFGABEN.map((a, i) => [a, i]).filter(([a]) => a.st === nr), gut = alle.filter(([, i]) => stimmt(i)).length, st = RadlStationen.find(x => x.nr === nr), li = neu('li', ul), w = neu('b', li); if (st) { neu('i', w, { textContent: nr }); w.append(st.name); } else w.textContent = 'Zum Schluss';
      const p = neu('span', li, {}, 'punkte'); p.setAttribute('role', 'img'); p.setAttribute('aria-label', `${gut} von ${alle.length} richtig`); alle.forEach((_, i) => neu('i', p, {}, i < gut ? 'gut' : ''));
      if (gut === alle.length) neu('em', li, { textContent: 'Das kannst du schon.' }); else if (st) neu('a', li, { href: st.seite, textContent: `Schau dir Station ${nr} noch einmal an.` }); else { const z = RadlStationen.find(x => x.nr === opt.schluss); neu('a', li, { href: z.seite, textContent: `Schau dir Station ${z.nr} noch einmal an.` }); }
    }
    danach(s); fokus(h);
  }
  function danach(s) { const g = neu('div', s, {}, 'knoepfe'); neu('button', g, { textContent: 'Lösungen ansehen', onclick: () => zeigen(0) }, 'knopf'); neu('button', g, { textContent: 'Test noch einmal machen', onclick: start }, 'knopf hell'); neu('a', g, { textContent: 'Zum Stadtplan', href: 'stadtplan.html#' + opt.anker }, 'knopf hell'); }

  // ---------- Ergebnis mit Punkten wie bei der Radfahrprüfung: Eine Aufgabe zählt nur, wenn alles darin stimmt
  function pruefung() {
    const s = seite('ergebnis pruefung'), punkte = AUFGABEN.reduce((n, a, i) => n + (stimmt(i) ? a.punkte : 0), 0), h = neu('h1', s, { textContent: `Du hast ${punkte} von ${PUNKTE} Punkten.` }), offen = AUFGABEN.map((a, i) => [a, i]).filter(([, i]) => !stimmt(i));
    neu('p', s, { textContent: punkte >= opt.sehrgut ? 'Hervorragend! Damit hast du den Test bestanden.' : punkte >= opt.bestanden ? 'Damit hast du den Test bestanden.' : `Zum Bestehen brauchst du ${opt.bestanden} Punkte. Übe noch einmal und mache den Test danach neu.` }, 'urteil');
    const k = neu('div', s, {}, 'nummern'); AUFGABEN.forEach((a, i) => neu('button', k, { type: 'button', textContent: i + 1, onclick: () => zeigen(i) }, stimmt(i) ? 'gut' : '').setAttribute('aria-label', `Aufgabe ${i + 1}, ${a.thema}: ${stimmt(i) ? 'richtig gelöst' : 'noch nicht richtig'}`)); neu('p', s, { textContent: 'Grün ist richtig gelöst. Tippe auf eine Zahl, dann siehst du die Lösung.' }, 'klein');
    const ueben = new Map(offen.map(([a]) => { const st = RadlStationen.find(x => x.nr === a.st); return st ? { seite: st.seite, name: `Station ${st.nr}: ${st.name}` } : a.ueben; }).filter(Boolean).map(z => [z.seite, z]));
    if (ueben.size) { neu('h2', s, { textContent: 'Das übst du noch einmal' }); const ul = neu('ul', s); for (const z of ueben.values()) neu('a', neu('li', ul), { href: z.seite, textContent: z.name }); }
    danach(s); fokus(h);
  }

  weiter.onclick = () => { if (wo < N - 1) zeigen(wo + 1); else if (fertig) ergebnis(); else abgeben(); };
  zurueck.onclick = () => { if (wo > 0) zeigen(wo - 1); else if (fertig) ergebnis(); };
  for (const a of AUFGABEN) for (const n of [a.bild, ...(a.antworten.filter(w => Array.isArray(w) && a.art !== 'schilder').map(w => w[0]))]) if (n) new Image().src = `bilder/${opt.ordner}/${n}.webp`; // beim Blättern sofort da
  window.radlTest = { AUFGABEN, get antwort() { return antwort; } }; // für die Prüfung
  function zurueckgekehrt() { // „Zurück“ aus einer Station oder neu geladen: dort weiter, wo der Test war
    const n = performance.getEntriesByType('navigation')[0]; if (!n || n.type === 'navigate') return false;
    try { const g = JSON.parse(sessionStorage.getItem(SPEICHER)); if (!g || !g.ort || g.antwort.length !== N) return false; ({ antwort, wo, fertig } = g); ({ aufgabe: () => zeigen(wo), abgabe: abgeben, ergebnis })[g.ort](); return true; } catch (e) { return false; }
  }
  if (!zurueckgekehrt()) start();
};
