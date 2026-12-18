// Prüft die Szenen der Spielwiese (docs/spielwiese.md):  node tools/code-lernen/spielwiese-check.js
// - jede Szene gehört zu einer Lektion und einer Welt aus der Matrix (js/content/spielwiese.js)
// - Pseudocode läuft in jedem Fall ohne Fehler durch, vorgegebene Schritte zeigen auf echte Zeilen
// - Endmarken (@3) in Java und Python zeigen auf echte Pseudocode-Zeilen, jede ausgeführte Zeile hat eine Entsprechung
// - Java wird übersetzt und ausgeführt, Python ausgeführt; beide Ausgaben stimmen mit dem Pseudocode überein (je Fall)
// - bild() und hud() laufen für jeden Schritt ohne Ausnahme
// - Aufgaben: Gerüst besteht nicht, Lösung besteht alle Fälle und lässt sich aus Gerüst und Vorschlägen bauen,
//   Java und Python der Musterlösung geben je Fall (Eingaben über stdin) dasselbe aus wie der Pseudocode
// - Challenges: Lösung besteht, jede andere Lückenkombination fällt durch (sonst Hinweis), genau eine richtige Wahl
// Nur einzelne Szenen: NUR=plane-pseudo-cond,villa-oop-warum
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
// stdins: eine Eingabe je Fall; Ergebnis { out } bzw. { outs } bei mehreren Eingaben
function java(name, lines, stdins) {
  if (!javaDa) return null;
  const src = SW.zeilen(lines).map((l) => l.t).join('\n') + '\n', cls = (src.match(/public class (\w+)/) || [])[1];
  if (!cls) return { fehler: 'keine public class' };
  const dir = path.join(tmp, name); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, cls + '.java'), src);
  const c = lauf(JAVAC, ['-encoding', 'UTF-8', '-Xlint:none', '-d', dir, path.join(dir, cls + '.java')]);
  if (c.nicht) { javaDa = false; console.log('NOT RUN Java: ' + JAVAC + ' nicht gefunden (JAVAC setzen)'); return null; }
  if (c.code !== 0) return { fehler: 'javac: ' + c.err.trim().split('\n').slice(0, 4).join(' | ') };
  const outs = [];
  for (const input of stdins || ['']) {
    const r = lauf(JAVA, ['-Dstdout.encoding=UTF-8', '-Dfile.encoding=UTF-8', '-cp', dir, cls], { input });
    if (r.nicht) { javaDa = false; console.log('NOT RUN Java: ' + JAVA + ' nicht gefunden (JAVA setzen)'); return null; }
    if (r.code !== 0) return { fehler: 'java: ' + r.err.trim().split('\n')[0] };
    outs.push(r.out);
  }
  return { out: outs[0], outs };
}
function python(name, lines, stdins) {
  if (!pyDa) return null;
  const f = path.join(tmp, name + '.py');
  fs.writeFileSync(f, SW.zeilen(lines).map((l) => l.t).join('\n') + '\n');
  const outs = [];
  for (const input of stdins || ['']) {
    const r = lauf(PY, ['-X', 'utf8', f], { input, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
    if (r.nicht) { pyDa = false; console.log('NOT RUN Python: ' + PY + ' nicht gefunden (PYTHON setzen)'); return null; }
    if (r.code !== 0) return { fehler: 'python: ' + r.err.trim().split('\n').slice(-1)[0] };
    outs.push(r.out);
  }
  return { out: outs[0], outs };
}

// Bild und HUD für alle Schritte eines Laufs (eigener Code der Lernenden, darum mit versuch: true)
function bildLaeuft(s, a, r, f, wo, src) {
  const bild = a.bild || s.bild, hud = a.hud || s.hud;
  const evs = r.events, ende = r.error && /Endlosschleife/.test(r.error.msg);
  try {
    const quelle = (src || '').split('\n'), x = (e) => ({ versuch: true, endlos: ende, fall: f, aufgabe: a, quelle, zeile: e ? (quelle[e.line] || '').trim() : '' });
    bild.call(s, {}, null, -1, [], x());
    hud && hud.call(s, {}, null, x());
    evs.forEach((e, i) => { const vars = SW.varsVon(e); bild.call(s, vars, e, i, evs, x(e)); if (hud) hud.call(s, vars, e, x(e)); });
  } catch (e) { bad(wo + ': bild/hud wirft ' + e.message); }
}
function pruefeAufgabe(s, a, wo) {
  for (const k of ['titel', 'text', 'geruest', 'loesung', 'tipp', 'erklaerung']) if (!a[k]) bad(wo + ': ' + k + ' fehlt');
  if (!a.java || !a.python) bad(wo + ': Musterlösung in Java/Python fehlt');
  const fs_ = a.faelle || [];
  if (!fs_.length) bad(wo + ': keine Fälle');
  if (fs_.length && fs_.every((f) => f.aus === undefined) && !a.ziel) bad(wo + ': Fälle ohne erwartete Ausgabe und ohne ziel()');
  const g = SW.pruefeAufgabe(a, a.geruest);
  if (g.offen === undefined) bad(wo + ': Gerüst enthält kein ...');
  if (g.ok) bad(wo + ': das Gerüst besteht schon');
  const l = SW.pruefeAufgabe(a, a.loesung);
  if (l.offen !== undefined) bad(wo + ': Lösung enthält noch ... (Zeile ' + (l.offen + 1) + ')');
  else if (!l.ok) for (const x of l.laeufe.filter((y) => !y.ok)) bad(wo + ' [' + x.f.name + ']: Lösung besteht nicht: ' + x.grund);
  // Lässt sich die Lösung aus Gerüst und Vorschlägen zusammensetzen? (sonst passt das Gerüst nicht zur Lösung)
  // Vorschläge: entweder eine Liste für alle Lücken oder je Lückenzeile eine eigene (Menü direkt an der Lücke)
  const gz = a.geruest.split('\n'), lz = a.loesung.split('\n'), { alle, je } = SW.vorschlagListen(a);
  const lueckenZ = gz.map((z, k) => (z.includes('...') ? k : -1)).filter((k) => k >= 0);
  const listeFuer = (n) => (je ? je[n] || [] : alle).map((v) => v.t);
  if (je && je.length !== lueckenZ.length) bad(wo + ': ' + je.length + ' Vorschlagslisten für ' + lueckenZ.length + ' Lückenzeilen');
  if (alle.length) {
    if (gz.length !== lz.length) warn(wo + ': Gerüst und Lösung haben verschieden viele Zeilen, Vorschläge nicht prüfbar');
    else gz.forEach((z, k) => {
      if (!z.includes('...')) { if (z !== lz[k]) warn(wo + ': Gerüstzeile ' + (k + 1) + ' weicht von der Lösung ab'); return; }
      const vs = listeFuer(lueckenZ.indexOf(k));
      if (!vs.some((v) => z.replace('...', v) === lz[k] || (z.trim() === '...' && v === lz[k].trim()))) warn(wo + ': Lösungszeile ' + (k + 1) + ' „' + lz[k].trim() + '“ steht in keinem Vorschlag ihrer Lücke');
    });
    // jeder Vorschlag in seiner Lücke, der Rest aus der Lösung: darf durchfallen, aber nicht abstürzen
    if (gz.length === lz.length) lueckenZ.forEach((k, n) => {
      for (const v of listeFuer(n)) {
        const code = lz.map((z, m) => (m === k ? gz[m].replace('...', v) : z)).join('\n');
        try { SW.pruefeAufgabe(a, code); } catch (e) { bad(wo + ': Vorschlag „' + v + '“ lässt die Prüfung abstürzen: ' + e.message); }
        // auch falscher Code muss sich zeichnen lassen (Fehler, Endlosschleife, fremde Objekte)
        const l0 = SW.laufeAufgabe(a, code, fs_[0]);
        if (l0.r) bildLaeuft(s, a, l0.r, fs_[0], wo + ' mit Vorschlag „' + v + '“', l0.src);
      }
    });
  }
  // Bild und HUD mit der Lösung und mit dem Gerüst (leeres Bild)
  for (const f of fs_) {
    const lauf = SW.laufeAufgabe(a, a.loesung, f);
    if (lauf.r) bildLaeuft(s, a, lauf.r, f, wo + ' [' + f.name + ']', lauf.src);
  }
  // Java/Python der Musterlösung gegen den Pseudocode der Lösung, je Fall mit stdin
  if (!a.java || !a.python || l.offen !== undefined) return;
  const soll = fs_.map((f) => { const r = SW.laufeAufgabe(a, a.loesung, f).r; return r ? norm(r.output) : ''; });
  // Fälle mit gleichen Ersetzungen teilen sich ein übersetztes Programm, die Eingaben kommen über stdin
  const gruppen = {};
  fs_.forEach((f, k) => { const g = JSON.stringify(f.ersetze || []); (gruppen[g] = gruppen[g] || []).push(k); });
  Object.entries(gruppen).forEach(([g, ks], gi) => {
    const ers = JSON.parse(g), e = (l) => ers.reduce((t, [x, y]) => t.split(x).join(y), l);
    for (const [x] of ers) for (const lang of ['java', 'python']) if (!a[lang].some((l) => l.includes(x))) bad(wo + ' ' + lang + ': Ersetzung „' + x + '“ findet keine Zeile');
    const stdins = ks.map((k) => (fs_[k].eingaben || []).join('\n') + '\n');
    const name = (s.id + '_' + wo.replace(/^.*Aufgabe /, 'a') + '_' + gi).replace(/\W/g, '_');
    const j = java(name, a.java.map(e), stdins), p = python(name, a.python.map(e), stdins);
    for (const [lang, r] of [['Java', j], ['Python', p]]) {
      if (!r) continue;
      if (r.fehler) { bad(wo + ' ' + lang + ': ' + r.fehler); continue; }
      r.outs.forEach((o, n) => { const k = ks[n]; if (norm(o) !== soll[k]) bad(wo + ' [' + fs_[k].name + '] ' + lang + ' gibt aus:\n' + norm(o) + '\n  erwartet:\n' + soll[k]); });
    }
  });
}

const M = A.spielwiese, lektionen = new Set(A.tracks.flatMap((t) => A.lessons(t).map((l) => l.id)));
for (const id of Object.keys(M.themen)) if (!lektionen.has(id)) bad('Matrix: Lektion ' + id + ' gibt es nicht');
const geplant = Object.keys(M.themen).flatMap((t) => A.spielSzenen(t));
let geprueft = 0;
// NUR=id1,id2 prüft nur diese Szenen (schneller beim Bauen einer neuen Szene)
const NUR = process.env.NUR ? process.env.NUR.split(',') : null;
for (const s of Object.values(SW.szenen)) {
  if (NUR && !NUR.includes(s.id)) continue;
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
    const stdin = [(q.eingaben || []).join('\n') + '\n'];
    const j = java(name, q.java, stdin), p = python(name, q.python, stdin);
    if (j && j.fehler) bad(wf + ' Java: ' + j.fehler); else if (j && norm(j.out) !== soll) bad(wf + ' Java gibt aus:\n' + norm(j.out) + '\n  erwartet:\n' + soll);
    if (p && p.fehler) bad(wf + ' Python: ' + p.fehler); else if (p && norm(p.out) !== soll) bad(wf + ' Python gibt aus:\n' + norm(p.out) + '\n  erwartet:\n' + soll);
  });
  (s.aufgaben || []).forEach((a, ak) => pruefeAufgabe(s, a, w + ' Aufgabe ' + (ak + 1)));
  if (!(s.aufgaben || []).length) warn(w + ': keine Aufgaben');
  const c = s.challenge;
  // Vorschau der Auswahl-Challenges: Die Bühne zeichnet jede Option und jede Teilreihe
  try {
    if (c && c.typ === 'wahl') c.optionen.forEach((o, k) => s.bild({}, null, -1, [], { wahl: k, zeile: '' }));
    if (c && c.typ === 'reihe') { const alle = c.teile.map((t, k) => k); for (let n = 0; n <= alle.length; n++) s.bild({}, null, -1, [], { reihe: alle.slice(0, n), zeile: '' }); s.bild({}, null, -1, [], { reihe: c.loesung, zeile: '' }); }
  } catch (e) { bad(w + ': Challenge-Vorschau wirft ' + e.message); }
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
