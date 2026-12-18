/*
 * Welt „Küstenflug“: Küste im Neon-Sonnenuntergang mit Hochhäusern, Strand, Palmen und Meer, Startbahn links, Landebahn rechts.
 * Telemetrie wie im Cockpit: Höhenband rechts, künstlicher Horizont, Windpfeil, Phasenleiste Startbahn → Flug → Landung.
 *
 * Zustand (alle Zahlen werden beim Überblenden gemischt):
 *   x 0..1 Strecke (0 Start, 1 Ende der Landebahn), alt 0..1 Höhe (0 = Boden), pitch Grad, gear 0..1, schub 0..1, kreisen 0..1 (Warteschleife)
 *   phase 'start' | 'flug' | 'landung', skala { max, einheit }, soll (alt) mit sollText, warn (Text, rot), ok (Text, grün)
 *   korridore [{ id, von, bis, frei, aus, label }], hindernisse [{ id, x, von, bis, typ: 'sturm' | 'turm' | 'ufo', label }]
 *     ufo: schwebt in der Mitte zwischen von und bis (der gesperrte Höhenbereich), label steht darüber, wegpunkte [{ id, x, alt, ok, aus, name, linie }]
 *   wind { dir (Grad, 0 = von links), kt }, absturz 0..1, label (Text über dem Flugzeug)
 */
