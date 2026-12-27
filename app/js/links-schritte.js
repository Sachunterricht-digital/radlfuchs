/* Station 8 Links abbiegen: die acht Schritte als ruhige Bilder, vor Teil 1 zum Einprägen. Wortlaut und Bilder sind dieselben wie auf dem Arbeitsblatt, Änderungen immer an beiden Stellen.
   Die Reihe ist das vollständige Modell. In einer Lage kann ein Schritt wegfallen, etwa ohne Gegenverkehr, hier stehen trotzdem alle.
   RadlLinksSchritte.TEXTE              die acht Sätze
   RadlLinksSchritte.auf(s, auge, tun)  zeigt die Bilder, gemalt mit der Szene s beim ersten Mal. auge: Zeichen für den Blick nach hinten (Schritt 1 und 6). tun() läuft, wenn sich etwas auf- oder zudeckt
   RadlLinksSchritte.decken(zu)         Sätze verdecken oder zeigen. Ein Tipp auf ein Bild deckt den Satz auf, noch ein Tipp deckt ihn wieder zu
   RadlLinksSchritte.offen()            wahr, wenn alle Sätze zu lesen sind
   RadlLinksSchritte.weg() */
(function (global) {
  'use strict';
  const { RECHTS, MITTE, WARTET, SPUR } = RadlLinks.MASSE, X = WARTET.einmuendung, ort = document.getElementById('schritte'), liste = ort.firstElementChild;
  const TEXTE = ['Schau nach hinten.', 'Gib ein Handzeichen nach links.', 'Ordne dich links in deiner Spur ein.', 'Beachte die Vorfahrt.', 'Lass den Gegenverkehr durch.', 'Schau noch einmal nach hinten.', 'Biege in einem großen Bogen ab.', 'Achte auf Fußgänger. Sie gehen zuerst.'];
  const HINTEN = { y: 0.6, az: -84, el: 21, fov: 34, breit: 1 }, AM_RAND = [4.4, -5.6, 180], WEG = RadlLinks.bogenAb('einmuendung');
  const BILDER = [ // Fuchs, Kamera, x des blauen Autos, Fußgänger
    [{ x: -15, z: RECHTS, blick: -125 }, { x: -13.4, z: 1.2, halb: 2.35 }],
    [{ x: -13, z: RECHTS, links: 1 }, { x: -11.4, z: 1.2, halb: 2.35 }],
    [{ x: -7.5, z: MITTE, links: 1 }, { x: -5.6, z: -0.3, halb: 2.9 }],
    [{ x: -5.2, z: MITTE }, { x: -2.6, z: -1.2, halb: 3 }, 11, AM_RAND],
    [{ x: X, z: MITTE, fuss: 1 }, { x: -1.5, z: -1.35, halb: 2.95 }, 0.8, AM_RAND],
    [{ x: X, z: MITTE, fuss: 1, blick: -125 }, { x: -1.5, z: -1.35, halb: 2.95 }, null, AM_RAND],
    [WEG.bei(5.6), { az: -58, el: 32, x: 2, z: -3, halb: 3 }, null, AM_RAND],
    [{ x: 2.2, z: -4.4, dreh: 90, fuss: 1 }, { az: -32, el: 32, x: 1.5, z: -5.1, halb: 2.7 }, null, [0.9, -6.9, 180, 0.31, 1]]
  ];
  const malen = (s, [fuchs, kamera, auto, mensch], i) => { s.wegraeumen(); return s.karte(() => { s.stelle({ ...RadlStationsSzene.RUHE, fuss: 0, ...fuchs }); if (auto != null) s.vorn(auto, -SPUR, 180); if (mensch) s.mensch(...mensch); if (i === 6) s.pfeilWeg(WEG, 0.2); }, { ...HINTEN, ...kamera }, 280, 210); };
  let melden = () => {}; const karten = () => [...liste.querySelectorAll('.schritt')], offen = () => !karten().some(k => k.classList.contains('zu'));
  function decke(k, zu) { k.classList.toggle('zu', zu); k.setAttribute('aria-label', zu ? `Schritt ${k.dataset.nr} aufdecken` : k.dataset.nr + '. ' + k.lastChild.textContent); }
  function decken(zu) { ort.classList.toggle('ueben', zu); for (const k of karten()) { decke(k, zu); k.disabled = !zu; } }
  function auf(s, auge, tun) {
    melden = tun;
    if (!liste.children.length) liste.append(...BILDER.map((b, i) => {
      const li = document.createElement('li'), k = document.createElement('button'), nr = document.createElement('b'), satz = document.createElement('span'); li.className = 'halter'; k.className = 'bildkarte schritt'; k.dataset.nr = nr.textContent = i + 1; satz.textContent = TEXTE[i];
      k.append(nr, malen(s, b, i), satz); if (i === 0 || i === 5) nr.insertAdjacentHTML('afterend', auge); k.onclick = () => { RadlTon.tipp(); decke(k, !k.classList.contains('zu')); melden(); }; li.append(k); return li;
    }));
    decken(false); ort.style.opacity = ''; ort.hidden = false;
  }
  global.RadlLinksSchritte = { TEXTE, auf, decken, offen, ort, weg() { ort.hidden = true; } };
})(window);
