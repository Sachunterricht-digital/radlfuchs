/* Motor der geführten Übungen an den Stationen: Bewegungen, Kamera, Fragen in der Leiste, Zeichen auf dem Bild, Fenster nach hinten, Ordnen, Ende.
   Rahmen: station.js. Szene: stations-szene.js. Muster für eine Station: losfahren.js und losfahren.html
   const U = RadlGefuehrt({ szene, kamera, texte })
     kamera   Ansicht der Station: x, y, z Ziel, az Richtung (-90 = genau hinter dem Fuchs), el Höhe in Grad, halb = halbe Bildhöhe in Metern, breit = kleinstes Verhältnis Breite zu halb
     texte    je Schritt { stopp, frage: [Titel, Text], ... }. Alle Paare darin bestimmen die Höhe der Leiste. hilfen: Liste weiterer Hinweise
   U.lauf(sek, t => ...)       Bewegung von 0 bis 1. Gibt die Funktion true zurück, ist die Bewegung sofort zu Ende. U.bewege(sek, { blick: -122 }) bewegt den Fuchs, U.flug(kamera, sek, ueber) die Kamera, ueber: Ansicht, in deren Richtung sie einen Bogen macht. kamera als Funktion, wenn die Ansicht hochkant anders ist: Sie passt sich dann beim Drehen des iPads an
   U.beginn(name, haltung)     räumt auf, stellt den Fuchs hin und zeigt die Frage
   U.sagen(paar, richtig)      neuer Text in der Leiste. U.hinweis(text): falsche Antwort, nie „Falsch!“
   U.knoepfe(liste, tun)       Antworten [[Name, Wert]], U.bilder(liste, tun) Antworten mit Bild [[Name, Wert, Bild]], U.richtig(knopf)
   U.nummer(knopf)             grüner Kreis mit der nächsten Zahl: das wievielte Bild war das? Für Aufgaben, in denen die SuS Bilder der Reihe nach antippen. Ein Bild kann mehrere Zahlen bekommen
   U.aufsBild(html, stellen)   Knöpfe und Zeichen auf dem Bild, stellen() rückt sie an ihren Platz, auch nach dem Drehen des iPads
   U.beiTipp(fn)               fn(x, y) bei jedem Tipp auf das Bild
   U.strich(x, y, liste)       welchen Strich am Boden trifft der Tipp? liste [[Name, x1, x2, z]], daneben zählt nicht
   U.ansagen(text)             sagt dem Bildschirmleser etwas, das nur auf dem Bild zu sehen ist
   U.vonHinten(auto)           sagt dem Bildschirmleser (VoiceOver), was im Fenster zu sehen ist, sonst können blinde SuS die Frage nicht beantworten. Auf dem Bild steht davon nichts
   U.fensterAuf(text), fensterZu()   Fenster nach hinten, ohne text: „Das sieht der Fuchs hinter sich.“
   U.ordnen(name, karten)      Schlussaufgabe, U.ende(name, fahrt) letzter Schritt mit „Noch einmal“ und „Zum Stadtplan“. Hat die Station ein Arbeitsblatt, steht im letzten Teil darüber „Weiter mit dem Arbeitsblatt“
   U.geschafft(name)           Schritt gelöst, wartet auf den Pfeil weiter. U.geschafft(name, true) geht von selbst weiter, für Schritte zum Zuschauen
   U.starten({ standbild, vorspann, schritte })
     standbild()   so steht das Bild beim Öffnen der Seite, Wegweiser und Knöpfe sind sofort da
     vorspann()    kurze Kamerafahrt nach dem Tippen auf „Übung“, 3 bis 4 Sekunden, endet beim Bild der ersten Frage. Ein Tipp auf das Bild überspringt sie
     schritte      { name: Funktion, ... } der Reihe nach, der letzte ist das Ende
   U.starten({ standbild, teile: [{ knopf, vorspann, schritte }] })   Station mit mehreren Teilen (Muster: links-abbiegen.js). knopf: id des Bretts am Wegweiser. „Geschafft“ zählt je Teil
   U.ziehen(name, tun)         was der Zufall bestimmt, etwa wie viele Autos kommen. tun() läuft einmal je Durchgang, darum kommt nach dem Pfeil zurück dieselbe Situation wieder. „Noch einmal“ zieht neu
   U.steigen(fahrt)            dieselbe Kamerafahrt mitten im Ablauf, wenn vor ihr schon ein ruhiger Schritt kommt. Der Teil hat dann keinen vorspann
   U.ende(name, fahrt, [[Name, tun]])   zusätzliche Knöpfe am Ende, etwa zum nächsten Teil. U.auswahl() führt zurück zum Wegweiser, U.fertig(i) ist wahr, wenn Teil i ganz gelöst wurde */
