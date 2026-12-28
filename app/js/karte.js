/* Lebender Stadtplan: zeichnet, was verkehr.js rechnet, und bewegt den Fuchs. */
(function (global) {
  'use strict';
  const V = global.RadlVerkehr, STATIONEN = global.RadlStationen;
  const WELT = { x: -420, y: -300, b: 1710, h: 1320 }, KERN = [0, 0, 864, 718];
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  const BILD = { auto: ['auto.svg', 16, 28.8], transporter: ['transporter.svg', 15, 30], lkw: ['lkw.svg', 18.75, 45], rad: ['rad.svg', 11, 22] };
  const AMPELN = [[621, 440, 0], [559, 350, 0], [544, 427, 1], [636, 363, 1]];
  const FARBEN = { rot: [1, 0, 0], rotgelb: [1, 1, 0], gelb: [0, 1, 0], gruen: [0, 0, 1] };
  const FUCHS_B = 54, FUCHS_H = 73.4, SVG = 'http://www.w3.org/2000/svg';
  // Richtungspfeil (Sekunden und Karteneinheiten), gleiches Aussehen wie in den 3D-Szenen
  const PFEIL = { dauer: 2.3, weich: 0.3, abstand: 5, kurz: 14, lang: 85, schaft: 3.6, kopf: 9, spitze: 13 };

  // Der Fuchs von oben. Fahrtrichtung ist oben, die Arme lassen sich für Handzeichen ausstrecken.
  const FUCHS_OBEN = `<svg viewBox="-20 -24 40 48" aria-hidden="true">
    <g stroke="#12303f" stroke-linejoin="round" stroke-linecap="round">
      <rect x="-1.8" y="-23" width="3.6" height="13" rx="1.8" fill="#12303f" stroke="none"/><rect x="-1.8" y="8" width="3.6" height="13" rx="1.8" fill="#12303f" stroke="none"/>
      <path d="M0-20.4V-13M0 8V18" stroke="#2f8fd8" stroke-width="1.7"/><path d="M0-13V12" stroke="#2f7fc1" stroke-width="2.6"/>
      <g class="bein l"><ellipse cx="-4.6" cy="4.4" rx="2" ry="3.3" fill="#e8741b" stroke-width=".9"/></g><g class="bein r"><ellipse cx="4.6" cy="4.4" rx="2" ry="3.3" fill="#e8741b" stroke-width=".9"/></g>
      <g class="schwanz"><path d="M-1.6 8.4C1 10 5.6 10.4 8.6 13.8 11.4 17 10.4 21.9 6.6 22.7 2.6 23.4-.6 19.8-2 16-2.8 13.6-2.8 10.6-1.6 8.4Z" fill="#f58a1f" stroke-width="1.1"/><path d="M10.1 17C10.6 20.1 9.4 22.2 6.6 22.7 4.4 23.1 2.4 22.1.9 20.5L3.2 19.8 4 17.8 6.6 18.6 7.6 16.4Z" fill="#fff" stroke-width=".9"/></g>
      <ellipse cy="5" rx="5.4" ry="6.6" fill="#f58a1f" stroke-width="1.1"/>
      <path d="M-9.4-10.4Q-4-13.4 0-13.2 4-13.4 9.4-10.4" fill="none" stroke="#5d6b75" stroke-width="2"/>
      <path d="M-10.4-9.8-7.8-11.3M10.4-9.8 7.8-11.3" fill="none" stroke-width="3"/><circle cy="-15" r="1.7" fill="#fff6c9" stroke-width=".8"/>
      <g class="arm l"><path d="M0 0-4.4-10.6" stroke-width="4.6"/><path d="M0 0-4.4-10.6" stroke="#f58a1f" stroke-width="2.8"/></g>
      <g class="arm r"><path d="M0 0 4.4-10.6" stroke-width="4.6"/><path d="M0 0 4.4-10.6" stroke="#f58a1f" stroke-width="2.8"/></g>
      <path d="M-3.4-5.4 0-12 3.4-5.4Z" fill="#f58a1f" stroke-width="1"/><circle cy="-11.3" r="1.35" fill="#12303f" stroke="none"/>
      <path d="M-4.6-4.6-10.2-6.4-7.4 1.4Z" fill="#f58a1f" stroke-width="1.1"/><path d="M4.6-4.6 10.2-6.4 7.4 1.4Z" fill="#f58a1f" stroke-width="1.1"/>
      <ellipse cy="-.6" rx="6.5" ry="7" fill="#f9d71c" stroke-width="1.2"/>
      <path d="M-2.8-4.6V2.4M0-5.4V3.2M2.8-4.6V2.4" fill="none" stroke-width="1.1"/>
    </g></svg>`;
  const ENTE = '<svg viewBox="-8 -6 16 12" aria-hidden="true"><path d="M-7 0C-5-4 1-4.4 3-1.6 5-1.6 5 1.6 3 1.6 1 4.4-5 4-7 0Z" fill="#fff8e6" stroke="#12303f" stroke-width=".9" stroke-linejoin="round"/><path d="M5.6-1 7.8 0 5.6 1Z" fill="#f07a28" stroke="#12303f" stroke-width=".5"/><circle cx="4" r="2.1" fill="#fff8e6" stroke="#12303f" stroke-width=".9"/><path d="M-4.4-1.4Q-1-2.6 0-.6M-4.4 1.4Q-1 2.6 0 .6" fill="none" stroke="#c9b98f" stroke-width=".8"/></svg>';

  function neu(tag, klasse, eltern, html) {
    const e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (html) e.innerHTML = html;
    if (eltern) eltern.appendChild(e);
    return e;
  }

  // Umriss eines Richtungspfeils entlang eines Weges, von und bis in Karteneinheiten
  function pfeilForm(weg, von, bis, k = 1, ox = 0, oy = 0) {
    const hals = bis - Math.min(PFEIL.spitze, (bis - von) * 0.6), l = [], r = [];
    const bei = (s, quer) => { const p = V.punktBei(weg, s), a = V.punktBei(weg, s - 3), b = V.punktBei(weg, s + 3), dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy) || 1; return `${((p.x - dy / n * quer) * k + ox).toFixed(1)} ${((p.y + dx / n * quer) * k + oy).toFixed(1)}`; };
    const n = Math.max(2, Math.ceil((hals - von) / 2.5));
    for (let i = 0; i <= n; i++) { const s = von + (hals - von) * i / n; l.push(bei(s, -PFEIL.schaft)); r.unshift(bei(s, PFEIL.schaft)); }
    return `M${l.join('L')}L${bei(hals, -PFEIL.kopf)}L${bei(bis, 0)}L${bei(hals, PFEIL.kopf)}L${r.join('L')}Z`;
  }

  class Karte {
    /* opt: ausschnitt [x,y,b,h], verkehr (true/false), stationen (Nummern oder false),
       verweis (nr => Adresse, dann sind die Nummern Links), beiWahl(nr), beiAnkunft(nr), pfad */
    constructor(el, opt = {}) {
      this.el = el; this.opt = opt; this.kern = opt.ausschnitt || KERN;
      this.el.classList.add('karte');
      this.kamera = neu('div', 'kamera', el);
      this.boden = neu('img', 'boden', this.kamera); this.boden.alt = ''; this.boden.src = 'bilder/stadtplan.svg'; this.boden.draggable = false;
      this.unten = neu('div', 'ebene', this.kamera);
      this.oben = neu('div', 'ebene', this.kamera);
      this.wort = neu('span', 'wort', this.unten); this.wort.textContent = 'Freies Feld';
      this.ampeln = AMPELN.map(([x, y, g]) => ({ x, y, g, stand: '', el: neu('div', 'ampel', this.unten, '<i></i><i></i><i></i>') }));
      this.enten = [[0, 15], [2.1, 11]].map(([ph, gr]) => ({ ph, gr, el: neu('div', 'ente', this.unten, ENTE) }));
      this.pfeile = new Map(); this.pfeilEbene = this.unten.appendChild(document.createElementNS(SVG, 'svg')); this.pfeilEbene.setAttribute('class', 'pfeile');
      this.spur = [0, 1, 2, 3, 4, 5].map(i => neu('i', 'spur', this.unten));
      this.figuren = new Map(); this.fussEl = null;
      this.verkehr = new V.Verkehr({ fuss: opt.verkehr !== false });
      this.stadt = opt.verkehr === false ? null : new V.Stadt(this.verkehr, V.START);
      this.nummern = new Map();
      if (opt.stationen !== false) for (const st of STATIONEN) {
        if (Array.isArray(opt.stationen) && !opt.stationen.includes(st.nr)) continue;
        const b = neu(opt.verweis ? 'a' : 'button', 'nummer', this.oben);
        const s = neu('span', '', b); s.textContent = st.nr;
        if (opt.verweis) b.href = opt.verweis(st.nr); else { b.type = 'button'; b.addEventListener('click', () => opt.beiWahl && opt.beiWahl(st.nr)); }
        b.setAttribute('aria-label', `Station ${st.nr}: ${st.name}`);
        this.nummern.set(st.nr, b);
      }
      const t = global.RadlZwischentest; this.test = null; if (t && opt.beiWahl) { this.test = neu('a', 'nummer', this.oben); this.test.href = t.seite; this.test.setAttribute('aria-label', t.name); neu('span', '', this.test).innerHTML = t.zeichen; } // nur im Stadtplan
      this.steher = neu('img', 'steher', this.oben); this.steher.src = 'bilder/fuchs-karte.webp'; this.steher.alt = ''; this.steher.hidden = true; this.steher.draggable = false;
      this.fuchs = { stand: 'weg', station: 0, ziel: 0, fahrer: null };
      this.sicht = null; this.sichtbar = true; this.letzte = 0;
      this.zoomStation = 0;
      this.masse = () => this.anordnen();
      new ResizeObserver(this.masse).observe(el);
      new IntersectionObserver(e => { this.sichtbar = e[e.length - 1].isIntersecting; this.takten(); }).observe(el);
      document.addEventListener('visibilitychange', () => this.takten());
      if (ruhig.addEventListener) ruhig.addEventListener('change', () => {
        this.takten();
        if (!ruhig.matches) return; // angefangene Fahrten zu Ende bringen
        if (this.fuchs.fahrer || this.fuchs.stand === 'wartet') { this.hinstellen(this.fuchs.danach || this.fuchs.ziel); this.angekommen(); }
        if (this.beiRuhe) this.beiRuhe();
      });
      this.anordnen(); this.zeichnen(); this.takten();
    }

    // ---------- Kamera
    sichtFuer(a) {
      const b = this.el.clientWidth || 1, h = this.el.clientHeight || 1, k = Math.min(b / a[2], h / a[3]);
      let ox = b / 2 - (a[0] + a[2] / 2) * k, oy = h / 2 - (a[1] + a[3] / 2) * k;
      ox = Math.min(-WELT.x * k, Math.max(b - (WELT.x + WELT.b) * k, ox));
      oy = Math.min(-WELT.y * k, Math.max(h - (WELT.y + WELT.h) * k, oy));
      return { k, ox, oy };
    }
    rahmen() {
      if (!this.zoomStation) return this.kern;
      const st = STATIONEN[this.zoomStation - 1]; if (st.nah) return st.nah;
      const [, hx, hy] = st.halt[0], x = (st.x + st.fx + hx) / 3, y = (st.y + st.fy - 30 + hy) / 3;
      return [x - 150, y - 118, 300, 236];
    }
    anordnen() {
      if (this.fahrt) { this.fahrt.cancel(); this.fahrt = null; }
      const s = this.sicht = this.sichtFuer(this.rahmen()), k = s.k;
      this.kamera.style.setProperty('--k', k + 'px');
      this.setze(this.boden, WELT.x, WELT.y); this.boden.style.width = WELT.b * k + 'px'; this.boden.style.height = WELT.h * k + 'px';
      this.setze(this.wort, 253, 235);
      for (const a of this.ampeln) this.setze(a.el, a.x, a.y);
      for (const [nr, b] of this.nummern) this.setze(b, STATIONEN[nr - 1].x, STATIONEN[nr - 1].y);
      if (this.test) this.setze(this.test, global.RadlZwischentest.x, global.RadlZwischentest.y);
      this.steherSetzen(); this.zeichnen();
      if (this.beiAnordnen) this.beiAnordnen();
    }
    setze(el, x, y, mehr = '') { el.style.transform = `translate(${(x * this.sicht.k + this.sicht.ox).toFixed(2)}px,${(y * this.sicht.k + this.sicht.oy).toFixed(2)}px)${mehr}`; }
    hinein(nr) { return this.kamerafahrt(nr); }
    heraus() { return this.kamerafahrt(0); }
    kamerafahrt(nr) {
      if (this.zoomStation === nr) return Promise.resolve();
      if (this.fahrt) this.anordnen();
      const a = this.sicht; this.zoomStation = nr;
      this.el.classList.toggle('nah', !!nr);
      if (ruhig.matches || !this.kamera.animate) { this.anordnen(); return Promise.resolve(); }
      const b = this.sichtFuer(this.rahmen()), q = b.k / a.k;
      const f = this.fahrt = this.kamera.animate([{ transform: 'none' }, { transform: `translate(${b.ox - a.ox * q}px,${b.oy - a.oy * q}px) scale(${q})` }],
        { duration: 750, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' });
      return f.finished.then(() => { if (this.fahrt === f) this.anordnen(); }, () => {});
    }

    // ---------- Bilder
    figur(u) {
      let e = this.figuren.get(u);
      if (!e) {
        const art = u.bild || u.typName;
        if (art === 'fuchs') e = neu('div', 'figur fuchs', this.unten, FUCHS_OBEN);
        else {
          const [datei, b, h] = BILD[art];
          e = neu('div', 'figur', this.unten); e.style.setProperty('--b', b); e.style.setProperty('--h', h);
          const i = neu('img', '', e); i.src = 'bilder/' + datei; i.alt = ''; i.draggable = false;
          if (art !== 'rad') neu('b', 'blink l', e), neu('b', 'blink r', e);
        }
        this.figuren.set(u, e);
      }
      return e;
    }
    zeichnen() {
      const vk = this.verkehr, da = new Set(vk.alle);
      for (const [u, e] of this.figuren) if (!da.has(u)) { e.remove(); this.figuren.delete(u); }
      for (const u of vk.alle) {
        const e = this.figur(u), o = u.ort;
        this.setze(e, o.x, o.y, ` rotate(${(Math.atan2(o.dy, o.dx) * 180 / Math.PI + 90).toFixed(1)}deg)`);
        const z = u.bild === 'fuchs' || u.typName === 'fuchs' ? (u.zeichen || 0) : (u.blinkt || 0);
        if (e.zeichen !== z) { e.zeichen = z; e.classList.toggle('links', z < 0); e.classList.toggle('rechts', z > 0); }
        const r = u.v > 4; if (e.rollt !== r) { e.rollt = r; e.classList.toggle('rollt', r); }
        if (u.typName === 'lkw' && u.weg.stuecke[u.weg.stuecke.length - 1].kante.startsWith('hof')) e.style.opacity = Math.min(1, Math.max(0, (u.weg.laenge - u.s) / 14));
        else if (u.typName === 'lkw' && u.weg.stuecke[0].kante.startsWith('hof')) e.style.opacity = Math.min(1, u.s / 14);
      }
      for (const a of this.ampeln) {
        const f = vk.farbe(a.g);
        if (f !== a.stand) { a.stand = f; FARBEN[f].forEach((an, i) => a.el.children[i].classList.toggle('an', !!an)); }
      }
      for (const e of this.enten) {
        const t = vk.zeit * 0.11 + e.ph, x = 744 + 25 * Math.cos(t), y = 282 + 10 * Math.sin(t * 1.0) + 3 * Math.sin(t * 3), dx = -25 * Math.sin(t), dy = 10 * Math.cos(t) + 9 * Math.cos(t * 3);
        e.el.style.setProperty('--g', e.gr); this.setze(e.el, x, y, ` rotate(${(Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1)}deg)`);
      }
      const f = vk.fuss;
      if (f && f.ort) {
        if (!this.fussEl) { this.fussEl = neu('div', 'mensch', this.unten); const i = neu('img', '', this.fussEl); i.src = 'bilder/fussgaenger.svg'; i.alt = ''; }
        this.fussEl.style.opacity = f.sicht; this.fussEl.classList.toggle('geht', f.geht);
        this.setze(this.fussEl, f.ort.x, f.ort.y, ` rotate(${(Math.atan2(f.ort.dy, f.ort.dx) * 180 / Math.PI + 90).toFixed(0)}deg)`);
      } else if (this.fussEl) { this.fussEl.remove(); this.fussEl = null; }
      this.pfeileZeichnen();
      const u = this.fuchs.fahrer;
      this.spur.forEach((e, i) => {
        const s = u ? u.s - 17 - i * 7 : -1;
        if (s < 0 || !u.v) { e.style.opacity = 0; return; }
        const p = V.punktBei(u.weg, s); e.style.opacity = 0.85 - i * 0.14; this.setze(e, p.x, p.y);
      });
    }
    // ---------- Richtungspfeile: zeigen kurz, wohin jemand fährt, nicht wer Vorfahrt hat.
    // Nur beim Abbiegen und, wenn die Kreuzung groß zu sehen ist, wenn sich zwei Wege kreuzen.
    pfeilTor(u) {
      const spitze = u.s + u.typ.laenge / 2, t = u.weg.tore.find(t => t.nach && spitze < t.ende - 20);
      if (!t || t.art === 'kreis' || t.s - spitze > u.typ.v * 1.3) return null;
      if (t.art === 'ampel' && !u.durch.has(t) && this.verkehr.farbe(this.verkehr.ampelGruppe(V.RICHTUNG[t.von].kante)) !== 'gruen') return null; // bei Rot zeigt kein Pfeil in die Kreuzung
      const px = u.ort.x * this.sicht.k + this.sicht.ox, py = u.ort.y * this.sicht.k + this.sicht.oy;
      if (px < 0 || py < 0 || px > this.el.clientWidth || py > this.el.clientHeight) return null; // kein Pfeil ohne sichtbares Fahrzeug
      if (t.wende) return t;
      if (t.s - spitze < 25 && u.v > 5) return null; // zu spät, er würde nur aufblitzen
      if (!this.zoomStation && !this.opt.ausschnitt || this.fahrt) return null;
      const [bx, by, bb, bh] = this.rahmen(); // nur an der Kreuzung, um die es im Bild geht
      if (!t.linie.every(([x, y]) => x > bx && x < bx + bb && y > by && y < by + bh)) return null;
      return this.verkehr.alle.some(w => {
        const q = w !== u && w.weg.tore.find(q => q.knoten === t.knoten && w.s < q.ende);
        return q && q.von !== t.von && q.s - w.s < 110 && t.linie.some(a => q.linie.some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < 12));
      }) ? t : null;
    }
    pfeilStand(u) { // [Deckkraft, von, bis] auf dem Weg oder null
      const zeit = this.verkehr.zeit; let p = u.pfeil;
      if (p && !u.weg.tore.includes(p.tor)) p = u.pfeil = null;
      const t = this.pfeilTor(u);
      if (t && !(p && p.tor === t)) p = u.pfeil = { tor: t, ab: zeit, frei: u.durch.has(t) };
      if (!p) return null;
      if (!p.frei && u.durch.has(p.tor)) { p.frei = true; if (zeit - p.ab > PFEIL.dauer) p.ab = zeit; } // hat gewartet und fährt jetzt los
      const alter = zeit - p.ab, bis = p.tor.wende ? p.tor.ende + 12 : (p.tor.s + p.tor.ende) / 2 + 2;
      const von = Math.max(u.s + u.typ.laenge / 2 + PFEIL.abstand, bis - PFEIL.lang), lang = bis - von;
      if (lang < PFEIL.kurz || !ruhig.matches && alter > PFEIL.dauer) return null;
      const deckung = ruhig.matches ? 1 : Math.min(1, alter / PFEIL.weich, (PFEIL.dauer - alter) / PFEIL.weich, (lang - PFEIL.kurz) / 12);
      return deckung > 0 ? [deckung, von, bis] : null;
    }
    pfeileZeichnen() {
      if (this.opt.verweis) return; // in der kleinen Vorschau wären sie nur Flecken
      const { k, ox, oy } = this.sicht, da = new Set();
      for (const u of this.verkehr.alle) {
        const st = this.pfeilStand(u); if (!st) continue;
        const [deckung, von, bis] = st;
        let e = this.pfeile.get(u);
        if (!e) { e = this.pfeilEbene.appendChild(document.createElementNS(SVG, 'path')); this.pfeile.set(u, e); }
        e.setAttribute('d', pfeilForm(u.weg, von, bis, k, ox, oy)); e.style.opacity = deckung.toFixed(2);
        da.add(u);
      }
      for (const [u, e] of this.pfeile) if (!da.has(u)) { e.remove(); this.pfeile.delete(u); }
    }
    takten() {
      const an = this.sichtbar && !document.hidden && !ruhig.matches;
      if (an && !this.lauf) {
        this.letzte = performance.now();
        const bild = jetzt => {
          this.lauf = requestAnimationFrame(bild);
          let dt = Math.min(0.1, (jetzt - this.letzte) / 1000); this.letzte = jetzt;
          for (; dt > 0; dt -= 1 / 60) { this.verkehr.schritt(Math.min(dt, 1 / 60)); if (this.stadt) { this.stadt.schritt(); if (this.zoomStation && !this.fahrt) this.stadt.vorfuehren(this.zoomStation); } }
          if (this.jedesBild) this.jedesBild();
          this.warteAufLuecke(); this.zeichnen();
        };
        this.lauf = requestAnimationFrame(bild);
      } else if (!an && this.lauf) { cancelAnimationFrame(this.lauf); this.lauf = 0; }
    }

    // ---------- Fuchs
    steherLage(x, y, gr, blick) { return `translate(${(x * this.sicht.k + this.sicht.ox).toFixed(1)}px,${(y * this.sicht.k + this.sicht.oy).toFixed(1)}px) scale(${(blick * gr).toFixed(3)},${gr})`; }
    steherSetzen() {
      if (this.fuchs.stand !== 'steht' || !this.fuchs.station) return;
      const st = STATIONEN[this.fuchs.station - 1];
      this.steher.hidden = false; this.steher.style.transform = this.steherLage(st.fx, st.fy, 1, st.blick);
    }
    markieren(nr, ziel) {
      for (const [n, b] of this.nummern) { b.classList.toggle('an', n === nr); b.classList.toggle('ziel', n === ziel); }
    }
    hinstellen(nr) { // ohne Fahrt
      const f = this.fuchs;
      f.lauf = (f.lauf || 0) + 1;
      if (f.fahrer) { this.verkehr.weg(f.fahrer); f.fahrer = null; }
      f.stand = 'steht'; f.station = f.ziel = nr; f.plan = null; f.danach = 0;
      this.steher.getAnimations && this.steher.getAnimations().forEach(a => a.cancel());
      this.markieren(nr, 0); this.steherSetzen(); this.zeichnen();
    }
    fahreZu(nr) {
      const f = this.fuchs;
      if (ruhig.matches || f.stand === 'weg') { this.hinstellen(nr); this.angekommen(); return; }
      if (f.stand === 'steht') {
        if (f.station === nr) return;
        f.ziel = nr; f.plan = V.fahrplan(f.station, nr); f.stand = 'wartet';
        this.markieren(0, nr);
      } else if (f.stand === 'wartet') {
        if (nr === f.ziel) { this.hinstellen(nr); this.angekommen(); return; }
        if (nr === f.station) { this.hinstellen(nr); this.angekommen(); return; }
        f.ziel = nr; f.plan = V.fahrplan(f.station, nr); this.markieren(0, nr);
      } else if (f.stand === 'faehrt') {
        if (nr === f.ziel || !V.umplanen(f.fahrer, nr)) { this.hinstellen(nr); this.angekommen(); return; }
        f.ziel = nr; this.markieren(0, nr);
      } else { // steigt gerade auf oder ab: danach weiter
        if (nr === f.ziel) {
          const umgewaehlt = f.danach; f.danach = 0; this.markieren(0, nr);
          if (f.stand === 'auf' && !umgewaehlt) { this.hinstellen(nr); this.angekommen(); }
          return;
        }
        f.danach = nr; this.markieren(0, nr);
      }
    }
    warteAufLuecke() { // erst losfahren, wenn die Straße frei ist
      const f = this.fuchs;
      if (f.stand !== 'wartet' || !V.startFrei(this.verkehr, f.plan)) return;
      const u = this.verkehr.dazu('fuchs', f.plan, 0); u.haelt = true; u.anhalten = true; u.zeichen = f.plan.zeichen[0].seite; f.fahrer = u; f.stand = 'auf';
      u.amZiel = () => this.absteigen();
      const e = this.figur(u), st = STATIONEN[f.station - 1], lauf = f.lauf = (f.lauf || 0) + 1;
      e.style.opacity = 0;
      const mx = (st.fx + u.ort.x) / 2, my = Math.min(st.fy, u.ort.y) - 16;
      const a = this.steher.animate([{ transform: this.steherLage(st.fx, st.fy, 1, st.blick), opacity: 1 }, { transform: this.steherLage(mx, my, 0.8, st.blick), opacity: 1, offset: 0.55 }, { transform: this.steherLage(u.ort.x, u.ort.y + 12, 0.42, st.blick), opacity: 0 }],
        { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
      e.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 480, fill: 'forwards' });
      a.finished.then(() => {
        if (f.lauf !== lauf) return;
        this.steher.hidden = true; a.cancel(); e.style.opacity = 1;
        f.stand = 'faehrt';
        setTimeout(() => { if (f.lauf === lauf) u.haelt = false; }, 260); // erst umschauen und Handzeichen, dann los
        if (f.danach) { const n = f.danach; f.danach = 0; this.fahreZu(n); }
      }, () => {});
    }
    absteigen() {
      const f = this.fuchs, u = f.fahrer, st = STATIONEN[f.ziel - 1], lauf = f.lauf = (f.lauf || 0) + 1;
      if (!u || f.stand !== 'faehrt') return;
      u.haelt = true; u.amZiel = null; f.stand = 'ab';
      const o = u.ort, e = this.figur(u);
      e.animate([{ opacity: 1 }, { opacity: 0, offset: 0.35 }, { opacity: 0 }], { duration: 420, fill: 'forwards' });
      this.steher.hidden = false;
      const a = this.steher.animate([{ transform: this.steherLage(o.x, o.y + 12, 0.42, st.blick), opacity: 0 }, { transform: this.steherLage((o.x + st.fx) / 2, Math.min(o.y, st.fy) - 16, 0.8, st.blick), opacity: 1, offset: 0.45 }, { transform: this.steherLage(st.fx, st.fy, 1, st.blick), opacity: 1 }],
        { duration: 420, easing: 'ease-out', fill: 'forwards' });
      // Die Nummer wird genau dann gelb, wenn der Fuchs steht und zeigt
      a.finished.then(() => {
        if (f.lauf !== lauf) return;
        this.verkehr.weg(u); f.fahrer = null; f.stand = 'steht'; f.station = f.ziel; a.cancel(); this.steherSetzen();
        if (f.danach && f.danach !== f.station) { const n = f.danach; f.danach = 0; this.fahreZu(n); return; }
        f.danach = 0; this.markieren(f.station, 0); this.angekommen();
      }, () => {});
    }
    angekommen() { if (this.opt.beiAnkunft) this.opt.beiAnkunft(this.fuchs.station); }
  }
  global.RadlKarte = { Karte, neu, ruhig, FUCHS_OBEN, FARBEN, pfeilForm };
})(window);
