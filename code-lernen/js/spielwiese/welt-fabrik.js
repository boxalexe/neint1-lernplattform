/*
 * Welt „IT-Fabrik“: helle Fertigungshalle mit ESD-Zone, Förderband, Stationen mit Display und Status-LED, Komponenten auf dem Band
 * (Grafikkarte, RAM, SSD, CPU, Platine). Zweite Ansicht: Sequenzdiagramm, in dem die Stationen Lebenslinien sind.
 *
 * Zustand:
 *   ansicht 'band' | 'sequenz'
 *   teile [{ id, typ: 'gpu' | 'ram' | 'ssd' | 'cpu' | 'kuehler' | 'board' | 'karton', x, hoch (Abheben, Pixel), label, index, status: 'ok' | 'defekt' | 'scan' }]
 *   stationen [{ id, x, name, anzeige, led: 'gruen' | 'gelb' | 'rot' | 'aus', scan 0..1 (Lichtvorhang) }]
 *   ablagen [{ id, x, name, anzahl, akt (gerade beschrieben: Rahmen) }], laeuft 0..1 (Band bewegt sich), warn, ok
 *   zettel { x, y, w, titel, zeilen: [Text], neu (Index der zuletzt gedruckten Zeile) }: Ausdruck des Etikettendruckers
 *   greifer { x, hoch (Unterkante des gegriffenen Teils über dem Band, Pixel), zu 0..1 (Backen geschlossen), name }: Greifarm an der Deckenschiene.
 *     Das getragene Teil ist ein normales Teil mit derselben x und hoch; label dort besser mit labelSeite, sonst liegt es unter dem Greiferkopf.
 *   paletten [{ id, x, name }]: Palette auf dem Band, Teile darauf werden mit hoch gestapelt (SW.fabrikHoehe: Höhe je Teiltyp, Palette 8 px)
 *   teile[].labelSeite: Etikett rechts neben dem Teil statt darüber (für Stapel und den Greifer)
 *   bannerY: Höhe des Ergebnisbanners (Standard 120; tiefer, wenn Regalfächer über die ganze Breite stehen)
 *   seq { teilnehmer: [{ id, name, icon }], nachrichten: [{ id, von, an, text, antwort, neu }], fragmente: [{ id, art, text, von, bis }], aktiv: id }
 */
