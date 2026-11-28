// Extrait le JS de index.html et lance node --check
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error('Aucun <script> trouve'); process.exit(1); }
const tmp = path.join(os.tmpdir(), 'az104-extract.js');
fs.writeFileSync(tmp, m[1]);
const r = cp.spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8' });
if (r.status === 0) console.log('OK : syntaxe JS valide (' + m[1].split('\n').length + ' lignes)');
else { console.error(r.stderr); process.exit(1); }
