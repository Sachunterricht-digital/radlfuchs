/* Ton der Kleinen Übungen: leise Hintergrundmelodie und kurze Klänge. Alles wird im Browser berechnet, es gibt keine Tondateien und keine fremden Rechte.
   Der Knopf mit id ton schaltet Musik und Klänge zusammen ein und aus. Die Wahl bleibt gespeichert und gilt auf jeder Seite.
   iPads spielen Ton erst nach dem ersten Antippen, vorher bleibt es still.
   RadlTon.richtig(), RadlTon.tipp(), RadlTon.ende()   kurze Klänge */
(function (global) {
  'use strict';
  const Kontext = global.AudioContext || global.webkitAudioContext, Vorab = global.OfflineAudioContext || global.webkitOfflineAudioContext, SCHLUESSEL = 'radlfuchs-ton';
  const MUSIK = 0.5, KLANG = 0.8, SCHLAG = 60 / 76, TAKTE = 16, LAENGE = TAKTE * 4 * SCHLAG, NACHHALL = 3, RATE = 32000;
  const hz = n => 440 * 2 ** (({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n[0]] + 12 * (+n[1] + 1) - 69) / 12);

  // ---------- Die Melodie: 16 Takte in C-Dur, je Takt Akkord und Töne [Schlag, Ton]
  const AKKORDE = { C: ['C3', 'G3', 'C4', 'E4'], a: ['A2', 'E3', 'A3', 'C4'], F: ['F2', 'C3', 'F3', 'A3'], G: ['G2', 'D3', 'G3', 'B3'], e: ['E2', 'B2', 'G3', 'B3'], d: ['D3', 'A3', 'D4', 'F4'] };
  const NOTEN = [
    ['C', [0, 'E5'], [1.5, 'G5']], ['a', [0, 'A5'], [1, 'G5'], [2, 'E5']], ['F', [0, 'A4'], [1, 'C5'], [2.5, 'F5']], ['G', [0, 'D5'], [2, 'B4']],
    ['C', [0, 'E5'], [1.5, 'G5']], ['e', [0, 'B5'], [1, 'G5'], [2, 'E5']], ['F', [0, 'A5'], [1, 'G5'], [2, 'F5'], [3, 'C5']], ['G', [0, 'D5']],
    ['a', [0, 'C6'], [1, 'B5'], [2, 'A5']], ['F', [0, 'A5'], [1, 'G5'], [2, 'F5']], ['C', [0, 'G5'], [1, 'E5'], [2, 'C5']], ['G', [0, 'D5'], [1, 'E5'], [2, 'D5']],
    ['F', [0, 'A4'], [1, 'C5'], [2, 'F5']], ['e', [0, 'E5'], [1.5, 'G5']], ['d', [0, 'F5'], [1, 'E5'], [2, 'D5']], ['C', [0, 'C5']]
  ];

  // ---------- Klangfarben
  function ton(k, ziel, f, t, laut, dauer, an = 0.006, art = 'sine') { const o = k.createOscillator(), g = k.createGain(); o.type = art; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + an); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g).connect(ziel); o.start(t); o.stop(t + dauer + 0.02); }
  function marimba(k, ziel, f, t, laut, dauer = 1.1) { ton(k, ziel, f, t, laut, dauer); ton(k, ziel, f * 3.98, t, laut * 0.14, 0.2, 0.004); }
  function flaeche(k, ziel, f, t, laut, dauer) { const g = k.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + 0.9); g.gain.setValueAtTime(laut, t + dauer - 0.4); g.gain.linearRampToValueAtTime(0, t + dauer + 0.9); g.connect(ziel); for (const v of [-3, 3]) { const o = k.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = v; o.connect(g); o.start(t); o.stop(t + dauer + 1); } }

  // Einmal vorab gerechnet, dann läuft nur noch eine Schleife. Der Ausklang wird auf den Anfang gelegt, so gibt es keine Naht
  function rechnen(fertig) {
    const k = new Vorab(2, Math.ceil((LAENGE + NACHHALL) * RATE), RATE), weich = k.createBiquadFilter(), raum = k.createConvolver(), hall = k.createGain(), n = RATE * 1.6, echo = k.createBuffer(2, n, RATE);
    for (const s of [0, 1]) { const d = echo.getChannelData(s); let alt = 0; for (let i = 0; i < n; i++) { alt += ((Math.random() * 2 - 1) - alt) * 0.25; d[i] = alt * Math.exp(-i / RATE * 4.5); } }
    raum.buffer = echo; hall.gain.value = 0.35; weich.type = 'lowpass'; weich.frequency.value = 2600; weich.connect(k.destination); weich.connect(raum); raum.connect(hall).connect(k.destination);
    NOTEN.forEach(([akkord, ...melodie], i) => {
      const t = i * 4 * SCHLAG, a = AKKORDE[akkord].map(hz);
      for (const f of a.slice(1)) flaeche(k, weich, f, t, 0.016, 4 * SCHLAG);
      ton(k, weich, a[0], t, 0.13, 2.6, 0.03); ton(k, weich, a[0], t + 2 * SCHLAG, 0.07, 1.8, 0.03);
      [1, 2, 3, 2].forEach((j, q) => marimba(k, weich, a[j] * 2, t + (q + 0.5) * SCHLAG, 0.028, 0.8));
      for (const [q, name] of melodie) marimba(k, weich, hz(name), t + q * SCHLAG, 0.12, 1.6);
    });
    k.oncomplete = e => { const b = e.renderedBuffer, l = Math.round(LAENGE * RATE), aus = k.createBuffer(2, l, RATE); for (const s of [0, 1]) { const von = b.getChannelData(s), nach = aus.getChannelData(s); nach.set(von.subarray(0, l)); for (let i = l; i < von.length; i++) nach[i - l] += von[i]; } fertig(aus); };
    k.startRendering();
  }

  // ---------- Schalter
  let an = true, kontext = null, musik, klang; const knopf = document.getElementById('ton');
  try { an = localStorage.getItem(SCHLUESSEL) !== 'aus'; } catch (e) { /* ohne Speicher */ }
  function zeigen() { knopf.setAttribute('aria-pressed', an); knopf.setAttribute('aria-label', an ? 'Ton ausschalten' : 'Ton einschalten'); }
  function starten() { // nur nach einem Fingertipp aufrufen
    if (!an || !Kontext || !Vorab) return;
    try {
      if (!kontext) {
        kontext = new Kontext(); musik = kontext.createGain(); klang = kontext.createGain(); musik.gain.value = 0; klang.gain.value = KLANG; musik.connect(kontext.destination); klang.connect(kontext.destination);
        rechnen(b => { const q = kontext.createBufferSource(); q.buffer = b; q.loop = true; q.connect(musik); q.start(); musik.gain.setValueAtTime(0, kontext.currentTime); musik.gain.linearRampToValueAtTime(MUSIK, kontext.currentTime + 2.5); });
      }
      if (kontext.state !== 'running') kontext.resume();
    } catch (e) { kontext = null; }
  }
  const spielen = tun => { if (an && kontext && kontext.state === 'running') tun(kontext.currentTime + 0.01); };
  knopf.addEventListener('click', () => { an = !an; try { localStorage.setItem(SCHLUESSEL, an ? 'an' : 'aus'); } catch (e) { /* ohne Speicher */ } zeigen(); if (an) starten(); else if (kontext) kontext.suspend(); });
  for (const n of ['pointerup', 'click', 'keydown']) document.addEventListener(n, e => { if (!knopf.contains(e.target)) starten(); }, true);
  document.addEventListener('visibilitychange', () => { if (!kontext) return; if (document.hidden) kontext.suspend(); else if (an) kontext.resume(); });
  zeigen(); if (!Kontext || !Vorab) knopf.hidden = true;

  global.RadlTon = {
    get an() { return an; }, get laeuft() { return !!kontext && kontext.state === 'running'; }, rechnen,
    richtig() { spielen(t => { marimba(kontext, klang, hz('G5'), t, 0.2); marimba(kontext, klang, hz('C6'), t + 0.13, 0.24, 1.4); }); },
    tipp() { spielen(t => marimba(kontext, klang, hz('C5'), t, 0.07, 0.25)); },
    ende() { spielen(t => ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => marimba(kontext, klang, hz(n), t + i * 0.15, 0.2, 1.4))); }
  };
})(window);
