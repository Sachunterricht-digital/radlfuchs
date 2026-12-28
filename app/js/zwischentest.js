/* Zwischentest nach Station 6: 16 Aufgaben zu den Stationen 2 bis 6, ohne Hilfen und ohne Ton. Gemerkt wird der Stand nur in diesem Tab: Er kommt nach „Zurück“ im Browser und nach dem Neuladen wieder, ein neuer Aufruf beginnt von vorn.
   Die SuS dürfen blättern und ihre Antworten ändern, bis sie den Test abgeben. Erst danach steht da, was stimmt, je Station mit Link zum Üben.
   AUFGABEN  st = Station (0 = Schluss), frage, dazu (Zusatz), bild = Name in bilder/test, alt = was darauf zu sehen ist, schild = groß neben dem Bild
             art 'wahl'     antworten = Texte, gut = Nummer der richtigen (0 = erste)
             art 'bilder'   antworten = [Bild, Beschreibung], gut wie oben
             art 'schilder' antworten = [Zeichen, Beschreibung], ein Schild mit Zusatzschild: '242.1+1022-10'
             art 'reihe'    antworten = Texte oder [Bild, Beschreibung], gut = Nummern in der richtigen Reihenfolge
             warum = Erklärung nach dem Abgeben
   Die Bilder macht werkzeuge/test-bilder.cjs. Prüfung: werkzeuge/zwischentest-pruefen.cjs */
