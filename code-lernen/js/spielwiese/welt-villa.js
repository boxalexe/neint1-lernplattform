/*
 * Welt „Neon-Villa“: Synthwave-Sonnenuntergang über einem Neon-Gitter, Palmen, Villen mit Pool und Neonkanten.
 * Links liegt der Bauplan (Klasse als UML-Kasten auf Blaupause), rechts stehen die gebauten Villen (Objekte).
 *
 * Zustand:
 *   bauplan { sichtbar 0..1, name, attribute: [...], methoden: [...], hl (Zeile im Kasten, -1 = keine), static: [...], breite,
 *             unter: { name, attribute, methoden, hl } }: unter ist eine Unterklasse, darunter mit Vererbungspfeil (hohle Spitze nach oben)
 *   villen [{ id, x, s (Größe), name, typ: 'villa' | 'strandhaus' | 'penthouse', farbe, schild: [Zeilen], zimmer (Fenster mit Licht),
 *            raeume: [{ id, name, hl, leer }], abriss 0..1, blase (Sprechblase), hl 0..1, zeiger: [Variablennamen, die auf diese Villa zeigen] }]
 *   besitzer [{ id, x, name, hl, weg 0..1 }], linien [{ id, von, nach, art: 'assoz' | 'kompo' | 'aggr', text, mvon, mnach, bogen (px nach oben) }]
 *   lose [{ id, x, y, name }] (Zimmer ohne Villa), zaehler { text, x, y } (Neonschild für {static}, Mitte x, Oberkante y), warn, ok
 *   karten [{ id, x, y, w, titel, zeilen: [...], hl (Zeile, -1 = keine), fuss, kopf, farbe }]: Notizzettel auf dunkler Platte,
 *     z. B. ein Aufruf mit seinen lokalen Variablen (kopf: kleine Überschrift darüber, fuss: Rückgabe in Gelb)
 *   seq: Sequenzdiagramm als Neon-Tafel über dem Anwesen (Aufbau bei sequenzTafel); ist es gesetzt, zeichnet die Welt nur die Tafel
 */
