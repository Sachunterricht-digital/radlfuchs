Radlfuchs: freier Verkehrsübungsplatz fürs Fahrrad. Fahrzeuge, Ampeln und Verkehrszeichen auf eine Kreuzung ziehen und losfahren lassen.

## Ziel

- **App:** Verkehrserziehung und Fahrrad an einem Ort
- **Dashboard:** Lektionen zum Aussuchen
- **Lektion 1:** dieser Simulator, flüssiger und mit weiteren Hintergründen
- **Weitere Lektionen:** strukturierte Verkehrssituationen nach den Arbeitsheften

## Stand

- **Online seit 29.12.2026 (Ja von Thomas):** Die neue App liegt auf `main`: Startseite, Stadtplan, Freies Feld, Kleine Übungen, Station 2 bis 13 und das Quiz zum Zwischentest. Adresse: https://sachunterricht-digital.github.io/radlfuchs/app/
  - **Ab jetzt gilt:** Jeder Push auf `main` ist sofort für die SuS sichtbar. Neues entsteht auf einem Branch von `main` und kommt nach dem Ja von Thomas dazu
  - **Offline:** Blatt und Lösung zum Zwischentest. Station 14 ist noch nicht gebaut
  - **Alte Adresse:** `index.html` im Hauptordner zeigt weiter den alten Simulator, bis Thomas die Umleitung auf `app/` freigibt
- **`index.html`:** alter Simulator, unverändert aus dem alten Repo
- **`landing.html`:** alte Startseite, Bild und Startknopf zeigen jetzt auf dieses Repo
- **`images/`:** Fahrzeuge und Verkehrszeichen als SVG

- **`app/`:** neue Startseite (`index.html`) und des Menüs mit Stadtplan (`stadtplan.html`), online seit 29.12.2026
  - **`js/stationen.js`:** Namen, Zeilen und Plätze der Stationen, einzige Stelle zum Ändern
  - **`js/verkehr.js`:** Verkehrsregeln ohne Zeichencode. **`js/karte.js`** zeichnet
  - **`js/menue.js`:** Ein Tipp auf eine Station öffnet sie sofort, ohne Knopf „Ansehen“ und ohne Nahansicht von oben (Thomas, 27.12.2026). Stationen ohne `seite` sind noch nicht gebaut: Der Fuchs fährt hin, unten steht „Wird noch gebaut“. Die Nahansicht (`hinein` in `js/karte.js`, `abbieger` und `nah` in `js/stationen.js`) wird dadurch nicht mehr benutzt
- **Weg zurück (Thomas, 27.12.2026):** In jeder Übung steht oben links immer derselbe beschriftete Knopf, `class="heim"` aus `css/radlfuchs.css`: „Zum Stadtplan“ in den Stationen und im Freien Feld, „Zur Startseite“ in den Kleinen Übungen. Er ist das erste Element der Seite, in jedem Zustand sichtbar und wird von nichts verdeckt. Nie nur ein Symbol
- **Richtungspfeile (25.12.2026):** türkis, höchstens 2,3 Sekunden, in `js/karte.js` (`PFEIL`). Nur beim Abbiegen und in der Nahansicht, wenn sich Wege kreuzen. Sie zeigen die Richtung, nie die Vorfahrt, und bei Rot erscheint keiner
  - **Stationen 7 und 8:** In der Nahansicht kommt regelmäßig ein Auto und biegt ab, `abbieger` in `js/stationen.js`
- **Fuchs auf der Karte (Thomas, 27.12.2026: sichtbarer machen):** ein Viertel größer, mit weißem Rand und Schatten, Bild `app/bilder/fuchs-karte.webp` aus `werkzeuge/fuchs-karte.py`. Seine Füße (`fx`, `fy` in `js/stationen.js`) stehen immer neben der Fahrbahn, keine andere Nummer wird verdeckt. Auch unterwegs auf dem Rad ist er größer als maßstäblich
- **`werkzeuge/karte.py`:** zeichnet `app/bilder/stadtplan.svg`. Nie die SVG von Hand ändern
- **`werkzeuge/verkehr-pruefen.js`:** nach jeder Änderung an `verkehr.js` laufen lassen, `node werkzeuge/verkehr-pruefen.js 30 1` (Minuten, Startzahl), mehrere Startzahlen
- **`app/ampelkreuzung.html`:** Prototyp der bewegten Szene, liegt mit auf `main`, nirgends verlinkt, von Thomas abgenommen am 25.12.2026. Auf einem echten iPad noch nicht getestet
  - **`js/kreuzung.js`:** Regeln der Ampelkreuzung, baut auf `verkehr.js` auf. **`js/szene.js`** zeichnet Landschaft, Ampeln und Auto, **`js/fuchsrad.js`** den Fuchs auf dem Rad
  - **`werkzeuge/kreuzung-pruefen.js`:** vergleicht den Ablauf mit der Tabelle unten, nach jeder Änderung an `kreuzung.js` oder `verkehr.js` laufen lassen
  - **`js/szenenseite.js`:** Knöpfe, Kamerafahrt und Statuszeile für alle bewegten Szenen
  - **`js/pfeile.js`:** türkise Richtungspfeile, gut 2 Sekunden vor dem Einfahren in die Kreuzung. Sie zeigen nur, wohin jemand fährt, nicht die Vorfahrt (von Thomas freigegeben am 25.12.2026)
  - **`bibliothek/drei.js`:** three.js, Herstellung in `werkzeuge/drei.md`
- **`app/rechts-vor-links-szene.html`:** zweite Szene, gleicher Baukasten, Vorschau. Hieß bis 27.12.2026 `rechts-vor-links.html`, den Namen trägt jetzt die Station 4
  - **`js/rechts-vor-links.js`:** die drei Fälle und wohin der Fuchs schaut. **`js/rvl-seite.js`:** Auswahl der Fälle und Texte
  - **`js/rvl-hinweise.js`:** Haltepunkte, Fragen und Hinweistexte. **`js/hinweise.js`:** hält das Bild an und zeigt das Feld, für jede Szene nutzbar
  - **`werkzeuge/rechts-vor-links-pruefen.js`:** vergleicht mit der Tabelle, nach jeder Änderung an `verkehr.js` mitlaufen lassen
- **`app/freies-feld.html`:** Station 1 in neuer Fassung, online seit 29.12.2026. Der alte Simulator auf `main` bleibt, bis Thomas freigibt
  - **Vier Straßen:** Kreuzung, Einmündung, Kreisverkehr, gerade Straße, von Thomas ausgewählt am 25.12.2026. `SZENEN` in `js/platz.js` legt fest, was es wo gibt, `STRASSEN` in `js/freies-feld.js` Bodenbild und Name
  - **`js/platz.js`:** Schilder, Ampel, Fußgänger und Fahrzeuge, die Fahrregeln kommen aus `verkehr.js`. **`js/freies-feld.js`:** Zeichnen und Bedienen, **`js/figuren.js`:** Figuren von oben
  - **`werkzeuge/platz.py`:** zeichnet die Kreuzung `app/bilder/platz.svg`, **`werkzeuge/platz-szenen.py`** die drei anderen Straßen
  - **`werkzeuge/platz-pruefen.js`:** feste Fälle nach der Tabelle unten, dann alle vier Straßen zufällig besetzt, mit Umbauten während der Fahrt. Dazu 7.800 Aufstellungen aus dem Stand: Wer Vorfahrt hat, wird nicht gebremst. Nach jeder Änderung an `platz.js` oder `verkehr.js`: `node werkzeuge/platz-pruefen.js 600 1` (Anzahl, Startzahl, dahinter wahlweise eine Straße), mehrere Startzahlen
  - **Verkehrsübungsplatz als fünfte Fläche**, Branch `claude/project-thread-xv9q9p`, Vorschau. Entwurf von Thomas am 26.12.2026 freigegeben: kein Nachbau, sondern ein eigener Platz, der sofort als Verkehrsübungsplatz zu erkennen ist
    - **`js/uebungsplatz.js`:** Wege, Schilder und Fußgänger auf dem Platz, baut auf `platz.js` und `verkehr.js` auf. **`werkzeuge/platz-uebungsplatz.py`:** zeichnet das Bodenbild, mit `--vorschau` samt Schildern und Figuren. Beide enthalten dieselben Maße
    - **`werkzeuge/uebungsplatz-pruefen.js`:** feste Fälle nach der Tabelle unten, dann zufällig besetzt mit bis zu 14 Rädern. Nach jeder Änderung: `node werkzeuge/uebungsplatz-pruefen.js 60 1` (Anzahl, Startzahl), mehrere Startzahlen
- **`app/perspektivwechsel.html`:** Kleine Übung Perspektivwechsel, online seit 29.12.2026. Die Karte auf der Startseite (PR 2) führt dorthin, beide gehören zusammen. Der Knopf oben links führt jederzeit zur Startseite. Auf einem echten iPad noch nicht getestet
  - **Ablauf (abgenommen 26.12.2026):** 1. vermuten und kippen, 2. hinter dem Auto mitfahren, die rechte Seite wird gelb und bleibt es von oben, 3. von oben auf die rechte Seite tippen. Bei einem Fehler fährt die Kamera hinter das Auto, dort wird noch einmal getippt
  - **Schluss (gekürzt 26.12.2026):** vier Aufgaben, zwei auf der Straße mit Richtungspfeil, zwei auf einem Platz ohne Straßenseiten. Auf der Straße liegt rechts immer der Gehweg, dort ließe sich die Lösung ohne Umdenken finden
  - **`js/perspektivwechsel.js`:** Ablauf und alle Texte. **`js/strasse.js`:** Straße, Platz, Flächen am Auto und Kamera, baut auf `szene.js` auf. **`js/fuchs-raum.js`:** der Fuchs auf dem Rad als räumliche Figur, für jede Szene nutzbar
  - **`werkzeuge/perspektivwechsel-pruefen.cjs`:** spielt die Übung im Browser durch und vergleicht jeden Text mit dem Bild. **`werkzeuge/perspektivwechsel-bilder.cjs`:** erzeugt die drei Auswahlbilder neu
