// Prüft die Szenen der Spielwiese (docs/spielwiese.md):  node tools/code-lernen/spielwiese-check.js
// - jede Szene gehört zu einer Lektion und einer Welt aus der Matrix (js/content/spielwiese.js)
// - Pseudocode läuft in jedem Fall ohne Fehler durch, vorgegebene Schritte zeigen auf echte Zeilen
// - Endmarken (@3) in Java und Python zeigen auf echte Pseudocode-Zeilen, jede ausgeführte Zeile hat eine Entsprechung
// - Java wird übersetzt und ausgeführt, Python ausgeführt; beide Ausgaben stimmen mit dem Pseudocode überein (je Fall)
// - bild() und hud() laufen für jeden Schritt ohne Ausnahme
// - Challenges: Lösung besteht, jede andere Lückenkombination fällt durch (sonst Hinweis), genau eine richtige Wahl
// Compiler: JAVAC, JAVA, PYTHON aus der Umgebung, sonst javac, java, python aus dem PATH. Fehlt einer, steht NOT RUN da.
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm'), cp = require('child_process');
const root = path.join(__dirname, '..', '..', 'code-lernen');
global.window = globalThis;
require(path.join(root, 'js/pseudo.js'));
require(path.join(root, 'js/uml.js'));
require(path.join(root, 'js/core.js'));
const A = globalThis.Academy;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/src="(?:\/code-lernen\/)?(js\/content\/[^"?]+)[^"]*"/g)) require(path.join(root, m[1]));
const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const dateien = JSON.parse((app.match(/SW_DATEIEN = (\[[^\]]*\])/) || [])[1].replace(/'/g, '"'));
for (const f of dateien) vm.runInThisContext(fs.readFileSync(path.join(root, 'js/spielwiese', f), 'utf8'), { filename: f });
const SW = globalThis.Spielwiese;

let fehler = 0, hinweise = 0;
const bad = (m) => { fehler++; console.log('FEHLER  ' + m); };
const warn = (m) => { hinweise++; console.log('Hinweis ' + m); };
const norm = (s) => String(s).replace(/\r\n/g, '\n').replace(/\s+$/, '');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spielwiese-'));
function lauf(cmd, args, opt) {
  const r = cp.spawnSync(cmd, args, Object.assign({ encoding: 'utf8', timeout: 30000 }, opt));
  if (r.error) return { nicht: true, msg: r.error.message };
  return { code: r.status, out: r.stdout || '', err: r.stderr || '' };
}
const JAVAC = process.env.JAVAC || 'javac', JAVA = process.env.JAVA || 'java', PY = process.env.PYTHON || 'python';
let javaDa = true, pyDa = true;
function java(name, lines) {
  if (!javaDa) return null;
  const src = SW.zeilen(lines).map((l) => l.t).join('\n') + '\n', cls = (src.match(/public class (\w+)/) || [])[1];
  if (!cls) return { fehler: 'keine public class' };
  const dir = path.join(tmp, name); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, cls + '.java'), src);
  const c = lauf(JAVAC, ['-encoding', 'UTF-8', '-Xlint:none', '-d', dir, path.join(dir, cls + '.java')]);
  if (c.nicht) { javaDa = false; console.log('NOT RUN Java: ' + JAVAC + ' nicht gefunden (JAVAC setzen)'); return null; }
  if (c.code !== 0) return { fehler: 'javac: ' + c.err.trim().split('\n').slice(0, 4).join(' | ') };
  const r = lauf(JAVA, ['-Dstdout.encoding=UTF-8', '-Dfile.encoding=UTF-8', '-cp', dir, cls]);
  if (r.nicht) { javaDa = false; console.log('NOT RUN Java: ' + JAVA + ' nicht gefunden (JAVA setzen)'); return null; }
  return r.code === 0 ? { out: r.out } : { fehler: 'java: ' + r.err.trim().split('\n')[0] };
}
function python(name, lines) {
  if (!pyDa) return null;
  const f = path.join(tmp, name + '.py');
  fs.writeFileSync(f, SW.zeilen(lines).map((l) => l.t).join('\n') + '\n');
  const r = lauf(PY, ['-X', 'utf8', f], { env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
  if (r.nicht) { pyDa = false; console.log('NOT RUN Python: ' + PY + ' nicht gefunden (PYTHON setzen)'); return null; }
  return r.code === 0 ? { out: r.out } : { fehler: 'python: ' + r.err.trim().split('\n').slice(-1)[0] };
}

const M = A.spielwiese, lektionen = new Set(A.tracks.flatMap((t) => A.lessons(t).map((l) => l.id)));
for (const id of Object.keys(M.themen)) if (!lektionen.has(id)) bad('Matrix: Lektion ' + id + ' gibt es nicht');
const geplant = Object.keys(M.themen).flatMap((t) => A.spielSzenen(t));
let geprueft = 0;
for (const s of Object.values(SW.szenen)) {
  const w = s.id;
  if (!SW.welten[s.welt]) bad(w + ': Welt ' + s.welt + ' fehlt');
  if (!geplant.includes(s.id)) bad(w + ': steht nicht in der Matrix');
  for (const k of ['titel', 'kurz', 'metapher', 'beruf', 'falle']) if (!s[k]) bad(w + ': ' + k + ' fehlt');
  if (!s.languages || !s.languages.java || !s.languages.python) { bad(w + ': languages.java/python fehlen'); continue; }
  const nPseudo = s.pseudo.split('\n').length;
  for (const lang of ['java', 'python']) for (const l of SW.zeilen(s.languages[lang])) for (const z of l.z) if (z < 1 || z > nPseudo) bad(w + ' ' + lang + ': Endmarke @' + z + ' gibt es nicht (Pseudocode hat ' + nPseudo + ' Zeilen)');
  for (const n of Object.keys(s.notizen || {})) if (+n < 1 || +n > nPseudo) bad(w + ': Notiz für Zeile ' + n + ' gibt es nicht');
  (s.faelle || [{ name: null }]).forEach((f, fi) => {
    const wf = w + (f.name ? ' [' + f.name + ']' : ''), q = SW.quellen(s, f), r = SW.ablauf(q);
    if (r.error) { bad(wf + ': Pseudocode bricht ab: Zeile ' + (r.error.line + 1) + ': ' + r.error.msg); return; }
    for (const e of r.events) if (!e.end && (e.line < 0 || e.line >= nPseudo)) bad(wf + ': Schritt zeigt auf Zeile ' + (e.line + 1));
    const soll = norm(q.schritte ? (r.events.length ? r.events[r.events.length - 1].out : '') : r.output);
    // Jede ausgeführte Zeile (außer ENDE …) sollte in Java und Python leuchten
    const benutzt = new Set(r.events.filter((e) => !e.end).map((e) => e.line + 1));
    for (const lang of ['java', 'python']) {
      const da = new Set(SW.zeilen(q[lang]).flatMap((l) => l.z));
      for (const z of benutzt) if (!da.has(z) && !/^\s*(ENDE|SONST\s*$)/.test(s.pseudo.split('\n')[z - 1]) && fi === 0) warn(w + ' ' + lang + ': Pseudocode-Zeile ' + z + ' hat keine Endmarke');
    }
    try {
      r.events.forEach((e, i) => {
        const vars = Object.assign({}, ...e.scopes.map((sc) => sc.vars)), x = { fall: f, zeile: (q.pseudo.split('\n')[e.line] || '').trim() };
        s.bild(vars, e, i, r.events, x); if (s.hud) s.hud(vars, e, x);
      });
      s.bild({}, null, -1, r.events, { fall: f, zeile: '' });
    } catch (e) { bad(wf + ': bild/hud wirft ' + e.message); }
    const name = s.id.replace(/\W/g, '_') + '_' + fi;
    const j = java(name, q.java), p = python(name, q.python);
    if (j && j.fehler) bad(wf + ' Java: ' + j.fehler); else if (j && norm(j.out) !== soll) bad(wf + ' Java gibt aus:\n' + norm(j.out) + '\n  erwartet:\n' + soll);
    if (p && p.fehler) bad(wf + ' Python: ' + p.fehler); else if (p && norm(p.out) !== soll) bad(wf + ' Python gibt aus:\n' + norm(p.out) + '\n  erwartet:\n' + soll);
  });
  const c = s.challenge;
  if (!c) warn(w + ': keine Challenge');
  else if (c.typ === 'luecke') {
    const keys = Object.keys(c.luecken), lsg = SW.pruefeLuecke(c, c.loesung);
    if (!lsg || !lsg.ok) bad(w + ': Lösung der Challenge besteht nicht: ' + (lsg && lsg.grund));
    for (const k of keys) if (!c.luecken[k].includes(c.loesung[k])) bad(w + ': Lösung für Lücke ' + k + ' steht nicht in der Auswahl');
    // alle Kombinationen durchprobieren: Eine zweite richtige Antwort wäre für Lernende verwirrend
    const combos = keys.reduce((acc, k) => acc.flatMap((a) => c.luecken[k].map((o) => Object.assign({}, a, { [k]: o }))), [{}]);
    for (const co of combos) {
      if (keys.every((k) => co[k] === c.loesung[k])) continue;
      const r = SW.pruefeLuecke(c, co);
      if (r.ok) warn(w + ': auch ' + JSON.stringify(co) + ' besteht die Challenge');
      else if (!r.grund) bad(w + ': ' + JSON.stringify(co) + ' fällt ohne Begründung durch');
    }
    try { s.bild({}, null, -1, [], { versuch: true }); } catch (e) { bad(w + ': bild im Versuch wirft ' + e.message); }
  } else if (c.typ === 'wahl') {
    if (c.optionen.filter((o) => o.ok).length !== 1) bad(w + ': Wahl braucht genau eine richtige Option');
    for (const [k, o] of c.optionen.entries()) { if (!o.warum) bad(w + ': Option ' + k + ' ohne Begründung'); try { s.bild({}, null, -1, [], { wahl: k }); } catch (e) { bad(w + ': Vorschau Option ' + k + ' wirft ' + e.message); } }
  } else if (c.typ === 'reihe') {
    if (!c.loesung.every((k) => c.teile[k])) bad(w + ': Lösung zeigt auf fehlende Teile');
    try { s.bild({}, null, -1, [], { reihe: c.loesung }); } catch (e) { bad(w + ': Vorschau der Reihe wirft ' + e.message); }
  } else bad(w + ': unbekannter Challenge-Typ ' + c.typ);
  geprueft++;
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(geprueft + ' von ' + geplant.length + ' geplanten Szenen geprüft. ' + (fehler ? fehler + ' Fehler. ' : 'Keine Fehler. ') + hinweise + ' Hinweise.' + (javaDa && pyDa ? '' : ' (Java oder Python NOT RUN)'));
process.exit(fehler ? 1 : 0);
