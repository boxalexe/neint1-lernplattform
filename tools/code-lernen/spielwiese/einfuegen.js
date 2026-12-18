// Neue Szene ans Ende einer Szenendatei hängen, vor den Schluss der IIFE. Zeilenenden der Datei (CRLF/LF) bleiben erhalten.
// Aufruf: node tools/code-lernen/spielwiese/einfuegen.js code-lernen/js/spielwiese/szenen-flug.js <stueck.js>
const fs = require('fs'); const f = process.argv[2]; let s = fs.readFileSync(f, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
const add = fs.readFileSync(process.argv[3], 'utf8').replace(/\r\n/g, '\n'); const end = "})(typeof window !== 'undefined' ? window : globalThis);";
const k = s.lastIndexOf(end); if (k < 0) throw new Error('Schluss der IIFE nicht gefunden');
s = s.slice(0, k).replace(/\n+$/, '\n') + add + end + '\n'; if (crlf) s = s.replace(/\n/g, '\r\n'); fs.writeFileSync(f, s); console.log('ok', f);