- **`app/schilder-erkennen.html`:** Kleine Übung Schilder erkennen, online seit 29.12.2026. Baut auf Perspektivwechsel (PR 6) und Startseite (PR 2) auf. Auf einem echten iPad noch nicht getestet
  - **Ablauf (Bildentwurf abgenommen 26.12.2026):** vier Runden: Anhalten oder nicht, Wer hat Vorfahrt, Wo darf ich fahren, Alles gemischt. Schwerpunkt auf Schildern, die oft verwechselt werden: Vorfahrt gewähren und Stoppschild, abknickende Vorfahrtstraße, gemeinsamer und getrennter Geh- und Radweg. Danach stehen beide Schilder nebeneinander. Zusammen immer 15 Aufgaben (Thomas, 26.12.2026). Runde 4 zieht vier Schilder aus einem Vorrat von elf, beim nächsten Durchgang zuerst neue
  - **Fehler:** kein „Falsch!“. Das Schild wird groß, ein Hinweis erscheint, dann wird noch einmal geantwortet. Schilder mit falscher Antwort kommen in Runde 4 wieder und ersetzen dort ein anderes
  - **`js/schilder-aufgaben.js`:** alle Texte, Antworten und Szenen. **`js/schilder-erkennen.js`:** Ablauf. **`js/schilderwelt.js`:** Kreuzung, Straße mit Weg und Kreisverkehr, baut auf `szene.js` auf. Alle Orte teilen sich einen Zeichner
  - **`js/schilder-bilder.js`:** erzeugt von `werkzeuge/schilder-bilder.cjs`, nach jeder Änderung an einem Schild neu erzeugen
  - **`werkzeuge/schilder-pruefen.cjs`:** spielt die Übung im Browser durch, auch mit falschen Antworten, in drei Teilen auch einzeln. Nach jeder Änderung an Texten oder Szenen laufen lassen
  - **Bewusst ausgespart:** Handzeichen beim Geradeausfahren an der abknickenden Vorfahrtstraße und Rechts vor Links zwischen den beiden Vorfahrtästen, erst mit der Verkehrspolizei klären
  - **Schilder:** `Zeichen_241-30.svg` war seitenverkehrt (zeigte 241-31) und ist berichtigt, auch in `images/signs`
- **`app/sicheres-fahrrad.html`:** Kleine Übung Das verkehrssichere Fahrrad, online seit 29.12.2026. Baut auf Schilder erkennen (PR 7) auf. Auf einem echten iPad noch nicht getestet
  - **Ablauf (Bildentwurf abgenommen 26.12.2026):** Der Fuchs verliert auf dem Platz Lampe und Klingel (räumlich, 7 Sekunden, mit dem Pfeil zu überspringen). Danach ist alles flach gezeichnet: 1. Klingel, Bremsen und Licht anbringen, 2. Reflektoren im Dunkeln von vorn und hinten, 3. von der Seite, dazu die weißen Reflexstreifen, 4. antippen, was nützlich, aber nicht vorgeschrieben ist
  - **Bedienung:** Teile ziehen oder erst das Teil, dann die Stelle antippen. Ein falsches Teil kehrt zurück und ein Hinweis erscheint
  - **Rechtsstand (StVZO §§ 64a, 65, 67, nachgelesen 26.12.2026):** hinten reicht ein roter Reflektor, er darf im Rücklicht sitzen. Ein Dynamo ist nicht vorgeschrieben. Statt gelber Speichenreflektoren sind weiße Reflexstreifen oder reflektierende Speichen erlaubt
  - **`js/sicheres-fahrrad.js`:** Ablauf und alle Texte. **`js/fahrrad-bild.js`:** das gezeichnete Fahrrad mit einzelnen Teilen. **`js/platzfahrt.js`:** der Einstieg. Das räumliche Fahrrad endet genau über dem gezeichneten
  - **`werkzeuge/fahrrad-pruefen.cjs`:** spielt die Übung im Browser durch, auch mit falschen Stellen und mit den Pfeilen. Nach jeder Änderung in mehreren Größen laufen lassen, etwa 1180 820, 820 1180, 390 844 und 844 390
- **`app/losfahren.html`:** Station 2 Losfahren, online seit 29.12.2026. Baut auf Das verkehrssichere Fahrrad (PR 8) auf. **Vorlage für alle weiteren Stationen.** Auf einem echten iPad noch nicht getestet
  - **Aufbau jeder Station (Thomas, 27.12.2026):** Die Seite öffnet sich sofort mit dem Wegweiser („Übung“, „Merksatz“ und, wenn es eines gibt, „Arbeitsblatt“), die Heftseite steht klein in der Leiste. „Übung“ startet einen Vorspann von 3 bis 4 Sekunden, eine Kamerafahrt zur ersten Frage, ein Tipp überspringt sie. Die geführte Übung fährt, hält an, fragt und geht weiter. Danach eine kurze Aufgabe, die von Station zu Station wechselt
  - **Ablauf:** 1. Blick zurück, 2. Straße frei? Mal kommen ein oder zwei Autos, mal keines, darum muss jedes Mal neu geschaut werden, 3. Handzeichen, 4. Abstand zum Bordstein, dann drei Bildkarten ordnen (steht und schaut, steht noch und gibt Handzeichen, fährt los, wie auf dem Arbeitsblatt, 27.12.2026). Eine falsche Antwort endet nie im Unfall, der Fuchs bleibt stehen
  - **Enten auf dem ersten Bild und im Vorspann:** Entscheidung offen (zielführend oder ablenkend). Aus mit `ENTEN = false` in `js/losfahren.js`, zum Vergleichen `losfahren.html?enten=aus`. Bei der ersten Frage sind sie immer weg
  - **Fachlich:** StVO § 10, Radfahrausbildung der Polizei. Reifen 80 cm neben dem Bordstein (erlaubt sind in der Übung 50 bis 100 cm), das Auto fährt mit mehr als 1,5 m Abstand vorbei (§ 5 Absatz 4)
  - **Nur für diese Station:** `js/losfahren.js` (Texte und Ablauf), `js/losfahren-szene.js` (Straße und Enten)
  - **Für alle Stationen:** `js/gefuehrt.js` (Motor: Bewegungen, Kamera, Fragen, Fenster nach hinten, Ende), `js/stations-szene.js` (Straße, Fuchs, Auto, helle Felder), `js/station.js` (Liste, Wegweiser, Merksatz), `js/ordnen.js`, `css/station.css`. Die Schnittstelle steht jeweils oben in der Datei
  - **Arbeitsblatt, Regel für alle Stationen (Thomas, 27.12.2026):** Als letztes, kleineres Brett hängt „Arbeitsblatt“ am Wegweiser. Ein Tipp zeigt sofort den QR-Code und darunter „Hier öffnen“ für alle, die schon am eigenen iPad sitzen. Am Ende der Übung ist „Weiter mit dem Arbeitsblatt“ der auffälligste Knopf und zeigt denselben Zettel, bei Stationen mit mehreren Teilen erst nach dem letzten. Ohne Blatt erscheint nichts davon
    - **Einbauen:** in `js/stationen.js` bei der Station `blatt: 'Name-Arbeitsblatt.pdf'` eintragen, die PDF nach `app/blaetter` legen und in der HTML-Seite `bibliothek/qrcode.js` vor `js/station.js` laden (qrcode-generator 2.0.4, MIT). Den Rest macht `js/station.js`
    - **Adresse:** steht nur in `js/stationen.js` (`ADRESSE`), `RadlBlatt.url(blatt)` gibt sie überall aus. Online gilt die Adresse der offenen Seite, nach einem Umzug stimmt der QR-Code also von selbst. `ADRESSE` braucht nur die Vorschau
    - **Lösungen (Thomas, 27.12.2026):** liegen im selben Ordner (`Name-Loesung.pdf`) und sind nur über die Übersichtsseite verlinkt, dort in einem eigenen Abschnitt. Wegweiser, QR-Code und Ende der Übung führen immer zum Blatt ohne Lösung. Heftseiten kommen nie ins Repo
    - **Vorschau:** In die Vorschau auf claude.ai dürfen keine PDFs, dort führt der Link zur öffentlichen Adresse
    - **Öffentlich seit 27.12.2026 (Ja von Thomas):** Blätter und Lösungen zu Losfahren, Hindernisse und Links abbiegen, seit 28.12.2026 auch zu Station 4 bis 8, 10 bis 12 und Basics, liegen auf `main` in `app/blaetter`. Ein neues Blatt kommt erst nach dem Ja von Thomas auf `main`, erst danach bekommt die Station das Feld `blatt`. Ändert sich ein Blatt, die Datei auf `main` unter gleichem Namen ersetzen. `RadlBlatt.online = false` macht alle QR-Codes wieder zu Mustern
  - **Merksatz bei Losfahren und Hindernisse:** ein kurzer Satz je Absatz (Klasse `kurz` am Zettel), gleicher Wortlaut wie im Merkkasten auf dem Arbeitsblatt, immer an beiden Stellen ändern
  - **Bilder der Reihe nach antippen (Thomas, 27.12.2026):** Jeder richtige Schritt bekommt sofort einen grünen Kreis mit seiner Nummer (`U.nummer(knopf)`), ein falscher keinen. Wird ein Bild mehrmals gebraucht, stehen mehrere Nummern darauf
  - **Neue Station anschließen:** `seite: 'name.html'` in `js/stationen.js`, dann öffnet ein Tipp im Stadtplan die Station
  - **`werkzeuge/losfahren-pruefen.cjs`:** spielt alles durch, auch mit falschen Antworten und mit den Pfeilen, und misst die Abstände. Nach jeder Änderung an den gemeinsamen Dateien in mehreren Größen laufen lassen, etwa 1180 820, 820 1180, 390 844 und 844 390
  - **Fotos:** hier wird keines gebraucht