(function (g) {
  'use strict';
  const SW = g.Spielwiese, W = SW.W, H = SW.H;
  const BAND = 352, MONO = '"DM Mono", Consolas, monospace';
  const DEF = { ansicht: 'band', teile: [], stationen: [], ablagen: [], laeuft: 0, warn: '', ok: '', seq: null, zettel: null, greifer: null, paletten: [], tafel: null };
  // Höhe der Teile in Pixeln: zum Stapeln (Szenen rechnen damit die hoch-Werte aus)
  const HOEHE = { gpu: 30, ram: 16, ssd: 20, cpu: 24, kuehler: 34, karton: 40, board: 20, palette: 8 };
  SW.fabrikHoehe = HOEHE;
  const alpha = (o) => (o._weg !== undefined ? 1 - o._weg : o._neu !== undefined ? o._neu : 1);
  function text(ctx, t, x, y, farbe, groesse, gewicht, mitte) {
    ctx.font = (gewicht || '500') + ' ' + groesse + 'px ' + MONO; ctx.fillStyle = farbe;
    ctx.fillText(t, mitte ? x - ctx.measureText(t).width / 2 : x, y);
  }

  /* ---------- Halle ---------- */
  function halle(ctx, t) {
    const wg = ctx.createLinearGradient(0, 0, 0, 400); wg.addColorStop(0, '#dfe7f0'); wg.addColorStop(1, '#cdd8e4');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, 400);
    ctx.strokeStyle = 'rgba(90,110,130,.18)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 400); ctx.stroke(); }
    // Oberlichter und Rohre
    for (let x = 40; x < W; x += 180) { ctx.fillStyle = '#b8d8f2'; ctx.fillRect(x, 30, 120, 44); ctx.fillStyle = '#e8f4ff'; ctx.fillRect(x + 6, 36, 50, 32); ctx.fillRect(x + 64, 36, 50, 32); }
    ctx.fillStyle = '#9aa8b6'; ctx.fillRect(0, 90, W, 8); ctx.fillStyle = '#f0b429'; ctx.fillRect(0, 104, W, 5);
    // Boden mit ESD-Zone und Warnstreifen
    ctx.fillStyle = '#c3ccd6'; ctx.fillRect(0, 400, W, H - 400);
    ctx.fillStyle = 'rgba(40,110,220,.18)'; ctx.fillRect(250, 410, 460, 120);
    ctx.strokeStyle = '#2b6fd6'; ctx.setLineDash([10, 6]); ctx.lineWidth = 2; ctx.strokeRect(250, 410, 460, 120); ctx.setLineDash([]);
    text(ctx, 'ESD-SCHUTZZONE', 266, 520, '#1f4f9e', 13, '700');
    ctx.save(); ctx.beginPath(); ctx.rect(0, 396, W, 8); ctx.clip();
    for (let x = -20; x < W; x += 24) { ctx.fillStyle = '#f0b429'; ctx.beginPath(); ctx.moveTo(x, 404); ctx.lineTo(x + 12, 396); ctx.lineTo(x + 24, 396); ctx.lineTo(x + 12, 404); ctx.fill(); }
    ctx.restore();
  }
  function band(ctx, t, laeuft) {
    ctx.fillStyle = '#5b6672'; for (const x of [70, 300, 520, 740, 900]) ctx.fillRect(x, BAND + 18, 10, 400 - BAND - 10);
    ctx.fillStyle = '#7d8996'; ctx.fillRect(20, BAND, W - 40, 20);
    ctx.fillStyle = '#2f353d'; ctx.fillRect(26, BAND + 3, W - 52, 12);
    const off = (t * 60 * (laeuft || 0.15)) % 24;
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2;
    for (let x = 26 + off; x < W - 26; x += 24) { ctx.beginPath(); ctx.moveTo(x, BAND + 4); ctx.lineTo(x - 6, BAND + 14); ctx.stroke(); }
    ctx.fillStyle = '#9aa6b2'; for (let x = 36; x < W - 26; x += 40) { ctx.beginPath(); ctx.arc(x, BAND + 18, 5, 0, Math.PI * 2); ctx.fill(); }
    // Laufrichtung
    ctx.fillStyle = 'rgba(240,180,41,.85)';
    for (let x = 60 + (t * 30 * (laeuft || 0)) % 120; x < W - 40; x += 120) { ctx.beginPath(); ctx.moveTo(x, BAND + 26); ctx.lineTo(x + 10, BAND + 31); ctx.lineTo(x, BAND + 36); ctx.fill(); }
  }
  const LED = { gruen: '#2fd36b', gelb: '#ffc531', rot: '#ff4b5c', aus: '#55606b' };
  function station(ctx, s, t) {
    const x = s.x, top = 170;
    ctx.save(); ctx.globalAlpha = alpha(s);
    ctx.fillStyle = '#6c7885'; ctx.fillRect(x - 64, top + 60, 12, BAND - top - 60); ctx.fillRect(x + 52, top + 60, 12, BAND - top - 60);
    ctx.fillStyle = '#8b97a4'; ctx.fillRect(x - 70, top, 140, 70);
    ctx.fillStyle = '#a7b2be'; ctx.fillRect(x - 70, top, 140, 8);
    // Display
    ctx.fillStyle = '#0d1f17'; ctx.fillRect(x - 60, top + 14, 120, 30);
    if (s.anzeige) {
      // lange Anzeigen werden kleiner statt abgeschnitten (bis 10 px)
      let gr = 15; ctx.font = '600 15px ' + MONO;
      while (gr > 10 && ctx.measureText(s.anzeige).width > 112) { gr--; ctx.font = '600 ' + gr + 'px ' + MONO; }
      ctx.save(); ctx.beginPath(); ctx.rect(x - 60, top + 14, 120, 30); ctx.clip(); text(ctx, s.anzeige, x, top + 34 + (15 - gr) / 3, '#62f59a', gr, '600', true); ctx.restore();
    }
    // Name und LED
    text(ctx, s.name, x - 60, top + 62, '#13202c', 12, '700');
    const led = LED[s.led || 'aus'], blink = s.led === 'rot' ? 0.4 + 0.6 * Math.abs(Math.sin(t * 5)) : 1;
    ctx.save(); ctx.globalAlpha = blink * alpha(s); ctx.fillStyle = led; ctx.shadowColor = led; ctx.shadowBlur = s.led === 'aus' ? 0 : 10;
    ctx.beginPath(); ctx.arc(x + 54, top + 56, 6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // Lichtvorhang beim Scannen
    if (s.scan > 0.01) {
      const lg = ctx.createLinearGradient(0, top + 70, 0, BAND); lg.addColorStop(0, 'rgba(34,211,238,' + 0.55 * s.scan + ')'); lg.addColorStop(1, 'rgba(34,211,238,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x - 8, top + 70); ctx.lineTo(x + 8, top + 70); ctx.lineTo(x + 40, BAND); ctx.lineTo(x - 40, BAND); ctx.fill();
    }
    ctx.restore();
  }
  function bauteil(ctx, p) {
    const a = alpha(p);
    if (a <= 0.01) return;
    const x = p.x, y = BAND - (p.hoch || 0);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
    if (p.typ === 'gpu') {
      ctx.fillStyle = '#c9ced6'; ctx.fillRect(-40, -30, 4, 30);
      ctx.fillStyle = '#26323e'; ctx.fillRect(-36, -30, 76, 24);
      ctx.fillStyle = '#1a8f4e'; ctx.fillRect(-36, -6, 76, 6);
      ctx.fillStyle = '#0d1116'; for (const fx of [-14, 18]) { ctx.beginPath(); ctx.arc(fx, -18, 10, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = '#5c6a78'; ctx.lineWidth = 1.5; for (const fx of [-14, 18]) { ctx.beginPath(); ctx.arc(fx, -18, 6, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = '#e8b83a'; ctx.fillRect(-20, -2, 40, 2);
    } else if (p.typ === 'ram') {
      ctx.fillStyle = '#1a8f4e'; ctx.fillRect(-34, -16, 68, 14);
      ctx.fillStyle = '#141a20'; for (let k = 0; k < 6; k++) ctx.fillRect(-30 + k * 11, -14, 8, 9);
      ctx.fillStyle = '#e8b83a'; ctx.fillRect(-32, -2, 64, 2);
    } else if (p.typ === 'ssd') {
      ctx.fillStyle = '#2b3138'; ctx.fillRect(-26, -20, 52, 20);
      ctx.fillStyle = '#e94f6a'; ctx.fillRect(-26, -14, 52, 6);
      text(ctx, 'SSD', 0, -4, '#ffffff', 9, '700', true);
    } else if (p.typ === 'cpu') {
      ctx.fillStyle = '#1a8f4e'; ctx.fillRect(-18, -6, 36, 6);
      ctx.fillStyle = '#cfd5dc'; ctx.fillRect(-14, -24, 28, 18);
      ctx.strokeStyle = '#9aa4ae'; ctx.strokeRect(-14, -24, 28, 18);
    } else if (p.typ === 'kuehler') {
      ctx.fillStyle = '#9aa4ae'; ctx.fillRect(-26, -8, 52, 8);
      ctx.fillStyle = '#b9c2cb'; for (let k = 0; k < 7; k++) ctx.fillRect(-24 + k * 7, -34, 4, 26);
      ctx.fillStyle = '#26323e'; ctx.beginPath(); ctx.arc(0, -21, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5c6a78'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, -21, 7, 0, Math.PI * 2); ctx.stroke();
    } else if (p.typ === 'karton') {
      ctx.fillStyle = '#c8955a'; ctx.fillRect(-38, -40, 76, 40);
      ctx.fillStyle = '#b07d45'; ctx.fillRect(-38, -40, 76, 7);
      ctx.fillStyle = '#e9d3a8'; ctx.fillRect(-6, -40, 12, 40);
      ctx.strokeStyle = '#8a5f30'; ctx.lineWidth = 1.5; ctx.strokeRect(-38, -40, 76, 40);
    } else {
      ctx.fillStyle = '#1d7a45'; ctx.fillRect(-40, -12, 80, 12);
      ctx.fillStyle = '#c9ced6'; ctx.fillRect(-30, -20, 14, 8); ctx.fillStyle = '#141a20'; ctx.fillRect(-6, -18, 18, 6); ctx.fillRect(18, -16, 10, 4);
    }
    if (p.status === 'defekt') { ctx.strokeStyle = '#ff4b5c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -30); ctx.lineTo(14, -2); ctx.moveTo(14, -30); ctx.lineTo(-14, -2); ctx.stroke(); }
    if (p.status === 'scan') { ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2; ctx.strokeRect(-44, -36, 88, 40); }
    if (p.label && p.labelSeite) {
      ctx.font = '600 12px ' + MONO; const w = ctx.measureText(p.label).width + 10, ly = -(HOEHE[p.typ] || 20) / 2 - 8;
      ctx.fillStyle = p.status === 'scan' ? '#22d3ee' : '#ffffff'; ctx.fillRect(56, ly, w, 16);
      ctx.strokeStyle = '#13202c'; ctx.lineWidth = 1; ctx.strokeRect(56, ly, w, 16);
      text(ctx, p.label, 61, ly + 12, '#13202c', 12, '600');
    } else if (p.label) {
      ctx.font = '600 13px ' + MONO; const w = ctx.measureText(p.label).width + 12;
      ctx.fillStyle = p.status === 'scan' ? '#22d3ee' : '#ffffff'; ctx.fillRect(-w / 2, -58, w, 20);
      ctx.strokeStyle = '#13202c'; ctx.lineWidth = 1; ctx.strokeRect(-w / 2, -58, w, 20);
      text(ctx, p.label, 0, -43, '#13202c', 13, '600', true);
    }
    if (p.index !== undefined && p.index !== null) {
      // helle Plakette, damit Bandbeine und Laufpfeile die Marke nicht schlucken
      const s = '[' + p.index + ']'; ctx.font = '700 14px ' + MONO; const w = ctx.measureText(s).width + 8;
      ctx.fillStyle = 'rgba(238,243,248,.92)'; ctx.fillRect(-w / 2, 24, w, 17);
      text(ctx, s, 0, 37, '#2b6fd6', 14, '700', true);
    }
    ctx.restore();
  }
  // Palette: Holz auf dem Band, Name darunter auf dem Hallenboden
  function palette(ctx, p) {
    ctx.save(); ctx.globalAlpha = alpha(p);
    const x = p.x, y = BAND;
    ctx.fillStyle = '#b98a52'; ctx.fillRect(x - 46, y - 8, 92, 3); ctx.fillRect(x - 46, y - 3, 92, 3);
    ctx.fillStyle = '#8a6236'; for (const dx of [-44, -6, 32]) ctx.fillRect(x + dx, y - 8, 12, 8);
    // Schild auf dem Hallenboden (mit Grund, damit die Linie der ESD-Zone nicht durch die Schrift läuft)
    if (p.name) {
      ctx.font = '700 12px ' + MONO; const w = ctx.measureText(p.name).width + 12;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - w / 2, 412, w, 19); ctx.strokeStyle = '#13202c'; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2, 412, w, 19);
      text(ctx, p.name, x, 426, '#13202c', 12, '700', true);
    }
    ctx.restore();
  }
  // Greifarm: Laufkatze auf der Deckenschiene, Teleskopstange, Kopf mit zwei Backen
  function greifarm(ctx, gr, t) {
    const x = gr.x, kopf = Math.max(124, BAND - (gr.hoch || 0) - 52), auf = 1 - Math.max(0, Math.min(1, gr.zu === undefined ? 0 : gr.zu)), hw = 48 + 12 * auf;
    ctx.save(); ctx.globalAlpha = alpha(gr);
    ctx.fillStyle = '#4a5562'; ctx.fillRect(0, 92, W, 10); ctx.fillStyle = '#6c7885'; ctx.fillRect(0, 92, W, 3);
    ctx.fillStyle = '#f0b429'; ctx.fillRect(x - 24, 98, 48, 18); ctx.fillStyle = '#13202c'; ctx.fillRect(x - 24, 112, 48, 4);
    ctx.fillStyle = '#9aa6b2'; ctx.fillRect(x - 5, 116, 10, kopf - 116); ctx.fillStyle = '#7d8996'; ctx.fillRect(x - 8, 116, 16, Math.min(26, kopf - 116));
    ctx.fillStyle = '#f0b429'; ctx.fillRect(x - 32, kopf, 64, 14); ctx.fillStyle = '#13202c'; ctx.fillRect(x - 32, kopf + 10, 64, 4);
    const led = gr.zu > 0.5 ? '#2fd36b' : '#ffc531'; ctx.fillStyle = led; ctx.beginPath(); ctx.arc(x + 24, kopf + 6, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5b6672'; ctx.fillRect(x - hw - 4, kopf + 6, (hw + 4) * 2, 6);
    const unten = BAND - (gr.hoch || 0) - 4;
    for (const s of [-1, 1]) {
      const bx = x + s * hw;
      ctx.fillStyle = '#3d4752'; ctx.fillRect(bx - 3, kopf + 6, 6, unten - kopf - 6);
      ctx.fillRect(s < 0 ? bx : bx - 8, unten - 4, 8, 4);
    }
    // Namensschild an der Laufkatze: rechts, am rechten Rand links davon
    if (gr.name) { ctx.font = '700 11px ' + MONO; const w = ctx.measureText(gr.name).width + 10, nx = x + 28 + w > W - 6 ? x - 28 - w : x + 28; ctx.fillStyle = '#13202c'; ctx.fillRect(nx, 98, w, 16); text(ctx, gr.name, nx + 5, 110, '#f0b429', 11, '700'); }
    ctx.restore();
  }
  // Fach im Regal: wächst mit langen Namen (Variablennamen), akt = gerade beschrieben
  function ablage(ctx, a) {
    ctx.save(); ctx.globalAlpha = alpha(a);
    ctx.font = '700 12px ' + MONO; const hw = Math.max(46, ctx.measureText(a.name).width / 2 + 9);
    ctx.fillStyle = '#4c6a8a'; ctx.fillRect(a.x - hw, 120, hw * 2, 40);
    ctx.fillStyle = '#5d7ea2'; ctx.fillRect(a.x - hw, 120, hw * 2, 8);
    if (a.akt) { ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3; ctx.strokeRect(a.x - hw - 2, 118, hw * 2 + 4, 44); }
    text(ctx, a.name, a.x, 146, '#ffffff', 12, '700', true);
    if (a.anzahl !== undefined) text(ctx, String(a.anzahl), a.x, 180, a.akt ? '#0b7285' : '#13202c', 14, '700', true);
    ctx.restore();
  }
  // Ausdruck: weißer Zettel, jede AUSGABE eine Zeile, die neueste markiert
  function zettel(ctx, z) {
    const zl = z.zeilen || [], w = z.w || 330, lh = 21, h = 34 + Math.max(1, zl.length) * lh + 8;
    ctx.save();
    ctx.fillStyle = 'rgba(19,32,44,.18)'; ctx.fillRect(z.x + 4, z.y + 4, w, h);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(z.x, z.y, w, h);
    ctx.strokeStyle = '#13202c'; ctx.lineWidth = 1.5; ctx.strokeRect(z.x, z.y, w, h);
    ctx.fillStyle = '#13202c'; ctx.fillRect(z.x, z.y, w, 24);
    text(ctx, z.titel || 'AUSGABE', z.x + 10, z.y + 17, '#ffffff', 12, '700');
    ctx.beginPath(); ctx.rect(z.x + 4, z.y + 24, w - 8, h - 24); ctx.clip();
    zl.forEach((t, k) => {
      const y = z.y + 34 + k * lh;
      if (k === z.neu) { ctx.fillStyle = 'rgba(34,211,238,.25)'; ctx.fillRect(z.x + 4, y - 2, w - 8, lh); }
      text(ctx, t, z.x + 10, y + 14, '#13202c', 14, k === z.neu ? '700' : '500');
    });
    if (!zl.length) text(ctx, '(noch leer)', z.x + 10, z.y + 48, '#7d8a97', 13, '500');
    ctx.restore();
  }
  function rahmen(ctx, t, art, zeit, y) {
    if (!t) return;
    const by = y === undefined ? 120 : y;
    const blink = art === 'warn' ? 0.55 + 0.45 * Math.abs(Math.sin(zeit * 4)) : 1, col = art === 'warn' ? '230,50,70' : '30,170,90';
    ctx.strokeStyle = 'rgba(' + col + ',' + blink + ')'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
    ctx.font = '600 17px ' + MONO; const w = ctx.measureText(t).width + 28;
    ctx.fillStyle = 'rgba(' + col + ',.94)'; ctx.fillRect(W / 2 - w / 2, by, w, 30);
    text(ctx, t, W / 2 - w / 2 + 14, by + 21, '#fff', 17, '600');
  }

  /* ---------- Sequenzdiagramm: Stationen als Lebenslinien ---------- */
  function icon(ctx, art, x, y) {
    ctx.strokeStyle = '#13202c'; ctx.fillStyle = '#13202c'; ctx.lineWidth = 2;
    if (art === 'person') { ctx.beginPath(); ctx.arc(x, y - 8, 6, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x, y + 10); ctx.moveTo(x - 8, y + 2); ctx.lineTo(x + 8, y + 2); ctx.moveTo(x, y + 10); ctx.lineTo(x - 6, y + 18); ctx.moveTo(x, y + 10); ctx.lineTo(x + 6, y + 18); ctx.stroke(); }
    else if (art === 'shop') { ctx.strokeRect(x - 10, y - 6, 20, 16); ctx.beginPath(); ctx.moveTo(x - 12, y - 6); ctx.lineTo(x - 8, y - 14); ctx.lineTo(x + 8, y - 14); ctx.lineTo(x + 12, y - 6); ctx.stroke(); }
    else if (art === 'lager') { for (let k = 0; k < 3; k++) ctx.strokeRect(x - 10, y - 12 + k * 8, 20, 8); }
    else if (art === 'zahlung') { ctx.strokeRect(x - 12, y - 8, 24, 16); ctx.fillRect(x - 12, y - 4, 24, 4); }
    else { ctx.strokeRect(x - 12, y - 6, 16, 12); ctx.strokeRect(x + 4, y - 2, 8, 8); ctx.beginPath(); ctx.arc(x - 6, y + 9, 3, 0, Math.PI * 2); ctx.arc(x + 8, y + 9, 3, 0, Math.PI * 2); ctx.fill(); }
  }
  // unten: Platz, den ein Ergebnisbanner unter dem Diagramm braucht (sonst läge es auf Pfeilen und Fragmenten)
  function sequenz(ctx, s, t, unten) {
    ctx.fillStyle = '#f5f7fa'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(43,111,214,.08)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // Nachrichten, mit denen ein Fragment beginnt, bekommen Vorlauf, damit Kopf und Bedingung nicht auf der Beschriftung liegen
    const VOR = 20, start = new Set((s.fragmente || []).map((f) => f.von)), vorlauf = s.nachrichten.filter((m, k) => start.has(k)).length * VOR;
    const n = s.teilnehmer.length, xs = {}, top = 22, kopf = 52, y0 = top + kopf + 26, dy = Math.min(34, (H - y0 - (unten || 16) - vorlauf) / Math.max(1, s.nachrichten.length));
    s.teilnehmer.forEach((p, k) => {
      const x = 90 + k * ((W - 180) / Math.max(1, n - 1)); xs[p.id] = x;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 64, top, 128, kopf); ctx.strokeStyle = '#13202c'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 64, top, 128, kopf);
      icon(ctx, p.icon, x, top + 18);
      text(ctx, p.name, x, top + 46, '#13202c', 15, '700', true);
      ctx.strokeStyle = '#7d8a97'; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(x, top + kopf); ctx.lineTo(x, H - 10); ctx.stroke(); ctx.setLineDash([]);
    });
    const ys0 = []; let acc = 0;
    for (let k = 0; k < s.nachrichten.length; k++) { if (start.has(k)) acc += VOR; ys0[k] = y0 + k * dy + acc; }
    const yOf = (k) => (ys0[k] !== undefined ? ys0[k] : y0 + k * dy + acc);
    // Fragmente (loop, alt) hinter den Pfeilen
    for (const f of s.fragmente || []) {
      const a = alpha(f), ys = yOf(f.von) - 32, ye = yOf(f.bis) + 12;
      const ids = s.nachrichten.slice(f.von, f.bis + 1).flatMap((m) => [xs[m.von], xs[m.an]]).filter((v) => v !== undefined);
      if (!ids.length) continue;
      const x0 = Math.min(...ids) - 50, x1 = Math.max(...ids) + 50;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#2b6fd6'; ctx.lineWidth = 1.5; ctx.strokeRect(x0, ys, x1 - x0, ye - ys);
      ctx.font = '700 12px ' + MONO; const lw = ctx.measureText(f.art).width + 14;
      ctx.fillStyle = '#dbe8fb'; ctx.beginPath(); ctx.moveTo(x0, ys); ctx.lineTo(x0 + lw, ys); ctx.lineTo(x0 + lw, ys + 12); ctx.lineTo(x0 + lw - 6, ys + 18); ctx.lineTo(x0, ys + 18); ctx.fill(); ctx.stroke();
      text(ctx, f.art, x0 + 6, ys + 13, '#1f4f9e', 12, '700');
      if (f.text) text(ctx, f.text, x0 + lw + 6, ys + 14, '#1f4f9e', 14, '600');
      ctx.restore();
    }
    s.nachrichten.forEach((m, k) => {
      const a = alpha(m), xa = xs[m.von], xb = xs[m.an];
      if (xa === undefined || xb === undefined || a <= 0.01) return;
      const y = yOf(k) + 6, akt = s.aktiv === m.id, f = m._neu !== undefined ? m._neu : 1, xe = xa + (xb - xa) * f, dir = Math.sign(xb - xa) || 1;
      ctx.save(); ctx.globalAlpha = a;
      const farbe = akt ? '#d6336c' : '#13202c';
      ctx.strokeStyle = farbe; ctx.fillStyle = farbe; ctx.lineWidth = akt ? 2.5 : 1.6;
      if (m.antwort) ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xe, y); ctx.stroke(); ctx.setLineDash([]);
      if (f > 0.9) {
        ctx.beginPath(); ctx.moveTo(xe, y); ctx.lineTo(xe - dir * 11, y - 6); if (m.antwort) { ctx.moveTo(xe, y); } ctx.lineTo(xe - dir * 11, y + 6);
        if (m.antwort) ctx.stroke(); else { ctx.closePath(); ctx.fill(); }
      }
      ctx.font = (akt ? '700' : '500') + ' 15px ' + MONO;
      const tw = ctx.measureText(m.text).width, tx = Math.min(xa, xb) + Math.abs(xb - xa) / 2 - tw / 2;
      ctx.fillStyle = 'rgba(245,247,250,.92)'; ctx.fillRect(tx - 4, y - 21, tw + 8, 18);
      text(ctx, m.text, tx, y - 6, farbe, 15, akt ? '700' : '500');
      ctx.restore();
    });
  }

  function zeichne(ctx, zIn, t) {
    const z = Object.assign({}, DEF, zIn);
    if (z.ansicht === 'sequenz' && z.seq) {
      const banner = !!(z.warn || z.ok || z.seq.banner); // seq.banner: Platz immer freihalten, damit die Pfeile am Ende nicht rücken
      sequenz(ctx, z.seq, t, banner ? 62 : 16);
      rahmen(ctx, z.warn, 'warn', t, H - 46); if (!z.warn) rahmen(ctx, z.ok, 'ok', t, H - 46);
      return;
    }
    halle(ctx, t);
    for (const a of z.ablagen) ablage(ctx, a);
    band(ctx, t, z.laeuft);
    for (const s of z.stationen) station(ctx, s, t);
    if (z.zettel) zettel(ctx, z.zettel);
    for (const p of z.paletten) palette(ctx, p);
    for (const p of z.teile) bauteil(ctx, p);
    if (z.greifer) greifarm(ctx, z.greifer, t);
    if (z.tafel) SW.tafel(ctx, z.tafel, 'tafel'); // Whiteboard am Leitstand (PSS, Entwurf)
    rahmen(ctx, z.warn, 'warn', t, z.bannerY); if (!z.warn) rahmen(ctx, z.ok, 'ok', t, z.bannerY);
  }

  /* ---------- Greifarm beim Überblenden ----------
     Linear gemischt flöge ein Teil dem Arm entgegen. Darum fährt der Arm erst zum Teil (hoch, rüber, runter), greift, hebt an,
     trägt über alles hinweg, setzt ab und lässt los. Teile, die vorher und nachher auf dem Band liegen, fährt das Band: während
     der Arm trägt, sonst bevor der Arm losfährt. Teile mit einfahren: true kommen neu von links über das Band herein. */
  const nahe = (a, b, d) => Math.abs((a || 0) - (b || 0)) <= (d === undefined ? 4 : d);
  const glatt = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const lerp = (a, b, t) => a + (b - a) * t;
  const DECKE = 176; // höher kann der Arm nicht heben (Kopf an der Schiene)
  function oberkante(teile, x0, x1, ohne) {
    let top = 0;
    for (const p of teile) if (p.id !== ohne && p.x >= Math.min(x0, x1) - 50 && p.x <= Math.max(x0, x1) + 50) top = Math.max(top, (p.hoch || 0) + (HOEHE[p.typ] || 20));
    return top;
  }
  function mischeFabrik(a, b, k) {
    const gen = SW.mische;
    if (k >= 1 || !a || !b || !a.greifer || !b.greifer || a.ansicht === 'sequenz' || b.ansicht === 'sequenz') return gen(a, b, k);
    const ta = a.teile || [], tb = b.teile || [], alle = ta.concat(tb);
    const g0 = Object.assign({ hoch: 0, zu: 0 }, a.greifer), g1 = Object.assign({ hoch: 0, zu: 0 }, b.greifer);
    const paare = tb.map((pb) => [ta.find((p) => p.id === pb.id), pb]).filter(([pa, pb]) => pa && (!nahe(pa.x, pb.x, 1) || !nahe(pa.hoch, pb.hoch, 1)));
    const aufBand = ([pa, pb]) => nahe(pa.hoch, 0, 1) && nahe(pb.hoch, 0, 1);
    // Auf dem Band trägt der Arm nur, wenn er das Teil am Ziel hält und dort nicht schon gewartet hat (sonst bringt es das Band)
    const getragen = paare.find((pp) => (aufBand(pp)
      ? nahe(g1.x, pp[1].x) && g1.zu > 0.5 && !nahe(g0.x, pp[1].x)
      : nahe(g1.x, pp[1].x) || (nahe(g0.x, pp[0].x) && g0.zu > 0.5)));
    const band = paare.filter((pp) => aufBand(pp) && pp !== getragen).map(([pa, pb]) => ({ id: pb.id, von: pa.x, bis: pb.x }));
    tb.forEach((pb) => { if (pb.einfahren && !ta.some((p) => p.id === pb.id)) band.push({ id: pb.id, von: -60, bis: pb.x }); });
    const armFaehrt = !nahe(g0.x, g1.x) || !nahe(g0.hoch, g1.hoch) || !nahe(g0.zu, g1.zu, 0.05);
    if (!getragen && !band.length && !armFaehrt) return gen(a, b, k);
    // Wegpunkte des Arms: x, hoch, zu, mit (das getragene Teil hängt am Arm)
    const wp = [{ x: g0.x, h: g0.hoch, zu: g0.zu, mit: false }];
    const letzt = () => wp[wp.length - 1];
    const fahre = (x, h, zu, mit) => { const l = letzt(); if (!nahe(l.x, x, 0.5) || !nahe(l.h, h, 0.5) || !nahe(l.zu, zu, 0.02)) wp.push({ x, h, zu, mit }); };
    const reise = (x, h, zu, mit) => {
      const l = letzt();
      if (!nahe(l.x, x, 1)) {
        const t = Math.min(DECKE, Math.max(l.h, h, oberkante(alle, l.x, x, getragen && getragen[1].id) + 6));
        fahre(l.x, t, l.zu, mit); fahre(x, t, l.zu, mit);
      }
      fahre(x, h, zu, mit);
    };
    let bandAb = 0, bandBis = 0;
    if (getragen) {
      const [pa, pb] = getragen, haelt = nahe(g0.x, pa.x) && nahe(g0.hoch, pa.hoch) && g0.zu > 0.5;
      if (!haelt) { if (letzt().zu > 0.5) fahre(letzt().x, letzt().h, 0, false); reise(pa.x, pa.hoch || 0, 0, false); fahre(pa.x, pa.hoch || 0, 1, false); }
      bandAb = wp.length - 1;
      reise(pb.x, pb.hoch || 0, 1, true);
      bandBis = wp.length - 1;
      fahre(pb.x, pb.hoch || 0, g1.zu, false);
      reise(g1.x, g1.hoch, g1.zu, false);
    } else reise(g1.x, g1.hoch, g1.zu, false);
    // Zeitplan: Gewicht je Abschnitt nach Strecke, Greifen braucht einen Moment
    const zeit = [0];
    for (let n = 1; n < wp.length; n++) { const p = wp[n - 1], q = wp[n]; zeit.push(zeit[n - 1] + 0.06 + (Math.abs(q.x - p.x) + Math.abs(q.h - p.h)) / 350 + Math.abs(q.zu - p.zu) * 0.15); }
    const summe = zeit[zeit.length - 1] || 1;
    // ohne getragenes Teil fährt erst das Band, dann der Arm
    const armVon = !getragen && band.length ? 0.45 : 0, armK = Math.max(0, (k - armVon) / (1 - armVon)) * summe;
    let arm = wp[wp.length - 1], mitTeil = false;
    for (let n = 1; n < wp.length; n++) {
      if (armK <= zeit[n]) { const p = wp[n - 1], q = wp[n], t = glatt((armK - zeit[n - 1]) / Math.max(1e-6, zeit[n] - zeit[n - 1])); arm = { x: lerp(p.x, q.x, t), h: lerp(p.h, q.h, t), zu: lerp(p.zu, q.zu, t) }; mitTeil = q.mit; break; }
    }
    const bk = getragen ? glatt((k * summe - zeit[bandAb]) / Math.max(1e-6, zeit[bandBis] - zeit[bandAb])) : glatt(k / 0.55);
    const r = gen(a, b, k);
    r.greifer = Object.assign({}, r.greifer, { x: arm.x, hoch: arm.h, zu: arm.zu });
    r.teile = (r.teile || []).map((p) => {
      if (getragen && p.id === getragen[1].id) {
        const [pa, pb] = getragen, vorher = k * summe < zeit[bandAb] || (!mitTeil && armK <= zeit[bandAb]);
        const pos = mitTeil ? { x: arm.x, hoch: arm.h } : vorher ? { x: pa.x, hoch: pa.hoch || 0 } : { x: pb.x, hoch: pb.hoch || 0 };
        return Object.assign({}, p, pos);
      }
      const bw = band.find((m) => m.id === p.id);
      if (bw) return Object.assign({}, p, { x: lerp(bw.von, bw.bis, bk), hoch: 0, _neu: undefined });
      return p;
    });
    return r;
  }

  SW.welt({
    id: 'factory', zeichne, mische: mischeFabrik,
    vorschau: {
      laeuft: 0.6,
      stationen: [{ id: 's', x: 480, name: 'KASSE', anzeige: 'Σ 1002,80 €', led: 'gruen', scan: 1 }],
      teile: [{ id: 1, typ: 'gpu', x: 180, label: '549,00 €' }, { id: 2, typ: 'ram', x: 330, label: '89,90 €' }, { id: 3, typ: 'ssd', x: 480, label: '64,90 €', status: 'scan' }, { id: 4, typ: 'cpu', x: 630, label: '299,00 €' }, { id: 5, typ: 'board', x: 790, label: '189,00 €' }]
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