(function () {
  'use strict';
  const AUFGABEN = [
    { st: 2, art: 'reihe', frage: 'Wie fährt der Fuchs los?', dazu: 'Tippe die Bilder in der richtigen Reihenfolge an.', antworten: [['los-faehrt', 'Der Fuchs fährt. Beide Hände sind am Lenker.'], ['los-schaut', 'Der Fuchs steht am Rand und schaut über die linke Schulter nach hinten.'], ['los-hand', 'Der Fuchs steht am Rand und streckt den linken Arm aus.']], gut: [1, 2, 0], warum: 'Zuerst schaut der Fuchs nach hinten. Dann gibt er ein Handzeichen. Danach fährt er mit beiden Händen am Lenker los.' },
    { st: 2, art: 'wahl', frage: 'Der Fuchs möchte losfahren. Was macht er jetzt?', bild: 'los-auto', alt: 'Der Fuchs steht am Straßenrand und schaut nach hinten. Hinter ihm fährt ein rotes Auto auf ihn zu.', antworten: ['Er gibt ein Handzeichen und fährt los.', 'Er wartet, bis das Auto vorbei ist.', 'Er fährt schnell vor dem Auto los.'], gut: 1, warum: 'Von hinten kommt ein Auto. Der Fuchs fährt erst los, wenn die Straße frei ist.' },
    { st: 2, art: 'bilder', frage: 'Auf welchem Bild hält der Fuchs den richtigen Abstand zum Bordstein?', antworten: [['abstand-nah', 'Der Fuchs fährt 20 Zentimeter neben dem Bordstein.'], ['abstand-weit', 'Der Fuchs fährt mehr als 2 Meter neben dem Bordstein.'], ['abstand-gut', 'Der Fuchs fährt 80 Zentimeter neben dem Bordstein.']], gut: 2, warum: 'Richtig sind 50 bis 100 Zentimeter Abstand. So kann der Fuchs ausweichen.' },
    { st: 3, art: 'wahl', frage: 'Wer fährt zuerst am Lieferwagen vorbei?', dazu: 'Der weiße Lieferwagen parkt.', bild: 'hindernis-gegen', alt: 'Der Fuchs steht hinter einem Lieferwagen, der auf seiner Straßenseite parkt. Von vorn kommt ein blaues Auto.', antworten: ['Der Fuchs', 'Das blaue Auto'], gut: 1, warum: 'Der Lieferwagen steht auf der Straßenseite des Fuchses. Deshalb wartet der Fuchs und lässt den Gegenverkehr durch.' },
    { st: 3, art: 'wahl', frage: 'Wie viel Abstand hält der Fuchs mindestens zur Baustelle?', bild: 'hindernis-neben', alt: 'Der Fuchs fährt links an einer Baustelle vorbei.', antworten: ['20 Zentimeter', '50 Zentimeter', '1 Meter'], gut: 2, warum: 'Der Fuchs hält mindestens 1 Meter Abstand zu einem Hindernis.' },
    { st: 3, art: 'wahl', frage: 'Der Fuchs ist am Lieferwagen vorbei. Was macht er jetzt?', bild: 'hindernis-vorbei', alt: 'Der Fuchs ist in der Mitte der Straße. Der parkende Lieferwagen steht hinter ihm.', antworten: ['Er gibt ein Handzeichen nach rechts und fährt wieder rechts.', 'Er gibt ein Handzeichen nach links und fährt weiter links.', 'Er fährt in der Mitte der Straße weiter.'], gut: 0, warum: 'Der Fuchs zeigt den anderen, dass er nach rechts fährt. Danach fährt er wieder am rechten Rand.' },
    { st: 4, art: 'wahl', frage: 'Wer fährt zuerst?', dazu: 'Hier gibt es keine Ampel und keine Schilder. Beide fahren geradeaus.', bild: 'kreuzung-zwei', alt: 'Kreuzung von oben. Der Fuchs kommt auf dem Bild von oben, ein gelbes Auto kommt auf dem Bild von rechts.', arme: { fuchs: 'n', gelb: 'o' }, antworten: ['Das gelbe Auto', 'Der Fuchs'], wer: ['gelb', 'fuchs'], gut: 1, warum: 'Für das gelbe Auto kommt der Fuchs von rechts. Rechts vom Fuchs kommt niemand.' },
    { st: 4, art: 'reihe', frage: 'Wer fährt zuerst, wer danach und wer zuletzt?', dazu: 'Hier gibt es keine Ampel und keine Schilder. Alle fahren geradeaus. Tippe in der richtigen Reihenfolge.', bild: 'kreuzung-drei', alt: 'Kreuzung ohne Ampel und Schilder von oben. Auf dem Bild kommt der Fuchs von links, ein blaues Auto von unten und ein Lieferwagen von oben.', arme: { fuchs: 'w', blau: 's', lieferwagen: 'n' }, antworten: ['Der Fuchs', 'Der Lieferwagen', 'Das blaue Auto'], wer: ['fuchs', 'lieferwagen', 'blau'], gut: [2, 0, 1], warum: 'Rechts vom blauen Auto kommt niemand, es fährt zuerst. Dann fährt der Fuchs. Der Lieferwagen fährt zuletzt.' },
    { st: 4, art: 'wahl', frage: 'Wer fährt zuerst?', dazu: 'Das rote Auto kommt aus einem Feldweg.', bild: 'feldweg', alt: 'Der Fuchs fährt auf einer Straße. Von rechts mündet ein Feldweg, dort steht ein rotes Auto.', antworten: ['Der Fuchs', 'Das rote Auto'], gut: 0, warum: 'Wer aus einem Feldweg kommt, muss immer warten. Rechts vor links gilt hier nicht.' },
    { st: 5, art: 'schilder', frage: 'Bei welchem Schild musst du immer anhalten?', antworten: [['205', 'Dreieck mit rotem Rand, die Spitze zeigt nach unten'], ['306', 'Gelbes Viereck, das auf der Spitze steht'], ['206', 'Rotes Achteck mit dem Wort Stop'], ['301', 'Dreieck mit einem dicken Pfeil, die Spitze zeigt nach oben']], gut: 2, warum: 'Am Stoppschild hältst du immer an, auch wenn niemand kommt.' },
    { st: 5, art: 'wahl', frage: 'Wer fährt zuerst?', dazu: 'Achte auf das Schild neben dem Fuchs.', bild: 'vorfahrt-gewaehren', schild: ['205'], alt: 'Der Fuchs steht an einer Kreuzung. Neben ihm steht ein Dreieck mit rotem Rand, die Spitze zeigt nach unten. Von links kommt ein blaues Auto.', antworten: ['Das blaue Auto', 'Der Fuchs'], gut: 0, warum: 'Das Schild heißt „Vorfahrt gewähren“. Der Fuchs lässt die anderen zuerst fahren, auch wenn sie von links kommen.' },
    { st: 5, art: 'schilder', frage: 'Bei welchem Schild darfst du mit dem Fahrrad weiterfahren?', antworten: [['254', 'Roter Kreis mit einem Fahrrad'], ['250', 'Roter Kreis, innen leer'], ['260', 'Roter Kreis mit einem Motorrad und einem Auto']], gut: 2, warum: 'Dieses Schild verbietet Autos und Motorräder. Für Fahrräder gilt es nicht.' },
    { st: 6, art: 'wahl', frage: 'Wo fährt der Fuchs weiter?', dazu: 'Achte auf das blaue Schild.', bild: 'gemeinsamer-weg', schild: ['240'], alt: 'Der Fuchs steht auf der Straße. Rechts daneben beginnt ein grauer Weg. Dort geht ein Mann. Das blaue Schild zeigt oben eine Frau mit Kind und unten ein Fahrrad.', antworten: ['Auf der Fahrbahn', 'Auf dem Weg neben der Fahrbahn', 'Gar nicht, er steigt ab und schiebt.'], gut: 1, warum: 'Der blaue Kreis zeigt ein Fahrrad. Der Fuchs muss auf diesem Weg fahren.' },
    { st: 6, art: 'schilder', frage: 'Bei welchem Schild musst du absteigen?', antworten: [['242.1+1022-10', 'Fußgängerzone, darunter ein kleines Schild mit einem Fahrrad und dem Wort frei'], ['242.1', 'Fußgängerzone'], ['237', 'Blauer Kreis mit einem Fahrrad']], gut: 1, warum: 'In der Fußgängerzone ist Radfahren verboten. Nur mit dem kleinen Schild „frei“ darfst du dort fahren.' },
    { st: 6, art: 'wahl', frage: 'Wie schnell darf der Fuchs hier fahren?', bild: 'spielstrasse', schild: ['325.1'], alt: 'Der Fuchs steht am Anfang einer Spielstraße. Zwei Kinder spielen dort mit einem Ball.', antworten: ['So schnell wie auf jeder anderen Straße', 'Er darf hier gar nicht fahren.', 'So langsam wie ein Fußgänger'], gut: 2, warum: 'In der Spielstraße fahren alle so langsam wie ein Fußgänger. Kinder dürfen dort auf der Straße spielen.' },
    { st: 0, art: 'wahl', frage: 'Der Fuchs folgt der dicken Linie auf dem Zusatzschild. Welcher Satz stimmt?', bild: 'kurve', schild: ['306', '1002-20'], alt: 'Der Fuchs steht an einer Kreuzung. Neben ihm steht ein gelbes Viereck. Auf dem Zusatzschild führt die dicke Linie von unten nach rechts. Von links kommt ein gelbes Auto.', antworten: ['Der Fuchs fährt zuerst. Er braucht kein Handzeichen.', 'Das gelbe Auto fährt zuerst. Der Fuchs gibt ein Handzeichen nach rechts.', 'Der Fuchs fährt zuerst. Er gibt ein Handzeichen nach rechts.'], gut: 2, warum: 'Der Fuchs hat Vorfahrt. Die Vorfahrtstraße führt nach rechts, deshalb gibt er ein Handzeichen nach rechts.' }
  ];
  const $ = id => document.getElementById(id), inhalt = $('inhalt'), fuss = $('fuss'), weiter = $('weiter'), zurueck = $('zurueck'), N = AUFGABEN.length;
  const neu = (was, wo, werte = {}, klasse) => { const e = Object.assign(document.createElement(was), werte); if (klasse) e.className = klasse; if (wo) wo.append(e); return e; };
  const pfad = z => `bilder/schilder/${/^10\d\d/.test(z) ? 'Zusatzzeichen' : 'Zeichen'}_${z}.svg`, liste = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];
  let antwort, wo, fertig, seit = 0, letzter = {}; const SPEICHER = 'radlfuchs-zwischentest', DOPPELT = 400; // Millisekunden: der zweite Tipp eines Doppeltipps zählt nicht
  const merken = ort => { try { sessionStorage.setItem(SPEICHER, JSON.stringify({ antwort, wo, fertig, ort })); } catch (e) { /* ohne Speicher */ } };

  const voll = i => AUFGABEN[i].art === 'reihe' ? antwort[i].length === AUFGABEN[i].antworten.length : antwort[i] != null;
  const stimmt = i => { const { gut } = AUFGABEN[i]; return Array.isArray(gut) ? gut.join() === antwort[i].join() : antwort[i] === gut; };
  const leeren = () => { antwort = AUFGABEN.map(a => a.art === 'reihe' ? [] : null); wo = 0; fertig = false; };

  function oben(text, wegDa) { $('stand').textContent = text; $('stand').hidden = !text; $('weg').hidden = !wegDa; if (wegDa) $('weg').replaceChildren(...AUFGABEN.map((_, i) => neu('i', null, {}, (i === wo ? 'hier ' : '') + (fertig ? stimmt(i) ? 'gut' : 'offen' : voll(i) ? 'voll' : '')))); }
  function seite(klasse) { inhalt.replaceChildren(); inhalt.className = klasse; scrollTo(0, 0); return inhalt; }
  const fokus = h => { h.tabIndex = -1; h.focus({ preventScroll: true }); };

  // ---------- Start
  function start() {
    leeren(); merken(''); oben('', false); fuss.hidden = true; const s = seite('start'), t = neu('div', s); neu('h1', t, { textContent: 'Zwischentest' });
    neu('h2', t, { textContent: 'Aufgabe' }); neu('p', t, { textContent: `Löse ${N} Aufgaben zu den Stationen 2 bis 6. Du kannst zurückblättern und deine Antworten ändern. Am Ende siehst du, welche Aufgaben du richtig gelöst hast.` });
    neu('h2', t, { textContent: 'Ziel' }); neu('p', t, { textContent: 'Du findest heraus, was du schon kannst und was du noch einmal üben solltest.' });
    neu('button', t, { textContent: 'Los geht’s', onclick: () => zeigen(0) }, 'knopf'); neu('img', s, { src: 'bilder/fuchs.webp', alt: '' });
  }

  // ---------- Eine Aufgabe. Nach dem Abgeben zeigt dieselbe Seite die Lösung
  function zeigen(i) {
    wo = i; const a = AUFGABEN[i], s = seite('aufgabe ' + a.art + (a.bild ? '' : ' ohnebild')); oben(`Aufgabe ${i + 1} von ${N}`, true); fuss.hidden = false; $('hinweis').textContent = '';
    if (a.bild) { const f = neu('figure', s); neu('img', f, { src: `bilder/test/${a.bild}.webp`, alt: a.alt, width: 1080, height: 810 }); if (a.schild) { const k = neu('div', f, {}, 'schild'); for (const z of a.schild) neu('img', k, { src: pfad(z), alt: '' }); } }
    const t = neu('div', s, {}, 'worte'), h = neu('h1', t, { textContent: a.frage }); if (a.dazu) neu('p', t, { textContent: a.dazu });
    const g = neu('div', t, {}, 'antworten'), reihe = a.art === 'reihe'; g.style.setProperty('--n', a.antworten.length); g.setAttribute('role', 'group'); g.setAttribute('aria-label', a.frage);
    const knoepfe = a.antworten.map((w, n) => {
      const b = neu('button', g, { type: 'button' }), z = neu('i', b); z.setAttribute('aria-hidden', 'true'); b.dataset.n = n;
      if (Array.isArray(w)) { if (a.art === 'schilder') { const d = neu('div', b); for (const x of w[0].split('+')) neu('img', d, { src: pfad(x), alt: '' }); } else neu('img', b, { src: `bilder/test/${w[0]}.webp`, alt: '', width: 640, height: 480 }); b.dataset.name = w[1]; } else { neu('span', b, { textContent: w }); b.dataset.name = w; }
      if (fertig) b.disabled = true; else b.onclick = e => { const jetzt = performance.now(), zuFrueh = e.detail && (jetzt - seit < DOPPELT || (letzter.n === n && jetzt - letzter.um < DOPPELT)); if (zuFrueh) return; letzter = { n, um: jetzt }; if (reihe) { const l = antwort[i], p = l.indexOf(n); if (p < 0) l.push(n); else l.splice(p, 1); } else antwort[i] = n; malen(); merken('aufgabe'); }; return b;
    });
    function malen() {
      knoepfe.forEach((b, n) => {
        const p = reihe ? antwort[i].indexOf(n) : -1, an = reihe ? p >= 0 : antwort[i] === n, richtig = reihe ? a.gut.indexOf(n) + 1 : a.gut === n; b.classList.toggle('an', an);
        if (reihe) b.firstChild.textContent = fertig ? richtig : p < 0 ? '' : p + 1; if (fertig) b.classList.toggle('gut', !!richtig);
        b.setAttribute('aria-label', b.dataset.name + (fertig ? reihe ? `, richtig ist Platz ${richtig}` : (richtig ? ', richtige Antwort' : '') + (an ? ', deine Antwort' : '') : reihe && an ? `, Platz ${p + 1}` : '')); b.setAttribute('aria-pressed', an);
      });
      oben(`Aufgabe ${i + 1} von ${N}`, true);
    }
    if (fertig) { const l = neu('section', t, {}, 'loesung' + (stimmt(i) ? ' gut' : '')); neu('h2', l, { textContent: stimmt(i) ? 'Richtig gelöst' : voll(i) ? 'So ist es richtig' : 'Nicht gelöst. So ist es richtig' }); neu('p', l, { textContent: a.warum }); if (!stimmt(i) && reihe && antwort[i].length) neu('p', l, { textContent: a.bild ? 'Du hast so getippt: ' + antwort[i].map(n => a.antworten[n]).join(', ') + '.' : 'Du hast ' + ['zuerst', 'dann', 'zuletzt'].slice(0, antwort[i].length).map((w, k) => `${w} Bild ${antwort[i][k] + 1}`).join(', ') + ' angetippt.' }); }
    malen(); zurueck.disabled = !i && !fertig; weiter.textContent = i < N - 1 ? 'Weiter' : fertig ? 'Zum Ergebnis' : 'Test abgeben'; fokus(h); seit = performance.now(); letzter = {}; merken('aufgabe');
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
    fertig = true; merken('ergebnis'); oben('', false); fuss.hidden = true; const s = seite('ergebnis'), punkte = AUFGABEN.filter((_, i) => stimmt(i)).length, h = neu('h1', s, { textContent: `Du hast ${punkte} von ${N} Aufgaben richtig gelöst.` }), ul = neu('ul', s);
    for (const nr of [...new Set(AUFGABEN.map(a => a.st))]) {
      const alle = AUFGABEN.map((a, i) => [a, i]).filter(([a]) => a.st === nr), gut = alle.filter(([, i]) => stimmt(i)).length, st = RadlStationen.find(x => x.nr === nr), li = neu('li', ul), w = neu('b', li); if (st) { neu('i', w, { textContent: nr }); w.append(st.name); } else w.textContent = 'Zum Schluss';
      const p = neu('span', li, {}, 'punkte'); p.setAttribute('role', 'img'); p.setAttribute('aria-label', `${gut} von ${alle.length} richtig`); alle.forEach((_, i) => neu('i', p, {}, i < gut ? 'gut' : ''));
      if (gut === alle.length) neu('em', li, { textContent: 'Das kannst du schon.' }); else if (st) neu('a', li, { href: st.seite, textContent: `Schau dir Station ${nr} noch einmal an.` }); else { const z = RadlStationen.find(x => x.nr === 5); neu('a', li, { href: z.seite, textContent: 'Schau dir Station 5 noch einmal an.' }); }
    }
    const g = neu('div', s, {}, 'knoepfe'); neu('button', g, { textContent: 'Lösungen ansehen', onclick: () => zeigen(0) }, 'knopf'); neu('button', g, { textContent: 'Test noch einmal machen', onclick: start }, 'knopf hell'); neu('a', g, { textContent: 'Zum Stadtplan', href: 'stadtplan.html#zwischentest' }, 'knopf hell'); fokus(h);
  }

  weiter.onclick = () => { if (wo < N - 1) zeigen(wo + 1); else if (fertig) ergebnis(); else abgeben(); };
  zurueck.onclick = () => { if (wo > 0) zeigen(wo - 1); else if (fertig) ergebnis(); };
  for (const a of AUFGABEN) for (const n of [a.bild, ...(a.antworten.filter(w => Array.isArray(w) && a.art !== 'schilder').map(w => w[0]))]) if (n) new Image().src = `bilder/test/${n}.webp`; // beim Blättern sofort da
  window.radlTest = { AUFGABEN, get antwort() { return antwort; } };
  function zurueckgekehrt() { // „Zurück“ aus einer Station oder neu geladen: dort weiter, wo der Test war
    const n = performance.getEntriesByType('navigation')[0]; if (!n || n.type === 'navigate') return false;
    try { const g = JSON.parse(sessionStorage.getItem(SPEICHER)); if (!g || !g.ort || g.antwort.length !== N) return false; ({ antwort, wo, fertig } = g); ({ aufgabe: () => zeigen(wo), abgabe: abgeben, ergebnis })[g.ort](); return true; } catch (e) { return false; }
  }
  if (!zurueckgekehrt()) start(); // für die Prüfung
})();