- **`app/hindernisse.html`:** Station 3 Hindernisse, online seit 29.12.2026. Baut auf Losfahren (PR 9) auf und nutzt dessen gemeinsame Dateien unverändert. Auf einem echten iPad noch nicht getestet
  - **Kern:** Gefahr kommt von zwei Seiten, von vorn der Gegenverkehr, von hinten beim Ausweichen. Nach dem Warten ist der erste Blick veraltet, darum schaut der Fuchs noch einmal nach hinten
  - **Ablauf:** 1. Blick zurück, 2. hinten frei? (null bis zwei Autos, jedes Mal anders), 3. Gegenverkehr zuerst, 4. nach dem Warten noch einmal schauen, 5. mindestens 1 Meter Abstand, 6. Handzeichen rechts und wieder einordnen
  - **Zum Schluss:** Die SuS führen den Fuchs selbst an einem Lieferwagen vorbei. Fünf Bildknöpfe, vier verschiedene Verkehrslagen (`FAELLE`). Eine feste Reihenfolge zum Auswendiglernen gibt es nicht, der Verkehr entscheidet. Ein zu früher Schritt bringt einen Hinweis, der Fuchs bleibt stehen
  - **Entschieden (Thomas, 27.12.2026):** Baustelle als Hindernis, Handzeichen rechts ist fester Schritt, kein Video
  - **Maulwurf im Eröffnungsbild:** Idee von Claude, noch nicht abgenommen. Aus mit `MAULWURF = false` in `js/hindernisse.js`, zum Vergleichen `hindernisse.html?maulwurf=aus`. In der Übung selbst kommt er nie vor
  - **Fachlich:** StVO § 6 und § 5 Absatz 4, Reihenfolge nach dem Leitfaden zur Radfahrausbildung Rheinland-Pfalz 2023. Autos fahren mit mindestens 1,5 m Abstand am Fuchs vorbei, der Fuchs mit gut 1 m an der Baustelle. Absperrschranke Zeichen 600, Leitkegel Zeichen 610, davor Gefahrzeichen 123
  - **Dateien:** `js/hindernisse.js` (Texte und Ablauf), `js/hindernis-szene.js` (Baustelle, Lieferwagen, Gegenverkehr, Maulwurf), `css/hindernisse.css` (nur die Schlussaufgabe)
  - **`werkzeuge/hindernisse-pruefen.cjs`:** spielt alles durch, auch mit falschen Schritten und mit den Pfeilen, und misst die Abstände. Autos und Verkehrslage lassen sich vorgeben, der Aufruf steht oben in der Datei
- **`app/links-abbiegen.html`:** Station 9 Links abbiegen, online seit 29.12.2026. Baut auf Hindernisse (PR 11) auf. Auf einem echten iPad noch nicht getestet
  - **Aufbau (Auftrag von Thomas, 27.12.2026):** drei Teile am Wegweiser, frei wählbar. 1 Ruhige Straße: zuerst die acht Schritte als ruhige Bilder zum Einprägen, dann Einmündung ohne Schilder, acht Stopps, danach vier Bilder ordnen. 2 Ampelkreuzung: Gegenverkehr hat auch Grün, ein Fußgänger überquert die neue Straße, die SuS entscheiden jeden Schritt selbst, der Verkehr wechselt. 3 Zu Fuß: absteigen, zwei Fußgängerampeln, am rechten Rand wieder losfahren, vor allem zum Zuschauen. Gelöste Teile bekommen einen Haken, solange die Seite offen ist
  - **Kern:** zweimal nach hinten schauen, jedes Mal mit einer anderen Frage. Beide Male zeigen ein Auge über dem Kopf, ein Fenster und dessen Unterschrift, worum es geht
  - **Die acht Schritte (Thomas, 27.12.2026):** Die SuS sollen sie anwenden, aber für Test und Probe auch auswendig können. Darum stehen sie vor Teil 1 als ruhiges Modell, die Sätze lassen sich verdecken und einzeln aufdecken. Merksatz, App und Arbeitsblatt haben denselben Wortlaut, Änderungen immer an allen drei Stellen
  - **Zweiter Blick (Thomas, 27.12.2026):** Ein weißes Auto wartet hinter dem Fuchs. Vorher überholte dort das rote Auto verbotenerweise links, das hat verwirrt. Rot fährt nur vor dem Einordnen vorbei, sonst sieht es aus, als käme dasselbe Auto noch einmal
  - **Teil 3 läuft durch (Thomas, 27.12.2026):** Nur die beiden Fragen halten an. Zum Schluss geht der Fuchs den ganzen Weg noch einmal in einem Stück
  - **Fachlich:** StVO § 9 Abs. 1 und 3, § 8 Abs. 1, § 37, § 5 Abs. 4. Reihenfolge nach dem Leitfaden zur Radfahrausbildung Rheinland-Pfalz
  - **Ein Handzeichen (Annahme, Thomas kann das noch ändern):** nur vor dem Einordnen, beim zweiten Blick bleiben beide Hände am Lenker. Ein zweites zählt in Teil 2 nicht als Fehler. Umstellen mit `NOCH_EIN_HANDZEICHEN = true` in `js/links-abbiegen.js`
  - **Noch mit der Verkehrspolizei klären:** auf welcher Seite die SuS absteigen und schieben. Der Fuchs steigt links ab und geht links neben dem Rad
  - **Dateien:** `js/links-abbiegen.js` (Texte und Ablauf), `js/links-schritte.js` (die acht Schritte), `js/links-szene.js` (Einmündung, Ampelkreuzung, Verkehr, Ampelphasen, Wege), `js/links-einstieg.js` (Kamerafahrt, mit Codex Astra entworfen), `css/links-abbiegen.css`
  - **Neu in gemeinsamen Dateien:** Stationen mit mehreren Teilen (`teile` in `js/gefuehrt.js`), Fuchs steigt ab und schiebt (`schiebt` in `js/fuchs-raum.js`)
  - **Pfeile und Ton an allen Stationen (Thomas, 27.12.2026):** Nach dem Pfeil zurück kommt dieselbe Verkehrslage wieder (`U.ziehen`), „Noch einmal“ zieht neu. Ist in einem Schritt schon etwas gelöst, beginnt zuerst dieser Schritt von vorn. Während einer Bewegung springt der Pfeil weiter nur an ihr Ende. Stationen klingen sparsamer (`RadlTon.sparsam`), die Kleinen Übungen wie bisher Ein Doppeltipp überspringt keine Aufgabe, weil der Motor einen zweiten Tipp innerhalb einer halben Sekunde nicht zum Weiterblättern nutzt
  - **Code-Durchsicht mit Codex Astra (27.12.2026):** 15 Stellen gefunden und behoben. Für neue Stationen wichtig: Jeder Vorspann stellt Ort, Autos und Haltung selbst neu, er kann auch vom Ende eines anderen Teils kommen. `U.vonHinten(auto)` nach jeder Fahrt im Fenster aufrufen, damit VoiceOver den Verkehr nennt. Wege zum Schieben beginnen mit einem geraden Stück, sonst springt das Rad
  - **Durchsicht der Stationen 2 und 3 (27.12.2026):** alle 22 Stellen behoben. Zwei davon ändern den Ablauf und sind leicht zurückzudrehen: Losfahren fragt bei Stopp 2 „Ist die Straße hinter dem Fuchs frei?“, weil das Handzeichen noch fehlt. Am Hindernis ist der zweite Schulterblick immer Pflicht, auch ohne Gegenverkehr (Rückmeldung von Thomas dazu offen). Für neue Stationen wichtig: Abstände an den echten Umrissen messen (Fuß und Auto stehen weiter vor als Lenker und Radspur). Überholende Autos blinken links und rechts (`s.blinken`, § 5 Absatz 4a StVO). Nach dem Überholen `T.vorbei` zeigen. Hängt die Kamera von hochkant oder quer ab, sie als Funktion an `U.flug` geben. Striche am Boden mit `U.strich` prüfen. A, B und C nennen den Abstand für VoiceOver. Gefragt wird erst, wenn das Bild zum Text passt
  - **`werkzeuge/links-abbiegen-pruefen.cjs`:** spielt die drei Teile durch, auch einzeln, mit falschen Antworten und Pfeilen, und prüft bei jedem Schritt Abstände, Ampelphasen und Straßenseite
  - **Fotowunsch an Thomas:** eine echte Baustelle auf einer Wohnstraße, vom Gehweg aus in Fahrtrichtung, ohne Personen und Kennzeichen
- **`app/rechts-vor-links.html`:** Station 4 Rechts vor Links, online seit 29.12.2026. Baut auf Links abbiegen (PR 13) auf
  - **Aufbau (Thomas, 27.12.2026):** kurze Animation, Übung, Arbeitsblatt. Das Video am Anfang bleibt an allen Stationen, die Länge richtet sich nach dem Thema. Hier etwa 10 Sekunden: Der Fuchs fährt heran, von rechts kommt ein Auto, die Straße rechts vom Fuchs wird gelb, erst von hinten, dann von oben
  - **Kern:** Rechts zählt vom Fahrzeug aus, nicht auf dem Bild. Bei einer falschen Antwort fährt die Kamera hinter das angetippte Fahrzeug, die Straße rechts davon ist gelb
  - **Ablauf:** sechs Kreuzungen (Antippen, wer zuerst fährt), nach der ersten die Frage, was der Fuchs nach dem Warten macht, eine Knobelaufgabe mit vier Fahrzeugen, sechs Orte zuordnen (Gilt hier rechts vor links?), Schluss
  - **Mit dem Fuchs schauen (Thomas, 27.12.2026):** Von oben sind die SuS unsicher, was rechts und links ist, sobald der Fuchs nicht von unten kommt. Vor Kreuzung 3 fliegt die Kamera darum von selbst hinter den Fuchs und wieder nach oben, die Straße rechts von ihm bleibt dabei gelb. An jeder Kreuzung startet der Knopf „Mit dem Fuchs schauen“ denselben Flug. Auch nach einer falschen Antwort bleibt die Straße auf dem Rückflug gelb
  - **Bewusst so:** Der Fuchs biegt nie ab, das kommt an Station 9. Mindestens einmal hat er selbst Vorfahrt und einmal kommt er von oben ins Bild
  - **Fachlich:** StVO § 8 Abs. 1 (Regel, Schilder, Feld- und Waldweg), § 10 (Ausfahrt), § 11 Abs. 3 (sich verständigen), Zeichen 102, 205, 306. Der Merksatz sagt „kein Vorfahrtsschild“ und nicht „keine Schilder“, weil Zeichen 102 die Regel ankündigt
  - **Merksatz und die fünf Schritte:** gleicher Wortlaut in App und Arbeitsblatt, immer an beiden Stellen ändern
  - **Orte zuordnen:** beim ersten Mal in fester Reihenfolge vom Bekannten zum Neuen, erst bei „Noch einmal“ gemischt
  - **Durchsicht mit Codex Astra (27.12.2026):** Didaktik von Übung und Arbeitsblatt und der Code. Alle Lösungen stimmen. Geändert: „hat Vorfahrt“ statt „fährt zuerst“ und Feldweg im Merksatz, vor dem Flug an Kreuzung 3 überlegen die SuS zuerst selbst, wo rechts ist, 16 Stellen im Code. Bewusst nicht übernommen: Zeichen 102 auf dem Blatt erklären (verrät die Lösung), alle vier Fahrzeuge in der Knobelaufgabe zur Wahl stellen (zu viele Knöpfe am Handy). Für neue Stationen wichtig: Nach jedem Warten auf etwas anderes als die Uhr der Seite prüfen, ob noch derselbe Schritt läuft (`dran`). Felder zum Antippen erst nach der Überblendung. Beim Ziehen auch zweiter Finger, verlorener Zeiger und Drehen des iPads. Die Beschreibung von `#buehne` für VoiceOver muss zum gezeigten Bild passen
  - **Arbeitsblatt öffentlich seit 28.12.2026:** Blatt und Lösung liegen auf `main` in `app/blaetter`. Für neue Stationen: Solange eine PDF dort fehlt, zeigt `blattKommt: true` in `js/stationen.js` an Station, Ende und Übersichtsseite ein Muster. Nach dem Ja von Thomas die beiden PDFs auf `main` legen und `blattKommt` löschen
  - **Dateien:** `js/vorfahrt.js` (Texte und Ablauf), `js/vorfahrt-szene.js` (Kreuzung, Einmündung, Ausfahrt, Feldweg, Fahrzeuge), `css/vorfahrt.css`. Für alle Stationen nutzbar: `js/zuordnen.js` (ein Bild in eines von mehreren Feldern ziehen oder das Feld antippen)
  - **`werkzeuge/vorfahrt-pruefen.cjs`:** spielt alles durch, auch falsch und mit den Pfeilen, rechnet jede Reihenfolge unabhängig nach und misst Abstände und Straßenseite. Nach jeder Änderung in den vier üblichen Größen laufen lassen
