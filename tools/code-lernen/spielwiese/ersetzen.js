// Mehrere exakte Ersetzungen in einer Datei; jeder Anker muss genau einmal vorkommen, sonst passiert nichts.
// Aufruf: node tools/code-lernen/spielwiese/ersetzen.js <datei> <paare.js>   (paare.js: module.exports = [[alt, neu], …])
const fs = require('fs'), path = require('path');
const f = process.argv[2], paare = require(path.resolve(process.argv[3]));
let s = fs.readFileSync(f, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
for (const [a, b] of paare) { const n = s.split(a).length - 1; if (n !== 1) { console.error('Anker ' + n + '×: ' + a.slice(0, 80)); process.exit(1); } s = s.replace(a, () => b); }
fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s); console.log('ok ' + f);
