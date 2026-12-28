/* Der Fuchs auf dem Fahrrad, räumlich gebaut (three.js), von jeder Seite richtig zu sehen.
   Vorn ist +x, oben +y, rechts +z, Maße in Metern. Alles Unbewegte wird zu zwei Netzen verschmolzen.
   const f = RadlFuchsRaum(); szene.add(f); f.userData.rollen(weg) dreht Räder, Kurbel und Beine passend zum Weg in Metern
   RadlFuchsRaum({ lose: true }) lässt Kopf, Schwanz, Lampe und Klingel einzeln beweglich, für kleine Geschichten:
     userData.kopf, .schwanz, .lampe, .klingel   Gruppen, .staunen(0 bis 1)   Augen und Mund, .fuss(0 bis 1)   rechter Fuß vom Pedal auf den Boden
   RadlFuchsRaum({ arme: true }) macht beide Arme beweglich: userData.arme(links, rechts), 0 = Hand am Lenker, 1 = Handzeichen
   RadlFuchsRaum({ lose: true, arme: true, schiebt: true }) kann dazu absteigen und das Rad schieben: userData.zuFuss(ab, weit, gang)
     ab 0 = sitzt, 1 = steht links neben dem Rad. weit = gegangene Meter, gang 0 bis 1 = Füße nebeneinander bis voller Schritt. Danach rollen() und arme() aufrufen */
