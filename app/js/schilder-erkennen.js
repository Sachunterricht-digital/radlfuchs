/* Kleine Übung „Schilder erkennen“: Der Fuchs fährt auf ein Schild zu, die SuS entscheiden, was sie dort tun. Danach zeigt die Szene, was passiert.
   Vier Runden, ähnliche Schilder stehen am Ende nebeneinander. Schilder mit falscher Antwort kommen in Runde 4 statt eines anderen noch einmal, übersprungene nicht. Mit den Pfeilen geht es jederzeit vor und zurück.
   Texte und Aufgaben stehen in schilder-aufgaben.js, die Orte in schilderwelt.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), buehne = $('buehne'), leiste = $('leiste'), runde = $('runde'), titel = $('titel'), text = $('text'), antworten = $('antworten'), karte = $('schildkarte'), vergleich = $('vergleich');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)'), W = RadlSchilderwelt, { A, RUNDEN } = RadlSchilderAufgaben, { start, blaettern, weiter, haken } = RadlUebung;
  const klemm = (t, a = 0, b = 1) => Math.max(a, Math.min(b, t)), weich = t => { t = klemm(t); return t * t * (3 - 2 * t); }, misch = (a, b, t) => a + (b - a) * t;
  const mischen = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bildVon = n => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(RadlSchilderBilder[n]);

  const GRUEN = 0.8;                                                       // Sekunden, so lange bleibt die richtige Antwort grün stehen
  let s, kam, verdeckt = 0, dichte = Math.min(devicePixelRatio || 1, 2), neu = true, langsam = 0, jetzt = null; const laeufe = new Set(), orte = {};

  // ---------- Bewegungen: lauf(sekunden, t => ...) läuft von 0 bis 1
  function lauf(dauer, tun) { return new Promise(fertig => { laeufe.add({ t: 0, dauer: ruhig.matches ? 0.01 : dauer, tun, fertig }); }); }
  const pause = sek => lauf(sek, () => {});
  function schritt(dt) { for (const l of [...laeufe]) { if (!laeufe.has(l)) continue; l.t += dt / l.dauer; l.tun(klemm(l.t)); neu = true; if (l.t >= 1) { laeufe.delete(l); l.fertig(); } } }
  function malen() { if (!s) return; s.sehen(kam, verdeckt); s.malen(); neu = false; }
  let letzte = 0;
  function bild(zeit) {
    const echt = (zeit - letzte) / 1000 || 0; letzte = zeit; if (laeufe.size && echt < 0.2) { langsam = langsam * 0.95 + echt * 0.05; if (langsam > 0.03 && dichte > 1) { dichte = Math.max(1, dichte - 0.5); langsam = 0; groesse(); } }
    schritt(Math.min(0.05, echt)); if (neu) malen(); requestAnimationFrame(bild);
  }
  function groesse() { if (s) s.groesse(buehne.clientWidth, buehne.clientHeight, dichte); neu = true; }
  function leisteMessen(dauer = 0) {
    const von = verdeckt, nach = leiste.offsetHeight; document.body.style.setProperty('--unten', nach + 'px'); if (Math.abs(von - nach) < 1) return;
    if (!dauer) { verdeckt = nach; neu = true; } else lauf(dauer, t => { verdeckt = misch(von, nach, weich(t)); });
  }
  function fliegen(ziel, dauer) { const a = Object.assign({}, kam); return lauf(dauer, t => { const e = weich(t); kam = {}; for (const k of ['x', 'y', 'z', 'az', 'el', 'fov', 'breit']) kam[k] = misch(a[k], ziel[k], e); kam.halb = Math.exp(misch(Math.log(a.halb), Math.log(ziel.halb), e)); }); }
  const b = { get s() { return s; }, lauf, pause, fliegen, kamera(k) { kam = k; } }; // Bühne für schilder-aufgaben.js

  // ---------- Orte. Alle teilen sich einen Zeichner
  function hin(name) {
    if (!orte[name]) { const erster = Object.values(orte)[0]; orte[name] = new { kreuzung: W.Kreuzung, weg: W.Weg, kreisel: W.Kreisel }[name]({}, erster && erster.r); if (!erster) buehne.append(orte[name].r.domElement); }
    s = orte[name]; groesse();
  }
  function foto(a) { // Vergleichsbild, unabhängig von der Lage auf dem Bildschirm. Nur aufrufen, wenn die Szene danach neu gebaut wird
    hin(a.ort); s.leeren(); const k = a.foto(s); s.groesse(720, 620, 1); s.sehen(k, 0); s.malen(); const u = s.r.domElement.toDataURL('image/jpeg', 0.88); groesse(); return u;
  }

  // ---------- Leiste, Schildkarte und Antworten
  function sagen(t, u, richtig) { titel.parentNode.classList.toggle('richtig', !!richtig); titel.textContent = t; text.textContent = u; antworten.replaceChildren(); leisteMessen(0.3); }
  function knoepfe(namen, art, richtig) { // löst mit der Nummer des Knopfs auf, der richtige wird vorher grün
    return new Promise(gut => { antworten.replaceChildren(...namen.map((n, i) => { const k = document.createElement('button'); k.className = 'knopf' + art; k.textContent = n; k.onclick = async () => { if (i !== richtig) RadlTon.tipp(); if (i === richtig) { geloest(); RadlTon.richtig(); for (const a of antworten.children) a.classList.add(a === k ? 'richtig' : 'blass'); await pause(GRUEN); } antworten.replaceChildren(); gut(i); }; return k; })); leisteMessen(0.3); });
  }
  function schilder(a) { const d = document.createElement('div'); d.className = 'schilder'; d.append(...a.schild.map(n => { const i = document.createElement('img'); i.src = bildVon(n); i.alt = ''; if (n.startsWith('1002')) i.className = 'zusatz'; return i; })); return d; }
  function zeigeKarte(a) { const n = document.createElement('figcaption'); n.textContent = a.name; n.hidden = true; karte.replaceChildren(schilder(a), n); karte.className = 'schildkarte' + (a.karte ? ' ' + a.karte : ''); karte.hidden = false; }
  let tipp = null, geloest = null;                                         // geloest() merkt sich die richtige Antwort sofort, auch wenn gleich weitergeblättert wird
  buehne.addEventListener('click', e => { if (!tipp) return; const r = buehne.getBoundingClientRect(), f = s.treffer(e.clientX - r.left, e.clientY - r.top); if (f) { const t = tipp; tipp = null; if (f === jetzt.richtig) { geloest(); haken(e.clientX - r.left, e.clientY - r.top, document.body); } t(f); } });
  const tippen = () => new Promise(gut => { tipp = gut; });

  // ---------- Eine Aufgabe. merken(gut) meldet, ob die erste Antwort richtig war
  const blende = (von, nach) => lauf(0.2, t => { buehne.style.opacity = misch(von, nach, t); });
  function aufbauen(a) { jetzt = a; hin(a.ort); s.leeren(); a.bauen(s); const sicht = t => { a.anfahrt(s, t); kam = a.kamera(s, t); }; sicht(0); return sicht; }
  async function aufgabe(a, rundentext, merken) {
    const ersteSzene = !jetzt || amStart; amStart = false; if (!ersteSzene) await blende(1, 0); vergleich.hidden = true; laeufe.clear();
    const sicht = aufbauen(a); zeigeKarte(a); runde.textContent = rundentext; sagen(...a.frage); verdeckt = 0; leisteMessen(); malen(); if (!ersteSzene) blende(0, 1);
    let ohneHilfe = true; geloest = () => merken(ohneHilfe); await lauf(2, sicht);
    for (;;) {
      const wahl = a.tippen ? await tippen() : await knoepfe(a.antworten, ' hell', a.richtig); if (wahl === a.richtig) break;
      ohneHilfe = false; karte.classList.add('gross'); sagen('Schau noch einmal genau hin.', a.hilfe);
    }
    if (a.tippen) { for (const f of Object.keys(s.felder)) s.feldStand(f, f === a.richtig ? 'gruen' : 'weg'); neu = true; await pause(GRUEN); }
    karte.classList.remove('gross'); karte.querySelector('figcaption').hidden = false; sagen('Genau.', a.genau, true); a.danach(b); await weiter();
  }

  // ---------- Zwei Schilder nebeneinander, am Ende die Schilder zum Üben
  function tafel(teile, art) {
    vergleich.replaceChildren(...teile.map(({ a, bild, satz }) => { const f = document.createElement('figure'), n = document.createElement('figcaption'), h = document.createElement('b'); h.textContent = a.name; n.append(h); if (satz) n.append(satz); if (bild) { const i = document.createElement('img'); i.src = bild; i.alt = ''; i.className = 'szene'; f.append(i); } const u = document.createElement('div'); u.className = 'unter'; u.append(schilder(a), n); f.append(u); return f; }));
    vergleich.className = 'vergleich ' + art; vergleich.hidden = false; karte.hidden = true;
  }
  async function vergleichen(v, rundentext) {
    laeufe.clear(); runde.textContent = rundentext; const teile = v.bilder.map(([id, satz]) => ({ a: A[id], bild: foto(A[id]), satz })); tafel(teile, 'zwei'); sagen('Vergleiche die Schilder.', v.text); malen(); await weiter();
  }

  function abbrechen() { laeufe.clear(); tipp = geloest = null; buehne.style.opacity = 1; $('startseite').hidden = true; } // die verlassene Aufgabe wartet danach für immer und wird vergessen

  // ---------- Ablauf: eine Liste von Schritten, durch die man blättern kann. Aufgaben merken sich in gut die erste Antwort, übersprungene haben kein gut
  const gesehen = new Set(); let wiederholen = () => {};                    // wer noch einmal spielt, bekommt in Runde 4 zuerst neue Schilder
  function planen() {
    const liste = [];
    RUNDEN.forEach((r, i) => {
      const text = 'Runde ' + (i + 1) + ' von ' + RUNDEN.length + ': ' + r.name;
      const neueAufgabe = id => { const x = { id, letzte: !!r.vorrat, spiel: () => { gesehen.add(id); return aufgabe(A[id], text, gut => { x.gut = gut; if (!gut && !x.letzte) wiederholen(id); }); } }; return x; };
      for (const g of r.gruppen || []) { liste.push(...(g.folge || mischen(g.mischen)).map(neueAufgabe)); if (g.vergleich) liste.push({ spiel: () => vergleichen(g.vergleich, text) }); }
      if (!r.vorrat) return;
      const neue = mischen(r.vorrat.filter(id => !gesehen.has(id))), alte = mischen(r.vorrat.filter(id => gesehen.has(id))); liste.push(...mischen([...neue, ...alte].slice(0, r.ziehen)).map(neueAufgabe));
      wiederholen = id => { // ersetzt eine Aufgabe, die noch nicht gelöst ist
        const frei = liste.filter(x => x.letzte && x.gut === undefined && r.vorrat.includes(x.id)); if (frei.length && !liste.some(x => x.letzte && x.id === id)) liste.splice(liste.indexOf(mischen(frei)[0]), 1, neueAufgabe(id));
      };
    });
    liste.push({ spiel: () => schluss(liste) }); return liste;
  }
  async function schluss(liste) {
    runde.textContent = ''; laeufe.clear(); karte.hidden = vergleich.hidden = true; const zuletzt = new Map(), ausgelassen = liste.filter(x => x.id && x.gut === undefined).length;
    for (const x of liste) if (x.gut !== undefined) zuletzt.set(x.id, x.gut);
    const offen = [...new Map([...zuletzt].filter(([, gut]) => !gut).map(([id]) => [A[id].schild.join(), A[id]])).values()];
    if (offen.length) { tafel(offen.map(a => ({ a })), 'liste'); sagen('Geschafft', offen.length > 1 ? 'Diese Schilder kannst du noch einmal üben.' : 'Dieses Schild kannst du noch einmal üben.'); } else if (ausgelassen) sagen('Ende der Übung', ausgelassen > 1 ? 'Du hast ' + ausgelassen + ' Aufgaben übersprungen. Probiere sie beim nächsten Mal aus.' : 'Du hast eine Aufgabe übersprungen. Probiere sie beim nächsten Mal aus.'); else sagen('Geschafft', 'Achte auf deinem Schulweg auf diese Schilder.');
    if (!ausgelassen) RadlTon.ende(); $('startseite').hidden = false; await knoepfe(['Noch einmal'], ''); $('startseite').hidden = true;
  }
  let amStart = true;
  async function ablauf() {
    let liste = planen(); aufbauen(A[liste[0].id]); leisteMessen(); malen(); await start();
    for (;;) { await blaettern(liste, abbrechen); liste = planen(); }
  }

  W.laden().then(() => {
    new ResizeObserver(() => { groesse(); leisteMessen(); }).observe(buehne);
    window.radlSchilder = { get s() { return s; }, get aufgabe() { return jetzt; }, get kam() { return kam; }, get verdeckt() { return verdeckt; }, schritt, malen, A }; ablauf(); if (!window.radlFilm) requestAnimationFrame(bild);
  }).catch(e => { console.error(e); document.body.classList.remove('amstart'); $('startbild').hidden = true; titel.textContent = 'Die Übung lässt sich auf diesem Gerät nicht anzeigen.'; text.textContent = 'Bitte Safari oder Chrome aktualisieren.'; karte.hidden = true; });
})();
