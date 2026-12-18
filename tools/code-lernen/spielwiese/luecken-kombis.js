// Lücken-Challenges: alle Kombinationen der Auswahllisten ausführen, genau eine darf bestehen.
// Aufruf: node tools/code-lernen/spielwiese/luecken-kombis.js
const { laden } = require('./_umgebung');
const SW = laden(); let schlecht = 0;
for (const id in SW.szenen) {
  const c = SW.szenen[id].challenge; if (!c || c.typ !== 'luecke') continue;
  const ks = Object.keys(c.luecken); let combos = [{}];
  for (const k of ks) combos = combos.flatMap((o) => c.luecken[k].map((v) => Object.assign({}, o, { [k]: v })));
  const ok = combos.filter((w) => { const r = SW.pruefeLuecke(c, w); return r && r.ok; });
  if (ok.length !== 1) schlecht++;
  console.log((ok.length === 1 ? '' : 'FEHLER ') + id, combos.length, 'Kombis,', ok.length, 'bestehen', JSON.stringify(ok));
}
process.exitCode = schlecht ? 1 : 0;