- **`app/strassenschilder.html`:** Station 5 Straßenschilder 1 (Gefahr, Verbot, Vorfahrt), online seit 29.12.2026. Baut auf Rechts vor Links (PR 14) auf
  - **Zwei Stationen für Schilder (Thomas, 27.12.2026):** 5 = rote und gelbe Schilder, 6 = blaue Schilder (noch nicht gebaut). Danach ein Zwischentest über alle Stationen bis dahin, digital und als Blatt. Der Stadtplan hat darum 14 Stationen, ab Ampel und Polizei (jetzt 7) ist jede Nummer um eins höher
  - **Kern:** Form und Farbe zeigen, worum es geht. Das Quiz Schilder erkennen fragt einzelne Schilder ab, hier geht es um die Ordnung dahinter
  - **Teil 1:** Fahrt an drei Schildern vorbei (erst nur die Form, dann das Bild), drei Gruppen als Übersicht, acht Schilder sortieren (ohne Zeichen 102: amtlich ein Gefahrzeichen, im Arbeitsheft steht es bei der Vorfahrt), Gefahrzeichen mit Ball, drei Verbote (Gilt das auch für ein Fahrrad?)
  - **Teil 2:** vier Vorfahrtsschilder als Übersicht, vier Rätsel (alle Schilder sind verhüllt, das Fahren verrät das Schild), Schild von hinten, Kreuzung nach dem Zeichen 301, Vorfahrtstraße mit Kurve
  - **Fachlich:** StVO Anlage 1 bis 3. Zeichen 301 gilt nur an der nächsten Kreuzung, Zeichen 306 bis zum nächsten 205, 206 oder 307. Wer der abknickenden Vorfahrtstraße folgt, muss das ankündigen. Geradeaus an der abknickenden Vorfahrt kommt bewusst nicht vor
  - **Linien in der Kurve (Thomas, 28.12.2026):** Knickt die Vorfahrtstraße ab, zeichnet `kurvenlinien()` in `js/schilderwelt.js` den gestrichelten Bogen am äußeren Rand und die Leitlinie im Bogen, überall: Station 5, Quiz Schilder erkennen und Arbeitsblatt (dort `bogen()` in blatt.py)
  - **Rätsel:** `FAELLE` in `js/schilder-station.js`. Das Prüfskript beobachtet das Fahren und rechnet nach, welche Schilder dazu passen. Vor der Lösung nie etwas zeigen, das das Schild verrät (Haltlinie)
  - **Merksatz (Thomas, 28.12.2026):** die drei Karten Gefahr, Verbot, Vorfahrt mit Schildern als Bild und je einem Satz, keine Liste mit beschriebenen Formen. Gleicher Wortlaut in Übersicht (`FORMEN`), Merksatz und Arbeitsblatt, immer an allen drei Stellen ändern
  - **Arbeitsblatt öffentlich seit 28.12.2026.** Das Blatt Links abbiegen samt Lösung ist auf `main` schon auf „Station 9“ umgestellt (27.12.2026)
  - **Durchsicht (27.12.2026):** Didaktik von Übung und Blatt mit Codex Astra, der Code mit einem unabhängigen Claude (Kontingent von Codex war leer). Alle Lösungen stimmen. Geändert: Die Rätsel nennen jetzt, wer Vorfahrt hatte oder anhalten musste, denn anhalten oder langsam fahren darf man überall. „hat Vorfahrt“ statt „fährt zuerst“. „Halte an, wenn es nötig ist“ statt „wenn jemand kommt“. Haltlinie erklärt. Der Fuchs schaut öfter nach beiden Seiten. Bewusst nicht übernommen: Zeichen 267 als vierte Verbotsaufgabe (gehört zur Einbahnstraße, erst nach Klärung mit der Verkehrspolizei), eine zweite Frage beim Ball (Teil 1 wird sonst zu lang)
  - **Für neue Stationen wichtig:** Bei „Bewegung reduzieren“ dauert jede Fahrt nur 0,01 Sekunden. Muss man etwas beobachten, braucht es Standbilder (`bilderfolge`). Nach `U.bilder` und `U.knoepfe` wird die Leiste höher, danach die Kamera mit `flug` nachrücken lassen, sonst ist der Fuchs verdeckt
  - **Dateien:** `js/schilder-station.js` (Texte und Ablauf), `js/schilder-szene.js` (Kreuzung mit Schildern, Hüllen, Schildbilder), `css/schilder-station.css`. `js/zuordnen.js` kann jetzt auch drei Felder
  - **`werkzeuge/schilder-station-pruefen.cjs`:** spielt beide Teile durch, auch falsch und mit den Pfeilen. Nach jeder Änderung in den vier üblichen Größen laufen lassen
- **Station 6 Straßenschilder 2 (gebaut 28.12.2026, online seit 29.12.2026):** Thomas, 28.12.2026: in einem Lauf fertig bauen, Korrekturen danach
  - **Kern:** Das Schild sagt, wo der Fuchs fahren muss, wo er fahren darf und wo er absteigt. Sonderfall Spielstraße
  - **Teil 1 Blaue Schilder:** Fahrt vom Radweg über den gemeinsamen Weg in die Fußgängerzone, drei Gruppen als Übersicht, sieben Schilder sortieren, dann umgekehrt: Welches Schild passt zu diesem Weg?
  - **Teil 2 Wo fahre ich?:** sechs Fahrten (`FAELLE` in `js/wege-station.js`). Schild ansehen, Weg antippen oder „Absteigen und schieben“, der Fuchs macht es vor. Die letzte Fahrt hat zwei Lösungen
  - **Teil 3 Spielstraße:** Anfang und Ende, Tempo, spielendes Kind, Herausfahren. Dort gilt nicht rechts vor links, sondern § 10 StVO, darum kommt das Auto von links
  - **Fachlich:** Blauer Kreis mit Fahrrad heißt Benutzungspflicht. „frei“ erlaubt es nur, dann Schrittgeschwindigkeit. Der Gehweg ohne Zusatzschild wird nicht abgefragt, denn dort dürfen Kinder bis zum zehnten Geburtstag fahren. Die Fahrradstraße steht nicht im Sortieren, weil „muss“ und „darf“ dort beide passen. Einbahnstraße und Zebrastreifen fehlen bewusst (Einbahnstraße erst nach Klärung mit der Verkehrspolizei, Zebrastreifen in Station 10). „Spielstraße“ ist der geläufige Name, der amtliche wird einmal genannt
  - **Merksatz:** vier Karten, gleicher Wortlaut in Übersicht (`FORMEN`, `SPIEL`), Merksatz und Arbeitsblatt
  - **Didaktik-Durchsicht mit Codex Astra (28.12.2026, Station 6, 7 und Zwischentest):** Alle Lösungen stimmen. Geändert: Die Gruppe heißt beim Sortieren und Ankreuzen „darf, muss aber nicht“, denn wer muss, darf auch. Bei der Fahrradstraße ist der Fuchs schon zehn Jahre alt, jüngere Kinder dürften auf den Gehweg. Die Fahrten nennen auch den Knopf zum Absteigen, Fahrt 6 verrät nicht mehr, dass beide Wege stimmen. Station 7: „Arm hoch“ steht im Merksatz bei der Polizei, die Tabelle in Aufgabe 8 verrät die Ampelfolge nicht mehr. Nicht übernommen: „muss immer warten“ beim Feldweg, das ist der Wortlaut des Merksatzes von Station 4
  - **Merkkasten statt Lückenkarten (28.12.2026):** Alle Blätter der Stationen haben oben einen Merkkasten mit dem Wortlaut der App. Zu Station 5 gehört der Satz zur Ausnahme (Zeichen 301), im Merksatz der App steht er unter den drei Gruppen
  - **Arbeitsblatt öffentlich seit 28.12.2026**, mit Fotos von Thomas (Häuser und Autos unkenntlich). Auf dem kleinen Bild `bilder/blatt-strassenschilder-2.webp` ist das Foto verdeckt
  - **Dateien:** `js/wege-station.js` (Texte und Ablauf), `js/wege-szene.js` (Straße mit wechselnden Wegen: `wege([[von, art], ...])`, dazu die Ausfahrt aus der Spielstraße), `css/wege-station.css`. Zeichen 325.2 ist aus 325.1 mit rotem Schrägstrich gezeichnet
  - **`werkzeuge/wege-pruefen.cjs`:** letzter Wert wählt die Teile (1 bis 4), so laufen drei gleichzeitig. Misst Abstand und Tempo neben Fußgängern nach
