/* Haltepunkte in „Rechts vor Links“: Hier hält das Bild an und ein Hinweis erscheint.
   wann(k): true, sobald angehalten wird. Mit antworten stellt der Hinweis zuerst eine Frage,
   richtig ist die Nummer der richtigen Antwort. Geprüft in werkzeuge/rechts-vor-links-pruefen.js. */
(function (global) {
  'use strict';
  const M = 1 / 0.15; // Einheiten je Meter
  const bisHalt = k => k.fuchs.tor.s - k.fuchs.s - k.fuchs.typ.laenge / 2;
  const schautSeit = (k, seite) => k.blick === seite && k.blickZeit > 0.35; // der Kopf ist fertig gedreht

  // Zuerst klären, was hier gilt. Der Fuchs sucht vor der Kreuzung nach Ampel und Schildern
  const regel = {
    name: 'regel', wann: k => k.sucht && bisHalt(k) < 45,
    titel: 'Was gilt hier?', text: 'Keine Ampel und kein Vorfahrtsschild. Dann gilt Rechts vor Links.'
  };
  const HINWEISE = {
    rechts: [regel, {
      name: 'langsam', wann: k => schautSeit(k, -1),
      titel: 'Warum fährt der Fuchs jetzt langsamer?', text: 'So hat er Zeit, nach links und rechts zu schauen, und kann jederzeit anhalten.'
    }, {
      name: 'wer', wann: k => schautSeit(k, 1) && k.auto && k.auto.ort.y < 11.5 * M,
      titel: 'Wer darf zuerst fahren?', antworten: ['Der Fuchs', 'Das Auto'], richtig: 1,
      text: 'Das Auto kommt von rechts, also fährt es zuerst. Das gilt auch, wenn der Fuchs geradeaus fährt.'
    }, {
      name: 'nochmal', wann: k => k.nochmal && schautSeit(k, -1),
      titel: 'Darf der Fuchs jetzt sofort los?', antworten: ['Ja, sofort', 'Erst noch einmal schauen'], richtig: 1,
      text: 'Während er gewartet hat, kann jemand Neues gekommen sein. Deshalb schaut er noch einmal nach links und rechts.'
    }],
    links: [regel, {
      name: 'wer', wann: k => schautSeit(k, 1) && k.auto,
      titel: 'Wer darf zuerst fahren?', antworten: ['Der Fuchs', 'Das Auto'], richtig: 0,
      text: 'Von rechts kommt niemand, also darf der Fuchs zuerst fahren. Das Auto kommt von links und muss warten, auch wenn es größer ist.'
    }, {
      name: 'wartet', wann: k => k.autoStand && schautSeit(k, -1),
      titel: 'Wartet das Auto wirklich?', text: 'Der Fuchs verlässt sich nicht darauf. Er bleibt bremsbereit und schaut hin: Das Auto steht, jetzt fährt er.'
    }],
    keins: [regel, {
      name: 'frei', wann: k => schautSeit(k, 1),
      titel: 'Muss der Fuchs warten?', antworten: ['Ja', 'Nein'], richtig: 1,
      text: 'Von rechts kommt niemand, er darf weiterfahren. Langsam bleibt er trotzdem, denn es kann immer noch jemand kommen.'
    }]
  };
  global.RadlRvlHinweise = HINWEISE;
})(typeof window !== 'undefined' ? window : globalThis);
