/* Das Fahrrad der Übung „Das verkehrssichere Fahrrad“, flach gezeichnet: von der Seite, von vorn und von hinten.
   500 Einheiten sind ein Meter, y = 0 ist der Boden, von der Seite fährt es nach rechts (die Kette sitzt rechts, also zum Betrachter).
   Jedes Teil, das die SuS anbringen, ist eine Gruppe mit data-teil. Vorschriften: StVZO §§ 64a, 65, 67 (nachgelesen 26.12.2026)
     klingel, bremse-v, bremse-h, scheinwerfer, ruecklicht      Funktionsteile
     weiss (vorn), rot (hinten), speichen-h und speichen-v (gelb, je Rad zwei um 180 Grad versetzt), pedale (gelb, nach vorn und hinten)      Reflektoren
     weiss-s, rot-s      dieselben Reflektoren in der Ansicht von der Seite
     traeger, bleche, staender      nützlich, aber nicht vorgeschrieben */
(function (global) {
  'use strict';
  const I = '#12303f', B = '#2f93d6', B2 = '#1f78b8', GR = '#cfd8dd', GR2 = '#9fb0b9', D = '#39464f', GE = '#ffc414', RO = '#e2262f', W = '#ffffff';
  const f = n => +n.toFixed(1), pol = (x, y, r, w) => [f(x + r * Math.cos(w * Math.PI / 180)), f(y - r * Math.sin(w * Math.PI / 180))];
  // Rohr mit Umriss: erst dunkel und breit, dann farbig darüber
  const rohr = (d, b, farbe, rand = 5) => `<path d="${d}" fill="none" stroke="${I}" stroke-width="${b + 2 * rand}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${farbe}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const form = (d, farbe, b = 5) => `<path d="${d}" fill="${farbe}" stroke="${I}" stroke-width="${b}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const kreis = (x, y, r, farbe, b = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${farbe}" stroke="${I}" stroke-width="${b}"/>`;
  const kasten = (x, y, b, h, r, farbe, rand = 5, dreh = 0) => `<rect x="${f(x - b / 2)}" y="${f(y - h / 2)}" width="${b}" height="${h}" rx="${r}" fill="${farbe}" stroke="${I}" stroke-width="${rand}"${dreh ? ` transform="rotate(${dreh} ${x} ${y})"` : ''}/>`;
  const teil = (name, inhalt) => `<g data-teil="${name}">${inhalt}</g>`;
  const bogen = (x, y, r, a, b) => { const [p, q] = pol(x, y, r, a), [s, t] = pol(x, y, r, b); return `M${p} ${q}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${s} ${t}`; };

  // ---------- Bildchen der einzelnen Teile, auch für die Werkzeugwand. Mitte bei 0/0
  const klingel = `<path d="M-13 17H13" stroke="${I}" stroke-width="13" stroke-linecap="round"/>${form('M-29 10A29 27 0 0 1 29 10Z', '#e7edf0')}${form('M20-6Q34-12 40-2', 'none', 7)}<path d="M-15-1Q-11-9-3-11" stroke="${W}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const scheinwerfer = `${form('M-34 0C-34-14-14-29 12-31V31C-14 29-34 14-34 0Z', GR)}${form('M12-33Q30 0 12 33Z', '#fff3b8')}<path d="M17-15Q22-4 20 8" stroke="${W}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const ruecklicht = `${form('M16-22H4Q-22-20-24 0-22 20 4 22H16Z', RO)}${form('M16-24H26V24H16Z', D)}<path d="M-13-5Q-9-13-1-14" stroke="#ff9a9a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const bremse = `${form('M-24-26Q-34 4-19 30L-9 27Q-17 2-11-21Z', GR)}${form('M24-26Q34 4 19 30L9 27Q17 2 11-21Z', GR)}<path d="M-18-24H22" stroke="${I}" stroke-width="6" stroke-linecap="round"/>${kasten(-15, 8, 12, 27, 4, D, 4)}${kasten(15, 8, 12, 27, 4, D, 4)}`;
  // Bremse am Rad, von der Seite: Bremsarm und Bremsklotz auf der Felge
  const klotz = `${form('M-8-40Q-14-10-9 14L9 14Q14-10 8-40Z', GR)}${kasten(0, 8, 44, 19, 6, D)}${kreis(0, -30, 4, GR2, 3)}`;
  const strahler = farbe => ({ weiss: kasten(0, 0, 58, 26, 8, W), rot: kasten(0, 0, 58, 40, 10, RO), speiche: kasten(0, 0, 22, 54, 9, GE), pedal: kasten(0, 0, 46, 17, 4, GE, 4) })[farbe] + (farbe === 'weiss' || farbe === 'rot' ? `<path d="M-19-${farbe === 'rot' ? 9 : 4}H19M-19 ${farbe === 'rot' ? 9 : 5}H19" stroke="${farbe === 'rot' ? '#ff8d8d' : GR}" stroke-width="3.5" stroke-linecap="round"/>` : '');
  const an = (x, y, k, b, dreh = 0) => `<g transform="translate(${x} ${y})${dreh ? ` rotate(${dreh})` : ''} scale(${k})">${b}</g>`;

  // ---------- Von der Seite
  const H = [-250, -165], V = [262, -165], T = [-28, -150], R = 165;
  const ORTE = { klingel: [116, -520], 'bremse-v': [197, -289], 'bremse-h': [-168, -281], scheinwerfer: [262, -424], ruecklicht: [-399, -372] };
  const rad = ([x, y], r1) => { let s = `<circle cx="${x}" cy="${y}" r="${R - 13}" fill="none" stroke="${I}" stroke-width="26"/><circle cx="${x}" cy="${y}" r="${R - 13}" fill="none" stroke="${D}" stroke-width="17"/><circle cx="${x}" cy="${y}" r="${R - 32}" fill="none" stroke="${I}" stroke-width="15"/><circle cx="${x}" cy="${y}" r="${R - 32}" fill="none" stroke="#eef2f4" stroke-width="8"/>`;
    for (let i = 0; i < 20; i++) { const a = i * 18, [p, q] = pol(x, y, 14, a + (i % 2 ? 62 : -62)), [u, v] = pol(x, y, R - 39, a); s += `<path d="M${p} ${q}L${u} ${v}" stroke="#8b9ba5" stroke-width="2.4"/>`; }
    return s + kreis(x, y, r1, GR); };
  const blech = ([x, y], a, b) => rohr(bogen(x, y, R + 15, a, b), 11, B);
  // ring: weiße Reflexstreifen an den Reifen, die andere erlaubte Lösung statt der Speichenreflektoren
  const ring = [H, V].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${R - 13}" fill="none" stroke="${W}" stroke-width="7"/>`).join('');
  function seite({ ohne = [], ringe = false } = {}) {
    const da = (n, s) => ohne.includes(n) ? '' : teil(n, s), sp = [[128, 308], [92, 272]], speiche = ([x, y], a) => { const [p, q] = pol(x, y, 88, a); return an(p, q, .72, strahler('speiche'), 90 - a); };
    return rad(H, 17) + rad(V, 15) + (ringe ? teil('ringe', ring) : '')
      + ['speichen-h', 'speichen-v'].map((n, i) => ringe ? '' : da(n, sp[i].map(a => speiche([H, V][i], a)).join(''))).join('')
      + da('staender', rohr('M-74-150L-112-8', 9, D, 4) + rohr('M-112-8L-130-5', 9, D, 4))
      + da('bleche', blech(H, 40, 196) + blech(V, 28, 138) + rohr(`M${H}L${pol(...H, R + 14, 172)}`, 4, GR, 3) + rohr(`M${V}L${pol(...V, R + 14, 40)}`, 4, GR, 3))
      + da('traeger', rohr(`M${H}L-330-372`, 6, GR, 4) + rohr('M-250-165L-268-372', 6, GR, 4) + rohr('M-376-374H-196L-118-352', 9, GR, 4))
      + da('ruecklicht', an(...ORTE.ruecklicht, .8, ruecklicht)) + da('rot-s', kasten(-437, -206, 13, 40, 4, RO, 4, 8))
      // Hinterbau, Kette, Rahmen
      + `<path d="M-250-192L-28-196M-250-138L-28-104" stroke="${I}" stroke-width="8" stroke-dasharray="7 4"/>` + kreis(-250, -165, 27, GR2, 4)
      + rohr(`M${H}L${T}`, 13, B) + rohr(`M${H}L-104-368`, 12, B) + kreis(...H, 11, GR, 4)
      + da('bremse-h', `<path d="M-146-310C-60-352 60-424 112-456S96-486 76-489" fill="none" stroke="${I}" stroke-width="5"/>` + form('M60-483Q30-470 22-446L33-441Q44-461 72-471Z', GR) + an(...ORTE['bremse-h'], .95, klotz, 36))
      + rohr('M-101-380L-120-438', 13, GR) + form('M-196-446C-196-468-168-470-140-462-110-458-70-462-48-454-40-446-52-438-72-438-104-434-124-424-148-422-178-422-196-430-196-446Z', D)
      + rohr(`M${T}L-104-392`, 20, B) + rohr('M-98-368L160-398', 20, B) + rohr(`M${T}L172-356`, 23, B)
      // Lenker mit Gabel
      + rohr(`M176-330C196-250 226-196 ${V}`, 17, B) + rohr('M146-428L176-336', 27, B) + kreis(...V, 11, GR, 4)
      + da('bremse-v', `<path d="M216-326C262-390 226-486 172-500" fill="none" stroke="${I}" stroke-width="5"/>` + form('M150-502Q186-520 200-492L191-484Q180-502 156-490Z', GR) + an(...ORTE['bremse-v'], .95, klotz, -28))
      + rohr('M147-430L134-476', 15, GR) + rohr('M134-478C160-500 146-512 116-502L78-494', 13, GR) + rohr('M80-494L26-482', 20, D)
      + da('klingel', an(...ORTE.klingel, .82, klingel, -8))
      + da('weiss-s', rohr('M190-362L226-370', 6, GR, 4) + kasten(230, -371, 11, 30, 4, W, 4)) + rohr('M176-392L236-420', 8, GR, 4) + da('scheinwerfer', an(...ORTE.scheinwerfer, .95, scheinwerfer))
      // Tretlager und Pedale (das hintere zuerst, es liegt im Bild oben)
      + kreis(...T, 47, GR, 5) + kreis(...T, 34, W, 4) + rohr('M-28-150L-4-226', 12, GR2) + kasten(0, -230, 70, 19, 5, D) + rohr('M-28-150L-52-74', 14, GR) + kreis(...T, 12, GR2, 4) + kasten(-56, -68, 74, 21, 5, D);
  }

  // ---------- Von vorn und von hinten. links und rechts im Bild
  const FRONT = { scheinwerfer: [0, -424], weiss: [0, -362], pl: [-101, -92], pr: [101, -208] }, HECK = { ruecklicht: [0, -374], rot: [0, -272], pl: [-101, -208], pr: [101, -92] };
  const reifen = `<rect x="-19" y="-330" width="38" height="330" rx="19" fill="${D}" stroke="${I}" stroke-width="5"/><path d="M-7-312V-18M7-312V-18" stroke="${I}" stroke-width="2.5" stroke-dasharray="9 6"/>`;
  const tritt = o => ['pl', 'pr'].map(k => { const [x, y] = o[k], s = Math.sign(x); return rohr(`M${s * 34}-150L${s * 44} ${y}`, 12, GR2) + rohr(`M${s * 44} ${y}H${s * 62}`, 8, GR, 4) + kasten(x, y, 72, 30, 6, D); }).join('') + rohr('M-34-150H34', 16, B);
  const gelb = o => ['pl', 'pr'].map(k => an(...o[k], 1, strahler('pedal'))).join('');
  const lenker = (vorn) => rohr('M0-440V-478', 17, GR) + rohr('M-146-496C-90-496-70-478 0-478S90-496 146-496', 13, GR) + rohr('M-146-496L-178-492', 22, D) + rohr('M146-496L178-492', 22, D) + (vorn ? form('M-128-488Q-150-474-178-470L-180-459Q-140-460-118-482Z', GR) + form('M128-488Q150-474 178-470L180-459Q140-460 118-482Z', GR) : '');
  function vorn({ ohne = [] } = {}) {
    const da = (n, s) => ohne.includes(n) ? '' : teil(n, s);
    return tritt(FRONT) + reifen + rohr('M-33-165V-318Q-33-338 0-338T33-318V-165', 14, B) + rohr('M-44-165H44', 9, GR, 4) + form('M-29-262V-330Q-29-352 0-352T29-330V-262L20-262V-318H-20V-262Z', B)
      + kasten(-25, -296, 13, 40, 5, GR, 4) + kasten(25, -296, 13, 40, 5, GR, 4) + rohr('M0-345V-440', 26, B) + lenker(true) + an(-66, -512, .8, klingel)
      + da('weiss', an(...FRONT.weiss, 1, strahler('weiss'))) + kreis(...FRONT.scheinwerfer, 38, GR) + kreis(...FRONT.scheinwerfer, 28, '#fff3b8', 4) + da('pedale', gelb(FRONT));
  }
  function hinten({ ohne = [] } = {}) {
    const da = (n, s) => ohne.includes(n) ? '' : teil(n, s);
    return lenker(false) + an(66, -512, .8, klingel) + tritt(HECK) + reifen + rohr('M-40-165L-26-352M40-165L26-352', 12, B) + rohr('M-50-165H50', 9, GR, 4) + form('M-29-206V-326Q-29-350 0-350T29-326V-206Z', B)
      + rohr('M-48-172L-60-390M48-172L60-390', 7, GR, 4) + rohr('M0-396V-440', 14, GR) + form('M-62-452Q-60-474 0-476T62-452Q60-430 26-428H-26Q-60-430-62-452Z', D) + rohr('M-68-392H68', 11, GR, 4)
      + kasten(...HECK.ruecklicht, 62, 38, 12, RO) + `<path d="M-18-382Q-10-387 2-387" stroke="#ff9a9a" stroke-width="5" fill="none" stroke-linecap="round"/>` + da('rot', an(...HECK.rot, .92, strahler('rot'))) + da('pedale', gelb(HECK));
  }
  const bild = (inhalt, kasten, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kasten.join(' ')}" ${extra}>${inhalt}</svg>`;
  global.RadlFahrradBild = { seite, vorn, hinten, bild, ORTE, FRONT, HECK, H, V, MASSE: { seite: [-450, -565, 910, 580], vorn: [-215, -560, 430, 575] },
    TEILE: { klingel, scheinwerfer, ruecklicht, 'bremse-v': bremse, 'bremse-h': bremse, weiss: strahler('weiss'), rot: strahler('rot'), speichen: an(-22, 0, 1, strahler('speiche'), 24) + an(22, 0, 1, strahler('speiche'), 24), pedale: an(0, -16, 1, strahler('pedal')) + an(0, 16, 1, strahler('pedal')) } };
})(window);
