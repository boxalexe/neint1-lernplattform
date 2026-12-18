// Gemeinsame Helfer der Spielwiesen-Werkzeuge.
// laden(): Interpreter, Inhalte und alle Szenen in Node laden (ohne Browser), gibt window.Spielwiese zurück.
// browser(): Playwright laden. Reihenfolge: Umgebungsvariable PLAYWRIGHT (Pfad zum Paket), sonst require('playwright').
// BASIS: Adresse des lokalen Servers, Standard http://127.0.0.1:8765 (python -m http.server 8765 --bind 127.0.0.1 im Repo-Wurzelordner).
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..', '..', 'code-lernen');
function laden() {
  global.window = globalThis;
  require(ROOT + '/js/pseudo.js'); require(ROOT + '/js/uml.js'); require(ROOT + '/js/core.js');
  const html = fs.readFileSync(ROOT + '/index.html', 'utf8');
  for (const m of html.matchAll(/src="(?:\/code-lernen\/)?(js\/content\/[^"?]+)[^"]*"/g)) require(ROOT + '/' + m[1]);
  const app = fs.readFileSync(ROOT + '/js/app.js', 'utf8');
  const dateien = JSON.parse(app.match(/SW_DATEIEN = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  for (const f of dateien) vm.runInThisContext(fs.readFileSync(ROOT + '/js/spielwiese/' + f, 'utf8'), { filename: f });
  return globalThis.Spielwiese;
}
function browser() {
  try { return require(process.env.PLAYWRIGHT || 'playwright'); }
  catch (e) { console.error('Playwright fehlt: npm i -D playwright && npx playwright install chromium, oder PLAYWRIGHT=<pfad zum paket> setzen'); process.exit(2); }
}
const BASIS = (process.env.SW_BASIS || 'http://127.0.0.1:8765').replace(/\/$/, '');
module.exports = { ROOT, laden, browser, BASIS };
