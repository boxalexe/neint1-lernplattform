// Ablauf aller Szenen im Browser: Beispiel -> Aufgaben -> Challenge, Fortschritt, Springen beim Abspielen, Bühnenbilder
// Aufruf: node tools/code-lernen/spielwiese/durchlauf.js <ausgabeordner> [breite] [hoehe] [szenenIds,kommagetrennt]
const { browser, BASIS } = require('./_umgebung');
const { chromium } = browser();
const B = BASIS + '/code-lernen/';
const [OUT, W = '1500', H = '1000', NUR] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +W, height: +H } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  const log = (...a) => console.log(...a);
  await p.goto(B + 'spielwiese/', { waitUntil: 'networkidle' }); await p.evaluate(() => localStorage.clear());
  const ids = await p.evaluate(() => Object.keys(Spielwiese.szenen));
  const slug = { plane: 'flug', villa: 'villa', factory: 'fabrik' };
  const stand = () => p.evaluate(() => { const P = JSON.parse(localStorage.getItem('codelernen.v1') || '{}'); return JSON.stringify({ sim: P.sim || {}, teil: P.simTeil || {} }); });
  // alle Schritte durchklicken und dabei messen, ob sich Zonen verschieben (Springen)
  const durch = async (tag) => {
    return p.evaluate(async () => {
      const q = (s) => document.querySelector(s), sicht = (e) => e && e.offsetParent;
      const play = q('[data-a=play]'); if (play.textContent === 'Pause') play.click();
      const boxen = ['.sw-z1', '.sw-leiste', '.sw-za .sw-vars', '.sw-z3 .sw-vars', '.sw-za .sw-out', '.sw-z3 .sw-out', '.sw-z2', '.sw-za .sw-afb']
        .map((s) => q(s)).filter(sicht);
      const h0 = boxen.map((e) => e.offsetHeight), maxd = boxen.map(() => 0);
      q('[data-a=reset]').click(); q('[data-a=next]').click(); const m = /von (\d+)/.exec(q('.sw-count').textContent); const n = m ? +m[1] : 0;
      for (let k = 0; k < n + 1; k++) { q('[data-a=next]').click(); boxen.forEach((e, j) => { maxd[j] = Math.max(maxd[j], Math.abs(e.offsetHeight - h0[j])); }); }
      return { n, spruenge: boxen.map((e, j) => (maxd[j] ? e.className.split(' ').slice(-1)[0] + '+' + maxd[j] : '')).filter(Boolean).join(' '), zaehler: q('.sw-count').textContent, sub: q('.sw-sub').textContent.slice(0, 90) };
    });
  };
  for (const id of ids) {
    if (NUR && !NUR.split(',').includes(id)) continue;
    const s = await p.evaluate((id) => { const s = Spielwiese.szenen[id]; return { welt: s.welt, thema: s.thema, n: (s.aufgaben || []).length, typ: s.challenge && s.challenge.typ }; }, id);
    await p.goto(B + 'spielwiese/#/' + slug[s.welt] + '/' + s.thema, { waitUntil: 'networkidle' });
    await p.waitForSelector('.sw-phasen'); await p.waitForTimeout(300);
    log('\n== ' + id + ' phasen:', await p.$$eval('.sw-phasen button', (e) => e.map((x) => x.textContent.replace('✓', '').trim()).join(' | ')));
    // Tempo auf das Minimum, Abspielen kurz anwerfen: Anzeige prüfen
    await p.$eval('.sw-tempo input', (e) => { e.value = '0.15'; e.dispatchEvent(new Event('input')); });
    log('tempo:', await p.$eval('.sw-tempo output', (e) => e.textContent));
    log('beispiel:', JSON.stringify(await durch()));
    await p.waitForTimeout(950); await p.locator('.sw-buehne canvas').screenshot({ path: OUT + '/' + id + '-0-beispiel.png' });
    for (let k = 0; k < s.n; k++) {
      await p.click(k === 0 ? '.sw-z3 [data-a=weiter]' : '.sw-za [data-t=weiter]'); await p.waitForTimeout(300);
      const titel = await p.$eval('.sw-za h2', (e) => e.textContent);
      const breite = await p.$eval('.sw-za textarea', (t) => t.offsetWidth / t.closest('.sw-za').offsetWidth); if (breite < 0.6) errs.push('Textfeld zu schmal: ' + breite.toFixed(2) + ' der Panelbreite in ' + id);
      // Gerüst sofort prüfen: muss auf die offene Stelle zeigen
      await p.click('.sw-za [data-t=pruefen]'); const g = await p.$eval('.sw-afb', (e) => e.textContent.trim().slice(0, 80));
      // ersten Vorschlag einsetzen: Ändert er die erste Lücke?
      const vor = await p.$eval('.sw-ed textarea', (e) => e.value);
      await p.evaluate(() => { const t = document.querySelector('.sw-za textarea'), k = t.value.indexOf('...'); t.focus(); t.setSelectionRange(k + 1, k + 1); }); await p.keyboard.press('Alt+ArrowDown'); await p.keyboard.press('Enter');
      const nach = await p.$eval('.sw-ed textarea', (e) => e.value);
      const diff = nach.split('\n').map((l, j) => (l !== vor.split('\n')[j] ? (j + 1) + ':' + l.trim() : '')).filter(Boolean).join(' / ');
      // Lösung einsetzen, prüfen
      await p.click('.sw-za [data-t=loesung]'); await p.click('.sw-za [data-t=pruefen]'); await p.waitForTimeout(200);
      const fb = await p.$eval('.sw-afb', (e) => e.textContent.trim().slice(0, 70));
      const vgl = await p.$eval('.sw-vergleich', (e) => !e.hidden);
      log('A' + (k + 1) + ' ' + titel + '\n   gerüst: ' + g + '\n   vorschlag 0 -> ' + diff + '\n   lösung: ' + fb + ' | vergleich sichtbar: ' + vgl);
      log('   lauf:', JSON.stringify(await durch()));
      await p.waitForTimeout(950); await p.locator('.sw-buehne canvas').screenshot({ path: OUT + '/' + id + '-' + (k + 1) + '-ende.png' });
      // Mitte des Laufs
      await p.evaluate(() => { const q = (s) => document.querySelector(s); q('[data-a=reset]').click(); q('[data-a=next]').click(); const n = +(/von (\d+)/.exec(q('.sw-count').textContent) || [0, 0])[1]; for (let j = 1; j < Math.floor(n * 0.6); j++) q('[data-a=next]').click(); });
      await p.waitForTimeout(950); await p.locator('.sw-buehne canvas').screenshot({ path: OUT + '/' + id + '-' + (k + 1) + '-mitte.png' });
      if (k === 0) await p.screenshot({ path: OUT + '/' + id + '-a1-seite.png', fullPage: true });
    }
    // Challenge
    await p.click(s.n ? '.sw-za [data-t=weiter]' : '.sw-z3 [data-a=weiter]'); await p.waitForTimeout(300);
    await p.evaluate((id) => {
      const c = Spielwiese.szenen[id].challenge, q = (s) => document.querySelector(s);
      if (c.typ === 'luecke') document.querySelectorAll('.sw-gap').forEach((i) => { i.value = c.loesung[i.dataset.g]; });
      if (c.typ === 'wahl') q('.sw-opt[data-k="' + c.optionen.findIndex((o) => o.ok) + '"]').click();
      if (c.typ === 'reihe') c.loesung.forEach((k) => q('.sw-chip[data-k="' + k + '"]').click());
    }, id);
    await p.click('[data-c=pruefen]'); await p.waitForTimeout(300);
    log('challenge:', await p.$eval('.sw-fb', (e) => e.textContent.trim().slice(0, 70)));
    log('kopf:', await p.$eval('.sw-kopf', (e) => e.textContent.replace(/\s+/g, ' ').trim()), '| phasen ok:', await p.$$eval('.sw-phasen button.ok', (e) => e.length));
  }
  log('\nstand:', await stand());
  log(errs.length ? 'KONSOLE:\n' + errs.join('\n') : 'keine Konsolenfehler');
  await b.close();
})().catch((e) => { console.error('ABBRUCH', e.message); process.exit(1); });