- **Zwischentest (gebaut 28.12.2026, online seit 29.12.2026):** Quiz mit 16 Aufgaben zu den Stationen 2 bis 6, dazu ein Blatt auf Papier
  - Dateien: `app/zwischentest.html`, `js/zwischentest.js` (oben alle Aufgaben mit Lösung und Erklärung), `css/zwischentest.css`, Bilder in `bilder/test/`
  - **Neue Fassung (31.12.2026, noch nicht online):** Rückmeldung nach jeder Aufgabe und gleiche Ansicht wie der Abschlusstest, Wunsch von Thomas. Online ist noch die Fassung, die erst am Ende auflöst
  - Ablauf (beide Tests): kein Ton. Nach „Prüfen“ steht gleich da, was stimmt und warum, danach ist die Aufgabe fest. Grün gefüllt = eigene richtige Antwort, gestrichelt = richtig, aber nicht angetippt, bei Reihenfolgen steht „bei dir 2“ daneben. Ohne Antwort heißt der Knopf „Überspringen“, offene Aufgaben kommen am Ende noch einmal dran. Dann das Ergebnis je Station, Link zur Station bei Lücken, alle Lösungen mit Erklärung. Der Stand bleibt nur im selben Tab (`sessionStorage`) und kommt nach „Zurück“ oder Neuladen wieder, ein neuer Aufruf beginnt von vorn
  - Im Stadtplan ein Halt ohne Nummer nach Station 6 (`RadlTests` in `js/stationen.js`), damit sich die Nummern der Stationen nicht verschieben
  - Bilder kommen aus den echten Szenen der Stationen: `node werkzeuge/test-bilder.cjs <Ziel> [Namen]`, danach verkleinert als WebP
  - Prüfung: `node werkzeuge/zwischentest-pruefen.cjs [Ordner|-] B H`. Sie rechnet auch die Kreuzungen mit Rechts vor Links nach
  - Das Blatt und seine Lösung stehen nicht in der Übersicht der Arbeitsblätter, sonst sähen die SuS die Lösung vor dem Test
- **Abschlusstest (gebaut 31.12.2026, nicht online, Ja von Thomas offen):** 20 Aufgaben, 28 Punkte, bestanden ab 16, hervorragend ab 26. Form und Themen wie beim Prüfbogen der Radfahrprüfung (Auflage 2025/2026), alle Texte und Bilder sind eigene
  - Dateien: `app/abschlusstest.html`, `js/abschlusstest.js` (alle Aufgaben), Bilder und Filme in `bilder/abschluss/`. Der Ablauf steht seitdem in `js/test-ablauf.js` und gilt für beide Tests, `css/zwischentest.css` auch
  - Ankreuzen: Eine oder mehrere Antworten können richtig sein, die SuS erfahren nicht, wie viele. Dazu drei Aufgaben mit Reihenfolge. Punkte gibt es nur, wenn die ganze Aufgabe stimmt. Diese Regel ist eine Annahme, der Bogen sagt dazu nichts
  - Fünf kurze Filme (stumm, etwa 5 Sekunden) halten an, bevor die Lösung zu sehen ist: `node werkzeuge/abschluss-filme.cjs <Ziel> [Namen] [probe]`. Bei „Bewegung reduzieren“ steht das letzte Bild da
  - Ergebnis in derselben Tabelle wie beim Zwischentest: sechs Gruppen (`gruppen`) statt der Stationen, dazu Punkte und der Satz zum Bestehen
  - Zehn realistische Bilder sind mit KI erstellt und so gekennzeichnet, zwei Schilderfotos sind von Thomas (dieselben wie auf dem Blatt zu Station 6)
  - Nicht in den Stationen geübt: Helm, Handy, Hilfe bei einem Unfall, Licht und Warnweste, Ausfahrten, Ball auf der Straße. Dort hilft nur die Erklärung in der Lösung. Gedacht für das Endkapitel
  - Bewusst weggelassen: Einbahnstraße (erst mit der Verkehrspolizei klären)
  - Prüfung: `node werkzeuge/abschlusstest-pruefen.cjs [Ordner|-] B H`
- **Doppeltipp auf den Pfeil weiter (28.12.2026, alle Stationen):** Der zweite Tipp zählt nie, auch wenn die Erklärung bei „Bewegung reduzieren“ sofort dasteht (`getippt` in `js/gefuehrt.js`, `js/uebung.js`). Als Doppeltipp gilt: weniger als 0,5 Sekunden Uhr der Übung und weniger als 0,9 echte Sekunden
- **Gemeinsamer Stand (28.12.2026):** Alle Stationen 1 bis 13 und der Zwischentest liegen zusammen auf Branch `claude/project-thread-tkmhzt` (PR 15). Nach jedem Zusammenführen `node werkzeuge/stadtplan-start-pruefen.cjs 1180 820` laufen lassen, es öffnet jede Station aus dem Stadtplan und startet jeden Teil
- **`app/ampel-polizei.html`:** Station 7 Ampel und Polizei, online seit 29.12.2026. Baut auf Straßenschilder 1 (PR 15) auf
  - **Kern:** Welches Zeichen gilt, wenn mehrere da sind? Erst Polizei, dann Ampel, dann Schild, dann rechts vor links. Grün heißt „du darfst“, nicht „es ist frei“
  - **Teil 1, Ampel:** Fahrt über die Ampelkreuzung, vier Ampelbilder als Übersicht, Ampelbilder ordnen, freie und besetzte Kreuzung bei Grün, Gelb, Ampel und Schild (Ampel an, Ampel aus), grüner Pfeil
  - **Teil 2, Polizei:** Polizistin auf der Kreuzung, drei Zeichen als Übersicht, warten oder fahren (Brust, Arm hoch, Seite, Rücken), Blick von oben, Polizei gegen Ampel, Rangfolge ordnen, vier Kreuzungen „Was gilt hier?“
  - **Fachlich:** StVO §§ 36, 37 und 11. Hebt die Polizistin den Arm, wartet jeder vor der Kreuzung. Wer schon auf der Kreuzung ist, räumt sie. Bei Gelb hält der Fuchs immer an, überall mit demselben Satz „Halte an. Gleich wird die Ampel rot.“ Der Fall „kurz vor der Haltlinie fährt er durch“ ist seit 28.12.2026 gestrichen: Thomas fand ihn für SuS auf dem Rad unklar. Nicht wieder einbauen. Der grüne Pfeil kommt nur einmal vor, die Schrittfolge gehört zu Station 8
  - **Merksatz:** vier Karten mit Nummer, Bild und Satz (`RANG`), gleicher Wortlaut in App und Arbeitsblatt, immer an beiden Stellen ändern. Einzige Ausnahme: Auf dem Blatt steht bei der Polizei „Achte auf Brust, Rücken und Seite.“, sonst verrät Aufgabe 6 die Lösung von Aufgabe 5
  - **Polizistin:** eigene Figur in `js/ampel-szene.js`, Weste mit „POLIZEI“, ohne Hoheitszeichen. Die Bilder `polizei-*.webp` macht `werkzeuge/polizei-bilder.cjs` daraus, nach jeder Änderung an der Figur neu erzeugen
  - **Arbeitsblatt öffentlich seit 28.12.2026**
  - **Durchsicht (28.12.2026):** Didaktik und Code mit je einem unabhängigen Claude, das Kontingent von Codex war leer. Alle Lösungen stimmen. Geändert: zwölf Textstellen, Standbilder nach jeder Antwort bei „Bewegung reduzieren“, die Leiste verdeckt den Fuchs nicht mehr, ein fehlendes Bild hält die Übung nicht mehr an.
  - **Für neue Stationen wichtig:** Nach `U.knoepfe` einmal `U.messen()` aufrufen, bevor die Kamera mit `flug` nachrückt. Bilder aus Dateien können im WLAN fehlen, darum einzeln abfangen (`einzeln`)
  - **Dateien:** `js/ampel-polizei.js` (Texte und Ablauf), `js/ampel-szene.js` (Ampeln, Schilder am Mast, Polizistin), `css/ampel-polizei.css`
  - **`werkzeuge/ampel-polizei-pruefen.cjs`:** spielt alles durch, auch falsch und mit den Pfeilen, und rechnet unabhängig nach, was an der Kreuzung gilt. Aufruf mit Ordner für Bilder oder `-`, Breite, Höhe und Teil (1, 2 oder 3). Nach jeder Änderung in den vier üblichen Größen laufen lassen
- **`app/rechts-abbiegen.html`:** Station 8 Rechts abbiegen, online seit 29.12.2026. Baut auf Straßenschilder 1 (PR 15) auf
  - **Aufbau (Auftrag von Thomas, 28.12.2026):** wie die fertigen Stationen, ohne Zwischenfragen gebaut. Kurze Animation, sechs Schritte als ruhige Bilder, Übung in zwei Teilen, Arbeitsblatt. Rückmeldung von Thomas steht aus
  - **Kern:** Wer abbiegt, lässt die Fußgänger zuerst gehen, auch bei Grün. Entscheidend ist, wohin jemand geht, nicht wo er steht
  - **Teil 1 Ruhige Straße:** sieben Stopps. Viermal dieselbe Frage „Muss der Fuchs noch warten?“, nur die Fußgänger ändern sich (geradeaus hinüber, schon an der Ecke vorbei, von der anderen Seite, steht an der Ecke)
  - **Keine Pfeile an Fußgängern (Rückmeldung von Thomas, 28.12.2026):** In echt weiß der Fuchs nicht, wohin jemand geht. Die Antwort muss am Bild zu sehen sein: Wer die Straße überquert, hat schon einen Fuß darauf (`schonDrauf`), wer weitergeht, ist gut vier Meter hinter der Ecke. Steht jemand an der Ecke, ist es offen, dann wartet der Fuchs (Stopp 7, Merksatz, Bild K auf dem Blatt)
  - **Teil 2 Ampelkreuzung:** Wer hat auch Grün? Danach führen die SuS den Fuchs selbst, vier Fälle (`FAELLE`): in den ersten vier Durchgängen schrittweise schwerer (`FOLGE`), danach zufällig und mit gemischten Karten
  - **Sechs Schritte:** gleicher Wortlaut in App, Merksatz und Arbeitsblatt, immer an allen Stellen ändern
  - **Fachlich:** StVO § 9 Abs. 1 und 3, § 37. Direkt vor dem Abbiegen schaut der Fuchs noch einmal nach hinten (§ 9 Abs. 1 Satz 4, entfällt laut StVO nur, wenn eine Gefährdung ausgeschlossen ist. In der Übung immer verlangt, seit der Durchsicht am 28.12.2026). Noch mit der Verkehrspolizei klären: über welche Schulter der zweite Blick geht
  - **Durchsicht mit Codex Astra (28.12.2026):** Didaktik von Übung und Blatt und der Code. Alle Lösungen stimmen. Geändert: zweiter Blick, Merksatz genauer, das Blatt verrät die Zeichnung zu Bild H nicht mehr, zwei Fußgänger gehen aneinander vorbei, Ampeln auf kleinen Bildschirmen frei. Bewusst geblieben: Nummern auf den Bildkarten (Regel von Thomas) und die Sätze unter den Bildern auf dem Blatt
  - **Bewusst ausgespart:** toter Winkel (Station 13) und der grüne Pfeil (Station 7)
  - **Dateien:** `js/rechts-abbiegen.js` (Texte und Ablauf), `js/rechts-szene.js` (baut auf `links-szene.js` auf, die Einmündung ist um 180 Grad gedreht), `css/rechts-abbiegen.css`. Für alle Stationen nutzbar: `js/schritte.js` (Schritte als ruhige Bilder, Sätze verdecken und aufdecken)
  - **Arbeitsblatt öffentlich seit 28.12.2026 (Ja von Thomas):** Blatt und Lösung liegen auf `main` in `app/blaetter`. Die Übung prüft Thomas noch
  - **`werkzeuge/rechts-abbiegen-pruefen.cjs`:** spielt beide Teile durch, auch falsch und mit den Pfeilen, und prüft bei jedem Schritt Bordstein, Hände am Lenker, Fußgänger und Ampel. Nach jeder Änderung in den vier üblichen Größen laufen lassen
