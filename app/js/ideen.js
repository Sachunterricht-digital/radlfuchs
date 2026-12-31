/* Freies Feld: „Ideen für eine Übung“. Ein Angebot, das freie Bauen bleibt, wie es ist.
   Der Knopf auf der Straße öffnet die Karten zur gewählten Straße. Eine angetippte Karte wird schwarz und bleibt mit ihren Schritten über der Straße stehen.
   Was schon richtig steht, bekommt einen Haken. Nach dem Losfahren gibt es auf Wunsch eine Erklärung.
   Die Aufgaben und ihre Prüfung stehen in ideen-aufgaben.js, das Aufstellen und Fahren in freies-feld.js. */
(function () {
  'use strict';
  const F = window.radlfuchsFeld, { AUFGABEN, stand } = window.RadlIdeen, $ = id => document.getElementById(id), SCHLUESSEL = 'radlfuchs-idee';
  const neu = (art, klasse, eltern, text) => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; if (art === 'button') e.type = 'button'; eltern.append(e); return e; };
  const wahl = $('ideenwahl'), karten = $('ideenkarten'), feld = $('idee'), ruhig = matchMedia('(prefers-reduced-motion:reduce)');
  const LOS = 'Tippe auf „Alle losfahren“.';
  let aufgabe = null, lauf = null, gesehen = false, erklaert = false, ziele = [], teile = null;

  const knopf = neu('button', 'ideenknopf', $('platz'), 'Ideen für eine Übung'); knopf.setAttribute('aria-expanded', 'false'); knopf.setAttribute('aria-controls', 'ideenwahl');
  knopf.addEventListener('pointerdown', e => e.stopPropagation()); // sonst legt der Tipp ein Teil auf die Straße
  knopf.addEventListener('click', () => oeffnen());

  // ---------- Karten zur Auswahl
  function oeffnen() {
    F.waehlen(null); karten.textContent = '';
    for (const a of AUFGABEN[F.strasse] || []) {
      const b = neu('button', 'ideenkarte', karten); neu('b', '', b, a.titel); neu('span', '', b, a.kurz); b.setAttribute('aria-pressed', a === aufgabe);
      b.addEventListener('click', () => waehlen(a, b));
    }
    wahl.hidden = false; knopf.setAttribute('aria-expanded', 'true'); (karten.querySelector('[aria-pressed=true]') || karten.firstChild).focus({ preventScroll: true });
  }
  function zuklappen(zurueck) { if (wahl.hidden) return; wahl.hidden = true; knopf.setAttribute('aria-expanded', 'false'); if (zurueck) (aufgabe ? feld : knopf).focus({ preventScroll: true }); }
  $('ideenzu').addEventListener('click', () => zuklappen(true));
  addEventListener('pointerdown', e => { if (!wahl.hidden && !e.target.closest('.ideenwahl')) { zuklappen(false); } }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape') zuklappen(true); });

  function waehlen(a, karte) {
    for (const k of karten.children) k.setAttribute('aria-pressed', k === karte);
    const wechsel = () => { zuklappen(false); beginnen(a, true); feld.focus({ preventScroll: true }); };
    if (ruhig.matches || !document.startViewTransition) { wechsel(); return; }
    const alt = feld.querySelector('.ideenkarte'); if (alt) alt.style.viewTransitionName = 'none'; // den Namen darf es nur einmal geben
    karte.style.viewTransitionName = 'idee'; // die schwarze Karte wandert an ihren Platz über der Straße
    document.startViewTransition(() => { karte.style.viewTransitionName = ''; wechsel(); }).ready.catch(() => { /* dann eben ohne Übergang */ });
  }

  // ---------- Die gewählte Aufgabe
  function beginnen(a, raeumen) {
    const wechsel = !!aufgabe; aufgabe = a; lauf = null; gesehen = erklaert = false; ziele = (a.ziele || []).map(() => false);
    if (raeumen) { F.platz.regeln = true; if (F.raeumen() && !wechsel) F.hinweisen('Die Straße ist jetzt leer. Mit „Zurückholen“ kommt alles wieder'); }
    feld.textContent = ''; const k = neu('div', 'ideenkarte gewaehlt', feld); neu('h2', '', k, a.titel); neu('p', '', k, a.frage);
    const liste = neu('ol', 'ideenschritte', feld), zeilen = [...a.schritte.map(s => s.text), LOS, ...(a.ziele || []).map(z => z[0])].map(t => { const l = neu('li', '', liste); neu('span', '', l, t); return l; });
    const satz = neu('p', 'ideensatz', feld, a.erklaerung); satz.classList.add('fort');
    const tun = neu('div', 'ideentun', feld), warum = neu('button', 'warum', tun, 'Erklärung'), andere = neu('button', '', tun, 'Andere Idee'), zu = neu('button', 'zu', feld);
    zu.innerHTML = $('ideenzu').innerHTML; zu.setAttribute('aria-label', 'Aufgabe schließen');
    warum.addEventListener('click', () => { erklaert = !erklaert; zeigen(); }); andere.addEventListener('click', () => oeffnen()); zu.addEventListener('click', () => { beenden(); knopf.focus({ preventScroll: true }); });
    teile = { liste, zeilen, satz, warum }; feld.hidden = false; knopf.hidden = true; merken(); F.neuZeichnen(); zeigen();
  }
  function beenden() { aufgabe = teile = null; feld.hidden = true; feld.textContent = ''; knopf.hidden = false; $('alle').classList.remove('bereit'); merken(); }
  function merken() { try { sessionStorage.setItem(SCHLUESSEL, JSON.stringify(aufgabe ? [F.strasse, aufgabe.id] : null)); } catch (e) { /* ohne Speicher */ } }

  function zeigen() { // nach jeder Änderung auf der Straße
    if (!aufgabe) return;
    const p = F.platz, faehrt = p.dinge.some(d => d.stand !== 'steht');
    if (!faehrt) { if (lauf) { gesehen = erklaert = false; ziele.fill(false); } lauf = null; } // zurück am Start, alles beginnt von vorn
    const s = faehrt && lauf ? lauf.s : stand(p, aufgabe);
    if (faehrt && !lauf) { // eben losgefahren. Die Erklärung gilt nur, wenn alles richtig steht und alle zugleich starten
      const alle = p.dinge.every(d => d.stand !== 'steht' || d.art !== 'fahrzeug' && d.art !== 'fuss');
      lauf = { s: vorher || s, zahl: p.dinge.length, gilt: false }; lauf.gilt = lauf.s.alle && !lauf.s.zuviel && alle && p.regeln;
      if (lauf.s.alle && lauf.s.zuviel) F.hinweisen('Es steht noch mehr auf der Straße, als du für die Aufgabe brauchst. Dann kann es anders ausgehen');
      else if (lauf.s.alle && !p.regeln) F.hinweisen('Die Verkehrsregeln sind aus. Schalte sie ein und starte noch einmal');
    }
    vorher = faehrt ? null : s;
    if (lauf && !aufgabe.fahrt && (lauf.zahl !== p.dinge.length || !p.regeln)) lauf.gilt = false; // unterwegs umgebaut
    if (lauf && lauf.gilt && !gesehen) {
      if (aufgabe.fahrt) { const f = p.dinge.find(d => d.typ === 'fuchs'); if (f && f.stand === 'faehrt') aufgabe.ziele.forEach((z, i) => { if (z[1](f)) ziele[i] = true; }); if (ziele.every(Boolean)) gesehen = erklaert = true; }
      else gesehen = aufgabe.gesehen(p);
    }
    const n = [...s.fertig, !!lauf && s.alle, ...ziele], bild = [n, gesehen, erklaert].join(); $('alle').classList.toggle('bereit', !faehrt && s.alle);
    if (teile.bild === bild) return; teile.bild = bild;
    teile.zeilen.forEach((z, i) => { z.classList.toggle('fertig', n[i]); if (n[i]) z.setAttribute('aria-label', z.textContent + ' Erledigt'); else z.removeAttribute('aria-label'); });
    teile.liste.classList.toggle('fort', erklaert); teile.satz.classList.toggle('fort', !erklaert); // beide behalten ihren Platz, sonst springt die Straße
    teile.warum.classList.toggle('da', gesehen); teile.warum.disabled = !gesehen; teile.warum.textContent = erklaert ? 'Schritte' : 'Erklärung';
  }
  let vorher = null;

  F.melder.gezeichnet = zeigen;
  F.melder.abgelegt = d => { if (!aufgabe || d.art !== 'fuss' || !aufgabe.rasten || d.stand !== 'steht') return; const o = aufgabe.rasten(F.platz, d); if (o) F.platz.bewegen(d, ...o); };
  F.melder.geraten = d => { if (!aufgabe || d.stand !== 'steht') return; for (const s of aufgabe.schritte) { const r = !s.da(F.platz) && s.rat(F.platz, d); if (r) { F.hinweisen(r); return; } } };
  F.melder.gewechselt = () => { zuklappen(false); if (aufgabe) beenden(); };
  try { const [strasse, id] = JSON.parse(sessionStorage.getItem(SCHLUESSEL)) || [], a = strasse && strasse === F.strasse && AUFGABEN[strasse].find(a => a.id === id); if (a) beginnen(a, false); } catch (e) { /* nichts gemerkt */ }
})();
