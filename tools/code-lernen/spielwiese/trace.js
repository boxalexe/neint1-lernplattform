// Pseudocode ausführen und jedes Ereignis zeigen (Zeile 0-basiert, Variablen danach, Ausgabe bisher, Meldung).
// Aufruf: node tools/code-lernen/spielwiese/trace.js <datei.txt> [eingabe1 eingabe2 …]
const { ROOT } = require('./_umgebung');
global.window = globalThis; require(ROOT + '/js/pseudo.js');
const src = require('fs').readFileSync(process.argv[2], 'utf8');
const r = window.Pseudo.run(src, { inputs: process.argv.slice(3), festeEingaben: true });
for (const e of r.events) { const v = Object.assign({}, ...e.scopes.map((s) => s.vars)); console.log(e.line, JSON.stringify(v), e.end ? 'END' : '', JSON.stringify(e.out), (e.msg || '').slice(0, 90)); }
if (r.error) console.log('FEHLER', r.error.msg);
