/*
 * Spielwiese (docs/spielwiese.md): Register der Welten und Szenen, Bühne (Canvas mit Überblendung zwischen zwei Zuständen),
 * Stage-Player mit vier Zonen, Mini-Challenges und Themen-Hub. app.js lädt diese Datei samt Welten und Szenen erst in der Spielwiese.
 *
 * Eine Welt zeichnet einen Zustand: welt.zeichne(ctx, zustand, sekunden). Eine Szene macht aus jedem Schritt des Ablaufs einen Zustand:
 * szene.bild(vars, ereignis, index, alleEreignisse, extra). Dazwischen blendet die Bühne weich über (Zahlen werden gemischt, Listen über id).
 */
(function (g) {
  'use strict';
  const A = g.Academy, esc = A.esc, md = A.md, M = A.spielwiese;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const W = 960, H = 540;
  const RUHIG = g.matchMedia ? g.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const MAX_VERSUCH = 48; // so viele Schritte zeigt die Bühne von einer Endlosschleife, danach kommt die Meldung

  const SW = { welten: {}, szenen: {}, W, H };
  let CTX = { P: { sim: {} }, save() {}, changed() {}, base: '/code-lernen/', lessonUrl: () => '#' };
  SW.init = (c) => { CTX = c; if (!CTX.P.sim) CTX.P.sim = {}; if (!CTX.P.simTeil) CTX.P.simTeil = {}; };
  SW.welt = (w) => { SW.welten[w.id] = w; };
  SW.szene = (s) => { s.id = s.welt + '-' + s.thema; SW.szenen[s.id] = s; };
  SW.ref = (t) => ({ ref: t }); // Verweis auf ein Objekt in einem vorgegebenen Ablauf, angezeigt als „→ Villa a“
  SW.roh = (t) => ({ roh: t }); // Wert ohne Anführungszeichen, z. B. NICHTS
  // letzter Wert eines Felds aus den vorgegebenen Schritten bis Schritt i (z. B. Zimmer einer Villa, die keine Variable sind)
  SW.stand = (all, i, key, sonst) => { for (let k = i; k >= 0; k--) { const st = all[k] && all[k].st; if (st && st[key] !== undefined) return st[key]; } return sonst; };

  const weltMeta = (id) => M.welten.find((w) => w.id === id);
  const weltSlug = (slug) => M.welten.find((w) => w.slug === slug);
  const BEREICH = {
    pseudo: { name: 'Pseudocode und Algorithmen', kurz: 'Pseudocode', farbe: 'var(--th-pp)' },
    pss: { name: 'Software planen (PSS)', kurz: 'PSS', farbe: 'var(--th-fn)' },
    oop: { name: 'Modellieren: OOP und UML', kurz: 'OOP & UML', farbe: 'var(--th-kw)' }
  };
  const bereichVon = (lessonId) => lessonId.split('-')[0];
  const hubUrl = (slug) => CTX.base + 'spielwiese/' + (slug ? '#/' + slug : '');
  const szenenUrl = (s) => CTX.base + 'spielwiese/#/' + weltMeta(s.welt).slug + '/' + s.thema;
  SW.bestanden = (id) => !!CTX.P.sim[id];
  // Teile einer Szene, die einzeln bestanden werden: jede Aufgabe (a0, a1, …) und die Challenge (c)
  SW.teile = (s) => (s.aufgaben || []).map((a, k) => 'a' + k).concat(s.challenge ? ['c'] : []);

  /* ---------- Hilfen ---------- */
  // Endmarke „  @3“ oder „  @3,4“ am Zeilenende: gehört zu Pseudocode-Zeile 3 (bzw. 3 und 4)
  function zeilen(lines) {
    return (lines || []).map((l) => { const m = l.match(/\s+@(\d+(?:,\d+)*)\s*$/); return m ? { t: l.slice(0, m.index), z: m[1].split(',').map(Number) } : { t: l, z: [] }; });
  }
  SW.zeilen = zeilen;
  const ersetze = (text, paare) => (paare || []).reduce((t, [a, b]) => t.split(a).join(b), text);
  // Code einer Szene, ggf. mit den Ersetzungen eines Falls (Startwerte)
  SW.quellen = (s, fall) => {
    const f = fall || {}, e = (t) => ersetze(t, f.ersetze);
    return { pseudo: e(s.pseudo), schritte: f.schritte || s.schritte || null, java: (s.languages.java || []).map(e), python: (s.languages.python || []).map(e), eingaben: f.eingaben || s.eingaben || [] };
  };
  function ausSchritten(schritte) {
    let vars = {}, out = '';
    return schritte.map((st) => {
      vars = Object.assign({}, vars);
      for (const [n, v] of Object.entries(st.vars || {})) { if (v === null) delete vars[n]; else vars[n] = v; }
      if (st.aus !== undefined) out += st.aus + '\n';
      return { line: st.z - 1, msg: st.msg, scopes: [{ name: null, vars }], out, st };
    });
  }
  // Ablauf: Pseudocode wird wirklich ausgeführt. Mit schritte (OOP, Diagramme) wird er nur angezeigt und der vorgegebene Ablauf abgespielt
  SW.ablauf = (q) => (q.schritte ? { events: ausSchritten(q.schritte), error: null, output: '' } : Pseudo.run(q.pseudo, { inputs: q.eingaben || [], festeEingaben: true }));
  const varsVon = (ev) => (ev ? Object.assign({}, ...ev.scopes.map((sc) => sc.vars)) : {});
  SW.varsVon = varsVon;
  // Wert einer Variablen im Schritt davor (für Bewegungen: steigt oder sinkt etwas?)
  SW.vorher = (all, i, name) => (i > 0 ? varsVon(all[i - 1])[name] : undefined);
  // Objekte aus dem Interpreter: { obj, id, f } wird zu „→ Villa#1 (adresse: "…", zimmer: 8)“
  const fmtV = (v) => {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      if (v.obj !== undefined) return '→ ' + v.obj + '#' + v.id + (v.f && Object.keys(v.f).length ? ' (' + Object.entries(v.f).map(([k, x]) => k + ': ' + Pseudo.fmt(x)).join(', ') + ')' : '');
      return v.ref ? '→ ' + v.ref : v.roh !== undefined ? v.roh : JSON.stringify(v);
    }
    return Pseudo.fmt(v);
  };
  const endlos = (r) => !!(r.error && /Endlosschleife/.test(r.error.msg));
  // feste Reihenfolge je Text, damit Optionen nicht immer an derselben Stelle stehen, aber bei jedem Besuch gleich
  function mischen(arr, key) {
    let h = 2166136261; for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const a = arr.slice();
    for (let k = a.length - 1; k > 0; k--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const r = h % (k + 1); [a[k], a[r]] = [a[r], a[k]]; }
    return a;
  }

  /* ---------- Überblenden zweier Zustände ----------
     Zahlen werden gemischt, Objekte feldweise, Listen von Objekten mit id paarweise. Neue Einträge bekommen _neu (0 → 1 beim Einblenden),
     verschwundene bleiben mit _weg (0 → 1) noch so lange sichtbar, bis die Überblendung fertig ist. */
  function mische(a, b, k) {
    if (k >= 1 || a === undefined || a === null) return b;
    if (typeof b === 'number') return typeof a === 'number' ? a + (b - a) * k : b;
    if (Array.isArray(b)) {
      if (!Array.isArray(a)) return b;
      const mitId = b.length ? b[0] && typeof b[0] === 'object' && 'id' in b[0] : a[0] && typeof a[0] === 'object' && 'id' in a[0];
      if (!mitId) return b.map((x, i) => mische(a[i], x, k));
      const r = b.map((x) => { const y = a.find((o) => o.id === x.id); return y ? mische(y, x, k) : Object.assign({}, x, { _neu: k }); });
      a.forEach((y) => { if (!b.some((x) => x.id === y.id)) r.push(Object.assign({}, y, { _weg: k })); });
      return r;
    }
    if (b && typeof b === 'object') { const o = {}; for (const key in b) o[key] = mische(a[key], b[key], k); return o; }
    return b;
  }
  SW.mische = mische;

  /* ---------- Tafel: ein Diagramm, das in der Welt hängt (PSS und Entwurf) ----------
   * Jede Welt zeichnet sie in ihrem Stil: 'tafel' (Whiteboard am Leitstand der Fabrik), 'klemmbrett' (Papier im Cockpit),
   * 'bauplan' (Blaupause am Bauzaun der Villa). Koordinaten der Knoten gelten relativ zur Tafel.
   *   tafel { x, y, w, h, titel, knoten: [...], kanten: [...] }
   *   knoten { id, art, x, y, w, h, text ('\n' = neue Zeile), hl 0..1, aus 0..1 (ausgegraut), gr (Schriftgröße), name/attribute/methoden/nA (art 'klasse', Zeilen auch als { t, hl }) }
   *     art: 'box' | 'aktion' (abgerundet) | 'raute' | 'start' | 'ende' | 'oval' | 'io' (Parallelogramm) | 'akteur' | 'klasse'
   *          | 'balken' | 'system' (Rahmen mit Titel oben) | 'notiz' | 'text' | 'marke' (Textmarker hinter Text)
   *          | 'pende' (Pfadende, Kreis mit X) | 'upro' (Unterprogramm, doppelte Seitenlinien)
   *          | 'nswenn' (Struktogramm-Verzweigung: Bedingung im Dreieck, ja links, nein rechts; teil: Höhe des Kopfs)
   *          | 'nsschleife' (Struktogramm-Schleife: Bedingung im Kopf, Rand links; unten: true = fußgesteuert; teil: Höhe des Kopfs)
 *          | 'satz' (segs: [{ t, m: 'k' | 'a' | 'v' | 'n', an 0..1, hl }]: Satz mit farbig markierten Wörtern)
   *   kanten { id, von, nach, art: 'pfeil' | 'assoz' (offene Spitze) | 'gestrichelt' | 'linie' | 'erbt' | 'kompo' | 'aggr', text, punkte: [[x, y], …] (Knicke), hl, mvon, mnach }
   *     Ohne punkte führt die Kante von Rand zu Rand der beiden Knoten. Mit punkte startet sie am ersten Punkt in Richtung des Knotens. */
  const TAFEL_STIL = {
    tafel: { bg: '#fbfcfd', rand: '#55606b', ink: '#13202c', leise: '#7d8a97', hl: '#0e7490', hlBg: 'rgba(34,211,238,.28)', titelBg: '#13202c', titelInk: '#ffffff', fuell: '#ffffff', schatten: 'rgba(19,32,44,.22)' },
    klemmbrett: { bg: '#fdf8ec', rand: '#6b4a2b', ink: '#1f2a36', leise: '#8a7f6e', hl: '#b45309', hlBg: 'rgba(255,214,10,.45)', titelBg: '#6b4a2b', titelInk: '#fff7e6', fuell: '#fffdf6', schatten: 'rgba(0,0,0,.28)' },
    bauplan: { bg: '#123a7a', rand: '#9cc7ff', ink: '#eaf3ff', leise: '#9cc7ff', hl: '#ffe66b', hlBg: 'rgba(255,230,107,.22)', titelBg: '#0b2756', titelInk: '#ffe66b', fuell: '#164591', schatten: 'rgba(0,0,0,.35)' }
  };
  const TAFEL_MONO = '"DM Mono", Consolas, monospace';
  const TAFEL_MARK = { k: '34,170,238', a: '46,180,100', v: '245,140,0', n: '214,51,108' }; // Klasse, Attribut, Methode, Menge
  const tAlpha = (o) => (o._weg !== undefined ? 1 - o._weg : o._neu !== undefined ? o._neu : 1);
  function tText(ctx, t, x, y, farbe, gr, gew, mitte) {
    ctx.font = (gew || '500') + ' ' + gr + 'px ' + TAFEL_MONO; ctx.fillStyle = farbe;
    ctx.fillText(t, mitte ? x - ctx.measureText(t).width / 2 : x, y);
  }
  // Randpunkt eines Knotens in Richtung (tx, ty): Rechteck, Raute und Kreise
  function tRand(k, tx, ty) {
    const cx = k.x + k.w / 2, cy = k.y + k.h / 2, dx = tx - cx, dy = ty - cy;
    if (!dx && !dy) return [cx, cy];
    if (k.art === 'start' || k.art === 'ende') { const r = k.w / 2, l = Math.hypot(dx, dy); return [cx + (dx / l) * r, cy + (dy / l) * r]; }
    if (k.art === 'oval' || k.art === 'akteur') { const a = k.w / 2, b = k.h / 2, t = 1 / Math.sqrt((dx * dx) / (a * a) + (dy * dy) / (b * b)); return [cx + dx * t, cy + dy * t]; }
    if (k.art === 'raute') { const t = 1 / (Math.abs(dx) / (k.w / 2) + Math.abs(dy) / (k.h / 2)); return [cx + dx * t, cy + dy * t]; }
    const t = Math.min(Math.abs(dx) > 0 ? k.w / 2 / Math.abs(dx) : Infinity, Math.abs(dy) > 0 ? k.h / 2 / Math.abs(dy) : Infinity);
    return [cx + dx * t, cy + dy * t];
  }
  function tSpitze(ctx, x1, y1, x2, y2, art, farbe, bg) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = art === 'erbt' ? 14 : 11, B = art === 'erbt' ? 8 : 6;
    const p = (l, b) => [x2 - Math.cos(a) * l - Math.sin(a) * b, y2 - Math.sin(a) * l + Math.cos(a) * b];
    ctx.setLineDash([]); ctx.beginPath();
    if (art === 'erbt') { const [ax, ay] = p(L, -B), [bx, by] = p(L, B); ctx.moveTo(x2, y2); ctx.lineTo(ax, ay); ctx.lineTo(bx, by); ctx.closePath(); ctx.fillStyle = bg; ctx.fill(); ctx.stroke(); return; }
    if (art === 'gestrichelt' || art === 'assoz') { const [ax, ay] = p(L, -B), [bx, by] = p(L, B); ctx.moveTo(ax, ay); ctx.lineTo(x2, y2); ctx.lineTo(bx, by); ctx.stroke(); return; }
    const [ax, ay] = p(L, -B), [bx, by] = p(L, B); ctx.moveTo(x2, y2); ctx.lineTo(ax, ay); ctx.lineTo(bx, by); ctx.closePath(); ctx.fillStyle = farbe; ctx.fill();
  }
  function tRaute(ctx, x1, y1, x2, y2, voll, farbe, bg) {
    // Raute am Startpunkt (Komposition voll, Aggregation hohl)
    const a = Math.atan2(y2 - y1, x2 - x1), L = 22, B = 7, q = (l, b) => [x1 + Math.cos(a) * l - Math.sin(a) * b, y1 + Math.sin(a) * l + Math.cos(a) * b];
    const [ax, ay] = q(L / 2, -B), [bx, by] = q(L, 0), [cx, cy] = q(L / 2, B);
    ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.closePath();
    ctx.fillStyle = voll ? farbe : bg; ctx.fill(); ctx.stroke();
  }
  function tKnoten(ctx, k, s, ox, oy) {
    const a = tAlpha(k) * (1 - 0.65 * (k.aus || 0));
    if (a <= 0.01) return;
    const x = ox + k.x, y = oy + k.y, w = k.w, h = k.h, hl = k.hl || 0, gr = k.gr || 13;
    const ink = hl > 0.5 ? s.hl : s.ink, zeilen = String(k.text || '').split('\n');
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = ink; ctx.lineWidth = hl > 0.5 ? 2.5 : 1.6;
    const fuell = () => { ctx.fillStyle = s.fuell; ctx.fill(); if (hl > 0.01) { ctx.fillStyle = s.hlBg.replace(/[\d.]+\)$/, (m) => parseFloat(m) * hl + ')'); ctx.fill(); } ctx.stroke(); };
    const mitteText = (cy) => zeilen.forEach((z, n) => tText(ctx, z, x + w / 2, cy - ((zeilen.length - 1) * (gr + 3)) / 2 + n * (gr + 3) + gr * 0.36, ink, gr, hl > 0.5 ? '700' : '600', true));
    switch (k.art) {
      case 'start': ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill(); break;
      case 'ende': ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2); ctx.fillStyle = s.fuell; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2 - 5, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill(); break;
      case 'balken': ctx.fillStyle = ink; ctx.fillRect(x, y, w, h); break;
      case 'pende': { const cx = x + w / 2, cy = y + h / 2, r = w / 2, d = r * 0.7; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); fuell(); ctx.beginPath(); ctx.moveTo(cx - d, cy - d); ctx.lineTo(cx + d, cy + d); ctx.moveTo(cx + d, cy - d); ctx.lineTo(cx - d, cy + d); ctx.stroke(); break; }
      case 'upro': ctx.beginPath(); ctx.rect(x, y, w, h); fuell(); ctx.beginPath(); ctx.moveTo(x + 8, y); ctx.lineTo(x + 8, y + h); ctx.moveTo(x + w - 8, y); ctx.lineTo(x + w - 8, y + h); ctx.stroke(); mitteText(y + h / 2); break;
      case 'nswenn': {
        // Kopf mit Dreieck: Bedingung oben in der Mitte, „ja“ links und „nein“ rechts unter den Schrägen
        const kh = k.teil || 40;
        ctx.beginPath(); ctx.rect(x, y, w, kh); fuell();
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w / 2, y + kh); ctx.lineTo(x + w, y); ctx.stroke();
        tText(ctx, zeilen[0], x + w / 2, y + gr + 3, ink, gr, hl > 0.5 ? '700' : '600', true);
        tText(ctx, k.ja || 'ja', x + 8, y + kh - 6, ink, gr - 1, '600');
        ctx.font = '600 ' + (gr - 1) + 'px ' + TAFEL_MONO; const nw = ctx.measureText(k.nein || 'nein').width;
        tText(ctx, k.nein || 'nein', x + w - 8 - nw, y + kh - 6, ink, gr - 1, '600');
        break;
      }
      case 'nsschleife': {
        // Rahmen mit Bedingung im Kopf (kopfgesteuert) oder im Fuß (fußgesteuert) und Rand links; der Rumpf sind eigene Knoten
        const kh = k.teil || 26, rand = k.rand || 22;
        ctx.beginPath();
        if (k.unten) { ctx.moveTo(x, y); ctx.lineTo(x + rand, y); ctx.lineTo(x + rand, y + h - kh); ctx.lineTo(x + w, y + h - kh); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); }
        else { ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + kh); ctx.lineTo(x + rand, y + kh); ctx.lineTo(x + rand, y + h); ctx.lineTo(x, y + h); }
        ctx.closePath(); fuell();
        tText(ctx, zeilen[0], x + 8, k.unten ? y + h - kh / 2 + gr * 0.36 : y + kh / 2 + gr * 0.36, ink, gr, hl > 0.5 ? '700' : '600');
        break;
      }
      case 'raute': ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w, y + h / 2); ctx.lineTo(x + w / 2, y + h); ctx.lineTo(x, y + h / 2); ctx.closePath(); fuell(); mitteText(y + h / 2); break;
      case 'oval': ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); fuell(); mitteText(y + h / 2); break;
      case 'io': ctx.beginPath(); ctx.moveTo(x + 12, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 12, y + h); ctx.lineTo(x, y + h); ctx.closePath(); fuell(); mitteText(y + h / 2); break;
      case 'aktion': { const r = Math.min(14, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); fuell(); mitteText(y + h / 2); break; }
      case 'akteur': {
        const cx = x + w / 2; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, y + 9, 8, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, y + 17); ctx.lineTo(cx, y + 38); ctx.moveTo(cx - 13, y + 24); ctx.lineTo(cx + 13, y + 24); ctx.moveTo(cx, y + 38); ctx.lineTo(cx - 10, y + 52); ctx.moveTo(cx, y + 38); ctx.lineTo(cx + 10, y + 52); ctx.stroke();
        zeilen.forEach((z, n) => tText(ctx, z, cx, y + 68 + n * (gr + 3), ink, gr, '700', true));
        break;
      }
      case 'system':
        // Rahmen oder Schwimmbahn: hl tönt die Fläche (aktive Bahn), Schrift und Linie bleiben ruhig
        ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = s.fuell; ctx.globalAlpha = a * 0.5; ctx.fill(); ctx.globalAlpha = a;
        if (hl > 0.01) { ctx.fillStyle = s.hlBg; ctx.globalAlpha = a * Math.min(1, hl); ctx.fill(); ctx.globalAlpha = a; }
        ctx.strokeStyle = s.ink; ctx.lineWidth = 1.6; ctx.stroke(); tText(ctx, zeilen[0], x + 10, y + gr + 6, s.ink, gr, '700'); break;
      case 'notiz': {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w - 12, y); ctx.lineTo(x + w, y + 12); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); fuell();
        ctx.beginPath(); ctx.moveTo(x + w - 12, y); ctx.lineTo(x + w - 12, y + 12); ctx.lineTo(x + w, y + 12); ctx.stroke();
        zeilen.forEach((z, n) => tText(ctx, z, x + 8, y + gr + 6 + n * (gr + 4), ink, gr, '500'));
        break;
      }
      case 'satz': {
        // Satz aus Teilen: m markiert eine Wortart (k Klasse, a Attribut, v Methode, n Menge/Beziehung), an blendet die Markierung ein
        let cx = x; ctx.font = '500 ' + gr + 'px ' + TAFEL_MONO;
        (k.segs || []).forEach((sg) => {
          ctx.font = (sg.hl ? '700 ' : '500 ') + gr + 'px ' + TAFEL_MONO;
          const tw = ctx.measureText(sg.t).width;
          if (sg.m && (sg.an || 0) > 0.01) { const c = TAFEL_MARK[sg.m]; ctx.fillStyle = 'rgba(' + c + ',' + (0.42 * sg.an) + ')'; ctx.fillRect(cx - 1, y - 1, tw + 2, gr + 6); ctx.fillStyle = 'rgba(' + c + ',' + sg.an + ')'; ctx.fillRect(cx - 1, y + gr + 4, tw + 2, 2); }
          tText(ctx, sg.t, cx, y + gr, sg.hl ? s.hl : ink, gr, sg.hl ? '700' : '500');
          cx += tw;
        });
        break;
      }
      case 'text': zeilen.forEach((z, n) => tText(ctx, z, x, y + gr + n * (gr + 4), k.farbe === 'leise' ? s.leise : ink, gr, k.gew || '500')); break;
      case 'marke': {
        ctx.font = '600 ' + gr + 'px ' + TAFEL_MONO; const tw = ctx.measureText(zeilen[0]).width;
        if (hl > 0.01) { ctx.fillStyle = s.hlBg; ctx.globalAlpha = a * Math.min(1, hl); ctx.fillRect(x - 3, y - 2, tw + 6, gr + 7); ctx.globalAlpha = a; }
        tText(ctx, zeilen[0], x, y + gr, hl > 0.5 ? s.hl : ink, gr, hl > 0.5 ? '700' : '600');
        break;
      }
      case 'klasse': {
        const kopfH = gr + 14, at = k.attribute || [], me = k.methoden || [], zh = gr + 5;
        const hA = Math.max(1, k.nA || at.length) * zh + 8; // nA: feste Zahl an Attributzeilen, damit nichts rückt, wenn eins dazukommt
        ctx.beginPath(); ctx.rect(x, y, w, h); fuell();
        tText(ctx, k.name || zeilen[0], x + w / 2, y + gr + 5, ink, gr, '700', true);
        ctx.beginPath(); ctx.moveTo(x, y + kopfH); ctx.lineTo(x + w, y + kopfH); ctx.moveTo(x, y + kopfH + hA); ctx.lineTo(x + w, y + kopfH + hA); ctx.stroke();
        const zeile = (t, yy) => { const neu = typeof t === 'object'; tText(ctx, neu ? t.t : t, x + 7, yy, neu && t.hl ? s.hl : ink, gr - 1, neu && t.hl ? '700' : '500'); };
        at.forEach((t, n) => zeile(t, y + kopfH + 4 + (n + 1) * zh - 4));
        me.forEach((t, n) => zeile(t, y + kopfH + hA + 4 + (n + 1) * zh - 4));
        break;
      }
      default: ctx.beginPath(); ctx.rect(x, y, w, h); fuell(); mitteText(y + h / 2);
    }
    ctx.restore();
  }
  function tKante(ctx, e, knoten, s, ox, oy) {
    const a = tAlpha(e) * Math.min(tAlpha(knoten[e.von] || {}), tAlpha(knoten[e.nach] || {}));
    const kv = knoten[e.von], kn = knoten[e.nach];
    if (!kv || !kn || a <= 0.01) return;
    const pk = (e.punkte || []).map(([px, py]) => [ox + px, oy + py]);
    const mitte = (k) => [ox + k.x + k.w / 2, oy + k.y + k.h / 2];
    const rel = (k, [px, py]) => { const [rx, ry] = tRand(k, px - ox, py - oy); return [ox + rx, oy + ry]; };
    const p0 = rel(kv, pk.length ? pk[0] : mitte(kn)), pn = rel(kn, pk.length ? pk[pk.length - 1] : mitte(kv));
    const pts = [p0].concat(pk, [pn]);
    const farbe = e.hl > 0.5 ? s.hl : s.ink;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = farbe; ctx.lineWidth = e.hl > 0.5 ? 2.5 : 1.6;
    if (e.art === 'gestrichelt') ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([px, py]) => ctx.lineTo(px, py)); ctx.stroke();
    const [ax, ay] = pts[pts.length - 2], [bx, by] = pts[pts.length - 1];
    if (e.art !== 'linie' && e.art !== 'kompo' && e.art !== 'aggr') tSpitze(ctx, ax, ay, bx, by, e.art, farbe, s.fuell);
    if (e.art === 'kompo' || e.art === 'aggr') tRaute(ctx, pts[0][0], pts[0][1], pts[1][0], pts[1][1], e.art === 'kompo', farbe, s.fuell);
    ctx.setLineDash([]);
    const gr = e.gr || 12;
    if (e.text) {
      // Beschriftung an der Mitte des längsten Abschnitts, mit Hintergrund, damit Linien sie nicht kreuzen
      let best = 0, bi = 0; for (let n = 0; n < pts.length - 1; n++) { const l = Math.hypot(pts[n + 1][0] - pts[n][0], pts[n + 1][1] - pts[n][1]); if (l > best) { best = l; bi = n; } }
      const mx = (pts[bi][0] + pts[bi + 1][0]) / 2 + (e.dx || 0), my = (pts[bi][1] + pts[bi + 1][1]) / 2 + (e.dy || 0);
      ctx.font = '600 ' + gr + 'px ' + TAFEL_MONO; const tw = ctx.measureText(e.text).width;
      ctx.fillStyle = s.bg; ctx.fillRect(mx - tw / 2 - 3, my - gr / 2 - 3, tw + 6, gr + 6);
      tText(ctx, e.text, mx, my + gr * 0.36, farbe, gr, '600', true);
    }
    const mult = (t, [px, py], [qx, qy]) => { if (!t) return; const l = Math.hypot(qx - px, qy - py) || 1, nx = (qx - px) / l, ny = (qy - py) / l; tText(ctx, t, px + nx * 18 - ny * 12, py + ny * 18 + nx * 12 + 4, farbe, 12, '600', true); };
    mult(e.mvon, pts[0], pts[1]); mult(e.mnach, pts[pts.length - 1], pts[pts.length - 2]);
    ctx.restore();
  }
  SW.tafel = function (ctx, d, stilName) {
    if (!d) return;
    const s = TAFEL_STIL[stilName] || TAFEL_STIL.tafel, a = tAlpha(d);
    if (a <= 0.01) return;
    const titelH = d.titel ? 26 : 0;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = s.schatten; ctx.fillRect(d.x + 5, d.y + 5, d.w, d.h);
    ctx.fillStyle = s.bg; ctx.fillRect(d.x, d.y, d.w, d.h);
    if (stilName === 'bauplan') { ctx.strokeStyle = 'rgba(156,199,255,.14)'; ctx.lineWidth = 1; for (let gx = d.x + 20; gx < d.x + d.w; gx += 20) { ctx.beginPath(); ctx.moveTo(gx, d.y + titelH); ctx.lineTo(gx, d.y + d.h); ctx.stroke(); } for (let gy = d.y + titelH + 20; gy < d.y + d.h; gy += 20) { ctx.beginPath(); ctx.moveTo(d.x, gy); ctx.lineTo(d.x + d.w, gy); ctx.stroke(); } }
    if (stilName === 'klemmbrett') { ctx.strokeStyle = 'rgba(80,110,160,.12)'; ctx.lineWidth = 1; for (let gy = d.y + titelH + 22; gy < d.y + d.h; gy += 22) { ctx.beginPath(); ctx.moveTo(d.x + 8, gy); ctx.lineTo(d.x + d.w - 8, gy); ctx.stroke(); } }
    ctx.strokeStyle = s.rand; ctx.lineWidth = stilName === 'tafel' ? 5 : 2; ctx.strokeRect(d.x, d.y, d.w, d.h);
    if (d.titel) { ctx.fillStyle = s.titelBg; ctx.fillRect(d.x, d.y, d.w, titelH); tText(ctx, d.titel, d.x + 12, d.y + 18, s.titelInk, 13, '700'); }
    if (stilName === 'klemmbrett') { ctx.fillStyle = '#8f9aa6'; ctx.fillRect(d.x + d.w / 2 - 50, d.y - 10, 100, 18); ctx.fillStyle = '#c3ccd5'; ctx.fillRect(d.x + d.w / 2 - 40, d.y - 6, 80, 8); }
    const ox = d.x, oy = d.y + titelH, knoten = {};
    (d.knoten || []).forEach((k) => { knoten[k.id] = k; });
    ctx.beginPath(); ctx.rect(d.x, d.y + titelH, d.w, d.h - titelH); ctx.clip();
    // Rahmen (System) zuerst, dann Kanten, dann die übrigen Knoten
    (d.knoten || []).filter((k) => k.art === 'system').forEach((k) => tKnoten(ctx, k, s, ox, oy));
    (d.kanten || []).forEach((e) => tKante(ctx, e, knoten, s, ox, oy));
    (d.knoten || []).filter((k) => k.art !== 'system').forEach((k) => tKnoten(ctx, k, s, ox, oy));
    ctx.restore();
  };

  /* ---------- Bühne ---------- */
  function buehne(host, welt) {
    host.innerHTML = '<canvas class="sw-cv" width="960" height="540" role="img"></canvas>';
    const cv = $('canvas', host), ctx = cv.getContext('2d');
    let von = null, nach = null, jetzt = null, t0 = 0, dauer = 1, sichtbar = true, raf = 0;
    function groesse() {
      const dpr = Math.min(2, g.devicePixelRatio || 1), w = cv.clientWidth || W;
      const pw = Math.round(w * dpr), ph = Math.round(w * H / W * dpr);
      if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      return pw / W;
    }
    function zeichne(now) {
      const s = groesse(), k = !von || RUHIG.matches || dauer <= 0 ? 1 : Math.min(1, (now - t0) / dauer);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      jetzt = k >= 1 ? nach : (welt.mische || mische)(von, nach, e); // Welten dürfen eigene Bewegungsabläufe haben (Greifarm)
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.clearRect(0, 0, W, H);
      welt.zeichne(ctx, jetzt, RUHIG.matches ? 1 : now / 1000);
      return k < 1;
    }
    function loop(now) {
      raf = 0;
      if (!cv.isConnected) { io.disconnect(); ro.disconnect(); return; }
      if (!sichtbar || !nach) return;
      const laeuft = zeichne(now);
      if (laeuft || !RUHIG.matches) raf = requestAnimationFrame(loop); // bei „weniger Bewegung“ nur zeichnen, wenn sich etwas ändert
    }
    const start = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver((e) => { sichtbar = e[e.length - 1].isIntersecting; if (sichtbar) start(); });
    const ro = new ResizeObserver(() => start());
    io.observe(cv); ro.observe(cv);
    return {
      host, cv,
      setze(z, ms) { von = jetzt || z; nach = z; t0 = performance.now(); dauer = ms; start(); },
      beschrifte(t) { cv.setAttribute('aria-label', t); }
    };
  }
  // Standbild einer Welt für die Karten im Hub
  function vorschau(cv, welt) {
    const dpr = Math.min(2, g.devicePixelRatio || 1), w = cv.clientWidth || 320;
    cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr);
    const ctx = cv.getContext('2d'), s = cv.width / W;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    welt.zeichne(ctx, welt.vorschau, 2.5);
  }

  /* ---------- Stage-Player ---------- */
  function codeTabelle(lang, lines) {
    return '<table class="cb-table">' + lines.map((l, n) => '<tr data-n="' + n + '"><td class="ln">' + (n + 1) + '</td><td class="src"><pre>' + (A.hl(lang, l.t !== undefined ? l.t : l) || '&nbsp;') + '</pre></td></tr>').join('') + '</table>';
  }
  // Zeile im eigenen Kasten sichtbar machen, ohne dass die Seite springt
  function zeigeZeile(box, row) {
    if (!row || box.scrollHeight <= box.clientHeight) return;
    const top = row.offsetTop, h = row.offsetHeight;
    if (top < box.scrollTop + 8 || top + h > box.scrollTop + box.clientHeight - 8) box.scrollTop = Math.max(0, top - box.clientHeight / 3);
  }
  function varsHtml(ev, prev) {
    if (!ev) return '<div class="scope"><div class="scope-h">Variablen</div><div class="muted small">noch keine</div></div>';
    return ev.scopes.map((sc, k) => {
      const names = Object.keys(sc.vars), pv = prev && prev.scopes[k] && prev.scopes[k].name === sc.name ? prev.scopes[k].vars : {};
      return '<div class="scope"><div class="scope-h">' + (sc.name ? 'In <code>' + esc(sc.name) + '</code>' : 'Variablen') + '</div>'
        + (names.length ? '<table class="vars">' + names.map((n) => { const ch = !(n in pv) || JSON.stringify(pv[n]) !== JSON.stringify(sc.vars[n]); return '<tr class="' + (ch ? 'chg' : '') + '"><td>' + esc(n) + '</td><td>' + esc(fmtV(sc.vars[n])) + '</td></tr>'; }).join('') + '</table>' : '<div class="muted small">noch keine</div>') + '</div>';
    }).join('');
  }
  // Ein Versuch, der endlos läuft, wird nach MAX_VERSUCH Schritten mit der Fehlermeldung abgeschnitten
  function versuchsEvents(r) {
    let ev = r.events;
    if (endlos(r)) { ev = ev.slice(0, MAX_VERSUCH); const l = r.events[r.events.length - 1]; ev.push(Object.assign({}, l, { msg: 'Abbruch: ' + r.error.msg, error: true })); }
    // Ohne ein einziges Ereignis ist der Code schon beim Übersetzen gescheitert (Syntaxfehler): vorStart markiert das für die Bühne
    return ev.length ? ev : [{ line: r.error ? r.error.line : 0, msg: 'Fehler: ' + (r.error ? r.error.msg : 'nichts auszuführen'), scopes: [{ name: null, vars: {} }], out: '', error: true, vorStart: true }];
  }

  /* ---------- Editor: Textfeld mit Farben (Tokyo Hack), Zeilennummern, Zeilenmarke und Auswahlmenü an jeder Lücke ---------- */
  const OFFEN = /\.\.\.|…/;
  const ohneTexte = (l) => l.replace(/"[^"]*"/g, '""');
  // Lücken einer Zeile außerhalb von Texten: [{ s: Spalte, n: Länge }]
  function luecken(l) {
    const out = []; let q = false;
    for (let k = 0; k < l.length; k++) {
      const c = l[k];
      if (c === '"') { q = !q; continue; }
      if (q) continue;
      if (l.startsWith('...', k)) { out.push({ s: k, n: 3 }); k += 2; } else if (c === '…') out.push({ s: k, n: 1 });
    }
    return out;
  }
  // Pseudocode-Zeile in den Farben der Lektionen, Lücken als Marke
  function farbig(l) {
    let h = '', p = 0;
    for (const g of luecken(l)) { h += A.hl('pseudo', l.slice(p, g.s)) + '<span class="sw-ed-lk">' + esc(l.substr(g.s, g.n)) + '</span>'; p = g.s + g.n; }
    return h + A.hl('pseudo', l.slice(p));
  }
  SW.farbig = farbig;
  /* opt.vorschlaege(zeilen, zeile) liefert die Auswahl für die Lücke in dieser Zeile ([] = kein Menü) */
  function editor(host, text, opt) {
    const o = opt || {};
    host.innerHTML = '<div class="sw-ed"><div class="sw-ed-gut" aria-hidden="true"></div><div class="sw-ed-feld"><div class="sw-ed-bar" hidden></div>'
      + '<div class="sw-ed-clip" aria-hidden="true"><pre class="sw-ed-hl"></pre></div>'
      + '<textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Dein Pseudocode. Auf drei Punkten öffnet Alt und Pfeil nach unten die Auswahl."></textarea>'
      + '<div class="sw-ed-menu" role="listbox" hidden></div><span class="sw-ed-mess" aria-hidden="true">0000000000000000000000000000000000000000</span></div></div>';
    const ta = $('textarea', host), gut = $('.sw-ed-gut', host), bar = $('.sw-ed-bar', host), hl = $('.sw-ed-hl', host), menu = $('.sw-ed-menu', host), mess = $('.sw-ed-mess', host);
    let marke = -1, fehler = false, onInput = () => {}, offen = null; // offen: { zeile, s, n, liste, sel }
    const zeilenHoehe = () => parseFloat(g.getComputedStyle(ta).lineHeight) || 22;
    const pad = () => parseFloat(g.getComputedStyle(ta).paddingTop) || 8;
    const padL = () => parseFloat(g.getComputedStyle(ta).paddingLeft) || 10;
    const zeichen = () => mess.offsetWidth / 40 || 8.3;
    function nummern() {
      const lines = ta.value.split('\n'), n = lines.length;
      gut.innerHTML = Array.from({ length: n }, (x, k) => '<span class="' + (k === marke ? (fehler ? 'err' : 'cur') : '') + '">' + (k + 1) + '</span>').join('');
      hl.innerHTML = lines.map(farbig).join('\n') + '\n';
      ta.rows = Math.max(8, Math.min(26, n + 1));
      lage();
    }
    // Die Nummernspalte ist genau so hoch wie das Textfeld und scrollt mit ihm, die Farbebene liegt deckungsgleich darunter
    function lage() {
      if (ta.offsetHeight) gut.style.height = ta.offsetHeight + 'px';
      gut.scrollTop = ta.scrollTop;
      hl.style.transform = 'translate(' + -ta.scrollLeft + 'px,' + -ta.scrollTop + 'px)';
      if (offen) platziere();
      if (marke < 0) { bar.hidden = true; return; }
      bar.hidden = false; bar.classList.toggle('err', fehler);
      bar.style.transform = 'translateY(' + (pad() + marke * zeilenHoehe() - ta.scrollTop) + 'px)';
      bar.style.height = zeilenHoehe() + 'px';
    }
    /* ---- Auswahlmenü an einer Lücke ---- */
    // unter der Lücke; reicht das Fenster nach unten nicht, klappt das Menü über die Zeile auf
    function platziere() {
      const x = padL() + offen.s * zeichen() - ta.scrollLeft, oben = pad() + offen.zeile * zeilenHoehe() - ta.scrollTop, y = oben + zeilenHoehe() + 2;
      menu.style.left = Math.max(0, Math.min(x, ta.clientWidth - menu.offsetWidth - 4)) + 'px';
      const feld = ta.getBoundingClientRect(), h = menu.offsetHeight;
      const unten = feld.top + y + h > g.innerHeight - 8 && feld.top + oben - h - 2 > 8;
      menu.style.top = (unten ? oben - h - 2 : y) + 'px';
    }
    function zeigeMenu() {
      menu.innerHTML = '<div class="sw-em-kopf">Lücke in Zeile ' + (offen.zeile + 1) + ': auswählen oder selbst tippen</div>'
        + offen.liste.map((v, k) => '<div class="sw-em-it' + (k === offen.sel ? ' on' : '') + '" role="option" data-k="' + k + '" aria-selected="' + (k === offen.sel) + '"><code>' + farbig(v.t) + '</code>' + (v.d ? '<span class="sw-em-d">' + esc(v.d) + '</span>' : '') + '</div>').join('');
      menu.hidden = false; platziere();
      const on = $('.sw-em-it.on', menu); if (on) on.scrollIntoView({ block: 'nearest' });
    }
    function schliesse() { offen = null; menu.hidden = true; }
    // Lücke an der Schreibmarke finden und das Menü dafür öffnen; markieren = die drei Punkte auswählen, damit Tippen sie ersetzt
    function oeffneAnMarke(markieren) {
      if (!o.vorschlaege) return false;
      const v = ta.value, pos = ta.selectionStart, zeile = v.slice(0, pos).split('\n').length - 1, start = v.lastIndexOf('\n', pos - 1) + 1, spalte = pos - start;
      const l = v.split('\n')[zeile], gap = luecken(l).find((x) => spalte >= x.s && spalte <= x.s + x.n);
      if (!gap) { schliesse(); return false; }
      const liste = o.vorschlaege(v.split('\n'), zeile).map((x) => (typeof x === 'string' ? { t: x } : x));
      if (!liste.length) { schliesse(); return false; }
      offen = { zeile, s: gap.s, n: gap.n, liste, sel: 0 };
      if (markieren) ta.setSelectionRange(start + gap.s, start + gap.s + gap.n);
      zeigeMenu();
      return true;
    }
    // Vorschlag genau an dieser Lücke einsetzen; eine Zeile, die nur aus ... besteht, nimmt auch mehrzeilige Vorschläge
    function setzeAn(zeile, s, n, snippet) {
      const lines = ta.value.split('\n'), l = lines[zeile], ind = l.match(/^\s*/)[0];
      let ende;
      if (l.trim() === l.substr(s, n) && snippet.includes('\n')) { const block = snippet.split('\n').map((x) => ind + x); lines.splice(zeile, 1, ...block); ende = { z: zeile + block.length - 1, s: block[block.length - 1].length }; }
      else { lines[zeile] = l.slice(0, s) + snippet + l.slice(s + n); ende = { z: zeile, s: s + snippet.length }; }
      ta.value = lines.join('\n'); nummern(); onInput();
      const pos = lines.slice(0, ende.z).join('\n').length + (ende.z ? 1 : 0) + ende.s;
      ta.focus(); ta.setSelectionRange(pos, pos);
    }
    function waehle(k) { const x = offen && offen.liste[k]; if (!x) return; const { zeile, s, n } = offen; schliesse(); setzeAn(zeile, s, n, x.t); }
    ta.addEventListener('input', () => { schliesse(); nummern(); onInput(); });
    ta.addEventListener('scroll', lage);
    ta.addEventListener('click', () => { oeffneAnMarke(true); });
    ta.addEventListener('keydown', (e) => {
      if (offen) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); offen.sel = (offen.sel + (e.key === 'ArrowDown' ? 1 : offen.liste.length - 1)) % offen.liste.length; zeigeMenu(); return; }
        if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); waehle(offen.sel); return; }
        if (e.key === 'Escape') { e.preventDefault(); schliesse(); return; }
      } else if (e.key === 'ArrowDown' && e.altKey) { if (oeffneAnMarke(true)) e.preventDefault(); }
    });
    ta.addEventListener('blur', () => { setTimeout(() => { if (document.activeElement !== ta) schliesse(); }, 120); });
    menu.addEventListener('pointerdown', (e) => { e.preventDefault(); const it = e.target.closest('.sw-em-it'); if (it) waehle(+it.dataset.k); });
    if (g.ResizeObserver) new ResizeObserver(lage).observe(ta); // auch beim Aufziehen des Felds von Hand
    ta.value = text; nummern();
    return {
      ta,
      wert: () => ta.value,
      setze(t) { ta.value = t; marke = -1; schliesse(); nummern(); },
      beiEingabe(fn) { onInput = fn; },
      // Zeile markieren und im Feld (nicht auf der Seite) sichtbar machen
      markiere(zeile, istFehler) {
        marke = zeile; fehler = !!istFehler;
        const n = gut.children.length;
        for (let k = 0; k < n; k++) gut.children[k].className = k === marke ? (fehler ? 'err' : 'cur') : '';
        lage();
        if (zeile < 0) return;
        const y = zeile * zeilenHoehe();
        if (y < ta.scrollTop || y + zeilenHoehe() > ta.scrollTop + ta.clientHeight - pad() * 2) { ta.scrollTop = Math.max(0, y - ta.clientHeight / 3); lage(); }
      },
      lage
    };
  }

  SW.stage = function (el, s) {
    const welt = SW.welten[s.welt], meta = weltMeta(s.welt), f = A.findLesson(s.thema), L = f && f.lesson, b = BEREICH[bereichVon(s.thema)];
    const andere = (M.themen[s.thema] || []).filter((w) => w !== s.welt);
    const faelle = s.faelle || [{ name: null }];
    const aufgaben = s.aufgaben || [];
    const phasen = [{ typ: 'beispiel', name: 'Beispiel' }].concat(aufgaben.map((a, k) => ({ typ: 'aufgabe', k, name: 'Aufgabe ' + (k + 1), titel: a.titel })), s.challenge ? [{ typ: 'challenge', name: 'Mini-Challenge' }] : []);
    const teile = SW.teile(s);
    let h = '<div class="sw-stage" style="--sw-ac:' + meta.farbe + ';--sw-b:' + b.farbe + '">'
      + '<div class="crumb"><a href="' + CTX.base + '">Start</a> › <a href="' + hubUrl() + '">Spielwiese</a> › <a href="' + hubUrl(meta.slug) + '">' + esc(meta.titel) + '</a></div>'
      + '<div class="sw-kopf"><h1>' + esc(s.titel) + '</h1><span class="sw-ok" hidden>Bestanden</span><span class="sw-stand"></span></div>'
      + '<p class="lead">' + A.inl(s.kurz) + '</p>'
      + '<div class="sw-meta"><span class="sw-bereich">' + esc(b.kurz) + '</span>'
      + (L ? '<a href="' + CTX.lessonUrl(L.id) + '">Lektion: ' + esc(L.title) + '</a>' : '')
      + (andere.length ? '<span class="muted">Auch in: ' + andere.map((w) => { const m = weltMeta(w), z = SW.szenen[w + '-' + s.thema]; return z ? '<a href="' + szenenUrl(z) + '">' + esc(m.titel) + '</a>' : '<span>' + esc(m.titel) + ' (in Arbeit)</span>'; }).join(', ') + '</span>' : '')
      + '</div>'
      + '<nav class="sw-phasen" aria-label="Ablauf der Szene">' + phasen.map((p, k) => '<button data-p="' + k + '"><span class="sw-pn">' + (k + 1) + '</span>' + esc(p.name) + (p.titel ? '<small>' + esc(p.titel) + '</small>' : '') + '<span class="sw-pok" aria-label="bestanden">✓</span></button>').join('') + '</nav>'
      + '<div class="sw-grid"><div class="sw-links"><div class="sw-sticky">'
      + '<section class="sw-z sw-z1" aria-label="Simulation"><div class="sw-buehne"></div><div class="sw-leiste"><div class="sw-sub" aria-live="polite"></div><div class="sw-hud"></div></div><div class="sw-versuch" hidden><span>Dein Versuch läuft auf der Bühne.</span><button data-a="vorfuehrung" class="link">Zurück zur Vorführung</button><button data-a="zuraufgabe" class="link sw-nur-eins">Zur Aufgabe ↓</button></div>'
      + '<div class="sw-ctl"><button data-a="reset" title="Zum Anfang">⏮<span class="sr"> Zum Anfang</span></button><button data-a="back" title="Schritt zurück">◀<span class="sr"> Schritt zurück</span></button><button data-a="play" class="primary">Abspielen</button><button data-a="next" title="Nächster Schritt">▶<span class="sr"> Nächster Schritt</span></button>'
      + '<label class="sw-tempo">Tempo <input type="range" min="0.15" max="3" step="0.05" value="0.5" aria-label="Tempo"><output>0,5×</output></label>'
      + (faelle.length > 1 ? '<label class="sw-fall">Fall <select>' + faelle.map((x, k) => '<option value="' + k + '">' + esc(x.name) + '</option>').join('') + '</select></label>' : '')
      + '<span class="sw-count"></span></div><div class="sw-ov" hidden></div></section>'
      + '<section class="sw-z sw-z2" aria-label="Metapher und Beruf"><div class="sw-spur"><h5>Im Bild</h5><div class="sw-bild"></div></div><div class="sw-spur sw-spur-b"><h5>Im Beruf und in der Prüfung</h5><div class="sw-beruf"></div></div>'
      + (s.falle ? '<div class="sw-falle"><b>Prüfungsfalle</b> ' + A.inl(s.falle) + '</div>' : '') + '</section>'
      + '</div></div><div class="sw-rechts">'
      + '<section class="sw-z sw-z3" aria-label="Pseudocode und echter Code"><div class="sw-pseudo"><div class="sw-zh">Pseudocode</div><div class="sw-pc"></div></div>'
      + '<div class="sw-side"><div class="sw-vars"></div><h5>Ausgabe</h5><pre class="sw-out"></pre></div>'
      + '<div class="sw-code"><div class="sw-tabs" role="tablist"><button role="tab" data-l="java" aria-selected="true" class="on">Java</button><button role="tab" data-l="python" aria-selected="false">Python</button><span class="sw-sync muted small">läuft im Takt mit dem Pseudocode</span></div><div class="sw-cc"></div></div>'
      + '<div class="sw-weiter"><button data-a="weiter" class="primary"></button></div></section>'
      + '<section class="sw-z sw-za" aria-label="Aufgabe" hidden></section>'
      + '<section class="sw-z sw-z4" aria-label="Mini-Challenge" hidden><h2>Mini-Challenge</h2><div class="sw-ch"></div></section>'
      + '</div></div></div>';
    el.innerHTML = h;

    const B = buehne($('.sw-buehne', el), welt);
    // Bühne und Doppelspur kleben, solange beide ins Fenster passen; sonst klebt nur die Bühne (die Vorschau der Challenge
    // muss sichtbar bleiben), und ist selbst die zu hoch, klebt nichts. Gemessen wird an den Zonen, .sw-sticky selbst
    // hat mit display: contents keine eigene Box.
    const st = $('.sw-sticky', el), z1 = $('.sw-z1', el), z2 = $('.sw-z2', el), z3 = $('.sw-z3', el), za = $('.sw-za', el), z4 = $('.sw-z4', el);
    const passt = () => {
      if (!st.isConnected) { stRo.disconnect(); g.removeEventListener('resize', passt); g.removeEventListener('resize', neuMessen); return; }
      const platz = g.innerHeight - 76, h1 = z1.offsetHeight, h2 = z2 ? z2.offsetHeight + 16 : 0;
      st.classList.toggle('sw-frei', h1 + h2 > platz);
      st.classList.toggle('sw-nur1', h1 + h2 > platz && h1 <= platz);
    };
    const stRo = new ResizeObserver(passt);
    stRo.observe(z1); if (z2) stRo.observe(z2); g.addEventListener('resize', passt);
    const cnt = $('.sw-count', el), playBtn = $('[data-a=play]', el);
    const hud = $('.sw-hud', el), sub = $('.sw-sub', el), ov = $('.sw-ov', el), bildEl = $('.sw-bild', el), berufEl = $('.sw-beruf', el), vb = $('.sw-versuch', el);
    const fallLbl = $('.sw-fall', el);
    // Code-Ansicht (Beispiel, Challenge) und Aufgaben-Panel haben je eigene Variablen- und Ausgabefelder; paint schreibt ins aktive
    const ansicht = { pc: $('.sw-pc', z3), cc: $('.sw-cc', z3), varsEl: $('.sw-vars', z3), outEl: $('.sw-out', z3), ed: null };
    let ziel = ansicht;
    let fall = 0, lang = 'java', R = null, i = -1, timer = null, tempo = 0.5, extra = {}, ovHtml = null, phase = 0;

    function notiz() {
      // die letzte Notiz bis zum aktuellen Schritt bleibt stehen, bis eine neue kommt (nur in der Vorführung, eigener Code hat andere Zeilen)
      if (R && !R.versuch) {
        if (i >= 0 && R.events[i] && R.events[i].end && s.notizen && s.notizen[R.pseudo.length]) return s.notizen[R.pseudo.length];
        for (let k = i; k >= 0; k--) { const n = s.notizen && s.notizen[R.events[k].line + 1]; if (n) return n; }
      }
      return { bild: s.metapher, beruf: s.beruf };
    }
    function subHtml(ev, z) {
      const vorschau = extra.wahl !== undefined || (extra.reihe && extra.reihe.length > 0);
      return ev ? '<span class="' + (ev.error ? 'bad' : '') + '">' + esc(ev.msg) + '</span>'
        : '<span>' + (R.versuch ? (R.leer ? 'Schreib deinen Pseudocode und starte ihn mit „Ausführen“.' : 'Dein Code startet.') : vorschau ? 'Vorschau deiner Auswahl' + (z && (z.warn || z.ok) ? ': ' + esc(z.warn || z.ok) : '.') : 'Bereit. „Abspielen“ oder ▶ geht Schritt für Schritt.') + '</span>';
    }
    function hudHtml(ev) {
      const hudFn = R.hud || s.hud, hv = hudFn ? hudFn.call(s, varsVon(ev), ev, extra) : [];
      return hv.map(([k, v, cls]) => '<span class="' + (cls || '') + '"><b>' + esc(k) + '</b> ' + esc(v) + '</span>').join('');
    }
    function bildVon(ev, k) {
      const vars = varsVon(ev), fn = R.bild || s.bild;
      return fn.call(s, vars, ev, k, R.events, Object.assign({ versuch: R.versuch, endlos: R.endlos, fall: R.fall || faelle[fall], aufgabe: R.aufgabe || null, quelle: R.pseudo, zeile: ev ? (R.pseudo[ev.line] || '').trim() : '' }, extra));
    }
    function paint(sofort) {
      const ev = i >= 0 ? R.events[i] : null, vars = varsVon(ev);
      const z = bildVon(ev, i);
      B.setze(z, sofort ? 0 : Math.min(900, 900 / tempo));
      B.beschrifte(meta.titel + ': ' + (ev ? ev.msg : s.titel));
      // UML-Kasten oder anderes HTML der Szene, steht als eigener Block unter dem Bild
      const o = z && z.overlay ? (z.overlay.uml ? '<div class="uml-wrap">' + UML.classDiagram(z.overlay.uml) + '</div>' : z.overlay.html || '') : '';
      if (o !== ovHtml) { ov.innerHTML = o; ov.hidden = !o; ovHtml = o; }
      hud.innerHTML = hudHtml(ev);
      sub.innerHTML = subHtml(ev, z);
      $$('tr.cur, tr.err', el).forEach((t) => t.classList.remove('cur', 'err'));
      if (ziel.ed) ziel.ed.markiere(ev && !ev.end ? ev.line : -1, ev && ev.error);
      if (ev && !ev.end && ziel.pc) {
        const row = $('tr[data-n="' + ev.line + '"]', ziel.pc);
        if (row) { row.classList.add(ev.error ? 'err' : 'cur'); zeigeZeile(ziel.pc, row); }
        if (!R.versuch && ziel.cc) {
          let first = null;
          $$('tr', ziel.cc).forEach((tr) => { const l = R[lang][+tr.dataset.n]; if (l && l.z.includes(ev.line + 1)) { tr.classList.add('cur'); first = first || tr; } });
          zeigeZeile(ziel.cc, first);
        }
      }
      ziel.varsEl.innerHTML = varsHtml(ev, i > 0 ? R.events[i - 1] : null);
      ziel.outEl.textContent = ev ? ev.out : '';
      cnt.textContent = i < 0 ? 'Start' : 'Schritt ' + (i + 1) + ' von ' + R.events.length;
      const n = notiz();
      bildEl.innerHTML = md(n.bild || s.metapher || '');
      berufEl.innerHTML = md(n.beruf || s.beruf || '');
    }
    // Gegen das Springen: Jede Zone, deren Inhalt sich beim Abspielen ändert, bekommt vorab die größte Höhe aller Schritte als Mindesthöhe
    function fixiere() {
      if (!R) return;
      const evs = R.events.length > 300 ? R.events.filter((e, k) => k % Math.ceil(R.events.length / 300) === 0 || k === R.events.length - 1) : R.events;
      const felder = [
        [$('.sw-leiste', el), (ev) => { sub.innerHTML = subHtml(ev, null); hud.innerHTML = hudHtml(ev); }],
        [ziel.varsEl, (ev, k) => { ziel.varsEl.innerHTML = varsHtml(ev, k > 0 ? evs[k - 1] : null); }],
        [ziel.outEl, (ev) => { ziel.outEl.textContent = ev ? ev.out : ''; }]
      ];
      for (const [box, fuelle] of felder) {
        if (!box || !box.offsetParent) continue;
        box.style.minHeight = '';
        let max = 0;
        fuelle(null, -1); max = box.offsetHeight;
        evs.forEach((ev, k) => { fuelle(ev, k); max = Math.max(max, box.offsetHeight); });
        box.style.minHeight = max + 'px';
      }
      // Doppelspur: alle Notizen der Szene
      if (z2) {
        z2.style.minHeight = '';
        const ns = [{ bild: s.metapher, beruf: s.beruf }].concat(R.versuch ? [] : Object.values(s.notizen || {}));
        let max = 0;
        ns.forEach((n) => { bildEl.innerHTML = md(n.bild || s.metapher || ''); berufEl.innerHTML = md(n.beruf || s.beruf || ''); max = Math.max(max, z2.offsetHeight); });
        z2.style.minHeight = max + 'px';
      }
      paint(true);
    }
    let messTimer = 0;
    const neuMessen = () => { clearTimeout(messTimer); messTimer = setTimeout(fixiere, 200); };
    g.addEventListener('resize', neuMessen);

    // Vorführung eines Falls laden: Ablauf, Pseudocode, Java und Python
    function vorfuehrung(k) {
      const q = SW.quellen(s, faelle[k]), r = SW.ablauf(q);
      R = { q, events: r.events, versuch: false, pseudo: q.pseudo.split('\n'), java: zeilen(q.java), python: zeilen(q.python) };
      if (r.error && !s.schritte) console.warn('Spielwiese: Szene ' + s.id + ' bricht ab', r.error);
      vb.hidden = true; el.classList.remove('sw-im-versuch');
      ansicht.pc.innerHTML = codeTabelle('pseudo', R.pseudo);
      ansicht.cc.innerHTML = codeTabelle(lang, R[lang]);
      i = -1; fixiere();
    }
    const stop = () => { if (timer) { clearInterval(timer); timer = null; playBtn.textContent = 'Abspielen'; } };
    const go = (d) => { i = Math.max(-1, Math.min(R.events.length - 1, i + d)); paint(); if (i >= R.events.length - 1) stop(); };
    const takt = () => 1150 / tempo;
    const abspielen = () => { stop(); if (i >= R.events.length - 1) i = -1; playBtn.textContent = 'Pause'; timer = setInterval(() => go(1), takt()); go(1); };
    el.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-a], button[data-p]'); if (!btn || !el.contains(btn)) return;
      if (btn.dataset.p !== undefined) { zeigePhase(+btn.dataset.p, true); return; }
      const a = btn.dataset.a;
      if (a === 'reset') { stop(); i = -1; paint(); }
      else if (a === 'back') { stop(); go(-1); }
      else if (a === 'next') { stop(); go(1); }
      else if (a === 'play') { if (timer) stop(); else abspielen(); }
      else if (a === 'vorfuehrung') { stop(); extra = {}; vorfuehrung(fall); }
      else if (a === 'zuraufgabe') (phasen[phase].typ === 'aufgabe' ? za : z4).scrollIntoView({ block: 'start', behavior: RUHIG.matches ? 'auto' : 'smooth' });
      else if (a === 'weiter') zeigePhase(phase + 1, true);
    });
    const tempoIn = $('.sw-tempo input', el);
    tempoIn.addEventListener('input', () => { tempo = +tempoIn.value; $('.sw-tempo output', el).textContent = String(tempo).replace('.', ',') + '×'; if (timer) { clearInterval(timer); timer = setInterval(() => go(1), takt()); } });
    const fallSel = $('.sw-fall select', el);
    if (fallSel) fallSel.addEventListener('change', () => { stop(); extra = {}; fall = +fallSel.value; vorfuehrung(fall); });
    $$('.sw-tabs button', z3).forEach((t) => t.addEventListener('click', () => {
      lang = t.dataset.l;
      $$('.sw-tabs button', z3).forEach((x) => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t ? 'true' : 'false'); });
      ansicht.cc.innerHTML = codeTabelle(lang, R.versuch ? zeilen(SW.quellen(s, faelle[fall])[lang]) : R[lang]);
      paint(true);
    }));

    // eigenen Code (Aufgabe) oder einen Versuch der Challenge auf die Bühne bringen
    function zeigeVersuch(src, r, opt) {
      stop();
      const o = opt || {};
      R = { q: null, events: versuchsEvents(r), versuch: true, endlos: endlos(r), pseudo: src.split('\n'), java: [], python: [], bild: o.bild || null, hud: o.hud || null, aufgabe: o.aufgabe || null, fall: o.fall || null, leer: !!o.leer };
      if (ziel.pc) ziel.pc.innerHTML = codeTabelle('pseudo', R.pseudo);
      if (o.leer) { R.events = []; vb.hidden = true; }
      else {
        vb.hidden = false; vb.classList.toggle('gut', o.ok === true); el.classList.add('sw-im-versuch');
        $('span', vb).textContent = o.text || (o.ok === true ? 'Bestanden. Die Bühne spielt deinen Code ab.' : o.ok === false ? 'Noch nicht bestanden, der Grund steht unter der Aufgabe. Die Bühne zeigt, was dein Code tut.' : 'Dein Code läuft auf der Bühne.');
      }
      $('[data-a=vorfuehrung]', vb).hidden = phasen[phase].typ === 'aufgabe';
      i = -1; fixiere();
      if (!o.leer) { if (api.einspaltig()) api.zurBuehne(); abspielen(); }
    }

    /* Fortschritt: jede Aufgabe und die Challenge einzeln, die Szene zählt erst, wenn alles bestanden ist */
    function stand() {
      const t = CTX.P.simTeil[s.id] || {}, fertig = SW.bestanden(s.id);
      $$('.sw-phasen button', el).forEach((btn, k) => {
        const p = phasen[k], key = p.typ === 'aufgabe' ? 'a' + p.k : p.typ === 'challenge' ? 'c' : null;
        btn.classList.toggle('on', k === phase); btn.setAttribute('aria-current', k === phase ? 'step' : 'false');
        btn.classList.toggle('ok', !!(key && (t[key] || fertig)));
      });
      $('.sw-ok', el).hidden = !fertig;
      const n = teile.filter((k) => t[k]).length;
      $('.sw-stand', el).textContent = fertig ? '' : n + ' von ' + teile.length + ' bestanden';
    }
    function markiere(key) {
      const P = CTX.P, t = P.simTeil[s.id] = P.simTeil[s.id] || {};
      const neu = !t[key];
      t[key] = true;
      if (teile.every((k) => t[k]) && !P.sim[s.id]) P.sim[s.id] = true;
      if (neu) { CTX.save(); CTX.changed(); }
      stand();
    }

    /* Phasen: Beispiel, Aufgaben, Challenge */
    const codeVon = {};
    function zeigePhase(p, scrollen) {
      if (p < 0 || p >= phasen.length) return;
      stop(); extra = {}; ovHtml = null;
      if (ziel.ed && phasen[phase].typ === 'aufgabe') codeVon[phasen[phase].k] = ziel.ed.wert();
      phase = p;
      const ph = phasen[p];
      z3.hidden = ph.typ === 'aufgabe'; za.hidden = ph.typ !== 'aufgabe'; z4.hidden = ph.typ !== 'challenge';
      if (fallLbl) fallLbl.hidden = ph.typ === 'aufgabe';
      $('.sw-weiter', z3).hidden = ph.typ !== 'beispiel';
      const nx = phasen[p + 1];
      $('[data-a=weiter]', z3).textContent = nx ? 'Weiter: ' + nx.name + (nx.titel ? ' · ' + nx.titel : '') + ' →' : '';
      stand();
      if (ph.typ === 'aufgabe') aufgabe(ph.k);
      else { ziel = ansicht; vorfuehrung(fall); }
      if (scrollen) $('.sw-phasen', el).scrollIntoView({ block: 'start', behavior: RUHIG.matches ? 'auto' : 'smooth' });
    }

    function aufgabe(k) {
      const a = aufgaben[k], fs = a.faelle || [{ name: null }], mitAuswahl = SW.vorschlagListen(a).alle.length > 0;
      const nx = phasen[phase + 1];
      za.innerHTML = '<h2>Aufgabe ' + (k + 1) + ': ' + esc(a.titel) + '</h2><div class="sw-atext">' + md(a.text) + '</div>'
        + (a.material ? '<div class="sw-material"><div class="sw-zh">' + esc(a.material.titel || 'Vorgegeben') + '</div><div class="sw-mc">' + codeTabelle(a.material.lang, zeilen(a.material.code)) + '</div></div>' : '')
        + '<div class="sw-arbeit"><div class="sw-edbox"><div class="sw-zh">Dein Pseudocode'
        + (mitAuswahl ? '<span class="sw-zh-hint">Klick auf <span class="sw-ed-lk">...</span> zeigt Vorschläge, nicht jeder ist richtig</span>' : '') + '</div><div class="sw-edhost"></div></div></div>'
        + '<div class="sw-abtn">' + (fs.length > 1 ? '<label class="sw-afall">Fall <select>' + fs.map((x, n) => '<option value="' + n + '">' + esc(x.name) + '</option>').join('') + '</select></label>' : '')
        + '<button data-t="run">▶ Ausführen</button><button data-t="pruefen" class="primary">Prüfen' + (fs.length > 1 ? ' (alle ' + fs.length + ' Fälle)' : '') + '</button>' + (a.tipp ? '<button data-t="tipp">Tipp</button>' : '') + '<button data-t="gerust">Gerüst zurück</button><button data-t="loesung" class="link">Lösung zeigen</button></div>'
        + '<div class="sw-afb" aria-live="polite"></div>'
        + '<div class="sw-side"><div class="sw-vars"></div><h5>Ausgabe</h5><pre class="sw-out"></pre></div>'
        + '<div class="sw-vergleich" hidden><div class="sw-zh">Vergleich: Musterlösung</div><div class="sw-tabs" role="tablist"><button data-vl="pseudo" class="on">Pseudocode</button>' + (a.java ? '<button data-vl="java">Java</button>' : '') + (a.python ? '<button data-vl="python">Python</button>' : '') + '</div><div class="sw-vc"></div></div>'
        + (nx ? '<div class="sw-weiter"><button data-t="weiter" class="primary">Weiter: ' + esc(nx.name) + (nx.titel ? ' · ' + esc(nx.titel) : '') + ' →</button></div>' : '');
      const ed = editor($('.sw-edhost', za), codeVon[k] !== undefined ? codeVon[k] : a.geruest, { vorschlaege: (zeilen, z) => SW.vorschlaegeFuer(a, zeilen, z) });
      ziel = { pc: null, cc: null, ed, varsEl: $('.sw-vars', za), outEl: $('.sw-out', za) };
      const afb = $('.sw-afb', za), vgl = $('.sw-vergleich', za), afSel = $('.sw-afall select', za);
      const t = CTX.P.simTeil[s.id] || {};
      const zeigeVergleich = (sprache) => {
        vgl.hidden = false;
        const l = sprache || 'pseudo';
        $$('[data-vl]', vgl).forEach((x) => x.classList.toggle('on', x.dataset.vl === l));
        $('.sw-vc', vgl).innerHTML = codeTabelle(l, l === 'pseudo' ? a.loesung.split('\n') : zeilen(a[l]));
      };
      if (t['a' + k] || SW.bestanden(s.id)) zeigeVergleich();
      ed.beiEingabe(() => { if (timer) stop(); ed.markiere(-1); });
      // leeres Bild: Startzustand des ersten Falls
      zeigeVersuch(ed.wert(), { events: [], error: null, output: '' }, { leer: true, bild: a.bild, hud: a.hud, aufgabe: a, fall: fs[0] });
      const melde = (cls, html) => { afb.className = 'sw-afb t-fb ' + cls; afb.innerHTML = html; };
      za.onclick = (e) => {
        const btn = e.target.closest('button'); if (!btn || !za.contains(btn)) return;
        if (btn.dataset.vl) { zeigeVergleich(btn.dataset.vl); return; }
        const act = btn.dataset.t;
        if (act === 'weiter') { zeigePhase(phase + 1, true); return; }
        if (act === 'tipp') { melde('', '<b>Tipp:</b> ' + A.inl(a.tipp)); return; }
        if (act === 'gerust') { ed.setze(a.geruest); melde('', 'Das Gerüst steht wieder da.'); return; }
        if (act === 'loesung') { ed.setze(a.loesung); melde('', '<b>Lösung eingesetzt.</b> Prüfe sie selbst, dann zählt sie.'); return; }
        const code = ed.wert();
        if (act === 'run') {
          const fl = fs[afSel ? +afSel.value : 0], lauf = SW.laufeAufgabe(a, code, fl);
          if (lauf.offen !== undefined) { melde('bad', 'Zeile ' + (lauf.offen + 1) + ' enthält noch <code>...</code>. Ersetze es durch Code (oder lösche die Zeile).'); ed.markiere(lauf.offen, true); return; }
          if (!lauf.r) { melde('bad', A.inl(lauf.grund)); return; }
          melde('', 'Dein Code läuft' + (fl.name ? ' mit Fall „' + esc(fl.name) + '“' : '') + '. „Prüfen“ bewertet ihn.');
          zeigeVersuch(lauf.src, lauf.r, { bild: a.bild, hud: a.hud, aufgabe: a, fall: fl, text: 'Dein Code läuft' + (fl.name ? ': ' + fl.name : '') + '.' });
        }
        if (act === 'pruefen') {
          const erg = SW.pruefeAufgabe(a, code);
          if (erg.offen !== undefined) { melde('bad', 'Zeile ' + (erg.offen + 1) + ' enthält noch <code>...</code>. Ersetze es durch Code (oder lösche die Zeile).'); ed.markiere(erg.offen, true); return; }
          const liste = erg.laeufe.length > 1 ? '<ul class="sw-faelle">' + erg.laeufe.map((l) => '<li class="' + (l.ok ? 'ok' : 'bad') + '">' + (l.ok ? '✓ ' : '✗ ') + esc(l.f.name || 'Lauf') + (l.ok ? '' : ': ' + A.inl(l.grund)) + '</li>').join('') + '</ul>' : '';
          if (erg.ok) { melde('good', '<b>Bestanden.</b> ' + A.inl(a.erklaerung || '') + liste); markiere('a' + k); zeigeVergleich(); }
          else { const l = erg.laeufe.find((x) => !x.ok); melde('bad', '<b>Noch nicht.</b> ' + (erg.laeufe.length > 1 ? '' : A.inl(l.grund)) + liste); }
          const zeig = erg.laeufe.find((x) => !x.ok && x.r) || erg.laeufe[0];
          if (zeig && zeig.r) zeigeVersuch(zeig.src, zeig.r, { ok: erg.ok, bild: a.bild, hud: a.hud, aufgabe: a, fall: zeig.f, text: erg.ok ? 'Bestanden. Die Bühne spielt deinen Code ab' + (zeig.f.name ? ' (' + zeig.f.name + ')' : '') + '.' : 'Noch nicht: Die Bühne zeigt' + (zeig.f.name ? ' den Fall „' + zeig.f.name + '“' : ' deinen Code') + '.' });
        }
      };
    }

    const api = {
      szene: s,
      versuch(src, r, ok) { zeigeVersuch(src, r, { ok }); },
      // Vorschau einer Auswahl (wahl, reihe): Banner an der Bühne, damit klar ist, dass sie nicht die Vorführung zeigt
      extra(x) {
        extra = x || {};
        const an = extra.wahl !== undefined || (extra.reihe && extra.reihe.length > 0);
        if (!R.versuch) { vb.hidden = !an; vb.classList.remove('gut'); if (an) $('span', vb).textContent = 'Vorschau: So sähe es mit deiner Auswahl aus.'; }
        if (!timer) paint();
      },
      einspaltig: () => g.getComputedStyle($('.sw-grid', el)).gridTemplateColumns.trim().split(/\s+/).length < 2,
      zurBuehne: () => z1.scrollIntoView({ block: 'start', behavior: RUHIG.matches ? 'auto' : 'smooth' }),
      bestanden() { markiere('c'); },
      phase: (p) => zeigePhase(p, false)
    };
    challenge($('.sw-ch', el), s, api);
    zeigePhase(0, false);
    return api;
  };

  /* ---------- Aufgaben: eigener Pseudocode, geprüft über Fälle ---------- */
  // vorschlaege: flache Liste (jede Lücke bekommt alle) oder je Lücke des Gerüsts eine eigene Liste, in der Reihenfolge der Lücken
  SW.vorschlagListen = (a) => {
    const norm = (v) => (typeof v === 'string' ? { t: v } : v), roh = a.vorschlaege || [];
    const je = roh.length && Array.isArray(roh[0]) ? roh.map((l) => l.map(norm)) : null;
    const alle = [];
    for (const v of je ? je.flat() : roh.map(norm)) if (!alle.some((x) => x.t === v.t)) alle.push(v);
    return { alle, je };
  };
  // Auswahl für die Lücke in Zeile z des aktuellen Codes: Zuordnung über die unveränderte Gerüstzeile (gleiche Zeilen der Reihe nach)
  SW.vorschlaegeFuer = (a, zeilen, z) => {
    const { alle, je } = SW.vorschlagListen(a);
    if (!je) return alle;
    const gz = a.geruest.split('\n'), lueckenZeilen = gz.map((l, k) => (OFFEN.test(ohneTexte(l)) ? k : -1)).filter((k) => k >= 0);
    for (const gleich of [(x, y) => x === y, (x, y) => x.trim() === y.trim()]) {
      const kandidaten = lueckenZeilen.filter((k) => gleich(gz[k], zeilen[z]));
      if (!kandidaten.length) continue;
      const davor = zeilen.slice(0, z).filter((l) => gleich(l, zeilen[z])).length;
      return je[lueckenZeilen.indexOf(kandidaten[Math.min(davor, kandidaten.length - 1)])] || alle;
    }
    return alle;
  };
  // Fall anwenden: Ersetzungen (andere Startwerte) brauchen ihre Ankerzeile im Code des Lernenden
  SW.laufeAufgabe = (a, code, fall) => {
    const lines = code.split('\n'), offen = lines.findIndex((l) => OFFEN.test(ohneTexte(l)));
    if (offen >= 0) return { offen };
    const f = fall || { name: null };
    let src = code;
    for (const [x, y] of f.ersetze || []) {
      if (!src.includes(x)) return { f, ok: false, grund: 'Die Zeile mit `' + x + '` fehlt. Lass sie stehen, die Prüfung setzt dort andere Werte ein.', src, r: null };
      src = src.split(x).join(y);
    }
    const r = Pseudo.run(src, { inputs: f.eingaben || [], festeEingaben: true });
    return { f, src, r };
  };
  // Bei mehrzeiliger Ausgabe nur die erste abweichende Zeile nennen, sonst wird die Meldung unlesbar
  function ausgabeDiff(soll, ist) {
    const s = soll.split('\n'), i = ist ? ist.split('\n') : [];
    if (s.length === 1 && i.length <= 1) return 'Erwartet wird die Ausgabe `' + soll + '`, dein Code gibt ' + (ist ? '`' + ist + '`' : 'nichts') + ' aus.';
    let k = 0; while (k < s.length && s[k] === i[k]) k++;
    const z = (t) => (t === undefined ? 'nichts mehr' : '`' + t + '`');
    return 'Ausgabezeile ' + (k + 1) + ': erwartet ' + z(s[k]) + ', dein Code gibt ' + z(i[k]) + ' aus.';
  }
  SW.pruefeAufgabe = (a, code) => {
    const fs = a.faelle || [{ name: null }];
    const laeufe = [];
    for (const f of fs) {
      const l = SW.laufeAufgabe(a, code, f);
      if (l.offen !== undefined) return { ok: false, offen: l.offen, laeufe: [] };
      if (!l.r) { laeufe.push(l); continue; }
      const r = l.r, last = r.events.length ? r.events[r.events.length - 1] : null;
      const res = { error: r.error, endlos: endlos(r), output: r.output, vars: varsVon(last), events: r.events, code };
      let z = true;
      for (const [re, txt] of a.muss || []) if (z === true && !re.test(code)) z = txt;
      for (const [re, txt] of a.nicht || []) if (z === true && re.test(code)) z = txt;
      if (z === true && res.endlos) z = 'Endlosschleife: Die Bedingung wird nie FALSCH.';
      else if (z === true && r.error && !a.fehlerErlaubt) z = 'Der Ablauf bricht ab: ' + r.error.msg;
      // erst die eigene Prüfung der Aufgabe (genauere Begründung), dann die Ausgabe
      if (z === true && a.ziel) z = a.ziel(res, f);
      if (z === true && f.aus !== undefined && r.output.trim() !== f.aus) z = ausgabeDiff(f.aus, r.output.trim());
      laeufe.push(Object.assign(l, { ok: z === true, grund: z === true ? '' : z }));
    }
    return { ok: laeufe.length > 0 && laeufe.every((l) => l.ok), laeufe };
  };

  /* ---------- Mini-Challenges ---------- */
  function challenge(box, s, api) {
    const c = s.challenge;
    if (!c) { box.innerHTML = '<p class="muted">Für diese Szene gibt es noch keine Challenge.</p>'; return; }
    let h = '<div class="sw-frage">' + md(c.frage) + '</div>';
    if (c.typ === 'luecke') {
      // Lücken: selbst tippen oder aus der Liste wählen
      h += '<pre class="sw-fill">' + c.vorlage.split(/(\{\{\w+\}\})/).map((t) => {
        const m = t.match(/^\{\{(\w+)\}\}$/);
        if (!m) return t.split('\n').map((l) => A.hl('pseudo', l)).join('\n'); // Lücken liegen auf Tokengrenzen
        const breit = Math.max(3, ...c.luecken[m[1]].map((o) => o.length)) + 2;
        return '<input class="sw-gap" data-g="' + m[1] + '" list="sw-dl-' + s.id + '-' + m[1] + '" size="' + breit + '" spellcheck="false" autocomplete="off" aria-label="Lücke ' + m[1] + '" placeholder="?">'
          + '<datalist id="sw-dl-' + s.id + '-' + m[1] + '">' + c.luecken[m[1]].map((o) => '<option value="' + esc(o) + '">').join('') + '</datalist>';
      }).join('') + '</pre><p class="small muted">In jede Lücke kannst du selbst schreiben oder einen Vorschlag aus der Liste wählen.</p>';
    }
    if (c.typ === 'wahl') h += '<div class="sw-opts" role="radiogroup">' + mischen(c.optionen.map((o, k) => k), c.frage).map((k) => '<button class="sw-opt" role="radio" aria-checked="false" data-k="' + k + '">' + A.inl(c.optionen[k].t) + '</button>').join('') + '</div>';
    if (c.typ === 'reihe') h += '<div class="sw-pool">' + mischen(c.teile.map((t, k) => k), c.frage).map((k) => '<button class="sw-chip" data-k="' + k + '">' + A.inl(c.teile[k].t) + '</button>').join('') + '</div><ol class="sw-reihe"></ol>';
    h += '<div class="sw-cbtn"><button class="primary" data-c="pruefen">' + (c.typ === 'luecke' ? 'Ausprobieren' : 'Prüfen') + '</button>' + (c.typ === 'reihe' ? '<button data-c="leeren">Neu anordnen</button>' : '') + (c.tipp ? '<button data-c="tipp">Tipp</button>' : '') + '<button data-c="loesung" class="link">Lösung zeigen</button></div><div class="sw-fb" aria-live="polite"></div>';
    box.innerHTML = h;
    const fb = $('.sw-fb', box);
    const melde = (ok, text) => { fb.className = 'sw-fb t-fb ' + (ok ? 'good' : 'bad'); fb.innerHTML = text; if (ok) api.bestanden(); };
    let wahl = null, reihe = [];

    if (c.typ === 'wahl') $$('.sw-opt', box).forEach((b) => b.addEventListener('click', () => {
      wahl = +b.dataset.k;
      $$('.sw-opt', box).forEach((x) => { x.classList.toggle('on', x === b); x.classList.toggle('richtig', false); x.classList.toggle('falsch', false); x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      api.extra({ wahl }); vorschauHinweis();
    }));
    const zeigeReihe = () => {
      $('.sw-reihe', box).innerHTML = reihe.map((k) => '<li>' + A.inl(c.teile[k].t) + '</li>').join('');
      $('.sw-reihe', box).classList.toggle('richtig', false); $('.sw-reihe', box).classList.toggle('falsch', false);
      $$('.sw-chip', box).forEach((b) => { b.disabled = reihe.includes(+b.dataset.k); });
      api.extra({ reihe: reihe.slice() });
    };
    // einspaltig liegt die Bühne weit oben: Hinweis mit Sprung, statt die Seite ungefragt zu verschieben
    function vorschauHinweis() {
      if (api.einspaltig()) { fb.className = 'sw-fb t-fb'; fb.innerHTML = 'Die Bühne zeigt jetzt, was deine Auswahl bedeuten würde. <button class="link" data-c="buehne">Zur Bühne ↑</button>'; }
      else { fb.className = 'sw-fb'; fb.innerHTML = ''; }
    }
    if (c.typ === 'reihe') $$('.sw-chip', box).forEach((b) => b.addEventListener('click', () => { reihe.push(+b.dataset.k); zeigeReihe(); vorschauHinweis(); }));

    box.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-c]'); if (!btn) return;
      const a = btn.dataset.c;
      if (a === 'buehne') api.zurBuehne();
      if (a === 'tipp') { fb.className = 'sw-fb t-fb'; fb.innerHTML = '<b>Tipp:</b> ' + A.inl(c.tipp); }
      if (a === 'leeren') { reihe = []; zeigeReihe(); fb.className = 'sw-fb'; fb.innerHTML = ''; }
      if (a === 'loesung') {
        if (c.typ === 'luecke') $$('.sw-gap', box).forEach((inp) => { inp.value = c.loesung[inp.dataset.g]; });
        if (c.typ === 'wahl') { const k = c.optionen.findIndex((o) => o.ok); $('.sw-opt[data-k="' + k + '"]', box).click(); }
        if (c.typ === 'reihe') { reihe = c.loesung.slice(); zeigeReihe(); }
        fb.className = 'sw-fb t-fb'; fb.innerHTML = '<b>Lösung eingesetzt.</b> Prüfe sie selbst, dann zählt sie. ' + A.inl(c.erklaerung || '');
      }
      if (a === 'pruefen') {
        if (c.typ === 'luecke') {
          const werte = {}; let leer = false;
          $$('.sw-gap', box).forEach((inp) => { werte[inp.dataset.g] = inp.value.trim(); if (!inp.value.trim()) leer = true; });
          if (leer) { melde(false, 'Fülle zuerst jede Lücke aus.'); return; }
          const ergebnis = SW.pruefeLuecke(c, werte);
          api.versuch(ergebnis.src, ergebnis.r, ergebnis.ok);
          melde(ergebnis.ok, (ergebnis.ok ? '<b>Bestanden.</b> ' + A.inl(c.erklaerung || '') : '<b>Noch nicht.</b> ' + A.inl(ergebnis.grund)) + ' <span class="muted">Die Bühne spielt deinen Versuch ab.</span>');
        }
        if (c.typ === 'wahl') {
          if (wahl === null) { melde(false, 'Wähle zuerst eine Antwort.'); return; }
          const o = c.optionen[wahl], gew = $('.sw-opt[data-k="' + wahl + '"]', box);
          gew.classList.toggle('richtig', !!o.ok); gew.classList.toggle('falsch', !o.ok);
          melde(!!o.ok, (o.ok ? '<b>Richtig.</b> ' : '<b>Nicht ganz.</b> ') + A.inl(o.warum || '') + (o.ok && c.erklaerung ? ' ' + A.inl(c.erklaerung) : ''));
        }
        if (c.typ === 'reihe') {
          const ok = reihe.length === c.loesung.length && reihe.every((k, n) => k === c.loesung[n]);
          const falsch = reihe.find((k) => !c.loesung.includes(k));
          $('.sw-reihe', box).classList.toggle('richtig', ok); $('.sw-reihe', box).classList.toggle('falsch', !ok);
          melde(ok, ok ? '<b>Richtig.</b> ' + A.inl(c.erklaerung || '') : '<b>Noch nicht.</b> ' + (falsch !== undefined ? A.inl(c.teile[falsch].warum || '„' + c.teile[falsch].t + '“ gehört nicht hinein.') : reihe.some((k, n) => k !== c.loesung[n]) ? 'Die Reihenfolge stimmt nicht.' : 'Es fehlt noch etwas.'));
        }
      }
    });
  }
  // Lückentext einsetzen und für jeden Prüffall ausführen; der erste Fall, der scheitert, läuft auf der Bühne
  SW.pruefeLuecke = (c, werte) => {
    const tpl = c.vorlage.replace(/\{\{(\w+)\}\}/g, (m, k) => werte[k]);
    const faelle = c.faelle || [{ name: null }];
    let erst = null;
    for (const f of faelle) {
      const src = ersetze(tpl, f.ersetze), r = Pseudo.run(src, { inputs: f.eingaben || [], festeEingaben: true });
      const ev = r.events, last = ev.length ? ev[ev.length - 1] : null;
      const res = { error: r.error, endlos: endlos(r), output: r.output, vars: varsVon(last) };
      const z = c.ziel(res, f);
      const lauf = { src, r, ok: z === true, grund: z === true ? '' : (f.name ? 'Fall „' + f.name + '“: ' : '') + z };
      if (!lauf.ok) return lauf;
      if (!erst) erst = lauf;
    }
    return erst;
  };

  /* ---------- Hub: Themen- und Szenenauswahl ---------- */
  let FILTER = { bereich: 'alle', anzahl: 'alle' };
  SW.hub = function (el, slug) {
    const fw = slug ? weltSlug(slug) : null, P = CTX.P;
    const alle = Object.keys(M.themen).flatMap((t) => A.spielSzenen(t));
    let h = '<div class="sw-hub"><div class="crumb"><a href="' + CTX.base + '">Start</a> › Spielwiese' + (fw ? ' › ' + esc(fw.titel) : '') + '</div>'
      + '<h1>Spielwiese</h1><p class="lead">Drei Welten, ein Stoff: Jedes Thema aus dem Fundament läuft hier als Szene. Du siehst das Bild, den Fachbegriff dazu, den Pseudocode und denselben Ablauf in Java und Python, Schritt für Schritt. Zum Schluss reparierst du etwas, und die Bühne zeigt, was dein Code anrichtet.</p>'
      + '<div class="sw-welten">' + M.welten.map((w) => {
        const ids = alle.filter((id) => id.startsWith(w.id + '-')), ok = ids.filter((id) => P.sim[id]).length, da = ids.filter((id) => SW.szenen[id]).length;
        return '<a class="sw-wcard' + (fw && fw.id === w.id ? ' on' : '') + '" href="' + hubUrl(fw && fw.id === w.id ? '' : w.slug) + '" style="--wc:' + w.farbe + '"><canvas class="sw-thumb" data-w="' + w.id + '" aria-hidden="true"></canvas>'
          + '<span class="card-tag">' + w.tag + '</span><b>' + esc(w.titel) + '</b><span class="sw-wdesc">' + esc(w.desc) + '</span>'
          + '<span class="bar"><i style="width:' + (ids.length ? Math.round(100 * ok / ids.length) : 0) + '%"></i></span><span class="small muted">' + ok + ' von ' + ids.length + ' Szenen bestanden' + (da < ids.length ? ' · ' + da + ' spielbar' : '') + '</span></a>';
      }).join('') + '</div>';
    h += '<div class="sw-filter" role="group" aria-label="Themen filtern"><span class="sw-fl">Bereich</span>'
      + [['alle', 'Alle']].concat(Object.entries(BEREICH).map(([k, v]) => [k, v.kurz])).map(([k, n]) => '<button data-fb="' + k + '" class="' + (FILTER.bereich === k ? 'on' : '') + '">' + esc(n) + '</button>').join('')
      + '<span class="sw-fl">Welten je Thema</span>' + [['alle', 'Alle'], ['1', 'in einer'], ['2', 'in zwei'], ['3', 'in allen drei']].map(([k, n]) => '<button data-fa="' + k + '" class="' + (FILTER.anzahl === k ? 'on' : '') + '">' + n + '</button>').join('')
      + (fw ? '<a class="sw-fx" href="' + hubUrl() + '">Nur ' + esc(fw.titel) + ' · alle Welten zeigen</a>' : '') + '</div>';
    h += Object.entries(BEREICH).map(([bk, bv]) => {
      const t = A.tracks.find((x) => x.id === bk), ls = A.lessons(t);
      const ids = ls.flatMap((l) => A.spielSzenen(l.id));
      return '<section class="sw-bereich-sec" data-b="' + bk + '" style="--sw-b:' + bv.farbe + '"><h2>' + esc(bv.name) + '<span class="small muted"> Lektionen ' + ls.filter((l) => P.done[l.id]).length + '/' + ls.length + ' · Szenen ' + ids.filter((id) => P.sim[id]).length + '/' + ids.length + '</span></h2><ol class="sw-themen">'
        + ls.map((l, n) => {
          const ws = M.themen[l.id] || [];
          return '<li class="sw-thema" data-w="' + ws.join(' ') + '" data-n="' + ws.length + '"><span class="sw-nr">' + (n + 1) + '</span><span class="sw-tt"><a href="' + CTX.lessonUrl(l.id) + '">' + esc(l.title) + '</a></span><span class="sw-starts">'
            + ws.map((w) => { const m = weltMeta(w), id = w + '-' + l.id, z = SW.szenen[id]; return z ? '<a class="sw-start' + (P.sim[id] ? ' ok' : '') + '" style="--wc:' + m.farbe + '" href="' + szenenUrl(z) + '">' + esc(m.titel) + (P.sim[id] ? ' <span aria-label="bestanden">✓</span>' : '') + '</a>' : '<span class="sw-start off" style="--wc:' + m.farbe + '" title="Diese Szene ist noch in Arbeit">' + esc(m.titel) + '</span>'; }).join('')
            + '</span></li>';
        }).join('') + '</ol></section>';
    }).join('') + '</div>';
    el.innerHTML = h;
    $$('.sw-thumb', el).forEach((cv) => { const w = SW.welten[cv.dataset.w]; if (w) vorschau(cv, w); });
    const filtern = () => {
      $$('[data-fb]', el).forEach((b) => b.classList.toggle('on', b.dataset.fb === FILTER.bereich));
      $$('[data-fa]', el).forEach((b) => b.classList.toggle('on', b.dataset.fa === FILTER.anzahl));
      $$('.sw-bereich-sec', el).forEach((sec) => {
        let n = 0;
        $$('.sw-thema', sec).forEach((li) => {
          const zeigen = (FILTER.anzahl === 'alle' || li.dataset.n === FILTER.anzahl) && (!fw || li.dataset.w.split(' ').includes(fw.id));
          li.hidden = !zeigen; if (zeigen) n++;
        });
        sec.hidden = (FILTER.bereich !== 'alle' && sec.dataset.b !== FILTER.bereich) || !n;
      });
    };
    $$('[data-fb]', el).forEach((b) => b.addEventListener('click', () => { FILTER.bereich = b.dataset.fb; filtern(); }));
    $$('[data-fa]', el).forEach((b) => b.addEventListener('click', () => { FILTER.anzahl = b.dataset.fa; filtern(); }));
    filtern();
  };

  // Einstieg aus app.js: args aus der Adresse (#/flug/pseudo-cond)
  SW.render = function (el, args) {
    const w = args[0] ? weltSlug(args[0]) : null, thema = args[1];
    if (w && thema) {
      const s = SW.szenen[w.id + '-' + thema];
      if (s) { SW.stage(el, s); return s; }
      el.innerHTML = '<div class="crumb"><a href="' + hubUrl() + '">Spielwiese</a></div><h1>Szene noch in Arbeit</h1><p>Diese Szene gibt es noch nicht. <a href="' + hubUrl(w.slug) + '">Zu den Szenen der Welt ' + esc(w.titel) + '</a></p>';
      return null;
    }
    SW.hub(el, w ? w.slug : null);
    return null;
  };

  g.Spielwiese = SW;
})(typeof window !== 'undefined' ? window : globalThis);
