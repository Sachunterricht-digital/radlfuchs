/* Einstieg in die Kleine Übung „Das verkehrssichere Fahrrad“: Der Fuchs fährt stolz über den leeren Platz, die Lampe fällt ab, er hält an und wundert sich.
   Baut auf szene.js und strasse.js auf. Alles hängt nur von der Zeit t in Sekunden ab, stand(t) stellt das Bild ein. Kein Sturz, kein Verkehr.
   Am Ende steht die Kamera genau seitlich, dort übernimmt das gezeichnete Fahrrad der Übung. */
(function (global) {
  'use strict';
  const T = global.THREE, P = global.RadlStrasse.MASSE.PLATZ, SPUR = P.z + 1.2, HALT = 1.2;  // hier steht der Fuchs am Ende
  const V0 = 3.1, BREMST = 2.75, STEHT = 3.95, LOS = 2.05, KLINGEL = 5.05, LANG = 7.1, ROLLT = 2.35;        // m/s und Sekunden
  const klemm = (t, a = 0, b = 1) => Math.max(a, Math.min(b, t)), weich = t => { t = klemm(t); return t * t * (3 - 2 * t); }, zu = (t, a, b) => weich((t - a) / (b - a)), misch = (a, b, t) => a + (b - a) * t;
  const WEG = HALT - V0 * (STEHT - BREMST) / 2;                                                // hier beginnt er zu bremsen
  const ort = t => t < BREMST ? WEG - V0 * (BREMST - t) : t < STEHT ? WEG + V0 * (t - BREMST) - V0 * (t - BREMST) ** 2 / (2 * (STEHT - BREMST)) : HALT;
  // Wurf mit Aufprallern: Höhe über dem Boden, k = Rest der Geschwindigkeit nach jedem Aufprall
  function huepfen(t, h, k, boden) { const g = 9.81; let v = 0, y = h - boden, u = t; for (let i = 0; i < 6; i++) { const d = (v + Math.sqrt(v * v + 2 * g * y)) / g; if (u < d) return boden + y + v * u - g * u * u / 2; u -= d; v = (i ? v : Math.sqrt(2 * g * (h - boden))) * k; y = 0; if (v < .25) break; } return boden; }

  class Platzfahrt extends global.RadlStrasse {
    // ende: wo das Fahrrad am Schluss im Bild steht, damit es genau unter dem gezeichneten liegt (Bildmitte von der Radmitte und vom Boden aus in Metern, halb = halbe Bildhöhe in Metern, unten = so viele Pixel bleiben unten übrig, damit die Kamera nie unter den Boden gerät)
    constructor(ziel, ende = { x: .346, y: .44, halb: .9256, unten: 0 }) { super(ziel, { ende }); this.auto.visible = false; this.beleuchten(0, P.z); this.r.shadowMap.autoUpdate = true; }
    fuchsBauen() { this.fuchs = global.RadlFuchsRaum({ lose: true }); this.szene.add(this.fuchs); }
    anfang() { this.lampeAb = this.fuchs.userData.lampe.position.clone(); this.klingelAb = this.fuchs.userData.klingel.position.clone(); this.stand(0); }
    stand(t) {
      const f = this.fuchs, u = f.userData, x = ort(t), steht = zu(t, STEHT - .25, STEHT + .2), schreck = zu(t, LOS + .55, LOS + .8);
      const tritt = 1 - zu(t, BREMST - .15, BREMST + .1);
      f.position.set(x, .06, SPUR); f.rotation.set(steht * .1 + Math.sin(t * 5.2) * .012 * tritt, 0, -.02 * zu(t, BREMST, BREMST + .3) * (1 - steht)); u.fuss(steht); u.rollen(x + 20);
      // Kopf: stolz erhoben, dann Blick zur Lampe, am Ende fragend in die Kamera
      const zurLampe = zu(t, STEHT - .35, STEHT) * (1 - zu(t, KLINGEL + .35, KLINGEL + .7)), kamera = zu(t, KLINGEL + .4, KLINGEL + .75), lid = 1 - Math.max(...[1.1, STEHT + .5, KLINGEL + 1].map(z => Math.max(0, 1 - Math.abs(t - z) / .09)));
      u.kopf.rotation.set(kamera * .26 + Math.sin(t * 2.6) * .05 * tritt, -zurLampe * .75 - kamera * 1.25, .16 * (1 - schreck) - zurLampe * .42 + kamera * .02, 'YXZ');
      u.kopf.position.y = 1.6 + .02 * (1 - schreck) + Math.sin(t * 9) * .006 * tritt; u.staunen(schreck, lid);
      u.schwanz.rotation.set(Math.sin(t * 5.2) * .22 * tritt, 0, misch(-.12, .38, steht));
      // Lampe: wackelt, löst sich, fällt nach rechts und bleibt vor dem Fuchs liegen
      const L = u.lampe, A = this.lampeAb, w = zu(t, 1.35, LOS) * Math.sin(t * 34) * .22;
      if (t < LOS) { L.position.copy(A); L.rotation.set(0, 0, w - zu(t, LOS - .3, LOS) * .5); }
      else { const d = t - LOS, r = Math.min(d, ROLLT), weit = 3.7 * (r - r * r / (2 * ROLLT)); L.position.set(ort(LOS) + A.x + weit - x, huepfen(d, A.y + .06, .42, .07) - .06, A.z + .95 * (1 - Math.exp(-d * 1.7))); L.rotation.set(0, -.5 * r / ROLLT, -.5 - weit * 2.9); this.gerade(L, f); }
      const K = u.klingel, B = this.klingelAb, e = t - KLINGEL;
      if (e < 0) { K.position.copy(B); K.rotation.z = 0; } else { K.position.set(B.x + .42 * (1 - Math.exp(-e * 2.2)), huepfen(e, B.y + .06, .5, .035) - .06, B.z + .42 * (1 - Math.exp(-e * 2))); K.rotation.z = -e * 5; this.gerade(K, f); }
      // Kamera: fährt schräg vorn mit, dreht dann zur reinen Seitenansicht
      const q = zu(t, LOS + .3, STEHT + .5), mit = misch(x + .55, HALT + .3, q);
      const n = zu(t, LANG - .95, LANG), Z = this.opt.ende;                                       // zuletzt nah an das Fahrrad heran
      this.sehen({ x: misch(mit, HALT + Z.x, n), y: misch(misch(1.04, .97, q), Z.y, n), z: SPUR, az: misch(46, 0, q), el: misch(misch(9, 4, q), 0, n), halb: misch(misch(1.2, 1.27, q), Z.halb, n), fov: 26, breit: misch(this.b / this.h < .6 ? 1.12 : 1.35, .01, n) }, Z.unten * n);
    }
    gerade(teil, f) { teil.position.applyAxisAngle(new T.Vector3(1, 0, 0), -f.rotation.x); } // Fuchs lehnt sich zur Seite, das Teil liegt trotzdem auf dem Boden
  }
  global.RadlPlatzfahrt = Platzfahrt; Platzfahrt.LANG = LANG; Platzfahrt.KLAENGE = { plumps: LOS + .4, pling: KLINGEL + .46 };
})(window);
