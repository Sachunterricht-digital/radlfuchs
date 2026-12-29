/* Packt die Verkehrszeichen für die Übung „Schilder erkennen“ in app/js/schilder-bilder.js.
   Aufruf nach jeder Änderung an einem dieser Schilder: node werkzeuge/schilder-bilder.cjs
   Als Text in einer Datei lassen sie sich überall auf die 3D-Schilder legen, auch ohne Server */
const fs = require('fs'), app = __dirname + '/../app/', b = {};
const NAMEN = ['101', '102', '123', '136-10', '138-10', '205', '206', '215', '220-10', '237', '239', '240', '241-30', '242.1', '244.1', '250', '254', '260', '267', '274-30', '301', '306', '325.1', '325.2', '350-10', '1002-10', '1002-11', '1002-20', '1002-21', '1022-10'];
// Jedes Schild bekommt width, height und viewBox, sonst zeichnen es nicht alle Browser gleich
const mass = s => { const kopf = s.match(/<svg[^>]*>/)[0], w = n => (kopf.match(new RegExp('\\s' + n + '="([^"]+)"')) || [])[1], v = (w('viewBox') || `0 0 ${w('width')} ${w('height')}`).split(/[\s,]+/); return s.replace(kopf, kopf.replace(/\s(viewBox|width|height)="[^"]*"/g, '').replace('<svg', `<svg width="${v[2]}" height="${v[3]}" viewBox="${v.join(' ')}"`)); };
for (const n of NAMEN) b[n] = mass(fs.readFileSync(app + 'bilder/schilder/' + (n.startsWith('10') && n.length > 5 ? 'Zusatzz' : 'Z') + 'eichen_' + n + '.svg', 'utf8').replace(/<\?xml[^>]*\?>|<!--[\s\S]*?-->|<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)/g, '').replace(/\s+/g, ' ').trim());
fs.writeFileSync(app + 'js/schilder-bilder.js', '/* Erzeugt von werkzeuge/schilder-bilder.cjs, nicht von Hand ändern */\nwindow.RadlSchilderBilder = ' + JSON.stringify(b, null, 1).replace(/<\//g, '<\\/') + ';\n');
