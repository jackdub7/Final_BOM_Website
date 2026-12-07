// Assembles src/* into a single self-contained index.html
const fs = require('fs'), path = require('path');
const r = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const out = r('shell.html')
  .replace('/*@@CSS@@*/', () => r('styles.css'))
  .replace('/*@@DATA@@*/', () => r('data-core.js') + '\n' + r('data-talks.js'))
  .replace('/*@@LOGIC@@*/', () => r('logic.js'))
  .replace('/*@@APP@@*/', () => r('app.js'));
fs.writeFileSync(path.join(__dirname, '..', 'index.html'), out);
console.log('index.html written:', (out.length / 1024).toFixed(1) + ' KB');
