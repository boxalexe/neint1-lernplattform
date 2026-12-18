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
  SW.init = (c) => { CTX = c; if (!CTX.P.sim) CTX.P.sim = {}; };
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
  SW.ablauf = (q) => (q.schritte ? { events: ausSchritten(q.schritte), error: null, output: '' } : Pseudo.run(q.pseudo, { inputs: q.eingaben }));
  const varsVon = (ev) => (ev ? Object.assign({}, ...ev.scopes.map((sc) => sc.vars)) : {});
  const fmtV = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? (v.ref ? '→ ' + v.ref : v.roh !== undefined ? v.roh : JSON.stringify(v)) : Pseudo.fmt(v));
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
      jetzt = k >= 1 ? nach : mische(von, nach, e);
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
      return '<div class="scope"><div class="scope-h">' + (sc.name ? 'In der Funktion <code>' + esc(sc.name) + '()</code>' : 'Variablen') + '</div>'
        + (names.length ? '<table class="vars">' + names.map((n) => { const ch = !(n in pv) || JSON.stringify(pv[n]) !== JSON.stringify(sc.vars[n]); return '<tr class="' + (ch ? 'chg' : '') + '"><td>' + esc(n) + '</td><td>' + esc(fmtV(sc.vars[n])) + '</td></tr>'; }).join('') + '</table>' : '<div class="muted small">noch keine</div>') + '</div>';
    }).join('');
  }

  SW.stage = function (el, s) {
    const welt = SW.welten[s.welt], meta = weltMeta(s.welt), f = A.findLesson(s.thema), L = f && f.lesson, b = BEREICH[bereichVon(s.thema)];
    const andere = (M.themen[s.thema] || []).filter((w) => w !== s.welt);
    const faelle = s.faelle || [{ name: null }];
    let h = '<div class="sw-stage" style="--sw-ac:' + meta.farbe + ';--sw-b:' + b.farbe + '">'
      + '<div class="crumb"><a href="' + CTX.base + '">Start</a> › <a href="' + hubUrl() + '">Spielwiese</a> › <a href="' + hubUrl(meta.slug) + '">' + esc(meta.titel) + '</a></div>'
      + '<div class="sw-kopf"><h1>' + esc(s.titel) + '</h1><span class="sw-ok"' + (SW.bestanden(s.id) ? '' : ' hidden') + '>Bestanden</span></div>'
      + '<p class="lead">' + A.inl(s.kurz) + '</p>'
      + '<div class="sw-meta"><span class="sw-bereich">' + esc(b.kurz) + '</span>'
      + (L ? '<a href="' + CTX.lessonUrl(L.id) + '">Lektion: ' + esc(L.title) + '</a>' : '')
      + (andere.length ? '<span class="muted">Auch in: ' + andere.map((w) => { const m = weltMeta(w), z = SW.szenen[w + '-' + s.thema]; return z ? '<a href="' + szenenUrl(z) + '">' + esc(m.titel) + '</a>' : '<span>' + esc(m.titel) + ' (in Arbeit)</span>'; }).join(', ') + '</span>' : '')
      + '</div>'
      + '<div class="sw-grid"><div class="sw-links"><div class="sw-sticky">'
      + '<section class="sw-z sw-z1" aria-label="Simulation"><div class="sw-buehne"></div><div class="sw-leiste"><div class="sw-sub" aria-live="polite"></div><div class="sw-hud"></div></div><div class="sw-versuch" hidden><span>Dein Versuch läuft auf der Bühne.</span><button data-a="vorfuehrung" class="link">Zurück zur Vorführung</button><button data-a="zuraufgabe" class="link sw-nur-eins">Zur Aufgabe ↓</button></div>'
      + '<div class="sw-ctl"><button data-a="reset" title="Zum Anfang">⏮<span class="sr"> Zum Anfang</span></button><button data-a="back" title="Schritt zurück">◀<span class="sr"> Schritt zurück</span></button><button data-a="play" class="primary">Abspielen</button><button data-a="next" title="Nächster Schritt">▶<span class="sr"> Nächster Schritt</span></button>'
      + '<label class="sw-tempo">Tempo <input type="range" min="0.5" max="3" step="0.25" value="1" aria-label="Tempo"><output>1×</output></label>'
      + (faelle.length > 1 ? '<label class="sw-fall">Fall <select>' + faelle.map((x, k) => '<option value="' + k + '">' + esc(x.name) + '</option>').join('') + '</select></label>' : '')
      + '<span class="sw-count"></span></div><div class="sw-ov" hidden></div></section>'
      + '<section class="sw-z sw-z2" aria-label="Metapher und Beruf"><div class="sw-spur"><h5>Im Bild</h5><div class="sw-bild"></div></div><div class="sw-spur sw-spur-b"><h5>Im Beruf und in der Prüfung</h5><div class="sw-beruf"></div></div>'
      + (s.falle ? '<div class="sw-falle"><b>Prüfungsfalle</b> ' + A.inl(s.falle) + '</div>' : '') + '</section>'
      + '</div></div><div class="sw-rechts">'
      + '<section class="sw-z sw-z3" aria-label="Pseudocode und echter Code"><div class="sw-pseudo"><div class="sw-zh">Pseudocode</div><div class="sw-pc"></div></div>'
      + '<div class="sw-side"><div class="sw-vars"></div><h5>Ausgabe</h5><pre class="sw-out"></pre></div>'
      + '<div class="sw-code"><div class="sw-tabs" role="tablist"><button role="tab" data-l="java" aria-selected="true" class="on">Java</button><button role="tab" data-l="python" aria-selected="false">Python</button><span class="sw-sync muted small">läuft im Takt mit dem Pseudocode</span></div><div class="sw-cc"></div></div></section>'
      + '<section class="sw-z sw-z4" aria-label="Mini-Challenge"><h2>Mini-Challenge</h2><div class="sw-ch"></div></section>'
      + '</div></div></div>';
    el.innerHTML = h;

    const B = buehne($('.sw-buehne', el), welt);
    // Bühne und Doppelspur kleben, solange beide ins Fenster passen; sonst klebt nur die Bühne (die Vorschau der Challenge
    // muss sichtbar bleiben), und ist selbst die zu hoch, klebt nichts. Gemessen wird an den Zonen, .sw-sticky selbst
    // hat mit display: contents keine eigene Box.
    const st = $('.sw-sticky', el), z1 = $('.sw-z1', el), z2 = $('.sw-z2', el);
    const passt = () => {
      if (!st.isConnected) { stRo.disconnect(); g.removeEventListener('resize', passt); return; }
      const platz = g.innerHeight - 76, h1 = z1.offsetHeight, h2 = z2 ? z2.offsetHeight + 16 : 0;
      st.classList.toggle('sw-frei', h1 + h2 > platz);
      st.classList.toggle('sw-nur1', h1 + h2 > platz && h1 <= platz);
    };
    const stRo = new ResizeObserver(passt);
    stRo.observe(z1); if (z2) stRo.observe(z2); g.addEventListener('resize', passt);
    const pc = $('.sw-pc', el), cc = $('.sw-cc', el), varsEl = $('.sw-vars', el), outEl = $('.sw-out', el), cnt = $('.sw-count', el), playBtn = $('[data-a=play]', el);
    const hud = $('.sw-hud', el), sub = $('.sw-sub', el), ov = $('.sw-ov', el), bildEl = $('.sw-bild', el), berufEl = $('.sw-beruf', el);
    let fall = 0, lang = 'java', R = null, i = -1, timer = null, tempo = 1, extra = {}, ovHtml = null;

    // Vorführung eines Falls laden: Ablauf, Pseudocode, Java und Python
    function vorfuehrung(k) {
      const q = SW.quellen(s, faelle[k]), r = SW.ablauf(q);
      R = { q, events: r.events, versuch: false, pseudo: q.pseudo.split('\n'), java: zeilen(q.java), python: zeilen(q.python) };
      if (r.error && !s.schritte) console.warn('Spielwiese: Szene ' + s.id + ' bricht ab', r.error);
      $('.sw-versuch', el).hidden = true; el.classList.remove('sw-im-versuch');
      zeichneCode(); i = -1; paint(true);
    }
    function zeichneCode() {
      pc.innerHTML = codeTabelle('pseudo', R.pseudo);
      cc.innerHTML = codeTabelle(lang, R[lang]);
    }
    function notiz() {
      // die letzte Notiz bis zum aktuellen Schritt bleibt stehen, bis eine neue kommt
      for (let k = i; k >= 0; k--) { const n = s.notizen && s.notizen[R.events[k].line + 1]; if (n) return n; }
      return { bild: s.metapher, beruf: s.beruf };
    }
    function paint(sofort) {
      const ev = i >= 0 ? R.events[i] : null, vars = varsVon(ev);
      const z = s.bild(vars, ev, i, R.events, Object.assign({ versuch: R.versuch, endlos: R.endlos, fall: faelle[fall], zeile: ev ? (R.pseudo[ev.line] || '').trim() : '' }, extra));
      B.setze(z, sofort ? 0 : Math.min(700, 900 / tempo));
      B.beschrifte(meta.titel + ': ' + (ev ? ev.msg : s.titel));
      // UML-Kasten oder anderes HTML der Szene, steht als eigener Block unter dem Bild
      const o = z && z.overlay ? (z.overlay.uml ? '<div class="uml-wrap">' + UML.classDiagram(z.overlay.uml) + '</div>' : z.overlay.html || '') : '';
      if (o !== ovHtml) { ov.innerHTML = o; ov.hidden = !o; ovHtml = o; }
      const vorschau = extra.wahl !== undefined || (extra.reihe && extra.reihe.length > 0);
      const hv = s.hud ? s.hud(vars, ev, extra) : [];
      hud.innerHTML = hv.map(([k, v, cls]) => '<span class="' + (cls || '') + '"><b>' + esc(k) + '</b> ' + esc(v) + '</span>').join('');
      sub.innerHTML = ev ? '<span class="' + (ev.error ? 'bad' : '') + '">' + esc(ev.msg) + '</span>' : '<span>' + (R.versuch ? 'Dein Versuch startet.' : vorschau ? 'Vorschau deiner Auswahl' + (z && (z.warn || z.ok) ? ': ' + esc(z.warn || z.ok) : '.') : 'Bereit. „Abspielen“ oder ▶ geht Schritt für Schritt.') + '</span>';
      $$('tr.cur, tr.err', el).forEach((t) => t.classList.remove('cur', 'err'));
      if (ev && !ev.end) {
        const row = $('tr[data-n="' + ev.line + '"]', pc);
        if (row) { row.classList.add(ev.error ? 'err' : 'cur'); zeigeZeile(pc, row); }
        if (!R.versuch) {
          let first = null;
          $$('tr', cc).forEach((tr) => { const l = R[lang][+tr.dataset.n]; if (l.z.includes(ev.line + 1)) { tr.classList.add('cur'); first = first || tr; } });
          zeigeZeile(cc, first);
        }
      }
      varsEl.innerHTML = varsHtml(ev, i > 0 ? R.events[i - 1] : null);
      outEl.textContent = ev ? ev.out : '';
      cnt.textContent = i < 0 ? 'Start' : 'Schritt ' + (i + 1) + ' von ' + R.events.length;
      const n = notiz();
      bildEl.innerHTML = md(n.bild || s.metapher || '');
      berufEl.innerHTML = md(n.beruf || s.beruf || '');
    }
    const stop = () => { if (timer) { clearInterval(timer); timer = null; playBtn.textContent = 'Abspielen'; } };
    const go = (d) => { i = Math.max(-1, Math.min(R.events.length - 1, i + d)); paint(); if (i >= R.events.length - 1) stop(); };
    // ein Versuch läuft mindestens doppelt so schnell, das Ergebnis steht ja schon fest
    const takt = () => 1150 / (R && R.versuch ? Math.max(tempo, 2) : tempo);
    const abspielen = () => { stop(); if (i >= R.events.length - 1) i = -1; playBtn.textContent = 'Pause'; timer = setInterval(() => go(1), takt()); go(1); };
    el.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-a]'); if (!btn || !el.contains(btn)) return;
      const a = btn.dataset.a;
      if (a === 'reset') { stop(); i = -1; paint(); }
      else if (a === 'back') { stop(); go(-1); }
      else if (a === 'next') { stop(); go(1); }
      else if (a === 'play') { if (timer) stop(); else abspielen(); }
      else if (a === 'vorfuehrung') { stop(); extra = {}; vorfuehrung(fall); }
      else if (a === 'zuraufgabe') $('.sw-z4', el).scrollIntoView({ block: 'start', behavior: RUHIG.matches ? 'auto' : 'smooth' });
    });
    const tempoIn = $('.sw-tempo input', el);
    tempoIn.addEventListener('input', () => { tempo = +tempoIn.value; $('.sw-tempo output', el).textContent = String(tempo).replace('.', ',') + '×'; if (timer) { clearInterval(timer); timer = setInterval(() => go(1), takt()); } });
    const fallSel = $('.sw-fall select', el);
    if (fallSel) fallSel.addEventListener('change', () => { stop(); extra = {}; fall = +fallSel.value; vorfuehrung(fall); });
    $$('.sw-tabs button', el).forEach((t) => t.addEventListener('click', () => {
      lang = t.dataset.l;
      $$('.sw-tabs button', el).forEach((x) => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t ? 'true' : 'false'); });
      cc.innerHTML = codeTabelle(lang, R.versuch ? zeilen(SW.quellen(s, faelle[fall])[lang]) : R[lang]);
      paint(true);
    }));

    // Versuch aus der Challenge auf die Bühne bringen
    const api = {
      szene: s,
      versuch(src, r, ok) {
        stop();
        let ev = r.events;
        const unendlich = endlos(r);
        if (unendlich) { ev = ev.slice(0, MAX_VERSUCH); const l = r.events[r.events.length - 1]; ev.push(Object.assign({}, l, { msg: 'Abbruch: ' + r.error.msg, error: true })); }
        R = { q: null, events: ev.length ? ev : [{ line: r.error ? r.error.line : 0, msg: 'Fehler: ' + (r.error ? r.error.msg : 'nichts auszuführen'), scopes: [{ name: null, vars: {} }], out: '', error: true }], versuch: true, endlos: unendlich, pseudo: src.split('\n'), java: R.java, python: R.python };
        pc.innerHTML = codeTabelle('pseudo', R.pseudo);
        const vb = $('.sw-versuch', el); vb.hidden = false; vb.classList.toggle('gut', ok === true); el.classList.add('sw-im-versuch');
        $('span', vb).textContent = ok === true ? 'Bestanden. Die Bühne spielt deinen Versuch ab.' : ok === false ? 'Noch nicht bestanden, der Grund steht unter der Aufgabe. Die Bühne zeigt, was dein Code tut.' : 'Dein Versuch läuft auf der Bühne.';
        if (api.einspaltig()) api.zurBuehne();
        i = -1; paint(true);
        abspielen();
      },
      // Vorschau einer Auswahl (wahl, reihe): Banner an der Bühne, damit klar ist, dass sie nicht die Vorführung zeigt
      extra(x) {
        extra = x || {};
        const vb = $('.sw-versuch', el), an = extra.wahl !== undefined || (extra.reihe && extra.reihe.length > 0);
        if (!R.versuch) { vb.hidden = !an; vb.classList.remove('gut'); if (an) $('span', vb).textContent = 'Vorschau: So sähe es mit deiner Auswahl aus.'; }
        if (!timer) paint();
      },
      einspaltig: () => g.getComputedStyle($('.sw-grid', el)).gridTemplateColumns.trim().split(/\s+/).length < 2,
      zurBuehne: () => $('.sw-z1', el).scrollIntoView({ block: 'start', behavior: RUHIG.matches ? 'auto' : 'smooth' }),
      bestanden() {
        if (!CTX.P.sim[s.id]) { CTX.P.sim[s.id] = true; CTX.save(); CTX.changed(); }
        $('.sw-ok', el).hidden = false;
      }
    };
    vorfuehrung(0);
    challenge($('.sw-ch', el), s, api);
    return api;
  };

  /* ---------- Mini-Challenges ---------- */
  function challenge(box, s, api) {
    const c = s.challenge;
    if (!c) { box.innerHTML = '<p class="muted">Für diese Szene gibt es noch keine Challenge.</p>'; return; }
    let h = '<div class="sw-frage">' + md(c.frage) + '</div>';
    if (c.typ === 'luecke') {
      h += '<pre class="sw-fill">' + c.vorlage.split(/(\{\{\w+\}\})/).map((t) => {
        const m = t.match(/^\{\{(\w+)\}\}$/);
        return m ? '<select data-g="' + m[1] + '" aria-label="Lücke ' + m[1] + '"><option value="">?</option>' + c.luecken[m[1]].map((o) => '<option>' + esc(o) + '</option>').join('') + '</select>' : esc(t);
      }).join('') + '</pre>';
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
      $$('.sw-opt', box).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      api.extra({ wahl }); vorschauHinweis();
    }));
    const zeigeReihe = () => {
      $('.sw-reihe', box).innerHTML = reihe.map((k) => '<li>' + A.inl(c.teile[k].t) + '</li>').join('');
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
        if (c.typ === 'luecke') $$('select', box).forEach((sel) => { sel.value = c.loesung[sel.dataset.g]; });
        if (c.typ === 'wahl') { const k = c.optionen.findIndex((o) => o.ok); $('.sw-opt[data-k="' + k + '"]', box).click(); }
        if (c.typ === 'reihe') { reihe = c.loesung.slice(); zeigeReihe(); }
        fb.className = 'sw-fb t-fb'; fb.innerHTML = '<b>Lösung eingesetzt.</b> Prüfe sie selbst, dann zählt sie. ' + A.inl(c.erklaerung || '');
      }
      if (a === 'pruefen') {
        if (c.typ === 'luecke') {
          const werte = {}; let leer = false;
          $$('select', box).forEach((sel) => { werte[sel.dataset.g] = sel.value; if (!sel.value) leer = true; });
          if (leer) { melde(false, 'Wähle zuerst für jede Lücke etwas aus.'); return; }
          const ergebnis = SW.pruefeLuecke(c, werte);
          api.versuch(ergebnis.src, ergebnis.r, ergebnis.ok);
          melde(ergebnis.ok, (ergebnis.ok ? '<b>Bestanden.</b> ' + A.inl(c.erklaerung || '') : '<b>Noch nicht.</b> ' + A.inl(ergebnis.grund)) + ' <span class="muted">Die Bühne spielt deinen Versuch ab.</span>');
        }
        if (c.typ === 'wahl') {
          if (wahl === null) { melde(false, 'Wähle zuerst eine Antwort.'); return; }
          const o = c.optionen[wahl];
          melde(!!o.ok, (o.ok ? '<b>Richtig.</b> ' : '<b>Nicht ganz.</b> ') + A.inl(o.warum || '') + (o.ok && c.erklaerung ? ' ' + A.inl(c.erklaerung) : ''));
        }
        if (c.typ === 'reihe') {
          const ok = reihe.length === c.loesung.length && reihe.every((k, n) => k === c.loesung[n]);
          const falsch = reihe.find((k) => !c.loesung.includes(k));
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
      const src = ersetze(tpl, f.ersetze), r = Pseudo.run(src, { inputs: f.eingaben || [] });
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
