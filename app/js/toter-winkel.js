/* Station 13 Toter Winkel. Hier stehen Texte und Ablauf. Motor ist gefuehrt.js, Rahmen station.js, der Lkw mit Fahrerhaus toter-winkel-szene.js.
   Kern: „Ich sehe den Lkw, also sieht der Fahrer mich“ stimmt nicht. Auch wer Vorrang hat, kann unsichtbar sein. Sicher ist nur Abstand hinter dem Lkw.
   Teil 1 Blick vom Steuer: Die SuS sitzen selbst am Steuer eines parkenden Lkw und suchen den Fuchs (suchen). Dann probieren sie fünf Stellen aus und sehen jedes Mal, was der Fahrer sieht (stellen, FELDER).
          Zum Schluss der Blick des Fuchses: Wer das Gesicht des Fahrers sieht, kann von ihm gut gesehen werden (gesicht). Umgekehrt gilt das nicht streng (Spiegel), und bemerkt hat er einen damit noch nicht. Darum steht hier nirgends „nur dann“.
   Teil 2 Der Lkw biegt ab: Die Hinterräder fahren einen engeren Bogen (raeder). Zwei Fälle mit derselben Frage, sie unterscheiden sich nur im Blinker: Beide Male fährt der Lkw zuerst ein Stück nach links (links, rechts).
          Danach wählen die SuS den Platz an der roten Ampel (platz) und fahren im richtigen Augenblick selbst los (losfahren). Mitten im Abbiegen hält der Lkw für eine Fußgängerin an, das sieht wie eine Lücke aus.
   Eine falsche Antwort endet nie im Unfall: Der Fuchs bleibt, wo er ist.
   Fachlich: StVO § 9 Absatz 3 (Abbiegende lassen Fahrräder geradeaus durch), Absatz 6 (Lkw über 3,5 t biegen innerorts mit Schrittgeschwindigkeit rechts ab, wenn mit Radverkehr zu rechnen ist, darum KURVE = 1,8 m/s), § 5 Absatz 8 (rechts an wartenden Fahrzeugen
   vorbeifahren ist bei genug Platz erlaubt, darum steht hier nie „verboten“). Mit gut eingestellten Spiegeln ist der tote Winkel heute kleiner als früher, übersehen werden kann man trotzdem (DGUV). Abbiegeassistenten haben nur neuere Lkw, darum kommen sie nicht vor */
