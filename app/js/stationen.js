/* Die 14 Stationen: Name, Platz der Nummer (x, y), Platz des Fuchses
   (Füße bei fx, fy, immer neben der Fahrbahn und nie über einer anderen Nummer; blick -1 = zeigt nach links) und Haltepunkt auf der Straße.
   abbieger: wer in der Nahansicht vorbeikommt und abbiegt: [Fahrzeug, Weg, x, y des Starts außerhalb des Bildes].
   nah: eigener Ausschnitt [x, y, Breite, Höhe] für die Nahansicht, sonst wird er berechnet.
   seite: eigene Seite der Station, ein Tipp auf die Station öffnet sie. Fehlt sie, steht unten „Wird noch gebaut“.
   blatt: Name der PDF in app/blaetter, immer das Blatt. Die Lösung heißt genauso mit „Loesung“ statt „Arbeitsblatt“ und steht nur auf der Übersichtsseite. RadlBlatt.url(blatt) gibt die Adresse für Link und QR-Code.
   blattKommt: true, solange die PDF noch nicht öffentlich liegt. Dann hängt das Brett schon da, der QR-Code ist ein blasses Muster und auf der Übersicht steht „Kommt bald“. Liegt die PDF auf main, die Angabe löschen.
   text: neutrale Zeile zum Thema. Die Inhalte der Übungen sind noch nicht bestimmt, hier nichts vorwegnehmen. */