(function (g) {
  'use strict';
  const SW = g.Spielwiese, W = SW.W, H = SW.H;
  const HORIZONT = 300, BODEN = 438, MONO = '"DM Mono", Consolas, monospace';
  const DEF = { bauplan: null, villen: [], besitzer: [], linien: [], lose: [], karten: [], zaehler: null, seq: null, tafel: null, warn: '', ok: '' };
  const alpha = (o) => (o._weg !== undefined ? 1 - o._weg : o._neu !== undefined ? o._neu : 1);

  function himmel(ctx, t) {
    const gr = ctx.createLinearGradient(0, 0, 0, HORIZONT);
    gr.addColorStop(0, '#0f0828'); gr.addColorStop(0.5, '#3a0f5e'); gr.addColorStop(0.82, '#ff2e88'); gr.addColorStop(1, '#ff9a3c');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, HORIZONT);
    // Sterne
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    for (let k = 0; k < 40; k++) { const x = (k * 151) % W, y = (k * 67) % 150, a = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + k)); ctx.globalAlpha = a; ctx.fillRect(x, y, 1.5, 1.5); }
    ctx.globalAlpha = 1;
    // Sonne mit Streifen
    const cx = 480, cy = HORIZONT - 10, r = 118, sg = ctx.createLinearGradient(0, cy - r, 0, cy);
    sg.addColorStop(0, '#ffe66b'); sg.addColorStop(1, '#ff3d8b');
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, HORIZONT); ctx.clip();
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = gr; for (let k = 0; k < 6; k++) ctx.fillRect(cx - r, cy - 60 + k * 12, r * 2, 2 + k * 1.4);
    ctx.restore();
    // Berge als Drahtgitter
    ctx.strokeStyle = 'rgba(80,220,255,.55)'; ctx.lineWidth = 1.2; ctx.fillStyle = '#1a0b33';
    for (const [x0, w, h] of [[-40, 260, 90], [160, 220, 60], [620, 240, 80], [800, 260, 105]]) {
      ctx.beginPath(); ctx.moveTo(x0, HORIZONT); ctx.lineTo(x0 + w / 2, HORIZONT - h); ctx.lineTo(x0 + w, HORIZONT); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); for (let k = 1; k < 4; k++) { ctx.moveTo(x0 + w / 2, HORIZONT - h); ctx.lineTo(x0 + (w * k) / 4, HORIZONT); } ctx.stroke();
    }
  }
  function gitter(ctx, t) {
    ctx.fillStyle = '#16072a'; ctx.fillRect(0, HORIZONT, W, H - HORIZONT);
    ctx.strokeStyle = 'rgba(255,61,240,.55)'; ctx.lineWidth = 1.2;
    const vp = 480, off = (t * 0.35) % 1;
    for (let k = 0; k < 14; k++) { const f = (k + off) / 14, y = HORIZONT + Math.pow(f, 2.2) * (H - HORIZONT); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let k = -14; k <= 14; k++) { ctx.beginPath(); ctx.moveTo(vp + k * 14, HORIZONT); ctx.lineTo(vp + k * 120, H); ctx.stroke(); }
    const lg = ctx.createLinearGradient(0, HORIZONT, 0, HORIZONT + 40); lg.addColorStop(0, 'rgba(255,90,170,.55)'); lg.addColorStop(1, 'rgba(255,90,170,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, HORIZONT, W, 40);
  }
  function palme(ctx, x, y, s, t, ph, farbe) {
    const sw = Math.sin(t * 1.2 + ph) * 3;
    ctx.strokeStyle = farbe; ctx.fillStyle = farbe; ctx.lineCap = 'round';
    ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 12 * s, y - 60 * s, x - 2 * s + sw, y - 120 * s); ctx.stroke();
    const kx = x - 2 * s + sw, ky = y - 120 * s;
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI + k * (Math.PI / 6) + Math.sin(t * 1.5 + ph + k) * 0.05, l = 56 * s;
      ctx.beginPath(); ctx.moveTo(kx, ky);
      ctx.quadraticCurveTo(kx + Math.cos(a) * l * 0.5, ky + Math.sin(a) * l * 0.5 - 14 * s, kx + Math.cos(a) * l, ky + Math.sin(a) * l * 0.55 + 22 * s);
      ctx.quadraticCurveTo(kx + Math.cos(a) * l * 0.5, ky + Math.sin(a) * l * 0.5 - 5 * s, kx, ky);
      ctx.fill();
    }
  }
  function neon(ctx, farbe, breite, fn) {
    ctx.save(); ctx.strokeStyle = farbe; ctx.lineWidth = breite; ctx.shadowColor = farbe; ctx.shadowBlur = 12; fn(); ctx.restore();
  }
  function text(ctx, t, x, y, farbe, groesse, gewicht, mitte) {
    ctx.font = (gewicht || '500') + ' ' + groesse + 'px ' + MONO; ctx.fillStyle = farbe;
    ctx.fillText(t, mitte ? x - ctx.measureText(t).width / 2 : x, y);
  }

  /* ---------- Bauplan: Klasse als UML-Kasten auf Blaupause ---------- */
  function bauplan(ctx, b) {
    if (!b || b.sichtbar <= 0.01) return;
    const x = 20, y = 60, w = b.breite || 262, zeilen = b.attribute.length + b.methoden.length + (b.static ? b.static.length : 0), h = 92 + zeilen * 22;
    const u = b.unter, hu = u ? 48 + Math.max(0, u.attribute.length * 22 - 8) + u.methoden.length * 22 : 0, ph = u ? h + 32 + hu : h;
    ctx.save(); ctx.globalAlpha = b.sichtbar;
    ctx.fillStyle = '#123a7a'; ctx.fillRect(x, y, w, ph);
    ctx.strokeStyle = 'rgba(160,200,255,.18)'; ctx.lineWidth = 1;
    for (let gx = x; gx < x + w; gx += 14) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + ph); ctx.stroke(); }
    for (let gy = y; gy < y + ph; gy += 14) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
    text(ctx, 'BAUPLAN · KLASSE', x + 10, y + 16, 'rgba(200,225,255,.8)', 11, '500');
    const bx = x + 12, by = y + 26, bw = w - 24;
    ctx.strokeStyle = '#e8f2ff'; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, bw, h - 38);
    text(ctx, b.name, bx + bw / 2, by + 20, '#ffffff', 15, '700', true);
    let yy = by + 30;
    ctx.beginPath(); ctx.moveTo(bx, yy); ctx.lineTo(bx + bw, yy); ctx.stroke();
    let n = 0;
    const zeile = (t, unterstrichen) => {
      yy += 22;
      if (b.hl === n) { ctx.fillStyle = 'rgba(255,230,107,.28)'; ctx.fillRect(bx + 1, yy - 15, bw - 2, 20); }
      text(ctx, t, bx + 8, yy, b.hl === n ? '#ffe66b' : '#e8f2ff', 13, '500');
      if (unterstrichen) { const tw = ctx.measureText(t).width; ctx.fillRect(bx + 8, yy + 3, tw, 1.2); }
      n++;
    };
    (b.static || []).forEach((t) => zeile(t, true));
    b.attribute.forEach((t) => zeile(t));
    yy += 8; ctx.strokeStyle = '#e8f2ff'; ctx.beginPath(); ctx.moveTo(bx, yy - 2); ctx.lineTo(bx + bw, yy - 2); ctx.stroke(); yy -= 4;
    b.methoden.forEach((t) => zeile(t));
    if (u) {
      // Unterklasse: eigener Kasten darunter, nur Neues und Überschriebenes; Pfeil vom Speziellen zum Allgemeinen
      const oben = by + h - 38, uy = oben + 44;
      ctx.strokeStyle = '#e8f2ff'; ctx.lineWidth = 1.5; ctx.strokeRect(bx, uy, bw, hu);
      const mx = bx + bw / 2;
      ctx.beginPath(); ctx.moveTo(mx, uy); ctx.lineTo(mx, oben + 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(mx, oben); ctx.lineTo(mx - 9, oben + 14); ctx.lineTo(mx + 9, oben + 14); ctx.closePath();
      ctx.fillStyle = '#123a7a'; ctx.fill(); ctx.stroke();
      text(ctx, u.name, mx, uy + 20, '#ffffff', 15, '700', true);
      yy = uy + 30; ctx.beginPath(); ctx.moveTo(bx, yy); ctx.lineTo(bx + bw, yy); ctx.stroke();
      const uz = (t, k) => {
        yy += 22;
        if (u.hl === k) { ctx.fillStyle = 'rgba(255,230,107,.28)'; ctx.fillRect(bx + 1, yy - 15, bw - 2, 20); }
        text(ctx, t, bx + 8, yy, u.hl === k ? '#ffe66b' : '#e8f2ff', 13, '500');
      };
      u.attribute.forEach((t, k) => uz(t, k));
      if (!u.attribute.length) yy -= 14;
      yy += 8; ctx.strokeStyle = '#e8f2ff'; ctx.beginPath(); ctx.moveTo(bx, yy - 2); ctx.lineTo(bx + bw, yy - 2); ctx.stroke(); yy -= 4;
      u.methoden.forEach((t, k) => uz(t, u.attribute.length + k));
    }
    ctx.restore();
  }

  /* ---------- Villa ---------- */
  // nach dem Abriss bleibt sichtbar, wo die Villa stand: gestrichelte Grundfläche und Schutt
  function truemmer(ctx, v) {
    const s = v.s || 1, x = v.x, k = Math.min(1, (v.abriss - 0.3) / 0.7) * alpha(v);
    if (k <= 0.01) return;
    ctx.save(); ctx.globalAlpha = k;
    ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(255,61,240,.75)'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 108 * s, BODEN - 72 * s, 216 * s, 72 * s); ctx.setLineDash([]);
    ctx.fillStyle = '#5b4a7a';
    for (let n = 0; n < 9; n++) {
      const bx = x - 96 * s + n * 24 * s, h = (8 + ((n * 7) % 5) * 3) * s;
      ctx.beginPath(); ctx.moveTo(bx - 10 * s, BODEN); ctx.lineTo(bx - 3 * s, BODEN - h); ctx.lineTo(bx + 9 * s, BODEN - h * 0.6); ctx.lineTo(bx + 13 * s, BODEN); ctx.fill();
    }
    text(ctx, 'ABGERISSEN', x, BODEN - 36 * s, '#ffb3f5', 14, '700', true);
    ctx.restore();
  }
  function villa(ctx, v, t) {
    if (v.abriss > 0.3) truemmer(ctx, v);
    const a = alpha(v) * (1 - (v.abriss || 0));
    if (a <= 0.01 && !(v.raeume && v.raeume.length)) return;
    const s = v.s || 1, x = v.x, y = BODEN + (v.abriss || 0) * 30;
    ctx.save(); ctx.globalAlpha = Math.max(0, a);
    ctx.translate(x, y); ctx.scale(s, s);
    if (v.hl > 0.01) { ctx.fillStyle = 'rgba(255,230,107,' + 0.18 * v.hl + ')'; ctx.beginPath(); ctx.ellipse(0, -60, 150, 110, 0, 0, Math.PI * 2); ctx.fill(); }
    const farbe = v.farbe || '#ff3df0';
    if (v.typ === 'strandhaus') {
      ctx.fillStyle = '#6ed3e8'; ctx.fillRect(-100, -66, 200, 56);
      ctx.fillStyle = '#8a5a3c'; for (const px of [-90, -40, 10, 60, 88]) ctx.fillRect(px, -10, 6, 12);
      ctx.fillStyle = '#ff9fb8'; ctx.beginPath(); ctx.moveTo(-112, -66); ctx.lineTo(0, -108); ctx.lineTo(112, -66); ctx.fill();
      fenster(ctx, [[-84, -56], [-52, -56], [24, -56], [56, -56]], v.zimmer, 26, 22);
      ctx.fillStyle = '#2a1640'; ctx.fillRect(-12, -46, 24, 36);
      neon(ctx, farbe, 2, () => { ctx.beginPath(); ctx.moveTo(-112, -66); ctx.lineTo(0, -108); ctx.lineTo(112, -66); ctx.stroke(); });
    } else if (v.typ === 'penthouse') {
      ctx.fillStyle = '#d9d4f2'; ctx.fillRect(-46, -190, 92, 190);
      ctx.fillStyle = '#efeaff'; ctx.fillRect(-58, -214, 116, 26);
      const f = []; for (let r = 0; r < 6; r++) f.push([-34, -176 + r * 28], [8, -176 + r * 28]);
      fenster(ctx, f, v.zimmer, 26, 18);
      neon(ctx, farbe, 2.5, () => { ctx.strokeRect(-58, -214, 116, 26); ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(-46, -188); ctx.moveTo(46, 0); ctx.lineTo(46, -188); ctx.stroke(); });
    } else {
      // Pool vorne
      ctx.fillStyle = '#19c3d6'; ctx.beginPath(); ctx.ellipse(70, 12, 56, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(70 + Math.sin(t * 2) * 6, 12, 30, 4, 0, 0, Math.PI * 2); ctx.stroke();
      // Baukörper
      ctx.fillStyle = '#f2eefc'; ctx.fillRect(-108, -72, 216, 72);
      ctx.fillStyle = '#e4dcf7'; ctx.fillRect(-92, -128, 150, 56);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-120, -76, 240, 6); ctx.fillRect(-102, -132, 172, 6);
      fenster(ctx, [[-96, -62], [-64, -62], [36, -62], [68, -62], [-80, -118], [-46, -118], [-12, -118], [22, -118]], v.zimmer, 26, 26);
      ctx.fillStyle = '#2a1640'; ctx.fillRect(-14, -50, 28, 50);
      ctx.fillStyle = farbe; ctx.fillRect(4, -28, 3, 3);
      neon(ctx, farbe, 2.5, () => { ctx.beginPath(); ctx.moveTo(-120, -73); ctx.lineTo(120, -73); ctx.moveTo(-102, -129); ctx.lineTo(70, -129); ctx.stroke(); });
      neon(ctx, '#3df0ff', 1.6, () => { ctx.strokeRect(-108, -72, 216, 72); });
    }
    ctx.restore();
    // Staub beim Abriss
    if (v.abriss > 0.01 && v.abriss < 0.99) {
      ctx.fillStyle = 'rgba(200,180,220,' + 0.5 * (1 - v.abriss) + ')';
      for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(x - 110 * s + k * 28 * s, BODEN - 20 - v.abriss * 40 - (k % 3) * 12, 14 + v.abriss * 18, 0, Math.PI * 2); ctx.fill(); }
    }
    if (a > 0.01) schild(ctx, v, a);
    if (v.zeiger && v.zeiger.length && a > 0.3) {
      const top = y - (v.typ === 'penthouse' ? 220 : 140) * s;
      v.zeiger.forEach((n, k) => {
        const px = x - 40 * s + k * 34, py = top - 32 - (v.blase ? 34 : 0);
        ctx.fillStyle = '#ffe66b'; ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.fill();
        text(ctx, n, px, py + 5, '#1a0b33', 14, '700', true);
        ctx.strokeStyle = '#ffe66b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py + 12); ctx.lineTo(px, top - 6); ctx.stroke();
      });
    }
    // die Blase liegt über der Zeigerstange, damit ihr Text lesbar bleibt
    if (v.blase && a > 0.3) blase(ctx, x, y - (v.typ === 'penthouse' ? 228 : 148) * s, v.blase);
  }
  function fenster(ctx, liste, an, w, h) {
    liste.forEach(([fx, fy], k) => {
      const hell = k < (an || 0);
      ctx.fillStyle = hell ? '#ffd86b' : '#4a3a6e';
      if (hell) { ctx.save(); ctx.shadowColor = '#ffd86b'; ctx.shadowBlur = 10; ctx.fillRect(fx, fy, w, h); ctx.restore(); } else ctx.fillRect(fx, fy, w, h);
    });
  }
  function schild(ctx, v, a) {
    const zeilen = [v.name].concat(v.schild || []);
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = '500 13px ' + MONO;
    const w = Math.max(...zeilen.map((z) => ctx.measureText(z).width)) + 18, h = 8 + zeilen.length * 18, x = v.x - w / 2, y = Math.min(BODEN + 24, H - 4 - h); // viele Zeilen: nach oben ausweichen statt abschneiden
    ctx.fillStyle = 'rgba(14,6,30,.88)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = v.farbe || '#ff3df0'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
    zeilen.forEach((z, k) => text(ctx, z, x + 9, y + 18 + k * 18, k ? '#e8f2ff' : (v.farbe || '#ff3df0'), 13, k ? '500' : '700'));
    ctx.restore();
  }
  function blase(ctx, x, y, t) {
    ctx.font = '500 13px ' + MONO;
    const w = ctx.measureText(t).width + 20, bx = Math.max(6, Math.min(W - w - 6, x - w / 2));
    ctx.fillStyle = '#fff'; ctx.fillRect(bx, y - 30, w, 26);
    ctx.beginPath(); ctx.moveTo(x - 6, y - 4); ctx.lineTo(x + 6, y - 4); ctx.lineTo(x, y + 6); ctx.fill();
    text(ctx, t, bx + 10, y - 12, '#1a0b33', 13, '600');
  }
  // hl: gelb hervorgehoben (z. B. das Zimmer, das die Schleife gerade liest), leer: gestrichelt, ein Platz, den es nicht gibt
  function raum(ctx, x, y, name, a, hl, leer) {
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = '500 12px ' + MONO; const w = ctx.measureText(name).width + 16;
    if (leer) { ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.4; ctx.strokeRect(x, y, w, 24); ctx.setLineDash([]); text(ctx, name, x + 8, y + 16, '#ffffff', 12, '500'); ctx.restore(); return w; }
    ctx.fillStyle = hl ? 'rgba(255,230,107,.3)' : 'rgba(25,195,214,.18)'; ctx.fillRect(x, y, w, 24);
    neon(ctx, hl ? '#ffe66b' : '#3df0ff', 1.4, () => ctx.strokeRect(x, y, w, 24));
    text(ctx, name, x + 8, y + 16, hl ? '#ffe66b' : '#bff8ff', 12, hl ? '700' : '500');
    ctx.restore();
    return w;
  }
  function person(ctx, p) {
    const a = alpha(p) * (1 - (p.weg || 0));
    if (a <= 0.01) return;
    const x = p.x, y = BODEN + 6;
    ctx.save(); ctx.globalAlpha = a;
    if (p.hl > 0.01) { ctx.fillStyle = 'rgba(255,230,107,' + 0.25 * p.hl + ')'; ctx.beginPath(); ctx.arc(x, y - 40, 44, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#3df0ff'; ctx.beginPath(); ctx.arc(x, y - 70, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 16, y - 8); ctx.lineTo(x - 11, y - 54); ctx.lineTo(x + 11, y - 54); ctx.lineTo(x + 16, y - 8); ctx.fill();
    ctx.fillStyle = '#16072a'; ctx.fillRect(x - 2, y - 30, 4, 22);
    ctx.font = '700 13px ' + MONO; const w = ctx.measureText(p.name).width + 16;
    ctx.fillStyle = 'rgba(14,6,30,.88)'; ctx.fillRect(x - w / 2, y + 2, w, 22);
    text(ctx, p.name, x, y + 18, '#3df0ff', 13, '700', true);
    ctx.restore();
  }
  function linie(ctx, l, ziele) {
    const a = ziele[l.von], b = ziele[l.nach];
    if (!a || !b) return;
    const al = alpha(l) * Math.min(a.a, b.a);
    if (al <= 0.01) return;
    ctx.save(); ctx.globalAlpha = al;
    ctx.strokeStyle = '#ffe66b'; ctx.lineWidth = 2;
    // mit Bogen, damit eine Linie zu einem weiter entfernten Ziel nicht durch die Figuren davor läuft
    const bg = l.bogen || 0, cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 - bg * 2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y);
    if (bg) ctx.quadraticCurveTo(cx, cy, b.x, b.y); else ctx.lineTo(b.x, b.y);
    ctx.stroke();
    const ang = bg ? Math.atan2(b.y - cy, b.x - cx) : Math.atan2(b.y - a.y, b.x - a.x), ang0 = bg ? Math.atan2(cy - a.y, cx - a.x) : ang;
    if (l.art === 'kompo' || l.art === 'aggr') {
      ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(ang0);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -6); ctx.lineTo(20, 0); ctx.lineTo(10, 6); ctx.closePath();
      ctx.fillStyle = l.art === 'kompo' ? '#ffe66b' : '#16072a'; ctx.fill(); ctx.stroke(); ctx.restore();
    } else {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(ang);
      ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(0, 0); ctx.lineTo(-12, 6); ctx.stroke(); ctx.restore();
    }
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - bg;
    if (l.text) { ctx.font = '600 13px ' + MONO; const w = ctx.measureText(l.text).width + 12; ctx.fillStyle = 'rgba(14,6,30,.9)'; ctx.fillRect(mx - w / 2, my - 22, w, 18); text(ctx, l.text, mx, my - 8, '#ffe66b', 13, '600', true); }
    if (l.mvon) text(ctx, l.mvon, a.x + Math.cos(ang) * 30 - 6, a.y + Math.sin(ang) * 30 - 8, '#ffffff', 13, '700');
    if (l.mnach) text(ctx, l.mnach, b.x - Math.cos(ang) * 40 - 6, b.y - Math.sin(ang) * 40 - 8, '#ffffff', 13, '700');
    ctx.restore();
  }
  // Notizzettel: Höhe ergibt sich aus der Zahl der Zeilen (kartenHoehe), damit Szenen Stapel planen können
  const kartenHoehe = (k) => 34 + (k.zeilen || []).length * 20 + (k.fuss ? 24 : 0);
  function karte(ctx, k) {
    const a = alpha(k); if (a <= 0.01) return;
    const x = k.x, y = k.y, w = k.w || 250, h = kartenHoehe(k), farbe = k.farbe || '#3df0ff';
    ctx.save(); ctx.globalAlpha = a;
    if (k.kopf) text(ctx, k.kopf, x, y - 8, 'rgba(255,255,255,.75)', 11, '600');
    ctx.fillStyle = 'rgba(14,6,30,.92)'; ctx.fillRect(x, y, w, h);
    neon(ctx, farbe, 1.6, () => ctx.strokeRect(x, y, w, h));
    ctx.fillStyle = farbe; ctx.globalAlpha = a * 0.22; ctx.fillRect(x, y, w, 26); ctx.globalAlpha = a;
    text(ctx, k.titel || '', x + 10, y + 18, farbe, 13, '700');
    (k.zeilen || []).forEach((t, n) => {
      const yy = y + 46 + n * 20;
      if (k.hl === n) { ctx.fillStyle = 'rgba(255,230,107,.25)'; ctx.fillRect(x + 2, yy - 14, w - 4, 19); }
      text(ctx, t, x + 10, yy, k.hl === n ? '#ffe66b' : '#e8f2ff', 13, '500');
    });
    if (k.fuss) { const yy = y + h - 9; ctx.fillStyle = 'rgba(255,230,107,.16)'; ctx.fillRect(x + 2, yy - 15, w - 4, 21); text(ctx, k.fuss, x + 10, yy, '#ffe66b', 13, '700'); }
    ctx.restore();
  }
  function rahmen(ctx, t, art, zeit) {
    if (!t) return;
    const blink = art === 'warn' ? 0.55 + 0.45 * Math.abs(Math.sin(zeit * 4)) : 1, col = art === 'warn' ? '255,70,90' : '61,220,132';
    ctx.strokeStyle = 'rgba(' + col + ',' + blink + ')'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
    ctx.font = '600 17px ' + MONO; const w = ctx.measureText(t).width + 28;
    ctx.fillStyle = 'rgba(' + col + ',.92)'; ctx.fillRect(W / 2 - w / 2, 14, w, 30);
    text(ctx, t, W / 2 - w / 2 + 14, 35, '#fff', 17, '600');
  }

  /* ---------- Sequenzdiagramm als Neon-Tafel über dem Anwesen ----------
   * seq { teilnehmer: [{ id, name, icon: 'person' | 'concierge' | 'villa' | 'butler' }], aktiv (id der gerade laufenden Nachricht),
   *       nachrichten: [{ id, von, an, text, antwort }]   von = an: Selbstaufruf (Schleife an der eigenen Lebenslinie),
   *       fragmente: [{ id, art: 'alt' | 'opt' | 'loop', text, von, bis, sonst, sonstText }] }   von/bis/sonst: Index der Nachricht;
   *       sonst: erste Nachricht des [else]-Teils eines alt (gestrichelte Trennlinie davor),
 *       platz { n, extra }: Nachrichten und Zusatzhöhe des ganzen Ablaufs (fester Zeilenabstand von Anfang an) */
  function seqIcon(ctx, art, x, y) {
    ctx.save(); ctx.strokeStyle = '#3df0ff'; ctx.fillStyle = '#3df0ff'; ctx.lineWidth = 2; ctx.shadowColor = '#3df0ff'; ctx.shadowBlur = 6;
    if (art === 'person') { ctx.beginPath(); ctx.arc(x, y - 8, 6, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x, y + 10); ctx.moveTo(x - 8, y + 2); ctx.lineTo(x + 8, y + 2); ctx.moveTo(x, y + 10); ctx.lineTo(x - 6, y + 18); ctx.moveTo(x, y + 10); ctx.lineTo(x + 6, y + 18); ctx.stroke(); }
    else if (art === 'concierge') { ctx.beginPath(); ctx.arc(x, y + 6, 11, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 15, y + 7); ctx.lineTo(x + 15, y + 7); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - 8, 2.5, 0, Math.PI * 2); ctx.fill(); }
    else if (art === 'butler') { ctx.strokeRect(x - 11, y - 6, 22, 16); ctx.beginPath(); ctx.moveTo(x - 5, y - 6); ctx.lineTo(x - 5, y - 11); ctx.lineTo(x + 5, y - 11); ctx.lineTo(x + 5, y - 6); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(x - 13, y + 10); ctx.lineTo(x - 13, y - 2); ctx.lineTo(x, y - 12); ctx.lineTo(x + 13, y - 2); ctx.lineTo(x + 13, y + 10); ctx.closePath(); ctx.stroke(); ctx.fillRect(x - 4, y + 2, 8, 8); }
    ctx.restore();
  }
  function sequenzTafel(ctx, s) {
    const PX = 16, PY = 52, PW = W - 32, PH = H - PY - 10;
    ctx.save();
    ctx.fillStyle = 'rgba(14,6,30,.9)'; ctx.fillRect(PX, PY, PW, PH);
    neon(ctx, '#ff3df0', 2, () => ctx.strokeRect(PX, PY, PW, PH));
    const nach = s.nachrichten || [], frags = s.fragmente || [];
    // Vorlauf: Rahmenkopf über der ersten Nachricht eines Fragments, [else]-Zeile über dem zweiten Teil, Selbstaufrufe brauchen Höhe
    const VOR = 22, start = new Set(frags.map((f) => f.von)), sonst = new Set(frags.filter((f) => f.sonst !== undefined).map((f) => f.sonst));
    // platz { n, extra }: Bedarf des ganzen Ablaufs, damit beim Abspielen nichts rückt
    const extra = Math.max(s.platz ? s.platz.extra : 0, nach.reduce((a, m, k) => a + (start.has(k) ? VOR : 0) + (sonst.has(k) ? 16 : 0) + (m.von === m.an ? 10 : 0), 0));
    const n = s.teilnehmer.length, xs = {}, top = PY + 12, kopf = 50, y0 = top + kopf + 30;
    const dy = Math.min(36, (PY + PH - 16 - y0 - extra) / Math.max(1, nach.length, s.platz ? s.platz.n : 0));
    s.teilnehmer.forEach((p, k) => {
      const x = 110 + k * ((W - 220) / Math.max(1, n - 1)); xs[p.id] = x;
      ctx.fillStyle = 'rgba(40,14,70,.95)'; ctx.fillRect(x - 70, top, 140, kopf);
      neon(ctx, '#3df0ff', 1.5, () => ctx.strokeRect(x - 70, top, 140, kopf));
      seqIcon(ctx, p.icon, x, top + 17);
      text(ctx, p.name, x, top + 44, '#ffffff', 14, '700', true);
      ctx.strokeStyle = 'rgba(191,248,255,.45)'; ctx.lineWidth = 1.2; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(x, top + kopf); ctx.lineTo(x, PY + PH - 8); ctx.stroke(); ctx.setLineDash([]);
    });
    const ys = []; let acc = 0;
    nach.forEach((m, k) => { if (start.has(k)) acc += VOR; if (sonst.has(k)) acc += 16; ys[k] = y0 + k * dy + acc; if (m.von === m.an) acc += 10; });
    ctx.font = '500 14px ' + MONO;
    const breite = (m) => ctx.measureText(m.text).width;
    // Rahmen hinter den Pfeilen
    for (const f of frags) {
      if (ys[f.von] === undefined) continue;
      const teil = nach.slice(f.von, f.bis + 1), a = alpha(f);
      const xsF = teil.flatMap((m) => [xs[m.von], xs[m.an]]).filter((v) => v !== undefined);
      if (!xsF.length) continue;
      let x0 = Math.min(...xsF) - 56, x1 = Math.max(...xsF) + 56;
      teil.forEach((m) => { if (m.von === m.an && xs[m.von] !== undefined) x1 = Math.max(x1, xs[m.von] + 54 + breite(m) + 12); });
      x1 = Math.min(x1, PX + PW - 6); x0 = Math.max(x0, PX + 6);
      const yA = ys[f.von] - 34, yE = ys[Math.min(f.bis, ys.length - 1)] + (nach[f.bis] && nach[f.bis].von === nach[f.bis].an ? 24 : 12);
      ctx.save(); ctx.globalAlpha = a;
      ctx.strokeStyle = '#ffe66b'; ctx.lineWidth = 1.5; ctx.strokeRect(x0, yA, x1 - x0, yE - yA);
      ctx.font = '700 12px ' + MONO; const lw = ctx.measureText(f.art).width + 14;
      ctx.fillStyle = 'rgba(255,230,107,.22)'; ctx.beginPath(); ctx.moveTo(x0, yA); ctx.lineTo(x0 + lw, yA); ctx.lineTo(x0 + lw, yA + 12); ctx.lineTo(x0 + lw - 6, yA + 18); ctx.lineTo(x0, yA + 18); ctx.closePath(); ctx.fill(); ctx.stroke();
      text(ctx, f.art, x0 + 6, yA + 13, '#ffe66b', 12, '700');
      if (f.text) text(ctx, f.text, x0 + lw + 8, yA + 14, '#ffe66b', 13, '600');
      if (f.sonst !== undefined && ys[f.sonst] !== undefined) {
        const yS = ys[f.sonst] - 30;
        ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(x0, yS); ctx.lineTo(x1, yS); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, f.sonstText || '[else]', x0 + 8, yS + 14, '#ffe66b', 13, '600');
      }
      ctx.restore();
    }
    nach.forEach((m, k) => {
      const a = alpha(m), xa = xs[m.von], xb = xs[m.an];
      if (xa === undefined || xb === undefined || a <= 0.01) return;
      const y = ys[k] + 6, akt = s.aktiv === m.id, farbe = akt ? '#ff3df0' : '#bff8ff';
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = farbe; ctx.fillStyle = farbe; ctx.lineWidth = akt ? 2.5 : 1.6;
      if (akt) { ctx.shadowColor = farbe; ctx.shadowBlur = 10; }
      if (m.antwort) ctx.setLineDash([6, 4]);
      if (xa === xb) {
        // Selbstaufruf: Schleife nach rechts an der eigenen Lebenslinie
        ctx.beginPath(); ctx.moveTo(xa, y - 6); ctx.lineTo(xa + 40, y - 6); ctx.lineTo(xa + 40, y + 10); ctx.lineTo(xa + 3, y + 10); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(xa + 2, y + 10); ctx.lineTo(xa + 13, y + 4); if (m.antwort) ctx.moveTo(xa + 2, y + 10); ctx.lineTo(xa + 13, y + 16);
        if (m.antwort) ctx.stroke(); else { ctx.closePath(); ctx.fill(); }
        ctx.shadowBlur = 0;
        ctx.font = (akt ? '700' : '500') + ' 14px ' + MONO; const tw = ctx.measureText(m.text).width;
        ctx.fillStyle = 'rgba(14,6,30,.92)'; ctx.fillRect(xa + 48, y - 8, tw + 8, 18);
        text(ctx, m.text, xa + 52, y + 6, farbe, 14, akt ? '700' : '500');
        ctx.restore(); return;
      }
      const dir = Math.sign(xb - xa);
      ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(xb, y); ctx.lineTo(xb - dir * 11, y - 6); if (m.antwort) ctx.moveTo(xb, y); ctx.lineTo(xb - dir * 11, y + 6);
      if (m.antwort) ctx.stroke(); else { ctx.closePath(); ctx.fill(); }
      ctx.shadowBlur = 0;
      ctx.font = (akt ? '700' : '500') + ' 14px ' + MONO; const tw = ctx.measureText(m.text).width, tx = (xa + xb) / 2 - tw / 2;
      ctx.fillStyle = 'rgba(14,6,30,.92)'; ctx.fillRect(tx - 4, y - 21, tw + 8, 18);
      text(ctx, m.text, tx, y - 7, farbe, 14, akt ? '700' : '500');
      ctx.restore();
    });
    ctx.restore();
  }

  function zeichne(ctx, zIn, t) {
    const z = Object.assign({}, DEF, zIn);
    himmel(ctx, t); gitter(ctx, t);
    palme(ctx, 30, BODEN + 40, 1.3, t, 1, '#0b0418'); palme(ctx, W - 26, BODEN + 50, 1.4, t, 2, '#0b0418');
    if (z.seq) { sequenzTafel(ctx, z.seq); rahmen(ctx, z.warn, 'warn', t); if (!z.warn) rahmen(ctx, z.ok, 'ok', t); return; }
    if (z.zaehler) {
      // y: Oberkante (Standard 16); Szenen mit Ergebnisbanner legen das Schild tiefer, das Banner steht bei 14 bis 44
      const zt = z.zaehler.text, zy = z.zaehler.y || 16; ctx.font = '700 20px ' + MONO; const w = ctx.measureText(zt).width + 32, x = (z.zaehler.x || W / 2 + 90) - w / 2;
      ctx.save(); ctx.globalAlpha = alpha(z.zaehler);
      ctx.fillStyle = 'rgba(14,6,30,.85)'; ctx.fillRect(x, zy, w, 38);
      neon(ctx, '#3df0ff', 2, () => ctx.strokeRect(x, zy, w, 38));
      ctx.shadowColor = '#3df0ff'; ctx.shadowBlur = 10; text(ctx, zt, x + 16, zy + 26, '#bff8ff', 20, '700'); ctx.restore();
    }
    bauplan(ctx, z.bauplan);
    // Ankerpunkte für Linien: Villen (Dachmitte), Personen (Brust), Zimmer
    const ziele = {};
    for (const v of z.villen) ziele[v.id] = { x: v.x + (v.ankerX || 0), y: BODEN - 40 * (v.s || 1), a: alpha(v) * (1 - (v.abriss || 0)) };
    for (const p of z.besitzer) ziele[p.id] = { x: p.x, y: BODEN - 36, a: alpha(p) * (1 - (p.weg || 0)) };
    for (const v of z.villen) {
      villa(ctx, v, t);
      // Zimmer als Teile rechts oben an der Villa
      (v.raeume || []).forEach((r, k) => {
        const rx = v.x + 92 * (v.s || 1) + 8, ry = BODEN - 150 * (v.s || 1) + k * 30, ra = alpha(r) * alpha(v) * (1 - (v.abriss || 0));
        raum(ctx, rx, ry, r.name, ra, r.hl, r.leer);
        ziele[r.id] = { x: rx, y: ry + 12, a: ra };
      });
    }
    for (const l of z.lose) raum(ctx, l.x, l.y, l.name, alpha(l));
    for (const l of z.linien) linie(ctx, l, ziele);
    for (const p of z.besitzer) person(ctx, p);
    for (const k of z.karten) karte(ctx, k);
    if (z.tafel) SW.tafel(ctx, z.tafel, 'bauplan'); // Bauplan am Bauzaun (PSS, Entwurf)
    rahmen(ctx, z.warn, 'warn', t); if (!z.warn) rahmen(ctx, z.ok, 'ok', t);
  }

  SW.welt({
    id: 'villa', zeichne, kartenHoehe,
    vorschau: {
      bauplan: { sichtbar: 1, name: 'Villa', attribute: ['- adresse: String', '- zimmer: int'], methoden: ['+ beschreibung(): String'], hl: -1 },
      villen: [{ id: 'a', x: 470, s: 0.9, name: 'a: Villa', zimmer: 6, farbe: '#ff3df0' }, { id: 'b', x: 760, s: 0.9, name: 'b: Villa', zimmer: 3, farbe: '#3df0ff' }]
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
