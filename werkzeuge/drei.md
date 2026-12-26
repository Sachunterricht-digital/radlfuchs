# `app/bibliothek/drei.js`

Enthält nur die benutzten Teile von three.js 0.188.0 (MIT-Lizenz, https://threejs.org), damit die Szenen ohne Internet laufen. Die Datei nie von Hand ändern.

Neu erzeugen, in einem leeren Ordner außerhalb des Repos:

1. `npm install three@0.188.0 esbuild`
2. `werkzeuge/drei-eingang.js` dorthin kopieren. Darin steht, welche Teile gebraucht werden
3. `npx esbuild drei-eingang.js --bundle --minify --format=iife --global-name=THREE --target=safari15 --legal-comments=none --outfile=drei.js`
4. Die erste Zeile mit Version und Lizenz aus der alten Datei übernehmen
