// Aufruf: node tools/code-lernen/spielwiese/uebergaenge.js <szene> <lauf: beispiel|a1|a2> <fallIndex> <vonSchritt> <bisSchritt> <out.png>
// Je Übergang eine Zeile mit 7 Zwischenbildern (k = 0 … 1) über welt.mische. SC = Maßstab (0.3). Negativer vonSchritt zählt vom Ende.
const { browser, BASIS } = require('./_umgebung');
const { chromium } = browser();
const fs = require('fs');
(async () => {
  const [id, lauf, fi, s0, s1, out] = process.argv.slice(2);
  const b = await chromium.launch(), p = await b.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(BASIS + '/code-lernen/spielwiese/', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.Spielwiese && Object.keys(window.Spielwiese.szenen).length > 0);
  const png = await p.evaluate(([id, lauf, fi, s0, s1, SCV]) => {
    const SW = window.Spielwiese, s = SW.szenen[id], welt = SW.welten[s.welt];
    const ers = (src, paare) => (paare || []).reduce((t, [a, b2]) => t.split(a).join(b2), src);
    let src, f, bild, extra;
    if (lauf === 'beispiel') { f = (s.faelle || [{}])[fi] || {}; src = ers(s.pseudo, f.ersetze); bild = s.bild; extra = { fall: f }; }
    else { const a = s.aufgaben[+lauf.slice(1) - 1]; f = (a.faelle || [{}])[fi]; src = ers(a.loesung, f.ersetze); bild = a.bild || s.bild; extra = { fall: f, aufgabe: a, versuch: true }; }
    const r = window.Pseudo.run(src, { inputs: f.eingaben || [], festeEingaben: true }), q = src.split('\n');
    const zs = r.events.map((ev, k) => bild.call(s, SW.varsVon(ev), ev, k, r.events, Object.assign({ quelle: q, zeile: q[ev.line] }, extra)));
    const W = 960, H = 540, sc = +SCV, cols = 7, ks = [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1];
    const a0 = +s0 < 0 ? Math.max(1, zs.length + +s0) : Math.max(1, +s0), a1 = Math.min(zs.length - 1, +s1), rows = a1 - a0 + 1;
    const cv = document.createElement('canvas'); cv.width = cols * W * sc; cv.height = rows * (H * sc + 18);
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    for (let n = a0; n <= a1; n++) ks.forEach((k, c) => {
      const c2 = document.createElement('canvas'); c2.width = W; c2.height = H;
      const z = (welt.mische || SW.mische)(zs[n - 1], zs[n], k);
      welt.zeichne(c2.getContext('2d'), z, 0.5);
      const x = c * W * sc, y = (n - a0) * (H * sc + 18);
      g.drawImage(c2, x, y + 18, W * sc, H * sc);
      if (c === 0) { g.fillStyle = '#000'; g.font = '12px monospace'; g.fillText((n) + '→' + (n + 1) + ': ' + (q[r.events[n].line] || '').trim().slice(0, 40), x + 4, y + 13); }
    });
    return cv.toDataURL('image/png');
  }, [id, lauf, +fi, +s0, +s1, process.env.SC || '0.3']);
  fs.writeFileSync(out, Buffer.from(png.split(',')[1], 'base64'));
  console.log(out, errs.length ? errs.join('; ') : 'ok');
  await b.close();
})();