- **`app/fussgaenger.html`:** Station 10 Fußgänger, online seit 29.12.2026. Baut auf Straßenschilder 1 (PR 15) auf
  - **Auftrag (Thomas, 28.12.2026):** in einem Lauf mit Übung, Blatt und Didaktik-Check gebaut, Korrekturen kommen danach
  - **Kern:** Schon wer über die Straße gehen möchte, zählt, nicht erst, wer auf dem Zebrastreifen geht. Auf dem Rad hat der Fuchs dort selbst keinen Vorrang
  - **Teil 1 Zebrastreifen:** zuschauen (Wo war die Frau, als der Fuchs gebremst hat?), vier Fälle mit derselben Frage (steht links am Rand, geht vorbei, redet, dreht sich zur Straße), ein haltendes Auto verdeckt ein Kind (Blick des Fuchses), dann bremsen die SuS dreimal selbst im richtigen Augenblick. Zuletzt möchte der Fuchs hinüber: fahren oder schieben
  - **Teil 2 Weg und Bus:** drei Situationen mit denselben drei Antworten: Kinder von hinten (klingeln), Bus mit offenen Türen (anhalten), voller Weg (anhalten)
  - **Selbst bremsen:** `RUNDEN` und `FOLGEN` in `js/fussgaenger.js`. Zu früh getippt heißt „Noch möchte niemand hinüber“, zu spät bremst der Fuchs selbst und die Fahrt kommt noch einmal. Nie ein Unfall. Bei „Bewegung reduzieren“ zwei Standbilder statt der Fahrt. Nach einem zu frühen Tipp kommt am Ende kein „Genau“ (`dochKeiner`)
  - **Fachlich:** StVO § 26 (Zebrastreifen), § 20 (Haltestelle), Zeichen 293, 350, 224, 240. Zeichen 224 ist selbst gezeichnet. Bewusst weggelassen: Bus mit Warnblinklicht. Das Schild Gemeinsamer Weg führt Station 6 ein, hier steht es nur am Weg. Fußgänger beim Abbiegen gehören zu Station 8 und 9
  - **Klingeln:** nur, wenn jemand den Fuchs nicht bemerkt (StVO § 16, Schallzeichen nur bei Gefahr). Fußgänger müssen auf dem gemeinsamen Weg keinen Platz machen, darum steht das nirgends
  - **Merksatz:** drei Karten Zebrastreifen, Haltestelle, Gemeinsamer Weg. Gleicher Wortlaut in `fussgaenger.html` und auf dem Arbeitsblatt, immer an beiden Stellen ändern
  - **Arbeitsblatt öffentlich seit 28.12.2026 (Ja von Thomas):** Blatt und Lösung liegen auf `main` in `app/blaetter`. Die Übung prüft Thomas noch
  - **Dateien:** `js/fussgaenger.js` (Texte und Ablauf), `js/fussgaenger-szene.js` (Straße mit Zebrastreifen, gemeinsamer Weg, Bus, Menschen, Fuchs schiebt), `css/fussgaenger.css`
  - **Durchsicht (28.12.2026):** Didaktik von Übung und Blatt und der Code mit Codex Astra, alle Lösungen stimmen, 20 Funde. Behoben sind alle bis auf einen: Der Hinweis „erst ohne den Merksatz versuchen“ steht nicht auf dem Blatt, weil es ohne App lösbar sein soll
  - **Für neue Stationen wichtig:** `sicht()` bekommt die Kamera als Funktion, dann stimmt das Bild auch, wenn das iPad mitten in einer Bewegung gedreht wird. Nach dem Aufbau eines Standbilds `U.messen()` und `U.zeichnen()` aufrufen. Vor einer Fahrt, bei der es auf den Augenblick ankommt, den Pfeil weiter kurz sperren, sonst beschleunigt ein Doppeltipp die Fahrt
  - **`werkzeuge/fussgaenger-pruefen.cjs`:** spielt beide Teile durch, auch falsch, mit den Pfeilen und mit weniger Bewegung. Prüft, dass niemand auf den Zebrastreifen fährt, solange dort jemand geht. Nach jeder Änderung in den vier üblichen Größen laufen lassen, die Abschnitte (fall, bremsen, weg, pfeile, ruhig) gehen gleichzeitig
- **`app/kreisverkehr.html`:** Station 11 Kreisverkehr, online seit 29.12.2026. Baut auf PR 15 auf
  - **Auftrag (Thomas, 28.12.2026):** in einem Lauf mit Übung und Blatt gebaut, Korrekturen kommen danach
  - **Kern:** Hinein ohne Handzeichen, hinaus mit Handzeichen. Wer im Kreis fährt, hat Vorfahrt. Typischer Fehler ist das Handzeichen beim Hineinfahren
  - **Eine Übung:** kurze Animation, fünf Schritte als ruhige Bilder, dreimal „Muss der Fuchs warten?“ an der Einfahrt (Auto von links, Auto von rechts, Auto blinkt), dann das Handzeichen selbst im richtigen Augenblick geben (zweite, dritte, erste Ausfahrt), Fußgänger an der Ausfahrt, zuletzt eine ganze Fahrt ohne Hilfen (`LAGEN`, vier Fälle)
  - **Weg vor dem Losfahren (Thomas, 29.12.2026):** Auch vor der letzten Fahrt zeigt der blaue Pfeil, wo der Fuchs hinausfährt. Beim Losfahren verschwindet er, dann fahren die SuS aus dem Gedächtnis. Das Selberfahren kommt in Station 14 als gemischte Schlussübung wieder
  - **Handzeichen im richtigen Augenblick:** Das kann das Blatt nicht. Zu früh getippt gibt es einen Hinweis, der Knopf ist kurz gesperrt und der Arm bleibt unten. Dauertippen führt deshalb nie zu „Genau“. Zu spät (`zuSpaet`) ist es, sobald der Weg nicht mehr für Blick, Handzeichen und beide Hände am Lenker reicht. Dann fährt der Fuchs noch eine Runde. Nie ein Unfall. Bei „Bewegung reduzieren“ Standbilder statt der Fahrt
  - **Fünf Schritte:** gleicher Wortlaut in App, Merksatz und Arbeitsblatt, immer an allen Stellen ändern. Die App liest sie aus dem Merksatz in `kreisverkehr.html`
  - **Fachlich:** StVO § 8 Abs. 1a (mit Zeichen 205 und 215 hat der Kreis Vorfahrt, beim Hineinfahren kein Blinken), § 9 Abs. 1 und 3 (Hinausfahren ist Abbiegen: rechts nach hinten schauen, ankündigen, vor dem Bogen noch einmal nach hinten schauen, Fußgänger zuerst). Vor jeder Einfahrt schaut der Fuchs nach links, auch wenn niemand kommt. Bewusst weggelassen: Kreisverkehr ohne diese Schilder (dort gilt rechts vor links) und Kreisverkehr mit Radweg. Der Fuchs fährt rechts im Kreis, das steht aber in keiner Aufgabe
  - **Arbeitsblatt öffentlich seit 28.12.2026 (Ja von Thomas):** Blatt und Lösung liegen auf `main` in `app/blaetter`. Die Übung prüft Thomas noch
  - **Dateien:** `js/kreisverkehr.js` (Texte und Ablauf), `js/kreisverkehr-szene.js` (Wege im Kreis, Autos mit Blinker, Fußgänger, Straße und Schilder aus `schilderwelt.js`), `css/kreisverkehr.css`. In `js/gefuehrt.js` neu: Gibt die Funktion in `lauf` `true` zurück, endet die Bewegung sofort. `angefangen` ist jetzt auch von außen nutzbar: Der Pfeil zurück führt nach „Losfahren“ an den Anfang der Fahrt
  - **Durchsicht (Codex Astra, 28.12.2026):** Didaktik, Blatt und Code, 32 Funde. Nicht übernommen: Merkkasten auf dem Blatt streichen (die SuS decken ihn zu und prüfen am Ende selbst) und der Hinweis, dass das Blatt in der App noch fehlt (Absicht). Mit der Verkehrspolizei noch klären: über welche Schulter der zweite Blick geht
  - **`werkzeuge/kreisverkehr-pruefen.cjs`:** spielt alles durch, auch falsch, mit den Pfeilen und mit weniger Bewegung, und misst Abstände. Nach jeder Änderung in den vier üblichen Größen laufen lassen, die Abschnitte (einfahrt, zeichen, knapp, selbst, pfeile, ruhig) gehen gleichzeitig
