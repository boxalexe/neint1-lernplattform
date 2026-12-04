// Prüft alle Lerninhalte:  node tools/code-lernen/check.js
// - Quiz: Antwortindex gültig
// - Pseudocode-Beispiele und -Aufgaben werden wirklich ausgeführt
// - JavaScript-Beispiele laufen, JS-Aufgaben haben eine funktionierende Lösung, die Startvorlage besteht noch nicht
// - SQL-Aufgaben: Musterlösung läuft und liefert Ergebnis
// - Klammern und Anführungszeichen in allen Codebeispielen stimmen
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..', '..', 'code-lernen');
global.window = globalThis;
const Pseudo = require(path.join(root, 'js/pseudo.js'));
require(path.join(root, 'js/uml.js'));
require(path.join(root, 'js/core.js'));
const A = globalThis.Academy;

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/src="(?:\/code-lernen\/)?(js\/content\/[^"?]+)[^"]*"/g)].map((m) => m[1]);
let problems = 0, warnings = 0;
const bad = (m) => { problems++; console.log('FEHLER  ' + m); };
const warn = (m) => { warnings++; console.log('Hinweis ' + m); };
for (const f of files) {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) { warn('Datei fehlt noch: ' + f); continue; }
  try { require(p); } catch (e) { bad(f + ' lädt nicht: ' + e.message); }
}

const norm = (s) => String(s).replace(/\r/g, '').split('\n').map((x) => x.trim()).filter((x) => x !== '').join('\n');

function balanced(lang, lines) {
  // Klammern/Anführungszeichen je Block (Kommentare und Texte ausgenommen), mehrzeilig zusammengefasst
  const open = '([{', close = ')]}';
  const stack = [];
  const cm = { java: '//', javascript: '//', c: '//', cpp: '//', csharp: '//', python: '#', sql: '--', pseudo: '//' }[lang];
  for (let n = 0; n < lines.length; n++) {
    let s = lines[n];
    if ((lang === 'c' || lang === 'cpp') && /^\s*#/.test(s)) continue;
    let q = null;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (q) { if (ch === '\\' && q !== '`') i++; else if (ch === q) q = null; continue; }
      if (cm && s.startsWith(cm, i)) break;
      if (ch === '"' || ch === '\'' || (ch === '`' && lang === 'javascript')) {
        // Apostroph in C-Zeichenliteralen ok; in Python/SQL beides Text
        q = ch; continue;
      }
      if (ch === '„') { q = '“'; continue; }
      if (open.includes(ch)) stack.push([ch, n + 1]);
      else if (close.includes(ch)) {
        const top = stack.pop();
        if (!top || open.indexOf(top[0]) !== close.indexOf(ch)) return 'Klammer ' + ch + ' in Zeile ' + (n + 1) + ' passt nicht';
      }
    }
    if (q && !(lang === 'javascript' && q === '`')) return 'Text in Zeile ' + (n + 1) + ' wird nicht geschlossen';
  }
  if (stack.length) return 'Klammer ' + stack[stack.length - 1][0] + ' aus Zeile ' + stack[stack.length - 1][1] + ' wird nicht geschlossen';
  return null;
}

