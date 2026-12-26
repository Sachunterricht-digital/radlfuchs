/* Der Fuchs auf dem Fahrrad von der Seite. Körper und Rahmen sind gemalt (bilder/fuchs-rad.webp),
   Speichen, Kurbel und Beine zeichnet der Code, damit er wirklich tritt und an der Ampel den Fuß absetzt. */
(function (global) {
  'use strict';
  const B = 530, H = 495;                                  // Maße des Bildes
  const HINTEN = [122, 387], VORN = [416, 387], TRETLAGER = [237, 390];
  const TINTE = '#12303f', FELL = '#fb930f', FELL2 = '#e57f08', BLAU = '#1d86cc', BLAU2 = '#4fa9e2', GRAU = '#c9d1d6';
  const KURBEL = 43, BODEN = 474;

  function strich(c, pts, w, farbe) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]);
    c.lineWidth = w; c.strokeStyle = farbe; c.stroke();
  }
  function rohr(c, a, b, w) { strich(c, [a, b], w + 4, TINTE); strich(c, [a, b], w, BLAU); const n = [-(b[1] - a[1]), b[0] - a[0]], l = Math.hypot(n[0], n[1]) / (w * 0.22) * (n[1] > 0 ? -1 : 1); strich(c, [[a[0] + n[0] / l, a[1] + n[1] / l], [b[0] + n[0] / l, b[1] + n[1] / l]], w * 0.2, BLAU2); }
  function speichen(c, [x, y], winkel) {
    c.save(); c.translate(x, y); c.rotate(winkel);
    for (let i = 0; i < 18; i++) {
      const t = i * Math.PI / 9, k = t + (i % 2 ? 0.35 : -0.35);
      strich(c, [[6 * Math.cos(k), 6 * Math.sin(k)], [72 * Math.cos(t), 72 * Math.sin(t)]], 1.2, '#4d5d69');
    }
    for (const s of [-1, 1]) { c.fillStyle = TINTE; c.fillRect(s * 48 - 7, -14, 14, 28); c.fillStyle = '#ffc414'; c.fillRect(s * 48 - 5, -12, 10, 24); }
    c.restore();
  }
  function pedal(c, [x, y], fern) {
    c.fillStyle = TINTE; c.beginPath(); c.roundRect(x - 22, y - 6, 44, 12, 4); c.fill();
    if (!fern) { c.fillStyle = '#46545d'; c.beginPath(); c.roundRect(x - 19, y - 3.5, 38, 7, 2); c.fill(); }
    c.fillStyle = '#ffc414'; c.fillRect(x - 19, y - 3.5, 4.5, 7); c.fillRect(x + 14.5, y - 3.5, 4.5, 7);
  }
  // Bein aus zwei Gliedern, das Knie zeigt nach vorn
  function bein(c, huefte, knoechel, fell, strecken) {
    const dx = knoechel[0] - huefte[0], dy = knoechel[1] - huefte[1], d = Math.hypot(dx, dy);
    let a = 86, b = 92; if (d > a + b - 3) { const f = (d + 3) / (a + b); a *= f; b *= f; }
    const cosA = (a * a + d * d - b * b) / (2 * a * d), w = Math.atan2(dy, dx) - Math.acos(Math.max(-1, Math.min(1, cosA)));
    const knie = [huefte[0] + a * Math.cos(w), huefte[1] + a * Math.sin(w)], [x, y] = knoechel;
    const fuss = () => { c.beginPath(); c.moveTo(x - 14, y - 4); c.quadraticCurveTo(x - 17, y + 15, x - 8, y + 15); c.lineTo(x + 32, y + 15); c.quadraticCurveTo(x + 42, y + 14, x + 39, y + 5); c.quadraticCurveTo(x + 34, y - 6, x + 12, y - 8); c.closePath(); };
    const glieder = (mehr, farbe) => { strich(c, [huefte, knie], 38 + mehr, farbe); strich(c, [knie, [x, y]], 29 + mehr, farbe); };
    glieder(5, TINTE); fuss(); c.lineWidth = 5; c.strokeStyle = TINTE; c.stroke();
    glieder(0, fell); fuss(); c.fillStyle = fell; c.fill();
    for (const [u, v] of [[23, 5], [31, 6]]) { c.beginPath(); c.moveTo(x + u, y + v - 4); c.quadraticCurveTo(x + u + 4, y + v + 1, x + u + 1, y + v + 6); c.lineWidth = 2; c.strokeStyle = TINTE; c.stroke(); }
    return knie;
  }

  const HALS = 151, MITTE = 236; // darunter bleibt das Bild, wenn der Kopf sich dreht
  function koerper(c, bild, koepfe, blick) {
    if (!koepfe || Math.abs(blick) < 0.02) { c.drawImage(bild, 0, 0, B, H); return; }
    const k = bild.naturalWidth / B; c.drawImage(bild, 0, HALS * k, B * k, (H - HALS) * k, 0, HALS, B, H - HALS);
    // Drehen wie eine Karte: der alte Kopf wird schmaler, der neue wieder breit
    const b = Math.abs(blick), neu = b > 0.5, breite = 0.8 + 0.2 * Math.abs(Math.cos(b * Math.PI));
    c.save(); c.translate(MITTE, 0); c.scale(breite, 1); c.translate(-MITTE, 0);
    if (neu) c.drawImage(blick < 0 ? koepfe.links : koepfe.rechts, 130, 10, 220, 165);
    else c.drawImage(bild, 0, 0, B * k, (HALS + 1) * k, 0, 0, B, HALS + 1);
    c.restore();
  }

  /* rad: Drehwinkel der Räder, kurbel: Winkel der Kurbel, fuss: 0 auf dem Pedal bis 1 auf dem Boden,
     blick: -1 schaut nach links (von uns weg), 0 nach vorn, 1 nach rechts (zu uns), dazwischen dreht er den Kopf */
  function zeichne(c, bild, { rad = 0, kurbel = -1.1, fuss = 0, blick = 0, koepfe = null }) {
    c.lineCap = c.lineJoin = 'round';
    speichen(c, HINTEN, rad); speichen(c, VORN, rad + 0.6);
    const nah = [TRETLAGER[0] + KURBEL * Math.cos(kurbel), TRETLAGER[1] + KURBEL * Math.sin(kurbel)];
    const fern = [2 * TRETLAGER[0] - nah[0], 2 * TRETLAGER[1] - nah[1]];
    // ferne Seite
    strich(c, [TRETLAGER, fern], 11, TINTE); strich(c, [TRETLAGER, fern], 7, '#a3adb3'); pedal(c, fern, true);
    bein(c, [197, 244], [fern[0] - 9, fern[1] - 21], FELL2);
    // Rahmen hinter dem nahen Bein
    rohr(c, HINTEN, TRETLAGER, 7); rohr(c, [212, 300], [362, 255], 11); rohr(c, [204, 292], [235, 384], 12); rohr(c, [372, 261], [241, 386], 12);
    // Rumpf unter dem Oberschenkel
    c.beginPath(); c.moveTo(196, 222); c.lineTo(250, 236); c.quadraticCurveTo(254, 256, 236, 268); c.quadraticCurveTo(222, 276, 205, 270); c.closePath();
    c.lineWidth = 5; c.strokeStyle = TINTE; c.stroke(); c.fillStyle = FELL; c.fill();
    koerper(c, bild, koepfe, blick);
    // Kettenblatt und nahe Kurbel
    c.beginPath(); c.arc(...TRETLAGER, 22.5, 0, 7); c.lineWidth = 10; c.strokeStyle = TINTE; c.stroke(); c.lineWidth = 6.5; c.strokeStyle = GRAU; c.stroke();
    for (let i = 0; i < 5; i++) { const t = kurbel + i * Math.PI * 0.4; strich(c, [TRETLAGER, [TRETLAGER[0] + 19 * Math.cos(t), TRETLAGER[1] + 19 * Math.sin(t)]], 3.5, '#8b979f'); }
    strich(c, [TRETLAGER, nah], 11, TINTE); strich(c, [TRETLAGER, nah], 7, GRAU);
    c.beginPath(); c.arc(...TRETLAGER, 6, 0, 7); c.fillStyle = GRAU; c.fill(); c.lineWidth = 2; c.strokeStyle = TINTE; c.stroke();
    pedal(c, nah);
    // nahes Bein, beim Warten steht der Fuß auf dem Boden
    const auf = [nah[0] - 9, nah[1] - 21], ab = [206, BODEN - 15], f = fuss * fuss * (3 - 2 * fuss);
    const ziel = [auf[0] + (ab[0] - auf[0]) * f - 26 * Math.sin(Math.PI * f), auf[1] + (ab[1] - auf[1]) * f];
    const huefte = [184, 243];
    bein(c, huefte, ziel, FELL);
    c.beginPath(); c.ellipse(179, 236, 21, 20, 0.3, 0, 7); c.fillStyle = FELL; c.fill();   // Übergang zum Rumpf
  }
  global.RadlFuchsRad = { zeichne, B, H, RADIUS: 89 };
})(window);