(function (g) {
  'use strict';
  const SW = g.Spielwiese, W = SW.W, H = SW.H;
  const GROUND = 430, LEN = 2600, TOP = 92;
  const yAlt = (a) => GROUND - 16 - a * (GROUND - 16 - TOP);
  const DEF = { x: 0.1, alt: 0, pitch: 0, gear: 1, schub: 0.3, kreisen: 0, phase: 'start', skala: { max: 2000, einheit: 'm' }, soll: null, sollText: '', warn: '', ok: '', korridore: [], hindernisse: [], wegpunkte: [], wind: { dir: 20, kt: 12 }, absturz: 0, label: '', tafel: null };
  const MONO = '"DM Mono", Consolas, monospace';

  // feste Zufallsfolge, damit Skyline und Fenster bei jedem Laden gleich aussehen
  function rnd(seed) { let s = seed >>> 0; return () => { s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 >>> 0; return (s >>> 8) / 16777216; }; }

  /* ---------- Skyline als vorgerendertes Bild (Parallaxe 0.45) ---------- */
  let SKY = null;
  function skyline() {
    if (SKY) return SKY;
    const w = Math.ceil(W + LEN * 0.45 + 200), h = 300, c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d'), r = rnd(7);
    const farben = ['#ff9ec7', '#8ee6d9', '#c7a8ff', '#ffd6a5', '#9fd3ff', '#ffb3a7', '#b9f3c6'];
    let px = -20;
    while (px < w) {
      const bw = 34 + r() * 46, bh = 70 + r() * 190, col = farben[Math.floor(r() * farben.length)], top = h - bh;
      // Art-déco: abgestufte Krone, helle Kante, Fensterraster
      x.fillStyle = col; x.fillRect(px, top, bw, bh);
      if (r() > 0.5) { x.fillRect(px + bw * 0.2, top - 14, bw * 0.6, 14); x.fillRect(px + bw * 0.38, top - 26, bw * 0.24, 12); }
      if (r() > 0.75) { x.fillRect(px + bw / 2 - 1, top - 50, 2, 26); }
      x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(px, top, 3, bh);
      x.fillStyle = 'rgba(40,20,70,.18)'; x.fillRect(px + bw - 6, top, 6, bh);
      for (let wy = top + 8; wy < h - 10; wy += 11) for (let wx = px + 6; wx < px + bw - 8; wx += 8) {
        const an = r();
        x.fillStyle = an > 0.55 ? 'rgba(255,240,170,.95)' : 'rgba(60,40,100,.35)';
        x.fillRect(wx, wy, 4, 5);
      }
      px += bw + 4 + r() * 22;
    }
    SKY = c; return c;
  }

  function himmel(ctx) {
    const gr = ctx.createLinearGradient(0, 0, 0, GROUND);
    gr.addColorStop(0, '#24185a'); gr.addColorStop(0.45, '#7b2f8f'); gr.addColorStop(0.78, '#ff5f9e'); gr.addColorStop(1, '#ffb36b');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, GROUND + 20);
    return gr;
  }
  function sonne(ctx, gr, cam) {
    const cx = 610 - cam * 0.03, cy = 352, r = 112;
    const sg = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    sg.addColorStop(0, '#ffe98a'); sg.addColorStop(0.6, '#ff8a5c'); sg.addColorStop(1, '#ff4f9a');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    // Synthwave-Streifen: mit dem Himmelsverlauf übermalt, dadurch wirken sie wie Lücken
    ctx.fillStyle = gr;
    for (let k = 0; k < 7; k++) { const y = cy + 6 + k * 13, hh = 2 + k * 1.3; ctx.fillRect(cx - r, y, r * 2, hh); }
  }
  function wolken(ctx, cam, t) {
    const liste = [[120, 120, 1], [420, 80, 0.8], [760, 140, 1.2], [1100, 100, 0.9], [1500, 130, 1.1]];
    ctx.fillStyle = 'rgba(255,214,236,.55)';
    for (const [x0, y, s] of liste) {
      let x = ((x0 - cam * 0.15 + t * 6) % 1700 + 1700) % 1700 - 200;
      ctx.beginPath();
      ctx.ellipse(x, y, 70 * s, 14 * s, 0, 0, Math.PI * 2); ctx.ellipse(x + 40 * s, y - 8 * s, 40 * s, 12 * s, 0, 0, Math.PI * 2); ctx.ellipse(x - 36 * s, y + 2, 34 * s, 9 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function meer(ctx, t) {
    const y0 = GROUND + 18, mg = ctx.createLinearGradient(0, y0, 0, H);
    mg.addColorStop(0, '#26c6c0'); mg.addColorStop(1, '#0a4f73');
    ctx.fillStyle = mg; ctx.fillRect(0, y0, W, H - y0);
    // Spiegelung der Sonne und Wellen
    ctx.fillStyle = 'rgba(255,170,190,.45)';
    for (let k = 0; k < 9; k++) { const y = y0 + 6 + k * 10, w = 120 - k * 9 + Math.sin(t * 2 + k) * 10; ctx.fillRect(560 - w / 2, y, w, 2); }
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5;
    for (let k = 0; k < 26; k++) {
      const x = ((k * 97 + t * 18) % (W + 80)) - 40, y = y0 + 12 + (k * 37) % (H - y0 - 16);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 9, y - 3, x + 18, y); ctx.stroke();
    }
  }
  function palme(ctx, x, y, s, t, ph) {
    const sw = Math.sin(t * 1.3 + ph) * 3;
    ctx.strokeStyle = '#2b1838'; ctx.lineCap = 'round';
    ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10 * s, y - 50 * s, x + 4 * s + sw, y - 96 * s); ctx.stroke();
    const kx = x + 4 * s + sw, ky = y - 96 * s;
    ctx.fillStyle = '#2b1838';
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI + k * (Math.PI / 6) + Math.sin(t * 1.6 + ph + k) * 0.05, l = 46 * s;
      const ex = kx + Math.cos(a) * l, ey = ky + Math.sin(a) * l * 0.55 + 18 * s;
      ctx.beginPath(); ctx.moveTo(kx, ky);
      ctx.quadraticCurveTo(kx + Math.cos(a) * l * 0.5, ky + Math.sin(a) * l * 0.5 - 12 * s, ex, ey);
      ctx.quadraticCurveTo(kx + Math.cos(a) * l * 0.5, ky + Math.sin(a) * l * 0.5 - 4 * s, kx, ky);
      ctx.fill();
    }
  }
  function piste(ctx, x0, x1, t, name) {
    ctx.fillStyle = '#3b3950'; ctx.fillRect(x0, GROUND - 2, x1 - x0, 14);
    ctx.fillStyle = '#f4f1ff';
    for (let x = x0 + 40; x < x1 - 40; x += 46) ctx.fillRect(x, GROUND + 4, 24, 2);
    for (let k = 0; k < 6; k++) { ctx.fillRect(x0 + 8, GROUND + k * 2, 18, 1); ctx.fillRect(x1 - 26, GROUND + k * 2, 18, 1); }
    // Befeuerung: Lauflicht entlang der Kante
    const lauf = Math.floor(t * 8) % 12;
    for (let x = x0 + 6, k = 0; x < x1; x += 28, k++) {
      const an = k % 12 === lauf;
      ctx.fillStyle = an ? '#ffffff' : k % 2 ? '#7dfcff' : '#ffe86b';
      ctx.beginPath(); ctx.arc(x, GROUND - 3, an ? 3 : 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '600 13px ' + MONO; ctx.fillText(name, x0 + 32, GROUND + 28);
  }
  function sturm(ctx, x, y0, y1, t, aktiv) {
    const cy = (y0 + y1) / 2, hh = Math.max(30, (y1 - y0) / 2);
    ctx.fillStyle = aktiv ? 'rgba(52,40,78,.92)' : 'rgba(80,70,110,.7)';
    ctx.beginPath();
    for (let k = 0; k < 6; k++) ctx.ellipse(x - 70 + k * 28, cy + Math.sin(k * 1.7) * hh * 0.35, 46, hh * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    if (aktiv && (Math.floor(t * 3) % 4 === 0)) {
      ctx.strokeStyle = '#fff59a'; ctx.lineWidth = 2.5; ctx.beginPath();
      ctx.moveTo(x - 10, cy - 10); ctx.lineTo(x + 6, cy + 10); ctx.lineTo(x - 4, cy + 12); ctx.lineTo(x + 12, cy + hh * 0.8); ctx.stroke();
    }
  }
  function turm(ctx, x, yTop, t) {
    ctx.fillStyle = '#5a3d7a'; ctx.fillRect(x - 18, yTop, 36, GROUND - yTop);
    ctx.fillStyle = 'rgba(255,240,170,.8)';
    for (let y = yTop + 8; y < GROUND - 8; y += 12) { ctx.fillRect(x - 12, y, 6, 6); ctx.fillRect(x + 6, y, 6, 6); }
    ctx.fillStyle = Math.floor(t * 2) % 2 ? '#ff3b5c' : '#7a1a2a';
    ctx.beginPath(); ctx.arc(x, yTop - 4, 4, 0, Math.PI * 2); ctx.fill();
  }
  // UFO: Untertasse mit Kuppel und Lauflichtern, schwebt leicht auf und ab
  function ufo(ctx, x, y, t, label) {
    const cy = y + Math.sin(t * 2 + x) * 3;
    const glow = ctx.createRadialGradient(x, cy, 4, x, cy, 60); glow.addColorStop(0, 'rgba(125,252,255,.35)'); glow.addColorStop(1, 'rgba(125,252,255,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, cy, 60, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(190,255,240,.85)'; ctx.beginPath(); ctx.ellipse(x, cy - 8, 16, 13, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#5b6b8c'; ctx.beginPath(); ctx.ellipse(x, cy, 40, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8fa0c4'; ctx.beginPath(); ctx.ellipse(x, cy - 3, 38, 6, 0, 0, Math.PI * 2); ctx.fill();
    const lauf = Math.floor(t * 6) % 5;
    for (let k = 0; k < 5; k++) { ctx.fillStyle = k === lauf ? '#ffffff' : k % 2 ? '#ff3df0' : '#7dfcff'; ctx.beginPath(); ctx.arc(x - 28 + k * 14, cy + 2, 2.5, 0, Math.PI * 2); ctx.fill(); }
    if (label) {
      ctx.font = '600 13px ' + MONO; const w = ctx.measureText(label).width + 14;
      ctx.fillStyle = 'rgba(10,14,30,.8)'; ctx.fillRect(x - w / 2, cy - 46, w, 22);
      ctx.fillStyle = '#7dfcff'; ctx.fillText(label, x - w / 2 + 7, cy - 30);
    }
  }
  function flugzeug(ctx, z, t) {
    ctx.save();
    ctx.rotate(-z.pitch * Math.PI / 180);
    // Kondensstreifen
    if (z.alt > 0.03) { const lg = ctx.createLinearGradient(-50, 0, -50 - 160 * z.schub, 0); lg.addColorStop(0, 'rgba(255,255,255,.7)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = lg; ctx.fillRect(-50 - 160 * z.schub, -3, 160 * z.schub, 4); }
    // Triebwerksglühen
    ctx.fillStyle = 'rgba(255,150,60,' + (0.4 + 0.5 * z.schub) + ')'; ctx.beginPath(); ctx.arc(-50, 0, 3 + 4 * z.schub + Math.sin(t * 20) * 0.8, 0, Math.PI * 2); ctx.fill();
    // Fahrwerk
    if (z.gear > 0.05) {
      ctx.strokeStyle = '#2a2a3a'; ctx.lineWidth = 2; ctx.fillStyle = '#1a1a26';
      for (const gx of [-16, 26]) { ctx.beginPath(); ctx.moveTo(gx, 6); ctx.lineTo(gx, 6 + 9 * z.gear); ctx.stroke(); ctx.beginPath(); ctx.arc(gx, 7 + 9 * z.gear, 3 * z.gear, 0, Math.PI * 2); ctx.fill(); }
    }
    // ferne Tragfläche, Rumpf, Leitwerk, nahe Tragfläche
    ctx.fillStyle = '#b9c2d8'; ctx.beginPath(); ctx.moveTo(4, -3); ctx.lineTo(-10, -14); ctx.lineTo(-2, -14); ctx.lineTo(14, -3); ctx.fill();
    ctx.fillStyle = '#f6f7fb'; ctx.beginPath(); ctx.moveTo(-48, -6); ctx.lineTo(36, -7); ctx.quadraticCurveTo(52, -5, 54, 1); ctx.quadraticCurveTo(50, 7, 36, 7); ctx.lineTo(-44, 6); ctx.quadraticCurveTo(-52, 2, -48, -6); ctx.fill();
    ctx.fillStyle = '#ff3d9a'; ctx.fillRect(-44, 1, 82, 2); ctx.fillStyle = '#19c3c3'; ctx.fillRect(-44, 3.5, 80, 1.5);
    ctx.fillStyle = '#f6f7fb'; ctx.beginPath(); ctx.moveTo(-40, -6); ctx.lineTo(-52, -27); ctx.lineTo(-42, -27); ctx.lineTo(-26, -6); ctx.fill();
    ctx.fillStyle = '#ff3d9a'; ctx.beginPath(); ctx.moveTo(-46, -16); ctx.lineTo(-51, -26); ctx.lineTo(-43, -26); ctx.lineTo(-38, -16); ctx.fill();
    ctx.fillStyle = '#2b2f4a'; ctx.beginPath(); ctx.moveTo(40, -5); ctx.lineTo(48, -3); ctx.lineTo(50, 0); ctx.lineTo(42, 0); ctx.fill();
    ctx.fillStyle = '#4a5a8a'; for (let x = -34; x < 32; x += 6) { ctx.beginPath(); ctx.arc(x, -2, 1.3, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#d4dae8'; ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(-24, 17); ctx.lineTo(-13, 17); ctx.lineTo(14, 3); ctx.fill();
    ctx.fillStyle = '#9aa3bb'; ctx.beginPath(); ctx.ellipse(-4, 9, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function hoehenband(ctx, z) {
    const x = W - 58, sk = z.skala;
    ctx.fillStyle = 'rgba(10,14,30,.55)'; ctx.fillRect(x, TOP - 14, 50, GROUND - TOP + 16);
    ctx.strokeStyle = 'rgba(125,252,255,.7)'; ctx.fillStyle = '#bff8ff'; ctx.lineWidth = 1; ctx.font = '12px ' + MONO;
    const yIst = yAlt(z.alt);
    for (let k = 0; k <= 10; k++) {
      const y = yAlt(k / 10) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (k % 2 ? 6 : 10), y); ctx.stroke();
      // Skalenzahl nur, wenn die Anzeige der aktuellen Höhe sie nicht verdeckt
      if (k % 2 === 0 && Math.abs(y - yIst) > 22) ctx.fillText(String(Math.round(sk.max * k / 10)), x + 13, y + 4);
    }
    if (z.soll !== null && z.soll !== undefined) { const y = yAlt(z.soll); ctx.fillStyle = '#ff3df0'; ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x - 10, y - 5); ctx.lineTo(x - 10, y + 5); ctx.fill(); }
    const y = yAlt(z.alt);
    ctx.fillStyle = '#22d3ee'; ctx.fillRect(x - 6, y - 10, 58, 20);
    ctx.fillStyle = '#04121a'; ctx.font = '600 12px ' + MONO; ctx.fillText(Math.round(z.alt * sk.max) + (sk.einheit === 'm' ? ' m' : ''), x - 2, y + 5);
  }
  function horizont(ctx, z) {
    const cx = 62, cy = H - 60, r = 34;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.translate(cx, cy); ctx.rotate(Math.sin(z.kreisen * 3) * 0.2);
    const off = z.pitch * 1.4;
    ctx.fillStyle = '#2d7fd0'; ctx.fillRect(-r, -r, 2 * r, r + off);
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(-r, off, 2 * r, r - off + r);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-r, off); ctx.lineTo(r, off); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - 18, cy); ctx.lineTo(cx - 6, cy); ctx.lineTo(cx, cy + 5); ctx.lineTo(cx + 6, cy); ctx.lineTo(cx + 18, cy); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
  function wind(ctx, z) {
    const cx = W - 104, cy = TOP - 46, a = z.wind.dir * Math.PI / 180;
    ctx.fillStyle = 'rgba(10,14,30,.55)'; ctx.fillRect(cx - 34, cy - 24, 96, 48);
    ctx.save(); ctx.translate(cx - 8, cy); ctx.rotate(a);
    ctx.strokeStyle = '#7dfcff'; ctx.fillStyle = '#7dfcff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(12, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(7, -5); ctx.lineTo(7, 5); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#bff8ff'; ctx.font = '13px ' + MONO; ctx.fillText('WIND', cx + 12, cy - 4); ctx.fillText(Math.round(z.wind.kt) + ' kt', cx + 12, cy + 13);
  }
  function phasen(ctx, z) {
    const teile = [['start', 'STARTBAHN'], ['flug', 'FLUG'], ['landung', 'LANDUNG']], x0 = W / 2 - 212;
    ctx.font = '600 14px ' + MONO;
    teile.forEach(([k, n], i) => {
      const x = x0 + i * 146, an = z.phase === k;
      ctx.fillStyle = an ? '#22d3ee' : 'rgba(10,14,30,.6)'; ctx.fillRect(x, 10, 128, 28);
      ctx.fillStyle = an ? '#04121a' : '#bff8ff'; ctx.fillText(n, x + 64 - ctx.measureText(n).width / 2, 29);
      if (i < 2) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillText('›', x + 132, 29); }
    });
  }
  function rahmen(ctx, text, farbe, t) {
    if (!text) return;
    const blink = farbe === 'warn' ? 0.55 + 0.45 * Math.abs(Math.sin(t * 4)) : 1, col = farbe === 'warn' ? '255,70,90' : '61,220,132';
    ctx.strokeStyle = 'rgba(' + col + ',' + blink + ')'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
    ctx.font = '600 17px ' + MONO; const w = ctx.measureText(text).width + 28;
    ctx.fillStyle = 'rgba(' + col + ',.92)'; ctx.fillRect(W / 2 - w / 2, 46, w, 30);
    ctx.fillStyle = '#fff'; ctx.fillText(text, W / 2 - w / 2 + 14, 67);
  }

  function zeichne(ctx, zIn, t) {
    const z = Object.assign({}, DEF, zIn);
    const px = z.x * LEN, cam = Math.max(0, Math.min(LEN - W, px - 380));
    const gr = himmel(ctx);
    sonne(ctx, gr, cam);
    wolken(ctx, cam, t);
    ctx.drawImage(skyline(), -cam * 0.45 - 60, GROUND - 300 + 6);
    // Dunst über der Skyline
    const dg = ctx.createLinearGradient(0, GROUND - 120, 0, GROUND); dg.addColorStop(0, 'rgba(255,120,170,0)'); dg.addColorStop(1, 'rgba(255,140,150,.45)');
    ctx.fillStyle = dg; ctx.fillRect(0, GROUND - 120, W, 120);
    meer(ctx, t);
    // Strand und Pisten in Weltkoordinaten
    ctx.save(); ctx.translate(-cam, 0);
    ctx.fillStyle = '#f3d7a1'; ctx.fillRect(cam - 10, GROUND - 2, W + 20, 20);
    ctx.fillStyle = '#e8c486'; ctx.fillRect(cam - 10, GROUND + 14, W + 20, 4);
    piste(ctx, 40, 780, t, 'RWY 09');
    piste(ctx, LEN - 840, LEN - 60, t, 'RWY 27');
    for (let x = 860; x < LEN - 900; x += 150) palme(ctx, x, GROUND + 2, 0.9 + ((x / 150) % 3) * 0.12, t, x);
    for (const hd of z.hindernisse) {
      const hx = hd.x * LEN, al = hd._weg !== undefined ? 1 - hd._weg : hd._neu !== undefined ? hd._neu : 1;
      ctx.globalAlpha = al;
      if (hd.typ === 'turm') turm(ctx, hx, yAlt(hd.bis), t);
      else if (hd.typ === 'ufo') ufo(ctx, hx, (yAlt(hd.von) + yAlt(hd.bis)) / 2, t, hd.label);
      else sturm(ctx, hx, yAlt(hd.bis), yAlt(hd.von), t, hd.aktiv !== false);
      ctx.globalAlpha = 1;
    }
    for (const wp of z.wegpunkte) {
      // ok grün, aus grau (ausgeschlossen, z. B. bei einer Suche), sonst gelb
      const wx = wp.x * LEN, wy = yAlt(wp.alt), fw = wp.ok ? '#3ddc84' : wp.aus ? '#8d93ad' : '#ffe86b';
      ctx.strokeStyle = fw; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      if (wp.linie !== false) { ctx.beginPath(); ctx.moveTo(wx, wy + 10); ctx.lineTo(wx, GROUND); ctx.stroke(); } ctx.setLineDash([]); // linie: false für frei schwebende Marken
      ctx.fillStyle = fw; ctx.beginPath(); ctx.moveTo(wx, wy - 10); ctx.lineTo(wx + 9, wy); ctx.lineTo(wx, wy + 10); ctx.lineTo(wx - 9, wy); ctx.fill();
      if (wp.name) { // dunkle Platte, damit ziehende Wolken und Hochhäuser die Schrift nicht schlucken
        ctx.font = '600 13px ' + MONO; const nw = ctx.measureText(wp.name).width;
        ctx.fillStyle = 'rgba(10,14,30,.72)'; ctx.fillRect(wx - nw / 2 - 4, wy - 30, nw + 8, 18);
        ctx.fillStyle = fw; ctx.fillText(wp.name, wx - nw / 2, wy - 16);
      }
    }
    ctx.restore();
    // Sollhöhe und Korridore quer über die Bühne; die Sollinie zuerst, damit sie keine Bandbeschriftung durchstreicht
    if (z.soll !== null && z.soll !== undefined) {
      const y = yAlt(z.soll); ctx.strokeStyle = '#ff3df0'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 5]);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W - 64, y); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const k of z.korridore) {
      const y0 = yAlt(k.bis), y1 = yAlt(k.von), al = k._weg !== undefined ? 1 - k._weg : k._neu !== undefined ? k._neu : 1;
      ctx.globalAlpha = al;
      // aus: grau, ausgeschlossen (Suche); sonst frei grün, gesperrt rot
      ctx.fillStyle = k.aus ? 'rgba(190,198,225,.08)' : k.frei ? 'rgba(61,220,132,.16)' : 'rgba(255,70,90,.16)'; ctx.fillRect(0, y0, W - 64, y1 - y0);
      ctx.strokeStyle = k.aus ? 'rgba(190,198,225,.4)' : k.frei ? 'rgba(61,220,132,.85)' : 'rgba(255,90,110,.85)'; ctx.setLineDash([8, 6]); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(W - 64, y0); ctx.moveTo(0, y1); ctx.lineTo(W - 64, y1); ctx.stroke(); ctx.setLineDash([]);
      if (k.label) { // auf dunkler Platte; dünne Bänder bekommen die Schrift mittig, sonst stünde sie schon unter dem Band
        ctx.font = '600 14px ' + MONO; const lw = ctx.measureText(k.label).width, by = y1 - y0 < 26 ? (y0 + y1) / 2 + 5 : y0 + 18;
        ctx.fillStyle = 'rgba(10,14,30,.72)'; ctx.fillRect(W - 82 - lw, by - 14, lw + 12, 19);
        ctx.fillStyle = k.aus ? '#aab1c8' : k.frei ? '#c9ffe0' : '#ffd0d6'; ctx.fillText(k.label, W - 76 - lw, by);
      }
      ctx.globalAlpha = 1;
    }
    // Flugzeug; in der Warteschleife fliegt es Ovale um seinen Platz
    let sx = px - cam, sy = yAlt(z.alt);
    if (z.kreisen > 0.01) {
      const a = t * 1.4; sx += Math.sin(a) * 120 * z.kreisen; sy += Math.cos(a) * 34 * z.kreisen;
      ctx.strokeStyle = 'rgba(255,232,107,' + 0.6 * z.kreisen + ')'; ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(px - cam, yAlt(z.alt), 120, 34, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.save(); ctx.translate(sx, sy + Math.sin(t * 2.2) * (z.alt > 0.02 ? 1.5 : 0));
    if (z.kreisen > 0.01 && Math.cos(t * 1.4) < 0) ctx.scale(-1, 1);
    if (z.absturz > 0.01) ctx.rotate(z.absturz * 0.5);
    flugzeug(ctx, z, t);
    ctx.restore();
    if (z.absturz > 0.01) {
      for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(60,60,70,' + 0.35 * z.absturz + ')'; ctx.beginPath(); ctx.arc(sx - 30 - k * 14, sy - 8 - Math.sin(t * 3 + k) * 6 - k * 3, 8 + k * 2, 0, Math.PI * 2); ctx.fill(); }
    }
    if (z.label) {
      ctx.font = '600 15px ' + MONO; const w = ctx.measureText(z.label).width + 18;
      ctx.fillStyle = 'rgba(10,14,30,.82)'; ctx.fillRect(sx - w / 2, sy - 56, w, 26);
      ctx.fillStyle = '#ffe86b'; ctx.fillText(z.label, sx - w / 2 + 9, sy - 38);
    }
    // Palmen im Vordergrund an den Rändern, dann Telemetrie
    palme(ctx, 18, H + 8, 1.5, t, 1); palme(ctx, W - 140, H + 14, 1.35, t, 2);
    // Beschriftung der Sollhöhe nach den Vordergrund-Palmen und auf dunkler Platte, sonst verschwindet sie in Wedeln und Abendrot
    if (z.soll !== null && z.soll !== undefined && z.sollText) {
      const y = yAlt(z.soll); ctx.font = '600 14px ' + MONO; const w = ctx.measureText(z.sollText).width + 12;
      ctx.fillStyle = 'rgba(10,14,30,.78)'; ctx.fillRect(W - 70 - w, y - 24, w, 20);
      ctx.fillStyle = '#ffc2fa'; ctx.fillText(z.sollText, W - 64 - w, y - 9);
    }
    hoehenband(ctx, z); horizont(ctx, z); wind(ctx, z); phasen(ctx, z);
    if (z.tafel) SW.tafel(ctx, z.tafel, 'klemmbrett'); // Klemmbrett im Cockpit (PSS)
    rahmen(ctx, z.warn, 'warn', t); if (!z.warn) rahmen(ctx, z.ok, 'ok', t);
  }

  SW.welt({ id: 'plane', zeichne, LEN, vorschau: { x: 0.38, alt: 0.55, pitch: 6, gear: 0, schub: 0.8, phase: 'flug', korridore: [{ id: 'k', von: 0.5, bis: 0.66, frei: true }], hindernisse: [{ id: 's', x: 0.52, von: 0.2, bis: 0.45, typ: 'sturm' }] } });
})(typeof window !== 'undefined' ? window : globalThis);
