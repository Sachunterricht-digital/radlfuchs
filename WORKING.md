Radlfuchs: freier Verkehrsübungsplatz fürs Fahrrad. Fahrzeuge, Ampeln und Verkehrszeichen auf eine Kreuzung ziehen und losfahren lassen.

## Ziel

- **App:** Verkehrserziehung und Fahrrad an einem Ort
- **Dashboard:** Lektionen zum Aussuchen
- **Lektion 1:** dieser Simulator, flüssiger und mit weiteren Hintergründen
- **Weitere Lektionen:** strukturierte Verkehrssituationen nach den Arbeitsheften

## Stand

- **`index.html`:** Simulator, unverändert aus dem alten Repo
- **`landing.html`:** alte Startseite, Bild und Startknopf zeigen jetzt auf dieses Repo
- **`images/`:** Fahrzeuge und Verkehrszeichen als SVG

- **`app/`:** Vorschau der neuen Startseite (`index.html`) und des Menüs mit Stadtplan (`stadtplan.html`), Branch `vorschau-startseite-stadtplan`, noch nicht auf `main`
  - **`js/stationen.js`:** Namen, Zeilen und Plätze der Stationen, einzige Stelle zum Ändern
  - **`js/verkehr.js`:** Verkehrsregeln ohne Zeichencode. **`js/karte.js`** zeichnet
  - **`js/menue.js`:** Adresse des Simulators für das Freie Feld, für eine Offline-Fassung auf einen Pfad im Ordner umstellen
- **Richtungspfeile (25.12.2026):** türkis, höchstens 2,3 Sekunden, in `js/karte.js` (`PFEIL`). Nur beim Abbiegen und in der Nahansicht, wenn sich Wege kreuzen. Sie zeigen die Richtung, nie die Vorfahrt, und bei Rot erscheint keiner
  - **Stationen 7 und 8:** In der Nahansicht kommt regelmäßig ein Auto und biegt ab, `abbieger` in `js/stationen.js`
- **`werkzeuge/karte.py`:** zeichnet `app/bilder/stadtplan.svg`. Nie die SVG von Hand ändern
- **`werkzeuge/verkehr-pruefen.js`:** nach jeder Änderung an `verkehr.js` laufen lassen, `node werkzeuge/verkehr-pruefen.js 30 1` (Minuten, Startzahl), mehrere Startzahlen
- **Kein Vorlesen (entschieden 26.12.2026):** Lautsprecher und Vorlesen fallen überall weg. Ein Tonschalter nur dort, wo es Geräusche oder Musik gibt. `js/vorlesen.js` löschen, sobald keine Seite sie mehr lädt
- **Banner (entschieden 26.12.2026):** Bewegt sind nur Wolken und Schwanz, sonst steht alles still. Kein fahrender Radfahrer. Die drei Bilder `banner-schwanz*.webp` macht `werkzeuge/banner-schwanz.py` aus `banner.webp`
- **Startseite bleibt dünn (entschieden 25.12.2026):** nur, was es schon gibt. Texte zu Ablauf und Lektionen kommen erst dazu, wenn die Lektionen stehen
- **Kleine Übungen (entschieden 26.12.2026):** Banner auf der Startseite, darunter die Übungen als Karten zum Wischen, mit Pfeil ab drei Karten. Nur auf der Startseite, nicht im Stadtplan
  - **Karten:** in `app/index.html`. „Wird noch gebaut“ bleibt, bis die Übung spielbar ist, dann wird die Karte zum Link mit „Starten“ und rückt nach vorn. Perspektivwechsel ist verlinkt, die Seite selbst kommt mit PR 6
  - **„Alle zeigen“:** erst ab etwa acht Übungen
- **Lektionen 2 bis 13:** sachliches Oberthema und eine neutrale Zeile, die nichts vorwegnimmt. Inhalte der Übungen sind noch nicht bestimmt, „Ansehen“ zeigt nur die Stelle nah und den Hinweis „Wird noch gebaut“

## Erstes Teilziel (entschieden 25.12.2026)

Kleiner Prototyp: eine Kreuzung mit Ampel, ein Auto und der Fuchs. Erst wenn Verkehrslogik und Optik stimmen, wird aus Bausteinen mehr gebaut.

## Leitideen (besprochen 25.12.2026, noch nicht im Einzelnen entschieden)

- **Baukasten:** Landschaft, Fahrrad und Fuchs bleiben gleich, nur die Verkehrssituation wechselt. Wer fährt und wer wartet, muss exakt stimmen
- **Start einer Lektion:** kurze Animation oder Comic als Aufhänger, der Radlfuchs erzählt etwas
- **Vom Lernen zum Fahren:** Schwieriges wie das Linksabbiegen in 8 Schritten lernen die SuS zuerst am Platz, üben es dann in der Simulation mit mehr Reizen und später auf dem Verkehrsübungsplatz. Das bereitet auch auf die Theorieprüfung vor

## Umgang mit Quellen

- Die Themen ergeben sich aus der Schnittmenge mehrerer Hefte und weiterer Quellen, nicht aus einem einzelnen Heft
- Gliederung, Überschriften, Texte, Aufgaben und Bilder entstehen eigenständig

## Offene Fäden

- Fortschritt bis zur Prüfung und Prüfungsfragen am Ende jeder Lektion: ja oder nein
- Weitere Hintergründe für den Übungsplatz, Bewegung der Fahrzeuge