window.RadlFuchsRaum = (function () {
  'use strict';
  const T = window.THREE, TINTE = '#12303f', FELL = '#fb930f', WEISS = '#ffffff', GELB = '#ffd21a', BLAU = '#2f93d6', GRAU = '#cfd8dd', DUNKEL = '#39464f';
  const stufen = new T.DataTexture(new Uint8Array([170, 170, 170, 255, 222, 222, 222, 255, 255, 255, 255, 255]), 3, 1); stufen.minFilter = stufen.magFilter = T.NearestFilter; stufen.needsUpdate = true;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  function huelle(geo, d) { const g = geo.clone(); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const h = T.mergeVertices(g, 1e-3); h.computeVertexNormals(); const p = h.attributes.position, n = h.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * d, p.getY(i) + n.getY(i) * d, p.getZ(i) + n.getZ(i) * d); return h; }
  const RAND = 0.013;
  function teil(geo, farbe, eltern, rand = RAND) { const m = new T.Mesh(geo, new T.MeshToonMaterial({ color: farbe, gradientMap: stufen })); eltern.add(m); if (rand) m.add(new T.Mesh(huelle(geo, rand), new T.MeshBasicMaterial({ color: TINTE, side: T.BackSide }))); return m; }
  const kugel = (r, f, e, p, s = [1, 1, 1], rand) => { const g = new T.SphereGeometry(r, 40, 28); g.scale(...s); const m = teil(g, f, e, rand); m.position.set(...p); return m; };
  const quader = (b, h, t, f, e, p, rund = 0.03, rand) => { const m = teil(new T.RoundedBoxGeometry(b, h, t, 3, Math.min(rund, b / 2.1, h / 2.1, t / 2.1)), f, e, rand); m.position.set(...p); return m; };
  function rohr(a, b, r, f, e, rand, r2 = r) { const d = b.clone().sub(a), l = d.length(); const m = teil(new T.CylinderGeometry(r2, r, l, 22), f, e, rand); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; }
  function kapsel(a, b, r, f, e, rand) { const d = b.clone().sub(a), l = d.length(); const m = teil(new T.CapsuleGeometry(r, l, 12, 26), f, e, rand); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; }
  function schlauch(pts, radius, f, e, rand, n = 48) { // Schlauch mit wechselnder Dicke radius(t)
    const k = new T.CatmullRomCurve3(pts), fr = k.computeFrenetFrames(n, false), m = 26, v = [], ix = [];
    for (let i = 0; i <= n; i++) { const c = k.getPointAt(i / n), r = Math.max(1e-3, radius(i / n)); for (let j = 0; j < m; j++) { const w = j / m * 2 * Math.PI; const q = c.clone().addScaledVector(fr.normals[i], Math.cos(w) * r).addScaledVector(fr.binormals[i], Math.sin(w) * r); v.push(q.x, q.y, q.z); if (i < n) { const a = i * m + j, b = i * m + (j + 1) % m; ix.push(a, b, a + m, b, b + m, a + m); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
    return teil(g, f, e, rand); }
  // Alle Teile einer Gruppe zu Körper und Umriss zusammenfassen, das spart dem iPad viele Zeichenschritte
  function verschmelzen(gruppe) {
    gruppe.updateMatrixWorld(true); const voll = [], rand = [], c = new T.Color(), ab = gruppe.matrixWorld.clone().invert();
    gruppe.traverse(m => {
      if (!m.isMesh) return; const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), n = g.attributes.position.count, f = new Float32Array(n * 3);
      for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
      g.applyMatrix4(m.matrixWorld).applyMatrix4(ab); c.copy(m.material.color); for (let i = 0; i < n; i++) { f[3 * i] = c.r; f[3 * i + 1] = c.g; f[3 * i + 2] = c.b; }
      g.setAttribute('color', new T.BufferAttribute(f, 3)); (m.material.side === T.BackSide ? rand : voll).push(g);
    });
    gruppe.clear(); const a = new T.Mesh(T.mergeGeometries(voll), new T.MeshToonMaterial({ vertexColors: true, gradientMap: stufen })); a.castShadow = true;
    gruppe.add(a, new T.Mesh(T.mergeGeometries(rand), new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }))); return gruppe;
  }

  // ---------- Fuchs
  const lachen = (e, s) => schlauch([V(.438, -.105, 0), V(.425, -.135, s * .03), V(.395, -.135, s * .075), V(.36, -.105, s * .11)], () => .0085, TINTE, e, 0, 14);
  const auge = (e, s, [x, y, z]) => { kugel(.036, TINTE, e, [x, y, z], [.5, 1.4, 1], 0); kugel(.012, WEISS, e, [x + .019, y + .023, z - s * .007], [1, 1, 1], 0); };
  function kopf(e, blick = 0, gesicht = true) { // blick in Grad, + = nach rechts. gesicht: Augen und Mund fest dabei
    const k = new T.Group(); e.add(k); k.rotation.y = -blick * Math.PI / 180;
    kugel(.3, FELL, k, [0, 0, 0], [1, 1, 1.12]);
    kugel(.27, WEISS, k, [.062, -.125, 0], [.95, .66, 1.08], .0);                       // helle Backen
    kugel(.15, WEISS, k, [.27, -.105, 0], [1.15, .72, .95]);                    // Schnauze
    kugel(.052, TINTE, k, [.445, -.062, 0], [1, .8, 1.25], 0);
    for (const s of [-1, 1]) {
      if (gesicht) { lachen(k, s); auge(k, s, [.276, .045, s * .125]); }
      const b = new T.ConeGeometry(.13, .27, 24); b.scale(1, 1, .7); const m = teil(b, FELL, k); m.position.set(-.03, -.13, s * .315); m.rotation.x = s * 2.0;          // Backenhaare
      const o = new T.ConeGeometry(.13, .33, 28); o.scale(.62, 1, 1); const ohr = teil(o, FELL, k); ohr.position.set(-.02, .36, s * .245); ohr.rotation.x = s * .38;  // Ohren
      const i = new T.ConeGeometry(.075, .2, 24); i.scale(.3, 1, 1); const in_ = teil(i, '#7a4a22', k, 0); in_.position.set(.05, .35, s * .24); in_.rotation.x = s * .38;
      schlauch([V(-.03, .1, s * .325), V(.03, -.1, s * .325), V(.1, -.25, s * .2), V(.13, -.3, 0)], () => .014, DUNKEL, k, .004, 22);
    }
    quader(.05, .055, .075, GELB, k, [.142, -.3, 0], .01, .008);
    const H = new T.Group(); k.add(H); H.rotation.z = .1; H.position.y = .03; const h = new T.SphereGeometry(.355, 48, 24, 0, 2 * Math.PI, 0, Math.PI * .5); h.scale(1.03, .86, 1); const he = teil(h, GELB, H); he.position.y = .095;
    const rand = new T.TorusGeometry(.352, .021, 14, 60); rand.scale(1, 1.03, 1); rand.rotateX(Math.PI / 2); rand.rotateY(Math.PI / 2); teil(rand, DUNKEL, H, .006).position.y = .1;
    for (const z of [-.17, 0, .17]) for (const [a, b] of [[.35, 1.22], [1.72, 2.65]]) { // Lüftungsschlitze
      const pts = []; for (let i = 0; i <= 8; i++) { const w = a + (b - a) * i / 8, r = Math.sqrt(Math.max(0, .355 ** 2 - z * z)); pts.push(V(Math.cos(w) * r * 1.03, .095 + Math.sin(w) * r * .86, z)); }
      schlauch(pts, t => .02 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 4)) + .002, DUNKEL, H, 0, 26); }
    return k;
  }
  function schwanz(e, ort, rueber = 0, hoch = 1) {
    const p = [V(0, 0, 0), V(-.17, -.07, rueber * .35), V(-.33, .05, rueber * .8), V(-.38, .26 * hoch, rueber), V(-.33, .47 * hoch, rueber * .9)].map(v => v.add(V(...ort)));
    const r = t => .045 + .1 * Math.sin(Math.PI * Math.min(1, t * 1.02) ** .8) * (1 - .25 * t) - (t > .8 ? (t - .8) * .24 : 0);
    schlauch(p, t => Math.max(.004, r(t)), FELL, e);
    const k = new T.CatmullRomCurve3(p), q = []; for (let i = 0; i <= 14; i++) q.push(k.getPointAt(.62 + .38 * i / 14)); schlauch(q, t => Math.max(.004, r(.62 + .38 * t) + .004), WEISS, e);
  }
  function arm(e, schulter, ellbogen, hand) { kapsel(schulter, ellbogen, .066, FELL, e); kapsel(ellbogen, hand, .06, FELL, e); kugel(.075, FELL, e, hand.clone().addScaledVector(hand.clone().sub(ellbogen).normalize(), .07).toArray()); }

  // ---------- Fahrrad mit Beleuchtung und Rückstrahlern (StVZO § 67). fest: Rahmen, raeder und kurbel drehen sich
  const R = .33, HINTEN = [-.5, R, 0], VORN = [.52, R, 0], TRETLAGER = V(-.06, .3, 0), KURBEL = .15;
  function rad(p) {
    const w = new T.Group(); w.position.set(...p); teil(new T.TorusGeometry(R - .028, .03, 12, 48), DUNKEL, w, .009); teil(new T.TorusGeometry(R - .068, .014, 8, 48), GRAU, w, .005);
    for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * Math.PI; rohr(V(0, 0, 0), V(Math.cos(a) * (R - .07), Math.sin(a) * (R - .07), 0), .0035, '#5b6b76', w, 0); } rohr(V(0, 0, -.055), V(0, 0, .055), .028, GRAU, w);
    for (const a of [.7, .7 + Math.PI]) { const q = quader(.085, .036, .03, '#ffc414', w, [Math.cos(a) * .19, Math.sin(a) * .19, 0], .006, .006); q.rotation.z = a + Math.PI / 2; } return w;
  }
  function rahmen(g, lose) {
    const SA = V(-.2, .78, 0), ST = V(.33, .78, 0), TR = TRETLAGER, H = HINTEN;
    const blech = (p, a, b) => { const t = new T.TorusGeometry(R + .035, .034, 10, 36, b - a); t.rotateZ(a); t.scale(1, 1, 1.25); teil(t, BLAU, g).position.set(...p); };
    blech(H, 1.0, 3.35); blech(VORN, .45, 2.3);
    for (const s of [-1, 1]) { rohr(V(H[0], R, s * .06), TR.clone().add(V(0, 0, s * .045)), .013, BLAU, g); rohr(V(H[0], R, s * .06), SA.clone().add(V(.02, -.13, s * .03)), .012, BLAU, g); rohr(V(H[0], R, s * .065), V(-.6, .735, s * .07), .007, BLAU, g, .007); rohr(V(-.26, .735, s * .07), V(-.78, .735, s * .07), .011, BLAU, g, .008); }
    for (const x of [-.35, -.5, -.65, -.78]) rohr(V(x, .735, -.07), V(x, .735, .07), .009, BLAU, g, .008);
    rohr(TR, SA, .023, BLAU, g); rohr(SA.clone().add(V(.015, -.1, 0)), ST.clone().add(V(.02, -.05, 0)), .023, BLAU, g); rohr(TR, ST.clone().add(V(.03, -.12, 0)), .026, BLAU, g);
    rohr(SA, SA.clone().add(V(-.02, .07, 0)), .018, GRAU, g); kugel(.12, DUNKEL, g, [-.23, .86, 0], [1.15, .35, .85]); quader(.05, .1, .09, '#e2262f', g, [-.825, .66, 0], .02);
    for (const s of [-1, 1]) rohr(V(.52, R, s * .06), V(.395, .69, s * .045), .016, BLAU, g); quader(.05, .05, .13, BLAU, g, [.395, .69, 0], .02);
    rohr(V(.395, .69, 0), V(.31, .9, 0), .025, BLAU, g); rohr(V(.31, .9, 0), V(.285, .97, 0), .018, GRAU, g);
    for (const s of [-1, 1]) { schlauch([V(.285, .975, 0), V(.31, .99, s * .1), V(.29, .995, s * .2), V(.2, .985, s * .265)], () => .015, GRAU, g, undefined, 24); rohr(V(.24, .99, s * .245), V(.13, .975, s * .285), .024, DUNKEL, g); }
    if (lose) rohr(V(.36, .79, 0), V(.45, .8, 0), .011, GRAU, g, .007); else { lampe(g, LAMPE); klingel(g, KLINGEL); }
    rohr(V(TR.x, TR.y, -.1), V(TR.x, TR.y, .1), .022, GRAU, g);
  }
  const LAMPE = [.5, .8, 0], KLINGEL = [.285, 1.03, .13];
  function lampe(e, p) { const m = teil(new T.CylinderGeometry(.062, .03, .09, 24), WEISS, e); m.rotation.z = -Math.PI / 2; m.position.set(...p); }
  function klingel(e, p) { kugel(.03, GRAU, e, p); }
  function kurbel() { // Mitte im Tretlager, rechte Kurbel zeigt nach +x
    const k = new T.Group(); k.position.copy(TRETLAGER); teil(new T.TorusGeometry(.075, .011, 8, 40), GRAU, k, .007).position.z = .065;
    rohr(V(0, 0, .095), V(KURBEL, 0, .1), .013, GRAU, k); rohr(V(0, 0, -.095), V(-KURBEL, 0, -.1), .013, GRAU, k); return k;
  }
  function pedal() { const p = new T.Group(); quader(.11, .03, .09, DUNKEL, p, [0, 0, 0], .01); for (const x of [-.052, .052]) quader(.012, .022, .06, '#ffc414', p, [x, 0, 0], .003, .004); return p; }

  const SITZT = [-.24, .87, 0], STEHT = [-.04, .665, -.47], SCHRITT = .52, weich = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, misch = (a, b, t) => a + (b - a) * t; // Leib auf dem Sattel und neben dem Rad, Schrittlänge
  const bauen = function ({ lose = false, arme = false, schiebt = false } = {}) {
    const g = new T.Group(), fest = new T.Group(), leib = schiebt ? new T.Group() : fest; g.add(fest); rahmen(fest, lose);
    const ab = { t: 0, weit: 0, gang: 0, kurbel: 0, z: new T.Vector3(...SITZT), dreh: -.3 }, amLeib = (x, y, z) => { const c = Math.cos(ab.dreh), n = Math.sin(ab.dreh); return V(ab.z.x + x * c - y * n, ab.z.y + x * n + y * c, ab.z.z + z); }; // Punkt am Leib, der sich beim Absteigen bewegt
    const l = new T.LatheGeometry([[0, 0], [.13, .005], [.185, .07], [.2, .17], [.185, .29], [.15, .4], [.1, .48], [0, .51]].map(p => new T.Vector2(...p)), 32), b = teil(l, FELL, leib); b.position.set(-.24, .87, 0); b.rotation.z = -.3;
    kugel(.18, WEISS, leib, [-.085, 1.08, 0], [.66, 1.05, .68], 0).rotation.z = -.3;
    if (!arme) for (const s of [-1, 1]) arm(fest, V(-.12, 1.25, s * .12), V(.02, 1.07, s * .27), V(.135, 1.025, s * .265));
    if (!lose) { schwanz(fest, [-.38, .98, 0], 0, .8); kopf(fest).position.set(-.06, 1.6, 0); } verschmelzen(fest); let boden = 0; if (schiebt) g.add(verschmelzen(leib));
    if (lose) {
      const u = g.userData, einzeln = (name, p, bau) => { const e = new T.Group(); bau(e); verschmelzen(e); e.position.set(...p); g.add(e); return u[name] = e; };
      einzeln('schwanz', [-.38, .98, 0], e => schwanz(e, [0, 0, 0], 0, .8)); einzeln('lampe', LAMPE, e => { lampe(e, [0, 0, 0]); teil(new T.CylinderGeometry(.05, .05, .012, 24).rotateZ(Math.PI / 2), '#ffe98a', e, 0).position.x = .046; }); einzeln('klingel', KLINGEL, e => { kugel(.045, GRAU, e, [0, 0, 0], [1, .8, 1]); kugel(.012, WEISS, e, [0, .036, 0]); });
      const k = einzeln('kopf', [-.06, 1.6, 0], e => kopf(e, 0, false)), froh = new T.Group(), o = new T.Group(), augen = [-1, 1].map(s => { const a = new T.Group(); a.position.set(.276, .045, s * .125); auge(a, s, [0, 0, 0]); lachen(froh, s); return a; });
      kugel(.03, TINTE, o, [0, 0, 0], [.55, 1.15, 1], 0); o.position.set(.405, -.15, 0); k.add(froh, o, ...augen);
      u.staunen = (t, lid = 1) => { froh.visible = t < .5; o.visible = !froh.visible; o.scale.setScalar(.6 + .4 * t); for (const a of augen) a.scale.set(1, (1 + .22 * t) * Math.max(.06, lid), 1 + .16 * t); }; u.staunen(0);
      u.fuss = t => { boden = t; };
    }
    const raeder = [HINTEN, VORN].map(p => { const w = verschmelzenAnOrt(rad(p)); g.add(w); return w; }), k = verschmelzenAnOrt(kurbel()); g.add(k);
    // Beine: Oberschenkel, Unterschenkel und Fuß folgen dem Pedal
    const glied = (laenge, r) => { const e = new T.Group(); kapsel(V(0, -laenge / 2, 0), V(0, laenge / 2, 0), r, FELL, e); e.userData.laenge = laenge; g.add(verschmelzen(e)); return e; };
    const legen = (e, a, c) => { const d = c.clone().sub(a), n = d.length(); e.position.copy(a).addScaledVector(d, .5); e.scale.y = n / e.userData.laenge; e.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
    if (arme) { // Hände am Lenker (0) oder zur Seite gestreckt (1)
      const paar = [-1, 1].map(s => { const h = new T.Group(); kugel(.075, FELL, h, [0, 0, 0]); g.add(verschmelzen(h)); return { s, h, oben: glied(.26, .066), unten: glied(.2, .06) }; });
      g.userData.arme = (links, rechts) => { for (const { s, h, oben, unten } of paar) { const t = s < 0 ? links : rechts, sch = V(-.12, 1.25, s * .12), ell = V(.02, 1.07, s * .27).lerp(V(-.11, 1.28, s * .36), t), hand = V(.135, 1.025, s * .265).lerp(V(-.1, 1.3, s * .62), t); if (ab.t) { sch.copy(amLeib(.002, .4, s * .12)); const griff = s < 0 ? V(.12, 1.03, -.3) : V(.2, 1.03, -.08); ell.lerp(sch.clone().lerp(griff, .5).add(V(-.05, -.13, s * .04)), ab.w); hand.lerp(griff, ab.w); } legen(oben, sch, ell); legen(unten, ell, hand); h.position.copy(hand).addScaledVector(hand.sub(ell).normalize(), .07); } };
      g.userData.arme(0, 0);
    }
    const beine = [1, -1].map(s => { const f = new T.Group(); kugel(.075, FELL, f, [0, 0, 0], [1.65, .62, .95]); const p = pedal(); g.add(verschmelzen(f), verschmelzen(p)); return { s, f, p, oben: glied(.33, .09), unten: glied(.36, .072) }; });
    g.userData.rollen = weg => {
      for (const w of raeder) w.rotation.z = -weg / R; if (!ab.t) ab.kurbel = weg; const w = -.5 - ab.kurbel / R / 2.1; k.rotation.z = w; // beim Schieben stehen die Pedale still
      for (const { s, f, p, oben, unten } of beine) {
        const x = TRETLAGER.x + s * Math.cos(w) * KURBEL, y = TRETLAGER.y + s * Math.sin(w) * KURBEL, hu = V(-.2, .95, s * .1), kn = V(x, y + .085, s * .13), d = kn.clone().sub(hu);
        const an = s > 0 ? boden : 0, ort = V(x + .035, y + .05, s * .14); if (an) { ort.lerp(V(.02, .05, .3), an); kn.set(ort.x - .035, ort.y + .035, ort.z - .01); d.copy(kn).sub(hu); }
        if (ab.t) { // vom Pedal auf den Boden. Der rechte Fuß schwingt hinten über das Rad
          const q = ab.weit / (2 * SCHRITT) + (s > 0 ? 0 : .5), f = q - Math.floor(q), steht = f < .5, schwung = weich((f - .5) * 2), x = STEHT[0] + .03 + ab.gang * SCHRITT * (steht ? .5 - 2 * f : schwung - .5), y = .05 + (steht ? 0 : .1 * ab.gang * Math.sin(Math.PI * (f - .5) * 2)), ziel = V(x, y, STEHT[2] + s * .11);
          if (s < 0) ort.lerp(ziel, weich(ab.t / .4)); else { const t = weich((ab.t - .25) / .65), a = ort.clone(), m = V(-1.5, 2.05, -.06).sub(a.clone().add(ziel).multiplyScalar(.5)); ort.multiplyScalar((1 - t) ** 2).addScaledVector(m, 2 * t * (1 - t)).addScaledVector(ziel, t * t); }
          hu.copy(amLeib(.015, .088, s * .1)); kn.set(ort.x - .035, ort.y + .035, ort.z - s * .01); d.copy(kn).sub(hu);
        }
        const L = d.length(), k = Math.max(1, L / .672), a = .33 * k, c = .36 * k; // am Boden streckt sich das Bein
        const u = Math.atan2(d.y, d.x) + Math.acos(Math.max(-1, Math.min(1, (a * a + L * L - c * c) / (2 * a * L)))), knie = V(hu.x + a * Math.cos(u), hu.y + a * Math.sin(u), ab.t ? misch(s * .15, (hu.z + kn.z) / 2 + s * .02, ab.w) : s * .15);
        legen(oben, hu, knie); legen(unten, knie, kn); f.position.copy(ort); p.position.set(x, y, s * .155);
      }
    };
    if (schiebt) g.userData.zuFuss = (t, weit = 0, gang = 0) => {
      const w = weich((t - .1) / .85), auf = V(...SITZT).lerp(V(...STEHT), w); auf.y += .1 * Math.sin(Math.PI * w) + (t < 1 ? 0 : .018 * gang * Math.cos(weit / SCHRITT * 2 * Math.PI)); Object.assign(ab, { t, w, weit, gang, dreh: -.3 * (1 - w) - .05 * w }); ab.z.copy(auf);
      leib.rotation.z = ab.dreh + .3; leib.position.copy(amLeib(0, 0, 0)).sub(V(-.24, .87, 0).applyAxisAngle(V(0, 0, 1), ab.dreh + .3)); const u = g.userData; u.kopf.position.copy(amLeib(-.044 + .05 * w, .751, 0)); u.schwanz.position.copy(amLeib(-.166, .064, 0)); u.schwanz.rotation.z = ab.dreh + .3;
    };
    g.userData.rollen(0); return g;
  };
  bauen.verschmelzen = verschmelzen; return bauen;
  function verschmelzenAnOrt(e) { const p = e.position.clone(); e.position.set(0, 0, 0); verschmelzen(e); e.position.copy(p); return e; }
})();
