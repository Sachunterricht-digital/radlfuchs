/* Die 13 Stationen: Name, Aufgabe, Platz der Nummer (x, y), Platz des Fuchses
   (steht bei fx, fy; blick -1 = zeigt nach links) und Haltepunkt auf der Straße.
   nah: eigener Ausschnitt [x, y, Breite, Höhe] für die Nahansicht, sonst wird er berechnet. */
(function (global) {
  'use strict';
  global.RadlStationen = [
    { nr: 1, name: 'Freies Feld', text: 'Stell Fahrzeuge, Ampeln und Schilder auf die Kreuzung und lass sie losfahren.', x: 178, y: 170, fx: 228, fy: 226, blick: -1, halt: [['feld+', 200, 249]], fertig: true },
    { nr: 2, name: 'Los geht’s!', text: 'Du willst mit dem Rad auf die Straße. Worauf achtest du, bevor du losfährst?', x: 249, y: 622, fx: 287, fy: 652, blick: -1, halt: [['kw-', 252, 590], ['kw+', 232, 590]] },
    { nr: 3, name: 'Da steht was im Weg', text: 'Eine Baustelle versperrt deine Seite. Wie kommst du sicher vorbei?', x: 460, y: 564, fx: 508, fy: 572, blick: -1, halt: [['k2+', 382, 590], ['k2-', 486, 590]] },
    { nr: 4, name: 'Rechts vor Links', text: 'An dieser Kreuzung stehen keine Schilder. Wer darf zuerst fahren?', x: 360, y: 552, fx: 405, fy: 572, blick: -1, halt: [['k2-', 372, 590], ['k2+', 353, 590]] },
    { nr: 5, name: 'Achte aufs Schild!', text: 'An der Einmündung steht ein Schild. Wer muss hier warten?', x: 292, y: 436, fx: 225, fy: 480, blick: 1, halt: [['m2+', 282, 395], ['m2-', 284, 395]] },
    { nr: 6, name: 'Rot, Gelb, Grün', text: 'Mal regelt die Ampel den Verkehr, mal die Polizei. Wann darfst du fahren?', x: 652, y: 438, fx: 699, fy: 486, blick: -1, halt: [['ost1-', 662, 395], ['ost1+', 662, 395]] },
    { nr: 7, name: 'Rechts um die Ecke', text: 'Du willst nach rechts abbiegen. Was machst du vorher und auf wen achtest du?', x: 626, y: 592, fx: 671, fy: 640, blick: -1, halt: [['lss-', 590, 640], ['lss+', 590, 632]] },
    { nr: 8, name: 'Der Weg nach links', text: 'Links abbiegen ist schwierig. Was machst du alles der Reihe nach?', x: 110, y: 434, fx: 156, fy: 479, blick: -1, halt: [['west+', 62, 395], ['west-', 66, 395]] },
    { nr: 9, name: 'Achtung, Fußgänger!', text: 'Am Zebrastreifen möchte jemand über die Straße gehen. Was machst du?', x: 440, y: 434, fx: 486, fy: 484, blick: -1, halt: [['m3-', 482, 395], ['m3+', 480, 395]] },
    { nr: 10, name: 'Einmal im Kreis', text: 'Du fährst auf den Kreisverkehr zu. Wer hat Vorfahrt?', x: 590, y: 122, fx: 694, fy: 88, blick: -1, halt: [['oben-', 690, 122], ['oben+', 684, 122]] },
    { nr: 11, name: 'Augen auf am Radweg', text: 'Am Radweg steht ein blaues Schild mit einem Fahrrad. Wo fährst du jetzt?', x: 87, y: 99, fx: 42, fy: 146, blick: 1, halt: [['rad-', 122, 160]], nah: [0, 20, 540, 300] },
    { nr: 12, name: 'Siehst du mich?', text: 'Der Lastwagen will rechts abbiegen. Kann dich der Mensch am Steuer sehen?', x: 716, y: 364, fx: 763, fy: 364, blick: -1, halt: [['ost1-', 716, 395], ['ost1+', 712, 395]] },
    { nr: 13, name: 'Übungsfahrt', text: 'Jetzt kommt alles zusammen. Fahr eine Runde durch die Stadt.', x: 222, y: 362, fx: 270, fy: 366, blick: -1, halt: [['m1-', 216, 395], ['m1+', 214, 395]] }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
