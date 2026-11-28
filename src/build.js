// Assemble index.html a partir de src/parts
const fs = require('fs'), path = require('path');
const d = path.join(__dirname, 'parts'), rd = f => fs.readFileSync(path.join(d, f), 'utf8').replace(/\r\n/g, '\n');
let html = rd('p1.html').replace('{{LIGHT}}', rd('tokens-light.css').trim()).split('{{DARK}}').join(rd('tokens-dark.css').trim());
const js = ['j1.js', 'j2.js', 'j3.js', 'j4.js', 'j5.js'].map(rd).join('\n');
html = html.trimEnd() + '\n<script>\n' + js + '\n</script>\n';
fs.writeFileSync(path.join(__dirname, '..', 'index.html'), html);
console.log('index.html', Buffer.byteLength(html), 'octets');