(function () {
  'use strict';
  const { bei, ortBei } = RadlToterWinkel, { RECHTS: F } = RadlRechts.MASSE, $ = id => document.getElementById(id);

  // ---------- Texte
  const GENAU = 'Genau.', WOHIN = ['Wohin biegt der Lkw ab?', 'Er fährt ein Stück nach links. Achte auf alle Zeichen am Lkw.'];
  const TEXT = {
    suchen: { stopp: 'Du sitzt am Steuer', film: ['Siehst du den Fuchs?', 'Er steht ganz nah am Lkw.'], frage: ['Siehst du den Fuchs?', 'Er steht ganz nah am Lkw. Wische über das Bild und schau dich um.'],
      hilfen: ['Schau durch die Fenster und in den Spiegel. Siehst du dort wirklich den Fuchs?'], gut: [GENAU, 'Der Fuchs steht neben der Tür. Vom Steuer aus kannst du ihn dort nicht sehen.'] },
    stellen: { stopp: 'Fünf Stellen', frage: ['Wo sieht der Fahrer den Fuchs schlecht oder gar nicht?', 'Der Lkw parkt. Tippe auf jede Stelle und vergleiche.'],
      vorn: ['Hier sieht ihn der Fahrer nicht.', 'Dicht vor dem Lkw ist der Fuchs zu tief. Der Fahrer schaut über ihn hinweg.'], tuer: ['Hier sieht ihn der Fahrer nicht.', 'Das Fenster ist hoch. Der Fuchs steht darunter neben der Tür.'],
      rad: ['Hier sieht ihn der Fahrer schlecht.', 'Der Fuchs ist nur klein im Spiegel. Schaut der Fahrer woandershin, übersieht er ihn.'], hinten: ['Hier sieht ihn der Fahrer nicht.', 'Dicht hinter dem Lkw verdeckt der Laderaum den Fuchs.'], weit: ['Hier sieht ihn der Fahrer gut.', 'Der Fuchs ist weit genug vor dem Lkw.'],
      gut: ['Das ist der tote Winkel.', 'Dort sieht dich der Fahrer schlecht oder gar nicht. Bei jedem Lkw ist dieser Bereich etwas anders.'] },
    gesicht: { stopp: 'Blick des Fuchses', frage: ['Wo kann der Fahrer den Fuchs gut sehen?', 'So sieht der Fuchs den Lkw von drei Stellen. Tippe auf das richtige Bild.'],
      hilfen: ['Suche auf den Bildern den Fahrer. Wo siehst du sein Gesicht?'], gut: [GENAU, 'Hier siehst du das Gesicht des Fahrers. Er kann dich auch sehen. Vielleicht schaut er aber gerade woandershin.'] },
    ende1: { frage: ['Teil 1 geschafft', 'Du weißt jetzt, wo der tote Winkel ist.'] },
    raeder: { stopp: 'Zuschauen', film: ['Der Lkw biegt nach rechts ab.', 'Schau genau zu: Welchen Weg fahren die Räder auf der rechten Seite?'], frage: ['Welche Räder fahren näher an der Ecke vorbei?', 'Die Linien zeigen den Weg der Räder.'],
      hilfen: ['Schau dir beide Linien an. Zu welchem Rad gehört die Linie an der Ecke?'], gut: [GENAU, 'Die Hinterräder fahren einen engeren Bogen. Rechts neben dem Lkw ist dann kein Platz mehr.'] },
    links: { stopp: 'Fall 1 von 2', frage: WOHIN, hilfen: ['Schau hinten auf den Lkw. Auf welcher Seite blinkt er?'], gut: [GENAU, 'Der Lkw blinkt links. Der Fuchs bleibt trotzdem hinter ihm.'] },
    rechts: { stopp: 'Fall 2 von 2', frage: WOHIN, hilfen: ['Der Lkw fährt zwar nach links. Auf welcher Seite blinkt er aber?'], gut: [GENAU, 'Auch dieser Lkw fährt zuerst nach links, weil er Platz für die Kurve braucht. Achte deshalb auf den Blinker.'] },
    platz: { stopp: 'An der Ampel', frage: ['Wo soll der Fuchs warten?', 'Der Lkw blinkt rechts. Tippe auf eine Stelle.'],
      neben: ['Schau noch einmal genau hin.', 'Neben der Tür sieht der Fahrer den Fuchs nicht. Beim Abbiegen kommt der Lkw dort sehr nah.'], dicht: ['Schau noch einmal genau hin.', 'Hier sieht der Fahrer den Fuchs nicht. Wenn der Lkw zurückrollt, ist der Fuchs zu nah.'], gut: [GENAU, 'Hier hat der Fuchs genug Abstand. Außerdem sieht er den Blinker und die Räder.'] },
    losfahren: { stopp: 'Du entscheidest', frage: ['Wann kann der Fuchs sicher losfahren?', 'Er möchte geradeaus fahren. Tippe auf „Losfahren“, wenn sein Weg frei ist.'],
      frueh: ['Noch nicht.', 'Der Lkw biegt noch ab. Schau, wo seine Hinterräder sind.'], steht: ['Noch nicht.', 'Der Lkw hält nur für die Fußgängerin an. Gleich fährt er weiter.'], gut: [GENAU, 'Der Lkw ist ganz abgebogen. Der Fuchs schaut noch einmal: Die Ampel ist grün und der Weg ist frei.'] },
    ende2: { frage: ['Geschafft', 'Du hältst Abstand und wartest, bis der Lkw abgebogen ist. Das gilt auch bei Bussen.'] }
  };

  // ---------- Kamera: x zählt ab dem Lkw oder dem Fuchs
  const hoch = () => innerWidth < innerHeight;
  const felderK = () => hoch() ? { ...K.rund(), x: PX + 2.6, z: -1.5, halb: 8.9 } : { ...K.rund(), x: PX + 6.9, z: innerHeight < 520 ? -0.2 : 0.6, halb: 6.6, el: innerHeight < 520 ? 52 : 40 }; // Platz für das Fenster mit dem Blick des Fahrers
  const PX = RadlToterWinkel.BAHNEN.parkt[0].x, AMPEL_X = -16.5;                 // Ursprung des parkenden Lkw, des Lkw an der Haltlinie
  const K = {
    station: { x: -17.6, y: 1.2, z: 2.6, az: -66, el: 21, halb: 4.9, fov: 36, breit: 1.6 },
    sitz: (gier = 0, neig = 12) => ({ innen: 1, gier, neig, fov: 58, quer: hoch() ? 50 : 76 }),
    rund: () => ({ x: PX + (hoch() ? 3 : 4.2), y: 0.6, z: hoch() ? 1.2 : 2.6, az: 34, el: 40, halb: hoch() ? 7.6 : 5.9, fov: 36, breit: hoch() ? 0.92 : 1.75 }),
    zone: () => ({ x: PX + 1.2, y: 0.2, z: 2.7, az: -84, el: 74, halb: 8, fov: 36, breit: 0.9 }), // von oben wie die Merkgrafik auf dem Arbeitsblatt: beide Dreiecke, vorn und hinten auf einen Blick
    tuer: () => ({ x: PX + 4.6, y: 1.4, z: 2.7, az: 58, el: 13, halb: 2.5, fov: 36, breit: 1.1 }),
    ecke: () => ({ x: hoch() ? -3.6 : -3.4, y: 0, z: hoch() ? 4.6 : 4.4, az: hoch() ? -112 : -128, el: 52, halb: hoch() ? 8 : 7, fov: 34, breit: hoch() ? 0.95 : 1.3 }),
    hinter: () => ({ x: hoch() ? 6.6 : 5.4, y: 1.1, z: hoch() ? 1.2 : 1.6, az: -90, el: hoch() ? 13 : 16, halb: hoch() ? 4.4 : 4, fov: 36, breit: hoch() ? 0.9 : 1.4 }), // zählt ab dem Fuchs
    ampel: () => ({ x: -17, y: 0.6, z: hoch() ? 1.6 : 2.2, az: -58, el: 33, halb: hoch() ? 6.6 : 5.6, fov: 36, breit: hoch() ? 1 : 1.75 }),
    warten: () => ({ x: hoch() ? -12.7 : -13.4, y: 0.4, z: hoch() ? 3.2 : 3.4, az: hoch() ? -84 : -70, el: 40, halb: hoch() ? 11.4 : 8.9, fov: 36, breit: hoch() ? 0.82 : 1.45 })
  };
  const s = new RadlToterWinkel($('buehne')), U = RadlGefuehrt({ szene: s, kamera: K.station, texte: TEXT }), { lauf, bewege, flug, sagen, weich, misch, klemm, strecke, antworten, auflage } = U, RUHE = RadlStationsSzene.RUHE;
  const buehne = $('buehne'), ANFANG = buehne.getAttribute('aria-label'), beschreiben = text => buehne.setAttribute('aria-label', text), ab = (k, x) => ({ ...k, x: k.x + x }); let dran = 0;
  let kam = null, fliegt = 0; const sicht = k => { kam = k; U.sicht = { k: k(), ...RadlStation.rand() }; };  // kam: Kamera als Funktion, damit sie nach dem Drehen des iPads neu rechnet
  const raus = k => { U.blass(k); k.onclick = null; k.setAttribute('aria-disabled', true); };          // falsche Antwort, auch für die Tastatur zu
  const nachruecken = k => { kam = k; const ich = ++fliegt; return flug(k, 0.4).then(() => { if (ich === fliegt) fliegt = 0; }); }; // Mit den Antworten wird die Leiste höher, das Bild rückt nach
  function blende(tun, sek = 0.6) { U.zeichnen(); const c = document.createElement('canvas'), d = s.r.domElement; c.width = d.width; c.height = d.height; c.className = 'blende'; c.getContext('2d').drawImage(d, 0, 0); buehne.append(c); tun(); U.zeichnen(); return lauf(sek, t => { c.style.opacity = 1 - weich(t); }).then(() => c.remove()); }
  const waehlen = (liste, richtig, T, k, malen = U.knoepfe) => new Promise(gut => { malen(liste, (wie, b) => { if (wie !== richtig) { raus(b); U.hinweis(T.hilfen[0]); return; } U.richtig(b); sagen(T.gut, true); gut(); }); nachruecken(k); });

  // ---------- Lkw fahren: von m1 bis m2 auf einer Bahn. Der Blinker geht dabei an und aus, steht das Bild, leuchtet er
  const takt = sek => Math.floor(sek * 2.6) % 2 === 0;
  const faehrt = (bahn, m1, m2, sek, { blinkt = null, an = 0.2, aus = 0.2, tun = () => {} } = {}) => lauf(sek, t => { const m = misch(m1, m2, klemm(strecke(t, an, aus))); s.lkw(bahn, m, { blinkt, an: t === 1 || takt(t * sek), bremst: aus > 0.15 && t > 1 - aus && t < 1 }); tun(t, m); });
  // Durch die Rechtskurve fährt der Lkw mit Schrittgeschwindigkeit, davor und danach schneller. fahrplan rechnet aus, wo er wann ist
  const KURVE = 1.8, GERADE = 3.6, ZUG = 1.2, STUECK = 0.05;                                              // m/s und m/s²
  function fahrplan(bahn, m1, m2, haelt) {
    const n = Math.round((m2 - m1) / STUECK), v = Array.from({ length: n + 1 }, (_, i) => bahn !== 'links' && Math.abs(bei(bahn, m1 + i * STUECK).lenk) > 0.5 ? KURVE : GERADE), wann = [0]; v[0] = 0; if (haelt) v[n] = 0;
    for (let i = 1; i <= n; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * ZUG * STUECK)); for (let i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * ZUG * STUECK)); for (let i = 1; i <= n; i++) wann.push(wann[i - 1] + 2 * STUECK / (v[i] + v[i - 1]));
    const sek = wann[n]; return { sek, ort(t) { if (t >= 1) return m2; const z = t * sek; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (wann[m] <= z) a = m; else b = m; } return m1 + (a + (z - wann[a]) / (wann[b] - wann[a])) * STUECK; } };
  }
  const rollt = (bahn, m1, m2, { blinkt = null, haelt = false, tun = () => {} } = {}) => { const p = fahrplan(bahn, m1, m2, haelt); return lauf(p.sek, t => { const m = p.ort(t); s.lkw(bahn, m, { blinkt, an: t === 1 || takt(t * p.sek), bremst: haelt && t < 1 && m2 - m < 1.4 }); tun(t, m); }); };
  const RECHTS = { blinkt: 'rechts' }, HINTER = AMPEL_X - 6.9;                                             // hier wartet der Fuchs: gut 4 m Platz bis zum Lkw
  const parkt = () => { s.ort('einmuendung'); s.lkw('parkt'); }, kreuzung = ph => { s.ort('kreuzung'); s.phase(ph); };
  const ROT = 5, GRUEN = 0, GELBROT = 9;

  // ---------- Teil 1: am Steuer. Man kann sich umsehen, das Bild folgt dem Finger
  const TUER = { x: PX + 4.72, z: 3.56, y: 0.1, fuss: 1, dreh: 0 };
  let schaut = null; // { gier, neig }, solange man sich umsehen darf
  const drehen = (gier, neig) => { schaut = { gier: Math.max(-40, Math.min(88, gier)), neig: Math.max(-4, Math.min(30, neig)) }; const { gier: g, neig: n } = schaut; sicht(() => K.sitz(g, n)); }; // feste Werte: Die Ansicht gilt auch noch, wenn das Umsehen vorbei ist
  let griff = null; buehne.addEventListener('pointerdown', e => { if (schaut && !U.anzahl) griff = { x: e.clientX, y: e.clientY, ...schaut }; }); addEventListener('pointerup', () => { griff = null; }); addEventListener('pointercancel', () => { griff = null; });
  addEventListener('pointermove', e => { if (!griff || !schaut) return; const g = 80 / Math.max(500, innerWidth); drehen(griff.gier - (e.clientX - griff.x) * g, griff.neig - (e.clientY - griff.y) * g); U.zeichnen(); });
  addEventListener('keydown', e => { const w = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key]; if (!w || !schaut || !document.body.classList.contains('schaut')) return; e.preventDefault(); drehen(schaut.gier + w[0], schaut.neig + w[1]); U.zeichnen(); }); // mit der Tastatur
  const frei = an => { document.body.classList.toggle('schaut', an); if (!an) schaut = griff = null; };
  const umsehen = wege => wege.reduce((p, [gier, neig, sek]) => p.then(() => { const a = { ...schaut }; return lauf(sek, t => drehen(misch(a.gier, gier, weich(t)), misch(a.neig, neig, weich(t)))); }), Promise.resolve());

  async function film1() { // von außen auf das Fahrerhaus zu. Der Fuchs fehlt, sonst wäre die Suche verraten
    beschreiben('Ein blauer Lkw parkt am Straßenrand. Am Steuer sitzt der Fahrer'); await blende(() => { s.wegraeumen(); parkt(); s.fuchs.visible = false; s.schatten(); sicht(() => ({ ...K.rund(), az: 62, el: 20 })); });
    await flug(() => ({ x: PX + 5, y: 2.6, z: 1.5, az: 74, el: 6, halb: 1.5, fov: 36, breit: 1.1 }), 3);
  }
  async function suchen(name) {
    const T = TEXT[name]; beschreiben('Blick aus dem Fahrerhaus eines Lkw. Zu sehen sind Lenkrad, Straße, das rechte Fenster und der rechte Spiegel. Der Fuchs ist nirgends zu sehen');
    await blende(() => { U.beginn(name, TUER); sagen(T.film); parkt(); s.fuchs.visible = true; drehen(-8, 12); }); await umsehen([[0, 16, 0.8], [70, 14, 2.6], [70, 14, 0.7], [52, 12, 0.8]]); if (U.ruhig) drehen(62, 13);
    sagen(T.frage); await new Promise(gut => { U.knoepfe([['Ja', 'ja'], ['Nein', 'nein']], (wie, k) => { if (wie !== 'nein') { raus(k); U.hinweis(T.hilfen[0]); return; } U.richtig(k); sagen(T.gut, true); gut(); }); U.messen(); frei(true); drehen(schaut?.gier ?? 52, 12); U.zeichnen(); });
    frei(false); await lauf(0.8); beschreiben('Der Fuchs steht mit seinem Fahrrad neben der Tür des Lkw'); await blende(() => sicht(K.tuer), 0.9); await lauf(0.8); await flug(kam = K.rund, 2.4); await U.geschafft(name);
  }

  // ---------- Fünf Stellen rund um den Lkw. blick: dorthin schaut der Fahrer, zu: Er sieht den Fuchs schlecht oder gar nicht
  const FELDER = [
    { n: 'vorn', name: 'dicht vor dem Lkw', x: PX + 6, z: 1.7, dreh: 90, y: 0, blick: { gier: 6, neig: 17, fov: 58 }, zu: true },
    { n: 'tuer', name: 'neben der Tür', ...TUER, blick: { gier: 72, neig: 17, fov: 58 }, zu: true },
    { n: 'rad', name: 'neben dem Hinterrad', x: PX - 0.2, z: 3.62, dreh: 0, y: 0.1, blick: { gier: 66, neig: 6, fov: 25 }, zu: true, spiegel: true },
    { n: 'hinten', name: 'dicht hinter dem Lkw', x: PX - 3.5, z: 1.7, dreh: 0, y: 0, blick: { gier: 66, neig: 6, fov: 25 }, zu: true, spiegel: true },
    { n: 'weit', name: 'weiter vorn', x: PX + 11.5, z: 1.6, dreh: 90, y: 0, blick: { gier: 6, neig: 9, fov: 46 }, zu: false }
  ];
  const AUGE = '<path d="M2.5 12Q7 5.5 12 5.5T21.5 12Q17 18.500 12 18.500T2.5 12Z"/><circle cx="12" cy="12" r="3"/>', augenbild = zu => `<svg viewBox="0 0 24 24" aria-hidden="true">${AUGE}${zu ? '<path d="M4 20L20 4"/>' : ''}</svg>`;
  // Drei Zeichen: offenes Auge = gut zu sehen, kleines Auge im Spiegel = schlecht zu sehen, durchgestrichenes Auge = nicht zu sehen
  const imSpiegel = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="3.5"/><path d="M7.8 12Q10 9 12 9T16.2 12Q14 15 12 15T7.8 12Z"/></svg>`, zeichen = f => f.n === 'rad' ? ['schlecht', imSpiegel] : f.zu ? ['zu', augenbild(true)] : ['da', augenbild(false)];
  const haltungBei = f => ({ x: f.x, z: f.z, dreh: f.dreh, y: f.y, fuss: 1 });
  async function stellen(name) {
    const T = TEXT[name]; beschreiben('Ein Lkw parkt am Straßenrand. Rund um den Lkw sind fünf Stellen markiert'); const auf = () => { U.beginn(name, TUER); parkt(); };
    if (Math.abs(U.sicht.k.x - K.rund().x) > 0.5 || U.sicht.k.innen) await blende(() => { auf(); sicht(felderK); }); else auf(); s.fuchs.visible = false; s.schatten(); U.messen(); await nachruecken(felderK); const probiert = new Set();
    await new Promise(gut => {
      const legen = () => {
        const r = auflage.querySelector('.fenster'), i = r.firstChild; if (!r.hidden) { const q = i.getBoundingClientRect(), rand = i.clientLeft; s.fenster = { x: Math.round(q.x + rand) - 1, y: Math.round(q.y + rand) - 1, b: Math.round(i.clientWidth) + 2, h: Math.round(i.clientHeight) + 2 }; }
        for (const f of FELDER) { const p = s.aufSchirm(f.x, 0.15, f.z), hier = s.fuchs.visible && s.haltung.x === f.x; U.stelle(auflage.querySelector(`[data-ort=${f.n}]`), { x: p.x, y: p.y + (hier ? 6 : 0) }); }
      };
      U.aufsBild('<figure class="fenster fahrer" hidden><i></i><figcaption>Das sieht der Fahrer.</figcaption></figure>' + FELDER.map(f => `<button class="ort" data-ort="${f.n}" aria-label="${f.name}">${augenbild(false)}</button>`).join(''), legen);
      for (const k of auflage.querySelectorAll('.ort')) k.onclick = () => {
        const f = FELDER.find(f => f.n === k.dataset.ort); probiert.add(f.n); for (const b of auflage.querySelectorAll('.ort')) b.classList.toggle('hier', b === k); const [art, bild] = zeichen(f); k.classList.add(art); k.innerHTML = bild; RadlTon.tipp();
        s.fuchs.visible = true; s.stelle(haltungBei(f)); s.fahrerfenster = f.blick; const rahmen = auflage.querySelector('.fenster'); rahmen.hidden = false; rahmen.lastChild.textContent = f.spiegel ? 'Der Spiegel, vergrößert' : 'Das sieht der Fahrer.'; legen(); U.zeichnen(); sagen(T[f.n]); if (probiert.size === FELDER.length) gut();
      };
    });
    await U.weiter(); s.fenster = s.fahrerfenster = null; U.aufsBild(''); s.fuchs.visible = false; s.schatten(); sagen(T.gut, true); RadlTon.richtig(); beschreiben('Der Lkw von oben. Der tote Winkel ist orange markiert: rechts und links ein Dreieck, dazu eine Fläche vor und eine hinter dem Lkw'); flug(kam = K.zone, 2.2); await lauf(2.2, t => s.zone(weich(klemm(t * 2 - 1)))); if (U.ruhig) s.zone(1); await U.geschafft(name);
  }

  // ---------- Der Blick des Fuchses auf den Lkw
  async function gesicht(name) {
    const T = TEXT[name]; beschreiben('Der Lkw von oben mit dem toten Winkel als orange Dreiecke rechts und links und Flächen vorn und hinten. Darunter stehen drei Bilder zur Auswahl'); const auf = () => { U.beginn(name, { x: PX - 40 }); parkt(); s.zone(1); s.fuchs.visible = false; };
    if (Math.abs(U.sicht.k.el - K.zone().el) > 1 || U.sicht.k.innen) await blende(() => { auf(); sicht(K.zone); }); else auf();
    await waehlen([['Neben der Tür', 'tuer', BILDER.tuer], ['Weiter vorn', 'weit', BILDER.weit], ['Hinter dem Lkw', 'hinten', BILDER.hinten]], 'weit', T, K.zone, U.bilder);
    s.fuchs.visible = true; s.stelle(haltungBei(FELDER[4])); await flug(kam = () => ({ x: PX + 7.6, y: 1.2, z: 1.6, az: 122, el: 20, halb: 3.7, fov: 36, breit: hoch() ? 1.1 : 1.7 }), 1.6); await U.geschafft(name);
  }

  // ---------- Teil 2: Zuschauen, welchen Weg die Räder nehmen. Die Linien entstehen aus der gerechneten Bahn
  const HB = 1.08, spurVon = (bahn, m1, m2, vor) => { const p = []; for (let m = m1; m < m2; m += 0.2) p.push(ortBei(bahn, m, vor, HB)); p.push(ortBei(bahn, m2, vor, HB)); return p; };
  const LINIE = { vorn: '#ffffff', hinten: '#ffd21a' }, AB = 5.5, MITTEN = 17.2; let linien = [];
  function linienBis(m) { for (const l of linien) { s.szene.remove(l); s.zusatz.splice(s.zusatz.indexOf(l), 1); l.geometry.dispose(); } linien = m > AB + 0.4 ? [s.spur(spurVon('rechts', AB, m, 4.2), 0.17, LINIE.vorn, 1, 0.075), s.spur(spurVon('rechts', AB, m, 0), 0.17, LINIE.hinten, 1, 0.08)] : []; }
  async function film2() {
    beschreiben('Ein Lkw und dahinter der Fuchs mit dem Fahrrad kommen an eine rote Ampel'); await blende(() => { s.wegraeumen(); kreuzung(ROT); s.lkw('rechts', -13, RECHTS); s.stelle({ ...RUHE, x: HINTER - 13, z: F, fuss: 0 }); sicht(() => ab(K.hinter(), HINTER - 13)); });
    await Promise.all([faehrt('rechts', -13, 0, 4, { ...RECHTS, an: 0.01, aus: 0.7 }), lauf(4.4, t => { const x = HINTER - 13 * (1 - klemm(strecke(t, 0.01, 0.7))); s.stelle({ x, weg: x, fuss: weich((t - 0.85) * 7) }); sicht(() => ab(K.hinter(), x)); })]);
  }
  async function raeder(name) {
    const T = TEXT[name]; beschreiben('Ein Lkw biegt an der Ampel nach rechts ab. Eine weiße Linie zeigt den Weg des rechten Vorderrads, eine gelbe Linie den Weg des rechten Hinterrads. Die gelbe Linie liegt näher an der Ecke');
    await blende(() => { linien = []; U.beginn(name, { x: HINTER, z: F }); kreuzung(GRUEN); sagen(T.film); s.lkw('rechts', 0, RECHTS); sicht(K.ecke); }); await lauf(1);
    const zeig = (m1, m2, haelt) => rollt('rechts', m1, m2, { ...RECHTS, haelt, tun: (t, m) => linienBis(m) }); await zeig(0, MITTEN, true); await lauf(0.4); sagen(T.frage);
    await waehlen([['Die Vorderräder', 'vorn'], ['Die Hinterräder', 'hinten']], 'hinten', T, K.ecke);
    U.aufsBild('<b class="radname vorn">Vorderrad</b><b class="radname hinten">Hinterrad</b>', () => [[4.2, 12.3], [0, 15.4]].forEach(([vor, m], i) => { const [x, z] = ortBei('rechts', m, vor, HB), p = s.aufSchirm(x, 0.1, z), e = auflage.children[i], b = e.offsetWidth / 2 + 14; U.stelle(e, { x: p.x + (i ? b : -b), y: p.y }); })); await lauf(2.2); U.aufsBild('');
    await zeig(MITTEN, 30); await U.geschafft(name);
  }

  // ---------- Zwei Fälle: gleiche Bewegung nach links, nur der Blinker ist anders
  async function fall(name) {
    const T = TEXT[name], bahn = name === 'links' ? 'links' : 'ausholen', o = { blinkt: name }, M1 = 3.3; beschreiben(`Der Fuchs sieht den Lkw von hinten. Der Lkw fährt ein Stück nach links. Hinten blinkt er ${name}`);
    await blende(() => { linien = []; U.beginn(name, { x: HINTER, z: F, blick: 0 }); kreuzung(GRUEN); s.lkw(bahn, 0, o); sicht(() => ab(K.hinter(), HINTER)); }); await lauf(0.5);
    await faehrt(bahn, 0, M1, 3.4, { ...o, an: 0.4, aus: 0.4, tun: t => sicht(() => ({ ...ab(K.hinter(), HINTER + 1.2 * weich(t)) })) }); s.lkw(bahn, M1, o);
    await waehlen([['Nach links', 'links'], ['Nach rechts', 'rechts']], name, T, () => ab(K.hinter(), HINTER + 1.2)); const k0 = K.warten;
    flug(kam = k0, 2.6); await rollt(bahn, M1, name === 'links' ? 36 : 33, o); s.lkw(); await U.geschafft(name);
  }

  // ---------- Der richtige Platz an der roten Ampel
  const PLAETZE = [['neben', AMPEL_X + 4.2, 2.86, 'rechts neben der Tür'], ['dicht', AMPEL_X - 3.1, F, 'dicht hinter dem Lkw'], ['gut', HINTER, F, 'mit Abstand hinter dem Lkw']];
  async function platz(name) {
    const T = TEXT[name], von = HINTER - 6; beschreiben('Der Lkw wartet an der roten Ampel und blinkt rechts. Drei Stellen sind markiert: rechts neben der Tür, dicht hinter dem Lkw und mit Abstand hinter dem Lkw');
    await blende(() => { U.beginn(name, { x: von, z: F, fuss: 0 }); kreuzung(ROT); s.lkw('rechts', 0, RECHTS); for (const [, x, z] of PLAETZE) s.platte(x, z, 2.1, 0.86); sicht(K.ampel); }); U.messen(); nachruecken(K.ampel); await lauf(0.45);
    await new Promise(gut => {
      U.aufsBild(PLAETZE.map(([w,,, n], i) => `<button class="abc" data-wert="${w}" aria-label="${'ABC'[i]}, ${n}">${'ABC'[i]}</button>`).join(''), () => PLAETZE.forEach(([, x, z], i) => U.stelle(auflage.children[i], s.aufSchirm(x, 0.05, z))));
      for (const k of auflage.children) k.onclick = () => { const w = k.dataset.wert; if (w !== 'gut') { raus(k); sagen(T[w]); return; } sagen(T.gut, true); RadlTon.richtig(); gut(); };
    });
    const [, x, z] = PLAETZE[2]; s.leer(); s.platte(x, z, 2.1, 0.86, 'richtig'); const p = s.aufSchirm(x, 0.05, z); U.aufsBild(''); U.haken(p.x, p.y); await lauf(0.7); U.aufsBild('');
    await lauf(2.4, t => { const q = misch(von, HINTER, klemm(strecke(t, 0.3, 0.5))); s.stelle({ x: q, weg: q, fuss: weich((t - 0.85) * 7) }); }); s.leer(); await U.geschafft(name);
  }

  // ---------- Selbst entscheiden, wann der Weg frei ist. Mitten im Bogen hält der Lkw für eine Fußgängerin an
  const STOPPT = 12.6, FREI = 18.5, HALT = 3.4, FRAU = s.wege('kreuzung').mit;                             // FREI: Der Lkw steht wieder gerade, sein Heck ist gut 2 m neben dem Weg des Fuchses. HALT: Sekunden
  const SAGT = { los: 'Die Ampel ist jetzt grün. Der Lkw fährt los und biegt nach rechts ab', haelt: 'Der Lkw hält in der Kurve an. Vor ihm geht eine Fußgängerin über die Straße', weiter: 'Der Lkw fährt weiter durch die Kurve', frei: 'Der Lkw ist ganz abgebogen. Die Ampel ist grün' }, sagt = w => { beschreiben(SAGT[w]); U.ansagen(SAGT[w]); }; // was nur auf dem Bild zu sehen ist
  async function losfahren(name) {
    const T = TEXT[name]; beschreiben('Der Lkw und dahinter der Fuchs warten an der roten Ampel. Der Lkw blinkt rechts, der Fuchs möchte geradeaus fahren. Eine Fußgängerin geht neben der Straße zur Kreuzung');
    const bisHalt = fahrplan('rechts', 0, STOPPT, true).sek - 1.1, frauAb = zeit => frau(Math.min(FRAU.lang, GEHT + (zeit - bisHalt) * 1.45)); // Sie betritt die Straße kurz bevor der Lkw steht
    const frau = m => s.geht('frau', FRAU, m, m > 0 && m < FRAU.lang ? 1 : 0), GEHT = 44.2;                  // hier kommt sie an den Rand der neuen Straße
    await blende(() => { linien = []; U.beginn(name, { x: HINTER, z: F }); kreuzung(ROT); s.lkw('rechts', 0, RECHTS); frauAb(0); sicht(K.warten); }); await lauf(0.8); s.phase(GELBROT); await lauf(0.6); s.phase(GRUEN);
    let m = 0, los = null, wann = 0; const frei = () => m >= FREI; if (U.ruhig) return ruhigLos(name, T, frau, GEHT);
    const knopf = new Promise(gut => { U.knoepfe([['Losfahren', 'los']], (w, k) => { if (los) return; if (!frei()) { wann = 2.2; sagen(m > STOPPT - 0.6 && m < STOPPT + 0.3 ? T.steht : T.frueh); return; } los = true; U.richtig(k); sagen(T.gut, true); gut(); }); antworten.firstChild.classList.add('los'); nachruecken(K.warten); });
    let zeit = 0, war = false; const tick = dt => { zeit += dt; frauAb(zeit); if (los) return; if (frei() && !war) { war = true; sagt('frei'); if (wann > 0) wann = 0.001; } if (wann > 0) { wann -= dt; if (wann <= 0) sagen(T.frage); } }; // Ist der Weg frei, bleibt „Noch nicht“ keinen Augenblick länger stehen
    const uhr = sek => { let alt = 0; return t => { tick((t - alt) * sek); alt = t; }; }, faehrt2 = (a, b, haelt) => { const zaehlt = uhr(fahrplan('rechts', a, b, haelt).sek); return rollt('rechts', a, b, { ...RECHTS, haelt, tun: (t, w) => { m = w; zaehlt(t); } }); };
    (async () => { const ich = dran, weg = () => ich !== dran; sagt('los'); await faehrt2(0, STOPPT, true); if (weg()) return; if (!los) sagt('haelt'); const steht = uhr(HALT); await lauf(HALT, t => { steht(t); s.lkw('rechts', STOPPT, { ...RECHTS, an: takt(t * HALT), bremst: true }); }); if (weg()) return; if (!los) sagt('weiter'); await faehrt2(STOPPT, 34); if (weg()) return; if (!los) s.lkw(); m = 99; })();
    await knopf; await hinueber(); await U.geschafft(name);
  }
  async function hinueber() { await bewege(0.3, { blick: 25 }); await lauf(0.2); await bewege(0.3, { blick: 0 }); await lauf(6, t => { const x = HINTER + 34 * strecke(t, 0.45, 0.05); s.stelle({ x, weg: x, fuss: 1 - weich(t * 8) }); }); }
  async function ruhigLos(name, T, frau, GEHT) { // „Bewegung reduzieren“: zwei ruhige Bilder statt der Fahrt
    for (const [i, m] of [STOPPT, 30].entries()) { s.lkw('rechts', m, RECHTS); frau(GEHT + (i ? 12 : 3)); sagen(T.frage); sagt(i ? 'frei' : 'haelt'); await new Promise(gut => { U.knoepfe([['Losfahren', 'los'], ['Noch warten', 'warten']], (w, k) => { if ((w === 'los') !== !!i) { raus(k); sagen(i ? ['Der Weg ist frei.', 'Der Lkw ist ganz abgebogen.'] : T.steht); return; } if (i) { U.richtig(k); sagen(T.gut, true); } gut(); }); U.messen(); sicht(K.warten); U.zeichnen(); }); }
    await hinueber(); await U.geschafft(name);
  }

  // ---------- Schluss
  async function fahrt1() { beschreiben('Der Lkw von oben. Der tote Winkel ist orange: rechts und links ein Dreieck, dazu eine Fläche vor und eine hinter dem Lkw'); parkt(); s.zone(1); s.fuchs.visible = false; sicht(K.zone); await lauf(9, t => sicht(() => ({ ...K.zone(), az: -70 - 28 * weich(t), el: 66 + 10 * weich(t) }))); }
  async function fahrt2() { // ruhiges Schlussbild: der richtige Platz an der Ampel
    beschreiben('Der Lkw blinkt rechts. Der Fuchs wartet mit Abstand hinter ihm'); kreuzung(ROT); s.stelle({ x: HINTER, z: F, fuss: 1 }); s.lkw('rechts', 0, RECHTS); sicht(K.ampel); await lauf(10, t => { s.lkw('rechts', 0, { ...RECHTS, an: t === 1 || takt(t * 10) }); sicht(() => { const k = K.ampel(); return { ...k, az: k.az + 14 * weich(t), el: k.el - 6 * weich(t) }; }); });
  }
  function standbild() { putzen(); s.wegraeumen(); kreuzung(ROT); s.stelle({ ...RUHE, x: HINTER + 0.6, z: F }); s.lkw('rechts', 0, RECHTS); beschreiben(ANFANG); for (const i of [0, 1]) $('teil' + (i + 1)).classList.toggle('fertig', U.fertig(i)); }

  // ---------- Bilder für die Auswahl: der Lkw aus den Augen des Fuchses, einmal gemalt
  const blickBild = k => { const c = s.karte(() => { parkt(); s.fuchs.visible = false; }, k); s.wegraeumen(); return c; };
  const BILDER = {
    tuer: blickBild({ x: PX + 4.3, y: 2.3, z: 3.05, az: -6, el: -40, halb: 0.85, fov: 62, breit: 1 }), weit: blickBild({ x: PX + 5.5, y: 2.3, z: 1.75, az: 88, el: -4, halb: 1.5, fov: 34, breit: 1 }), hinten: blickBild({ x: PX - 1.9, y: 2, z: 1.9, az: -90, el: -4, halb: 1.75, fov: 62, breit: 1 })
  };

  function putzen() { kam = null; fliegt = 0; linien = []; frei(false); s.fuchs.visible = true; for (const e of document.querySelectorAll('.blende')) e.remove(); }
  const sauber = tun => async n => { putzen(); dran++; beschreiben(ANFANG); await tun(n); }, alle = o => Object.fromEntries(Object.entries(o).map(([n, tun]) => [n, sauber(tun)]));
  if (window.radlFilm) window.radlToterWinkel = { schritt: U.schritt, zeichnen: U.zeichnen, U, s, K, TEXT, FELDER, PLAETZE, FREI, STOPPT, get sicht() { return U.sicht; }, get anzahl() { return U.anzahl; } }; // für die Prüfung
  U.starten({ standbild, teile: [
    { knopf: 'teil1', vorspann: film1, schritte: alle({ suchen, stellen, gesicht, ende1: n => U.ende(n, fahrt1, [['Weiter zu Teil 2', () => $('teil2').click()]]) }) },
    { knopf: 'teil2', vorspann: film2, schritte: alle({ raeder, links: fall, rechts: fall, platz, losfahren, ende2: n => U.ende(n, fahrt2) }) }
  ] });
  addEventListener('resize', () => { if (kam && !fliegt) { U.sicht = { k: kam(), ...RadlStation.rand() }; U.zeichnen(); } }); // auch mitten in einer Bewegung
})();
