/*
 * Pseudocode-Interpreter mit Ablaufprotokoll (für den "Verfolgen"-Player).
 * Deutsche Schreibweise, bewusst klein gehalten:
 *   x <- 5            Zuweisung (auch ←, := oder SETZE x AUF 5)
 *   AUSGABE a, b      Ausgabe (Komma = Leerzeichen dazwischen)
 *   EINGABE x         Wert einlesen
 *   WENN ... DANN / SONST WENN ... DANN / SONST / ENDE WENN
 *   SOLANGE ... / ENDE SOLANGE
 *   WIEDERHOLE ... BIS bedingung       (Abbruchbedingung: hört auf, sobald sie WAHR ist)
 *   WIEDERHOLE ... SOLANGE bedingung   (Laufbedingung: macht weiter, solange sie WAHR ist)
 *     Die SOLANGE-Zeile schließt das WIEDERHOLE ab, wenn sie nicht tiefer eingerückt ist als WIEDERHOLE.
 *     Tiefer eingerückt beginnt sie eine innere Schleife SOLANGE ... ENDE SOLANGE.
 *   FÜR i VON 1 BIS 10 [SCHRITT 2] ... ENDE FÜR    (auch: FÜR i VON 10 ABWÄRTS BIS 1)
 *   FÜR JEDES x IN liste ... ENDE FÜR
 *   FUNKTION name(a, b) ... GIB ZURÜCK wert ... ENDE FUNKTION
 * Listen: [1, 2, 3], liste[0] (Index beginnt bei 0), LÄNGE(liste), ANHÄNGEN(liste, wert),
 *         LETZTES_ENTFERNEN(liste) und ERSTES_ENTFERNEN(liste) (nehmen das Element heraus und geben es zurück)
 * Operatoren: + - * / DIV MOD  = != < > <= >=  UND ODER NICHT
 * Objekte (Schlüsselwörter nur in Großschreibung, damit Variablen wie „neu“ weiter gehen):
 *   KLASSE Villa [ERBT VON Haus]
 *     - adresse: String          Attribut, - privat, # geschützt, + öffentlich; optional <- Startwert
 *     STATISCH anzahl <- 0       Klassenattribut (auch {static}), von außen Villa.anzahl
 *     + STATISCH MAX: int {final} <- 3   Konstante: nie neu setzen; {final} ohne Startwert genau einmal im KONSTRUKTOR
 *     + beschreibung(): String   UML-Signatur ohne Rumpf: nur Deklaration
 *     KONSTRUKTOR(a, z) ... ENDE KONSTRUKTOR      ohne Konstruktor setzt NEU die Attribute der Reihe nach
 *     METHODE name(p) ... GIB ZURÜCK ... ENDE METHODE
 *   ENDE KLASSE
 *   v <- NEU Villa("Ocean Drive 1", 8)   v.zimmer   v.zimmer <- 9   v.beschreibung()   v <- NICHTS
 *   In Methoden: DIESES.x, Attribute auch ohne DIESES, OBERKLASSE(…) ruft den Konstruktor der Oberklasse.
 *   ABSTRAKTE KLASSE Unterkunft … + ABSTRAKTE METHODE preis(n): int … ENDE KLASSE   kein NEU, Unterklassen müssen ausfüllen
 *   SCHNITTSTELLE Pruefbar  + pruefen(): String  ENDE SCHNITTSTELLE   KLASSE Presse IMPLEMENTIERT Pruefbar[, Weitere]
 *   METHODE Klasse.name(p) außerhalb einer KLASSE hängt die Methode an die Klasse an.
 */
