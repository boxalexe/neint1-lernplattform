// Aufruf: node tools/code-lernen/spielwiese/kontaktbogen.js <szenen-id> <ausgabe-ordner> [teil: beispiel|a1|a2|challenge|alle]
// Optionen über die Umgebung: FSC (Maßstab, 0.5), FCOLS (Spalten, 4), FNUR (nur diese Schritte, z. B. 7,12; 1-basiert)
// Rendert jeden Schritt (Beispiel je Fall, Aufgaben mit Lösung je Fall, Challenge mit Lösung und Vorschauen) als Kontaktbogen.
const { browser, BASIS } = require('./_umgebung');
const { chromium } = browser();
const fs = require('fs'), path = require('path');
(async () => {
  const [id, out, teil = 'alle'] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  await p.goto(BASIS + '/code-lernen/spielwiese/', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.Spielwiese && Object.keys(window.Spielwiese.szenen).length > 0, null, { timeout: 15000 });
  const boegen = await p.evaluate(([id, teil, OPT]) => {
    const SW = window.Spielwiese, s = SW.szenen[id], welt = SW.welten[s.welt];
    const ers = (src, paare) => (paare || []).reduce((t, [a, b2]) => t.split(a).join(b2), src);
    const laeufe = [];
    const add = (name, src, eingaben, bild, extra, schritte) => {
      // Szenen mit schritte spielen den vorgegebenen Ablauf ab, wie die Bühne (SW.ablauf)
      const r = schritte ? SW.ablauf({ pseudo: src, schritte }) : window.Pseudo.run(src, { inputs: eingaben || [], festeEingaben: true }), q = src.split('\n');
      const zs = r.events.map((ev, k) => {
        const v = SW.varsVon(ev);
        return { z: bild.call(s, v, ev, k, r.events, Object.assign({ fall: extra && extra.fall, quelle: q, zeile: q[ev.line] }, extra || {})), t: (k + 1) + ': ' + (q[ev.line] || '').trim().slice(0, 40) };
      });
      laeufe.push({ name, zs, err: r.error && r.error.msg });
    };
    if (teil === 'alle' || teil === 'beispiel') for (const f of s.faelle || [{ name: 'Beispiel' }]) add('beispiel-' + (f.name || ''), ers(s.pseudo, f.ersetze), f.eingaben, s.bild, { fall: f }, f.schritte || s.schritte);
    (s.aufgaben || []).forEach((a, n) => {
      if (teil !== 'alle' && teil !== 'a' + (n + 1)) return;
      for (const f of a.faelle || [{ name: null }]) add('a' + (n + 1) + '-' + (f.name || ''), ers(a.loesung, f.ersetze), f.eingaben, a.bild || s.bild, { fall: f, aufgabe: a, versuch: true });
    });
    const c = s.challenge;
    if (c && (teil === 'alle' || teil === 'challenge')) {
      if (c.typ === 'luecke') for (const f of c.faelle || [{ name: null }]) add('ch-' + (f.name || ''), ers(c.vorlage.replace(/\{\{(\w+)\}\}/g, (m, k) => c.loesung[k]), f.ersetze), f.eingaben, s.bild, { fall: f, versuch: true });
      if (c.typ === 'wahl') laeufe.push({ name: 'ch-wahl', zs: c.optionen.map((o, k) => ({ z: s.bild.call(s, {}, null, 0, [], { wahl: k }), t: 'wahl ' + k + (o.ok ? ' OK' : '') })) });
      if (c.typ === 'reihe') laeufe.push({ name: 'ch-reihe', zs: c.teile.map((o, k) => ({ z: s.bild.call(s, {}, null, 0, [], { reihe: c.teile.map((x, j) => j).slice(0, k + 1) }), t: 'reihe ' + k })) });
    }
    const W = 960, H = 540, sc = +OPT.sc, cols = +OPT.cols;
    if (OPT.nur) { const n = OPT.nur.split(',').map(Number); laeufe.forEach((l) => { l.zs = l.zs.filter((f, k) => n.includes(k + 1)); }); }
    return laeufe.map((l) => {
      const rows = Math.ceil(l.zs.length / cols), cv = document.createElement('canvas');
      cv.width = cols * W * sc; cv.height = Math.max(1, rows) * (H * sc + 22);
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
      l.zs.forEach((f, k) => {
        const c2 = document.createElement('canvas'); c2.width = W; c2.height = H;
        welt.zeichne(c2.getContext('2d'), f.z, 0.5);
        const x = (k % cols) * W * sc, y = Math.floor(k / cols) * (H * sc + 22);
        g.drawImage(c2, x, y + 22, W * sc, H * sc);
        g.fillStyle = '#000'; g.font = '13px monospace'; g.fillText(f.t, x + 4, y + 15);
      });
      return { name: l.name, err: l.err, n: l.zs.length, png: cv.toDataURL('image/png') };
    });
  }, [id, teil, { sc: process.env.FSC || '0.5', cols: process.env.FCOLS || '4', nur: process.env.FNUR || '' }]);
  for (const bg of boegen) {
    const f = path.join(out, id + '-' + bg.name.replace(/[^\w-]+/g, '_') + '.png');
    fs.writeFileSync(f, Buffer.from(bg.png.split(',')[1], 'base64'));
    console.log(f, bg.n + ' Schritte', bg.err ? 'FEHLER: ' + bg.err : '');
  }
  console.log(errs.length ? errs.join('\n') : 'keine Seitenfehler');
  await b.close();
})();
