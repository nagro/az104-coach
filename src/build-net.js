const fs = require('fs');
const path = require('path');
const obj = {
  module: 'net',
  title: 'Fondamentaux réseau',
  domain: 'prereq',
  lessons: [1, 2, 3, 4, 5].map(n => require('./net/l' + n + '.js'))
};
const out = path.join(__dirname, '..', 'content', '00-net-fundamentals.json');
fs.writeFileSync(out, JSON.stringify(obj, null, 1), 'utf8');
console.log('written', out);