(function (g) {
  'use strict';
  const ID = '[A-Za-zÄÖÜäöüß_][A-Za-zÄÖÜäöüß_0-9]*';
  const MAXSTEPS = 3000;
  const MAXDEPTH = 100;

  class PErr extends Error { constructor(msg, line) { super(msg); this.line = line; } }
  class Ret { constructor(v) { this.v = v; } }
  // Objekt zur Laufzeit; im Protokoll steht stattdessen { obj: Klassenname, id, f: Attribute }
  class Obj { constructor(cls, id) { this.cls = cls; this.id = id; this.f = {}; } }

  /* ---------- Werte ---------- */
  function num(n) { return Number.isInteger(n) ? String(n) : String(parseFloat(n.toFixed(6))); }
  function fmt(v, raw) {
    if (typeof v === 'number') return num(v);
    if (typeof v === 'string') return raw ? v : '"' + v + '"';
    if (typeof v === 'boolean') return v ? 'WAHR' : 'FALSCH';
    if (Array.isArray(v)) return '[' + v.map((x) => fmt(x, false)).join(', ') + ']';
    if (v === null || v === undefined) return 'NICHTS';
    if (v instanceof Obj) return v.cls.name + '#' + v.id;
    if (typeof v === 'object' && 'obj' in v && 'id' in v) return v.obj + '#' + v.id;
    return String(v);
  }
  // Listen werden kopiert, Objekte nicht: Eine Variable hält nur einen Verweis auf das Objekt
  const copy = (v) => (Array.isArray(v) ? v.map(copy) : v);
  function snapV(v, d) {
    if (Array.isArray(v)) return v.map((x) => snapV(x, d));
    if (v instanceof Obj) {
      const o = { obj: v.cls.name, id: v.id };
      if (d < 3) { o.f = {}; for (const k in v.f) o.f[k] = snapV(v.f[k], d + 1); }
      return o;
    }
    return v;
  }
  function gleich(a, b) {
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => gleich(x, b[i]));
    if (Array.isArray(a) || Array.isArray(b)) return false;
    return a === b || (a == null && b == null);
  }

  /* ---------- Ausdrücke: Tokenizer ---------- */
  const KWS = ['UND', 'ODER', 'NICHT', 'DIV', 'MOD', 'WAHR', 'FALSCH'];
  // nur exakt in Großschreibung Schlüsselwort, sonst bleiben Variablen wie „neu“ oder „nichts“ gültig
  const KWS_GROSS = ['NEU', 'NICHTS', 'DIESES', 'OBERKLASSE'];
  function tokenize(s, line) {
    const out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '"' || c === '„') {
        const closers = c === '"' ? ['"'] : ['“', '"'];
        let j = i + 1;
        while (j < s.length && !closers.includes(s[j])) j++;
        if (j >= s.length) throw new PErr('Text nicht abgeschlossen (Anführungszeichen fehlt)', line);
        out.push({ t: 'str', v: s.slice(i + 1, j) });
        i = j + 1; continue;
      }
      let m;
      if ((m = /^\d+(\.\d+)?/.exec(s.slice(i)))) { out.push({ t: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue; }
      if ((m = new RegExp('^' + ID).exec(s.slice(i)))) {
        const up = m[0].toUpperCase();
        out.push(KWS.includes(up) ? { t: 'kw', v: up } : KWS_GROSS.includes(m[0]) ? { t: 'kw', v: m[0] } : { t: 'id', v: m[0] });
        i += m[0].length; continue;
      }
      const two = s.slice(i, i + 2);
      if (['<=', '>=', '!='].includes(two)) { out.push({ t: 'op', v: two }); i += 2; continue; }
      if ('+-*/()[],<>=≠≤≥.'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
      throw new PErr('Unbekanntes Zeichen „' + c + '“', line);
    }
    return out;
  }

  /* ---------- Ausdrücke: Parser ---------- */
  function parseExpr(text, line) {
    const tokens = tokenize(text, line);
    if (!tokens.length) throw new PErr('Hier fehlt ein Ausdruck (Wert oder Rechnung)', line);
    let p = 0;
    const peek = () => tokens[p];
    const isOp = (v) => peek() && peek().t === 'op' && peek().v === v;
    const isKw = (v) => peek() && peek().t === 'kw' && peek().v === v;
    const expect = (v) => { if (!isOp(v)) throw new PErr('„' + v + '“ erwartet', line); p++; };
    const normCmp = (o) => (o === '≠' ? '!=' : o === '≤' ? '<=' : o === '≥' ? '>=' : o);
    const CMP = ['=', '!=', '≠', '<', '>', '<=', '>=', '≤', '≥'];
    function or() { let l = and(); while (isKw('ODER')) { p++; l = { k: 'bin', op: 'ODER', l, r: and() }; } return l; }
    function and() { let l = not(); while (isKw('UND')) { p++; l = { k: 'bin', op: 'UND', l, r: not() }; } return l; }
    function not() { if (isKw('NICHT')) { p++; return { k: 'un', op: 'NICHT', e: not() }; } return cmp(); }
    function cmp() {
      let l = add();
      while (peek() && peek().t === 'op' && CMP.includes(peek().v)) { const o = tokens[p++].v; l = { k: 'bin', op: normCmp(o), l, r: add() }; }
      return l;
    }
    function add() { let l = mul(); while (isOp('+') || isOp('-')) { const o = tokens[p++].v; l = { k: 'bin', op: o, l, r: mul() }; } return l; }
    function mul() { let l = un(); while (isOp('*') || isOp('/') || isKw('DIV') || isKw('MOD')) { const o = tokens[p++].v; l = { k: 'bin', op: o, l, r: un() }; } return l; }
    function un() { if (isOp('-')) { p++; return { k: 'un', op: '-', e: un() }; } return post(); }
    const argListe = () => { const args = []; expect('('); if (!isOp(')')) { do { args.push(or()); if (isOp(',')) p++; else break; } while (true); } expect(')'); return args; };
    function post() {
      let e = prim();
      while (isOp('[') || isOp('.')) {
        if (isOp('[')) { p++; const i = or(); expect(']'); e = { k: 'idx', e, i }; continue; }
        p++;
        const t = tokens[p++];
        if (!t || t.t !== 'id') throw new PErr('Nach dem Punkt muss der Name eines Attributs oder einer Methode stehen', line);
        e = isOp('(') ? { k: 'mcall', e, name: t.v, args: argListe() } : { k: 'get', e, name: t.v };
      }
      return e;
    }
    function prim() {
      const t = tokens[p++];
      if (!t) throw new PErr('Ausdruck ist unvollständig', line);
      if (t.t === 'num') return { k: 'lit', v: t.v };
      if (t.t === 'str') return { k: 'lit', v: t.v };
      if (t.t === 'kw' && t.v === 'WAHR') return { k: 'lit', v: true };
      if (t.t === 'kw' && t.v === 'FALSCH') return { k: 'lit', v: false };
      if (t.t === 'kw' && t.v === 'NICHTS') return { k: 'lit', v: null };
      if (t.t === 'kw' && t.v === 'DIESES') return { k: 'this' };
      if (t.t === 'kw' && t.v === 'OBERKLASSE') return { k: 'super', args: argListe() };
      if (t.t === 'kw' && t.v === 'NEU') {
        const c = tokens[p++];
        if (!c || c.t !== 'id') throw new PErr('Nach NEU steht der Name einer Klasse, zum Beispiel NEU Villa("Ocean Drive 1", 8)', line);
        return { k: 'new', cls: c.v, args: isOp('(') ? argListe() : [] };
      }
      if (t.t === 'id') {
        if (isOp('(')) {
          p++; const args = [];
          if (!isOp(')')) { do { args.push(or()); if (isOp(',')) p++; else break; } while (true); }
          expect(')');
          return { k: 'call', name: t.v, args };
        }
        return { k: 'var', name: t.v };
      }
      if (t.t === 'op' && t.v === '(') { const e = or(); expect(')'); return e; }
      if (t.t === 'op' && t.v === '[') {
        const items = [];
        if (!isOp(']')) { do { items.push(or()); if (isOp(',')) p++; else break; } while (true); }
        expect(']');
        return { k: 'list', items };
      }
      throw new PErr('Unerwartet: „' + (t.v) + '“', line);
    }
    const e = or();
    if (p < tokens.length) throw new PErr('Unerwartet: „' + tokens[p].v + '“ (fehlt ein Komma oder Operator?)', line);
    return e;
  }

  /* ---------- Programm: Parser ---------- */
  function splitArgs(s, line) {
    const parts = []; let depth = 0, cur = '', q = false;
    for (const c of s) {
      if (c === '"') q = !q;
      if (!q) { if (c === '(' || c === '[') depth++; if (c === ')' || c === ']') depth--; if (c === ',' && depth === 0) { parts.push(cur); cur = ''; continue; } }
      cur += c;
    }
    if (cur.trim() || parts.length) parts.push(cur);
    return parts.map((x) => parseExpr(x, line));
  }

  const R = {
    // Schreibweisen wie in der Layer 8 Academy und vielen Prüfungen gelten gleichwertig: START, SCHREIBE, LIES, SETZE x = 5,
    // SOLANGE ... WIEDERHOLE, FÜR ... WIEDERHOLE, METHODE und RÜCKGABE; ein einzelnes ENDE schließt den Algorithmus ab
    algo: /^(?:ALGORITHMUS|START)\b|^ENDE$/i,
    out: /^(?:AUSGABE|SCHREIBE)\b:?\s*(.*)$/i,
    inp: new RegExp('^(?:EINGABE|LIES)\\b:?\\s*(' + ID + ')\\s*$', 'i'),
    endIf: /^ENDE\s*WENN$/i,
    endWhile: /^ENDE\s*SOLANGE$/i,
    endFor: /^ENDE\s*F(Ü|UE)R$/i,
    endFn: /^ENDE\s*(?:FUNKTION|METHODE)$/i,
    elseIf: /^SONST\s+WENN\s+(.*?)(?:\s+DANN)?$/i,
    else: /^SONST$/i,
    if: /^WENN\s+(.*?)(?:\s+DANN)?$/i,
    while: /^SOLANGE\s+(.*?)(?:\s+(?:MACHE|WIEDERHOLE))?$/i,
    repeat: /^WIEDERHOLE$/i,
    until: /^BIS\s+(.*)$/i,
    each: new RegExp('^F(?:Ü|UE)R\\s+JEDES\\s+(' + ID + ')\\s+IN\\s+(.*?)(?:\\s+WIEDERHOLE)?$', 'i'),
    for: new RegExp('^F(?:Ü|UE)R\\s+(' + ID + ')\\s+VON\\s+(.*?)\\s+BIS\\s+(.*?)(?:\\s+SCHRITT\\s+(.*?))?(?:\\s+WIEDERHOLE)?$', 'i'),
    fn: new RegExp('^(?:FUNKTION|METHODE)\\s+(' + ID + ')\\s*\\((.*)\\)\\s*$', 'i'),
    ret: /^(?:GIB\s+ZUR(?:Ü|UE)CK|R(?:Ü|UE)CKGABE)\b\s*(.*)$/i,
    setze: /^SETZE\s+(.+?)(?:\s+AUF\s+|\s*:=\s*|\s*=\s*)(.*)$/i,
    assign: new RegExp('^(' + ID + '(?:\\s*\\.\\s*' + ID + ')*(?:\\s*\\[.*\\])?)\\s*(?:<-|←|:=)\\s*(.*)$'),
    // Objekte
    klasse: new RegExp('^(ABSTRAKTE?\\s+)?KLASSE\\s+(' + ID + ')(?:\\s+(?:ERBT\\s+VON|ERWEITERT)\\s+(' + ID + '))?(?:\\s+IMPLEMENTIERT\\s+(' + ID + '(?:\\s*,\\s*' + ID + ')*))?\\s*$', 'i'),
    endKlasse: /^ENDE\s*KLASSE$/i,
    schnitt: new RegExp('^SCHNITTSTELLE\\s+(' + ID + ')\\s*$', 'i'),
    endSchnitt: /^ENDE\s*SCHNITTSTELLE$/i,
    absMeth: new RegExp('^(?:[-+#~]\\s*)?ABSTRAKTE?\\s+METHODE\\s+(' + ID + ')\\s*\\((.*)\\)\\s*(?::.*)?$', 'i'),
    sigName: new RegExp('^[-+#~]?\\s*(' + ID + ')\\s*\\((.*)\\)\\s*(?::.*)?$'),
    ctor: new RegExp('^KONSTRUKTOR(?:\\s+' + ID + ')?\\s*\\((.*)\\)\\s*$', 'i'),
    endCtor: /^ENDE\s*KONSTRUKTOR$/i,
    meth: new RegExp('^(?:[-+#~]\\s*)?(STATISCH\\s+)?(?:METHODE|FUNKTION)\\s+(' + ID + ')\\s*\\((.*)\\)\\s*(?::.*)?$', 'i'),
    methAussen: new RegExp('^(?:METHODE|FUNKTION)\\s+(' + ID + ')\\.(' + ID + ')\\s*\\((.*)\\)\\s*(?::.*)?$', 'i'),
    sig: new RegExp('^[-+#~]?\\s*(?:\\{static\\}\\s*)?' + ID + '\\s*\\(.*\\)\\s*(?::.*)?$'),
    attr: new RegExp('^([-+#~])?\\s*(STATISCH\\s+|\\{static\\}\\s*)?(' + ID + ')\\s*(?::\\s*([^<←:=]+?))?\\s*(?:(?:<-|←|:=)\\s*(.*))?$', 'i')
  };
  // Parameter dürfen Typen tragen (preis: Zahl); gezählt wird nur der Name
  const params = (s) => (s.trim() ? s.split(',').map((x) => x.split(':')[0].trim()) : []);

  function parse(src) {
    const raw = src.replace(/\r/g, '').split('\n');
    const lines = [];
    // # ist Kommentar, in einer KLASSE aber auch „geschützt“ (# name: String, # info()): solche Zeilen bleiben stehen
    const geschuetzt = new RegExp('^#\\s*(?:STATISCH\\s+|\\{static\\}\\s*)?' + ID + '\\s*(?:\\(.*\\))?\\s*(?::\\s*[^<←:=]+?)?\\s*(?:(?:<-|←|:=).*)?$', 'i');
    let inKlasse = false;
    raw.forEach((l, i) => {
      const roh = l.trim();
      if (R.klasse.test(roh) || R.schnitt.test(roh)) inKlasse = true;
      else if (R.endKlasse.test(roh) || R.endSchnitt.test(roh)) inKlasse = false;
      const t = inKlasse && geschuetzt.test(roh.replace(/\s*\/\/.*$/, '')) ? roh.replace(/\s*\/\/.*$/, '') : l.replace(/\s*(\/\/|#).*$/, (m, c, off) => (insideString(l, off) ? m : '')).trim();
      // Einrückung merken (Tab = 4 Leerzeichen): Sie unterscheidet das SOLANGE am Ende eines WIEDERHOLE von einer inneren Schleife
      if (t) lines.push({ n: i, t, ind: l.match(/^[ \t]*/)[0].replace(/\t/g, '    ').length });
    });
    let pos = 0;
    const funcs = {}, classes = {}, aussen = [];

    function parseTarget(s, line) {
      let e;
      try { e = parseExpr(s, line); } catch (x) { e = null; }
      if (!e || !['var', 'idx', 'get'].includes(e.k)) throw new PErr('Links von der Zuweisung muss ein Variablenname stehen (oder liste[i], objekt.attribut)', line);
      return e;
    }
    // KLASSE … ENDE KLASSE: Attribute, Signaturen, KONSTRUKTOR, METHODEN
    function klasse() {
      const { n, t } = lines[pos], m = R.klasse.exec(t);
      if (classes[m[2]]) throw new PErr('Die Klasse „' + m[2] + '“ gibt es schon', n);
      const cls = { name: m[2], parent: m[3] || null, line: n, attrs: [], methods: {}, ctor: null, st: {}, abstrakt: !!m[1], abstrakte: {},
        schnittstellen: m[4] ? m[4].split(',').map((x) => x.trim()) : [] };
      pos++;
      while (pos < lines.length && !R.endKlasse.test(lines[pos].t)) {
        const z = lines[pos]; let mm;
        if ((mm = R.absMeth.exec(z.t))) {
          if (!cls.abstrakt) throw new PErr('Eine ABSTRAKTE METHODE hat keinen Rumpf. Sie darf nur in einer ABSTRAKTEN KLASSE stehen, ' + cls.name + ' ist aber eine normale Klasse', z.n);
          pos++; cls.abstrakte[mm[1].toLowerCase()] = { name: mm[1], params: params(mm[2]), line: z.n, cls }; continue;
        }
        if ((mm = R.ctor.exec(z.t))) {
          pos++; const body = block([R.endCtor]);
          if (pos >= lines.length) throw new PErr('KONSTRUKTOR wird nicht mit ENDE KONSTRUKTOR abgeschlossen', z.n);
          pos++; cls.ctor = { name: cls.name, params: params(mm[1]), body, line: z.n, cls, ctor: true }; continue;
        }
        if ((mm = R.meth.exec(z.t))) {
          pos++; const body = block([R.endFn]);
          if (pos >= lines.length) throw new PErr('METHODE wird nicht mit ENDE METHODE abgeschlossen', z.n);
          pos++; cls.methods[mm[2].toLowerCase()] = { name: mm[2], params: params(mm[3]), body, line: z.n, cls, statisch: !!mm[1] }; continue;
        }
        if (R.sig.test(z.t)) { pos++; continue; }
        if ((mm = R.attr.exec(z.t))) {
          pos++; cls.attrs.push({ name: mm[3], vis: mm[1] || '', statisch: !!mm[2], final: /\{final\}/i.test(mm[4] || ''), init: mm[5] !== undefined && mm[5].trim() ? parseExpr(mm[5], z.n) : null, line: z.n }); continue;
        }
        throw new PErr('In einer KLASSE stehen nur Attribute, KONSTRUKTOR und METHODEN, nicht „' + z.t + '“', z.n);
      }
      if (pos >= lines.length) throw new PErr('KLASSE wird nicht mit ENDE KLASSE abgeschlossen', n);
      pos++;
      classes[cls.name] = cls;
      return { k: 'nop', line: n };
    }
    // SCHNITTSTELLE … ENDE SCHNITTSTELLE: nur Methodenköpfe, der Vertrag ohne Bauplan
    function schnittstelle() {
      const { n, t } = lines[pos], m = R.schnitt.exec(t);
      if (classes[m[1]]) throw new PErr('Die Klasse „' + m[1] + '“ gibt es schon', n);
      const cls = { name: m[1], parent: null, line: n, attrs: [], methods: {}, ctor: null, st: {}, abstrakt: true, schnittstelle: true, abstrakte: {}, schnittstellen: [] };
      pos++;
      while (pos < lines.length && !R.endSchnitt.test(lines[pos].t)) {
        const z = lines[pos], mm = R.absMeth.exec(z.t) || R.sigName.exec(z.t);
        if (!mm) throw new PErr('In einer SCHNITTSTELLE stehen nur Methodenköpfe wie „+ pruefen(): String“, nicht „' + z.t + '“', z.n);
        pos++; cls.abstrakte[mm[1].toLowerCase()] = { name: mm[1], params: params(mm[2]), line: z.n, cls };
      }
      if (pos >= lines.length) throw new PErr('SCHNITTSTELLE wird nicht mit ENDE SCHNITTSTELLE abgeschlossen', n);
      pos++;
      classes[cls.name] = cls;
      return { k: 'nop', line: n };
    }

    function block(stops) {
      const body = [];
      while (pos < lines.length) {
        const { n, t } = lines[pos];
        if (stops.some((r) => (typeof r === 'function' ? r(lines[pos]) : r.test(t)))) return body;
        body.push(stmt());
      }
      if (stops.length) {
        const last = lines[lines.length - 1];
        throw new PErr('Der Block wird nicht abgeschlossen (es fehlt das passende Ende, zum Beispiel ENDE WENN, ENDE SOLANGE oder bei WIEDERHOLE das BIS bzw. SOLANGE)', last ? last.n : 0);
      }
      return body;
    }

    function stmt() {
      const { n, t } = lines[pos];
      let m;
      if (R.algo.test(t)) { pos++; return { k: 'nop', line: n }; }
      if (R.klasse.test(t)) return klasse();
      if (R.schnitt.test(t)) return schnittstelle();
      if ((m = R.methAussen.exec(t))) {
        pos++;
        const body = block([R.endFn]);
        if (pos >= lines.length) throw new PErr('METHODE wird nicht mit ENDE METHODE abgeschlossen', n);
        pos++;
        aussen.push({ klasse: m[1], name: m[2], params: params(m[3]), body, line: n });
        return { k: 'nop', line: n };
      }
      if ((m = R.out.exec(t))) { pos++; return { k: 'out', es: splitArgs(m[1], n), line: n }; }
      if ((m = R.inp.exec(t))) { pos++; return { k: 'in', name: m[1], line: n }; }
      if ((m = R.if.exec(t))) {
        pos++;
        const branches = [{ cond: parseExpr(m[1], n), text: m[1].trim(), line: n, body: block([R.elseIf, R.else, R.endIf]) }];
        let els = null;
        while (pos < lines.length) {
          const cur = lines[pos];
          if ((m = R.elseIf.exec(cur.t))) { pos++; branches.push({ cond: parseExpr(m[1], cur.n), text: m[1].trim(), line: cur.n, body: block([R.elseIf, R.else, R.endIf]) }); continue; }
          if (R.else.test(cur.t)) { pos++; els = { line: cur.n, body: block([R.endIf]) }; continue; }
          if (R.endIf.test(cur.t)) { pos++; return { k: 'if', branches, els, line: n }; }
          break;
        }
        throw new PErr('WENN wird nicht mit ENDE WENN abgeschlossen', n);
      }
      if ((m = R.while.exec(t))) {
        pos++;
        const cond = parseExpr(m[1], n), text = m[1].trim();
        const body = block([R.endWhile]);
        if (pos >= lines.length) throw new PErr('SOLANGE wird nicht mit ENDE SOLANGE abgeschlossen', n);
        pos++;
        return { k: 'while', cond, text, body, line: n };
      }
      if (R.repeat.test(t)) {
        const ind = lines[pos].ind;
        pos++;
        // Fußzeile: BIS (Abbruchbedingung) oder SOLANGE (Laufbedingung) auf der Ebene von WIEDERHOLE
        // „SOLANGE x WIEDERHOLE“ oder „SOLANGE x MACHE“ ist immer ein Schleifenkopf, nie eine Fußzeile
        const foot = (l) => R.while.test(l.t) && !/\s(?:MACHE|WIEDERHOLE)$/i.test(l.t) && l.ind <= ind;
        const body = block([R.until, foot]);
        if (pos >= lines.length) throw new PErr('WIEDERHOLE braucht am Ende eine Zeile BIS bedingung oder SOLANGE bedingung', n);
        const u = lines[pos], bis = R.until.exec(u.t), um = bis || R.while.exec(u.t); pos++;
        return { k: 'repeat', mode: bis ? 'bis' : 'solange', body, cond: parseExpr(um[1], u.n), text: um[1].trim(), line: n, untilLine: u.n };
      }
      if ((m = R.each.exec(t))) {
        pos++;
        const list = parseExpr(m[2], n);
        const body = block([R.endFor]);
        if (pos >= lines.length) throw new PErr('FÜR JEDES wird nicht mit ENDE FÜR abgeschlossen', n);
        pos++;
        return { k: 'each', v: m[1], list, body, line: n };
      }
      // FÜR i VON 5 ABWÄRTS BIS 1 (alternative Schreibweise): wie SCHRITT -1
      const down = /\s+ABW(?:Ä|AE)RTS\s+BIS\s+/i.test(t);
      if ((m = R.for.exec(down ? t.replace(/\s+ABW(?:Ä|AE)RTS\s+BIS\s+/i, ' BIS ') : t))) {
        pos++;
        const from = parseExpr(m[2], n), to = parseExpr(m[3], n), step = m[4] ? parseExpr(m[4], n) : down ? parseExpr('-1', n) : null;
        const body = block([R.endFor]);
        if (pos >= lines.length) throw new PErr('FÜR wird nicht mit ENDE FÜR abgeschlossen', n);
        pos++;
        return { k: 'for', v: m[1], from, to, step, body, line: n };
      }
      if ((m = R.fn.exec(t))) {
        pos++;
        const ps = params(m[2]);
        const body = block([R.endFn]);
        if (pos >= lines.length) throw new PErr('FUNKTION wird nicht mit ENDE FUNKTION abgeschlossen', n);
        pos++;
        funcs[m[1].toLowerCase()] = { name: m[1], params: ps, body, line: n };
        return { k: 'nop', line: n };
      }
      if ((m = R.ret.exec(t))) { pos++; return { k: 'ret', e: m[1].trim() ? parseExpr(m[1], n) : null, line: n }; }
      if ((m = R.setze.exec(t))) { pos++; return { k: 'set', target: parseTarget(m[1], n), e: parseExpr(m[2], n), line: n }; }
      if ((m = R.assign.exec(t))) { pos++; return { k: 'set', target: parseTarget(m[1], n), e: parseExpr(m[2], n), line: n }; }
      if (R.endIf.test(t) || R.endWhile.test(t) || R.endFor.test(t) || R.endFn.test(t) || R.else.test(t) || R.elseIf.test(t) || R.until.test(t) || R.endKlasse.test(t) || R.endCtor.test(t)) {
        throw new PErr('„' + t + '“ passt hier zu keinem Anfang (ein Block wurde nicht geöffnet oder schon geschlossen)', n);
      }
      pos++;
      const e = parseExpr(t, n);
      if (!['call', 'mcall', 'super', 'new'].includes(e.k)) throw new PErr('Diese Zeile ist keine Anweisung. Gemeint ist zum Beispiel eine Zuweisung wie x <- 5, eine AUSGABE oder ein Funktionsaufruf', n);
      return { k: 'call', e, line: n };
    }

    const body = block([]);
    // METHODE Klasse.name außerhalb: an die Klasse hängen (fehlt sie, entsteht sie leer)
    for (const a of aussen) {
      const cls = classes[a.klasse] || (classes[a.klasse] = { name: a.klasse, parent: null, line: a.line, attrs: [], methods: {}, ctor: null, st: {} });
      cls.methods[a.name.toLowerCase()] = { name: a.name, params: a.params, body: a.body, line: a.line, cls };
    }
    return { body, funcs, classes };
  }

  function insideString(l, off) {
    let q = false;
    for (let i = 0; i < off; i++) { if (l[i] === '"') q = !q; }
    return q;
  }

  /* ---------- Ausführung mit Protokoll ---------- */
  function run(src, opts) {
    opts = opts || {};
    const inputs = (opts.inputs || []).slice();
    const events = [];
    let out = '', steps = 0;
    let prog;
    try { prog = parse(src); } catch (e) {
      if (e instanceof PErr) return { events: [], error: { msg: e.message, line: e.line }, output: '' };
      throw e;
    }
    const frames = [{ name: null, vars: {}, self: null, cls: null }];
    const classes = prog.classes || {}, klassenListe = Object.values(classes);
    const hatStatik = klassenListe.some((c) => c.attrs.some((a) => a.statisch));
    let objN = 0;
    const snap = () => frames.map((f) => {
      const o = { name: f.name, vars: Object.fromEntries(Object.entries(f.vars).map(([k, v]) => [k, snapV(v, 0)])) };
      if (f.self) o.self = snapV(f.self, 0);
      return o;
    });
    const snapStatik = () => Object.fromEntries(klassenListe.filter((c) => Object.keys(c.st).length).map((c) => [c.name, Object.fromEntries(Object.entries(c.st).map(([k, v]) => [k, snapV(v, 0)]))]));
    const emit = (line, msg, extra) => {
      if (++steps > MAXSTEPS) throw new PErr('Abbruch nach ' + MAXSTEPS + ' Schritten. Vermutlich ist das eine Endlosschleife, weil die Bedingung nie FALSCH wird', line);
      events.push(Object.assign({ line, msg, scopes: snap(), out }, hatStatik ? { statik: snapStatik() } : {}, extra || {}));
    };
    const fr = () => frames[frames.length - 1];
    const top = () => fr().vars;

    /* Klassen und Objekte */
    const findCls = (n) => classes[n] || klassenListe.find((c) => c.name.toLowerCase() === String(n).toLowerCase()) || null;
    function kette(cls) { const out = []; let c = cls; while (c && out.length < 50 && !out.includes(c)) { out.push(c); c = c.parent ? findCls(c.parent) : null; } return out; }
    const statikVon = (cls, name) => (cls ? kette(cls).find((c) => name in c.st) || null : null);
    const findMethode = (cls, name) => { for (const c of kette(cls)) { const m = c.methods[name.toLowerCase()]; if (m) return m; } return null; };
    const istVariable = (name) => name in top() || !!(fr().self && name in fr().self.f) || name in frames[0].vars;
    // Als Wert (Villa.anzahl, Fehlermeldungen) zählt nur der exakt geschriebene Klassenname: zimmer ist nicht Zimmer, wie in Java
    const exakteKlasse = (n) => (Object.prototype.hasOwnProperty.call(classes, n) ? classes[n] : null);
    const istKlasse = (e) => e.k === 'var' && !istVariable(e.name) && !!exakteKlasse(e.name);
    const ref = (o) => (o ? { obj: o.cls.name, id: o.id } : null);
    const bez = (e) => (e.k === 'var' ? e.name : e.k === 'this' ? 'DIESES' : e.k === 'get' ? bez(e.e) + '.' + e.name : e.k === 'idx' ? bez(e.e) + '[…]' : e.k === 'mcall' ? bez(e.e) + '.' + e.name + '()' : 'der Ausdruck');
    const nullFehler = (wo, was, line) => new PErr(wo + ' zeigt auf NICHTS, also gibt es kein Objekt für „' + was + '“ (in Java eine NullPointerException)', line);
    // Kapselung: - nur in der eigenen Klasse, # auch in Unterklassen
    function darf(cls, name, line) {
      let info = null;
      for (const c of kette(cls)) { const a = c.attrs.find((x) => x.name === name); if (a) { info = { a, c }; break; } }
      if (!info || (info.a.vis !== '-' && info.a.vis !== '#')) return;
      const ctx = fr().cls;
      if (info.a.vis === '-' && ctx === info.c) return;
      if (info.a.vis === '#' && ctx && kette(ctx).includes(info.c)) return;
      throw new PErr('„' + name + '“ ist in ' + info.c.name + (info.a.vis === '-' ? ' privat (-)' : ' geschützt (#)') + '. Von außen kommt man nur über eine Methode der Klasse heran (Kapselung; Java meldet das schon beim Übersetzen)', line);
    }
    function lookup(name, line) {
      const f = fr();
      if (name in f.vars) return f.vars[name];
      if (f.self && name in f.self.f) return f.self.f[name];
      const st = statikVon(f.cls, name);
      if (st) return st.st[name];
      if (name in frames[0].vars) return frames[0].vars[name];
      if (exakteKlasse(name)) throw new PErr('„' + name + '“ ist eine Klasse, kein Wert. Ein Objekt entsteht mit NEU ' + name + '(…)', line);
      throw new PErr('Die Variable „' + name + '“ hat noch keinen Wert. Sie muss vorher mit ← gesetzt werden', line);
    }
    // in Methoden gilt wie in Java: lokale Variable, sonst Attribut, sonst Klassenattribut, sonst neue lokale Variable
    // Konstante ({final}): nie neu setzen; ohne Startwert genau einmal im eigenen KONSTRUKTOR (wie Java)
    function finalCheck(cls, name, o, line) {
      let info = null;
      for (const c of kette(cls)) { const a = c.attrs.find((x) => x.name === name); if (a) { info = { a, c }; break; } }
      if (!info || !info.a.final) return;
      const f = fr();
      if (!info.a.statisch && !info.a.init && o && f.ctor && f.self === o && f.cls === info.c && o.f[name] === null) return;
      throw new PErr('„' + name + '“ ist in ' + info.c.name + ' eine Konstante ({final}). Ihr Wert steht fest und darf nicht mehr geändert werden (Java meldet das schon beim Übersetzen)', line);
    }
    function setzeVar(name, v, line) {
      const f = fr();
      if (name in f.vars) { f.vars[name] = v; return name; }
      if (f.self && name in f.self.f) { finalCheck(f.self.cls, name, f.self, line); f.self.f[name] = v; return 'DIESES.' + name; }
      const st = statikVon(f.cls, name);
      if (st) { finalCheck(st, name, null, line); st.st[name] = v; return st.name + '.' + name; }
      f.vars[name] = v; return name;
    }
    function neu(cn, args, line) {
      const cls = findCls(cn);
      if (!cls) throw new PErr('Die Klasse „' + cn + '“ gibt es nicht. Sie muss vorher mit KLASSE ' + cn + ' … ENDE KLASSE beschrieben werden', line);
      if (cls.schnittstelle) throw new PErr(cls.name + ' ist eine SCHNITTSTELLE, nur ein Vertrag ohne Bauplan. NEU geht nur mit einer Klasse, die sie IMPLEMENTIERT', line);
      if (cls.abstrakt) throw new PErr('Von der ABSTRAKTEN KLASSE ' + cls.name + ' kann man kein Objekt bauen, ihr fehlt noch etwas. NEU geht nur mit einer Unterklasse, die alles ausfüllt', line);
      const o = new Obj(cls, ++objN);
      for (const c of kette(cls).reverse()) for (const a of c.attrs) if (!a.statisch) o.f[a.name] = a.init ? ev(a.init, a.line) : null;
      konstruiere(cls, o, args, line);
      return o;
    }
    function konstruiere(cls, o, args, line) {
      if (cls.ctor) { rufe(o, cls.ctor, args, line, true); return; }
      if (!args.length) return;
      const felder = kette(cls).reverse().flatMap((c) => c.attrs.filter((a) => !a.statisch).map((a) => a.name));
      if (args.length !== felder.length) throw new PErr(cls.name + ' hat keinen KONSTRUKTOR. Dann setzt NEU die Attribute der Reihe nach (' + felder.join(', ') + ') und braucht ' + felder.length + ' Wert(e), hier sind es ' + args.length, line);
      felder.forEach((n, i) => { o.f[n] = copy(args[i]); });
    }
    function rufe(o, m, args, line, istCtor) {
      if (args.length !== m.params.length) throw new PErr('„' + m.name + '“ erwartet ' + m.params.length + ' Wert(e), bekommt aber ' + args.length, line);
      if (frames.length > MAXDEPTH) throw new PErr('Zu viele verschachtelte Aufrufe (eine Methode ruft sich ohne Ende selbst auf?)', line);
      const vars = {};
      m.params.forEach((p, i) => { vars[p] = copy(args[i]); });
      const von = fr().self, liste = args.map((a) => fmt(a)).join(', '), mname = istCtor ? m.cls.name : m.name;
      frames.push({ name: (istCtor ? 'KONSTRUKTOR ' + m.cls.name : fmt(o) + '.' + m.name) + '(' + liste + ')', vars, self: o, cls: m.cls, ctor: !!istCtor });
      emit(m.line, (istCtor ? 'Der Konstruktor von ' + m.cls.name + ' läuft für das neue Objekt ' + fmt(o) : 'Aufruf: ' + m.name + '(' + liste + ') am Objekt ' + fmt(o)) + '. Die Parameter bekommen ihre Werte',
        { call: true, ruf: { von: ref(von), an: ref(o), methode: mname, args: args.map((a) => snapV(a, 1)), ctor: !!istCtor, zeile: line } });
      let v = null;
      try { exec(m.body); } catch (r) { if (r instanceof Ret) v = r.v; else throw r; }
      frames.pop();
      emit(line, istCtor ? (o.cls === m.cls ? 'Das Objekt ' + fmt(o) + ' ist fertig gebaut' : 'Der ' + m.cls.name + '-Teil von ' + fmt(o) + ' ist fertig, weiter im Konstruktor von ' + o.cls.name) : 'Zurück aus ' + m.name + '()' + (v === null ? '' : ', Ergebnis: ' + fmt(v)),
        { rueck: { von: ref(o), an: ref(von), methode: mname, wert: snapV(v, 1), ctor: !!istCtor } });
      return v;
    }
    function needNum(v, op, line) { if (typeof v !== 'number') throw new PErr('„' + op + '“ rechnet nur mit Zahlen, hier steht aber ' + fmt(v), line); return v; }
    function needBool(v, line) { if (typeof v !== 'boolean') throw new PErr('Hier muss eine Bedingung stehen (WAHR oder FALSCH), nicht ' + fmt(v), line); return v; }

    const B = {
      'länge': (a) => (Array.isArray(a[0]) || typeof a[0] === 'string' ? a[0].length : bad('LÄNGE braucht eine Liste oder einen Text')),
      'laenge': (a) => B['länge'](a),
      'betrag': (a) => Math.abs(a[0]),
      'wurzel': (a) => Math.sqrt(a[0]),
      'abrunden': (a) => Math.floor(a[0]),
      'aufrunden': (a) => Math.ceil(a[0]),
      'runden': (a) => Math.round(a[0]),
      'max': (a) => Math.max(...a),
      'min': (a) => Math.min(...a),
      'text': (a) => fmt(a[0], true),
      'zahl': (a) => { const n = parseFloat(a[0]); return Number.isNaN(n) ? bad('ZAHL: „' + a[0] + '“ ist keine Zahl') : n; },
      'anhängen': (a) => { if (!Array.isArray(a[0])) bad('ANHÄNGEN braucht eine Liste'); a[0].push(a[1]); return a[0]; },
      'anhaengen': (a) => B['anhängen'](a),
      // Stapel und Warteschlange (AP2-Kurs): oben bzw. vorne herausnehmen, der Wert kommt zurück
      'letztes_entfernen': (a) => { if (!Array.isArray(a[0])) bad('LETZTES_ENTFERNEN braucht eine Liste'); if (!a[0].length) bad('Die Liste ist leer, es gibt nichts zu entfernen'); return a[0].pop(); },
      'erstes_entfernen': (a) => { if (!Array.isArray(a[0])) bad('ERSTES_ENTFERNEN braucht eine Liste'); if (!a[0].length) bad('Die Liste ist leer, es gibt nichts zu entfernen'); return a[0].shift(); }
    };
    let curLine = 0;
    function bad(m) { throw new PErr(m, curLine); }

    function ev(e, line) {
      curLine = line;
      switch (e.k) {
        case 'lit': return e.v;
        case 'var': return lookup(e.name, line);
        case 'this': if (!fr().self) throw new PErr('DIESES gibt es nur in einem KONSTRUKTOR oder einer METHODE', line); return fr().self;
        case 'new': return neu(e.cls, e.args.map((x) => ev(x, line)), line);
        case 'super': {
          const f = fr(), p = f.cls && f.cls.parent ? findCls(f.cls.parent) : null;
          if (!f.self || !p) throw new PErr('OBERKLASSE(…) steht nur im KONSTRUKTOR einer Klasse mit ERBT VON', line);
          konstruiere(p, f.self, e.args.map((x) => ev(x, line)), line);
          return null;
        }
        case 'get': {
          if (istKlasse(e.e)) {
            const cls = findCls(e.e.name), st = statikVon(cls, e.name);
            if (!st) throw new PErr('Die Klasse ' + cls.name + ' hat kein statisches Attribut „' + e.name + '“', line);
            darf(cls, e.name, line);
            return st.st[e.name];
          }
          const o = ev(e.e, line);
          if (o === null || o === undefined) throw nullFehler(bez(e.e), e.name, line);
          if (!(o instanceof Obj)) throw new PErr('„.' + e.name + '“ geht nur bei Objekten, ' + bez(e.e) + ' ist aber ' + fmt(o), line);
          if (!(e.name in o.f)) {
            const st = statikVon(o.cls, e.name);
            if (st) return st.st[e.name];
            throw new PErr('Ein Objekt der Klasse ' + o.cls.name + ' hat kein Attribut „' + e.name + '“', line);
          }
          darf(o.cls, e.name, line);
          return o.f[e.name];
        }
        case 'mcall': {
          if (istKlasse(e.e)) { const kc = findCls(e.e.name); throw new PErr('Methoden ruft man an einem Objekt auf, nicht an der Klasse ' + e.e.name + (kc && kc.schnittstelle ? ' (' + e.e.name + ' ist eine Schnittstelle: Objekte gibt es nur von Klassen, die sie implementieren)' : kc && kc.abstrakt ? ' (' + e.e.name + ' ist abstrakt: Objekte gibt es nur von ihren Unterklassen)' : ' (erst NEU ' + e.e.name + '(…))'), line); }
          const o = ev(e.e, line), args = e.args.map((x) => ev(x, line));
          if (o === null || o === undefined) throw nullFehler(bez(e.e), e.name + '()', line);
          if (!(o instanceof Obj)) throw new PErr('„.' + e.name + '()“ geht nur bei Objekten, ' + bez(e.e) + ' ist aber ' + fmt(o), line);
          const m = findMethode(o.cls, e.name);
          if (!m) throw new PErr('Die Klasse ' + o.cls.name + ' hat keine Methode „' + e.name + '“', line);
          return rufe(o, m, args, line, false);
        }
        case 'list': return e.items.map((x) => ev(x, line));
        case 'idx': {
          const l = ev(e.e, line), i = ev(e.i, line);
          if (!Array.isArray(l) && typeof l !== 'string') throw new PErr('Mit [ ] greift man nur auf Listen oder Texte zu', line);
          if (typeof i !== 'number' || !Number.isInteger(i)) throw new PErr('Der Index muss eine ganze Zahl sein', line);
          if (i < 0 || i >= l.length) throw new PErr('Index ' + i + ' gibt es nicht: gültig sind 0 bis ' + (l.length - 1) + ' (die Zählung beginnt bei 0)', line);
          return l[i];
        }
        case 'un': {
          const v = ev(e.e, line);
          return e.op === '-' ? -needNum(v, '-', line) : !needBool(v, line);
        }
        case 'bin': {
          if (e.op === 'UND') { const l = needBool(ev(e.l, line), line); return l ? needBool(ev(e.r, line), line) : false; }
          if (e.op === 'ODER') { const l = needBool(ev(e.l, line), line); return l ? true : needBool(ev(e.r, line), line); }
          const l = ev(e.l, line), r = ev(e.r, line);
          switch (e.op) {
            case '+': return typeof l === 'string' || typeof r === 'string' ? fmt(l, true) + fmt(r, true) : needNum(l, '+', line) + needNum(r, '+', line);
            case '-': return needNum(l, '-', line) - needNum(r, '-', line);
            case '*': return needNum(l, '*', line) * needNum(r, '*', line);
            case '/': if (needNum(r, '/', line) === 0) throw new PErr('Durch 0 kann man nicht teilen', line); return needNum(l, '/', line) / r;
            case 'DIV': if (needNum(r, 'DIV', line) === 0) throw new PErr('Durch 0 kann man nicht teilen', line); return Math.trunc(needNum(l, 'DIV', line) / r);
            case 'MOD': if (needNum(r, 'MOD', line) === 0) throw new PErr('Durch 0 kann man nicht teilen', line); return needNum(l, 'MOD', line) % r;
            case '=': return gleich(l, r);
            case '!=': return !gleich(l, r);
            case '<': case '>': case '<=': case '>=': {
              if (typeof l !== typeof r || (typeof l !== 'number' && typeof l !== 'string')) throw new PErr('Vergleichen kann man nur Zahl mit Zahl oder Text mit Text', line);
              return e.op === '<' ? l < r : e.op === '>' ? l > r : e.op === '<=' ? l <= r : l >= r;
            }
          }
          throw new PErr('Unbekannter Operator', line);
        }
        case 'call': {
          const args = e.args.map((x) => ev(x, line));
          // in einer Methode zuerst die eigenen Methoden (ohne DIESES davor), wie in Java
          const self = fr().self, eigene = self ? findMethode(self.cls, e.name) : null;
          if (eigene) return rufe(self, eigene, args, line, false);
          const fn = prog.funcs[e.name.toLowerCase()];
          if (fn) return callUser(fn, args, line);
          const b = B[e.name.toLowerCase()];
          if (b) { curLine = line; return b(args); }
          // typische OOP-Verwechslungen mit eigener Meldung: Klasse ohne NEU, Methode ohne Objekt
          const k = exakteKlasse(e.name);
          if (k) throw new PErr('„' + k.name + '“ ist eine Klasse, keine Funktion. Ein Objekt entsteht mit NEU ' + k.name + '(…)', line);
          const mk = klassenListe.find((c) => c.methods[e.name.toLowerCase()]);
          if (mk) throw new PErr('„' + e.name + '“ ist eine Methode der Klasse ' + mk.name + '. Sie braucht ein Objekt davor, z. B. objekt.' + e.name + '(…)', line);
          throw new PErr('Die Funktion „' + e.name + '“ gibt es nicht (weder eigene noch eingebaute)', line);
        }
      }
      throw new PErr('Unbekannter Ausdruck', line);
    }

    function callUser(fn, args, line) {
      if (args.length !== fn.params.length) throw new PErr('„' + fn.name + '“ erwartet ' + fn.params.length + ' Wert(e), bekommt aber ' + args.length, line);
      if (frames.length > MAXDEPTH) throw new PErr('Zu viele verschachtelte Aufrufe (eine Funktion ruft sich ohne Ende selbst auf?)', line);
      const vars = {};
      fn.params.forEach((p, i) => { vars[p] = copy(args[i]); });
      frames.push({ name: fn.name + '(' + args.map((a) => fmt(a)).join(', ') + ')', vars });
      emit(fn.line, 'Aufruf: ' + fn.name + '(' + args.map((a) => fmt(a)).join(', ') + '). Die Parameter bekommen ihre Werte', { call: true });
      try { exec(fn.body); } catch (r) { if (r instanceof Ret) { frames.pop(); return r.v; } throw r; }
      frames.pop();
      return null;
    }

    function exec(list) {
      for (const s of list) {
        switch (s.k) {
          case 'nop': break;
          case 'set': {
            const v = ev(s.e, s.line), t = s.target;
            if (t.k === 'var') { emit(s.line, setzeVar(t.name, v, s.line) + ' bekommt den Wert ' + fmt(v)); break; }
            if (t.k === 'idx') {
              const l = ev(t.e, s.line), i = ev(t.i, s.line);
              if (!Array.isArray(l)) throw new PErr('„' + bez(t.e) + '“ ist keine Liste', s.line);
              if (!Number.isInteger(i) || i < 0 || i >= l.length) throw new PErr('Index ' + fmt(i) + ' gibt es nicht: gültig sind 0 bis ' + (l.length - 1), s.line);
              l[i] = v;
              emit(s.line, bez(t.e) + '[' + i + '] bekommt den Wert ' + fmt(v));
              break;
            }
            // objekt.attribut oder Klasse.attribut
            if (istKlasse(t.e)) {
              const cls = findCls(t.e.name), st = statikVon(cls, t.name);
              if (!st) throw new PErr('Die Klasse ' + cls.name + ' hat kein statisches Attribut „' + t.name + '“', s.line);
              darf(cls, t.name, s.line);
              finalCheck(st, t.name, null, s.line);
              st.st[t.name] = v;
              emit(s.line, st.name + '.' + t.name + ' bekommt den Wert ' + fmt(v));
              break;
            }
            const o = ev(t.e, s.line);
            if (o === null || o === undefined) throw nullFehler(bez(t.e), t.name, s.line);
            if (!(o instanceof Obj)) throw new PErr('„.' + t.name + '“ geht nur bei Objekten, ' + bez(t.e) + ' ist aber ' + fmt(o), s.line);
            if (!(t.name in o.f)) {
              const st = statikVon(o.cls, t.name);
              if (!st) throw new PErr('Ein Objekt der Klasse ' + o.cls.name + ' hat kein Attribut „' + t.name + '“. Attribute stehen in der KLASSE', s.line);
              finalCheck(st, t.name, null, s.line);
              st.st[t.name] = v;
              emit(s.line, st.name + '.' + t.name + ' bekommt den Wert ' + fmt(v));
              break;
            }
            darf(o.cls, t.name, s.line);
            finalCheck(o.cls, t.name, o, s.line);
            o.f[t.name] = v;
            emit(s.line, bez(t.e) + '.' + t.name + ' bekommt den Wert ' + fmt(v));
            break;
          }
          case 'out': {
            const text = s.es.map((x) => fmt(ev(x, s.line), true)).join(' ');
            out += text + '\n';
            emit(s.line, 'Ausgabe: ' + text);
            break;
          }
          case 'in': {
            if (!inputs.length && opts.festeEingaben) throw new PErr('Für „' + s.name + '“ ist keine Eingabe mehr da. Dieser Fall liefert nur ' + (opts.inputs || []).length + ' Wert(e)', s.line);
            let v = inputs.length ? inputs.shift() : (typeof prompt === 'function' ? prompt('Eingabe für „' + s.name + '“:') : '');
            if (v === null) v = '';
            const n = parseFloat(v);
            top()[s.name] = (v !== '' && !Number.isNaN(n) && String(n) === String(v).trim()) ? n : v;
            emit(s.line, s.name + ' wird eingelesen: ' + fmt(top()[s.name]));
            break;
          }
          case 'if': {
            let done = false;
            for (const b of s.branches) {
              const c = needBool(ev(b.cond, b.line), b.line);
              emit(b.line, 'Prüfe: ' + b.text + '. Ergebnis: ' + (c ? 'WAHR, dieser Zweig wird ausgeführt' : 'FALSCH, dieser Zweig wird übersprungen'));
              if (c) { exec(b.body); done = true; break; }
            }
            if (!done && s.els) { emit(s.els.line, 'Keine Bedingung traf zu, also läuft der SONST-Zweig'); exec(s.els.body); }
            break;
          }
          case 'while': {
            while (true) {
              const c = needBool(ev(s.cond, s.line), s.line);
              emit(s.line, 'Prüfe: ' + s.text + '. Ergebnis: ' + (c ? 'WAHR, der Schleifenkörper läuft noch einmal' : 'FALSCH, die Schleife ist beendet'));
              if (!c) break;
              exec(s.body);
            }
            break;
          }
          case 'repeat': {
            // BIS: aufhören, sobald WAHR. SOLANGE: weitermachen, solange WAHR. Gleicher Ablauf, umgekehrte Bedeutung.
            const weiter = s.mode === 'solange';
            let nochmal;
            do {
              exec(s.body);
              const c = needBool(ev(s.cond, s.untilLine), s.untilLine);
              nochmal = weiter ? c : !c;
              emit(s.untilLine, 'Prüfe: ' + s.text + '. Ergebnis: ' + (c ? 'WAHR' : 'FALSCH') + ', ' + (nochmal ? 'es geht von vorn los' : 'die Schleife ist beendet'));
            } while (nochmal);
            break;
          }
          case 'for': {
            const a = needNum(ev(s.from, s.line), 'VON', s.line), b = needNum(ev(s.to, s.line), 'BIS', s.line), st = s.step ? needNum(ev(s.step, s.line), 'SCHRITT', s.line) : 1; // abwärts nur mit ABWÄRTS oder SCHRITT -1, wie for in Java und range in Python
            if (st === 0) throw new PErr('SCHRITT darf nicht 0 sein (sonst käme die Schleife nie ans Ende)', s.line);
            for (let i = a; st > 0 ? i <= b : i >= b; i += st) {
              top()[s.v] = i;
              emit(s.line, s.v + ' = ' + num(i) + ' (Durchlauf ' + (Math.round(Math.abs((i - a) / st)) + 1) + ')');
              exec(s.body);
            }
            if (st > 0 ? a > b : a < b) emit(s.line, num(a) + ' liegt schon ' + (st > 0 ? 'über' : 'unter') + ' ' + num(b) + ': Die Schleife läuft kein einziges Mal');
            else emit(s.line, 'Die Zählung ist über ' + num(b) + ' hinaus, die Schleife ist beendet');
            break;
          }
          case 'each': {
            const l = ev(s.list, s.line);
            if (!Array.isArray(l) && typeof l !== 'string') throw new PErr('FÜR JEDES braucht eine Liste oder einen Text', s.line);
            const items = Array.isArray(l) ? l.slice() : l.split('');
            items.forEach((x, i) => { top()[s.v] = x; emit(s.line, s.v + ' = ' + fmt(x) + ' (Element ' + (i + 1) + ' von ' + items.length + ')'); exec(s.body); });
            emit(s.line, 'Alle Elemente sind durch, die Schleife ist beendet');
            break;
          }
          case 'ret': {
            const v = s.e ? ev(s.e, s.line) : null;
            emit(s.line, 'GIB ZURÜCK ' + (v === null ? '' : fmt(v)) + '. Die Funktion endet hier');
            throw new Ret(v);
          }
          case 'call': {
            ev(s.e, s.line);
            // Methoden melden ihre Rückkehr selbst
            if (s.e.k === 'call') emit(s.line, 'Aufruf ausgeführt');
            else if (s.e.k === 'new') emit(s.line, 'Das Objekt entsteht, aber keine Variable merkt es sich');
            break;
          }
        }
      }
    }

    try {
      for (const c of klassenListe) {
        if (c.parent && !findCls(c.parent)) throw new PErr('Die Oberklasse „' + c.parent + '“ von ' + c.name + ' gibt es nicht', c.line);
        if (c.parent && findCls(c.parent).schnittstelle) throw new PErr(c.parent + ' ist eine SCHNITTSTELLE. Von ihr erbt man nicht, man IMPLEMENTIERT sie: KLASSE ' + c.name + ' IMPLEMENTIERT ' + c.parent, c.line);
        for (const sn of c.schnittstellen || []) {
          const sc = findCls(sn);
          if (!sc) throw new PErr('Die Schnittstelle „' + sn + '“ von ' + c.name + ' gibt es nicht', c.line);
          if (!sc.schnittstelle) throw new PErr(sn + ' ist eine Klasse, keine SCHNITTSTELLE. Von einer Klasse erbt man: KLASSE ' + c.name + ' ERBT VON ' + sn, c.line);
        }
        // eine konkrete Klasse muss jede abstrakte Methode ihrer Oberklassen und jede Methode ihrer Schnittstellen ausfüllen
        if (!c.abstrakt) for (const k of kette(c)) {
          const pflicht = Object.values(k.abstrakte || {}).map((a) => [a, 'in ' + k.name + ' abstrakt'])
            .concat((k.schnittstellen || []).flatMap((sn) => Object.values((findCls(sn) || {}).abstrakte || {}).map((a) => [a, 'von der Schnittstelle ' + sn + ' versprochen'])));
          for (const [a, warum] of pflicht) {
            const m = findMethode(c, a.name);
            if (!m) throw new PErr(c.name + ' muss die Methode ' + a.name + '() ausfüllen, sie ist ' + warum, c.line);
            if (m.params.length !== a.params.length) throw new PErr(c.name + '.' + a.name + '() braucht ' + a.params.length + ' Parameter wie ' + (a.cls ? a.cls.name : '') + ', hat aber ' + m.params.length, m.line);
          }
        }
        for (const a of c.attrs) if (a.statisch) c.st[a.name] = a.init ? ev(a.init, a.line) : null;
      }
      exec(prog.body);
      emit(events.length ? events[events.length - 1].line : 0, 'Das Programm ist zu Ende', { end: true });
    } catch (e) {
      if (e instanceof PErr) {
        events.push({ line: e.line, msg: 'Fehler: ' + e.message, scopes: snap(), out, error: true });
        return { events, error: { msg: e.message, line: e.line }, output: out };
      }
      if (e instanceof Ret) {
        events.push({ line: 0, msg: 'GIB ZURÜCK steht außerhalb einer Funktion', scopes: snap(), out, error: true });
        return { events, error: { msg: 'GIB ZURÜCK steht außerhalb einer Funktion', line: 0 }, output: out };
      }
      throw e;
    }
    return { events, error: null, output: out };
  }

  const API = { run, fmt, parse };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  g.Pseudo = API; // auch in Node global, damit core.js Abläufe für Schreibtischtest und Bug-Arena live erzeugen kann
})(typeof window !== 'undefined' ? window : globalThis);
