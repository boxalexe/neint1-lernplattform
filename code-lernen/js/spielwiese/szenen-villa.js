/* Szenen der Welt „Neon-Villa“ (docs/spielwiese.md). Vorgegebene Abläufe (schritte), Java und Python prüft tools/code-lernen/spielwiese-check.js. */
(function (g) {
  'use strict';
  const SW = g.Spielwiese, ref = SW.ref, roh = SW.roh;

  /* ---------- Objekte aus dem echten Ablauf zeichnen (Aufgaben mit eigenem Code) ----------
   * Grundlage sind die Schnappschüsse des Interpreters: Variablen zeigen auf { obj, id, f }.
   * Villa-Objekte werden Villen, Zimmer-Objekte in einer Liste der Villa werden ihre Zimmer,
   * alle anderen Objekte Personen. Was keine Variable mehr erreicht, wird abgerissen bzw. verschwindet. */
  const BODEN = 438, ZEICHEN = 7.9; // Breite eines Zeichens der Schilder (13px Mono), für die Platzplanung
  const istObj = (w) => !!w && typeof w === 'object' && 'obj' in w && 'id' in w;
  const FARBEN = ['#ff3df0', '#3df0ff', '#ffe66b', '#7dff9a'];
  function objekteIn(ev) {
    const m = {};
    const lauf = (w, name, tiefe) => {
      if (Array.isArray(w)) { w.forEach((x) => lauf(x, null, tiefe)); return; }
      if (!istObj(w)) return;
      const o = m[w.id] || (m[w.id] = { obj: w.obj, id: w.id, f: null, zeiger: [] });
      if (w.f && !o.f) o.f = w.f;
      if (name && !o.zeiger.includes(name)) o.zeiger.push(name);
      if (w.f && tiefe < 3) for (const k in w.f) lauf(w.f[k], null, tiefe + 1);
    };
    if (ev) ev.scopes.forEach((sc, k) => { for (const n in sc.vars) lauf(sc.vars[n], k === 0 ? n : null, 0); if (sc.self) lauf(sc.self, null, 0); });
    return m;
  }
  // Reihenfolge aller Objekte über den ganzen Ablauf: Jede Villa behält ihren Platz, auch nach dem Abriss
  const reihenCache = new WeakMap();
  function reihenfolge(all) {
    if (reihenCache.has(all)) return reihenCache.get(all);
    const r = {};
    for (const e of all) for (const o of Object.values(objekteIn(e))) if (!r[o.id]) r[o.id] = { obj: o.obj, id: o.id, f: o.f, name: o.f && o.f.name };
    reihenCache.set(all, r);
    return r;
  }
  const kurzText = (t, n) => (t.length > n ? t.slice(0, n - 1) + '…' : t);
  function wertText(w) {
    if (w === null || w === undefined) return 'NICHTS';
    if (istObj(w)) return '→ ' + (w.f && typeof w.f.name === 'string' ? w.f.name : w.obj + '#' + w.id);
    if (Array.isArray(w)) return w.length && w.every(istObj) ? '[' + w.length + ' ' + w[0].obj + ']' : kurzText('[' + w.map(wertText).join(', ') + ']', 22);
    if (typeof w === 'string') return '"' + kurzText(w, 20) + '"';
    if (typeof w === 'boolean') return w ? 'WAHR' : 'FALSCH';
    return String(w);
  }
  function objektBild(v, ev, i, all, x, opt) {
    const o = opt || {}, jetzt = objekteIn(ev), alle = reihenfolge(all);
    const seit = {}; for (let k = 0; k <= i; k++) for (const id in objekteIn(all[k])) seit[id] = true;
    const selbst = ev && ev.scopes.length > 1 ? ev.scopes[ev.scopes.length - 1].self : null;
    const villaIds = Object.values(alle).filter((a) => a.obj === 'Villa').map((a) => a.id);
    const teil = {}; // Zimmer-Objekte, die in einer Liste einer Villa stecken
    for (const id of villaIds) { const vo = jetzt[id]; if (vo && vo.f) for (const w of Object.values(vo.f)) if (Array.isArray(w)) w.filter(istObj).forEach((z) => { teil[z.id] = id; }); }
    const personIds = Object.values(alle).filter((a) => a.obj !== 'Villa' && !(a.obj === 'Zimmer')).map((a) => a.id);
    const schildVon = (vo) => (vo && vo.f ? Object.entries(vo.f).map(([k, w]) => k + ' = ' + wertText(w)) : []);
    // Platz planen: erst volle Schilder, sonst kleiner, sonst nur Namen
    const links = o.plan ? 318 : 40, rechts = 930;
    let s = 0.8, nurName = false, xs = {};
    for (const stufe of [[0.8, false], [0.66, false], [0.66, true], [0.55, true]]) {
      [s, nurName] = stufe; xs = {};
      let cur = links;
      for (const id of villaIds) {
        const vo = jetzt[id] || alle[id], zeilen = nurName ? [] : schildVon(vo);
        const sw = Math.max(16, ...zeilen.map((z) => z.length)) * ZEICHEN + 18;
        const raeume = Object.values(alle).some((a) => a.obj === 'Zimmer') ? 110 : 0;
        const body = 250 * s;
        const breite = Math.max(body, sw) + raeume;
        xs[id] = cur + Math.max(body, sw) / 2; cur += breite + 22;
      }
      for (const id of personIds) { xs[id] = cur + 62; cur += 146; }
      if (cur - 22 <= rechts) break;
    }
    const z = { bauplan: o.plan ? Object.assign({ sichtbar: 1, hl: -1 }, o.plan) : null, villen: [], besitzer: [], linien: [], lose: [], warn: '', ok: '' };
    villaIds.forEach((id, k) => {
      const vo = jetzt[id];
      if (!vo && !seit[id]) return; // noch nicht gebaut
      const f = (vo && vo.f) || {}, liste = Object.values(f).find((w) => Array.isArray(w) && w.some(istObj));
      const name = vo && vo.zeiger.length ? vo.zeiger[0] + ' : Villa' : 'Villa#' + id;
      let blase = '';
      if (ev && ev.rueck && ev.rueck.von && ev.rueck.von.id === id && !ev.rueck.ctor && typeof ev.rueck.wert === 'string') blase = kurzText(ev.rueck.wert, 34);
      else if (ev && ev.ruf && ev.ruf.an && ev.ruf.an.id === id) blase = ev.ruf.ctor ? 'wird gebaut …' : ev.ruf.methode + '()';
      z.villen.push({
        id: 'o' + id, x: xs[id], s, name, schild: nurName ? [] : schildVon(vo), farbe: FARBEN[k % FARBEN.length],
        zimmer: typeof f.zimmer === 'number' ? f.zimmer : liste ? liste.length * 2 : 4,
        zeiger: vo ? vo.zeiger : [], blase, hl: selbst && selbst.id === id ? 1 : 0, abriss: vo ? 0 : 1,
        raeume: vo && liste ? liste.filter(istObj).map((r) => ({ id: 'o' + r.id, name: r.f && typeof r.f.name === 'string' ? r.f.name : r.obj + '#' + r.id })) : []
      });
      if (vo && liste) liste.filter(istObj).forEach((r) => z.linien.push({ id: 'k' + r.id, von: 'o' + id, nach: 'o' + r.id, art: 'kompo' }));
    });
    // Zimmer, die (noch) in keiner Villa stecken: neben der Villa, deren Methode gerade läuft (dort wird es gleich angehängt), sonst rechts oben
    const bauherr = ev ? ev.scopes.map((sc) => sc.self).reverse().find((w) => w && w.obj === 'Villa' && jetzt[w.id]) : null;
    const bv = bauherr && z.villen.find((x) => x.id === 'o' + bauherr.id);
    let lk = 0;
    for (const a of Object.values(alle)) if (a.obj === 'Zimmer' && jetzt[a.id] && !teil[a.id]) {
      const name = jetzt[a.id].f && typeof jetzt[a.id].f.name === 'string' ? jetzt[a.id].f.name : (jetzt[a.id].zeiger[0] || 'Zimmer') + '#' + a.id;
      if (bv) z.lose.push({ id: 'o' + a.id, x: bv.x + 92 * s + 8, y: BODEN - 150 * s + (bv.raeume.length + lk++) * 30, name: name + ' (neu)' });
      else z.lose.push({ id: 'o' + a.id, x: rechts - 140, y: 120 + 30 * lk++, name });
    }
    personIds.forEach((id, k) => {
      const po = jetzt[id];
      if (!po && !seit[id]) return;
      const f = (po && po.f) || alle[id].f || {};
      const name = (po && po.zeiger.length ? po.zeiger[0] : typeof f.name === 'string' ? f.name : alle[id].obj + '#' + id) + ' : ' + alle[id].obj;
      z.besitzer.push({ id: 'o' + id, x: xs[id], name, weg: po ? 0 : 1, hl: selbst && selbst.id === id ? 1 : 0 });
    });
    // Assoziationen: Attribut einer Villa zeigt auf eine Person
    villaIds.forEach((id) => {
      const vo = jetzt[id]; if (!vo || !vo.f) return;
      for (const [k, w] of Object.entries(vo.f)) if (istObj(w) && personIds.includes(w.id)) {
        const n = personIds.filter((p) => xs[p] < xs[w.id] && (jetzt[p] || seit[p])).length;
        z.linien.push({ id: 'a' + id + k, von: 'o' + id, nach: 'o' + w.id, art: 'assoz', text: k, bogen: n * 64 });
      }
    });
    if (ev && ev.error) z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1);
    else if (ev && ev.end && x && x.fall && x.fall.aus !== undefined) {
      const ist = (ev.out || '').trim();
      if (ist === x.fall.aus) z.ok = o.gut || 'AUSGABE STIMMT'; else z.warn = 'AUSGABE WEICHT AB';
    }
    if (o.uml) z.overlay = { uml: o.uml };
    return z;
  }
  const objektHud = (v, ev) => {
    const n = ev ? Object.values(objekteIn(ev)) : [], zaehl = (c) => n.filter((o) => o.obj === c).length;
    const klassen = [...new Set(n.map((o) => o.obj))];
    return [['Objekte', String(n.length)]].concat(klassen.map((c) => [c, String(zaehl(c))]));
  };
  const KLASSE_VILLA = [
    'KLASSE Villa',
    '  - adresse: String',
    '  - zimmer: int',
    '  KONSTRUKTOR Villa(adresse: String, zimmer: int)',
    '    DIESES.adresse <- adresse',
    '    DIESES.zimmer <- zimmer',
    '  ENDE KONSTRUKTOR'
  ];
  const JAVA_VILLA = [
    'class Villa {',
    '    private String adresse;',
    '    private int zimmer;',
    '',
    '    Villa(String adresse, int zimmer) {',
    '        this.adresse = adresse;',
    '        this.zimmer = zimmer;',
    '    }'
  ];
  const PY_VILLA = [
    'class Villa:',
    '    def __init__(self, adresse, zimmer):',
    '        self._adresse = adresse',
    '        self._zimmer = zimmer'
  ];

  /* ---------- Klasse, Objekt, UML-Kasten: vom Bauplan zur Villa ---------- */
  const PLAN = { name: 'Villa', attribute: ['- adresse: String', '- zimmer: int'], methoden: ['+ Villa(adresse, zimmer)', '+ beschreibung(): String'] };
  const HL = { 2: 0, 3: 1, 4: 2, 5: 3, 7: 2, 8: 2, 9: 3, 10: 3 };
  SW.szene({
    welt: 'villa', thema: 'oop-warum',
    titel: 'Vom Bauplan zur Villa',
    kurz: 'Ein Bauplan, zwei Villen: Die Klasse legt fest, was jede Villa hat und kann. Gebaut wird erst mit NEU, und jede Villa bekommt ihre eigenen Werte.',
    pseudo: [
      'KLASSE Villa',
      '  - adresse: String',
      '  - zimmer: int',
      '  + Villa(adresse: String, zimmer: int)',
      '  + beschreibung(): String',
      'ENDE KLASSE',
      'a <- NEU Villa("Ocean Drive 1", 8)',
      'b <- NEU Villa("Palm Avenue 12", 5)',
      'AUSGABE a.beschreibung()',
      'AUSGABE b.beschreibung()'
    ].join('\n'),
    schritte: [
      { z: 1, msg: 'Die Klasse Villa wird beschrieben: ein Bauplan. Gebaut ist noch nichts.' },
      { z: 2, msg: 'Attribut adresse: Jede Villa wird eine eigene Adresse haben.' },
      { z: 3, msg: 'Attribut zimmer: Jede Villa wird eine eigene Zimmerzahl haben.' },
      { z: 4, msg: 'Der Konstruktor: Er trägt beim Bauen die Startwerte ein.' },
      { z: 5, msg: 'Die Methode beschreibung(): Jede Villa kann sich selbst beschreiben.' },
      { z: 7, msg: 'NEU Villa(…): Nach dem Plan entsteht das erste Objekt. a zeigt darauf.', vars: { a: ref('Villa „Ocean Drive 1“') } },
      { z: 8, msg: 'Zweites Objekt, gleicher Plan, eigene Werte. b zeigt darauf.', vars: { b: ref('Villa „Palm Avenue 12“') } },
      { z: 9, msg: 'a.beschreibung() liest die Werte von Villa a.', aus: 'Ocean Drive 1 mit 8 Zimmern' },
      { z: 10, msg: 'b.beschreibung() liest die Werte von Villa b.', aus: 'Palm Avenue 12 mit 5 Zimmern' }
    ],
    languages: {
      java: [
        'class Villa {  @1',
        '    private String adresse;  @2',
        '    private int zimmer;  @3',
        '',
        '    Villa(String adresse, int zimmer) {  @4,7,8',
        '        this.adresse = adresse;  @4,7,8',
        '        this.zimmer = zimmer;  @4,7,8',
        '    }',
        '',
        '    String beschreibung() {  @5,9,10',
        '        return adresse + " mit " + zimmer + " Zimmern";  @5,9,10',
        '    }',
        '}  @6',
        '',
        'public class Anwesen {',
        '    public static void main(String[] args) {',
        '        Villa a = new Villa("Ocean Drive 1", 8);  @7',
        '        Villa b = new Villa("Palm Avenue 12", 5);  @8',
        '        System.out.println(a.beschreibung());  @9',
        '        System.out.println(b.beschreibung());  @10',
        '    }',
        '}'
      ],
      python: [
        'class Villa:  @1',
        '    def __init__(self, adresse, zimmer):  @4,7,8',
        '        self._adresse = adresse  @2,4,7,8',
        '        self._zimmer = zimmer  @3,4,7,8',
        '',
        '    def beschreibung(self):  @5,9,10',
        '        return f"{self._adresse} mit {self._zimmer} Zimmern"  @5,9,10',
        '',
        '',
        'a = Villa("Ocean Drive 1", 8)  @7',
        'b = Villa("Palm Avenue 12", 5)  @8',
        'print(a.beschreibung())  @9',
        'print(b.beschreibung())  @10'
      ]
    },
    bild(v, ev, i, all, x) {
      const line = ev ? ev.line + 1 : 0, vorschau = x.wahl !== undefined;
      const hatA = vorschau || !!v.a, hatB = vorschau || !!v.b, drei = vorschau && x.wahl === 0;
      const pos = drei ? [405, 600, 800] : [440, 720];
      const villen = [];
      if (hatA) villen.push({ id: 'a', x: pos[0], s: 0.8, name: 'a : Villa', schild: ['adresse = "Ocean Drive 1"', 'zimmer = 8'], zimmer: 8, farbe: '#ff3df0', zeiger: vorschau && x.wahl === 3 ? ['a', 'c'] : ['a'], blase: line === 9 ? 'Ocean Drive 1 mit 8 Zimmern' : '', hl: line === 7 || line === 9 ? 1 : 0 });
      if (hatB) villen.push({ id: 'b', x: pos[1], s: 0.8, name: 'b : Villa', schild: ['adresse = "Palm Avenue 12"', 'zimmer = 5'], zimmer: 5, farbe: '#3df0ff', zeiger: ['b'], blase: line === 10 ? 'Palm Avenue 12 mit 5 Zimmern' : '', hl: line === 8 || line === 10 ? 1 : 0 });
      if (drei) villen.push({ id: 'c', x: pos[2], s: 0.8, name: 'c : Villa', schild: ['adresse = "Bayshore 3"', 'zimmer = 6'], zimmer: 6, farbe: '#ffe66b', zeiger: ['c'], hl: 1 });
      const z = { bauplan: i >= 0 || vorschau ? Object.assign({ sichtbar: 1, hl: vorschau ? -1 : HL[line] !== undefined ? HL[line] : -1 }, PLAN) : null, villen, warn: '', ok: '' };
      if (vorschau) {
        if (x.wahl === 0) z.ok = 'DRITTE VILLA GEBAUT';
        if (x.wahl === 1) z.warn = 'FEHLER: KEINE KLASSE NAMENS c';
        if (x.wahl === 2) z.warn = 'c IST DER BAUPLAN, KEINE VILLA';
        if (x.wahl === 3) z.warn = 'KEINE NEUE VILLA: c ZEIGT AUF a';
      }
      return z;
    },
    hud(v, ev, x) { const n = x && x.wahl === 0 ? 3 : (v.a ? 1 : 0) + (v.b ? 1 : 0); return [['Klassen', '1 (Villa)'], ['Objekte', String(n)]]; },
    metapher: 'Die **Klasse** ist der Bauplan auf dem Tisch, die **Objekte** sind die Villen, die danach gebaut werden. Ein Plan, beliebig viele Villen, jede mit eigener Adresse und eigener Zimmerzahl.',
    beruf: 'Klassen bündeln Daten (Attribute) und Verhalten (Methoden). Im Beruf modellierst du so Kunden, Bestellungen oder Tickets, in der Prüfung zeichnest und liest du sie als UML-Klassendiagramm.',
    notizen: {
      1: { bild: 'Der Bauplan liegt auf dem Tisch. Gebaut ist noch nichts.', beruf: 'Eine **Klasse** legt fest, welche Attribute und Methoden jedes Objekt hat. Im UML ist sie ein Kasten mit drei Teilen: Name, Attribute, Methoden.' },
      2: { bild: 'Jede Villa wird eine eigene Adresse haben. Im Plan steht nur, dass es eine gibt, noch nicht welche.', beruf: '`- adresse: String`: Das Minus heißt **private**. Von außen kommt niemand direkt an das Attribut, nur über Methoden der Klasse.' },
      4: { bild: 'Die Bauanleitung: Sie sagt, welche Startwerte beim Bauen eingetragen werden.', beruf: 'Der **Konstruktor** heißt wie die Klasse und läuft genau einmal, wenn ein Objekt entsteht. Er setzt die Attribute auf ihre Startwerte.' },
      5: { bild: 'Jede Villa kann sich selbst beschreiben.', beruf: 'Eine **Methode** arbeitet mit den Attributen ihres eigenen Objekts. Das Plus heißt **public**: von außen aufrufbar.' },
      7: { bild: 'Gebaut nach Plan: die erste Villa. Die Variable `a` ist der Zettel mit ihrer Adresse.', beruf: '`NEU` (Java `new`, in Python einfach `Villa(…)`) erzeugt ein **Objekt** und ruft den Konstruktor auf. `a` speichert eine **Referenz** auf das Objekt, nicht das Objekt selbst.' },
      8: { bild: 'Zweite Villa: gleicher Plan, eigene Werte.', beruf: 'Beliebig viele Objekte pro Klasse. Jedes hat seine eigenen Attributwerte, `a` und `b` teilen sich nur den Bauplan.' },
      9: { bild: 'Villa `a` beschreibt sich selbst …', beruf: 'Methodenaufruf mit Punkt: `a.beschreibung()`. Die Methode liest die Attribute **dieses** Objekts, in Java über `this`, in Python über `self`.' },
      10: { bild: '… und Villa `b` mit ihren eigenen Werten.' }
    },
    aufgaben: [
      {
        titel: 'Die zweite Villa bauen',
        text: 'Die **Klasse** ist der Bauplan, jede Villa danach ist ein eigenes **Objekt**. Der **Konstruktor** ist der Bautrupp: Er bekommt Adresse und Zimmerzahl mit und richtet die neue Villa damit ein. Ergänze zuerst den Konstruktor, sodass er den Parameter `zimmer` ins Attribut einträgt. Dann bau die zweite Villa, **Palm Avenue 12 mit 5 Zimmern**, und lass `b` darauf zeigen. Am Ende beschreiben sich beide Villen selbst.',
        geruest: KLASSE_VILLA.slice(0, 5).concat(['    DIESES.zimmer <- ...', '  ENDE KONSTRUKTOR', '  + METHODE beschreibung(): String', '    GIB ZURÜCK adresse + " mit " + zimmer + " Zimmern"', '  ENDE METHODE', 'ENDE KLASSE', 'a <- NEU Villa("Ocean Drive 1", 8)', 'b <- ...', 'AUSGABE a.beschreibung()', 'AUSGABE b.beschreibung()']).join('\n'),
        vorschlaege: [
          ['zimmer', '8', 'DIESES.zimmer'],
          ['NEU Villa("Palm Avenue 12", 5)', 'Villa("Palm Avenue 12", 5)', 'a', 'NEU Villa("Palm Avenue 12")']
        ],
        faelle: [{ name: null, aus: 'Ocean Drive 1 mit 8 Zimmern\nPalm Avenue 12 mit 5 Zimmern' }],
        ziel(res) {
          const a = res.vars.a, b = res.vars.b;
          if (a && b && a.id === b.id) return '`b` zeigt auf dieselbe Villa wie `a`. Eine neue Villa entsteht nur mit `NEU`.';
          return true;
        },
        loesung: KLASSE_VILLA.concat(['  + METHODE beschreibung(): String', '    GIB ZURÜCK adresse + " mit " + zimmer + " Zimmern"', '  ENDE METHODE', 'ENDE KLASSE', 'a <- NEU Villa("Ocean Drive 1", 8)', 'b <- NEU Villa("Palm Avenue 12", 5)', 'AUSGABE a.beschreibung()', 'AUSGABE b.beschreibung()']).join('\n'),
        java: JAVA_VILLA.concat([
          '',
          '    String beschreibung() {',
          '        return adresse + " mit " + zimmer + " Zimmern";',
          '    }',
          '}',
          '',
          'public class ZweiteVilla {',
          '    public static void main(String[] args) {',
          '        Villa a = new Villa("Ocean Drive 1", 8);',
          '        Villa b = new Villa("Palm Avenue 12", 5);',
          '        System.out.println(a.beschreibung());',
          '        System.out.println(b.beschreibung());',
          '    }',
          '}'
        ]),
        python: PY_VILLA.concat([
          '',
          '    def beschreibung(self):',
          '        return f"{self._adresse} mit {self._zimmer} Zimmern"',
          '',
          '',
          'a = Villa("Ocean Drive 1", 8)',
          'b = Villa("Palm Avenue 12", 5)',
          'print(a.beschreibung())',
          'print(b.beschreibung())'
        ]),
        bild(v, ev, i, all, x) { return objektBild(v, ev, i, all, x, { plan: PLAN, gut: 'ZWEI VILLEN, EIN BAUPLAN' }); },
        hud: objektHud,
        tipp: 'Parameter und Attribut heißen hier gleich. `DIESES.zimmer` ist das Fach in **dieser** Villa, `zimmer` allein ist der Wert, den der Bautrupp mitgebracht hat. Und eine neue Villa entsteht nur mit `NEU`.',
        erklaerung: '`DIESES.zimmer <- zimmer` trägt den mitgebrachten Wert in die Villa ein, in Java `this.zimmer = zimmer`, in Python `self._zimmer = zimmer`. Eine fest eingetragene `8` würde jede Villa gleich groß bauen, egal was bestellt wurde. `NEU Villa(…)` ruft genau diesen Konstruktor auf, ohne `NEU` gibt es keinen Bautrupp. `b <- a` baut gar nichts, sondern kopiert nur die **Referenz**: zwei Zettel mit derselben Adresse, eine Villa.'
      },
      {
        titel: 'Anbauen und Rückbauen',
        text: 'Eine **Methode** ist ein Auftrag, den du einem Objekt gibst: „Villa a, bau an!“ Die Villa erledigt das selbst, an ihren eigenen Attributen. Schreib den Rumpf von `anbauen()`, das Gegenstück `rueckbauen()` steht schon da und zeigt, wie es geht. Dann gib Villa `a` den Auftrag. Geprüft wird mit 8 und mit 3 Zimmern.',
        geruest: KLASSE_VILLA.concat(['  + METHODE anbauen()', '    ...', '  ENDE METHODE', '  + METHODE rueckbauen()', '    zimmer <- zimmer - 1', '  ENDE METHODE', '  + METHODE beschreibung(): String', '    GIB ZURÜCK adresse + " mit " + zimmer + " Zimmern"', '  ENDE METHODE', 'ENDE KLASSE', 'a <- NEU Villa("Ocean Drive 1", 8)', '...', 'AUSGABE a.beschreibung()', 'a.rueckbauen()', 'AUSGABE a.beschreibung()']).join('\n'),
        vorschlaege: [
          ['zimmer <- zimmer + 1', 'zimmer <- 9', 'a.zimmer <- a.zimmer + 1'],
          ['a.anbauen()', 'anbauen()', 'a.zimmer <- a.zimmer + 1']
        ],
        // innerhalb der Klasse wäre a.zimmer erlaubt, gilt aber nur für die eine Villa a
        nicht: [[/METHODE anbauen\(\)[^\n]*\n[^\n]*\ba\./, 'Im Rumpf von `anbauen()` steht kein festes `a`. Die Methode soll für jede Villa funktionieren, das eigene Attribut heißt dort einfach `zimmer` (oder `DIESES.zimmer`).']],
        faelle: [
          { name: 'Villa mit 8 Zimmern', aus: 'Ocean Drive 1 mit 9 Zimmern\nOcean Drive 1 mit 8 Zimmern' },
          { name: 'Villa mit 3 Zimmern', ersetze: [['Villa("Ocean Drive 1", 8)', 'Villa("Ocean Drive 1", 3)']], aus: 'Ocean Drive 1 mit 4 Zimmern\nOcean Drive 1 mit 3 Zimmern' }
        ],
        loesung: KLASSE_VILLA.concat(['  + METHODE anbauen()', '    zimmer <- zimmer + 1', '  ENDE METHODE', '  + METHODE rueckbauen()', '    zimmer <- zimmer - 1', '  ENDE METHODE', '  + METHODE beschreibung(): String', '    GIB ZURÜCK adresse + " mit " + zimmer + " Zimmern"', '  ENDE METHODE', 'ENDE KLASSE', 'a <- NEU Villa("Ocean Drive 1", 8)', 'a.anbauen()', 'AUSGABE a.beschreibung()', 'a.rueckbauen()', 'AUSGABE a.beschreibung()']).join('\n'),
        java: JAVA_VILLA.concat([
          '',
          '    void anbauen() {',
          '        zimmer = zimmer + 1;',
          '    }',
          '',
          '    void rueckbauen() {',
          '        zimmer = zimmer - 1;',
          '    }',
          '',
          '    String beschreibung() {',
          '        return adresse + " mit " + zimmer + " Zimmern";',
          '    }',
          '}',
          '',
          'public class Anbau {',
          '    public static void main(String[] args) {',
          '        Villa a = new Villa("Ocean Drive 1", 8);',
          '        a.anbauen();',
          '        System.out.println(a.beschreibung());',
          '        a.rueckbauen();',
          '        System.out.println(a.beschreibung());',
          '    }',
          '}'
        ]),
        python: PY_VILLA.concat([
          '',
          '    def anbauen(self):',
          '        self._zimmer = self._zimmer + 1',
          '',
          '    def rueckbauen(self):',
          '        self._zimmer = self._zimmer - 1',
          '',
          '    def beschreibung(self):',
          '        return f"{self._adresse} mit {self._zimmer} Zimmern"',
          '',
          '',
          'a = Villa("Ocean Drive 1", 8)',
          'a.anbauen()',
          'print(a.beschreibung())',
          'a.rueckbauen()',
          'print(a.beschreibung())'
        ]),
        bild(v, ev, i, all, x) { return objektBild(v, ev, i, all, x, { plan: { name: 'Villa', attribute: ['- adresse: String', '- zimmer: int'], methoden: ['+ anbauen()', '+ rueckbauen()', '+ beschreibung(): String'] }, gut: 'ANGEBAUT UND ZURÜCKGEBAUT' }); },
        hud(v, ev) { const a = v.a && v.a.f; return [['Zimmer von a', a ? String(a.zimmer) : '–']].concat(objektHud(v, ev).slice(0, 1)); },
        tipp: 'Innen arbeitet die Villa an **ihren eigenen** Attributen, darum reicht im Rumpf `zimmer`. Von außen gibst du nur den Auftrag, mit dem Objekt vor dem Punkt.',
        erklaerung: 'Im Rumpf meint `zimmer` das Attribut des Objekts, an dem die Methode aufgerufen wurde (Java `this.zimmer`, Python `self._zimmer`). Von außen ist `- zimmer` **privat**: Wie beim Geldautomaten greift niemand direkt ins Fach, es gibt nur die Tasten, also die öffentlichen Methoden. Das ist **Kapselung**. `anbauen()` ohne Objekt davor weiß nicht, welche Villa gemeint ist. Und `zimmer <- 9` stimmt nur zufällig für eine Villa mit 8 Zimmern.'
      }
    ],
    falle: 'Klasse und Objekt verwechseln. „Villa“ ist der Plan, `a` und `b` sind gebaute Villen. Im Objektdiagramm schreibt man deshalb `a : Villa`. Und `c <- a` baut keine neue Villa: Beide Variablen zeigen dann auf dieselbe.',
    challenge: {
      typ: 'wahl',
      frage: 'Am Bayshore 3 soll eine dritte Villa mit 6 Zimmern entstehen. Welche Zeile baut sie? Beim Auswählen zeigt die Bühne, was die Zeile anrichten würde.',
      optionen: [
        { t: '`c <- NEU Villa("Bayshore 3", 6)`', ok: true, warum: '`NEU` ruft den Konstruktor auf: ein drittes Objekt nach demselben Bauplan, mit eigenen Werten.' },
        { t: '`Villa <- NEU c("Bayshore 3", 6)`', warum: 'Vertauscht. Links steht die Variable, rechts hinter `NEU` der Name der Klasse.' },
        { t: '`c <- Villa`', warum: 'Das ist der Bauplan selbst, kein Objekt. `c` hätte weder Adresse noch Zimmer.' },
        { t: '`c <- a`', warum: '`c` zeigt dann auf dieselbe Villa wie `a`. Es entsteht kein drittes Objekt, und wer über `c` etwas ändert, ändert Villa `a`.' }
      ],
      erklaerung: 'Merksatz für die Prüfung: Klasse = Bauplan, Objekt = gebaute Villa, Variable = Zettel mit der Adresse.'
    }
  });

  /* ---------- Beziehungen und Multiplizitäten: Abriss zeigt den Unterschied ---------- */
  const UML_OK = 'klasse Villa\n  - adresse: String\nklasse Zimmer\nklasse Besitzer\nVilla "1" *-- "0..*" Zimmer\nVilla "0..*" --> "0..1" Besitzer : gehört';
  const OPTIONEN = [
    { t: 'Villa ◆── Zimmer (Komposition) und Villa ──> Besitzer (Assoziation)', ok: true, uml: UML_OK, warum: 'Die Villa erzeugt ihre Zimmer selbst und gibt sie nicht her: Komposition. Kim existiert unabhängig und wird nur gekannt: Assoziation.' },
    { t: 'Villa ◇── Zimmer (Aggregation) und Villa ──> Besitzer (Assoziation)', uml: UML_OK.replace('*--', 'o--'), lose: true, warn: 'ZIMMER OHNE VILLA?', warum: 'Aggregation hieße: Die Zimmer können ohne die Villa weiterleben. Nach dem Abriss stünden sie in der Luft.' },
    { t: 'Villa ◆── Zimmer und Villa ◆── Besitzer (beides Komposition)', uml: UML_OK.replace('Villa "0..*" --> "0..1" Besitzer : gehört', 'Villa "1" *-- "0..1" Besitzer'), kimWeg: true, warn: 'KIM WIRD MIT ABGERISSEN?', warum: 'Dann wäre Kim ein Teil der Villa und verschwände mit ihr. Ein Besitzer existiert für sich, er wird nur gekannt: Assoziation.' },
    { t: 'Villa ──> Zimmer und Villa ──> Besitzer (nur Assoziationen)', uml: UML_OK.replace('Villa "1" *-- "0..*" Zimmer', 'Villa "1" --> "0..*" Zimmer'), lose: true, warn: 'WEM GEHÖREN DIE ZIMMER?', warum: 'Zu schwach. Dass die Zimmer der Villa allein gehören und mit ihr verschwinden, drückt erst die Komposition aus. Genau danach fragt die Prüfung.' }
  ];
  SW.szene({
    welt: 'villa', thema: 'oop-beziehungen',
    titel: 'Abriss: Komposition oder Assoziation?',
    kurz: 'Eine Villa mit zwei Zimmern gehört Kim. Dann wird abgerissen. Was verschwindet mit, was bleibt stehen? Genau das unterscheidet Komposition von Assoziation.',
    pseudo: [
      'v <- NEU Villa("Ocean Drive 1")',
      'v.zimmerBauen("Salon")',
      'v.zimmerBauen("Pool-Lounge")',
      'kim <- NEU Besitzer("Kim")',
      'v.setzeBesitzer(kim)',
      'AUSGABE v.beschreibung()',
      'v <- NICHTS',
      'AUSGABE kim.name(), "existiert weiter"'
    ].join('\n'),
    schritte: [
      { z: 1, msg: 'Die Villa entsteht, noch ohne Zimmer.', vars: { v: ref('Villa „Ocean Drive 1“') } },
      { z: 2, msg: 'zimmerBauen("Salon"): Die Villa erzeugt das Zimmer selbst. Es gehört ihr allein.', raeume: ['Salon'] },
      { z: 3, msg: 'Zweites Zimmer, ebenfalls von der Villa selbst erzeugt.', raeume: ['Salon', 'Pool-Lounge'] },
      { z: 4, msg: 'Kim entsteht unabhängig von jeder Villa.', vars: { kim: ref('Besitzer „Kim“') } },
      { z: 5, msg: 'setzeBesitzer(kim): Die Villa merkt sich Kim. Beide bleiben eigenständig.', besitzer: true },
      { z: 6, msg: 'Die Villa beschreibt sich mit Zimmern und Besitzerin.', aus: 'Ocean Drive 1: 2 Zimmer, Besitzerin Kim' },
      { z: 7, msg: 'v <- NICHTS: Keine Variable zeigt mehr auf die Villa. Sie verschwindet, ihre Zimmer mit ihr.', vars: { v: roh('NICHTS') } },
      { z: 8, msg: 'Kim gibt es weiterhin, sie hing nie von der Villa ab.', aus: 'Kim existiert weiter' }
    ],
    languages: {
      java: [
        'import java.util.ArrayList;',
        'import java.util.List;',
        '',
        'class Zimmer {',
        '    private final String name;',
        '    Zimmer(String name) { this.name = name; }  @2,3',
        '}',
        '',
        'class Besitzer {',
        '    private final String name;',
        '    Besitzer(String name) { this.name = name; }  @4',
        '    String name() { return name; }  @6,8',
        '}',
        '',
        'class Villa {',
        '    private final String adresse;',
        '    private final List<Zimmer> zimmer = new ArrayList<>(); // Komposition  @1',
        '    private Besitzer besitzer;                             // Assoziation, 0..1  @1',
        '',
        '    Villa(String adresse) { this.adresse = adresse; }  @1',
        '    void zimmerBauen(String name) { zimmer.add(new Zimmer(name)); }  @2,3',
        '    void setzeBesitzer(Besitzer b) { besitzer = b; }  @5',
        '    String beschreibung() {  @6',
        '        return adresse + ": " + zimmer.size() + " Zimmer, Besitzerin " + besitzer.name();  @6',
        '    }',
        '}',
        '',
        'public class Abriss {',
        '    public static void main(String[] args) {',
        '        Villa v = new Villa("Ocean Drive 1");  @1',
        '        v.zimmerBauen("Salon");  @2',
        '        v.zimmerBauen("Pool-Lounge");  @3',
        '        Besitzer kim = new Besitzer("Kim");  @4',
        '        v.setzeBesitzer(kim);  @5',
        '        System.out.println(v.beschreibung());  @6',
        '        v = null;  @7',
        '        System.out.println(kim.name() + " existiert weiter");  @8',
        '    }',
        '}'
      ],
      python: [
        'class Zimmer:',
        '    def __init__(self, name):  @2,3',
        '        self._name = name  @2,3',
        '',
        '',
        'class Besitzer:',
        '    def __init__(self, name):  @4',
        '        self._name = name  @4',
        '',
        '    def name(self):  @6,8',
        '        return self._name  @6,8',
        '',
        '',
        'class Villa:',
        '    def __init__(self, adresse):  @1',
        '        self._adresse = adresse  @1',
        '        self._zimmer = []        # Komposition  @1',
        '        self._besitzer = None    # Assoziation, 0..1  @1',
        '',
        '    def zimmer_bauen(self, name):  @2,3',
        '        self._zimmer.append(Zimmer(name))  @2,3',
        '',
        '    def setze_besitzer(self, b):  @5',
        '        self._besitzer = b  @5',
        '',
        '    def beschreibung(self):  @6',
        '        return f"{self._adresse}: {len(self._zimmer)} Zimmer, Besitzerin {self._besitzer.name()}"  @6',
        '',
        '',
        'v = Villa("Ocean Drive 1")  @1',
        'v.zimmer_bauen("Salon")  @2',
        'v.zimmer_bauen("Pool-Lounge")  @3',
        'kim = Besitzer("Kim")  @4',
        'v.setze_besitzer(kim)  @5',
        'print(v.beschreibung())  @6',
        'v = None  @7',
        'print(kim.name(), "existiert weiter")  @8'
      ]
    },
    bild(v, ev, i, all, x) {
      const line = ev ? ev.line + 1 : 0, o = x.wahl !== undefined ? OPTIONEN[x.wahl] : null;
      const raeume = o ? ['Salon', 'Pool-Lounge'] : SW.stand(all, i, 'raeume', []);
      const da = o ? false : !!v.v && !v.v.roh, abriss = o ? 1 : v.v && v.v.roh ? 1 : 0;
      const z = { villen: [], besitzer: [], linien: [], lose: [], warn: '', ok: '' };
      if (o || v.v) {
        z.villen.push({ id: 'villa', x: 330, s: 0.85, name: 'v : Villa', schild: ['adresse = "Ocean Drive 1"'], zimmer: raeume.length * 3, farbe: '#ff3df0', abriss, blase: line === 6 ? 'Ocean Drive 1: 2 Zimmer, Besitzerin Kim' : '', hl: line === 1 ? 1 : 0,
          raeume: abriss && !(o && o.lose) ? [] : raeume.map((n) => ({ id: 'r-' + n, name: n })) });
      }
      // Bei Aggregation oder bloßer Assoziation blieben die Zimmer nach dem Abriss als lose Teile stehen
      if (o && o.lose) { z.villen[0].raeume = []; z.lose = raeume.map((n, k) => ({ id: 'l-' + n, x: 330 + 92 * 0.85 + 8, y: 438 - 150 * 0.85 + k * 30, name: n })); }
      if (o || v.kim) z.besitzer.push({ id: 'kim', x: 760, name: 'kim : Besitzer', weg: o && o.kimWeg ? 1 : 0, hl: line === 4 || line === 8 ? 1 : 0 });
      if (da) {
        raeume.forEach((n) => z.linien.push({ id: 'k-' + n, von: 'villa', nach: 'r-' + n, art: 'kompo' }));
        if (SW.stand(all, i, 'besitzer', false)) z.linien.push({ id: 'b', von: 'villa', nach: 'kim', art: 'assoz', text: 'gehört', mvon: '0..*', mnach: '0..1' });
      }
      if (line === 7 || line === 8) z.ok = 'ABRISS: ZIMMER WEG, KIM BLEIBT';
      if (o) { if (o.ok) z.ok = 'ABRISS: ZIMMER WEG, KIM BLEIBT'; else z.warn = o.warn; z.overlay = { uml: o.uml }; }
      else z.overlay = { uml: UML_OK };
      return z;
    },
    hud(v, ev, x) { return [['Objekte', x && x.wahl !== undefined ? 'Vorschau Abriss' : String((v.v && !v.v.roh ? 1 : 0) + (v.kim ? 1 : 0)) + ' mit Variable']]; },
    metapher: 'Die **Zimmer** sind Teile der Villa: Sie entstehen mit ihr und verschwinden beim Abriss. **Kim** besitzt die Villa nur: Sie war vorher da und ist nachher noch da.',
    beruf: 'Beziehungen im Klassendiagramm: **Assoziation** (kennt), **Aggregation** (hat, Teile leben weiter), **Komposition** (besteht aus, Teile sterben mit). Dazu Multiplizitäten wie `1`, `0..1`, `0..*`, `1..*` an beiden Enden.',
    notizen: {
      1: { bild: 'Die Villa entsteht, noch ohne Zimmer.', beruf: '**Assoziation**: Objekte kennen sich. **Aggregation** (leere Raute) und **Komposition** (gefüllte Raute) sind Sonderformen für „Ganzes und Teil“.' },
      2: { bild: 'Die Villa baut ihr Zimmer selbst. Es gehört nur ihr.', beruf: 'Das Ganze erzeugt das Teil im eigenen Code (`new Zimmer(…)` in der Villa) und gibt es nicht heraus: **Komposition**, im UML die gefüllte Raute am Ganzen.' },
      4: { bild: 'Kim gibt es schon vor jeder Villa.', beruf: 'Kim wird außerhalb erzeugt und der Villa nur übergeben. Sie kann ohne die Villa existieren: **Assoziation**, keine Komposition.' },
      5: { bild: 'Die Villa merkt sich ihre Besitzerin, wie ein Eintrag im Grundbuch.', beruf: 'Multiplizitäten lesen: Eine Villa gehört **0..1** Besitzern (vor dem Verkauf keinem), eine Person kann **0..*** Villen besitzen. Im Code: ein einzelnes Attribut auf der einen Seite, eine Liste auf der anderen.' },
      6: { bild: 'Kurzer Rundgang durch das Anwesen.' },
      7: { bild: 'Abriss. Mit der Villa verschwinden ihre Zimmer, Kim bleibt.', beruf: 'Java und Python löschen Objekte nicht von Hand. Zeigt keine Referenz mehr auf ein Objekt, räumt der **Garbage Collector** es weg, samt der Teile, die nur es kannte. Genau das bildet die Komposition ab.' },
      8: { bild: 'Kim steht noch da.', beruf: 'Typische Prüfungsfrage: „Was passiert mit den Teilen, wenn das Ganze gelöscht wird?“ Bei Komposition verschwinden sie mit, bei Aggregation bleiben sie.' }
    },
    aufgaben: [
      {
        titel: 'Komposition: Die Villa baut ihre Zimmer',
        text: 'Ein Zimmer gibt es nicht ohne Haus. Die Villa soll ihre Zimmer darum **selbst erzeugen** und in einer eigenen Liste halten (`Zimmer[0..*]`: null bis beliebig viele). Gib der Liste einen leeren Startwert und schreib `zimmerBauen(name)` so, dass ein neues `Zimmer`-Objekt angehängt wird. Am Ende fällt die Referenz `v` weg. Achte auf der Bühne darauf, was dann mit den Zimmern passiert.',
        geruest: ['KLASSE Zimmer', '  - name: String', '  KONSTRUKTOR Zimmer(name: String)', '    DIESES.name <- name', '  ENDE KONSTRUKTOR', 'ENDE KLASSE', 'KLASSE Villa', '  - adresse: String', '  - zimmer: Zimmer[0..*] <- ...', '  KONSTRUKTOR Villa(adresse: String)', '    DIESES.adresse <- adresse', '  ENDE KONSTRUKTOR', '  + METHODE zimmerBauen(name: String)', '    ...', '  ENDE METHODE', '  + METHODE anzahl(): int', '    GIB ZURÜCK LÄNGE(zimmer)', '  ENDE METHODE', 'ENDE KLASSE', 'v <- NEU Villa("Ocean Drive 1")', 'v.zimmerBauen("Salon")', 'v.zimmerBauen("Pool-Lounge")', 'AUSGABE v.anzahl(), "Zimmer"', 'v <- NICHTS'].join('\n'),
        vorschlaege: [
          ['[]', 'NICHTS'],
          ['ANHÄNGEN(zimmer, NEU Zimmer(name))', 'ANHÄNGEN(zimmer, name)', 'zimmer <- NEU Zimmer(name)']
        ],
        faelle: [{ name: null, aus: '2 Zimmer' }],
        ziel(res) {
          // letzter Stand der Villa, bevor v auf NICHTS gesetzt wird
          let liste = null;
          for (const e of res.events) { const w = SW.varsVon(e).v; if (istObj(w) && w.f && Array.isArray(w.f.zimmer)) liste = w.f.zimmer; }
          if (liste && liste.length && !liste.every(istObj)) return 'Die Villa speichert nur die Namen als Text. Komposition heißt: Sie erzeugt ihre Zimmer-Objekte selbst, mit `NEU Zimmer(name)`.';
          return true;
        },
        loesung: ['KLASSE Zimmer', '  - name: String', '  KONSTRUKTOR Zimmer(name: String)', '    DIESES.name <- name', '  ENDE KONSTRUKTOR', 'ENDE KLASSE', 'KLASSE Villa', '  - adresse: String', '  - zimmer: Zimmer[0..*] <- []', '  KONSTRUKTOR Villa(adresse: String)', '    DIESES.adresse <- adresse', '  ENDE KONSTRUKTOR', '  + METHODE zimmerBauen(name: String)', '    ANHÄNGEN(zimmer, NEU Zimmer(name))', '  ENDE METHODE', '  + METHODE anzahl(): int', '    GIB ZURÜCK LÄNGE(zimmer)', '  ENDE METHODE', 'ENDE KLASSE', 'v <- NEU Villa("Ocean Drive 1")', 'v.zimmerBauen("Salon")', 'v.zimmerBauen("Pool-Lounge")', 'AUSGABE v.anzahl(), "Zimmer"', 'v <- NICHTS'].join('\n'),
        java: [
          'import java.util.ArrayList;',
          'import java.util.List;',
          '',
          'class Zimmer {',
          '    private final String name;',
          '',
          '    Zimmer(String name) {',
          '        this.name = name;',
          '    }',
          '}',
          '',
          'class Villa {',
          '    private final String adresse;',
          '    private final List<Zimmer> zimmer = new ArrayList<>(); // Komposition',
          '',
          '    Villa(String adresse) {',
          '        this.adresse = adresse;',
          '    }',
          '',
          '    void zimmerBauen(String name) {',
          '        zimmer.add(new Zimmer(name)); // die Villa erzeugt das Teil selbst',
          '    }',
          '',
          '    int anzahl() {',
          '        return zimmer.size();',
          '    }',
          '}',
          '',
          'public class Komposition {',
          '    public static void main(String[] args) {',
          '        Villa v = new Villa("Ocean Drive 1");',
          '        v.zimmerBauen("Salon");',
          '        v.zimmerBauen("Pool-Lounge");',
          '        System.out.println(v.anzahl() + " Zimmer");',
          '        v = null; // keine Referenz mehr: Villa und Zimmer räumt der Garbage Collector weg',
          '    }',
          '}'
        ],
        python: [
          'class Zimmer:',
          '    def __init__(self, name):',
          '        self._name = name',
          '',
          '',
          'class Villa:',
          '    def __init__(self, adresse):',
          '        self._adresse = adresse',
          '        self._zimmer = []  # Komposition',
          '',
          '    def zimmer_bauen(self, name):',
          '        self._zimmer.append(Zimmer(name))  # die Villa erzeugt das Teil selbst',
          '',
          '    def anzahl(self):',
          '        return len(self._zimmer)',
          '',
          '',
          'v = Villa("Ocean Drive 1")',
          'v.zimmer_bauen("Salon")',
          'v.zimmer_bauen("Pool-Lounge")',
          'print(v.anzahl(), "Zimmer")',
          'v = None  # keine Referenz mehr: Villa und Zimmer räumt der Garbage Collector weg'
        ],
        bild(v, ev, i, all, x) { return objektBild(v, ev, i, all, x, { uml: 'klasse Villa\n  - adresse: String\n  - zimmer: Zimmer[0..*]\n  + zimmerBauen(name: String)\nklasse Zimmer\n  - name: String\nVilla "1" *-- "0..*" Zimmer', gut: 'ABRISS: DIE ZIMMER SIND MIT WEG' }); },
        hud: objektHud,
        tipp: '`[]` ist eine leere Liste, `NICHTS` ist gar keine Liste. An nichts kann man nichts anhängen. Und angehängt wird ein Zimmer-**Objekt**, kein bloßer Name.',
        erklaerung: 'Die Villa erzeugt jedes Zimmer selbst (`NEU Zimmer(name)`, Java `new Zimmer(name)`) und gibt es nicht heraus. Fällt die letzte Referenz auf die Villa weg, räumt der **Garbage Collector** sie samt Zimmern ab: Wird das Haus abgerissen, sind die Zimmer mit weg. Genau das ist **Komposition**, im UML die **gefüllte Raute** an der Villa. `zimmer <- NEU Zimmer(name)` würde die Liste durch ein einzelnes Zimmer ersetzen, statt anzubauen.'
      },
      {
        titel: 'Assoziation: Die Villa wechselt die Besitzerin',
        text: 'Kim und Ben gibt es auch ohne Villa. Die Villa merkt sich nur, wem sie gerade gehört, wie ein **Eintrag im Grundbuch**: Da steht ein Name, kein Mensch. Schreib `setzeBesitzer(b)` so, dass die Villa sich die übergebene Person merkt. Dann verkauf die Villa an Ben. Am Ende wird die Villa abgerissen, Kim und Ben bleiben.',
        geruest: ['KLASSE Besitzer', '  - name: String', '  KONSTRUKTOR Besitzer(name: String)', '    DIESES.name <- name', '  ENDE KONSTRUKTOR', '  + METHODE gibName(): String', '    GIB ZURÜCK name', '  ENDE METHODE', 'ENDE KLASSE', 'KLASSE Villa', '  - adresse: String', '  - besitzer: Besitzer <- NICHTS', '  KONSTRUKTOR Villa(adresse: String)', '    DIESES.adresse <- adresse', '  ENDE KONSTRUKTOR', '  + METHODE setzeBesitzer(b: Besitzer)', '    ...', '  ENDE METHODE', '  + METHODE beschreibung(): String', '    GIB ZURÜCK adresse + " gehört " + besitzer.gibName()', '  ENDE METHODE', 'ENDE KLASSE', 'v <- NEU Villa("Ocean Drive 1")', 'kim <- NEU Besitzer("Kim")', 'ben <- NEU Besitzer("Ben")', 'v.setzeBesitzer(kim)', 'AUSGABE v.beschreibung()', '...', 'AUSGABE v.beschreibung()', 'v <- NICHTS', 'AUSGABE kim.gibName(), "und", ben.gibName(), "gibt es weiter"'].join('\n'),
        vorschlaege: [
          ['besitzer <- b', 'b <- besitzer'],
          ['v.setzeBesitzer(ben)', 'kim <- ben', 'v.besitzer <- ben']
        ],
        faelle: [{ name: null, aus: 'Ocean Drive 1 gehört Kim\nOcean Drive 1 gehört Ben\nKim und Ben gibt es weiter' }],
        loesung: ['KLASSE Besitzer', '  - name: String', '  KONSTRUKTOR Besitzer(name: String)', '    DIESES.name <- name', '  ENDE KONSTRUKTOR', '  + METHODE gibName(): String', '    GIB ZURÜCK name', '  ENDE METHODE', 'ENDE KLASSE', 'KLASSE Villa', '  - adresse: String', '  - besitzer: Besitzer <- NICHTS', '  KONSTRUKTOR Villa(adresse: String)', '    DIESES.adresse <- adresse', '  ENDE KONSTRUKTOR', '  + METHODE setzeBesitzer(b: Besitzer)', '    besitzer <- b', '  ENDE METHODE', '  + METHODE beschreibung(): String', '    GIB ZURÜCK adresse + " gehört " + besitzer.gibName()', '  ENDE METHODE', 'ENDE KLASSE', 'v <- NEU Villa("Ocean Drive 1")', 'kim <- NEU Besitzer("Kim")', 'ben <- NEU Besitzer("Ben")', 'v.setzeBesitzer(kim)', 'AUSGABE v.beschreibung()', 'v.setzeBesitzer(ben)', 'AUSGABE v.beschreibung()', 'v <- NICHTS', 'AUSGABE kim.gibName(), "und", ben.gibName(), "gibt es weiter"'].join('\n'),
        java: [
          'class Besitzer {',
          '    private final String name;',
          '',
          '    Besitzer(String name) {',
          '        this.name = name;',
          '    }',
          '',
          '    String gibName() {',
          '        return name;',
          '    }',
          '}',
          '',
          'class Villa {',
          '    private final String adresse;',
          '    private Besitzer besitzer = null; // Assoziation, 0..1',
          '',
          '    Villa(String adresse) {',
          '        this.adresse = adresse;',
          '    }',
          '',
          '    void setzeBesitzer(Besitzer b) {',
          '        besitzer = b;',
          '    }',
          '',
          '    String beschreibung() {',
          '        return adresse + " gehört " + besitzer.gibName();',
          '    }',
          '}',
          '',
          'public class Verkauf {',
          '    public static void main(String[] args) {',
          '        Villa v = new Villa("Ocean Drive 1");',
          '        Besitzer kim = new Besitzer("Kim");',
          '        Besitzer ben = new Besitzer("Ben");',
          '        v.setzeBesitzer(kim);',
          '        System.out.println(v.beschreibung());',
          '        v.setzeBesitzer(ben);',
          '        System.out.println(v.beschreibung());',
          '        v = null;',
          '        System.out.println(kim.gibName() + " und " + ben.gibName() + " gibt es weiter");',
          '    }',
          '}'
        ],
        python: [
          'class Besitzer:',
          '    def __init__(self, name):',
          '        self._name = name',
          '',
          '    def gib_name(self):',
          '        return self._name',
          '',
          '',
          'class Villa:',
          '    def __init__(self, adresse):',
          '        self._adresse = adresse',
          '        self._besitzer = None  # Assoziation, 0..1',
          '',
          '    def setze_besitzer(self, b):',
          '        self._besitzer = b',
          '',
          '    def beschreibung(self):',
          '        return f"{self._adresse} gehört {self._besitzer.gib_name()}"',
          '',
          '',
          'v = Villa("Ocean Drive 1")',
          'kim = Besitzer("Kim")',
          'ben = Besitzer("Ben")',
          'v.setze_besitzer(kim)',
          'print(v.beschreibung())',
          'v.setze_besitzer(ben)',
          'print(v.beschreibung())',
          'v = None',
          'print(kim.gib_name(), "und", ben.gib_name(), "gibt es weiter")'
        ],
        bild(v, ev, i, all, x) { return objektBild(v, ev, i, all, x, { uml: 'klasse Villa\n  - adresse: String\n  + setzeBesitzer(b: Besitzer)\nklasse Besitzer\n  - name: String\n  + gibName(): String\nVilla "0..*" --> "0..1" Besitzer : besitzer', gut: 'VILLA WEG, KIM UND BEN BLEIBEN' }); },
        hud: objektHud,
        tipp: 'Bei `<-` wird immer das **links** Stehende geändert. Was soll sich ändern, das Grundbuch der Villa oder der übergebene Parameter? Und verkauft wird über die Methode, nicht über das private Attribut.',
        erklaerung: '`besitzer <- b` trägt nur eine **Referenz** auf eine Person ein, die außerhalb entstanden ist. Die Villa erzeugt sie nicht und besitzt sie nicht, sie kennt sie nur: **Assoziation**, im UML eine einfache Linie mit Pfeil. Darum überleben Kim und Ben den Abriss. `b <- besitzer` schreibt in die falsche Richtung, `kim <- ben` ändert nur den Zettel `kim`, die Villa merkt davon nichts. `v.besitzer <- ben` scheitert an der Kapselung.'
      }
    ],
    falle: 'Raute am falschen Ende. Die Raute sitzt immer am **Ganzen** (Villa), nie am Teil (Zimmer). Gefüllt heißt Komposition (Teil stirbt mit), leer heißt Aggregation (Teil lebt weiter).',
    challenge: {
      typ: 'wahl',
      frage: 'Welches Klassendiagramm passt zum Code? Beim Auswählen spielt die Bühne den Abriss so, wie das Diagramm es behaupten würde.',
      optionen: OPTIONEN.map((o) => ({ t: o.t, ok: o.ok, warum: o.warum })),
      erklaerung: 'Prüfe Beziehungen immer mit der Abriss-Frage: Kann das Teil ohne das Ganze existieren?'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