(function (global) {
  'use strict';
  const klemm = t => Math.max(0, Math.min(1, t)), weich = t => { t = klemm(t); return t * t * (3 - 2 * t); }, misch = (a, b, t) => a + (b - a) * t;
  const strecke = (t, an = 0.35, ab = 0.25) => (t < an ? t * t / an / 2 : t < 1 - ab ? t - an / 2 : 1 - (an + ab) / 2 - (1 - t) ** 2 / ab / 2) / (1 - (an + ab) / 2); // Weg beim Anfahren, Rollen und Bremsen

  global.RadlGefuehrt = function ({ szene: s, kamera: anfang, texte: TEXT }) {
    const $ = id => document.getElementById(id), koerper = document.body, buehne = $('buehne'), auflage = $('auflage'), leiste = $('leiste'), frage = $('frage'), antworten = $('antworten'), ruhig = matchMedia('(prefers-reduced-motion: reduce)');
    const { blaettern, weiter, haken } = RadlUebung, NOCHMAL = 'Schau noch einmal genau hin.', laeufe = new Set();
    let neu = true, dichte = Math.min(devicePixelRatio || 1, 2), langsam = 0, letzte = 0, sicht = { k: anfang, links: 0, unten: 0 }, anlegen = null, texte = null, tipp = null, eilig = false, geloest = new Set(), noetig = 0, teil = 0, teilzahl = 1, lauft = 0, begonnen = false, runde = 0, uhr = 0, getippt = -1, getipptUm = 0, gedreht = 0, ansicht = null; const ganzFertig = new Set();

    // ---------- Bewegungen
    const pause = () => {}, lauf = (dauer, tun = pause) => new Promise(fertig => { laeufe.add({ t: 0, dauer: !ruhig.matches ? dauer : tun === pause ? Math.min(dauer, 2.5) : 0.01, tun, fertig }); }); // „Bewegung reduzieren“: keine Fahrten, aber Zeit zum Lesen
    function schritt(dt) { uhr += dt; if (!laeufe.size && !koerper.classList.contains('steigt')) eilig = false; for (const l of [...laeufe]) { if (!laeufe.has(l)) continue; l.t += dt / (eilig ? 0.01 : l.dauer); const ende = l.tun(klemm(l.t)) === true; neu = true; if (ende || l.t >= 1) { laeufe.delete(l); l.fertig(); } } }
    function zeichnen() { s.sehen(sicht.k, sicht.unten, sicht.links); s.malen(); neu = false; }
    function bild(zeit) {
      const echt = (zeit - letzte) / 1000 || 0; letzte = zeit;
      if (laeufe.size && echt < 0.2) { langsam = langsam * 0.95 + echt * 0.05; if (langsam > 0.03 && dichte > 1) { dichte = Math.max(1, dichte - 0.5); langsam = 0; s.groesse(innerWidth, innerHeight, dichte); } } // langsames iPad: gröber zeichnen
      schritt(Math.min(0.1, echt)); if (neu) zeichnen(); requestAnimationFrame(bild);
    }
    const kamera = (a, b, t) => Object.fromEntries(Object.keys(b).map(n => [n, misch(a[n], b[n], t)]));
    function flug(k, sek = 1, ueber = null) { // Kamera fliegt zu k und macht dabei Platz für Liste und Leiste
      ansicht = typeof k === 'function' ? k : null; if (ansicht) k = ansicht(); let a = sicht, stand = gedreht; const r = RadlStation.rand(), z = { k, ...r }; if (a.links === z.links && a.unten === z.unten && Object.keys(k).every(n => a.k[n] === k[n])) return Promise.resolve();
      return lauf(sek, t => { const w = weich(t); if (stand !== gedreht) { stand = gedreht; Object.assign(z, RadlStation.rand()); a = { ...a, links: z.links, unten: z.unten }; if (ansicht) k = ansicht(); } sicht = t < 1 ? { k: ueber ? kamera(kamera(a.k, { ...k, ...ueber }, w), kamera({ ...k, ...ueber }, k, w), w) : kamera(a.k, k, w), links: misch(a.links, z.links, w), unten: misch(a.unten, z.unten, w) } : { k, ...RadlStation.rand() }; });
    }
    const bewege = (sek, ziel) => { const a = Object.assign({}, s.haltung); return lauf(sek, t => { const w = weich(t), h = {}; for (const n in ziel) h[n] = misch(a[n], ziel[n], w); s.stelle(h); }); };

    const angefangen = () => { begonnen = true; $('zurueckblaettern').disabled = false; }; // ab jetzt führt der Pfeil zurück zuerst an den Anfang dieses Schritts

    // ---------- Leiste. Sie ist so hoch wie der längste Text eines Schritts, damit beim Lesen nichts springt
    function sagen([t, u], richtig) { $('titel').textContent = t; $('text').textContent = u; frage.classList.remove('richtig'); if (richtig) { angefangen(); void frage.offsetWidth; frage.classList.add('richtig'); } }
    const hinweis = text => sagen([NOCHMAL, text]);
    function stopp(name, mehr) { const T = texte = { ...TEXT[name], ...mehr }; $('stopp').textContent = T.stopp || ''; $('stopp').hidden = !T.stopp; sagen(T.frage); messen(); }
    function messen() {
      frage.style.minHeight = ''; if (!texte) return; const m = frage.cloneNode(true); m.removeAttribute('id'); m.removeAttribute('aria-live'); m.classList.add('richtig'); m.style.cssText = `position:absolute;visibility:hidden;width:${frage.clientWidth}px`; frage.parentNode.append(m);
      let hoch = 0; const alle = Object.values(texte).filter(Array.isArray); for (const h of texte.hilfen || []) alle.push([NOCHMAL, h]);
      for (const [t, u] of alle) { m.children[1].textContent = t; m.children[2].textContent = u; hoch = Math.max(hoch, m.offsetHeight); } m.remove(); frage.style.minHeight = hoch + 'px'; koerper.style.setProperty('--unten', leiste.offsetHeight + 'px');
    }
    const knopf = (klasse, wert, tun) => { const k = document.createElement('button'); k.className = klasse; k.dataset.wert = wert; k.onclick = () => { if (!antworten.dataset.zu) tun(wert, k); }; return k; };
    const offen = zu => { if (zu) antworten.dataset.zu = 1; else delete antworten.dataset.zu; for (const k of antworten.children) if (zu) k.setAttribute('aria-disabled', true); }; // nach der Antwort sind alle Knöpfe zu, auch für die Tastatur
    function knoepfe(liste, tun = () => {}) { offen(); antworten.className = 'antworten'; antworten.replaceChildren(...liste.map(([name, wert]) => { const k = knopf('knopf hell', wert, tun); k.textContent = name; return k; })); }
    function bilder(liste, tun) { offen(); antworten.className = 'antworten wahl'; antworten.replaceChildren(...liste.map(([name, wert, bild]) => { const k = knopf('', wert, tun), n = document.createElement('span'); n.textContent = name; k.append(bild, n); return k; })); messen(); }
    function blass(k) { if (!k) { angefangen(); offen(true); } for (const a of k ? [k] : antworten.children) a.classList.add('blass'); }
    function richtig(k) { angefangen(); offen(true); for (const a of antworten.children) a.classList.add(a === k ? 'richtig' : 'blass'); RadlTon.richtig(); }

    function nummer(k) { angefangen(); const n = antworten.querySelectorAll('.nummern b').length + 1; let r = k.querySelector('.nummern'); if (!r) { r = document.createElement('div'); r.className = 'nummern'; k.append(r); } const b = document.createElement('b'); b.textContent = n; r.append(b); }

    // ---------- Zeichen auf dem Bild
    const ansage = document.createElement('p'); ansage.className = 'nurvorlesen'; ansage.setAttribute('aria-live', 'polite'); koerper.append(ansage);
    const ansagen = text => { ansage.textContent = text; }, vonHinten = auto => ansagen(auto ? 'Von hinten kommt ein Auto. Es ist noch 15 Meter entfernt.' : 'Von hinten kommt kein Auto.'); // gilt, bis das Fenster zugeht
    function strich(x, y, liste) { // höchstens 18 Pixel daneben und deutlich näher als am nächsten Strich
      const [a, b] = liste.map(([name, x1, x2, z]) => { const a = s.aufSchirm(x1, 0.05, z), b = s.aufSchirm(x2, 0.05, z), l = Math.hypot(b.x - a.x, b.y - a.y), t = klemm(((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / l / l); return { name, weit: Math.hypot(misch(a.x, b.x, t) - x, misch(a.y, b.y, t) - y) }; }).sort((a, b) => a.weit - b.weit);
      return a.weit < 18 && a.weit < b.weit * 0.6 ? a.name : null;
    }
    const aufsBild = (html, stellen) => { auflage.innerHTML = html; anlegen = stellen; if (stellen) { zeichnen(); stellen(); } };
    const stelle = (e, p) => { e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; };
    async function fensterAuf(text = 'Das sieht der Fuchs hinter sich.') {
      auflage.innerHTML = '<figure class="fenster"><i></i><figcaption></figcaption></figure>'; const f = auflage.firstChild, i = f.firstChild; f.lastChild.textContent = text; f.style.opacity = 0; await lauf(0.25, t => { f.style.opacity = t; });
      anlegen = () => { const r = i.getBoundingClientRect(), rand = i.clientLeft; s.fenster = { x: Math.round(r.x + rand) - 1, y: Math.round(r.y + rand) - 1, b: Math.round(i.clientWidth) + 2, h: Math.round(i.clientHeight) + 2 }; }; anlegen(); await lauf(0.3, t => { i.style.backgroundColor = `rgba(255,255,255,${1 - t})`; });
    }
    async function fensterZu() { ansagen(''); const f = auflage.firstChild, i = f.firstChild; await lauf(0.2, t => { i.style.backgroundColor = `rgba(255,255,255,${t})`; }); s.fenster = anlegen = null; await lauf(0.2, t => { f.style.opacity = 1 - t; }); auflage.replaceChildren(); }

    // ---------- Ablauf
    function raeumen() { // alles anhalten und wegräumen, auch mitten in einer Bewegung
      laeufe.clear(); eilig = begonnen = false; ansicht = null; s.wegraeumen(); RadlStation.zettelZu(); auflage.replaceChildren(); for (const h of document.querySelectorAll('.haken')) h.remove(); ansage.textContent = ''; antworten.replaceChildren(); offen(); antworten.className = 'antworten'; anlegen = tipp = null; RadlOrdnen.weg(); neu = true;
    }
    const beginn = (name, haltung, mehr) => { raeumen(); s.stelle({ ...RadlStationsSzene.RUHE, ...haltung }); stopp(name, mehr); };
    const geschafft = async (name, gleich) => { geloest.add(name); if (gleich) await lauf(0.5); else await weiter(); };
    async function ordnen(name, karten) { // karten: { text, hilfe, bild }, dazu TEXT[name].gut
      beginn(name, {}, { hilfen: karten.map(k => k.hilfe) }); const T = texte;
      await RadlOrdnen.spielen({ ort: $('ordnen'), karten, falsch: hinweis, richtig: (x, y, offen) => { haken(x, y, koerper); angefangen(); sagen(offen ? T.frage : T.gut, !offen); } }); await geschafft(name);
    }
    async function ende(name, fahrt, mehr = []) { // „Geschafft“ steht nur da, wenn alle Schritte gelöst sind
      const ganz = geloest.size >= noetig, T = TEXT[name]; beginn(name, {}, ganz ? {} : { frage: ['Ende der Übung', T.frage[1]] }); if (ganz) { RadlTon.ende(); ganzFertig.add(teil); }
      const nochmal = new Promise(gut => { knoepfe([['Noch einmal', 1]], gut); const a = document.createElement('a'); a.className = 'knopf hell'; a.href = $('zumplan').href; a.textContent = 'Zum Stadtplan'; for (const [n, tun] of mehr) { const k = knopf('knopf hell', n, tun); k.textContent = n; antworten.append(k); } if (!mehr.length) antworten.append(a); if (RadlStation.hatBlatt && teil === teilzahl - 1) { const k = knopf('knopf', 'blatt', () => RadlStation.blatt(k)); k.textContent = 'Weiter mit dem Arbeitsblatt'; antworten.prepend(k); antworten.classList.add('mitblatt'); } messen(); }); // mit eigenen Knöpfen wird es sonst zu eng, der Weg zum Stadtplan steht immer oben links
      fahrt(); await nochmal; geloest = new Set();
    }
    let steigtSeit = 0; // Der zweite Tipp eines Doppeltipps auf den Startknopf trifft schon das Bild, darum zählt ein Tipp erst nach 0,6 Sekunden
    async function steigen(fahrt) { const ich = lauft; steigtSeit = uhr; koerper.classList.add('steigt'); await fahrt(); if (ich !== lauft) return; koerper.classList.remove('steigt'); eilig = false; } // Kamerafahrt ohne Leiste, ein Tipp auf das Bild überspringt sie
    const gezogen = {}, ziehen = (name, tun) => { const g = gezogen[name]; return g && g.runde === runde ? g.wert : (gezogen[name] = { runde, wert: tun() }).wert; };
    let auswahl = () => {};
    function groesse() {
      s.groesse(innerWidth, innerHeight, dichte); gedreht++; if (RadlStation.uebt) messen(); sicht = { ...sicht, ...RadlStation.rand() }; if (ansicht && !laeufe.size) sicht.k = ansicht(); zeichnen(); if (anlegen) { anlegen(); neu = true; }
    }
    function starten({ standbild, vorspann, schritte, teile = [{ knopf: 'zuruebung', vorspann, schritte }] }) {
      teilzahl = teile.length;
      buehne.addEventListener('pointerdown', e => { if (koerper.classList.contains('steigt')) { if (uhr - steigtSeit > 0.6) eilig = true; } else if (tipp && !e.button) tipp(e.clientX, e.clientY); }); addEventListener('resize', groesse);
      const wieder = () => { s.schatten(); neu = true; }; s.r.domElement.addEventListener('webglcontextrestored', () => setTimeout(wieder)); addEventListener('pageshow', wieder); document.addEventListener('visibilitychange', wieder); // Das iPad kann das Bild im Hintergrund verwerfen
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(groesse);
      sicht = { k: anfang, ...RadlStation.rand() };
      auswahl = () => { lauft++; raeumen(); koerper.classList.remove('steigt'); eilig = false; texte = null; RadlStation.zurueck(); standbild(); sicht = { k: anfang, ...RadlStation.rand() }; zeichnen(); };
      teile.forEach(({ knopf: id, vorspann, schritte }, nr) => RadlStation.uebung(async () => {
        const namen = Object.keys(schritte), ich = ++lauft; teil = nr; noetig = namen.length - 1; geloest = new Set();
        RadlTon.melodie(true); laeufe.clear(); stopp(namen[0]); if (vorspann) await steigen(vorspann); if (ich !== lauft) return;
        while (ich === lauft) { runde++; await blaettern(namen.map(n => ({ spiel: () => schritte[n](n) })), raeumen, { laeuft: () => laeufe.size > 0, eilen() { eilig = true; }, getippt() { const jetzt = performance.now(), doppelt = uhr - getippt < 0.5 && jetzt - getipptUm < 900; getippt = uhr; getipptUm = jetzt; return doppelt; }, begonnen: () => begonnen }); }
      }, id));
      standbild(); zeichnen(); if (!global.radlFilm) requestAnimationFrame(bild);
    }

    s.groesse(innerWidth, innerHeight, dichte);
    const U = { s, klemm, weich, misch, strecke, lauf, bewege, flug, sagen, hinweis, knoepfe, bilder, blass, richtig, nummer, haken: (x, y) => haken(x, y, auflage), aufsBild, stelle, fensterAuf, fensterZu, weiter, beginn, geschafft, ordnen, ende, starten, steigen, auswahl: () => auswahl(), fertig: i => ganzFertig.has(i), auflage, antworten,
      beiTipp(fn) { tipp = fn; }, vonHinten, ansagen, strich, get ruhig() { return ruhig.matches; }, messen, ziehen, angefangen, hochkant: () => innerWidth < innerHeight * 1.05, get sicht() { return sicht; }, set sicht(v) { sicht = v; ansicht = null; }, schritt, zeichnen, get anzahl() { return laeufe.size; } };
    return U;
  };
})(window);