- **`app/radwege.html`:** Station 12 Radwege, online seit 29.12.2026. Bewusst knapp (Thomas, 28.12.2026: „wenn du was findest ganz knapp“), weil Station 6 die blauen Schilder schon erklärt
  - **Kern:** Auf dem Radweg hat der Fuchs Vorrang, aber andere können ihn übersehen. Endet der Radweg, haben die anderen Vorrang
  - **Ablauf:** ein Teil, acht kurze Schritte. Der Vorspann endet beim Bild der ersten Frage. Abbiegendes Auto zweimal (rollt weiter, wartet), Radweg links zweimal (Schild von hinten, Schild zum Fuchs), Ausfahrt am linken Radweg (Blick des Autofahrers antippen), Radwegende (Wer fährt zuerst?), Straße ohne Radweg (Lena ist 9, Tom ist 10), zum Schluss drei Stellen auf dem ganzen Weg finden
  - **Fachlich:** StVO § 2 Abs. 4 (linke Radwege), § 9 Abs. 3 (Abbiegende), § 10 (Ausfahrt, vom Radweg auf die Fahrbahn), § 2 Abs. 5 (Kinder dürfen bis zum zehnten Geburtstag auf den Gehweg und steigen ab, bevor sie eine Straße überqueren). Der Gehweg gehört laut Thomas (26.12.2026) hierher, die Schilder dazu in Station 6. Über die Straße zum linken Radweg schiebt der Fuchs. An der Seitenstraße stehen Zeichen 301 und 205 und die Furt ist markiert, an der Ausfahrt läuft der Radweg durch
  - **Bewusst weggelassen:** Bedeutung der Schilder (Station 6), Lastwagen und toter Winkel (Station 13), „Radverkehr frei“ allein am linken Radweg
  - **Während der Frage** blinkt das Auto weiter, im ersten Fall rollt es langsam und beginnt nach acht Sekunden von vorn (`solange`), damit es auch nach langem Überlegen noch fährt. Bei „Bewegung reduzieren“ steht „Auto rollt“ oder „Auto steht“ am Bild
  - **Merksatz:** vier Karten mit Bildern aus der Übung (`bilder/radwege-*.webp`). Gleicher Wortlaut in `radwege.html` und auf dem Arbeitsblatt, immer an beiden Stellen ändern
  - **Arbeitsblatt öffentlich seit 28.12.2026 (Ja von Thomas):** Blatt und Lösung liegen auf `main` in `app/blaetter`. Die Übung prüft Thomas noch
  - **Dateien:** `js/radwege.js` (Texte und Ablauf), `js/radwege-szene.js` (Straße mit Radweg rechts oder links, baut auf `wege-szene.js` auf), `css/radwege.css`
  - **Suchbild am Schluss:** Die Zahlen stehen neben der Straße und zeigen mit einer Linie auf die Stelle, sonst verdecken sie Auto und Radwegende. Auf Handys unter 740 Pixeln Höhe liegt der Weg quer (`klein()`)
  - **Durchsicht (28.12.2026):** Didaktik von Übung, Blatt, Lösung und Merksatz mit Codex Astra, 31 Funde. Nicht übernommen: Lena und Tom als Figuren zeigen (bleibt eine Wissensfrage), Merkkasten nach hinten rücken (Thomas will ihn vorn), größere Tippflächen an den Texten
  - **`werkzeuge/radwege-pruefen.cjs`:** spielt alles durch, auch falsch, mit den Pfeilen und mit weniger Bewegung, und misst Abstände, Reihenfolge am Radwegende und die Straßenseite nach. Nach jeder Änderung in den vier üblichen Größen und in 360 × 640 laufen lassen, die Abschnitte (rechts, links, pfeile, ruhig) gehen gleichzeitig
- **`app/toter-winkel.html`:** Station 13 Toter Winkel, online seit 29.12.2026
  - **Auftrag (Thomas, 28.12.2026):** in einem Lauf mit Übung und Blatt gebaut, viel 3D, vorher klären, welche Form der tote Winkel hat. Korrekturen kommen danach
  - **Form des toten Winkels, feste Vorgabe (Thomas, 29.12.2026):** überall gleich: rechts und links ein Dreieck, das am Spiegel beginnt und nach hinten breiter wird, dazu eine Fläche vor und eine hinter dem Lkw, etwa so breit wie er. Das gilt für App und Arbeitsblatt, **auch für spätere gemischte Übungen und Wiederholungsblätter**. In der App immer `zone()` nehmen, die Maße stehen in `RadlToterWinkel.WINKEL` und sind dieselben wie in der Merkgrafik auf dem Blatt. So zeigen es fast alle Grafiken im Netz (Bildersuche 29.12.2026, u. a. ADAC, Landesverkehrswacht NRW, DGUV). Die Flächen reichen bis an den Lkw heran, weil ein freier Streifen dort wie ein sicherer Weg aussähe. Keine Linie außen herum. Es bleibt eine Vereinfachung: Wie groß der tote Winkel ist, hängt von Fahrerhaus, Fenstern, Spiegeln und der Größe des Kindes ab, darum „schlecht oder gar nicht“ und „Bei jedem Lkw etwas anders“
  - **Ansicht:** Wo der tote Winkel zu sehen ist, schaut die Kamera von oben (`K.zone`), sonst verdeckt der Lkw das linke Dreieck. Der Baum und der Busch neben dem parkenden Lkw sind dafür weg. Der Blick vom Steuer ist unverändert
  - **Kern:** „Ich sehe den Lkw, also sieht der Fahrer mich“ stimmt nicht. Auch wer Vorrang hat, kann unsichtbar sein. Sicher ist Abstand hinter dem Lkw
  - **Teil 1 Am Steuer:** Die SuS sitzen im Fahrerhaus, wischen über das Bild und suchen den Fuchs. Dann tippen sie auf fünf Stellen und sehen jedes Mal im kleinen Fenster, was der Fahrer sieht. Zuletzt der Blick des Fuchses: Wer das Gesicht des Fahrers sieht, kann von ihm gut gesehen werden. Ob er einen bemerkt, weiß man damit noch nicht, darum nie „nur dann“ schreiben
  - **Teil 2 Der Lkw biegt ab:** Hinterräder fahren den engeren Bogen, zwei Fälle mit derselben Bewegung nach links (nur der Blinker ist anders), Platz an der roten Ampel wählen, zuletzt selbst losfahren. Mitten im Abbiegen hält der Lkw für eine Fußgängerin an, das sieht wie eine Lücke aus
  - **Der Lkw ist echt gerechnet:** 7,45 m lang, 2,45 m breit, 3,85 m hoch, Fahrerhaus innen hohl. Was der Fahrer sieht, ergibt sich aus Fenstern und Spiegel, der rechte Spiegel wird bei jedem Bild mitgemalt. Die Bahnen kommen aus Achsabstand und Einschlag der Räder. Alles in `js/toter-winkel-szene.js`
  - **Fachlich:** StVO § 9 Absatz 3 und 6. Rechts vorfahren ist bei genug Platz erlaubt (§ 5 Absatz 8), darum steht nirgends „verboten“. Abbiegeassistenten haben nur neuere Lkw, darum kommen sie nicht vor. Nie ein Unfall
  - **Tempo:** Durch die Rechtskurve fährt der Lkw höchstens 7 km/h. `rollt()` und `fahrplan()` in `js/toter-winkel.js` rechnen das aus, die Prüfung misst nach
  - **Losfahren:** frei ist der Weg, sobald der Lkw wieder gerade steht und sein Heck neben dem Weg des Fuchses ist (`FREI`). Der Fuchs steht auf derselben Spur hinter dem Lkw, darum steht dort nichts von Vorrang
  - **Durchsicht (28.12.2026):** Didaktik von Übung, Blatt und Lösung und der Code mit Codex Astra, 25 Funde. Eingearbeitet sind alle bis auf drei: Der Merksatz behält „Fahre nicht rechts neben ihm nach vorn“ ohne „Am sichersten“, weil die SuS eine klare Regel brauchen. Die Linie des Vorderrads bleibt unter dem Lkw verdeckt. Den Doppeltipp auf „Weiter“ behebt der gemeinsame Motor
  - **Merksatz:** drei Karten Toter Winkel, Abstand, Abbiegen. Gleicher Wortlaut in `toter-winkel.html` und auf dem Arbeitsblatt, immer an beiden Stellen ändern
  - **Arbeitsblatt:** Blatt und Lösung öffentlich seit 29.12.2026. Rückmeldung von Thomas (28.12.2026) umgesetzt: Merkgrafik im Merkkasten, Reihenfolge mit drei statt vier Bildern, Aufgabe mit den Kindern rund um den Lkw gestrichen
  - **Abnahme (Thomas, 29.12.2026):** alle Animationen der Stationen abgenommen, hier war nur noch die Form des toten Winkels zu ändern
  - **Dateien:** `js/toter-winkel.js` (Texte und Ablauf), `js/toter-winkel-szene.js` (Lkw, Blick des Fahrers, Bahnen), `css/toter-winkel.css`, baut auf `js/rechts-szene.js` auf
  - **`werkzeuge/toter-winkel-pruefen.cjs`:** spielt beide Teile durch, auch falsch, mit den Pfeilen und mit weniger Bewegung. Prüft mit Strahlen vom Auge des Fahrers, wo er den Fuchs wirklich sieht, dass der orange Bereich dazu passt, die vereinbarte Form hat und ganz im Bild ist, dass der Lkw nie über den Bordstein fährt und dass der Fuchs mindestens 4 m Abstand hält. Abschnitte (steuer, abbiegen, pfeile, ruhig) gleichzeitig in den vier üblichen Größen laufen lassen
- **Kein Vorlesen (entschieden 26.12.2026):** Lautsprecher und Vorlesen fallen überall weg. Ein Tonschalter nur dort, wo es Geräusche oder Musik gibt, also in den Kleinen Übungen und im Stadtplan
- **Banner (entschieden 26.12.2026):** Bewegt sind nur Wolken und Schwanz, sonst steht alles still. Kein fahrender Radfahrer. Die drei Bilder `banner-schwanz*.webp` macht `werkzeuge/banner-schwanz.py` aus `banner.webp`
- **Startseite bleibt dünn (entschieden 25.12.2026):** nur, was es schon gibt. Texte zu Ablauf und Lektionen kommen erst dazu, wenn die Lektionen stehen
- **Drei Angebote auf der Startseite (Thomas, 27.12.2026):** Kleine Übungen und Stadtplan tragen die kleine Marke „digital“, Arbeitsblätter die Marke „analog“ (`class="art"`). Die Probeszene „Wer darf zuerst fahren?“ ist weg
  - **Arbeitsblätter:** Der Banner führt zur Sammlung `app/arbeitsblaetter.html`. Jede Station mit `blatt` in `js/stationen.js` bekommt dort eine Karte, dazu gehört ein Bild `bilder/blatt-<Seite der Station>.webp` (640 Pixel breit). Solange `RadlBlatt.online` aus ist, steht dort „Kommt bald“. Basics steht vor Station 2, ist keine Station und darum in `js/arbeitsblaetter.js` eingetragen (`BASICS`, Bild `bilder/blatt-basics.webp`), ohne QR-Code und ohne Punkt im Stadtplan. Der Zwischentest ist noch nicht öffentlich
  - **Lösungen (Thomas, 27.12.2026):** eigener Abschnitt unter den Blättern, öffentlich wie die Blätter, `Losfahren-Loesung.pdf` neben `Losfahren-Arbeitsblatt.pdf`. Am Schild und am Ende der Übung steht nur das Blatt
