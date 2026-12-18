// Alle Kombinationen der Vorschläge je Aufgabe ausführen: Es muss genau eine bestehen.
// Aufruf: node tools/code-lernen/spielwiese/kombis.js [szenenId,...]
// Ausgabe je Aufgabe „N Kombis, K bestehen“, dazu die häufigsten Gründe, warum die übrigen durchfallen. Am Ende eine Bilanz.
const { laden } = require('./_umgebung');
const SW = laden(), NUR = process.argv[2] ? process.argv[2].split(',') : null;
let aufgaben = 0, schlecht = 0;
for (const s of Object.values(SW.szenen)) (s.aufgaben || []).forEach((a, k) => {
  if (NUR && !NUR.includes(s.id)) return;
  const gz = a.geruest.split('\n'), luecken = gz.map((z, i) => (z.includes('...') ? i : -1)).filter((i) => i >= 0), L = SW.vorschlagListen(a), vs = (n) => (L.je ? L.je[n] : L.alle).map((v) => v.t);
  let combos = [[]]; luecken.forEach((_, n) => { combos = combos.flatMap((c) => vs(n).map((v) => c.concat(v))); });
  let ok = 0; const gr = {};
  for (const c of combos) {
    const z = gz.slice(); luecken.forEach((i, n) => { z[i] = z[i].replace('...', c[n]); });
    const e = SW.pruefeAufgabe(a, z.join('\n'));
    if (e.ok) { ok++; if (z.join('\n') !== a.loesung) console.log('  auch richtig: ' + c.join(' | ')); }
    else { const l = e.laeufe.find((x) => !x.ok); const g = (l ? l.grund : '?').slice(0, 90); gr[g] = (gr[g] || 0) + 1; }
  }
  aufgaben++; if (ok !== 1) schlecht++;
  console.log((ok === 1 ? '' : 'FEHLER ') + s.id + ' A' + (k + 1) + ': ' + combos.length + ' Kombis, ' + ok + ' bestehen');
  if (process.env.GRUENDE) for (const [g, n] of Object.entries(gr).sort((x, y) => y[1] - x[1]).slice(0, 6)) console.log('   ' + n + '× ' + g);
});
console.log('\n' + aufgaben + ' Aufgaben, ' + (schlecht ? schlecht + ' ohne genau eine bestehende Kombination' : 'alle mit genau einer bestehenden Kombination'));
process.exitCode = schlecht ? 1 : 0;