(function (global) {
  'use strict';
  const ADRESSE = 'https://sachunterricht-digital.github.io/radlfuchs/app/'; // Hier liegt die App öffentlich. Nach einem Umzug nur diese Zeile ändern
  global.RadlBlatt = {
    online: true, // Die Blätter liegen öffentlich. Bei false ist der QR-Code ein blasses Muster und „Hier öffnen“ fehlt
    da(st) { return this.online && !st.blattKommt; }, // Ist das Blatt dieser Station schon öffentlich?
    url(datei) { // Liegt die Seite selbst im Netz, gilt ihre eigene Adresse. ADRESSE gilt für die Vorschau und beim Öffnen vom Rechner
      const imNetz = /^https?:$/.test(location.protocol) && !/claude/.test(location.hostname); return new URL('blaetter/' + datei, imNetz ? location.href : ADRESSE).href;
    }
  };
  global.RadlStationen = [
    { nr: 1, name: 'Freies Feld', text: 'Hier übst du frei', x: 178, y: 170, fx: 235, fy: 238, blick: -1, halt: [['feld+', 200, 249]], seite: 'freies-feld.html' },
    { nr: 2, name: 'Losfahren', text: 'Sicher auf die Straße', x: 249, y: 622, fx: 287, fy: 664, blick: -1, halt: [['kw-', 252, 590], ['kw+', 232, 590]], seite: 'losfahren.html', blatt: 'Losfahren-Arbeitsblatt.pdf' },
    { nr: 3, name: 'Hindernisse', text: 'Sicher daran vorbei', x: 460, y: 564, fx: 515, fy: 569, blick: -1, halt: [['k2+', 382, 590], ['k2-', 486, 590]], seite: 'hindernisse.html', blatt: 'Hindernisse-Arbeitsblatt.pdf' },
    { nr: 4, name: 'Rechts vor Links', text: 'Kreuzungen ohne Schilder', x: 360, y: 552, fx: 408, fy: 569, blick: -1, halt: [['k2-', 372, 590], ['k2+', 353, 590]], seite: 'rechts-vor-links.html', blatt: 'Rechts-vor-Links-Arbeitsblatt.pdf' },
    { nr: 5, name: 'Straßenschilder 1', text: 'Gefahr, Verbot und Vorfahrt', x: 292, y: 436, fx: 218, fy: 492, blick: 1, halt: [['m2+', 282, 395], ['m2-', 284, 395]], seite: 'strassenschilder.html', blatt: 'Strassenschilder-1-Arbeitsblatt.pdf' },
    { nr: 6, name: 'Straßenschilder 2', text: 'Die blauen Schilder', x: 402, y: 164, fx: 342, fy: 246, blick: 1, halt: [['oben-', 402, 122], ['oben+', 396, 122]], seite: 'strassenschilder-2.html', blatt: 'Strassenschilder-2-Arbeitsblatt.pdf' },
    { nr: 7, name: 'Ampel und Polizei', text: 'Diese Zeichen gelten', x: 652, y: 438, fx: 706, fy: 498, blick: -1, halt: [['ost1-', 662, 395], ['ost1+', 662, 395]], seite: 'ampel-polizei.html', blatt: 'Ampel-und-Polizei-Arbeitsblatt.pdf' },
    { nr: 8, name: 'Rechts abbiegen', text: 'Richtig nach rechts', x: 626, y: 592, fx: 678, fy: 652, blick: -1, halt: [['lss-', 590, 640], ['lss+', 590, 632]], abbieger: ['auto', ['sl+', 'k2-', 'kw+'], 590, 452], nah: [470, 486, 290, 236], seite: 'rechts-abbiegen.html', blatt: 'Rechts-abbiegen-Arbeitsblatt.pdf' },
    { nr: 9, name: 'Links abbiegen', text: 'Richtig nach links', x: 110, y: 434, fx: 163, fy: 491, blick: -1, halt: [['m1+', 152, 395], ['m1-', 156, 395]], abbieger: ['auto', ['west+', 'rad+', 'oben+'], -120, 395], nah: [-20, 288, 300, 236], seite: 'links-abbiegen.html', blatt: 'Links-abbiegen-Arbeitsblatt.pdf' },
    { nr: 10, name: 'Fußgänger', text: 'Rücksicht nehmen', x: 440, y: 434, fx: 493, fy: 496, blick: -1, halt: [['m3-', 482, 395], ['m3+', 480, 395]], seite: 'fussgaenger.html', blatt: 'Fussgaenger-Arbeitsblatt.pdf' },
    { nr: 11, name: 'Kreisverkehr', text: 'Hinein und hinaus', x: 590, y: 122, fx: 701, fy: 95, blick: -1, halt: [['oben-', 690, 122], ['oben+', 684, 122]], seite: 'kreisverkehr.html', blatt: 'Kreisverkehr-Arbeitsblatt.pdf' },
    { nr: 12, name: 'Radwege', text: 'Gefahren am Radweg', x: 87, y: 99, fx: 40, fy: 158, blick: 1, halt: [['rad-', 122, 160]], nah: [0, 20, 540, 300], seite: 'radwege.html', blatt: 'Radwege-Arbeitsblatt.pdf' },
    { nr: 13, name: 'Toter Winkel', text: 'Vorsicht bei Lastwagen', x: 716, y: 364, fx: 770, fy: 368, blick: -1, halt: [['ost1-', 716, 395], ['ost1+', 712, 395]], seite: 'toter-winkel.html', blatt: 'Toter-Winkel-Arbeitsblatt.pdf' },
    { nr: 14, name: 'Übungsfahrt', text: 'Alles zusammen', x: 222, y: 362, fx: 277, fy: 369, blick: -1, halt: [['m1-', 216, 395], ['m1+', 214, 395]] }
  ];
  // Halte ohne Nummer: stehen in der Liste nach der Station „nach“ und auf der Karte bei x, y (Zwischentest im Schulhof, Abschlusstest auf dem Parkplatz). Keine Stationen, darum nicht in RadlStationen
  const HAKEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5L19.500 6.500"/></svg>';
  global.RadlTests = [
    { nach: 6, name: 'Zwischentest', seite: 'zwischentest.html', x: 478, y: 300, zeichen: HAKEN },
    { nach: 14, name: 'Abschlusstest', seite: 'abschlusstest.html', x: 752, y: 574, zeichen: HAKEN }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