- **Kleine Übungen (entschieden 26.12.2026):** Banner auf der Startseite, darunter die Übungen als Karten zum Wischen, mit Pfeil ab drei Karten. Nur auf der Startseite, nicht im Stadtplan
  - **Karten:** in `app/index.html`. „Wird noch gebaut“ bleibt, bis die Übung spielbar ist, dann wird die Karte zum Link mit „Starten“ und rückt nach vorn. Perspektivwechsel, Schilder erkennen und Das verkehrssichere Fahrrad sind verlinkt
  - **„Alle zeigen“:** erst ab etwa acht Übungen
  - **Gemeinsame Regeln (Thomas, 26.12.2026):** In jeder Kleinen Übung blättern Pfeile zurück und weiter, auch mitten in einer Aufgabe. Der Pfeil weiter wird voll, sobald eine Aufgabe gelöst ist. Richtige Lösungen werden grün mit Haken. Grün heißt nur „richtig gelöst“, Gelb zeigt, was erklärt wird (rechte Seite, Vorfahrtstraße). Beides steckt in `js/uebung.js` und `css/uebung.css`
  - **Startbild (Thomas, 26.12.2026):** ruhige Fläche mit „Aufgabe“ und „Ziel“, daneben ein rundes Fenster in die Szene. Nach „Los geht’s“ öffnet es sich, dazu spielt eine kurze Melodie. Bei Schilder erkennen und Perspektivwechsel eingebaut, gilt auch für neue Übungen
  - **Ton:** keine Dauermusik. Melodie beim Öffnen, danach still, kurze Klänge bei richtigen Lösungen, wichtigen Knöpfen und am Ende, kein Fehlerton. Im Stadtplan zwei kurze Töne beim Antippen einer Station. Alles in `js/ton.js` selbst berechnet. Der Lautsprecher (in den Übungen oben links, im Stadtplan unten) schaltet stumm, die Wahl bleibt auf dem Gerät gespeichert
- **Lektionen 4 bis 13:** sachliches Oberthema und eine neutrale Zeile, die nichts vorwegnimmt. Inhalte der Übungen sind noch nicht bestimmt, ein Tipp zeigt nur den Hinweis „Wird noch gebaut“

## Erstes Teilziel (entschieden 25.12.2026)

Kleiner Prototyp: eine Kreuzung mit Ampel, ein Auto und der Fuchs. Erst wenn Verkehrslogik und Optik stimmen, wird aus Bausteinen mehr gebaut.

### Ablauf der Ampelkreuzung (abgenommen 25.12.2026)

| Nr. | Ampel Fuchs | Ampel Auto | Fuchs | Auto |
|---|---|---|---|---|
| 1 | Grün | Rot | fährt | wartet an der Haltlinie |
| 2 | Gelb | Rot | hält an, wenn das noch sicher geht, sonst fährt er durch | wartet |
| 3 | Rot | Rot | wartet | wartet |
| 4 | Rot | Rot und Gelb | wartet | macht sich bereit, steht noch |
| 5 | Rot | Grün | wartet | fährt |
| 6 | Rot | Gelb | wartet | hält an, wenn das noch sicher geht, sonst fährt es durch |
| 7 | Rot | Rot | wartet | wartet |
| 8 | Rot und Gelb | Rot | macht sich bereit, steht noch | wartet |

Nie haben beide zugleich Grün, Gelb dauert 3 Sekunden. Danach: abbiegen mit querenden Fußgängern.

### Ablauf Rechts vor Links (gebaut 25.12.2026)

Kreuzung ohne Schilder, Ampeln und Linien wie in einer Tempo-30-Zone (StVO § 8 Absatz 1, § 45 Absatz 1c).

| Fall | Schritt | Fuchs | Auto |
|---|---|---|---|
| Auto von rechts | 1 | bremst, schaut nach links und rechts | kommt, wird langsamer |
| | 2 | hält vor der Kreuzung | fährt zuerst |
| | 3 | schaut noch einmal, fährt dann | ist vorbei |
| Auto von links | 1 | bremst, schaut nach links und rechts | bremst |
| | 2 | sieht, dass das Auto wartet, und fährt zuerst | steht vor der Kreuzung |
| | 3 | ist vorbei | fährt dann |
| Kein Auto | 1 | bremst, schaut nach links und rechts | |
| | 2 | fährt ohne anzuhalten weiter | |

**Haltepunkte (gebaut 25.12.2026, die vier Stellen hat Thomas freigegeben, die genauen Texte noch nicht):** An diesen Stellen hält das Bild an, bis jemand auf „Weiter“ tippt. Ein heller Fächer zeigt, wohin der Fuchs schaut. Das Prüfskript vergleicht jeden Text mit dem, was gerade passiert.

| Haltepunkt | Auto von rechts | Auto von links | Kein Auto |
|---|---|---|---|
| Was gilt hier? | ja | ja | ja |
| Langsam heran | ja | | |
| Wer darf zuerst? (Frage) | das Auto | der Fuchs | muss nicht warten |
| Noch ein Blick | nach dem Warten | wartet das Auto wirklich? | |

### Regeln im Freien Feld (gebaut 25.12.2026, Vorschau)

| Was steht da | Was passiert |
|---|---|
| nichts | rechts vor links, wer links abbiegt, wartet auf den Gegenverkehr |
| Ampel | gilt vor den Schildern, Halten an der Haltlinie, bei Gelb halten, wenn es noch sicher geht |
| Stoppschild | ganz anhalten, dann Vorfahrt gewähren |
| Vorfahrt gewähren | warten, halten nur, wenn jemand kommt |
| Vorfahrtstraße, Vorfahrt | fährt zuerst |
| Zebrastreifen | Fußgänger zuerst, niemand bleibt darauf stehen |
| Abbiegen | Fußgänger auf der Straße, in die man abbiegt, gehen zuerst |
| Kreisverkehr | wer im Kreis fährt, hat Vorfahrt, Fußgänger gehen in zwei Abschnitten über die Insel |
| Parkendes Auto | Gegenverkehr zuerst, dann mit Abstand vorbei (StVO § 6) |
| Alle warten bei rechts vor links | nach 6 Sekunden fährt eines zuerst, dazu ein Hinweis auf die Verständigung (StVO § 11 Absatz 3) |
| Regeln aus | alle fahren einfach los |

- **Ampel:** Eine hinstellen, die anderen drei stellen sich passend dazu auf. Nie haben beide Richtungen zugleich Grün
- **Zebrastreifen:** lässt sich auf jede Straße legen und verschieben, Zeichen 350 kommt auf beiden Seiten mit. Es gibt nur einen, Überwege liegen weit auseinander
- **Nie zusammen:** Ampel und Zebrastreifen schließen sich aus (VwV-StVO zu § 26, Randnummer 5)
- **Mittellinie:** auf allen Straßen (Zeichen 340). In Tempo-30-Zonen ist sie nicht erlaubt (StVO § 45 Absatz 1c), dort müsste sie weg
- **An der Ampel:** nur die Haltlinie, keine Fußgängerfurten (Thomas, 25.12.2026)
- **Schilder:** nur die vier Vorfahrtszeichen, sie wirken alle. Sie gehören zusammen, die anderen Straßen bekommen das passende Schild dazu (VwV-StVO zu den Zeichen 205, 206, 301, 306). Schilder ohne Wirkung sind aus der Auswahl
- **Vor dem Zebrastreifen:** Mittellinie 30 m durchgezogen (R-FGÜ 2001, Abschnitt 3.1). Deshalb nie zusammen mit dem parkenden Auto
- **Kreisverkehr:** 26 m Durchmesser, Zebrastreifen 5 m abgesetzt. Keine Wartelinien (Thomas, 25.12.2026), sie sind freiwillig
- **Fahrzeuge** rasten immer auf ihrer Fahrspur ein, umgedreht stehen sie auf der anderen Seite

### Verkehrsübungsplatz (gebaut 26.12.2026, Vorschau)

| Wo | Was passiert |
|---|---|
| Ampelkreuzung links | schaltet von selbst oder von Hand, halten vor der Haltlinie |
| Kreisverkehr rechts | wer im Kreis fährt, hat Vorfahrt (Zeichen 205 und 215) |
| vier Einmündungen oben, links und rechts | ohne Schilder rechts vor links. Die SuS können jede einzeln beschildern |
| zwei Einmündungen unten | Zeichen 301 auf der unteren Straße, Zeichen 205 aus der Seitenstraße, das gilt auch gegenüber dem Radweg |
| Radweg unten | muss benutzt werden (Zeichen 237), am Ende Handzeichen vor dem Einfädeln |
| Zebrastreifen oben | Fußgänger zuerst, niemand bleibt darauf stehen |
| Stau hinter einer Kreuzung | niemand fährt ein, solange dahinter kein Raum ist (StVO § 11 Absatz 1) |

- **Nur Räder und Fußgänger**, keine Autos, wie auf einem echten Übungsplatz
- **Kein Ende:** Alle fahren weiter und biegen zufällig ab. Wer ein Rad antippt, wählt die Richtung an der nächsten Kreuzung, auch während der Fahrt
- **Fest auf dem Platz:** Ampel, Kreisverkehr, Zebrastreifen, Radweg und ihre Schilder. „Alles wegräumen“ lässt sie stehen
- **Zu Fuß** nur am Zebrastreifen und abseits der Kreuzungen über die Straße (StVO § 25 Absatz 3)
- **Offen:** am echten iPad testen. Wartelinien am Kreisverkehr sind hier eingezeichnet, auf der Fläche „Kreisverkehr“ nicht

## Leitideen (besprochen 25.12.2026, noch nicht im Einzelnen entschieden)

- **Baukasten:** Landschaft, Fahrrad und Fuchs bleiben gleich, nur die Verkehrssituation wechselt. Wer fährt und wer wartet, muss exakt stimmen
- **Start einer Lektion:** kurze Animation oder Comic als Aufhänger, der Radlfuchs erzählt etwas
- **Vom Lernen zum Fahren:** Schwieriges wie das Linksabbiegen in 8 Schritten lernen die SuS zuerst am Platz, üben es dann in der Simulation mit mehr Reizen und später auf dem Verkehrsübungsplatz. Das bereitet auch auf die Theorieprüfung vor

## Umgang mit Quellen

- Die Themen ergeben sich aus der Schnittmenge mehrerer Hefte und weiterer Quellen, nicht aus einem einzelnen Heft
- Gliederung, Überschriften, Texte, Aufgaben und Bilder entstehen eigenständig

## Offene Fäden

- Fortschritt bis zur Prüfung und Prüfungsfragen am Ende jeder Lektion: ja oder nein
