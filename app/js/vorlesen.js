/* Vorlesen mit der Stimme des Geräts. Der Lautsprecher schaltet ein und aus, die Wahl bleibt gespeichert. */
(function (global) {
  'use strict';
  const s = global.speechSynthesis, SCHLUESSEL = 'radlfuchs-vorlesen';
  let an = true, frei = false, stimme = null, sprecher = null;
  try { an = localStorage.getItem(SCHLUESSEL) !== 'aus'; } catch (e) { /* ohne Speicher */ }
  function waehlen() {
    if (!s) return;
    const d = s.getVoices().filter(v => /^de[-_]DE/i.test(v.lang));
    stimme = d.find(v => /premium|enhanced|erweitert|verbessert/i.test(v.name + v.voiceURI)) || d.find(v => /anna|petra|helena/i.test(v.name)) || d.find(v => v.localService) || d[0] || null;
  }
  if (s) { waehlen(); if (s.addEventListener) s.addEventListener('voiceschanged', waehlen); }
  global.addEventListener('pagehide', () => s && s.cancel());
  global.RadlVorlesen = {
    moeglich: !!s,
    get an() { return an; },
    schalten(wert) { an = wert; try { localStorage.setItem(SCHLUESSEL, an ? 'an' : 'aus'); } catch (e) { /* ohne Speicher */ } if (!an) this.still(); },
    // iPads sprechen erst nach einem Fingertipp. Dieser leere Satz löst die Sperre schon beim Antippen der Station.
    entsperren() { if (s && an && !frei) { frei = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; s.speak(u); } },
    still() { if (s) s.cancel(); if (sprecher) sprecher(false); },
    lies(text, melden) {
      if (!s) return;
      s.cancel(); if (sprecher) sprecher(false);
      const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = 0.92; if (stimme) u.voice = stimme;
      sprecher = melden; const aktuell = melden;
      u.onstart = () => sprecher === aktuell && melden(true);
      u.onend = u.onerror = () => sprecher === aktuell && melden(false);
      global.RadlVorlesen.satz = u; // sonst räumt Safari den Satz mitten im Sprechen weg
      s.speak(u);
    }
  };
})(window);
