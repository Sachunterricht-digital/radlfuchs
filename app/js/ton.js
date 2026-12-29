/* Ton für Kleine Übungen und Stadtplan. Beim Lesen und Überlegen ist es still, es gibt nur kurze Klänge aus einer Klangfamilie (Marimba).
   Alles wird im Browser berechnet, es gibt keine Tondateien und keine fremden Rechte.
   RadlTon.melodie()   Erkennungsmelodie, wenn sich eine Übung öffnet, gut drei Sekunden. melodie(true): nur der Anfang, wenn gleich eine Szene mit eigenen Klängen folgt
   RadlTon.ende()      ihr Schluss, wenn eine Übung geschafft ist
   RadlTon.richtig()   richtige Lösung. Einen Fehlerton gibt es nicht
   RadlTon.wahl()      Station im Stadtplan gewählt
   RadlTon.tipp()      leiser Ton für wichtige Knöpfe
   RadlTon.sparsam()   für die Stationen: keine Melodie am Anfang, kein Ton bei Knöpfen und Pfeilen, „richtig“ ist ein einzelner leiser Ton, der Schluss ist leiser (Thomas, 27.12.2026: „Geklimper“)
   RadlTon.plumps(), .pling()   ein Teil fällt auf den Boden, eine Fahrradklingel fällt auf den Boden
   Der Knopf mit id ton schaltet alles stumm, die Wahl bleibt gespeichert. Browser spielen Ton erst nach dem ersten Antippen.
   Steht das iPad auf stumm, bleibt auch die Übung stumm. Das ist Absicht */
(function (global) {
  'use strict';
  const Kontext = global.AudioContext || global.webkitAudioContext, SCHLUESSEL = 'radlfuchs-klang', LAUT = 1;
  const hz = n => 440 * 2 ** (({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n[0]] + 12 * (+n[1] + 1) - 69) / 12);

  // ---------- [Sekunde, Ton, Lautstärke, Dauer]. C-Dur: Aufstieg über C, dann F, G und zurück nach C
  const SCHLUSS = [[0, 'F5', 0.17, 0.7], [0, 'G3', 0.13, 0.8], [0.2, 'D5', 0.15, 0.6], [0.4, 'B4', 0.15, 0.6], [0.6, 'C5', 0.18, 1.5], [0.6, 'C3', 0.15, 1.6], [0.6, 'E4', 0.08, 1.4], [0.6, 'G4', 0.08, 1.4], [0.8, 'C6', 0.11, 1.5]];
  const MELODIE = [[0, 'G4', 0.14, 0.6], [0, 'C3', 0.14, 1.1], [0.2, 'C5', 0.15, 0.6], [0.4, 'E5', 0.16, 0.7], [0.6, 'G5', 0.18, 1], [1, 'A5', 0.18, 0.9], [1, 'F3', 0.13, 0.8], [1, 'C5', 0.07, 0.8], [1.2, 'G5', 0.14, 0.6], ...SCHLUSS.map(([t, ...x]) => [t + 1.4, ...x])];

  let an = true, sparsam = false, kontext = null, ziel; const knopf = document.getElementById('ton');
  try { an = localStorage.getItem(SCHLUESSEL) !== 'aus'; } catch (e) { /* ohne Speicher */ }
  function aufbauen() { // geht ohne Fingertipp, hörbar wird es erst danach
    if (kontext || !Kontext) return;
    try {
      kontext = new Kontext(); ziel = kontext.createGain(); ziel.gain.value = LAUT; ziel.connect(kontext.destination);
      const n = Math.round(kontext.sampleRate * 1.1), echo = kontext.createBuffer(2, n, kontext.sampleRate), raum = kontext.createConvolver(), hall = kontext.createGain(); // etwas Raum, sonst klingt es trocken
      for (const s of [0, 1]) { const d = echo.getChannelData(s); let alt = 0; for (let i = 0; i < n; i++) { alt += ((Math.random() * 2 - 1) - alt) * 0.2; d[i] = alt * Math.exp(-6 * i / kontext.sampleRate); } }
      raum.buffer = echo; hall.gain.value = 0.22; ziel.connect(raum); raum.connect(hall).connect(kontext.destination);
    } catch (e) { console.warn(e); kontext = null; }
  }
  function welle(f, t, laut, dauer) { const o = kontext.createOscillator(), g = kontext.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g).connect(ziel); o.start(t); o.stop(t + dauer + 0.02); }
  function spielen(noten) {
    if (!an) return; aufbauen(); if (!kontext) return;
    const los = () => { if (an) for (const [t, n, laut, dauer] of noten) { const f = hz(n), w = kontext.currentTime + 0.02 + t; welle(f, w, laut, dauer); welle(f * 3.98, w, laut * 0.14, Math.min(0.2, dauer)); } };
    if (kontext.state === 'running') los(); else kontext.resume().then(los, () => {});
  }
  function zeigen() { knopf.setAttribute('aria-pressed', an); knopf.setAttribute('aria-label', an ? 'Ton ausschalten' : 'Ton einschalten'); }
  const richtig = () => spielen(sparsam ? [[0, 'C6', 0.07, 0.6]] : [[0, 'G5', 0.16, 0.7], [0.12, 'C6', 0.19, 1.1]]);
  knopf.addEventListener('click', () => { an = !an; try { localStorage.setItem(SCHLUESSEL, an ? 'an' : 'aus'); } catch (e) { /* ohne Speicher */ } zeigen(); if (an) richtig(); else if (kontext) kontext.suspend(); });
  zeigen(); if (!Kontext) knopf.hidden = true; aufbauen();

  global.RadlTon = { get an() { return an; }, get laeuft() { return !!kontext && kontext.state === 'running'; }, richtig, sparsam() { sparsam = true; }, melodie(kurz) { if (!sparsam) spielen(kurz ? MELODIE.filter(n => n[0] < 1.4) : MELODIE); }, ende() { spielen(sparsam ? SCHLUSS.map(([t, n, laut, d]) => [t, n, laut * 0.45, d]) : SCHLUSS); }, wahl() { spielen([[0, 'G4', 0.09, 0.4], [0.09, 'C5', 0.11, 0.7]]); }, tipp() { if (!sparsam) spielen([[0, 'C5', 0.07, 0.25]]); },
    plumps() { spielen([[0, 'G3', 0.18, 0.3], [0, 'D6', 0.05, 0.1], [0.34, 'G3', 0.1, 0.25], [0.34, 'D6', 0.03, 0.08], [0.48, 'G3', 0.05, 0.2]]); }, pling() { spielen([[0, 'C7', 0.07, 0.8], [0.46, 'C7', 0.04, 0.6], [0.7, 'C7', 0.02, 0.5]]); } };
})(window);
