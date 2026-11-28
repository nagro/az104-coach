// Assemble index.html (GitHub Pages / PWA) et artifact.html (claude.ai) a partir de src/parts
const fs = require('fs'), path = require('path');
const d = path.join(__dirname, 'parts'), rd = f => fs.readFileSync(path.join(d, f), 'utf8').replace(/\r\n/g, '\n');
let html = rd('p1.html').replace('{{LIGHT}}', rd('tokens-light.css').trim()).split('{{DARK}}').join(rd('tokens-dark.css').trim());
const js = ['j1.js', 'j2.js', 'j3.js', 'j4.js', 'j5.js'].map(rd).join('\n');
html = html.trimEnd() + '\n<script>\n' + js + '\n</script>\n';
// Version autonome : doctype, charset et viewport (sinon quirks mode et page dezoomee sur mobile)
const head = '<!doctype html>\n<html lang="fr">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="theme-color" content="#0b5cad">\n';
fs.writeFileSync(path.join(__dirname, '..', 'index.html'), head + html);
// Version Artifact claude.ai : le squelette est ajoute par la plateforme
fs.writeFileSync(path.join(__dirname, '..', 'artifact.html'), html);
console.log('index.html + artifact.html', Buffer.byteLength(head + html), 'octets');