function runJs(code) {
  const logs = [];
  const ctx = vm.createContext({ console: { log: (...a) => logs.push(a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')) }, setTimeout, Promise });
  try { vm.runInContext(code, ctx, { timeout: 1500 }); return { logs, ctx }; } catch (e) { return { error: e.message, logs, ctx }; }
}

function checkParts(where, parts) {
  for (const [i, p] of (parts || []).entries()) {
    const w = where + ' Teil ' + (i + 1) + (p.h ? ' („' + p.h + '“)' : '');
    if (p.code) {
      const lines = p.code.lines.map((l) => l[0]);
      if (!lines.length) bad(w + ': leerer Code');
      const b = balanced(p.code.lang, lines);
      if (b) bad(w + ' [' + p.code.lang + ']: ' + b);
      if (!p.code.lines.some((l) => l[1])) warn(w + ': keine einzige Zeilenerklärung');
      if (p.code.lang === 'javascript' && !p.noRun) {
        const r = runJs(lines.join('\n'));
        if (r.error) bad(w + ' [javascript] läuft nicht: ' + r.error);
      }
      // noRun: Anweisungen, die SQLite nicht kennt (GRANT, REVOKE, ALTER … MODIFY), stehen nur zum Lesen da
      if (p.code.lang === 'sql' && globalThis.__SQL && !p.noRun) {
        try { const db = A.sqlIhk(new globalThis.__SQL.Database()); db.run(A.sqlSetup); db.exec(A.sqlFix(lines.join('\n'))); } catch (e) { bad(w + ' [sql] läuft nicht: ' + e.message); }
      }
      if (p.code.lang === 'pseudo') {
        const r = Pseudo.run(lines.join('\n'), { inputs: ['4', '7'] });
        if (r.error && !p.expectError) bad(w + ' [pseudo]: ' + r.error.msg);
      }
    }
    if (p.pseudo) {
      const r = Pseudo.run(p.pseudo, { inputs: ['4', '7'] });
      if (r.error && !p.expectError) bad(w + ': Pseudocode-Fehler in Zeile ' + (r.error.line + 1) + ': ' + r.error.msg);
      if (!r.error && p.expectError) bad(w + ': sollte einen Fehler erzeugen, tut es aber nicht');
    }
    if (p.uml) { try { const d = UML.parse(p.uml); if (!d.classes.length) bad(w + ': UML ohne Klassen'); UML.classDiagram(p.uml); } catch (e) { bad(w + ': UML ' + e.message); } }
    if (p.erd) { const n = new Set([...p.erd.ent, ...(p.erd.rel || [])].map((e) => e[0])); for (const l of p.erd.link || []) for (const x of [l[0], l[1]]) if (!n.has(x)) bad(w + ': ERD kennt ' + x + ' nicht'); try { UML.erd(p.erd); } catch (e) { bad(w + ': ERD ' + e.message); } }
    if (p.seq) { for (const m of p.seq.msgs) for (const n of [m[0], m[1]]) if (!p.seq.actors.includes(n)) bad(w + ': Sequenz kennt ' + n + ' nicht'); }
  }
}

(async () => {
  let SQL = null;
  try {
    const initSqlJs = require(path.join(root, 'js/vendor/sql-wasm.js'));
    const b64 = fs.readFileSync(path.join(root, 'js/vendor/sql-wasm-b64.js'), 'utf8').match(/'([^']+)'/)[1];
    SQL = await initSqlJs({ wasmBinary: Buffer.from(b64, 'base64') }); globalThis.__SQL = SQL;
  } catch (e) { warn('SQL-Motor nicht ladbar: ' + e.message); }

  const ids = new Set();
  let nLessons = 0, nTasks = 0, nQuiz = 0, nCode = 0, nUnique = 0, nLongest = 0;
  const seenQ = new Set();
  for (const t of A.tracks) {
    if (!t.id || !t.title || !Array.isArray(t.lessons)) { bad('Kurs unvollständig: ' + JSON.stringify(t.id)); continue; }
    for (const spec of t.lessons) {
      let L;
      try { L = A.build(t, spec); } catch (e) { bad(t.id + ': ' + e.message); continue; }
      nLessons++;
      if (ids.has(L.id)) bad('Doppelte Lektions-ID ' + L.id); ids.add(L.id);
      if (!L.title) bad(L.id + ': Titel fehlt');
      if (!L.goal) bad(L.id + ': Ziel fehlt');
      const all = [].concat(L.idea, L.parts, L.pseudo, L.pitfalls.filter((x) => typeof x === 'object'));
      checkParts(L.id, all);
      nCode += all.filter((p) => p.code).length;
      if (!L.parts.length && !L.idea.length) bad(L.id + ': kein Inhalt');
      for (const [i, q] of L.quiz.entries()) {
        nQuiz++;
        if (!(q.a >= 0 && q.a < q.o.length)) bad(L.id + ' Quiz ' + (i + 1) + ': Antwortindex ungültig');
        if (new Set(q.o).size !== q.o.length) bad(L.id + ' Quiz ' + (i + 1) + ': doppelte Antwortoptionen');
        if (!q.e) warn(L.id + ' Quiz ' + (i + 1) + ': keine Erklärung');
        // Längenhinweis: Die richtige Antwort darf nicht durch ihre Länge auffallen.
        // Ab 20 Zeichen höchstens 1,3-mal so lang wie die längste falsche; kurze Begriffe (FALSCH, Parallelogramm) sind ausgenommen.
        const len = (s) => String(s).replace(/\*\*|`/g, '').length, right = len(q.o[q.a]), wrongMax = Math.max(...q.o.filter((_, j) => j !== q.a).map(len));
        if (right >= 20 && right > wrongMax * 1.3) bad(L.id + ' Quiz ' + (i + 1) + ': richtige Antwort ' + (right / wrongMax).toFixed(1) + '-mal so lang wie die längste falsche (Längen-Tell)');
        if (!seenQ.has(q.q)) { seenQ.add(q.q); nUnique++; if (right > wrongMax) nLongest++; }
      }
      for (const [i, k] of L.tasks.entries()) {
        nTasks++;
        const w = L.id + ' Aufgabe ' + (i + 1) + ' (' + k.type + ')';
        if (k.type === 'predict') {
          if (!k.code || !k.code.length || !k.answer || !k.answer[0]) { bad(w + ': unvollständig'); continue; }
          if (!k.lang || k.lang === 'pseudo') {
            const r = Pseudo.run(k.code.join('\n'), { inputs: ['5', '3'] });
            if (r.error) bad(w + ': Pseudocode-Fehler: ' + r.error.msg);
            else if (!k.answer.some((a) => norm(a) === norm(r.output))) bad(w + ': Lösung stimmt nicht. Erwartet ' + JSON.stringify(k.answer[0]) + ', tatsächlich ' + JSON.stringify(norm(r.output)));
          } else if (k.lang === 'javascript') {
            const r = runJs(k.code.join('\n'));
            if (r.error) bad(w + ': JS-Fehler ' + r.error); else if (!k.answer.some((a) => norm(a) === norm(r.logs.join('\n')))) bad(w + ': Lösung stimmt nicht. Erwartet ' + JSON.stringify(k.answer[0]) + ', tatsächlich ' + JSON.stringify(r.logs.join('\n')));
          } else { const b = balanced(k.lang, k.code); if (b) bad(w + ': ' + b); }
        } else if (k.type === 'fill') {
          if (!/\{\{.*?\}\}/.test(k.tpl)) bad(w + ': keine Lücke');
        } else if (k.type === 'js') {
          const run = (code) => { const r = runJs(code); if (r.error) return { error: r.error }; return { res: k.tests.map((t) => { try { return JSON.stringify(r.ctx[t.fn](...JSON.parse(JSON.stringify(t.args)))) === JSON.stringify(t.expect); } catch (e) { return false; } }) }; };
          if (!k.solution) bad(w + ': Musterlösung fehlt');
          else { const r = run(k.solution); if (r.error) bad(w + ': Lösung hat Fehler ' + r.error); else if (!r.res.every(Boolean)) bad(w + ': Musterlösung besteht die Tests nicht (' + r.res.map((x) => (x ? 'ok' : 'x')).join('') + ')'); }
          const s = run(k.starter); if (s.res && s.res.every(Boolean)) bad(w + ': Startvorlage besteht schon alle Tests');
        } else if (k.type === 'sql') {
          if (!SQL) continue;
          try {
            const db = A.sqlIhk(new SQL.Database()); db.run(A.sqlSetup);
            const r = db.exec(A.sqlFix(k.solution));
            const res = k.verify ? db.exec(A.sqlFix(k.verify)) : r;
            if (!res.length || !res[res.length - 1].values.length) warn(w + ': Musterlösung liefert keine Zeilen');
          } catch (e) { bad(w + ': Musterlösung fehlerhaft: ' + e.message); }
        } else if (k.type === 'desk') {
          // Schreibtischtest: Ablauf aktuell, markierte Zeile wird ausgeführt, Spalten sind Variablen des Ablaufs
          const tr = A.traceFor(k.lang, k.code);
          if (!tr) { bad(w + ': Ablauf fehlt oder ist veraltet (node tools/code-lernen/trace-bauen.js)'); continue; }
          const rows = A.deskRows(tr, k.at);
          if (rows.length < 2) bad(w + ': Zeile ' + (k.at + 1) + ' wird nur ' + rows.length + '-mal ausgeführt, zu wenig für einen Schreibtischtest');
          for (const c of k.cols) if (!rows.every((x) => A.deskValue(x, c) !== null)) bad(w + ': Spalte „' + c + '“ ist keine Variable im Ablauf');
          if (!(k.given >= 0 && k.given < rows.length)) bad(w + ': given muss kleiner als die Zahl der Zeilen sein');
        } else if (k.type === 'choose') {
          if (!Array.isArray(k.variants) || k.variants.length < 2 || !(k.a >= 0 && k.a < k.variants.length)) bad(w + ': mindestens 2 Varianten und ein gültiger Index a');
          if (!k.expl) bad(w + ': Begründung fehlt');
          if (!k.expect) bad(w + ': expect fehlt, ohne sie prüft run-predict.js nicht, dass alle Varianten dasselbe tun');
        } else if (k.type === 'bug') {
          const ls = [].concat(k.line);
          if (!ls.length || ls.some((n) => !(n >= 0 && n < k.code.length))) bad(w + ': Zeile außerhalb des Codes');
          if (!A.bugKinds[k.kind]) bad(w + ': Fehlerart „' + k.kind + '“ unbekannt');
          if (!Array.isArray(k.fixes) || k.fixes.length < 3 || !(k.a >= 0 && k.a < k.fixes.length)) bad(w + ': mindestens 3 Korrekturen und ein gültiger Index a');
          else if (new Set(k.fixes).size !== k.fixes.length) bad(w + ': doppelte Korrekturen');
          if (!k.expect) bad(w + ': expect (Ausgabe mit Korrektur) fehlt, ohne sie prüft run-predict.js den Fix nicht');
          if (!k.expl) bad(w + ': Erklärung fehlt');
          if (k.trace && !A.traceFor(k.lang, k.code)) bad(w + ': Ablauf fehlt oder ist veraltet (node tools/code-lernen/trace-bauen.js)');
        } else bad(w + ': unbekannter Typ');
      }
      // Java-Beispiele mit Ablauf: aufgezeichnet und zum Code passend
      for (const p of all) if (p.code && p.trace && !A.traceFor(p.code.lang, p.code.lines.map((l) => l[0]))) bad(L.id + ' „' + (p.h || '') + '“: Ablauf fehlt oder ist veraltet (node tools/code-lernen/trace-bauen.js)');
      // Lektionen im Praxis-Format: jedes Codebeispiel mit „In der Praxis“, jeder Pflichtbegriff im Glossar und im Text
      if (L.standalone) {
        for (const p of L.parts) if (p.code && !p.praxis) bad(L.id + ' „' + (p.h || '') + '“: „In der Praxis“ fehlt');
        if (L.domain && !A.domains[L.domain]) bad(L.id + ': Szenario „' + L.domain + '“ gibt es nicht');
        const text = JSON.stringify([L.parts, L.pitfalls, L.goal]).toLowerCase();
        for (const t of L.terms) {
          const [name, ...alias] = Array.isArray(t) ? t : [t];
          if (!A.glossary.some((g) => g.name === name)) bad(L.id + ': Begriff „' + name + '“ fehlt im Glossar');
          else if (![name].concat(alias).some((x) => text.includes(x.toLowerCase()))) warn(L.id + ': Begriff „' + name + '“ kommt im Text nicht vor');
        }
      }
    }
  }
  // Bei vier Antworten wäre die richtige zufällig in etwa 25 % die längste; deutlich mehr wäre ein Muster zum Raten
  if (nLongest / nUnique > 0.4) warn('Bei ' + Math.round(100 * nLongest / nUnique) + ' % der Quizfragen ist die richtige Antwort die längste (Ziel höchstens 40 %)');
  // Vergleichsbeispiele der Konzepte (Sprachvergleich ohne eigene Lektion)
  for (const c of Object.values(A.concepts)) for (const [lang, p] of Object.entries(c.compareCode || {})) {
    const w = 'Sprachvergleich ' + c.id + ' [' + lang + ']';
    if (!p.code || p.code.lang !== lang) { bad(w + ': Sprache passt nicht'); continue; }
    const b = balanced(lang, p.code.lines.map((l) => l[0])); if (b) bad(w + ': ' + b);
    if (!c.compareFrom) bad(w + ': compareFrom fehlt');
    else if (!A.tracks.some((t) => t.id === lang && t.lessons.some((x) => x.concept === c.compareFrom))) bad(w + ': Kurs ' + lang + ' hat keine Lektion ' + c.compareFrom);
  }
  for (const [i, g] of A.glossary.entries()) if (!g.name || !g.text) bad('Glossar-Eintrag ' + i + ' unvollständig');
  const glSeen = new Set(); for (const g of A.glossary) { const k = (g.name || '').toLowerCase(); if (glSeen.has(k)) bad('Glossar: „' + g.name + '“ doppelt'); glSeen.add(k); }
  for (const [k, v] of Object.entries(A.pseudoSamples || {})) { const r = Pseudo.run(v, { inputs: ['6'] }); if (r.error) bad('Pseudocode-Beispiel „' + k + '“: ' + r.error.msg); }
  // Aufgezeichnete Abläufe: kein Ersatzzeichen (falsch gelesene Umlaute)
  for (const [k, t] of Object.entries(A.traces || {})) if (JSON.stringify(t).includes('�') || JSON.stringify(t).includes('�')) bad('Ablauf ' + k + ': Umlaute falsch kodiert (Ersatzzeichen im Ablauf)');
  // Kürzel (Hover-Erklärungen): vollständig, jeder Name und jede Schreibweise nur einmal, Kurse in l: gibt es wirklich
  const kzSeen = new Set(), trackIds = new Set(A.tracks.map((t) => t.id));
  for (const [i, e] of (A.kuerzel || []).entries()) {
    if (!e[0] || !e[1] || !e[2]) bad('Kürzel ' + i + ' unvollständig');
    const o = e[3] || {};
    for (const n of [e[0]].concat(o.a || [])) { if (kzSeen.has(n)) bad('Kürzel „' + n + '“ doppelt'); kzSeen.add(n); }
    for (const k of Object.keys(o.l || {})) if (!trackIds.has(k)) bad('Kürzel „' + e[0] + '“: unbekannter Kurs ' + k);
  }
  console.log('\n' + A.tracks.length + ' Kurse, ' + nLessons + ' Lektionen, ' + nCode + ' Codebeispiele, ' + nQuiz + ' Quizfragen, ' + nTasks + ' Übungen, ' + A.glossary.length + ' Begriffe, ' + (A.kuerzel || []).length + ' Kürzel.');
  console.log(problems ? problems + ' FEHLER, ' + warnings + ' Hinweise' : 'Keine Fehler. ' + warnings + ' Hinweise.');
  process.exit(problems ? 1 : 0);
})();
